import { Store } from "../backend/domain.mjs";
if (
  process.env.APP_ENV === "production" ||
  process.env.NODE_ENV === "production" ||
  process.env.RENDER === "true"
)
  throw Error("Demo seed disabled in production");
const store = new Store();
try {
  await store.seed();
} finally {
  await store.close();
}
