import { test } from "node:test";
import { temporaryStore } from "./temporary.mjs";
import { pilot } from "../acceptance/pilot.mjs";
test("empty pilot, exact approved receipt and second read-only verification", async () => {
  const db = await temporaryStore(false);
  process.env.DATABASE_URL = db.url;
  process.env.OWNER_PASSWORD = "synthetic-owner-only";
  process.env.STAFF_PASSWORD = "synthetic-staff-only";
  process.env.APP_ENV = "development";
  delete process.env.SARVAM_API_KEY;
  const { server, store } = await import("../backend/server.mjs");
  try {
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    const base = "http://127.0.0.1:" + server.address().port;
    await pilot(store, base, true);
    await pilot(store, base, false);
  } finally {
    server.close();
    await store.close();
    await db.close();
  }
});
