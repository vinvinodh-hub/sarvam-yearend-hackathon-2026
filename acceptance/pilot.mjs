import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
const catalogue = JSON.parse(
  readFileSync(new URL("catalogue.json", import.meta.url)),
);
const key = "approved-pilot-330-dec27-2026";
const items = [
  { sku: "LED-9W-A", quantity: 2, unit: "piece" },
  { sku: "WIRE-1.5-A", quantity: 5, unit: "metre" },
];
function exact(d) {
  assert.equal(d.payment, "upi");
  assert.equal(d.total, 33000);
  assert.deepEqual(
    d.lines.map(({ sku, price, quantity, unit, total }) => [
      sku,
      price,
      quantity,
      unit,
      total,
    ]),
    [
      ["LED-9W-A", 12000, 2000, "piece", 24000],
      ["WIRE-1.5-A", 1800, 5000, "metre", 9000],
    ],
  );
}
export async function pilot(store, base, register) {
  const sessions = new Map();
  async function call(role, path, body, status = 200) {
    const response = await fetch(base + "/api/v1" + path, {
      method: body ? "POST" : "GET",
      redirect: "error",
      signal: AbortSignal.timeout(12000),
      headers: {
        "content-type": "application/json",
        cookie: sessions.get(role) ?? "",
        ...(path.endsWith("/confirm") ? { "idempotency-key": key } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    assert.equal(response.status, status);
    if (path === "/auth/login")
      sessions.set(role, response.headers.get("set-cookie").split(";")[0]);
    return response.json();
  }
  try {
    for (const role of ["owner", "staff"]) {
      await call(role, "/auth/login", {
        username: role,
        password: process.env[role.toUpperCase() + "_PASSWORD"],
      });
      assert.equal((await call(role, "/auth/me")).role, role);
    }
    await call("staff", "/products", {}, 403);
    await call("staff", "/inventory/adjustments/drafts", {}, 403);
    console.log("PilotCheck roles verified");
    const prior = await store.get(
      "SELECT response FROM idem WHERE operation=? AND key=?",
      "sale:owner",
      key,
    );
    const sales = await call("owner", "/sales");
    assert.equal(sales.items.length, prior ? 1 : 0);
    assert.equal((await store.get("SELECT count(*) AS n FROM invoices")).n, 0);
    assert.equal((await call("owner", "/purchase-orders")).length, 0);
    const current = await call("owner", "/products");
    const available = new Set(current.map((p) => p.sku));
    for (const p of current) {
      const expected = catalogue.find((row) => row.sku === p.sku);
      assert.ok(expected);
      const sold = prior
        ? (items.find((i) => i.sku === p.sku)?.quantity ?? 0) * 1000
        : 0;
      assert.deepEqual(p, { ...expected, stock: expected.stock - sold });
    }
    if (register && !prior) {
      for (const p of catalogue) {
        if (available.has(p.sku)) continue;
        const created = await call("owner", "/products", {
          ...p,
          price: p.price / 100,
          cost: p.cost / 100,
          threshold: p.threshold / 1000,
          target: p.target / 1000,
          stock: p.stock / 1000,
        });
        assert.deepEqual(created, p);
      }
    }
    assert.equal((await call("staff", "/inventory")).length, 32);
    assert.ok((await call("owner", "/purchase-orders/suggestions")).length);
    assert.equal(
      (
        await call(
          "staff",
          "/products?query=" + encodeURIComponent("9W LED பல்பு"),
        )
      )[0]?.sku,
      "LED-9W-A",
    );
    console.log("PilotCheck catalogue 32 Tamil lookup and inventory verified");
    let sale;
    if (prior) sale = JSON.parse(prior.response);
    else {
      assert.ok(register);
      const d = await call("owner", "/sales/drafts", { items, payment: "upi" });
      assert.equal(d.version, 1);
      exact(d);
      const saved = await store.get(
        "SELECT payload FROM drafts WHERE id=? AND actor='owner' AND type='sale' AND status='pending'",
        d.id,
      );
      exact(JSON.parse(saved.payload));
      sale = await call("owner", "/sales/" + d.id + "/confirm", {
        draft_version: 1,
      });
    }
    exact(sale);
    const receipt = await call("staff", "/sales/" + sale.id + "/receipt");
    exact(receipt);
    assert.equal(receipt.receipt, sale.receipt);
    assert.equal((await call("owner", "/sales")).items.length, 1);
    const stock = await call("staff", "/products");
    assert.equal(stock.find((p) => p.sku === items[0].sku).stock, 6000);
    assert.equal(stock.find((p) => p.sku === items[1].sku).stock, 95000);
    for (const { sku } of items)
      assert.equal(
        (await call("staff", "/inventory/" + sku + "/movements")).filter(
          (m) => m.type === "sale" && m.reference === sale.id,
        ).length,
        1,
      );
    assert.equal((await call("owner", "/reports/daily")).total, 33000);
    console.log(
      "PilotCheck verified one INR330 receipt stock 6 and 95 fingerprint " +
        createHash("sha256").update(sale.id).digest("hex").slice(0, 12),
    );
  } finally {
    for (const role of sessions.keys()) await call(role, "/auth/logout", {});
  }
}
