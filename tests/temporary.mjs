import { Store } from "../backend/domain.mjs";
import { randomUUID, randomInt } from "node:crypto";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
export async function temporaryStore(seed = true) {
  let cluster, url;
  if (process.env.CI === "true" && process.env.SHOP_TEST_SERVICE === "1") {
    url = "postgres://postgres:test@127.0.0.1:5432/postgres";
  } else {
    const Embedded = (await import("embedded-postgres")).default;
    const port = randomInt(20000, 49000),
      password = randomUUID();
    cluster = new Embedded({
      databaseDir: mkdtempSync(join(tmpdir(), "pilot-pg-")),
      user: "postgres",
      password,
      port,
      persistent: false,
      onLog: () => {},
    });
    await cluster.initialise();
    await cluster.start();
    url =
      "postgres://postgres:" + password + "@127.0.0.1:" + port + "/postgres";
  }
  const name = "test_" + randomUUID().replaceAll("-", "");
  const admin = new Store(url);
  await admin.run("CREATE DATABASE " + name);
  const connection = new URL("/" + name, url).href;
  function open() {
    const s = new Store(connection);
    s.url = connection;
    s.reopen = async () => {
      await s.pool.end();
      return open();
    };
    s.close = async () => {
      await s.pool.end();
      await admin.close();
      await cluster?.stop();
    };
    return s;
  }
  const s = open();
  try {
    await s.migrate();
    if (seed) await s.seed();
    return s;
  } catch (e) {
    await s.close();
    throw e;
  }
}
