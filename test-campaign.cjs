// Run from the project root with node test-campaign.cjs
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm'),crypto=require('node:crypto');
const root=path.resolve(process.argv[2]||'.');
const read=f=>fs.readFileSync(path.join(root,f));
const C=require(path.join(root,'campaign-plan.js'));
const plan=JSON.parse(read('brand-days.json'));
const drafts={document:{getElementById:id=>id==='campaign',fonts:{load:()=>Promise.resolve()}},Image:class{decode(){return Promise.resolve()}},window:{}};
vm.runInNewContext(read('forty.js').toString(),drafts);
const items=drafts.window.DawaaDrafts.items;
assert.equal(items.length,5);
const codes=new Set(),all=[];
for(const b of Object.keys(C.branches)){
 const offers=plan.days.flatMap(day=>{
   const br=day.branches[b];
   return [...br.batches.flatMap(batch=>batch.products),...br.more||[]];
 });
 for(let i=0;i<3;i++){
   const o=C.offer(b,i,items,'2026-12-30');
   assert(offers.some(p=>p.code===o.p.code&&!p.gift&&!p.pack&&p.was===o.p.base&&p.now===C.price(p.was,20)));
   assert.equal(crypto.createHash('sha256').update(read('designs/nx-'+o.p.code+'.webp')).digest('hex'),o.p.hash);
   assert(o.text.includes(o.ref));assert(o.text.includes(C.num(o.sale)));
   assert.notEqual(o.p.code,'78033');
   assert.notEqual(o.p.code,'74706');
   for(const r of [30,40]){
     const variant=C.offer(b,i,items,'2026-12-30',r);
     codes.add(variant.ref);
     assert.equal(variant.sale,C.price(o.p.base,r));
   }
   all.push(o);
 }
}
assert.equal(codes.size,12);
assert.deepEqual(all.map(o=>o.sale),[192,177,385,192,206.5,206.5]);
assert.equal(all[5].date,'2027-01-01');
const t=C.score({cost:'١٠٠',views:'٢٠٠',bills:'2',units:'٥',beforeViews:'100',beforeUnits:'3',beforeBills:'2'},all[0]);
assert.equal(t.actual.invoiceRate,1);
assert.equal(t.actual.profitRate,230);
assert.equal(t.profitDelta,-238);
assert.equal(C.score({},all[0]).actual.profitRate,null);
assert.equal(C.score({cost:'192'},all[0]).factor,null);
assert(C.score({views:0},all[0]).error);
assert(C.score({bills:'3',units:'2'},all[0]).error);
assert(Number.isNaN(C.parse('٢٫٥','views')));
assert.equal(C.parse('٢٫٥','cost'),2.5);
console.log('OK - six scheduled offers, twelve variants, source images, dates, and gross profit comparisons.');