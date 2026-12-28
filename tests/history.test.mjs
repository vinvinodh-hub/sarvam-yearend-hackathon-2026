import { test } from 'node:test';
import assert from 'node:assert/strict';
import { temporaryStore } from './temporary.mjs';

test('bill history searches beyond 100 with stable pages, item names and filters', async () => {
  const store = await temporaryStore(false);
  try {
    await store.tx(async () => {
      for (let n = 1; n <= 105; n++) {
        const id = 'history-' + String(n).padStart(3, '0');
        const name = n === 1 ? 'Older LED fixture' : 'Synthetic fixture';
        const created = n === 1 ? '2026-12-26T00:00:00.000Z' : '2026-12-28T00:00:00.000Z';
        await store.run('INSERT INTO sales(id,receipt,actor,payment,total,lines,created) VALUES(?,?,?,?,?,?,?)', id, 'SP-HIST-' + n, 'owner', n === 1 ? 'upi' : 'cash', 100, JSON.stringify([{sku:'SYN-'+n,name,unit:'piece',quantity:1000,price:100,total:100}]), created);
      }
    });
    const first = await store.salesPage();
    assert.equal(first.total,105);
    assert.equal(first.totalPages,6);
    assert.equal(first.items.length,20);
    assert.equal(first.items[0].id,'history-105');
    assert.equal(first.hasPrevious,false);
    assert.equal(first.hasNext,true);
    const second = await store.salesPage({page:2});
    assert.equal(second.items[0].id,'history-085');
    assert.equal(second.hasPrevious,true);
    const last = await store.salesPage({page:6});
    assert.equal(last.items.length,5);
    assert.equal(last.items.at(-1).id,'history-001');
    assert.equal(last.hasNext,false);
    assert.equal((await store.salesPage({page:7})).items.length,0);
    const byItem = await store.salesPage({query:'Older LED'});
    assert.deepEqual(byItem.items.map(s=>s.id),['history-001']);
    assert.equal((await store.salesPage({query:'sp-hist-10'})).total,7);
    assert.equal((await store.salesPage({query:'Older LED',payment:'cash'})).total,0);
    assert.equal((await store.salesPage({query:'Older LED',payment:'upi',from:'2026-12-26',to:'2026-12-26'})).total,1);
    assert.equal((await store.salesPage({query:'Older LED',payment:'upi',from:'2026-12-27'})).total,0);
    await assert.rejects(store.salesPage({page:0}),e=>e.status===422);
    await assert.rejects(store.salesPage({pageSize:51}),e=>e.status===422);
    await assert.rejects(store.salesPage({from:'2026-02-30'}),e=>e.status===422);
  } finally { await store.close(); }
});
