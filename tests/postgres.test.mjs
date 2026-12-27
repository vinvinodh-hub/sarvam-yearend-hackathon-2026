import { test } from "node:test";
import assert from "node:assert/strict";
import { temporaryStore } from "./temporary.mjs";
import { Store } from "../backend/domain.mjs";
import { transfer } from "../scripts/import-sqlite.mjs";
import { DatabaseSync } from "node:sqlite";
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createHash, randomUUID } from "node:crypto";
const sku = "LED-9W-A",
  items = [{ sku, quantity: 8 }];
async function race(a, b) {
  const results = await Promise.allSettled([a, b]);
  assert.deepEqual(
    results.map((x) => x.reason?.status ?? 200).sort(),
    [200, 409],
  );
}
test("simultaneous sales, retry, expiry, immutable ledger and rollback", async () => {
  const s = await temporaryStore();
  try {
    await s.migrate();
    const draft = () => s.saleDraft("owner", items, "cash");
    const [a, b, c] = await Promise.all([draft(), draft(), draft()]);
    const confirm = (d) => s.saleConfirm("owner", d.id, 1, d.id);
    await s.run("UPDATE drafts SET created='2000-01-01' WHERE id=?", c.id);
    await assert.rejects(confirm(c), /expired/);
    await race(Promise.all([confirm(a), confirm(a)]), confirm(b));
    const winner = await s.get(
      "SELECT id FROM drafts WHERE status='confirmed'",
    );
    const [x, y] = await Promise.all([confirm(winner), confirm(winner)]);
    assert.deepEqual(x, y);
    assert.equal((await s.listSales()).length, 1);
    await assert.rejects(s.run("DELETE FROM moves"), /Immutable/);
    await assert.rejects(
      s.tx(async () => {
        await s.run("UPDATE products SET stock=1");
        throw Error("abort");
      }),
      /abort/,
    );
    assert.equal((await s.product(sku)).stock, 0);
    await assert.rejects(s.get("SELECT 9007199254740993::bigint"), /Unsafe/);
  } finally {
    await s.close();
  }
});
test("concurrent receiving, invoice uniqueness across orders", async () => {
  const s = await temporaryStore();
  try {
    async function order() {
      const { id } = await s.orderCreate("owner", "Bright Electricals", items);
      await s.transition("owner", id, "draft", "approved");
      await s.transition("owner", id, "approved", "ordered");
      return id;
    }
    const po = await order(),
      other = await order();
    const draft = (id, num) => s.receiveDraft("owner", id, items, null, num);
    const confirm = (d) => s.receiveConfirm("owner", d.id, 1, d.id);
    const a = await draft(po, "A"),
      b = await draft(po, "B");
    await race(confirm(a), confirm(b));
    const c = await draft(other, "C"),
      d = await draft(await order(), " c ");
    await race(confirm(c), confirm(d));
    assert.equal((await s.product(sku)).stock, 24000);
  } finally {
    await s.close();
  }
});
test("missing and unreachable database fail closed", async () => {
  assert.throws(() => new Store(""), /DATABASE_URL/);
  const s = new Store("postgres://postgres@127.0.0.1:1/test");
  try {
    await assert.rejects(s.get("SELECT 1"));
  } finally {
    await s.close();
  }
});
test("synthetic SQLite import rolls back mismatch and preserves identifiers, totals and files after reconnect", async () => {
  let s = await temporaryStore(false);
  const dir = mkdtempSync(join(tmpdir(), "legacy-")),
    file = join(dir, "legacy.db"),
    id = randomUUID(),
    bytes = Buffer.from("%PDF-synthetic");
  try {
    const src = new DatabaseSync(file);
    src.exec(readFileSync(new URL("legacy.sql", import.meta.url), "utf8"));
    src.exec(`INSERT INTO products VALUES('A','Bulb','Lights','piece',12000,1000,0,0,'Supplier','',9000);
 INSERT INTO moves VALUES('1','A',2000,'opening','seed','system','','2026');
 INSERT INTO sales VALUES('sale1','SP-1','owner','cash',12000,'[{"sku":"A","quantity":1000,"price":12000,"total":12000}]','2026');`);
    src
      .prepare(
        "INSERT INTO invoices VALUES(?,?,'sample.pdf','manual_review',NULL,NULL,'2026')",
      )
      .run(id, createHash("sha256").update(bytes).digest("hex"));
    writeFileSync(join(dir, id), bytes);
    await assert.rejects(transfer(s, file, dir), /Ledger mismatch/);
    assert.equal((await s.products()).length, 0);
    src.exec(
      "INSERT INTO moves VALUES('2','A',-1000,'sale','sale1','owner','','2026')",
    );
    src.close();
    const before = readFileSync(file);
    assert.equal((await transfer(s, file, dir)).paise, "12000");
    assert.deepEqual(readFileSync(file), before);
    s = await s.reopen();
    assert.equal((await s.sale("sale1")).receipt, "SP-1");
    assert.deepEqual(
      (await s.get("SELECT content FROM invoice_files WHERE invoice=?", id))
        .content,
      bytes,
    );
    await assert.rejects(transfer(s, file, dir), /empty/);
  } finally {
    await s.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
