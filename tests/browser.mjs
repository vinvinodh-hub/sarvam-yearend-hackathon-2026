import { chromium } from "playwright-core";
import { temporaryStore } from "./temporary.mjs";
import assert from "node:assert/strict";
const db = await temporaryStore();
process.env.DATABASE_URL = db.url;
process.env.APP_ENV = "development";
process.env.HOST = "127.0.0.1";
process.env.PORT = "19594";
for (const key of ["OWNER_PASSWORD", "STAFF_PASSWORD", "SARVAM_API_KEY"])
  delete process.env[key];
const { server, store } = await import("../backend/server.mjs");
let browser;
try {
  await new Promise((resolve, reject) =>
    server.once("error", reject).listen(19594, "127.0.0.1", resolve),
  );
  browser = await chromium.launch({ channel: "chrome" });
  const page = await browser.newPage();
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const base = "http://127.0.0.1:19594";
  for (const path of ["live", "ready"])
    assert.equal(
      (await page.request.get(base + "/api/v1/" + path)).status(),
      200,
    );
  await page.goto(base);
  await page.fill("[name=password]", "pilot-owner-demo");
  await page.click("#login button");
  let nextIntent={intent:'prepare_sale',items:[{sku:'LED-9W-A',quantity:'2'},{sku:'WIRE-1.5-A',quantity:'5'}],payment:'upi'};
  await page.route('**/api/v1/assistant/interpret',route=>route.fulfill({json:nextIntent}));
  await page.fill('#command [name=text]','two bulbs, five metres wire, UPI');
  await page.click('#command button');
  await page.locator('[data-cart=LED-9W-A]').waitFor();
  assert.equal(await page.locator('[data-cart="WIRE-1.5-A"]').inputValue(),'5');
  await page.fill('#product-search','SW-6A');
  await page.click('[data-action=add][data-sku=SW-6A]');
  assert.equal(await page.locator('[data-cart=LED-9W-A]').inputValue(),'2');
  nextIntent={intent:'prepare_sale',items:[{sku:'LED-9W-A',quantity:'1'}],payment:null};
  await page.click('aside [data-page=home]');
  await page.fill('#command [name=text]','one more bulb');
  await page.click('#command button');
  assert.equal(await page.locator('[data-cart=LED-9W-A]').inputValue(),'3');
  assert.equal(await page.locator('[data-cart=SW-6A]').count(),1);
  await page.click('[data-action=payment][data-value=cash]');
  assert.equal(await page.locator('[data-action=payment][data-value=cash]').getAttribute('class'),'primary');
  await page.click('[data-action=payment][data-value=upi]');
  assert.equal(await page.locator('[data-action=payment][data-value=upi]').getAttribute('class'),'primary');
  await page.fill('[data-cart=LED-9W-A]','0');
  assert.equal(await page.locator('[data-action=sale-review]').isDisabled(),true);
  await page.fill('[data-cart=LED-9W-A]','3');
  await page.click('[data-action=remove][data-sku=SW-6A]');
  assert.equal(await page.locator('[data-cart="WIRE-1.5-A"]').count(),1);
  await page.click('aside [data-page=home]');
  await page.unroute('**/api/v1/assistant/interpret');
  await page.route('**/api/v1/assistant/interpret', route => route.fulfill({json:{intent:'clarify',message:'Choose a product',items:[{sku:'LED-9W-A',quantity:'1'}],unresolved:[{phrase:'<img src=x onerror=alert(1)>',quantity:'1',unit:'piece',options:[]},{phrase:'LED bulb',quantity:'1',unit:'piece',options:[{sku:'LED-12W',name:'12W LED bulb',unit:'piece'},{sku:'LED-9W-A',name:'9W LED bulb',unit:'piece'}]}]}}));
  await page.fill('#command [name=text]','unknown and LED bulb');
  await page.click('#command button');
  await page.locator('.unmatched').first().waitFor();
  assert.equal(await page.locator('.unmatched').count(),2);
  assert.equal(await page.locator('.unmatched').first().evaluate(el=>getComputedStyle(el).color),'rgb(164, 35, 35)');
  assert.equal(await page.locator('.match-issue img').count(),0);
  assert.equal(await page.locator('[data-action=choose-candidate]').count(),2);
  await page.fill('[data-unresolved-search="0"]','no-such-catalogue-product');
  assert.equal(await page.locator('[data-unresolved-results="0"] [data-action=choose-candidate]').count(),0);
  assert.equal(await page.locator('[data-action=sale-review]').isDisabled(),true);
  await page.fill('[data-unresolved-search="0"]','SOCK-6A');
  await page.fill('[data-unresolved-quantity="0"]','');
  await page.click('[data-unresolved-results="0"] [data-action=choose-candidate][data-sku=SOCK-6A]');
  assert.equal(await page.locator('[data-cart=SOCK-6A]').count(),0);
  await page.fill('[data-unresolved-quantity="0"]','2');
  await page.click('[data-unresolved-results="0"] [data-action=choose-candidate][data-sku=SOCK-6A]');
  assert.equal(await page.locator('[data-cart=SOCK-6A]').inputValue(),'2');
  assert.equal(await page.locator('.unmatched').count(),1);
  await page.click('[data-action=choose-candidate][data-sku=LED-12W]');
  assert.equal(await page.locator('[data-cart=LED-12W]').count(),1);
  assert.equal(await page.locator('[data-cart=LED-9W-A]').inputValue(),'4');
  await page.fill('#product-search','SW-6A');
  await page.click('[data-action=add][data-sku=SW-6A]');
  assert.equal(await page.locator('[data-cart=LED-12W]').count(),1);
  assert.equal(await page.locator('[data-cart=SW-6A]').count(),1);
  assert.equal(await page.locator('[data-action=sale-review]').isDisabled(),false);
  await page.click('aside [data-page=home]');
  await page.unroute('**/api/v1/assistant/interpret');
  await page.route('**/api/v1/assistant/interpret',route=>route.fulfill({json:{intent:'clarify',message:'Resolve product',items:[],unresolved:[{phrase:'Unknown <b>part</b>',quantity:null,unit:'piece',options:[]}]}}));
  await page.fill('#command [name=text]','unknown part');
  await page.click('#command button');
  await page.locator('[data-action=remove-unresolved]').waitFor();
  assert.equal(await page.locator('[data-cart=LED-12W]').count(),1);
  await page.click('[data-action=remove-unresolved][data-index="0"]');
  assert.equal(await page.locator('.unmatched').count(),0);
  assert.equal(await page.locator('[data-cart=LED-12W]').count(),1);
  assert.equal(await page.locator('[data-action=sale-review]').isDisabled(),false);
  await page.unroute('**/api/v1/assistant/interpret');
  await page.reload();
  await page.locator('aside [data-page="billing"]').waitFor();
  for (const name of ["inventory", "orders", "receiving", "home", "billing"]) {
    await page.click('aside [data-page="' + name + '"]');
    await page.waitForSelector('aside .active[data-page="' + name + '"]');
    console.log(name, await page.locator("main h1").innerText());
  }
  for (const [sku, q] of [
    ["LED-9W-A", "2"],
    ["WIRE-1.5-A", "5"],
  ]) {
    await page.fill("#product-search", sku);
    await page.click('[data-action=add][data-sku="' + sku + '"]');
    await page.fill('[data-cart="' + sku + '"]', q);
  }
  await page.click("[data-action=payment][data-value=upi]");
  assert.equal((await db.product('LED-9W-A')).stock,8000);
  assert.equal((await db.listSales()).length,0);
  await page.click("[data-action=sale-review]");
  await page.click("[data-action=confirm]");
  await page
    .getByRole("heading", { name: "Receipt", exact: true })
    .first()
    .waitFor();
  assert.equal((await db.daily()).total, 33000);
  assert.deepEqual(errors, []);
  await store.close();
  assert.equal((await page.request.get(base + "/api/v1/ready")).status(), 503);
  assert.equal((await page.request.get(base + "/api/v1/live")).status(), 200);
  console.log("Receipt and probes passed");
} finally {
  await browser?.close();
  server.close();
  if (!store.pool.ended) await store.close();
  await db.close();
}
