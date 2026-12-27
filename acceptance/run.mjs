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
  !["recover", "verify"].includes(phase) ||
  Date.now() > Date.parse("2026-12-27T12:00:00Z")
)
  throw Error("PilotCheck scope mismatch");
console.log("PilotCheck begin " + phase);
const { server, store } = await import("../backend/server.mjs");
try {
  await pilot(store, origin, false);
  if (phase === "recover") recovery();
  console.log("PilotCheck complete " + phase);
} catch (e) {
  const error = String(e.stderr ?? "");
  for (const issue of [
    "already exists",
    "permission denied",
    "does not exist",
    "connection failed",
    "could not execute query",
    "syntax error",
    "unrecognized configuration parameter",
    "extension",
    "collation",
    "not supported",
    "unsupported version",
    "invalid command",
  ])
    if (error.toLowerCase().includes(issue))
      console.error("PilotCheck detail " + issue);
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
