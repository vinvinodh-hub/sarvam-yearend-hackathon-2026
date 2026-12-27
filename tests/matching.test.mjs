import {test} from 'node:test';
import assert from 'node:assert/strict';
import {temporaryStore} from './temporary.mjs';
import {interpret} from '../backend/sarvam.mjs';

test('mocked intent resolves wattage, exact, Tamil and multiple products without stock changes',async()=>{
 const store=await temporaryStore();const old=globalThis.fetch;process.env.SARVAM_API_KEY='synthetic-test-key';
 let response;
 globalThis.fetch=async()=>new Response(JSON.stringify({choices:[{message:{content:JSON.stringify(response)}}]}));
 try{
  for(const query of ['12 watts, uh, LED bulb','12W LED bulb','12 W LED bulb','LED-12W','12 வாட்ஸ் பல்பு']){
   response={intent:'prepare_sale',items:[{query,quantity:'1',unit:'piece'}],payment_method:'upi'};
   const result=await interpret('Create a bill for 12 watts, uh, one LED bulb, UPI payment.',store,'owner');
   assert.equal(result.items[0].sku,'LED-12W');assert.equal(result.draft.total,16000);
  }
  response={intent:'prepare_sale',items:[{query:'LED-9W-A',quantity:'2',unit:'piece'},{query:'1.5 ஸ்கொயர் வயர்',quantity:'5',unit:'metre'}],payment_method:'upi'};
  const bill=await interpret('two bulbs and five metres wire UPI',store,'owner');
  assert.equal(bill.draft.total,33000);assert.equal((await store.product('LED-9W-A')).stock,8000);
  response={intent:'prepare_sale',items:[{query:'phantom <img src=x onerror=alert(1)>',quantity:'1',unit:'piece'},{query:'LED-9W-A',quantity:'2',unit:'piece'}],payment_method:'upi'};
  const missing=await interpret('unknown and bulb',store,'owner');assert.equal(missing.intent,'clarify');assert.equal(missing.unresolved[0].phrase,response.items[0].query);assert.equal(missing.items.length,1);
  response={intent:'prepare_sale',items:[{query:'Lighting',quantity:'1',unit:'piece'}],payment_method:'upi'};
  const ambiguous=await interpret('lighting',store,'owner');assert.equal(ambiguous.intent,'clarify');assert.ok(ambiguous.unresolved[0].options.length>1);assert.equal((await store.listSales()).length,0);
  for(const quantity of [undefined,'12']){
   response={intent:'prepare_sale',items:[{query:'LED-12W',quantity,unit:'piece'}],payment_method:quantity?'':'upi'};
   const result=await interpret('unclear',store,'owner');if(!quantity)assert.equal(result.intent,'clarify');else assert.equal(result.payment,null);
  }
  assert.equal((await store.product('LED-12W')).stock,25000);
 }finally{globalThis.fetch=old;delete process.env.SARVAM_API_KEY;await store.close()}
});
