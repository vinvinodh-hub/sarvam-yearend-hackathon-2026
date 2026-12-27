import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";

export function recovery() {
  process.umask(0o077);
  const dir = mkdtempSync(join(tmpdir(), "pilot-restore-"));
  const cluster = join(dir, "pg");
  const dump = join(dir, "backup.dump");
  const source = new URL(process.env.DATABASE_URL);
  const bin = "/usr/lib/postgresql/17/bin/";
  const local = {
    PATH: bin + ":/usr/bin:/bin",
    HOME: dir,
    PGHOST: dir,
    PGUSER: "drill",
    PGDATABASE: "postgres",
    LC_ALL: "C",
  };
  function command(tool, args, env = local) {
    return execFileSync(bin + tool, args, {
      env,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      timeout: 60000,
    }).trim();
  }
  let started = false;
  try {
    console.log("PilotCheck starting logical export");
    command(
      "pg_dump",
      [
        "-Fc",
        "--no-owner",
        "--no-acl",
        "--schema=public",
        "--exclude-table-data=public.users",
        "--exclude-table-data=public.sessions",
        "--exclude-table-data=public.invoice_files",
        "--exclude-table-data=public.invoices",
        "-f",
        dump,
      ],
      {
        ...local,
        PGHOST: source.hostname,
        PGPORT: source.port || "5432",
        PGUSER: decodeURIComponent(source.username),
        PGPASSWORD: decodeURIComponent(source.password),
        PGDATABASE: decodeURIComponent(source.pathname.slice(1)),
        PGOPTIONS: "-c default_transaction_read_only=on",
      },
    );
    console.log("PilotCheck export completed");
    command("initdb", [
      "-U",
      "drill",
      "-D",
      cluster,
      "--auth-local=trust",
      "--auth-host=reject",
      "--no-locale",
      "-E",
      "UTF8",
      "--no-sync",
    ]);
    command("pg_ctl", [
      "-D",
      cluster,
      "-l",
      join(dir, "postgres.log"),
      "-o",
      "-k " +
        dir +
        " -c listen_addresses='' -c shared_buffers=16MB -c max_connections=12",
      "-w",
      "start",
    ]);
    started = true;
    console.log("PilotCheck restoring on isolated Unix socket");
    // Skip the schema itself. initdb already created public in the scratch database.
    const toc = command("pg_restore", ["--list", dump]);
    const list = join(dir, "objects.list");
    writeFileSync(
      list,
      toc
        .split("\n")
        .filter((row) => !row.includes(" SCHEMA - public "))
        .join("\n") + "\n",
    );
    command("pg_restore", [
      "--use-list",
      list,
      "--no-owner",
      "--no-acl",
      "--exit-on-error",
      "--single-transaction",
      "--dbname=postgres",
      dump,
    ]);
    const result = command("psql", [
      "-XAt",
      "-v",
      "ON_ERROR_STOP=1",
      "-c",
      `SELECT (SELECT count(*) FROM products),(SELECT count(*) FROM moves),(SELECT count(*) FROM sales),(SELECT sum(total) FROM sales),(SELECT count(*) FROM users),(SELECT count(*) FROM sessions),(SELECT count(*) FROM products p WHERE stock IS DISTINCT FROM (SELECT sum(delta) FROM moves WHERE sku=p.sku)),(SELECT count(*) FROM sales s JOIN idem i ON i.response::json->>'id'=s.id WHERE i.response::json->>'receipt'=s.receipt AND payment='upi' AND total=33000),(SELECT count(*) FROM schema_versions WHERE version='001.sql'),(SELECT stock FROM products WHERE sku='LED-9W-A'),(SELECT stock FROM products WHERE sku='WIRE-1.5-A')`,
    ]);
    assert.equal(result, "32|34|1|33000|0|0|0|1|1|6000|95000");
    console.log(
      "PilotCheck restore passed 32 products 34 movements one matching receipt ledger reconciled zero credentials and sessions",
    );
  } finally {
    if (started) command("pg_ctl", ["-D", cluster, "-m", "fast", "-w", "stop"]);
    rmSync(dir, { recursive: true, force: true });
  }
}
