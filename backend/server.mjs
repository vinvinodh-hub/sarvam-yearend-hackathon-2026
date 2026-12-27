import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { resolve, extname, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID, createHash } from "node:crypto";
import { Store, DomainError } from "./domain.mjs";
import * as ai from "./sarvam.mjs";
const root = fileURLToPath(new URL("../frontend/", import.meta.url));
const production =
  process.env.APP_ENV === "production" ||
  process.env.NODE_ENV === "production" ||
  process.env.RENDER === "true";
const appOrigin = (
  process.env.APP_ORIGIN || process.env.RENDER_EXTERNAL_URL
)?.replace(/\/$/, "");
export const store = new Store();
if (
  production &&
  (process.env.OWNER_PASSWORD === process.env.STAFF_PASSWORD ||
    !process.env.OWNER_PASSWORD ||
    !process.env.STAFF_PASSWORD ||
    Math.min(
      process.env.OWNER_PASSWORD.length,
      process.env.STAFF_PASSWORD.length,
    ) < 12 ||
    !appOrigin?.startsWith("https://") ||
    new URL(appOrigin).origin !== appOrigin)
)
  throw new Error(
    "Production requires unique strong passwords and an HTTPS app origin.",
  );
try {
  await store.tx(async () => {
    await store.run("SELECT pg_advisory_xact_lock(832472)");
    await store.user(
      "owner",
      "owner",
      process.env.OWNER_PASSWORD || "pilot-owner-demo",
    );
    await store.user(
      "staff",
      "staff",
      process.env.STAFF_PASSWORD || "pilot-staff-demo",
    );
  });
} catch {
  await store.close();
  throw Error(
    "Database startup failed. Verify connectivity and apply migrations.",
  );
}
const port = Number(process.env.PORT || 8080),
  host = process.env.HOST || "127.0.0.1";
const errors = (status, message) => {
  throw new DomainError(status, message);
};
function respond(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(data));
}
async function bytes(req, limit = 65536) {
  let size = 0;
  const data = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) errors(413, "Upload too large.");
    data.push(chunk);
  }
  return Buffer.concat(data);
}
async function json(req) {
  if (!String(req.headers["content-type"]).startsWith("application/json"))
    errors(415, "JSON required.");
  try {
    return JSON.parse((await bytes(req)).toString());
  } catch (e) {
    if (e instanceof DomainError) throw e;
    errors(400, "Invalid JSON.");
  }
}
const token = (req) =>
  req.headers.cookie?.match(/(?:^|;\s*)pilot_session=([^;]+)/)?.[1] || "";
