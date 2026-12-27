import { DatabaseSync } from "node:sqlite";
import { Database } from "../backend/database.mjs";
import { createHash } from "node:crypto";
import { readFileSync, lstatSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
const tables = [
  "products",
  "moves",
  "drafts",
  "sales",
  "orders",
  "order_lines",
  "invoices",
  "receipts",
  "idem",
  "audit",
];
export async function transfer(db, file, folder) {
  const source = new DatabaseSync(file, { readOnly: true });
  try {
    source.exec("PRAGMA query_only=ON; BEGIN");
    if (source.prepare("PRAGMA foreign_key_check").get())
      throw Error("Source integrity failure");
    return await db.tx(async () => {
      await db.run(
        "LOCK TABLE " +
          [...tables, "invoice_files", "users", "sessions"].join(",") +
          " IN ACCESS EXCLUSIVE MODE",
      );
      for (const table of [...tables, "invoice_files", "users", "sessions"])
        if (await db.get("SELECT 1 FROM " + table + " LIMIT 1"))
          throw Error("Target must be empty");
      const counts = {};
      let total = 0n;
      for (const table of tables) {
        const columns = (
          await db.all(
            "SELECT column_name FROM information_schema.columns WHERE table_schema=current_schema() AND table_name=? ORDER BY ordinal_position",
            table,
          )
        ).map((r) => r.column_name);
        const rows = source.prepare("SELECT * FROM " + table);
        if (
          rows
            .columns()
            .map((c) => c.name)
            .join() !== columns.join()
        )
          throw Error("Schema mismatch");
        let count = 0;
        for (const row of rows.iterate()) {
          await db.run(
            "INSERT INTO " +
              table +
              " VALUES(" +
              columns.map(() => "?").join() +
              ")",
            ...columns.map((c) => row[c]),
          );
          if (table === "sales") {
            const sum = JSON.parse(row.lines).reduce(
              (sum, l) =>
                sum + (BigInt(l.quantity) * BigInt(l.price) + 500n) / 1000n,
              0n,
            );
            if (sum !== BigInt(row.total)) throw Error("Sale mismatch");
            total += sum;
          }
          if (table === "invoices") {
            if (!/^[a-f0-9-]{36}$/i.test(row.id))
              throw Error("Invalid invoice ID");
            const path = join(folder, row.id);
            if (!lstatSync(path).isFile()) throw Error("Invalid invoice file");
            const bytes = readFileSync(path);
            if (createHash("sha256").update(bytes).digest("hex") !== row.hash)
              throw Error("Invoice checksum mismatch");
            await db.run(
              "INSERT INTO invoice_files VALUES(?,?)",
              row.id,
              bytes,
            );
          }
          count++;
        }
        if ((await db.get("SELECT count(*) n FROM " + table)).n !== count)
          throw Error("Count mismatch");
        counts[table] = count;
      }
      if (
        (await db.get("SELECT coalesce(sum(total),0)::text total FROM sales"))
          .total !== String(total)
      )
        throw Error("Total mismatch");
      if (
        await db.get(
          "SELECT sku FROM products p WHERE stock IS DISTINCT FROM (SELECT sum(delta) FROM moves WHERE sku=p.sku)",
        )
      )
        throw Error("Ledger mismatch");
      return { counts, paise: String(total) };
    });
  } finally {
    source.close();
  }
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  if (
    !process.argv[2] ||
    process.env.APP_ENV === "production" ||
    process.env.NODE_ENV === "production" ||
    process.env.RENDER === "true"
  )
    throw Error("Supply a synthetic staging snapshot");
  const db = new Database();
  try {
    console.log(await transfer(db, process.argv[2], process.argv[3]));
  } catch {
    console.error(
      "Import failed. Check empty target, source schema, files and balances.",
    );
    process.exitCode = 1;
  } finally {
    await db.close();
  }
}
