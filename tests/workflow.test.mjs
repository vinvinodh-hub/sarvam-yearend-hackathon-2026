import { test, after } from "node:test";
import assert from "node:assert/strict";
import { temporaryStore } from "./temporary.mjs";
const testDb = await temporaryStore();
process.env.DATABASE_URL = testDb.url;
process.env.APP_ENV = "development";
for (const k of ["OWNER_PASSWORD", "STAFF_PASSWORD", "SARVAM_API_KEY"])
  delete process.env[k];
const { handler, store } = await import("../backend/server.mjs");
after(async () => {
  await store.close();
  await testDb.close();
});
async function call(path, method = "GET", body, headers = {}) {
  const payload =
    body === undefined
      ? null
      : Buffer.isBuffer(body)
        ? body
        : Buffer.from(JSON.stringify(body));
  const req = {
    url: "/api/v1" + path,
    method,
    headers: { "content-type": "application/json", ...headers },
    socket: { remoteAddress: "workflow-test" },
    async *[Symbol.asyncIterator]() {
      if (payload) yield payload;
    },
  };
  const res = {
    headers: {},
    headersSent: false,
    setHeader(k, v) {
      this.headers[k.toLowerCase()] = v;
    },
    writeHead(status, values) {
      this.status = status;
      Object.assign(this.headers, values);
      this.headersSent = true;
    },
    end(data) {
      this.data = data && JSON.parse(data);
    },
  };
  await handler(req, res);
  return res;
}
const cookieOf = (r) => r.headers["set-cookie"].split(";")[0];
const auth = (cookie) => ({ cookie });
const key = (n) => "workflow-key-" + String(n).padStart(4, "0");

