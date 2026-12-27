import { Database } from "../backend/database.mjs";
const db = new Database();
try {
  await db.migrate();
} catch {
  console.error("Migration failed. Check connection and schema versions.");
  process.exitCode = 1;
} finally {
  await db.close();
}
