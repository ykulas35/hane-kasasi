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
const bank = {id:'a', type:'bank', open:310000};
const data = {accs:[bank],cards:[],bills:[],txs:[]};
test('12 aylık plan, transferler ve deneme harcaması', () => {
  const d = {...data,txs:[{k:'tr',date:'2026-01-25',from:'a',to:'save',amt:31000}]};
  const p = C.forecast(d,'2026-01-01',31000);
  assert.equal(p.months.length,12);
  assert.equal(p.months[0].end,248000);
  assert.equal(p.daily,8000);
  assert.equal(d.txs.length,1);
});
test('Gelecek maaştan önce bakiye eksiye düşüyorsa pay sıfır', () => {
  const bills = [{id:'b',k:'exp',acc:'a',start:'2026-01-20',every:1,amt:320000},
    {id:'w',k:'inc',acc:'a',start:'2026-01-22',every:1,amt:410000}];
  const p = C.forecast({...data,bills},'2026-01-01');
  assert.equal(p.daily,0);
  assert.equal(p.months[0].min,-10000);
  assert.equal(p.months[0].end,400000);
  assert.equal(p.months[1].end,490000);
});
test('Gerçekleşmiş ödeme yeniden düşmez, taksit vadesinde düşer', () => {
  const d={...data,cards:[card],txs:[{...jan,n:2},pay]};
  const p=C.forecast(d,'2026-02-11');
  assert.equal(p.months[0].exp,50000);
  assert.equal(p.months[0].end,210000);
  assert.equal(p.months[1].exp,0);
});
test('Atlanan ve ödenen faturalar tekrarlanmaz', () => {
  const bill={id:'el',k:'exp',acc:'a',start:'2026-01-31',every:1,amt:3500,skip:['2026-02']};
  const p=C.forecast({...data,bills:[bill],txs:[{...jan,from:'a',amt:3500,bill:'el',per:'2026-01'}]},'2026-01-31');
  assert.deepEqual(p.months.slice(0,3).map(a=>a.exp),[0,0,3500]);
});
