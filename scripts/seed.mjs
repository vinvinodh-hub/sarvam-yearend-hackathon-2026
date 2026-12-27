import { Store } from "../backend/domain.mjs";
if (process.env.APP_ENV === "production")
  throw Error("Demo seed disabled in production");
const store = new Store();
try {
  await store.seed();
} finally {
  await store.close();
}