const rate = new Map();
function limit(key, max, window = 60000) {
  const t = Date.now(),
    r = rate.get(key);
  if (!r || r.end < t) {
    rate.set(key, { n: 1, end: t + window });
    return;
  }
  if (++r.n > max) errors(429, "Too many requests. Please wait.");
}
setInterval(() => {
  for (const [k, v] of rate) if (v.end < Date.now()) rate.delete(k);
}, 60000).unref();
const fileTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".json": "application/json",
};
export async function handler(req, res) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Permissions-Policy", "microphone=(self)");
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; media-src 'self' blob: data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
  );
  try {
    const u = new URL(req.url, "http://localhost"),
      p = u.pathname,
      m = req.method;
    if (!p.startsWith("/api/")) {
      if (m !== "GET" && m !== "HEAD") errors(405, "Method not allowed.");
      const path = resolve(root, p === "/" ? "index.html" : "." + p);
      if (
        !path.startsWith(root) ||
        !existsSync(path) ||
        !fileTypes[extname(path)]
      )
        errors(404, "Not found.");
      res.writeHead(200, {
        "Content-Type": fileTypes[extname(path)],
        "Cache-Control": "no-cache",
      });
      return res.end(m === "HEAD" ? undefined : readFileSync(path));
    }
    if (!["GET", "HEAD"].includes(m) && req.headers.origin) {
      const allowed = production
        ? [appOrigin]
        : [appOrigin, "http://localhost:" + port, "http://127.0.0.1:" + port];
      if (!allowed.includes(req.headers.origin)) errors(403, "Origin denied.");
    }
    const route = p.replace(/^\/api\/v1/, "");
    const reply = (data) => respond(res, 200, data);
    if (route === "/live" && m === "GET") return reply({ status: "ok" });
    if (route === "/ready" && m === "GET") {
      try {
        await store.get("SELECT sku FROM products LIMIT 1");
        return reply({ status: "ready" });
      } catch {
        return respond(res, 503, { status: "unavailable" });
      }
    }
    if (route === "/health" && m === "GET")
      return reply({
        status: "ok",
        aiConfigured: !!process.env.SARVAM_API_KEY,
        mode: production ? "production" : "demo",
      });
    if (route === "/auth/login" && m === "POST") {
      limit("login:" + req.socket.remoteAddress, 8);
      const b = await json(req),
        s = await store.login(b.username, b.password);
      res.setHeader(
        "Set-Cookie",
        "pilot_session=" +
          s.token +
          "; Path=/; HttpOnly; SameSite=Strict; Max-Age=28800" +
          (production ? "; Secure" : ""),
      );
      return reply({ username: s.username, role: s.role });
    }
    const user = await store.session(token(req));
    if (!user) errors(401, "Sign in to continue.");
    const actor = user.username,
      owner = () => {
        if (user.role !== "owner") errors(403, "Owner approval required.");
      };
    if (route === "/auth/me" && m === "GET") return reply(user);
    if (route === "/auth/logout" && m === "POST") {
      await store.logout(token(req));
      res.setHeader(
        "Set-Cookie",
        "pilot_session=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0" +
          (production ? "; Secure" : ""),
      );
      return reply({ ok: true });
    }
    if (route === "/products" && m === "GET")
      return reply(await store.products(u.searchParams.get("query") || ""));
    if (route === "/products" && m === "POST") {
      owner();
      return reply(await store.createProduct(actor, await json(req)));
    }
    if (route === "/inventory" && m === "GET")
      return reply(
        u.searchParams.get("low_stock") === "true"
          ? await store.reorder()
          : await store.products(),
      );
    let match = route.match(/^\/inventory\/([^/]+)\/movements$/);
    if (match && m === "GET") {
      const sku = decodeURIComponent(match[1]);
      await store.product(sku);
      return reply(
        await store.all(
          "SELECT * FROM moves WHERE sku=? ORDER BY created DESC",
          sku,
        ),
      );
    }
    if (route === "/reports/daily" && m === "GET")
      return reply(await store.daily());
    if (route === "/sales" && m === "GET")
      return reply(await store.listSales());
    if (route === "/sales/drafts" && m === "POST") {
      const b = await json(req);
      return reply(await store.saleDraft(actor, b.items, b.payment));
    }
    match = route.match(/^\/sales\/([^/]+)\/confirm$/);
    if (match && m === "POST") {
      const b = await json(req);
      return reply(
        await store.saleConfirm(
          actor,
          match[1],
          b.draft_version,
          req.headers["idempotency-key"],
        ),
      );
    }
    match = route.match(/^\/sales\/([^/]+)\/receipt$/);
    if (match && m === "GET") return reply(await store.sale(match[1]));
    if (route === "/inventory/adjustments/drafts" && m === "POST") {
      owner();
      const b = await json(req);
      return reply(await store.adjustDraft(actor, b.sku, b.quantity, b.reason));
    }
    match = route.match(/^\/inventory\/adjustments\/([^/]+)\/confirm$/);
    if (match && m === "POST") {
      owner();
      const b = await json(req);
      return reply(
        await store.adjustConfirm(
          actor,
          match[1],
          b.draft_version,
          req.headers["idempotency-key"],
        ),
      );
    }
    if (route === "/purchase-orders" && m === "GET")
      return reply(await store.orders());
    if (route === "/purchase-orders/suggestions" && m === "GET")
      return reply(await store.reorder());
    if (route === "/purchase-orders/drafts" && m === "POST") {
      const b = await json(req);
      return reply(await store.orderCreate(actor, b.supplier, b.items));
    }
    match = route.match(/^\/purchase-orders\/([^/]+)\/(approve|mark-ordered)$/);
    if (match && m === "POST") {
      owner();
      return reply(
        await store.transition(
          actor,
          match[1],
          ...(match[2] === "approve"
            ? ["draft", "approved"]
            : ["approved", "ordered"]),
        ),
      );
    }
    if (route === "/goods-receipts/drafts" && m === "POST") {
      const b = await json(req);
      return reply(
        await store.receiveDraft(
          actor,
          b.po,
          b.items,
          b.invoice || null,
          b.invoiceNumber,
        ),
      );
    }
    match = route.match(/^\/goods-receipts\/([^/]+)\/confirm$/);
    if (match && m === "POST") {
      const b = await json(req);
      return reply(
        await store.receiveConfirm(
          actor,
          match[1],
          b.draft_version,
          req.headers["idempotency-key"],
        ),
      );
    }
    if (route === "/voice/transcribe" && m === "POST") {
      limit("ai:" + actor, 15);
      const mime = String(req.headers["content-type"]).split(";")[0];
      if (
        ![
          "audio/webm",
          "audio/mp4",
          "audio/wav",
          "audio/mpeg",
          "audio/ogg",
          "video/webm",
        ].includes(mime)
      )
        errors(415, "Unsupported audio format.");
      return reply(
        await ai.transcribe(
          await bytes(req, 8 * 1024 * 1024),
          mime,
          u.searchParams.get("language"),
        ),
      );
    }
    if (route === "/assistant/interpret" && m === "POST") {
      limit("ai:" + actor, 15);
      const b = await json(req);
      return reply(await ai.interpret(b.text, store, actor));
    }
    if (route === "/voice/speak" && m === "POST") {
      limit("ai:" + actor, 15);
      const b = await json(req);
      return reply(await ai.speak(b.text, b.language));
    }
    if (route === "/invoices" && m === "GET")
      return reply(
        await store.all(
          "SELECT id,filename,status,created FROM invoices ORDER BY created DESC LIMIT 50",
        ),
      );
    if (route === "/invoices" && m === "POST") {
      limit("doc:" + actor, 5);
      const mime = String(req.headers["content-type"]).split(";")[0],
        data = await bytes(req, 10 * 1024 * 1024),
        valid =
          (mime === "application/pdf" &&
            data.subarray(0, 5).toString() === "%PDF-") ||
          (mime === "image/png" &&
            data
              .subarray(0, 8)
              .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) ||
          (mime === "image/jpeg" &&
            data[0] === 255 &&
            data[1] === 216 &&
            data[2] === 255);
      if (!valid) errors(415, "Only PDF, PNG and JPEG invoices are accepted.");
      const hash = createHash("sha256").update(data).digest("hex");
      const existing = await store.get(
        "SELECT id,status,filename FROM invoices WHERE hash=?",
        hash,
      );
      if (existing && existing.status !== "manual_review")
        return reply(existing);
      const id = existing?.id || randomUUID(),
        filename = basename(
          decodeURIComponent(String(req.headers["x-filename"] || "invoice")),
        ).slice(0, 120);
      if (!existing) {
        await store.tx(async () => {
          await store.run(
            "INSERT INTO invoices(id,hash,filename,status,created) VALUES(?,?,?,?,?)",
            id,
            hash,
            filename,
            "manual_review",
            new Date().toISOString(),
          );
          await store.run("INSERT INTO invoice_files VALUES(?,?)", id, data);
        });
      }
      try {
        const job = await ai.extractInvoice(data, mime, filename, id);
        await store.run(
          "UPDATE invoices SET status='pending',job=? WHERE id=?",
          job,
          id,
        );
        return reply({ id, status: "pending", filename });
      } catch (e) {
        return reply({
          id,
          status: "manual_review",
          filename,
          message: e.message,
        });
      }
    }
    match = route.match(/^\/invoices\/([^/]+)$/);
    if (match && m === "GET") {
      const row = await store.get(
        "SELECT * FROM invoices WHERE id=?",
        match[1],
      );
      if (!row) errors(404, "Invoice not found.");
      if (row.job && ["pending", "running"].includes(row.status)) {
        limit("poll:" + actor, 30);
        const result = await ai.invoiceStatus(row.job);
        await store.run(
          "UPDATE invoices SET status=?,result=? WHERE id=?",
          result.status,
          result.result ? JSON.stringify(result) : null,
          row.id,
        );
        row.status = result.status;
        row.result = result.result ? JSON.stringify(result) : null;
      }
      return reply({
        id: row.id,
        filename: row.filename,
        status: row.status,
        extraction: row.result
          ? (JSON.parse(row.result).fields ?? JSON.parse(row.result))
          : null,
        annotations: row.result ? JSON.parse(row.result).annotations : null,
      });
    }
    errors(404, "Endpoint not found.");
  } catch (e) {
    if (!(e instanceof DomainError))
      console.error("Internal error:", e.name, e.code || "");
    if (!res.headersSent)
      respond(res, e.status || 500, {
        error: e.status ? e.message : "Unexpected server error.",
      });
    else res.end();
  }
}
export const server = createServer(handler);
// A bounded, read-only verification for the Singapore pilot cutover.
// Never fail readiness or expose shop data if the optional check fails.
if (
  process.env.RENDER_SERVICE_ID === "srv-dcoe0mcipgvc73f67em0" &&
  Date.now() < Date.parse("2026-12-27T12:00:00Z")
) {
  try {
    const row = await store.get(`SELECT s.id FROM sales s
      JOIN idem i ON (i.response::json->>'id')=s.id
      WHERE i.operation='sale:owner' AND i.key='approved-pilot-330-dec27-2026'
      AND i.response::json->>'receipt'=s.receipt AND s.total=33000 AND s.payment='upi'
      AND (SELECT count(*) FROM sales)=1 AND (SELECT count(*) FROM products)=32
      AND (SELECT stock FROM products WHERE sku='LED-9W-A')=6000
      AND (SELECT stock FROM products WHERE sku='WIRE-1.5-A')=95000
      AND (SELECT count(*) FROM moves WHERE reference=s.id AND type='sale')=2
      AND NOT EXISTS (SELECT 1 FROM products p WHERE stock IS DISTINCT FROM
        (SELECT sum(delta) FROM moves WHERE sku=p.sku))`);
    if (
      row &&
      createHash("sha256").update(row.id).digest("hex").slice(0, 12) ===
        "104fb1851675"
    )
      console.log(
        "PilotCheck persisted original receipt and reconciled inventory",
      );
    else console.warn("PilotCheck snapshot changed");
  } catch {
    console.warn("PilotCheck unavailable");
  }
}
if (process.argv[1] === fileURLToPath(import.meta.url))
  server.listen(port, host, () =>
    console.log("Shop Pilot AI listening on http://" + host + ":" + port),
  );

for (const signal of ["SIGTERM", "SIGINT"])
  process.once(signal, () => server.close(() => store.close()));