test("isolated HTTP workflow: billing, fractional stock, purchase order, invoice review and ledger integrity", async () => {
  const owner = cookieOf(
    await call("/auth/login", "POST", {
      username: "owner",
      password: "pilot-owner-demo",
    }),
  );
  const staff = cookieOf(
    await call("/auth/login", "POST", {
      username: "staff",
      password: "pilot-staff-demo",
    }),
  );
  const oh = auth(owner),
    sh = auth(staff);
  assert.equal(
    (await call("/auth/me", "GET", undefined, oh)).data.role,
    "owner",
  );
  assert.equal(
    (await call("/auth/me", "GET", undefined, sh)).data.role,
    "staff",
  );
  assert.equal(
    (await call("/products?query=9W%20LED", "GET", undefined, sh)).data[0].sku,
    "LED-9W-A",
  );
  assert.equal(
    (
      await call(
        "/inventory/adjustments/drafts",
        "POST",
        { sku: "LED-9W-A", quantity: 7, reason: "staff blocked" },
        sh,
      )
    ).status,
    403,
  );
  assert.equal(
    (await call("/purchase-orders/00000000/approve", "POST", {}, sh)).status,
    403,
  );

  const created = await call(
    "/products",
    "POST",
    {
      sku: "FRACT-0.01",
      name: "Fraction test cable",
      category: "Wires",
      supplier: "Test Supplier",
      unit: "metre",
      price: "20.00",
      cost: "10.00",
      stock: "5",
      threshold: "1",
      target: "10",
      aliases: "fraction cable",
    },
    oh,
  );
  assert.equal(created.status, 200);
  assert.equal((await call("/sales/drafts", "POST", {items:[{sku:"FRACT-0.01",quantity:"0.125",unit:"metre"}],payment:"cash"}, sh)).status, 422);
  const fractional = await call(
    "/sales/drafts",
    "POST",
    {
      items: [{ sku: "FRACT-0.01", quantity: "1.125", unit: "metre" }],
      payment: "cash",
    },
    sh,
  );
  assert.equal(fractional.data.total, 2250);
  assert.equal(
    (await call("/products?query=FRACT-0.01", "GET", undefined, sh)).data[0]
      .stock,
    5000,
  );
  const fractionalSale = await call(
    "/sales/" + fractional.data.id + "/confirm",
    "POST",
    { draft_version: 1 },
    { ...sh, "idempotency-key": key(1) },
  );
  assert.equal(fractionalSale.data.total, 2250);
  assert.equal(
    (await call("/products?query=FRACT-0.01", "GET", undefined, sh)).data[0]
      .stock,
    3875,
  );

  const sale = await call(
    "/sales/drafts",
    "POST",
    {
      items: [
        { sku: "LED-9W-A", quantity: 2, unit: "piece" },
        { sku: "WIRE-1.5-A", quantity: 5, unit: "metre" },
      ],
      payment: "upi",
    },
    sh,
  );
  assert.equal(sale.data.total, 33000);
  assert.equal(
    (await call("/products?query=LED-9W-A", "GET", undefined, sh)).data[0]
      .stock,
    8000,
    "draft must not change stock",
  );
  const sold = await call(
    "/sales/" + sale.data.id + "/confirm",
    "POST",
    { draft_version: 1 },
    { ...sh, "idempotency-key": key(2) },
  );
  assert.equal(sold.data.total, 33000);
  assert.equal(
    (await call("/sales/" + sold.data.id + "/receipt", "GET", undefined, sh))
      .data.receipt,
    sold.data.receipt,
  );
  assert.deepEqual(
    (
      await call(
        "/sales/" + sale.data.id + "/confirm",
        "POST",
        { draft_version: 1 },
        { ...sh, "idempotency-key": key(2) },
      )
    ).data,
    sold.data,
  );
  assert.equal(
    (await call("/products?query=LED-9W-A", "GET", undefined, sh)).data[0]
      .stock,
    6000,
  );
  assert.equal(
    (await call("/products?query=WIRE-1.5-A", "GET", undefined, sh)).data[0]
      .stock,
    95000,
  );
  assert.equal(
    (await call("/reports/daily", "GET", undefined, sh)).data.total,
    35250,
  );

  const stale = await call(
    "/sales/drafts",
    "POST",
    { items: [{ sku: "WIRE-1.5-A", quantity: 1 }], payment: "cash" },
    sh,
  );

  await store.run("UPDATE products SET price=price+100 WHERE sku='WIRE-1.5-A'");
  assert.equal(
    (
      await call(
        "/sales/" + stale.data.id + "/confirm",
        "POST",
        { draft_version: 1 },
        { ...sh, "idempotency-key": key(3) },
      )
    ).status,
    409,
  );
  await store.run("UPDATE products SET price=price-100 WHERE sku='WIRE-1.5-A'");

  const po = await call(
    "/purchase-orders/drafts",
    "POST",
    {
      supplier: "Bright Electricals",
      items: [{ sku: "LED-9W-A", quantity: 20 }],
    },
    sh,
  );
  assert.equal(po.status, 200);
  const suggestion = (
    await call("/purchase-orders/suggestions", "GET", undefined, sh)
  ).data.find((p) => p.sku === "LED-9W-A");
  assert.equal(suggestion.outstanding, 20000);
  assert.equal(suggestion.suggested, 14000);
  assert.equal(
    (await call("/purchase-orders/" + po.data.id + "/approve", "POST", {}, sh))
      .status,
    403,
  );
  assert.equal(
    (await call("/purchase-orders/" + po.data.id + "/approve", "POST", {}, oh))
      .data.status,
    "approved",
  );
  assert.equal(
    (
      await call(
        "/purchase-orders/" + po.data.id + "/mark-ordered",
        "POST",
        {},
        oh,
      )
    ).data.status,
    "ordered",
  );

  const pdf = Buffer.from("%PDF-1.4\n% synthetic test invoice only\n%%EOF\n");
  const invoice = await call("/invoices", "POST", pdf, {
    ...sh,
    "content-type": "application/pdf",
    "x-filename": "synthetic-invoice.pdf",
  });
  assert.equal(invoice.data.status, "manual_review");
  assert.match(invoice.data.message, /not configured/i);
  assert.equal(
    (await call("/invoices/" + invoice.data.id, "GET", undefined, sh)).data
      .status,
    "manual_review",
  );
  const partial = await call(
    "/goods-receipts/drafts",
    "POST",
    {
      po: po.data.id,
      items: [{ sku: "LED-9W-A", quantity: 5 }],
      invoice: invoice.data.id,
      invoiceNumber: "SYN-INV-001",
    },
    sh,
  );
  const received = await call(
    "/goods-receipts/" + partial.data.id + "/confirm",
    "POST",
    { draft_version: 1 },
    { ...sh, "idempotency-key": key(4) },
  );
  assert.equal(received.data.status, "partially_received");
  let orders = (await call("/purchase-orders", "GET", undefined, sh)).data;
  let current = orders.find((x) => x.id === po.data.id);
  assert.equal(current.status, "partially_received");
  assert.equal(current.lines[0].ordered - current.lines[0].received, 15000);
  assert.equal(
    (await call("/products?query=LED-9W-A", "GET", undefined, sh)).data[0]
      .stock,
    11000,
  );
  const duplicate = await call(
    "/goods-receipts/drafts",
    "POST",
    {
      po: po.data.id,
      items: [{ sku: "LED-9W-A", quantity: 1 }],
      invoice: invoice.data.id,
      invoiceNumber: "SYN-INV-001",
    },
    sh,
  );
  assert.equal(
    (
      await call(
        "/goods-receipts/" + duplicate.data.id + "/confirm",
        "POST",
        { draft_version: 1 },
        { ...sh, "idempotency-key": key(5) },
      )
    ).status,
    409,
  );
  const final = await call(
    "/goods-receipts/drafts",
    "POST",
    { po: po.data.id, items: [{ sku: "LED-9W-A", quantity: 15 }] },
    sh,
  );
  assert.equal(
    (
      await call(
        "/goods-receipts/" + final.data.id + "/confirm",
        "POST",
        { draft_version: 1 },
        { ...sh, "idempotency-key": key(6) },
      )
    ).data.status,
    "received",
  );
  orders = (await call("/purchase-orders", "GET", undefined, sh)).data;
  current = orders.find((x) => x.id === po.data.id);
  assert.equal(current.status, "received");
  assert.equal(current.lines[0].received, 20000);
  assert.equal(
    (await call("/products?query=LED-9W-A", "GET", undefined, sh)).data[0]
      .stock,
    26000,
  );
  const moves = (
    await call("/inventory/LED-9W-A/movements", "GET", undefined, sh)
  ).data;
  assert.deepEqual(
    moves.map((m) => m.type).sort(),
    ["opening", "receipt", "receipt", "sale"].sort(),
  );
  assert.equal(
    moves.reduce((sum, m) => sum + m.delta, 0),
    26000,
  );

  const first = await call(
    "/inventory/adjustments/drafts",
    "POST",
    { sku: "FRACT-0.01", quantity: "4.5", reason: "synthetic count" },
    oh,
  );
  assert.equal(
    (
      await call(
        "/inventory/adjustments/" + first.data.id + "/confirm",
        "POST",
        { draft_version: 1 },
        { ...oh, "idempotency-key": key(7) },
      )
    ).data.stock,
    4500,
  );
});
