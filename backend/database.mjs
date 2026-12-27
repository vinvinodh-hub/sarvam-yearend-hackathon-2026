import pg from "pg";
import { AsyncLocalStorage } from "node:async_hooks";
import { readFile, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";
export class DomainError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
export function safe(value) {
  const n = Number(value);
  if (!Number.isSafeInteger(n)) throw Error("Unsafe integer");
  return n;
}
export class Database {
  context = new AsyncLocalStorage();
  constructor(url = process.env.DATABASE_URL) {
    let u;
    try {
      u = new URL(url);
    } catch {
      throw Error("Valid DATABASE_URL required");
    }
    if (
      !["postgres:", "postgresql:"].includes(u.protocol) ||
      !u.hostname ||
      !u.username ||
      u.pathname.length < 2 ||
      u.search
    )
      throw Error("Invalid database configuration");
    this.pool = new pg.Pool({
      connectionString: url,
      max: 8,
      connectionTimeoutMillis: 3000,
      statement_timeout: 15000,
      types: {
        getTypeParser: (oid, format) =>
          [20, 1700].includes(oid) ? safe : pg.types.getTypeParser(oid, format),
      },
    });
    this.pool.on("error", () => console.error("Database connection lost"));
  }
  query(sql, ...values) {
    let i = 0;
    return (this.context.getStore() ?? this.pool).query(
      sql.replace(/\?/g, () => "$" + ++i),
      values,
    );
  }
  async get(...args) {
    return (await this.query(...args)).rows[0];
  }
  async all(...args) {
    return (await this.query(...args)).rows;
  }
  run(...args) {
    return this.query(...args);
  }
  async tx(fn) {
    if (this.context.getStore()) throw Error("Nested transaction");
    const c = await this.pool.connect();
    let broken = false;
    try {
      await c.query("BEGIN");
      const result = await this.context.run(c, fn);
      await c.query("COMMIT");
      return result;
    } catch (e) {
      try {
        await c.query("ROLLBACK");
      } catch {
        broken = true;
      }
      if (e.code === "23505") throw new DomainError(409, "Duplicate record.");
      throw e;
    } finally {
      c.release(broken);
    }
  }
  close() {
    return this.pool.end();
  }
  async migrate() {
    const dir = new URL("../migrations/", import.meta.url);
    await this.tx(async () => {
      await this.run("SELECT pg_advisory_xact_lock(832471)");
      await this.run(
        "CREATE TABLE IF NOT EXISTS schema_versions(version text PRIMARY KEY, checksum text NOT NULL)",
      );
      for (const version of (await readdir(dir))
        .filter((x) => /^\d+\.sql$/.test(x))
        .sort()) {
        const sql = await readFile(new URL(version, dir), "utf8"),
          checksum = createHash("sha256").update(sql).digest("hex");
        const row = await this.get(
          "SELECT checksum FROM schema_versions WHERE version=?",
          version,
        );
        if (row) {
          if (row.checksum !== checksum)
            throw Error("Migration checksum mismatch");
          continue;
        }
        await this.context.getStore().query(sql);
        await this.run(
          "INSERT INTO schema_versions VALUES(?,?)",
          version,
          checksum,
        );
      }
    });
  }
}
