// Read-only acceptance for the public entry point. No credentials or AI calls.
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const target = new URL(process.argv[2]);
assert.equal(target.protocol, "https:");
assert.equal(target.origin, process.argv[2]);
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.name));
  for (const [route, expected] of [
    ["live", 200],
    ["ready", 200],
    ["health", 200],
    ["auth/me", 401],
    ["products", 401],
    ["invoices", 401],
  ]) {
    const response = await page.request.get(target.origin + "/api/v1/" + route, {
      maxRedirects: 0,
    });
    assert.equal(response.status(), expected, route);
    if (route === "health") {
      const health = await response.json();
      assert.equal(health.mode, "production");
      console.log("AI configured", health.aiConfigured);
    }
    console.log(route, expected);
  }
  const home = await page.goto(target.origin);
  assert.equal(home.status(), 200);
  assert.equal(new URL(page.url()).origin, target.origin);
  await page.locator("#login input[type=password]").waitFor();
  assert.equal(await page.locator("#login option").count(), 2);
  assert.deepEqual(errors, []);
  console.log("Production sign-in page passed");
} finally {
  await browser.close();
}
