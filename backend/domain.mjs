import { Database, DomainError, safe } from "./database.mjs";
import { productCandidates } from "./product-match.mjs";
export { DomainError };
import {
  randomUUID,
  createHash,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
const fail = (s, m) => {
  throw new DomainError(s, m);
};
const id = () => randomUUID(),
  now = () => new Date().toISOString();
const hash = (x) => createHash("sha256").update(x).digest("hex");
const norm = (x) =>
  String(x ?? "")
    .normalize("NFKC")
    .trim()
    .toLowerCase();
export function qty(v) {
  if (!/^\d{1,5}(\.\d{1,3})?$/.test(String(v)) || Number(v) <= 0)
    fail(422, "Quantity must be positive (up to 3 decimal places).");
  return Math.round(Number(v) * 1000);
}
const unitQty = (v, p) => {
  const q = qty(v);
  if (p.unit === "piece" && q % 1000 !== 0)
    fail(422, "Pieces must be whole numbers.");
  return q;
};
const amount = (q, price) => safe((BigInt(q) * BigInt(price) + 500n) / 1000n);
const unpack = (x) => JSON.parse(x);
const seed = [
  [
    "LED-9W-A",
    "9W LED bulb",
    "Lighting",
    "piece",
    120,
    8,
    10,
    40,
    "9w led bulb|led bulb 9w|9 watts bulb|9 வாட்ஸ் பல்பு|9 வாட்ஸ் LED பல்பு|9W LED பல்பு",
  ],
  [
    "WIRE-1.5-A",
    "1.5 sq.mm copper wire",
    "Wires",
    "metre",
    18,
    100,
    20,
    150,
    "1.5 wire|1.5 sq.mm copper wire|1.5 ஸ்கொயர் வயர்|1.5 sq.mm wire",
  ],
  [
    "SW-6A",
    "6A modular switch",
    "Switches",
    "piece",
    55,
    6,
    10,
    40,
    "switch|6a switch|சுவிட்ச்",
  ],
  [
    "WIRE-2.5-A",
    "2.5 sq.mm copper wire",
    "Wires",
    "metre",
    29,
    75,
    20,
    120,
    "2.5 wire|2.5 sq.mm wire",
  ],
  [
    "LED-12W",
    "12W LED bulb",
    "Lighting",
    "piece",
    160,
    25,
    8,
    40,
    "12w bulb|12 வாட்ஸ் பல்பு",
  ],
  [
    "LED-18W",
    "18W LED tube light",
    "Lighting",
    "piece",
    320,
    18,
    5,
    25,
    "tube light",
  ],
  ["SOCK-6A", "6A socket", "Switches", "piece", 85, 17, 10, 40, "socket"],
  [
    "SOCK-16A",
    "16A power socket",
    "Switches",
    "piece",
    145,
    8,
    8,
    25,
    "power socket",
  ],
  [
    "MCB-6A",
    "6A single pole MCB",
    "Protection",
    "piece",
    190,
    14,
    5,
    20,
    "mcb 6a",
  ],
  [
    "MCB-16A",
    "16A single pole MCB",
    "Protection",
    "piece",
    210,
    11,
    5,
    20,
    "mcb 16a",
  ],
  [
    "MCB-32A",
    "32A double pole MCB",
    "Protection",
    "piece",
    540,
    9,
    4,
    15,
    "mcb 32a",
  ],
  [
    "FAN-48",
    "48 inch ceiling fan",
    "Fans",
    "piece",
    1850,
    7,
    3,
    12,
    "ceiling fan",
  ],
  ["FAN-REG", "Fan regulator", "Fans", "piece", 290, 9, 5, 20, "regulator"],
  [
    "PLUG-6A",
    "6A three pin plug",
    "Accessories",
    "piece",
    65,
    30,
    10,
    50,
    "plug",
  ],
  [
    "PLUG-16A",
    "16A three pin plug",
    "Accessories",
    "piece",
    120,
    12,
    6,
    30,
    "16a plug",
  ],
  [
    "TAPE-BLK",
    "Black insulation tape",
    "Accessories",
    "piece",
    25,
    22,
    10,
    60,
    "tape",
  ],
  [
    "HOLDER-B22",
    "B22 bulb holder",
    "Lighting",
    "piece",
    40,
    19,
    10,
    40,
    "holder",
  ],
  [
    "PEND-HOLDER",
    "Pendant holder",
    "Lighting",
    "piece",
    65,
    15,
    5,
    25,
    "pendant holder",
  ],
  [
    "CONDUIT-20",
    "20mm PVC conduit",
    "Wires",
    "metre",
    24,
    65,
    20,
    100,
    "conduit",
  ],
  [
    "FLEX-20",
    "20mm flexible conduit",
    "Wires",
    "metre",
    32,
    50,
    15,
    80,
    "flex conduit",
  ],
  [
    "BOX-1M",
    "1 module surface box",
    "Switches",
    "piece",
    35,
    40,
    10,
    50,
    "box 1m",
  ],
  [
    "BOX-4M",
    "4 module surface box",
    "Switches",
    "piece",
    95,
    20,
    8,
    35,
    "box 4m",
  ],
  [
    "PLATE-4M",
    "4 module face plate",
    "Switches",
    "piece",
    75,
    20,
    8,
    35,
    "plate",
  ],
  ["BELL", "Electric door bell", "Accessories", "piece", 240, 9, 4, 15, "bell"],
  [
    "BELL-PUSH",
    "Bell push switch",
    "Switches",
    "piece",
    65,
    15,
    5,
    25,
    "bell push",
  ],
  ["FUSE-5A", "5A fuse", "Protection", "piece", 15, 35, 10, 50, "fuse"],
  [
    "WIRE-4-A",
    "4 sq.mm copper wire",
    "Wires",
    "metre",
    49,
    50,
    15,
    80,
    "4 wire",
  ],
  [
    "WIRE-0.75",
    "0.75 sq.mm flexible wire",
    "Wires",
    "metre",
    12,
    90,
    20,
    120,
    "flex wire",
  ],
  [
    "EXT-4",
    "4 socket extension board",
    "Accessories",
    "piece",
    390,
    12,
    4,
    20,
    "extension board",
  ],
  [
    "LED-PANEL",
    "12W round LED panel",
    "Lighting",
    "piece",
    390,
    8,
    4,
    15,
    "panel light",
  ],
  ["TESTER", "Line tester", "Accessories", "piece", 45, 25, 6, 35, "tester"],
  ["RCCB-40", "40A RCCB", "Protection", "piece", 1750, 4, 2, 8, "rccb"],
];
export class Store extends Database {
  async seed() {
    return await this.tx(async () => {
      await this.run("LOCK TABLE products IN EXCLUSIVE MODE");
      if (await this.get("SELECT sku FROM products LIMIT 1"))
        throw Error("Seed requires empty catalogue");
      for (const [
        sku,
        name,
        cat,
        unit,
        price,
        stock,
        threshold,
        target,
        aliases,
      ] of seed) {
        const supplier = ["Lighting", "Fans"].includes(cat)
          ? "Bright Electricals"
          : ["Wires"].includes(cat)
            ? "Metro Cable Traders"
            : "Sri Sakthi Supplies";
        await this.run(
          "INSERT INTO products VALUES(?,?,?,?,?,?,?,?,?,?,?)",
          sku,
          name,
          cat,
          unit,
          price * 100,
          stock * 1000,
          threshold * 1000,
          target * 1000,
          supplier,
          aliases,
          Math.round(price * 75),
        );
        await this.move(
          sku,
          stock * 1000,
          "opening",
          "seed",
          "system",
          "Synthetic opening stock",
        );
      }
    });
  }
  async user(username, role, password) {
    if (!password) return;
    const salt = id(),
      secret = scryptSync(password, salt, 64).toString("hex");
    const existing = await this.get(
      "SELECT * FROM users WHERE username=?",
      username,
    );
    if (
      !existing ||
      !timingSafeEqual(
        Buffer.from(existing.secret, "hex"),
        scryptSync(password, existing.salt, 64),
      )
    ) {
      await this.run(
        "INSERT INTO users VALUES(?,?,?,?) ON CONFLICT(username) DO UPDATE SET role=excluded.role,salt=excluded.salt,secret=excluded.secret",
        username,
        role,
        salt,
        secret,
      );
      await this.run("DELETE FROM sessions WHERE username=?", username);
    }
  }
  async login(username, password) {
    const u = await this.get("SELECT * FROM users WHERE username=?", username);
    if (
      !u ||
      typeof password !== "string" ||
      !timingSafeEqual(
        Buffer.from(u.secret, "hex"),
        scryptSync(password, u.salt, 64),
      )
    )
      fail(401, "Invalid credentials.");
    const token = id() + id();
    await this.run(
      "INSERT INTO sessions VALUES(?,?,?)",
      hash(token),
      u.username,
      Date.now() + 8 * 3600000,
    );
    return { token, username: u.username, role: u.role };
  }
  async session(token) {
    return await this.get(
      "SELECT u.username,u.role FROM sessions s JOIN users u ON u.username=s.username WHERE token=? AND expires>?",
      hash(token || ""),
      Date.now(),
    );
  }
  async logout(token) {
    await this.run("DELETE FROM sessions WHERE token=?", hash(token));
  }
  async createProduct(actor, input) {
    const sku = String(input.sku ?? "")
        .trim()
        .toUpperCase(),
      name = String(input.name ?? "").trim(),
      category = String(input.category ?? "").trim(),
      supplier = String(input.supplier ?? "").trim(),
      unit = input.unit,
      aliases = String(input.aliases ?? "").trim();
    if (
      !/^(?=.{2,32}$)[A-Z0-9-]+(?:\.[A-Z0-9-]+)*$/.test(sku) ||
      !name ||
      name.length > 100 ||
      !category ||
      category.length > 40 ||
      !supplier ||
      supplier.length > 80 ||
      aliases.length > 500 ||
      !["piece", "metre"].includes(unit)
    )
      fail(422, "Invalid catalogue fields.");
    const number = (v) => {
      if (!/^\d{1,5}(\.\d{1,2})?$/.test(String(v)))
        fail(422, "Invalid price or cost.");
      return Math.round(Number(v) * 100);
    };
    const price = number(input.price),
      cost = number(input.cost),
      qv = (v) => (Number(v) === 0 ? 0 : unitQty(v, { unit })),
      stock = qv(input.stock),
      threshold = qv(input.threshold),
      target = qv(input.target);
    if (target < threshold)
      fail(422, "Target stock must be at least the reorder threshold.");
    return await this.tx(async () => {
      if (await this.get("SELECT sku FROM products WHERE sku=?", sku))
        fail(409, "SKU already exists.");
      await this.run(
        "INSERT INTO products VALUES(?,?,?,?,?,?,?,?,?,?,?)",
        sku,
        name,
        category,
        unit,
        price,
        stock,
        threshold,
        target,
        supplier,
        aliases,
        cost,
      );
      await this.move(
        sku,
        stock,
        "opening",
        "catalogue",
        actor,
        "Opening stock",
      );
      await this.audit(actor, "catalogue.create", sku);
      return await this.product(sku);
    });
  }
  async product(sku) {
    const p = await this.get("SELECT * FROM products WHERE sku=?", String(sku));
    if (!p) fail(422, "Unknown product SKU.");
    return p;
  }
  async products(query = "") {
    const q = norm(query);
    return (await this.all("SELECT * FROM products ORDER BY name")).filter(
      (p) =>
        !q ||
        norm([p.name, p.sku, p.category, p.aliases].join("|")).includes(q),
    );
  }
  async resolve(query) {
    return productCandidates(await this.all("SELECT * FROM products"), query);
  }
  async move(sku, delta, type, ref, actor, reason = "") {
    await this.run(
      "INSERT INTO moves VALUES(?,?,?,?,?,?,?,?)",
      id(),
      sku,
      delta,
      type,
      ref,
      actor,
      reason,
      now(),
    );
  }
  async audit(actor, action, ref) {
    await this.run(
      "INSERT INTO audit VALUES(?,?,?,?,?)",
      id(),
      actor,
      action,
      ref,
      now(),
    );
  }
  async stock(sku, delta, type, ref, actor, reason = "") {
    const result = await this.run(
      "UPDATE products SET stock=stock+? WHERE sku=? AND stock+?>=0",
      delta,
      sku,
      delta,
    );
    if (!result.rowCount) fail(409, "Insufficient stock for " + sku);
    await this.move(sku, delta, type, ref, actor, reason);
  }
  async prepare(type, actor, payload) {
    const draft = { id: id(), version: 1, type, ...payload };
    await this.run(
      "INSERT INTO drafts(id,type,actor,payload,created) VALUES(?,?,?,?,?)",
      draft.id,
      type,
      actor,
      JSON.stringify(payload),
      now(),
    );
    return draft;
  }
  async lines(items, mode) {
    if (!Array.isArray(items) || !items.length || items.length > 50)
      fail(422, "Select 1–50 items.");
    const map = new Map();
    for (const x of items) {
      const p = await this.product(x.sku),
        q = unitQty(x.quantity, p);
      if (mode === "sale" && q < 1000)
        fail(422, "Bill quantities must be at least 1.");
      if (x.unit && x.unit !== p.unit) fail(422, "Unit mismatch for " + p.sku);
      const prev = map.get(p.sku);
      const price = mode === "sale" ? p.price : p.cost;
      if (prev) prev.quantity += q;
      else
        map.set(p.sku, {
          sku: p.sku,
          name: p.name,
          unit: p.unit,
          quantity: q,
          price,
        });
    }
    return [...map.values()].map((x) => ({
      ...x,
      total: amount(x.quantity, x.price),
    }));
  }
  async saleDraft(actor, items, payment) {
    if (!["cash", "upi"].includes(payment)) fail(422, "Select cash or UPI.");
    const lines = await this.lines(items, "sale");
    for (const l of lines)
      if ((await this.product(l.sku)).stock < l.quantity)
        fail(409, "Insufficient stock for " + l.name);
    return await this.prepare("sale", actor, {
      lines,
      payment,
      total: lines.reduce((s, l) => safe(s + l.total), 0),
    });
  }
  async lockProducts(lines) {
    await this.all(
      "SELECT sku FROM products WHERE sku=ANY(?::text[]) ORDER BY sku FOR UPDATE",
      lines.map((l) => l.sku),
    );
  }
  async confirm(type, actor, draftId, version, key, fn) {
    if (
      version !== 1 ||
      typeof key !== "string" ||
      key.length < 8 ||
      key.length > 128
    )
      fail(422, "Draft version and idempotency key required.");
    const operation = type + ":" + actor,
      request = hash(JSON.stringify([draftId, version]));
    return await this.tx(async () => {
      await this.run(
        "SELECT pg_advisory_xact_lock(hashtextextended(?,0))",
        JSON.stringify([operation, key]),
      );
      const prev = await this.get(
        "SELECT * FROM idem WHERE operation=? AND key=?",
        operation,
        key,
      );
      if (prev) {
        if (prev.request !== request) fail(409, "Idempotency key was reused.");
        return unpack(prev.response);
      }
      const d = await this.get(
        "SELECT * FROM drafts WHERE id=? AND actor=? AND type=? FOR UPDATE",
        draftId,
        actor,
        type,
      );
      if (!d) fail(404, "Draft not found.");
      if (
        d.status !== "pending" ||
        Date.now() - Date.parse(d.created) > 30 * 60000
      )
        fail(409, "Draft expired or already confirmed.");
      const payload = unpack(d.payload);
      if (type !== "receipt")
        await this.lockProducts(payload.lines ?? [payload]);
      const result = await fn(payload);
      await this.run(
        "UPDATE drafts SET status='confirmed' WHERE id=?",
        draftId,
      );
      await this.run(
        "INSERT INTO idem VALUES(?,?,?,?)",
        operation,
        key,
        request,
        JSON.stringify(result),
      );
      return result;
    });
  }
  async saleConfirm(actor, draftId, version, key) {
    return await this.confirm(
      "sale",
      actor,
      draftId,
      version,
      key,
      async (d) => {
        const saleId = id(),
          receipt = "SP-" + saleId.slice(0, 8).toUpperCase(),
          created = now();
        for (const l of d.lines) {
          if (l.quantity < 1000)
            fail(422, "Bill quantities must be at least 1.");
          if ((await this.product(l.sku)).price !== l.price)
            fail(409, "Price changed. Review cart again.");
          await this.stock(l.sku, -l.quantity, "sale", saleId, actor);
        }
        await this.run(
          "INSERT INTO sales VALUES(?,?,?,?,?,?,?)",
          saleId,
          receipt,
          actor,
          d.payment,
          d.total,
          JSON.stringify(d.lines),
          created,
        );
        await this.audit(actor, "sale.confirm", saleId);
        return { id: saleId, receipt, created, ...d };
      },
    );
  }
  async sale(id) {
    const s = await this.get("SELECT * FROM sales WHERE id=?", id);
    if (!s) fail(404, "Receipt not found.");
    return { ...s, lines: unpack(s.lines) };
  }
  async listSales() {
    const sales = await this.all(
      "SELECT id,receipt,payment,total,created,lines FROM sales ORDER BY created DESC,id DESC",
    );
    return sales.map((sale) => ({ ...sale, lines: unpack(sale.lines) }));
  }
  async salesPage({ query = "", from = "", to = "", payment = "", page = 1, pageSize = 20 } = {}) {
    const dateValid = (value) => !value || (/^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value);
    if (typeof query !== "string" || query.length > 120 || typeof from !== "string" || typeof to !== "string" || !dateValid(from) || !dateValid(to) || (from && to && from > to) || !["", "cash", "upi"].includes(payment) || !Number.isInteger(page) || page < 1 || page > 999999 || !Number.isInteger(pageSize) || pageSize < 1 || pageSize > 50) fail(422, "Invalid bill-history search or page.");
    const where = [], values = [];
    if (query.trim()) {
      where.push("(strpos(lower(s.receipt),lower(?))>0 OR EXISTS (SELECT 1 FROM jsonb_array_elements(s.lines::jsonb) AS line WHERE strpos(lower(line->>'name'),lower(?))>0))");
      values.push(query.trim(), query.trim());
    }
    if (from) { where.push("(s.created::timestamptz AT TIME ZONE 'Asia/Kolkata')::date>=?::date"); values.push(from); }
    if (to) { where.push("(s.created::timestamptz AT TIME ZONE 'Asia/Kolkata')::date<=?::date"); values.push(to); }
    if (payment) { where.push("s.payment=?"); values.push(payment); }
    const predicate = where.length ? " WHERE " + where.join(" AND ") : "";
    const total = (await this.get("SELECT count(*)::int AS total FROM sales s" + predicate, ...values)).total;
    const rows = await this.all("SELECT s.id,s.receipt,s.payment,s.total,s.created,s.lines FROM sales s" + predicate + " ORDER BY s.created DESC,s.id DESC LIMIT ? OFFSET ?", ...values, pageSize, (page - 1) * pageSize);
    return {items:rows.map(s=>({...s,lines:unpack(s.lines)})),page,pageSize,total,totalPages:Math.ceil(total/pageSize),hasPrevious:page>1,hasNext:page*pageSize<total};
  }
  async adjustDraft(actor, sku, quantity, reason) {
    const p = await this.product(sku);
    if (
      typeof reason !== "string" ||
      reason.trim().length < 3 ||
      reason.length > 200
    )
      fail(422, "A reason is required.");
    const q = quantity === 0 || quantity === "0" ? 0 : unitQty(quantity, p);
    return await this.prepare("adjustment", actor, {
      sku,
      quantity: q,
      previous: p.stock,
      reason: reason.trim(),
    });
  }
  async adjustConfirm(actor, d, v, k) {
    return await this.confirm("adjustment", actor, d, v, k, async (p) => {
      if ((await this.product(p.sku)).stock !== p.previous)
        fail(409, "Stock changed. Recount first.");
      const ref = id();
      await this.stock(
        p.sku,
        p.quantity - p.previous,
        "adjustment",
        ref,
        actor,
        p.reason,
      );
      await this.audit(actor, "inventory.adjust", ref);
      return { id: ref, sku: p.sku, stock: p.quantity };
    });
  }
  async reorder() {
    return Promise.all(
      (await this.products())
        .filter((p) => p.stock < p.threshold)
        .map(async (p) => {
          const { outstanding } = await this.get(
            "SELECT COALESCE(SUM(l.ordered-l.received),0) outstanding FROM order_lines l JOIN orders o ON o.id=l.po WHERE l.sku=? AND o.status IN ('draft','approved','ordered','partially_received')",
            p.sku,
          );
          return {
            ...p,
            outstanding,
            suggested: Math.max(0, p.target - p.stock - outstanding),
          };
        }),
    );
  }
  async orders() {
    return Promise.all(
      (await this.all("SELECT * FROM orders ORDER BY created DESC")).map(
        async (o) => ({
          ...o,
          lines: await this.all(
            "SELECT l.*,p.name,p.unit FROM order_lines l JOIN products p ON p.sku=l.sku WHERE po=?",
            o.id,
          ),
        }),
      ),
    );
  }
  async orderCreate(actor, supplier, items) {
    const lines = await this.lines(items, "po");
    for (const l of lines)
      if ((await this.product(l.sku)).supplier !== supplier)
        fail(422, "Product is not assigned to that supplier.");
    return await this.tx(async () => {
      const po = id(),
        number = "PO-" + po.slice(0, 8).toUpperCase();
      await this.run(
        "INSERT INTO orders VALUES(?,?,?,?,?,?)",
        po,
        number,
        supplier,
        "draft",
        actor,
        now(),
      );
      for (const l of lines)
        await this.run(
          "INSERT INTO order_lines(po,sku,ordered,cost) VALUES(?,?,?,?)",
          po,
          l.sku,
          l.quantity,
          l.price,
        );
      await this.audit(actor, "po.draft", po);
      return { id: po, number, status: "draft" };
    });
  }
  async transition(actor, po, from, to) {
    return await this.tx(async () => {
      const o = await this.get(
        "SELECT * FROM orders WHERE id=? FOR UPDATE",
        po,
      );
      if (!o) fail(404, "Order not found.");
      if (o.status === to) return o;
      if (o.status !== from) fail(409, "Invalid order transition.");
      await this.run("UPDATE orders SET status=? WHERE id=?", to, po);
      await this.audit(actor, "po." + to, po);
      return { ...o, status: to };
    });
  }
  async receiveDraft(actor, po, items, invoice = null, invoiceNumber = "") {
    const o = await this.get("SELECT * FROM orders WHERE id=? FOR UPDATE", po);
    if (!o || !["ordered", "partially_received"].includes(o.status))
      fail(409, "Select an outstanding ordered PO.");
    const lines = await this.lines(items, "receipt");
    for (const l of lines) {
      const r = await this.get(
        "SELECT * FROM order_lines WHERE po=? AND sku=?",
        po,
        l.sku,
      );
      if (!r || r.ordered - r.received < l.quantity)
        fail(409, "Quantity exceeds outstanding PO amount.");
      l.price = r.cost;
      l.total = amount(l.quantity, l.price);
    }
    const number = norm(invoiceNumber).replace(/\s+/g, "");
    if (
      invoice &&
      !(await this.get("SELECT id FROM invoices WHERE id=?", invoice))
    )
      fail(422, "Unknown invoice.");
    if (invoice && !number) fail(422, "Review and enter invoice number.");
    return await this.prepare("receipt", actor, {
      po,
      lines,
      invoice,
      identity: number ? norm(o.supplier) + ":" + number : null,
    });
  }
  async receiveConfirm(actor, d, v, k) {
    return await this.confirm("receipt", actor, d, v, k, async (p) => {
      const o = await this.get(
        "SELECT * FROM orders WHERE id=? FOR UPDATE",
        p.po,
      );
      if (!o || !["ordered", "partially_received"].includes(o.status))
        fail(409, "PO is no longer outstanding.");
      if (
        (p.invoice &&
          (await this.get(
            "SELECT id FROM receipts WHERE invoice=?",
            p.invoice,
          ))) ||
        (p.identity &&
          (await this.get(
            "SELECT id FROM receipts WHERE identity=?",
            p.identity,
          )))
      )
        fail(
          409,
          "Invoice previously received. Review split delivery manually.",
        );
      await this.lockProducts(p.lines);
      const ref = id();
      for (const l of p.lines) {
        const r = await this.run(
          "UPDATE order_lines SET received=received+? WHERE po=? AND sku=? AND received+?<=ordered",
          l.quantity,
          p.po,
          l.sku,
          l.quantity,
        );
        if (!r.rowCount) fail(409, "Quantity exceeds outstanding PO amount.");
        await this.stock(l.sku, l.quantity, "receipt", ref, actor);
      }
      await this.run(
        "INSERT INTO receipts VALUES(?,?,?,?,?,?,?)",
        ref,
        p.po,
        p.invoice,
        p.identity,
        JSON.stringify(p.lines),
        actor,
        now(),
      );
      const open = (
        await this.get(
          "SELECT COUNT(*) n FROM order_lines WHERE po=? AND received<ordered",
          p.po,
        )
      ).n;
      await this.run(
        "UPDATE orders SET status=? WHERE id=?",
        open ? "partially_received" : "received",
        p.po,
      );
      await this.audit(actor, "receipt.confirm", ref);
      return {
        id: ref,
        status: open ? "partially_received" : "received",
        ...p,
      };
    });
  }
  async daily() {
    const date = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
    const sales = (await this.all("SELECT * FROM sales")).filter(
      (s) =>
        new Intl.DateTimeFormat("en-CA", {
          timeZone: "Asia/Kolkata",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        }).format(new Date(s.created)) === date,
    );
    return {
      date,
      total: sales.reduce((a, s) => safe(a + s.total), 0),
      count: sales.length,
      low: (
        await this.get("SELECT COUNT(*) n FROM products WHERE stock<threshold")
      ).n,
      open: (
        await this.get(
          "SELECT COUNT(*) n FROM orders WHERE status IN ('approved','ordered','partially_received')",
        )
      ).n,
      payment: {
        cash: sales
          .filter((s) => s.payment === "cash")
          .reduce((a, s) => safe(a + s.total), 0),
        upi: sales
          .filter((s) => s.payment === "upi")
          .reduce((a, s) => safe(a + s.total), 0),
      },
    };
  }
}
