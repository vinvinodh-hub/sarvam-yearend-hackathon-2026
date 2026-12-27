// Temporary rollout only. No API route exposes this command.
import { pilot } from "./pilot.mjs";
import { recovery } from "./recovery.mjs";
const phase = process.argv[2];
const origin = "https://shop-pilot-ai-pg-fqjl.onrender.com";
if (
  process.env.RENDER_SERVICE_ID !== "srv-dcoe0mcipgvc73f67em0" ||
  process.env.RENDER_GIT_BRANCH !== "feature/postgresql-migration" ||
  !new URL(process.env.DATABASE_URL).hostname.startsWith(
    "dpg-dcodvskipgvc73f650hg-a",
  ) ||
  !["register", "verify"].includes(phase) ||
  Date.now() > Date.parse("2026-12-27T12:00:00Z")
)
  throw Error("PilotCheck scope mismatch");
console.log("PilotCheck begin " + phase);
const { server, store } = await import("../backend/server.mjs");
try {
  if (phase === "register") {
    await new Promise((resolve, reject) =>
      server.once("error", reject).listen(0, "127.0.0.1", resolve),
    );
    await pilot(store, "http://127.0.0.1:" + server.address().port, true);
    recovery();
  } else {
    await pilot(store, origin, false);
  }
  console.log("PilotCheck complete " + phase);
} catch (e) {
  console.error(
    "PilotCheck stopped",
    e.name,
    e.code === "ERR_ASSERTION" ? "validation" : (e.status ?? "operation"),
  );
  process.exitCode = 1;
} finally {
  if (server.listening) server.close();
  await store.close();
}
