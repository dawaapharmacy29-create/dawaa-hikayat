'use strict';
/* Customer prices only. Never put branch costs, quantities or sales in this file. */
const Campaign=(()=>{
 const branches={shukri:'شكري',shami:'الشامي'};
 const schedule={
   shukri:[['83539',40],['81043',40],['76213',30]],
   shami:[['83539',40],['81305',30],['74258',30]]
 };
 const urea={
   code:'81305',brand:'SORALONE',name:'سورالون يوريا',lines:['سورالون','يوريا كريم جل'],size:'٦٠ مل',word:'يوريا',base:295,note:'عرض العبوة الواحدة',
   hint:'راجع عبوة اليوريا ١٥٪ والكمية المتبقية قبل اعتماد التصميم.',
   hash:'98bfec9d92ba0bf8d5b07cd963e73ab2fa7808808dd6d14273ad25d4d21d43e5',
   mask:'M271 40 H491 L489 65 C475 175 464 398 457 605 L452 626 L451 721 Q448 729 442 729 H303 Q298 729 298 719 L296 630 L291 610 Q282 232 270 66 Z',
   cx:375,off:160,scale:1.10,r:92
 };
 const num=n=>n.toLocaleString('ar-EG',{maximumFractionDigits:2});
 const price=(base,rate)=>Math.round(base*(100-rate))/100;
 const iso=(start,day)=>new Date(Date.parse(start+'T12:00:00Z')+day*86400000).toISOString().slice(0,10);
 const pretty=date=>new Date(date+'T12:00:00Z').toLocaleDateString('ar-EG',{day:'numeric',month:'long',timeZone:'Africa/Cairo'});
 function offer(branch,i,items,start,override){
   const [sku,defaultRate]=schedule[branch][i];
   const p=[...items,urea].find(p=>p.code===sku);
   if(!p||![30,40].includes(override??defaultRate))throw Error('Unverified offer');
   const rate=override??defaultRate,date=iso(start,i);
   const ref=(branch==='shukri'?'K':'M')+date.slice(8)+date.slice(5,7)+rate;
   const sale=price(p.base,rate);
   return {branch,i,p,date,rate,ref,sale,defaultRate,day:pretty(date),
     text:[p.lines.join(' ')+' '+p.size+' بـ'+num(sale)+' جنيه بدل '+num(p.base)+' جنيه.',
       'وفّر '+num(p.base-sale)+' جنيه على العبوة الواحدة.',
       'للحجز ابعت «'+ref+'» لفرع '+branches[branch]+'.'].join('\n')};
 }
 const keys=['cost','views','replies','bills','units','beforeViews','beforeBills','beforeUnits'];
 function parse(s,k){
   if(s==null||s==='')return null;
   const str=String(s).trim().replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٫,]/g,'.');
   if(!str)return null;
   if(!(k==='cost'?/^\d{1,7}(\.\d{1,4})?$/:/^\d{1,8}$/).test(str))return NaN;
   return Number(str);
 }
 function score(row,o){
   const v=Object.fromEntries(keys.map(k=>[k,parse(row[k],k)]));
   if(Object.values(v).some(Number.isNaN))return {error:'راجع الأرقام. اكتب التكلفة بالجنيه وباقي الخانات أعداد صحيحة.'};
   const {cost,views,replies,bills,units,beforeViews,beforeBills,beforeUnits}=v;
   if(views===0||beforeViews===0)return {error:'اكتب عدد مشاهدات أكبر من صفر أو سيب الخانة فاضية.'};
   for(const [b,u] of [[bills,units],[beforeBills,beforeUnits]]){
     if(b!==null&&u!==null&&(u<b||(b===0&&u>0)))return {error:'راجع عدد الفواتير والعبوات الصافية بعد المرتجعات.'};
   }
   const baseline=price(o.p.base,20);
   const gross=cost===null?null:o.sale-cost;
   const per=(n,d)=>n===null||!d?null:n*100/d;
   const result=(unitPrice,seen,sold,count)=>({
     invoiceRate:per(sold,seen),
     revenue:count==null?null:unitPrice*count,
     salesRate:per(count==null?null:unitPrice*count,seen),
     profitRate:per(count==null||cost==null?null:(unitPrice-cost)*count,seen)
   });
   const prior=result(baseline,beforeViews,beforeBills,beforeUnits),actual=result(o.sale,views,bills,units);
   const delta=(k)=>actual[k]==null||prior[k]==null?null:actual[k]-prior[k];
   return {actual,prior,gross,baseline,replyRate:per(replies,views),factor:gross>0?(baseline-cost)/gross:null,
     salesDelta:delta('salesRate'),profitDelta:delta('profitRate')};
 }
 return {branches,schedule,iso,pretty,num,price,offer,keys,parse,score};
})();
if(typeof module!=='undefined')module.exports=Campaign;
