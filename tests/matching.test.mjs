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
   assert.equal(result.items[0].sku,'LED-12W');assert.equal(result.payment,'upi');
  }
  response={intent:'prepare_sale',items:[{query:'LED-9W-A',quantity:'2',unit:'piece'},{query:'1.5 ஸ்கொயர் வயர்',quantity:'5',unit:'metre'}],payment_method:'upi'};
  const bill=await interpret('two bulbs and five metres wire UPI',store,'owner');
  assert.equal(bill.items.length,2);assert.equal((await store.product('LED-9W-A')).stock,8000);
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

test('mocked active-bill edits resolve catalogue safely without creating drafts or changing stock',async()=>{
 const store=await temporaryStore();const old=globalThis.fetch;process.env.SARVAM_API_KEY='synthetic-test-key';
 let response;
 globalThis.fetch=async()=>new Response(JSON.stringify({choices:[{message:{content:JSON.stringify(response)}}]}));
 try {
  for(const [action,query,quantity] of [['add','12 watts LED bulb','1'],['remove','LED-12W',undefined],['set_quantity','12W LED bulb','3']]) {
   response={intent:'edit_sale',action,items:[{query,quantity,unit:'piece'}]};
   const result=await interpret(action+' bulb',store,'owner');
   assert.equal(result.intent,'edit_sale');assert.equal(result.items[0].sku,'LED-12W');assert.equal(result.items[0].quantity,quantity);
  }
  response={intent:'edit_sale',action:'change_payment',payment_method:'upi',items:[]};
  assert.equal((await interpret('change to UPI',store,'owner')).payment,'upi');
  response={intent:'edit_sale',action:'remove',items:[{query:'unknown part'}]};
  assert.equal((await interpret('remove unknown',store,'owner')).unresolved[0].options.length,0);
  response={intent:'edit_sale',action:'remove',items:[{query:'Lighting'}]};
  assert.ok((await interpret('remove lighting',store,'owner')).unresolved[0].options.length>1);
  response={intent:'edit_sale',action:'set_quantity',items:[{query:'LED-12W',quantity:'0',unit:'piece'}]};
  assert.equal((await interpret('set quantity zero',store,'owner')).unresolved[0].quantity,null);
  for (const action of ['add','set_quantity']) for (const quantity of ['0','0.5','1']) {
   response={intent:'edit_sale',action,items:[{query:'WIRE-1.5-A',quantity,unit:'metre'}]};
   const result=await interpret(action+' wire',store,'owner');
   if (quantity==='1') assert.equal(result.items[0].quantity,'1');
   else assert.equal(result.unresolved[0].quantity,null);
  }
  for (const quantity of ['0','0.5','1']) {
   response={intent:'prepare_sale',items:[{query:'WIRE-1.5-A',quantity,unit:'metre'}],payment_method:'upi'};
   const result=await interpret('bill wire',store,'owner');
   if (quantity==='1') assert.equal(result.items[0].quantity,'1');
   else assert.equal(result.unresolved[0].quantity,null);
  }
  response={intent:'clarify',items:[{query:'unknown bulb',quantity:null,unit:'piece'}]};
  assert.equal((await interpret('unclear bulb',store,'owner')).unresolved[0].phrase,'unknown bulb');
  assert.equal((await store.product('LED-12W')).stock,25000);
  assert.equal((await store.listSales()).length,0);
  assert.equal((await store.get('SELECT count(*) n FROM drafts')).n,0);
 }finally{globalThis.fetch=old;delete process.env.SARVAM_API_KEY;await store.close()}
});
