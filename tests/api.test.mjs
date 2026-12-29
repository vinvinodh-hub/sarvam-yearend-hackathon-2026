import { test, after } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const packageInfo = createRequire(import.meta.url)("../package.json");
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
      ? []
      : [Buffer.from(typeof body === "string" ? body : JSON.stringify(body))];
  const req = {
    url: "/api/v1" + path,
    method,
    headers: { "content-type": "application/json", ...headers },
    socket: { remoteAddress: "test-local" },
    async *[Symbol.asyncIterator]() {
      yield* payload;
    },
  };
  const res = {
    headers: {},
    headersSent: false,
    setHeader(k, v) {
      this.headers[k.toLowerCase()] = v;
    },
    writeHead(status, headers) {
      this.status = status;
      Object.assign(this.headers, headers);
      this.headersSent = true;
    },
    end(data) {
      this.data = data && JSON.parse(data);
    },
  };
  await handler(req, res);
  return res;
}
test("API authentication, role checks, confirmation and AI fallback", async () => {
  const health = await call("/health");
  assert.equal(health.data.version, packageInfo.version);
  assert.equal(health.data.build, packageInfo.build);
  assert.ok(Number.isSafeInteger(health.data.build));
  assert.equal((await call("/products")).status, 401);
  const staff = await call("/auth/login", "POST", {
    username: "staff",
    password: "pilot-staff-demo",
  });
  assert.equal(staff.status, 200);
  const cookie = staff.headers["set-cookie"].split(";")[0],
    h = { cookie };
  const list = await call("/products", "GET", undefined, h);
  assert.equal(list.data.length, 32);
  assert.equal(
    (
      await call(
        "/inventory/adjustments/drafts",
        "POST",
        { sku: "LED-9W-A", quantity: 4, reason: "count" },
        h,
      )
    ).status,
    403,
  );
  assert.equal((await call("/products", "POST", {}, h)).status, 403);
  const d = await call(
    "/sales/drafts",
    "POST",
    {
      items: [
        { sku: "LED-9W-A", quantity: 2 },
        { sku: "WIRE-1.5-A", quantity: 5 },
      ],
      payment: "upi",
    },
    h,
  );
  assert.equal(d.status, 200);
  assert.equal(d.data.total, 33000);
  const confirm = () =>
    call(
      "/sales/" + d.data.id + "/confirm",
      "POST",
      { draft_version: 1 },
      { ...h, "idempotency-key": "api-key-0001" },
    );
  const r = await confirm();
  assert.equal(r.status, 200);
  assert.equal(r.data.total, 33000);
  assert.deepEqual((await confirm()).data, r.data);
  const history = await call("/sales", "GET", undefined, h);
  assert.equal(history.data.items[0].receipt, r.data.receipt);
  assert.equal(history.data.items[0].lines[0].name, "9W LED bulb");
  assert.equal(history.data.total,1);
  assert.equal(history.data.hasNext,false);
  assert.equal((await call('/sales?query=9W%20LED', 'GET', undefined, h)).data.total,1);
  assert.equal((await call('/sales?page=0', 'GET', undefined, h)).status,422);
  assert.equal((await call("/sales/" + r.data.id + "/receipt", "GET", undefined, h)).data.receipt, r.data.receipt);
  assert.equal(
    (await call("/reports/daily", "GET", undefined, h)).data.total,
    33000,
  );
  assert.equal(
    (await call("/assistant/interpret", "POST", { text: "2 bulbs" }, h)).status,
    503,
  );
  assert.equal((await call("/auth/logout", "POST", {}, h)).status, 200);
  assert.equal((await call("/products", "GET", undefined, h)).status, 401);
  assert.equal((await call("/sales", "GET", undefined, h)).status, 401);
});
test("owner creates catalogue item; duplicate SKU rejected; unsafe origin rejected", async () => {
  const owner = await call("/auth/login", "POST", {
      username: "owner",
      password: "pilot-owner-demo",
    }),
    h = { cookie: owner.headers["set-cookie"].split(";")[0] };
  const product = {
    sku: "TEST-001",
    name: "Synthetic test lamp",
    category: "Lighting",
    supplier: "Test Supplier",
    unit: "piece",
    price: "34.50",
    cost: "10.00",
    stock: "10",
    threshold: "2",
    target: "15",
    aliases: "test lamp",
  };
  const r = await call("/products", "POST", product, h);
  assert.equal(r.status, 200);
  assert.equal(r.data.price, 3450);
  assert.equal(r.data.stock, 10000);
  assert.equal((await call("/products", "POST", product, h)).status, 409);
  assert.equal(
    (
      await call("/products", "POST", product, {
        ...h,
        origin: "https://untrusted.example",
      })
    ).status,
    403,
  );
});
