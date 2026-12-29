import { chromium } from "playwright-core";
import { temporaryStore } from "./temporary.mjs";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const packageInfo = createRequire(import.meta.url)("../package.json");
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
  const languageCodes=['bn','en','gu','hi','kn','ml','mr','od','pa','ta','te'];
  assert.deepEqual(await page.locator('[data-language] option').evaluateAll(nodes=>nodes.map(n=>n.value)),languageCodes);
  await page.locator('[data-language]').selectOption('hi');
  assert.equal(await page.locator('html').getAttribute('lang'),'hi');
  await page.reload();
  assert.equal(await page.locator('[data-language]').inputValue(),'hi');
  await page.locator('[data-language]').focus();
  await page.keyboard.press('Home');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('[data-language]').inputValue(),'en');
  const buildMetadata = (await (await page.request.get(base+'/api/v1/health')).json());
  assert.equal(buildMetadata.build,packageInfo.build);
  assert.ok(Number.isSafeInteger(buildMetadata.build) && buildMetadata.build > 0);
  assert.equal(buildMetadata.version,packageInfo.version);
  assert.ok((await page.locator('.build-info').innerText()).includes('Version '+packageInfo.version+' · Build '+packageInfo.build));
  assert.equal(await page.locator('.login .panel .login-footer').count(),0);
  assert.equal(await page.locator('.login > .login-footer').count(),1);
  assert.equal(await page.getByText('Local synthetic demonstration accounts', {exact:false}).count(),0);
  assert.equal(await page.locator('.login-footer a').count(),2);
  assert.equal(await page.locator('.login-footer a').first().getAttribute('href'),'https://www.zverzesolutions.com/');
  assert.equal(await page.locator('.login-footer a').last().getAttribute('href'),'https://www.sarvam.ai/');
  assert.ok((await page.locator('.login-footer').textContent()).includes(' | '));
  const buttonBox=await page.locator('#login button.primary').boundingBox();
  const versionBox=await page.locator('.login-build').boundingBox();
  assert.ok(versionBox.y > buttonBox.y + buttonBox.height + 12);
  const passwordInput=page.locator('[name=password]');
  const passwordToggle=page.locator('[data-action=toggle-password]');
  const inputBox=await passwordInput.boundingBox(), toggleBox=await passwordToggle.boundingBox();
  assert.ok(toggleBox.x > inputBox.x + inputBox.width - 55 && toggleBox.x + toggleBox.width <= inputBox.x + inputBox.width);
  assert.ok(Number.parseFloat(await passwordInput.evaluate(el=>getComputedStyle(el).paddingRight)) >= 50);
  await page.setViewportSize({width:360,height:700});
  const mobilePanel=await page.locator('.login .panel').boundingBox();
  assert.ok((await page.locator('.login-footer').boundingBox()).y >= mobilePanel.y + mobilePanel.height);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth),true);
  await page.setViewportSize({width:1280,height:800});
  await page.fill("[name=password]", "pilot-owner-demo");
  await page.getByRole('button',{name:'Show password'}).click();
  assert.equal(await page.locator('[name=password]').getAttribute('type'),'text');
  assert.equal(await passwordToggle.getAttribute('aria-pressed'),'true');
  await page.getByRole('button',{name:'Hide password'}).click();
  assert.equal(await page.locator('[name=password]').getAttribute('type'),'password');
  await passwordToggle.focus();
  await page.keyboard.press('Enter');
  assert.equal(await passwordInput.getAttribute('type'),'text');
  await page.keyboard.press('Space');
  assert.equal(await passwordInput.getAttribute('type'),'password');
  await page.click("#login button.primary");
  await page.locator('.sidefoot').waitFor();
  assert.ok((await page.locator('.sidefoot').innerText()).includes('Build '+packageInfo.build));
  assert.ok((await page.locator('.side .brand').innerText()).includes('Sri Pilot Electricals'));
  let nextIntent={intent:'prepare_sale',items:[{sku:'LED-9W-A',quantity:'2'},{sku:'WIRE-1.5-A',quantity:'5'}],payment:'upi'};
  await page.route('**/api/v1/assistant/interpret',route=>route.fulfill({json:nextIntent}));
  await page.fill('#command [name=text]','two bulbs, five metres wire, UPI');
  await page.click('#command button');
  await page.locator('[data-cart=LED-9W-A]').waitFor();
  assert.equal(await page.locator('[data-cart=LED-9W-A]').getAttribute('min'),'1');
  assert.equal(await page.locator('[data-cart="WIRE-1.5-A"]').getAttribute('min'),'1');
  assert.ok((await page.locator('.bill-panel').innerText()).includes('Draft bill'));
  assert.equal(await page.locator('.bill-row .serial').first().innerText(),'1.');
  assert.equal(await page.locator('.bill-row .serial').last().innerText(),'2.');
  assert.equal(await page.getByRole('button',{name:'Remove 9W LED bulb from bill'}).count(),1);
  await page.locator('[data-action=quantity-step][data-sku=LED-9W-A][data-direction=plus]').click();
  assert.equal(await page.locator('[data-cart=LED-9W-A]').inputValue(),'3');
  await page.locator('[data-action=quantity-step][data-sku=LED-9W-A][data-direction=minus]').click();
  assert.equal(await page.locator('[data-cart=LED-9W-A]').inputValue(),'2');
  await page.fill('[data-cart=LED-9W-A]','1');
  await page.locator('[data-action=quantity-step][data-sku=LED-9W-A][data-direction=minus]').click();
  assert.equal(await page.locator('[data-cart=LED-9W-A]').inputValue(),'1');
  await page.fill('[data-cart=LED-9W-A]','2');
  for (const sku of ['LED-9W-A','WIRE-1.5-A']) {
    const input=page.locator('[data-cart="'+sku+'"]');
    const previous=await input.inputValue();
    for (const invalid of ['0','0.5']) {
      await input.fill(invalid);
      assert.equal(await page.locator('[data-action=sale-review]').isDisabled(),true);
      await page.click('[data-action=payment][data-value=upi]');
      assert.equal(await input.inputValue(),previous);
    }
    await input.fill('1');
    assert.equal(await input.inputValue(),'1');
    await page.locator('[data-action=quantity-step][data-sku="'+sku+'"][data-direction=minus]').click();
    assert.equal(await input.inputValue(),'1');
  }
  await page.locator('[data-action=quantity-step][data-sku="WIRE-1.5-A"][data-direction=plus]').click();
  assert.equal(await page.locator('[data-cart="WIRE-1.5-A"]').inputValue(),'1.001');
  await page.locator('[data-action=quantity-step][data-sku="WIRE-1.5-A"][data-direction=minus]').click();
  assert.equal(await page.locator('[data-cart="WIRE-1.5-A"]').inputValue(),'1');
  await page.fill('[data-cart=LED-9W-A]','2');
  await page.fill('[data-cart="WIRE-1.5-A"]','5');
  await page.setViewportSize({width:390,height:800});
  assert.ok((await page.locator('.bill-panel').boundingBox()).y < (await page.locator('.catalogue-panel').boundingBox()).y);
  await page.setViewportSize({width:1280,height:800});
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
  nextIntent={intent:'edit_sale',action:'set_quantity',items:[{sku:'SW-6A',quantity:'4'}]};
  await page.fill('#command [name=text]','set switches to four'); await page.click('#command button');
  await page.waitForFunction(() => document.querySelector('[data-cart=SW-6A]')?.value==='4');
  nextIntent={intent:'edit_sale',action:'remove',items:[{sku:'SW-6A'}]};
  await page.fill('#command [name=text]','remove switches'); await page.click('#command button');
  await page.locator('[data-cart=SW-6A]').waitFor({state:'detached'});
  nextIntent={intent:'edit_sale',action:'add',items:[{sku:'SW-6A',quantity:'1'}]};
  await page.fill('#command [name=text]','add one switch'); await page.click('#command button');
  await page.waitForFunction(() => document.querySelector('[data-cart=SW-6A]')?.value==='1');
  nextIntent={intent:'edit_sale',action:'change_payment',payment:'cash'};
  await page.fill('#command [name=text]','change payment to cash'); await page.click('#command button');
  await page.waitForFunction(() => document.querySelector('[data-action=payment][data-value=cash]')?.className==='primary');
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
  assert.equal(await page.locator('[data-cart=LED-9W-A]').inputValue(),'3');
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
  assert.equal(await page.locator('[data-cart=SOCK-6A]').count(),0);
  assert.equal(await page.locator('.unmatched').count(),1);
  await page.click('[data-action=choose-candidate][data-sku=LED-12W]');
  assert.equal(await page.locator('[data-cart=LED-12W]').count(),1);
  assert.equal(await page.locator('[data-cart=SOCK-6A]').inputValue(),'2');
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
  assert.ok((await page.locator('.receipt').innerText()).includes('Bill number: SP-'));
  await db.tx(async () => {
    for (let n=1;n<=105;n++) {
      const id='history-'+String(n).padStart(3,'0');
      await db.run('INSERT INTO sales(id,receipt,actor,payment,total,lines,created) VALUES(?,?,?,?,?,?,?)',id,'SP-HIST-'+n,'owner','cash',100,JSON.stringify([{sku:'SYN-'+n,name:'Synthetic fixture',unit:'piece',quantity:1000,price:100,total:100}]),'2090-12-29T00:00:00.000Z');
    }
  });
  await page.click('aside [data-page="bill-history"]');
  await page.locator('.history-row').first().waitFor();
  await page.waitForFunction(() => document.querySelector('.history-pages')?.textContent.includes('106 bills'));
  assert.equal(await page.locator('.history-row').count(),20);
  assert.ok((await page.locator('.history-row').first().innerText()).includes('SP-HIST-105'));
  await page.click('[data-action=history-page][data-page-number="2"]');
  await page.waitForFunction(() => document.querySelector('.history-pages')?.textContent.includes('Page 2 of'));
  assert.ok((await page.locator('.history-row').first().innerText()).includes('SP-HIST-85'));
  await page.click('[data-action=history-page][data-page-number="1"]');
  await page.waitForFunction(() => document.querySelector('.history-pages')?.textContent.includes('Page 1 of'));
  assert.equal(await page.locator('[data-action=history-page][data-page-number="0"]').isDisabled(),true);
  await page.fill('#history-search [name=query]','no-such-bill'); await page.click('#history-search button');
  await page.waitForFunction(() => document.querySelector('.history-pages')?.textContent.includes('0 bills'));
  assert.equal(await page.locator('.history-row').count(),0);
  await page.fill('#history-search [name=query]','LED'); await page.click('#history-search button');
  await page.locator('.history-row').first().waitFor();
  assert.equal(await page.locator('.history-row').count(),1);
  assert.ok((await page.locator('.history-row').first().innerText()).includes('SP-'));
  await page.selectOption('[data-history-filter=payment]','cash');
  await page.waitForFunction(() => document.querySelector('.history-pages')?.textContent.includes('0 bills'));
  assert.equal(await page.locator('.history-row').count(),0);
  await page.fill('#history-search [name=query]','SP-HIST-105'); await page.click('#history-search button');
  await page.locator('.history-row').first().waitFor();
  assert.equal(await page.locator('[data-history-filter=payment]').inputValue(),'');
  assert.equal(await page.locator('.history-row').count(),1);
  await page.fill('[data-history-filter=from]','2099-01-01');
  await page.waitForFunction(() => document.querySelector('.history-pages')?.textContent.includes('0 bills'));
  assert.equal(await page.locator('.history-row').count(),0);
  await page.click('[data-action=clear-history]');
  await page.waitForFunction(() => document.querySelector('.history-pages')?.textContent.includes('106 bills'));
  assert.equal(await page.locator('.history-row').count(),20);
  await page.click('[data-action=view-receipt]');
  await page.getByRole('heading',{name:'Receipt',exact:true}).waitFor();
  await page.click('[data-action=logout]');
  await page.locator('#login').waitFor();
  assert.equal((await page.request.get(base+'/api/v1/sales')).status(),401);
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
