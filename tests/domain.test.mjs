import { test } from "node:test";
import assert from "node:assert/strict";
import { Store, DomainError } from "../backend/domain.mjs";
import { temporaryStore } from "./temporary.mjs";
const withStore = async (fn) => {
  const s = await temporaryStore();
  try {
    await fn(s);
  } finally {
    await await s.close();
  }
};
const saleItems = [
  { sku: "LED-9W-A", quantity: 2, unit: "piece" },
  { sku: "WIRE-1.5-A", quantity: 5, unit: "metre" },
];
test("32 seeded products; price from DB; correct ₹330 receipt, ledger and idempotent retry", () =>
  withStore(async (s) => {
    assert.equal((await s.products()).length, 32);
    const d = await s.saleDraft("owner", saleItems, "upi");
    assert.equal(d.total, 33000);
    const r = await s.saleConfirm("owner", d.id, 1, "key-0001");
    assert.equal(r.total, 33000);
    assert.equal((await s.product("LED-9W-A")).stock, 6000);
    assert.equal((await s.product("WIRE-1.5-A")).stock, 95000);
    assert.deepEqual(await s.saleConfirm("owner", d.id, 1, "key-0001"), r);
    assert.equal((await s.get("SELECT count(*) n FROM sales")).n, 1);
    assert.equal(
      (await s.get("SELECT sum(delta) n FROM moves WHERE sku='LED-9W-A'")).n,
      6000,
    );
    assert.equal((await s.daily()).total, 33000);
  }));
test("rollback all lines on stock conflict; competing draft cannot oversell", () =>
  withStore(async (s) => {
    const a = await s.saleDraft(
        "owner",
        [{ sku: "LED-9W-A", quantity: 8 }],
        "cash",
      ),
      b = await s.saleDraft(
        "staff",
        [
          { sku: "WIRE-1.5-A", quantity: 1 },
          { sku: "LED-9W-A", quantity: 1 },
        ],
        "cash",
      );
    await s.saleConfirm("owner", a.id, 1, "key-0002");
    await assert.rejects(
      async () => await s.saleConfirm("staff", b.id, 1, "key-0003"),
      (e) => e.status === 409,
    );
    assert.equal((await s.product("WIRE-1.5-A")).stock, 100000);
    assert.equal((await s.get("SELECT count(*) n FROM sales")).n, 1);
  }));
test("same idempotency key changed draft rejected; draft ownership enforced", () =>
  withStore(async (s) => {
    const a = await s.saleDraft("owner", saleItems, "cash"),
      b = await s.saleDraft("owner", saleItems, "cash");
    await assert.rejects(
      async () => await s.saleConfirm("staff", a.id, 1, "key-0004"),
      (e) => e.status === 404,
    );
    await s.saleConfirm("owner", a.id, 1, "key-0004");
    await assert.rejects(
      async () => await s.saleConfirm("owner", b.id, 1, "key-0004"),
      (e) => e.status === 409,
    );
  }));
test("changed catalogue price prevents confirmation", () =>
  withStore(async (s) => {
    const d = await s.saleDraft("owner", saleItems, "cash");
    await s.run("UPDATE products SET price=20000 WHERE sku='LED-9W-A'");
    await assert.rejects(
      async () => await s.saleConfirm("owner", d.id, 1, "key-0005"),
      /Price changed/,
    );
    assert.equal((await s.product("LED-9W-A")).stock, 8000);
  }));
test("PO state transitions, partial receipt, no over-receipt and final received state", () =>
  withStore(async (s) => {
    const p = await s.orderCreate("staff", "Bright Electricals", [
      { sku: "LED-9W-A", quantity: 20 },
    ]);
    await assert.rejects(
      async () =>
        await s.receiveDraft("staff", p.id, [{ sku: "LED-9W-A", quantity: 3 }]),
      (e) => e.status === 409,
    );
    await s.transition("owner", p.id, "draft", "approved");
    await s.transition("owner", p.id, "approved", "ordered");
    const a = await s.receiveDraft("staff", p.id, [
      { sku: "LED-9W-A", quantity: 5 },
    ]);
    const r = await s.receiveConfirm("staff", a.id, 1, "key-0006");
    assert.equal(r.status, "partially_received");
    assert.equal((await s.product("LED-9W-A")).stock, 13000);
    assert.deepEqual(await s.receiveConfirm("staff", a.id, 1, "key-0006"), r);
    await assert.rejects(
      async () =>
        await s.receiveDraft("staff", p.id, [
          { sku: "LED-9W-A", quantity: 16 },
        ]),
      (e) => e.status === 409,
    );
    const b = await s.receiveDraft("staff", p.id, [
      { sku: "LED-9W-A", quantity: 15 },
    ]);
    assert.equal(
      (await s.receiveConfirm("staff", b.id, 1, "key-0007")).status,
      "received",
    );
    assert.equal((await s.product("LED-9W-A")).stock, 28000);
  }));
