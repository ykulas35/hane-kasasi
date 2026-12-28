const { test } = require('node:test');
const assert = require('node:assert/strict');
require('./core.js');
const C = global.Core;
const card = { id:'c', cut:10, due:20, limit:500000 };
const jan = { k:'exp', from:'c', date:'2026-01-05', amt:100000 };
const feb = { ...jan, date:'2026-02-03', amt:30000 };
const pay = { k:'tr', from:'a', to:'c', date:'2026-02-11', amt:50000 };
test('Eski ekstre vadesi yeni kesimde ileri kaymaz', () => {
  for (const d of ['2026-02-09','2026-02-11']) assert.equal(C.card(card,[jan],d).dueDate,'2026-01-20');
});
test('Kısmi ödeme en eski ekstreyi kapatır', () => {
  const s = C.card(card,[feb,pay,jan],'2026-02-11');
  assert.deepEqual(s.schedule.map(x=>[x.date,x.amt]),[['2026-01-20',50000],['2026-02-20',30000]]);
  assert.equal(s.due,80000);
  assert.equal(C.card(card,[feb,{...pay,amt:100000},jan],'2026-02-11').dueDate,'2026-02-20');
});
test('Açılış borcu, yıl geçişi ve şubat sonu', () => {
  assert.equal(C.card({...card,openDate:'2026-01-02',openStmt:10},[],'2026-03-05').dueDate,'2025-12-20');
  assert.equal(C.card({...card,due:31},[feb],'2026-02-15').dueDate,'2026-02-28');
});
test('Taksitler kuruş kaybetmez ve dönemlere ayrılır', () => {
  const s = C.card(card,[{...jan,n:3}],'2026-01-11');
  assert.deepEqual([s.due,s.period,s.later],[33334,33333,33333]);
  assert.equal(s.left,400000);
  assert.equal(C.parse('1.234,56'),123456);
});
test('Şifreli eski kayıt açılır, farklı yol kabul edilmez', async () => {
  const v=await C.createVault('test-only-pass'), path='t2026/x';
  const enc=await C.enc(v.key,jan,path);
  const k=await C.openVault(v.meta,'test-only-pass');
  assert.deepEqual(await C.dec(k,enc,path),jan);
  await assert.rejects(C.dec(k,enc,'t2026/y'));
});