test("reorder suggestion subtracts outstanding order", () =>
  withStore(async (s) => {
    const before = (await s.reorder()).find((p) => p.sku === "LED-9W-A");
    assert.equal(before.suggested, 32000);
    await s.orderCreate("owner", "Bright Electricals", [
      { sku: "LED-9W-A", quantity: 20 },
    ]);
    assert.equal(
      (await s.reorder()).find((p) => p.sku === "LED-9W-A").suggested,
      12000,
    );
  }));
test("duplicate invoice identity prevents multiple stock changes", () =>
  withStore(async (s) => {
    const po = await s.orderCreate("owner", "Bright Electricals", [
      { sku: "LED-9W-A", quantity: 20 },
    ]);
    await s.transition("owner", po.id, "draft", "approved");
    await s.transition("owner", po.id, "approved", "ordered");
    await s.run(
      "INSERT INTO invoices(id,hash,filename,status,created) VALUES('inv','hash','sample.pdf','manual_review','2026-12-25')",
    );
    const a = await s.receiveDraft(
      "owner",
      po.id,
      [{ sku: "LED-9W-A", quantity: 2 }],
      "inv",
      "INV-001",
    );
    await s.receiveConfirm("owner", a.id, 1, "key-0008");
    const b = await s.receiveDraft(
      "owner",
      po.id,
      [{ sku: "LED-9W-A", quantity: 2 }],
      null,
      " inv-001 ",
    );
    await assert.rejects(
      async () => await s.receiveConfirm("owner", b.id, 1, "key-0009"),
      /previously received/,
    );
    assert.equal((await s.product("LED-9W-A")).stock, 10000);
  }));
test("adjustment records signed delta and detects stale count", () =>
  withStore(async (s) => {
    const a = await s.adjustDraft("owner", "LED-9W-A", 0, "Physical recount");
    const b = await s.adjustDraft("owner", "LED-9W-A", 2, "Second recount");
    await s.adjustConfirm("owner", a.id, 1, "key-0010");
    assert.equal((await s.product("LED-9W-A")).stock, 0);
    await assert.rejects(
      async () => await s.adjustConfirm("owner", b.id, 1, "key-0011"),
      /Stock changed/,
    );
  }));
test("unit validation and ambiguity", () =>
  withStore(async (s) => {
    await assert.rejects(
      async () =>
        await s.saleDraft(
          "owner",
          [{ sku: "LED-9W-A", quantity: 1.5 }],
          "cash",
        ),
      (e) => e.status === 422,
    );
    await assert.rejects(
      async () =>
        await s.saleDraft(
          "owner",
          [{ sku: "WIRE-1.5-A", quantity: 1, unit: "coil" }],
          "cash",
        ),
      (e) => e.status === 422,
    );
    assert.ok((await s.resolve("wire")).length > 1);
    assert.equal((await s.resolve("1.5 wire"))[0].sku, "WIRE-1.5-A");
  }));
test("persistent database survives restart; authentication and expiry session", async () => {
  let s = await temporaryStore();
  try {
    await s.user("owner", "owner", "testpassword");
    const u = await s.login("owner", "testpassword");
    assert.equal((await s.session(u.token)).role, "owner");
    await assert.rejects(
      async () => await s.login("owner", "wrong"),
      (e) => e.status === 401,
    );
    const d = await s.saleDraft("owner", saleItems, "cash");
    await s.saleConfirm("owner", d.id, 1, "key-0012");
    s = await s.reopen();
    assert.equal((await s.product("LED-9W-A")).stock, 6000);
    assert.equal((await s.listSales()).length, 1);
    assert.equal((await s.session(u.token)).username, "owner");
    await s.logout(u.token);
    assert.equal(await s.session(u.token), undefined);
  } finally {
    await await s.close();
  }
});

test('sale drafts require at least one unit while preserving measured precision', () =>
  withStore(async (s) => {
    for (const sku of ['LED-9W-A', 'WIRE-1.5-A']) {
      for (const quantity of ['0', '0.5', '0.999'])
        await assert.rejects(s.saleDraft('owner', [{sku,quantity}], 'cash'), (e) => e.status === 422);
      const one = await s.saleDraft('owner', [{sku,quantity:'1'}], 'cash');
      assert.equal(one.lines[0].quantity, 1000);
    }
    const measured = await s.saleDraft('owner', [{sku:'WIRE-1.5-A',quantity:'1.001'}], 'cash');
    assert.equal(measured.lines[0].quantity, 1001);
    assert.equal((await s.get("SELECT count(*) n FROM drafts")).n, 3);
    const legacy = await s.prepare('sale','owner',{lines:[{sku:'LED-9W-A',name:'9W LED bulb',unit:'piece',quantity:500,price:12000,total:6000}],payment:'cash',total:6000});
    await assert.rejects(s.saleConfirm('owner',legacy.id,1,'legacy-minimum-test'),e=>e.status===422);
    assert.equal((await s.product('LED-9W-A')).stock,8000);
    assert.equal((await s.product('WIRE-1.5-A')).stock, 100000);
  }));
