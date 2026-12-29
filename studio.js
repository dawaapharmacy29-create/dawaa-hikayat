(()=>{

 'use strict';
 const {names,today,dateText,num,money,price,title,parts,codes,match,sellable,available,priceReview,batches,line}=window.Offers;
 const $=id=>document.getElementById(id);
 const h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const icons={
  day:'M6 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2M4 8h16M8 2v3m8-3v3M8 13h2m4 0h2m-8 4h2',
  library:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  stats:'M3 3v18h18M8 16v-4m5 4V5m5 11V9',
  download:'M12 3v12m-5-5 5 5 5-5M4 16v3q0 2 2 2h12q2 0 2-2v-3',
  copy:'M10 9h9q2 0 2 2v8q0 2-2 2h-9q-2 0-2-2v-8q0-2 2-2M4 15q-2 0-2-2V5q0-2 2-2h9q2 0 2 2v1',
  find:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
  down:'M6 9l6 6 6-6', clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 6v6l4 2',
  gift:'M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8C3 8 5 1 8 3q2 0 4 5M12 8c9 0 7-7 4-5q-2 0-4 5',
  play:'M7 4v16l12-8z',close:'M5 5l14 14M19 5 5 19',
  more:'M4 12h.01M12 12h.01M20 12h.01',
  bag:'M5 7h14l2 14H3zM9 10V6a3 3 0 0 1 6 0v4',
  video:'M4 6h10v12H4zM14 10l7-4v12l-7-4',
  box:'M3 7l9-5 9 5v10l-9 5-9-5V7l9 5 9-5m-9 5v10M7.5 4.5l9 5',
  text:'M20 14q0 4-4 4H8l-5 4V6q0-3 3-3h11q4 0 4 4zM8 9h8M8 13h5',
  import:'M12 16V3m-5 5 5-5 5 5M4 16v3q0 2 2 2h12q2 0 2-2v-3'
 };
 const icon=k=>k?`<svg aria-hidden="true" class="i" viewBox="0 0 24 24" fill="${k==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="${k==='more'?4:1.8}" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`:'';
 const btn=(act,label,ic='',cls='',arg='',attrs='')=>`<button class="${cls}" data-do="${act}" data-key="${h(arg)}" ${attrs}>${icon(ic)}${label?`<span>${h(label)}</span>`:''}</button>`;
 const toggles=(act,items,sel)=>items.map(([k,label,ic])=>btn(act,label,ic,'',k,`aria-pressed="${k===sel}"`)).join('');
 let view='day',branch='shami',order='smart',date='',query='',filter='near',plan,extras=[],sets=[],rows=[],all=[],visible=[],out=new Set(),memory={},book={},timer;
 const dialog=$('modal');
 const collection={near:'تاريخ قريب',gift:'هدايا',mom:'في ضهرك يا ماما',tip:'نصايح الشتا',more:'خارج الحالات'};
 const asOf=()=>date>today()?date:today();
 const key=()=>date+'/'+branch;
 const current=()=>plan.days.find(d=>d.date===date);
 const scope=()=>date+'-'+branch+'-'+order;
 function alertUser(msg){
   clearTimeout(timer);
   (dialog.open?dialog:document.body).append($('toast'));
   $('toast').textContent=msg;
   timer=setTimeout(()=>$('toast').textContent='',3900);
 }
 function modal(label,body){
   if(dialog.contains($('toast')))document.body.append($('toast'));
   dialog.innerHTML=`<div class="modalTop between"><h2 id="modalTitle">${h(label)}</h2>${btn('close','','close','iconbtn','','aria-label="إغلاق"')}</div><div class="modalBody">${body}</div>`;
   if(!dialog.open)dialog.showModal();
   dialog.scrollTop=0;
 }
 dialog.addEventListener('click',e=>{if(e.target===dialog&&e.target.getBoundingClientRect().left>e.clientX)dialog.close()});
 dialog.addEventListener('close',()=>{if(dialog.contains($('toast')))document.body.append($('toast'));dialog.replaceChildren()});
 const mediaFile=path=>/^(?:designs|reels|stories|posts|short)\/[a-zA-Z0-9_.%+ /-]+$/.test(path)&&!path.includes('..');
 const origin='https://raw.githubusercontent.com/dawaapharmacy29-create/dawaa-hikayat/16e67160687fde4641e2555138f0212315c6c247/';
 const urls=path=>mediaFile(path)?[...(window.DawaaAssets&&!window.DawaaAssets.has(path)?[]:[path]),origin+path,'https://dawaapharmacy29-create.github.io/dawaa-hikayat/'+path]:[];
 const fallback=el=>{
   const next=Number(el.dataset.at||0)+1;
   const src=urls(el.dataset.file)[next];
   if(src){el.dataset.at=String(next);el.src=src}
   else{const m=document.createElement('span');m.className='broken';m.textContent='تعذّر عرض الملف';el.replaceWith(m)}
 };
 document.addEventListener('error',e=>{if(e.target.dataset?.file)fallback(e.target)},true);
 const pic=(p,large=false)=>`<img ${large?'class="media"':'loading="lazy"'} alt="${h(title(p))}" data-file="${h(p.design)}" src="${h(urls(p.design)[0])}">`;
 const video=p=>`<video class="media" controls playsinline preload="metadata" poster="${h(urls(p.design)[0])}" data-file="${h(p.reel.file)}" src="${h(urls(p.reel.file)[0])}"></video>`;
 const flagged=p=>priceReview(p)||parts(p).some(priceReview);
 const hint=p=>flagged(p)?'راجع سعر ميلاتايم 74706. الجدول فيه ٣٠٠ ج.م والقرار السابق ٣٧٥ ج.م. نسخ العرض وتنزيله متوقفين.':p.review||p.reel?.review||'';

 const {shortlist,answer,saving,terms,edition,double}=window.Offers;
 const studioArt=p=>sellable(p)&&!flagged(p)&&p.design&&!p.items&&p.batch!=null&&price(p)>0;

 // Source coordinates use a 760 × 760 window at (160,560) on the reviewed 1080 × 1920 masters.
 // Each product keeps the original label, aspect ratio and actual packaging. No generated packshots.
 const serumShape='M168 163 L168 83 C168 44 222 44 222 83 L222 163 H254 V285 Q271 285 271 294 V716 Q271 725 265 726 C236 731 143 731 125 726 Q118 725 118 716 V294 Q118 285 135 285 V163 Z';
 const heroLayout={
   '70509':{
     bytes:84124,heading:'غسول ستارفيل',detail:'للوش والجسم  •  ٢٠٠ مل',
     items:[{path:'M236 67 L523 66 Q528 80 526 93 C502 138 493 408 480 608 Q479 623 474 628 L474 714 Q474 724 465 725 C425 730 342 730 303 726 Q291 725 291 713 V629 Q285 626 285 606 C272 401 256 138 233 92 Z',cx:380,base:729,x:540,y:1405,scale:1.47,foot:148}]
   },
   '80633':{
     bytes:124062,heading:'كريم الأرز من د. إلفيش',detail:'معاه غسول سيكا هدية',
     items:[
       {path:'M82 123 Q194 126 309 121 L309 135 C292 220 281 428 270 556 L269 629 Q269 646 258 647 Q200 654 142 645 Q132 644 132 628 L130 558 C117 401 98 220 82 123Z',cx:195,base:650,x:313,y:1355,scale:1.47,foot:110},
       {path:'M427 77 L703 78 L702 103 C675 236 670 472 659 608 L654 636 L650 707 Q649 726 635 728 C604 731 538 730 510 728 Q496 727 495 709 L487 625 Q484 616 483 609 C468 420 453 235 427 103 Z',cx:565,base:730,x:701,y:1405,scale:1.48,foot:128}
     ]
   },
   '81010':{
     bytes:107788,heading:'زيوت تويست آند جو',detail:'معاها ماسك الشعر هدية',
     items:[
       {path:'M99 73 Q205 70 311 74 C289 279 280 432 271 623 V709 Q271 725 266 726 C222 729 172 729 127 726 Q121 726 121 712 L120 624 Q100 257 79 100 Q91 88 99 73 Z',cx:195,base:728,x:316,y:1365,scale:1.32,foot:119},
       {path:'M522 183 L522 65 C522 46 611 48 611 65 L613 182 Q637 185 637 194 V283 L622 284 L659 348 Q677 369 677 389 L677 695 Q677 721 654 728 H474 Q453 721 453 697 L453 396 Q453 381 458 372 L508 284 L496 282 L498 194 Q500 184 522 183 Z',cx:565,base:729,x:704,y:1405,scale:1.43,foot:165}
     ]
   },
   '75605':{
     bytes:117836,heading:'رول أون ستارفيل',detail:'العبوة التانية بنص السعر',pair:true,
     items:[{path:'M106 257 L254 241 Q312 243 372 256 L522 241 Q602 246 656 259 L657 729 L105 729 Z',cx:381,base:729,x:540,y:1378,scale:1.69,foot:456}]
   },
   '77588':{
     bytes:115446,heading:'هيالورونيك فاكيشن',detail:'معاه سيروم فيتامين سي هدية',
     items:[{path:serumShape,cx:195,base:729,x:350,y:1355,scale:1.32,foot:130},
       {path:serumShape,sourceOffset:370,cx:195,base:729,x:698,y:1405,scale:1.43,foot:148}]
   },
   '76213':{
     bytes:110042,heading:'سيروم كابيكسي',detail:'للرموش والحواجب  •  ١٠ مل',
     items:[{path:'M105 53 L405 40 L455 57 V137 H528 V729 H446 V688 L134 707 L85 680 L84 93 Q101 71 105 53Z',cx:306,base:729,x:540,y:1405,scale:1.405,foot:284}]
   }
 };
 const heroEligible=p=>studioArt(p)&&edition(p)&&heroLayout[p.code];



 // V5, approved product assets only. Prices, reference and branch come from the active offer.
 const signatures={
   '70509':{offer:'عرض ستارفيل',brand:'STARVILLE',lines:['غسول','وايتننج'],note:'٢٠٠ مل',pos:[[681,1272,1.20]]},
   '80633':{offer:'غسول سيكا هدية',brand:'DR ELVISH',lines:['كريم الأرز','د. إلفيش'],note:'للوجه',pos:[[524,1251,1.08],[822,1271,1.13]]},
   '81010':{offer:'ماسك الشعر هدية',brand:'TWIST & GO',lines:['زيوت','تويست آند جو'],note:'للشعر',pos:[[539,1258,1.04],[833,1267,1.13]]},
   '75605':{offer:'التانية بنص السعر',brand:'STARVILLE',lines:['رول أون','فريش بريز'],note:'٦٠ مل للعبوة',pos:[[674,1266,1.01]]},
   '77588':{offer:'فيتامين سي هدية',brand:'VACATION',lines:['سيروم','هيالورونيك'],note:'للوجه',pos:[[555,1266,1.11],[799,1268,1.16]]},
   '76213':{offer:'عرض كابيكسي',brand:'CAPIXY',lines:['سيروم للرموش','والحواجب'],note:'١٠ مل',pos:[[672,1275,1.10]]}
 };

 const showcase={
   '70509':{lines:['غسول ستارفيل','وايتننج'],note:'٢٠٠ مل',pos:[[676,1255,1.17]]},
   '80633':{lines:['كريم الأرز','د. إلفيش'],note:'للوجه',pos:[[530,1238,1.10],[825,1251,1.08]]},
   '81010':{lines:['زيوت الشعر','تويست آند جو'],note:'معاها الماسك',pos:[[538,1244,1.025],[818,1247,1.10]]},
   '75605':{pos:[[685,1246,1.04]]},
   '77588':{lines:['سيروم','هيالورونيك'],note:'٣٠ مل للعبوة',pos:[[554,1242,1.054],[794,1250,1.105]]},
   '76213':{lines:['كابيكسي','للرموش'],note:'سيروم ١٠ مل',pos:[[686,1252,1.055]]},
   '81043':{brand:'SORALONE',lines:['سورالون','سيكا كريم جل'],note:'٦٠ مل',pos:[[675,1252,1.09]]}
 };

 function paintSignature(g,image,backdrop,p,b,layout,text,box,previous,trial){

   const base=signatures[p.code];
   const deal=trial?proposedPrice(p,trial):price(p);
   const savingAmount=p.was?Math.round((p.was-deal)*100)/100:0;
   const art=previous?base:{...base,...showcase[p.code]};
   if(previous)g.drawImage(backdrop,0,0,1080,1920);
   else{
     // Fit the header and footer inside the story UI. Adjust only empty background between them.
     g.drawImage(backdrop,0,0,941,795,0,-62,1080,912);
     g.drawImage(backdrop,0,795,941,201,0,850,1080,322);
     g.drawImage(backdrop,0,996,941,231,0,1172,1080,265);
     g.drawImage(backdrop,0,1227,941,445,0,1437,1080,483);
   }

   const gradient=(y,h)=>{
     const gold=g.createLinearGradient(0,y-h/2,0,y+h/2);
     gold.addColorStop(0,'#fff8c7');gold.addColorStop(.32,'#ffe686');
     gold.addColorStop(.72,'#ffca44');gold.addColorStop(1,'#f7a81b');
     return gold;
   };
   function raised(label,x,y,size,width,latin=false,depth=0){
     g.save();
     g.shadowColor='rgba(0,9,16,.87)';g.shadowOffsetY=8;g.shadowBlur=10;
     if(depth){
       text(label,x,y+depth,size,width,'#77420b',800,latin);
       g.shadowColor='transparent';
       text(label,x,y+2,size,width,'#ffe590',800,latin);
     }
     text(label,x,y,size,width,gradient(y,size*.8),800,latin);
     g.restore();
   }
   const headline=previous||p.gift||layout.pair?art.offer:'وفّر '+num(savingAmount)+' جنيه';
   raised(headline,540,previous?337:377,previous?115:(p.gift||layout.pair?95:83),previous?735:739,false,6);
   g.save();
   if(!previous)g.translate(4,21);
   // Never imply that the second-unit discount applies to the whole pack.
   if(p.gift){
     text('وفّر',216,564,47,183);
     raised(String(saving(p)),216,648,104,269,true);
     text('جنيه',216,717,35,184,'white',700);
   }else{
     text(layout.pair?'خصم التانية':'خصم',216,577,layout.pair?40:59,232);
     const pct=layout.pair?50:Math.round(100*savingAmount/p.was);
     raised(pct+'%',217,675,123,277,true);
   }
   g.restore();
   g.save();g.textAlign='left';
   g.shadowColor='rgba(0,20,29,.55)';g.shadowOffsetY=5;g.shadowBlur=10;
   text(art.brand,70,878,40,312,'#ffde80',800,true);
   art.lines.forEach((line,i)=>text(line,70,951+i*76,57,311));
   box(70,1090,261,3,1,'#ffdc6e');
   text(art.note,70,1143,43,302,'white',700);
   g.restore();
   function shadow(x,y,w,h,a){
     g.save();g.translate(x,y);g.scale(w,h);
     const shade=g.createRadialGradient(0,0,0,0,0,1);
     shade.addColorStop(0,`rgba(0,10,20,${a})`);shade.addColorStop(1,'rgba(0,10,20,0)');
     g.fillStyle=shade;g.fillRect(-1,-1,2,2);g.restore();
   }
   layout.items.forEach(({path,cx,base,foot,sourceOffset=0},i)=>{
     const [x,y,scale]=art.pos[i],r=foot*scale*.75;
     if(p.code==='76213'){
       // Carton and applicator have different points of contact.
       shadow(x-54,y-31,268,40,.52);
       shadow(x-49,y-30,205,17,.69);
       shadow(x+198,y,77,12,.89);
     }else{
       shadow(x-10,y,r*1.7,33,.58);
       shadow(x,y-3,r*1.33,12,.8);
     }
     g.save();g.translate(x,y);g.scale(scale,scale);g.translate(-cx,-base);
     g.clip(new Path2D(path));g.drawImage(image,-160-sourceOffset,-560);g.restore();
   });

   if(!previous){
     const leftLabel=layout.pair?'متوسط سعر العبوة':p.gift?'قبل العرض':'قبل الخصم';
     const rightLabel=p.gift||layout.pair?'سعر الاتنين':'بعد الخصم';
     text(leftLabel,280,1475,43,399,'#fff',700);
     text(rightLabel,790,1475,45,400,'#fff',700);
     const other=String(layout.pair?deal/2:p.was);
     text(other,280,1570,100,370,'#edf7f5',800,true);
     if(!layout.pair){
       const r=g.measureText(other).width*.5+16;
       g.beginPath();g.moveTo(280-r,1587);g.lineTo(280+r,1553);
       g.lineWidth=10;g.strokeStyle='#ff4b5c';g.stroke();
     }
     raised(String(deal),790,1568,123,412,true);
     for(const x of [280,790])text('جنيه',x,1648,40,255,'#fff',700);
     if(trial){
       text('مسودة للمراجعة',540,1341,42,576,'white');
       text('سعر مقترح  •  '+names[b],540,1758,48,682,'#ffe39a');
     }else{
       text('للحجز ابعت',752,1758,46,247);
       text(p.ref,498,1758,59,215,'#ffe184',800,true);
       box(364,1752,12,12,6,'#ffd260');
       text(names[b],270,1758,41,141);
     }
     return;
   }

   if(layout.pair){
     text('متوسط سعر العبوة',289,1510,44,409,'white',700);
     text(String(price(p)/2),289,1619,105,381,'white',800,true);
     text('جنيه',289,1704,44,235,'white',700);
   }else{
     text(p.gift?'قبل العرض':'قبل الخصم',289,1510,46,410,'white',700);
     const before=String(p.was);
     text(before,289,1619,105,381,'white',800,true);
     const strike=Math.min(205,g.measureText(before).width/2+17);
     g.beginPath();g.moveTo(289-strike,1635);g.lineTo(289+strike,1604);
     g.lineWidth=10;g.strokeStyle='#f83f54';g.stroke();
     text('جنيه',289,1704,44,235,'white',700);
   }
   text(layout.pair||p.gift?'سعر الاتنين':'بعد الخصم',783,1510,46,405,'white',700);
   raised(String(price(p)),783,1616,132,407,true);
   text('جنيه',783,1704,44,235,'white',700);
   text('للحجز ابعت',751,1811,46,248);
   text(p.ref,497,1811,54,205,'#ffe184',800,true);
   box(375,1805,12,12,6,'#ffd260');
   text(names[b],283,1811,43,147);
 }


 // A separate preview pipeline. Never pass hypothetical prices to replies, files, or results.
 const gelMask={bytes:95054,items:[
   {path:'M263 40 H497 L498 66 C483 113 477 249 472 372 L460 614 Q460 629 455 634 L456 706 Q456 729 379 729 Q304 729 303 706 V635 Q298 630 298 612 L287 376 C282 226 277 124 262 66 Z',cx:380,base:729,foot:137}
 ]};
 function trialLayout(p){
   if(!p||!studioArt(p)||p.gift||p.pack||p.exp||p.until||p.giftExp||p.review)return null;
   if(p.code==='81043'&&p.design==='designs/nx-81043.webp'&&p.was===295&&price(p)===236)return gelMask;
   return ['70509','76213'].includes(p.code)?heroEligible(p):null;
 }
 function proposedPrice(p,percent){
   if(!trialLayout(p)||![30,40].includes(percent))throw Error('عرض غير متاح للمقارنة');
   return Math.round(p.was*(100-percent))/100;
 }
 const trialItems=()=>rows.filter(p=>allowed(p)&&trialLayout(p));
 function trialDialog(ref){
   const list=trialItems(), p=list.find(v=>v.ref===ref)||list[0];
   if(!p)return;
   const cards=[30,40].map(rate=>`<figure>
     <figcaption>خصم ${num(rate)}٪ · ${money(proposedPrice(p,rate))}</figcaption>
     <img class="media" width="1080" height="1920" alt="${h(title(p))} · تصور خصم ${num(rate)}٪" data-trial="${rate}">
     <span class="unitResult" id="earn${rate}"></span>
   </figure>`).join('');
   const detail=p.code==='81043'?'راجع شكل العبوة المتاحة قبل اعتماد الصورة. الريل بعبوة مختلفة.':'طابق السعر الأصلي على العبوة قبل أي اعتماد.';
   modal('تجربة الخصم · '+names[branch],`
     ${list.length>1?`<div class="compareDesign">${toggles('trial',list.map(v=>[v.ref,title(v)]),p.ref)}</div>`:''}
     <div class="quoteNote"><b>${h(title(p))}</b> · قبل الخصم ${money(p.was)} · سعر الجدول ${money(price(p))}<br>مقترحات للمراجعة فقط. ${detail}</div>
     <div class="pairPreview trialGrid" role="group" aria-label="مقارنة الخصمين">${cards}</div>
     <label class="quoteCost">تكلفة العبوة بالجنيه
       <input id="trialCost" inputmode="decimal" autocomplete="off" maxlength="12" placeholder="اختياري لحساب الفرق">
     </label>
     <div id="trialInfo" role="status">النسب من السعر الأصلي. التكلفة لا تُحفظ ولا تظهر على التصميم. التحميل والردود بسعر الجدول.</div>`);
   const info=$('trialInfo'),empty=info.textContent,cost=$('trialCost');
   cost.addEventListener('input',()=>{
     const t=cost.value.trim().replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[,٫]/g,'.');
     const valid=/^\d{1,7}(\.\d{1,4})?$/.test(t)&&Number(t)>0;
     for(const rate of [30,40]){
       const el=$('earn'+rate);
       const diff=Math.round((proposedPrice(p,rate)-Number(t))*100)/100;
       el.textContent=valid?(diff===0?'عند التكلفة':(diff<0?'خسارة ':'فوق التكلفة ')+money(Math.abs(diff))):'';
       el.classList.toggle('costLoss',valid&&diff<=0);
       if(valid&&diff>0){
         const ratio=(price(p)-Number(t))/(proposedPrice(p,rate)-Number(t));
         const tip=document.createElement('small');
         tip.textContent='تحتاج تبيع '+num(Math.ceil(ratio*100)/100)+' ضعف الكمية لنفس مجمل الربح';
         el.append(tip);
       }
     }
     info.textContent=valid?'المقارنة بسعر الجدول قبل المصاريف، مع ثبات تكلفة الوحدة. الأرقام تقريبية.':t?'اكتب تكلفة موجبة بالأرقام.':empty;
   });
   for(const img of dialog.querySelectorAll('img[data-trial]')){
     const rate=Number(img.dataset.trial);
     renderArt(p,branch,false,rate).then(blob=>{
       if(!img.isConnected)return;
       const url=URL.createObjectURL(blob);
       img.onload=img.onerror=()=>URL.revokeObjectURL(url);img.src=url;
     }).catch(()=>{if(img.isConnected)img.replaceWith('الصورة محتاجة مراجعة. لم يتم تغيير السعر.')});
   }
 }

 const artCache=new Map();
 const fetchArt=async(p,b,previous=false)=>{
   const id=[previous?'v5':'v6',b,p.ref,p.design,price(p),p.gift,p.was,p.pack].join('/');
   if(artCache.has(id))return artCache.get(id);
   const job=renderArt(p,b,previous);
   artCache.set(id,job);
   if(artCache.size>12)artCache.delete(artCache.keys().next().value);
   try{return await job}catch(e){artCache.delete(id);throw e}
 };
 async function renderArt(p,b,previous,trial=0){
   const layout=trial?trialLayout(p):heroEligible(p), backdrop=$(layout?(previous?'masterStudio':'emeraldStudio'):'sea'), image=new Image();
   if(trial&&(!layout||previous||![30,40].includes(trial)))throw Error('معاينة غير متاحة');
   const blob=new Blob([await getBytes(p.design)],{type:p.design.endsWith('.png')?'image/png':/\.jpe?g$/i.test(p.design)?'image/jpeg':'image/webp'});
   image.src=URL.createObjectURL(blob);
   try{
     await Promise.all([image.decode(),backdrop.decode(),'fonts' in document?document.fonts.load('700 62px arabic'):null,...['800 68px arabic','700 54px arabic','800 86px latin'].map(f=>document.fonts.load(f))]);
     const c=document.createElement('canvas');c.width=1080;c.height=1920;
     const g=c.getContext('2d',{alpha:false});
     g.imageSmoothingQuality='high';g.textAlign='center';
     const white='#ffffff',mint='#66efda',navy='#082839';
     const box=(x,y,w,h,r,color)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=color;g.fill()};
     const text=(s,x,y,sz,max,col=white,weight=800,latin=false)=>{
       g.direction=latin?'ltr':'rtl';g.font=weight+' '+sz+'px '+(latin?'latin':'arabic')+', sans-serif';
       const w=g.measureText(s).width;
       if(w>max)g.font=weight+' '+Math.floor(sz*max/w)+'px '+(latin?'latin':'arabic')+', sans-serif';
       const m=g.measureText(s);
       g.fillStyle=col;g.textBaseline='alphabetic';
       g.fillText(s,x,y+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2,max);
     };
     const master=image.naturalWidth===1080&&image.naturalHeight===1920;
     if(layout&&master&&layout.bytes===blob.size){
       paintSignature(g,image,backdrop,p,b,layout,text,box,previous,trial);
     }else{
     if(trial)throw Error('راجع صورة المنتج');
     const sea=$('sea');
     await sea.decode();
     g.drawImage(sea,0,0,1080,1920);
     const art=edition(p);
     if(art&&master&&heroLayout[p.code]?.bytes===blob.size){
       // Display the original pharmacy lockup and product photo at their source aspect ratio.
       g.save();g.beginPath();g.roundRect(655,118,334,100,50);g.clip();
       g.fillStyle=white;g.fillRect(655,118,334,100);
       g.drawImage(image,740,126,237,76,687,125,270,86);g.restore();
       text('فرع '+names[b],212,168,48,292,mint);
       text(art.hook,540,332,82,955);
       text(art.subtitle,540,451,54,946,mint,700);
       g.save();
       const offset=art.arch-108;
       g.translate(540,910);g.scale(3.46,3.46);g.translate(-135,-(224+offset/2));
       g.beginPath();
       g.moveTo(27,223+offset);g.bezierCurveTo(27,160+offset,74,109+offset,135,109+offset);
       g.bezierCurveTo(196,109+offset,243,160+offset,243,223+offset);
       g.lineTo(243,326);g.quadraticCurveTo(243,339,230,339);g.lineTo(40,339);g.quadraticCurveTo(27,339,27,326);g.closePath();
       g.moveTo(67,143+offset);g.arc(38,143+offset,29.5,0,2*Math.PI);g.closePath();
       g.strokeStyle='#f2d294';g.lineWidth=1;g.stroke();
       g.clip();g.drawImage(image,0,0,270,480);g.restore();
       box(92,1350,896,188,44,white);
       const pair=double(p)||p.gift;
       text(money(price(p)),740,1444,94,423,navy);
       box(495,1385,3,118,1,'#d6e2e4');
       text(p.was>price(p)?(pair?'الاتنين بدل ':'بدل ')+num(p.was):'سعر العبوتين',292,1408,44,362,navy,700);
       text(saving(p)?'وفّر '+money(saving(p)):double(p)?'التانية بنص السعر':'سعر العرض',292,1480,47,365,'#00675c');
     }else{
       // Unreviewed layouts stay whole so no terms, dates or pack details are clipped.
       const scale=Math.min(986/image.naturalWidth,1460/image.naturalHeight);
       const w=image.naturalWidth*scale,h=image.naturalHeight*scale;
       g.drawImage(image,(1080-w)/2,79+(1460-h)/2,w,h);
     }
     box(92,1582,896,156,78,mint);
     text('للحجز ردّ بكود',715,1660,62,458,navy);
     box(110,1599,362,122,61,navy);
     text(p.ref,291,1660,72,301,white,800,true);
     box(111,1764,858,85,42,'rgba(3,27,41,.88)');
     text('فرع '+names[b]+'   •   هنأكد لك التوفر قبل الحجز',540,1807,39,793,white,700);
     }
     return await new Promise((ok,no)=>c.toBlob(blob=>blob?ok(blob):no(Error('تعذّر تجهيز الصورة')),'image/jpeg',.955));
   }finally{URL.revokeObjectURL(image.src)}
 }
 function paintArt(root){
   for(const el of root.querySelectorAll('img[data-art]:not([data-started])')){
     if(el.closest('details:not([open])'))continue;
     el.dataset.started='1';
     const p=rows.find(p=>p.ref===el.dataset.art);
     if(!p)continue;
     fetchArt(p,branch,el.dataset.layout==='previous').then(blob=>{
       if(!el.isConnected)return;
       const url=URL.createObjectURL(blob);
       el.onload=el.onerror=()=>URL.revokeObjectURL(url);
       delete el.dataset.file; el.src=url;
     }).catch(()=>{if(el.isConnected){el.removeAttribute('data-art');el.src=urls(p.design)[0];el.alt='الأصل فقط، تعذّر تجهيز صورة الحجز';el.insertAdjacentHTML('afterend','<span class="warn artError">تعذّر تجهيز صورة الحجز</span>')}});
   }
 }
 document.addEventListener('toggle',e=>{if(e.target.matches('details.dayAll[open]'))paintArt(e.target)},true);
 function previewArt(p,large=false,previous=false){
   if(!studioArt(p))return pic(p,large);
   return `<img class="${large?'media ':''}salesArt" data-art="${h(p.ref)}" data-layout="${previous?'previous':'new'}" alt="${h(title(p))} · ${h(p.ref)}" width="1080" height="1920">`;
 }

 const refs=p=>`<bdi class="ref">${h(p.ref)}</bdi>`;
 const info=p=>terms(p)||p.why||p.cap||(p.items?'راجع صلاحية كل صنف':p.pack?'باكدج '+p.pack:'');
 function tag(p){
   if(p.gift)return `<span class="tag gift">${icon('gift')}هدية</span>`;
   if(p.pack)return `<span class="tag neutral"><bdi>${h(p.pack)}</bdi></span>`;
   if(p.was>p.now&&p.now>0)return `<span class="tag">خصم ${num(Math.round(100*(1-p.now/p.was)))}٪</span>`;
   return `<span class="tag neutral">${h(({review:'رأي عميل',new:'وصل حديثًا',service:'خدمة',tip:'نصيحة',near:'تاريخ قريب',cover:'غلاف'})[p.kind]||'حالة')}</span>`;
 }
 const amount=p=>price(p)>0&&!flagged(p)?`<div class="price">${money(price(p))}${p.was>price(p)?`<del>${money(p.was)}</del>`:''}</div>`:'';
 const row=(p,i)=>`<article class="card">
  <button class="cover" data-do="preview" data-key="${p.ref}" aria-label="معاينة ${h(title(p))}">${previewArt(p)}${p.reel?.file?`<span class="play">${icon('play')}</span>`:''}</button>
  <div class="desc">
   <div class="meta"><span class="serial">${num(i+1).padStart(2,'٠')}</span>${tag(p)}${p.replaced?'<span class="tag">بديل</span>':''}<span class="tail">كود الرد ${refs(p)}</span></div>
   <h3>${h(title(p))}</h3>
   ${info(p)?`<p>${h(info(p))}</p>`:''}
   ${amount(p)}
   <small>${p.reel?.file?(studioArt(p)?'ريل ثم صورة حجز':p.reel.duo?'ريل مدمج':'ريل ثم صورة'):'صورة'}${/^\d+$/.test(p.code)?` · صنف <bdi>${p.code}</bdi>`:''}${p.until?' · آخر يوم '+dateText(p.until):''}</small>
   ${flagged(p)?`<div class="warn">${h(hint(p))}</div>`:''}
   <div class="cardBottom">${cardButtons(p)}</div>
  </div></article>`;
 function populate(){
   const day=current(),data=day.branches[branch];
   out=new Set(memory[key()]||[]);
   sets=batches(day,branch,order,out,asOf());
   all=sets.flatMap(t=>t.all);
   rows=sets.flatMap(t=>t.rows);
   if(view==='library'){
     const more=filter==='more';
     const src=more?data.more||[]:extras.concat((plan.gifts?.[branch]||[]).map(p=>({...p,branches:[branch],group:'gift'})));
     rows=src.map((p,i)=>({...p,ref:(branch==='shami'?'M':'K')+date.slice(8)+(more?'E':'L')+String(i+1).padStart(2,'0')}))
       .filter(p=>(more||p.branches.includes(branch)&&(filter===p.group))&&available(p,asOf(),out));
   }
   visible=rows.filter(p=>match(p,query));
 }

 const picks=t=>{
   const subset=shortlist(t.rows.filter(allowed));
   return order==='original'?subset.sort((a,b)=>a.position-b.position):subset;
 };
 const describe=p=>double(p)?'التانية بنص السعر':p.gift?p.giftName+' هدية':heroEligible(p)?.detail||edition(p)?.hook||p.why||title(p);
 function pitch(t,batch){
   const ps=picks(t);
   if(!ps.length||query.trim())return '';
   const focus=ps.map((p,i)=>{
     const benefit=saving(p)?'وفّر '+money(saving(p)):double(p)?'سعر العبوتين':terms(p)||'سعر العرض';
     const why=order==='original'?'اختيار '+num(i+1):i===0?(price(p)<=300?'بداية بسعر سهل':'الأقل سعرًا'):i===1&&p.gift?'هدية مع العرض':i===1?'عرض تاني':'اختيار مختلف';
     return `<article class="focusCard">
       <div class="stage"><span class="step">${num(i+1)}</span>${why}<span class="tail">${refs(p)}</span></div>
       <div class="focusBody">
        <button class="cover" data-do="preview" data-key="${h(p.ref)}" aria-label="تكبير ${h(title(p))}">${previewArt(p)}</button>
        <div class="focusCopy">
         <h3>${h(title(p))}</h3>
         <p>${h(describe(p))}</p>
         <div class="focusPrice">${amount(p)}<span class="benefit">${h(benefit)}</span></div>
        </div>
       </div>
       <div class="focusButtons">${btn('imageOnly','صورة الحجز','download','secondary',p.ref)}${btn('reply','نسخ الرد','copy','outline',p.ref)}${btn('preview','','more','iconbtn outline',p.ref,'aria-label="تفاصيل العرض والريل"')}</div>
     </article>`;
   }).join('');
   return `<div class="between planHead"><div><h3>${order==='smart'?'ابدأ بالعروض دي':'نفس الاختيارات بترتيب الجدول'}</h3><p class="sub">كل صورة عليها كود حجز. راجع الرصيد والهدية قبل ما تنشر.</p></div>
     <div class="group">${btn('shortPack','تحميل '+num(ps.length)+' صور','download','primary',batch)}${btn('shortText','رسالة مختصرة','text','outline',batch)}${trialItems().length?btn('trial','جرّب ٣٠٪ و٤٠٪','','outline'):''}</div></div>
     <div class="deck">${focus}</div>`;
 }

 const labels=[['day','عروض اليوم','day'],['library','المكتبة','library'],['stats','النتائج','stats']];
 const stat=(ic,s)=>`<span>${icon(ic)}${h(s)}</span>`;
 function render(){
   populate();
   const url=new URL(location.href);
   url.search=new URLSearchParams({day:date,branch,order}).toString();
   history.replaceState(null,'',url);
   $('branch').innerHTML=toggles('branch',Object.entries(names),branch);
   $('nav').innerHTML=toggles('view',labels,view);
   $('datebar').innerHTML=`<label class="date">${icon('day')}${dateText(date,true)}${icon('down')}<select aria-label="تاريخ الجدول" id="dates">${plan.days.map(d=>`<option value="${d.date}" ${date===d.date?'selected':''}>${dateText(d.date,true)}</option>`).join('')}</select></label>`+(date!==today()&&plan.days.some(d=>d.date===today())?btn('today','النهارده'):'');
   $('name').textContent=view==='day'?current().branches[branch].title:view==='library'?'مكتبة العروض':'نتائج الحالات';
   $('summary').innerHTML=stat('bag','فرع '+names[branch])+(view==='day'?stat('library',num(rows.length)+' حالات')+stat('clock',sets.length===1?sets[0].time:num(sets.length)+' دفعات'):stat('text',view==='library'?'حسب الفرع والتاريخ':'تسجيل يدوي على الجهاز'));
   $('actions').innerHTML=actions();
   $('toolbar').innerHTML=`<div class="tools"><div class="pair"><h2>${view==='day'?'خطة البيع':view==='library'?'المكتبة':'متابعة الحجوزات'}</h2><span class="count" id="total"></span></div>
    <div class="toolsLeft">${view!=='library'?`<div class="tabs">${toggles('order',[['smart','ترتيب البيع'],['original','الأصلي'],...(view==='stats'&&Object.keys(book).some(k=>k.includes('/legacy/'))?[['legacy','المقترح القديم']]:[])],order)}</div>`:''}
    <label class="search">${icon('find')}<input type="search" value="${h(query)}" id="query" aria-label="بحث بالاسم أو الكود" placeholder="ابحث بالاسم أو الكود"></label></div></div>`;
   feed();
 }
 function feed(){
   if(view==='stats')return statsFeed();
   $('total').textContent=num(visible.length);
   const empty=`<div class="empty">${query?'مفيش نتائج في الاختيار ده.':'مفيش حالات متاحة للاختيار ده.'}${query?btn('reset','مسح البحث','','outline'):''}</div>`;
   let body='';
   if(view==='library')body=`<div class="options">${toggles('filter',Object.entries(collection),filter)}</div><br>`;
   if(view==='day'){
     if(!plan.days.some(d=>d.date===today())&&date!==today())body+='<div class="note">النهارده خارج الجدول. دي معاينة لليوم المختار.</div>';
     if(out.size)body+=`<div class="note between"><span>محاكاة نفاد · ${num(out.size)} صنف</span>${btn('restore','استرجاع الكل','','outline')}</div>`;
     body+=sets.map((t,i)=>{
       const subset=visible.filter(p=>p.batch===i);
       if(!subset.length)return '';
       const start=pitch(t,i);
       const full='<div class="grid">'+subset.map(p=>row(p,rows.indexOf(p))).join('')+'</div>';
       const issues=subset.filter(flagged).length;
       return (sets.length>1?`<div class="bar"><h3>${h(t.time)}</h3>${btn('batch','تحميل الدفعة','download','outline',i)}</div>`:'')+(start?start+`<details class="dayAll"><summary>كل حالات الدفعة بالترتيب (${num(subset.length)})${issues?`<span class="warn">${num(issues)} معلّق لمراجعة السعر</span>`:''}${icon('down')}</summary>${full}</details>`:full);
     }).join('');
   }else body+=`<div class="grid">${visible.map(p=>row(p,rows.indexOf(p))).join('')}</div>`;
   $('feed').innerHTML=body+(!visible.length?empty:'');
   paintArt($('feed'));
 }


 let busy=false;
 const allowed=p=>!!p&&!flagged(p)&&available(p,asOf(),out);
 const disabled=p=>allowed(p)?'':'disabled title="العرض محتاج مراجعة"';
 function cardButtons(p){
   return btn('reply','نسخ الرد','copy','secondary',p.ref,disabled(p))+
    btn('get','تحميل','download','dl outline',p.ref,'aria-label="تحميل الحالة" '+disabled(p))+
    btn('preview','','more','more iconbtn outline',p.ref,'aria-label="التفاصيل والبدائل" title="التفاصيل والبدائل"');
 }
 function actions(){
   if(view==='stats')return btn('export','حفظ نسخة','download','primary')+btn('import','استرجاع','import');
   if(view==='library')return '';
   return btn('view','سجّل المبيعات','stats','primary','stats')+btn('dayPack','تحميل اليوم','download')+btn('compose','رسالة العروض','text');
 }
 function asFile(blob,name){
   const url=URL.createObjectURL(blob),a=document.createElement('a');
   a.href=url;a.download=name;document.body.append(a);a.click();a.remove();
   setTimeout(()=>URL.revokeObjectURL(url),90000);
 }
 async function getBytes(path){
   for(const url of urls(path)){
     try{
       const res=await fetch(url,{credentials:'same-origin',signal:AbortSignal.timeout(45000)});
       if(!res.ok)continue;
       const type=res.headers.get('Content-Type')||'';
       if(type.includes('text/')||type.includes('json'))continue;
       const bytes=new Uint8Array(await res.arrayBuffer());
       if(bytes.length<12)continue;
       const signature=String.fromCharCode(...bytes.slice(0,12));
       if(/\.mp4$/i.test(path)?signature.includes('ftyp'):/^(RIFF....WEBP|\x89PNG|\xff\xd8)/s.test(signature))return bytes;
     }catch{}
   }
   throw Error(path);
 }
 async function download(ps,button,pack=false,imageOnly=false){
   if(busy)return alertUser('فيه تحميل شغال دلوقتي.');
   if(!ps.length||ps.some(p=>!allowed(p)))return alertUser('راجع العروض المعلّقة الأول.');
   const list=[];
   const files=new Set(),add=(path,p,art=false)=>{
     if(!path||(!art&&files.has(path)))return;
     files.add(path);
     const name=String(list.length+1).padStart(2,'0')+'-'+p.ref+'-'+(art?'Dawaa.jpg':path.split('/').pop());
     list.push({path,name,art,p});
   };
   for(const p of ps){
     if(!imageOnly&&p.reel?.file)add(p.reel.file,p);
     if(studioArt(p))add(p.design,p,true);
     else if(imageOnly||!p.reel?.duo)add(p.design,p);
   }
   const activeBranch=branch;
   if(!list.length)return alertUser('مفيش ملفات متاحة.');
   const filename='Dawaa-'+scope()+'-'+ps[0].ref;
   const old=button.innerHTML;
   const zip=pack||list.length>1?storyZip():null;
   const replyList=ps.map(p=>p.ref+' · '+title(p)+'\n'+answer(p,branch)).join('\n\n');
   busy=true;button.disabled=true;
   try{
     let i=0;
     for(const file of list){
       button.textContent='تحميل '+num(++i)+' / '+num(list.length);
       const bytes=file.art?new Uint8Array(await (await fetchArt(file.p,activeBranch)).arrayBuffer()):await getBytes(file.path);
       if(zip)zip.add(file.name,bytes);
       else asFile(new Blob([bytes],{type:file.art||/\.jpe?g$/i.test(file.path)?'image/jpeg':/\.mp4$/i.test(file.path)?'video/mp4':/\.png$/i.test(file.path)?'image/png':'image/webp'}),file.name);
     }
     if(zip){
       zip.add('replies.txt',new TextEncoder().encode('\ufeff'+replyList));
       asFile(zip.blob(),filename+'.zip');
     }
     alertUser('اتجهّز '+num(list.length)+' من ملفات الحالات.');
   }catch(err){alertUser('تعذّر تحميل '+String(err.message).split('/').pop()+'، جرّب تاني. ما نزلناش مجموعة ناقصة.')}
   finally{busy=false;button.innerHTML=old;button.disabled=false}
 }
 async function copy(text){
   if(!text?.trim())return alertUser('اختار عرض الأول.');
   try{await navigator.clipboard.writeText(text);alertUser('اتنسخ، راجع الرسالة قبل إرسالها.')}
   catch{modal('انسخ النص يدويًا',`<textarea rows="9" id="manual" readonly>${h(text)}</textarea>`);$('manual').select()}
 }
 const selected=()=>[...dialog.querySelectorAll('input[type=checkbox]:checked')].map(el=>rows.find(x=>x.ref===el.value)).filter(p=>p&&allowed(p));
 function updateMessage(){
   const items=selected();
   const body=items.map(p=>'• '+p.ref+' — '+parts(p).map(line).join(' / '));
   $('draft').value=items.length?'عروض صيدليات دواء · فرع '+names[branch]+' · '+dateText(date)+'\n\n'+body.join('\n')+'\n\nابعتلنا كود العرض ونأكدلك المتاح للحجز 💚':'';
 }
 function choose(batch,forMessage,short=false){
   const ps=short?picks(sets[+batch]):batch===''?rows:sets[+batch].rows;
   const packed=ps.filter(p=>!forMessage||sellable(p));
   const warnings=packed.filter(p=>!allowed(p));
   if(!packed.length)return alertUser('مفيش عروض متاحة دلوقتي.');
   modal(forMessage?'جهّز رسالة العروض':short?'صور الحجز بالترتيب':'تحميل الحالات بالترتيب',`
     <p>فرع ${names[branch]} · ${dateText(date)} · ${order==='smart'?'ترتيب البيع':'الترتيب الأصلي'}</p>
     ${warnings.length?`<div class="warn">مستبعد للمراجعة · ${h(warnings.map(p=>title(p)+' '+p.code).join('، '))}</div>`:''}
     ${packed.map(p=>`<label class="check"><input type="checkbox" value="${p.ref}" ${allowed(p)?'checked':'disabled'}><span>${refs(p)} · ${h(title(p))}${price(p)>0?' · '+money(price(p)):''}</span></label>`).join('')}
     ${forMessage?`<textarea aria-label="الرسالة" id="draft" rows="7"></textarea>${btn('copyDraft','نسخ الرسالة','copy','primary')}`:
     `<p class="sub">${short?'صور الحجز فقط من غير ريلز.':'الريل قبل صورة الحجز. راجع الصوت والعبوة قبل النشر.'} الملف المضغوط فيه كمان ردود جاهزة. راجع الرصيد والسعر والهدية.</p>${btn(short?'salesZip':'zip','تحميل المحدد','download','primary')}`}`);
   if(forMessage)updateMessage();
 }
 dialog.addEventListener('change',e=>{if(e.target.type==='checkbox'&&$('draft'))updateMessage()});


 const storageKey='dawaa.offersStudio.v3';
 const labelsByMetric={views:'المشاهدات',responses:'الردود',orders:'الحجوزات',bills:'فواتير مطابقة',net:'صافي البيع بالجنيه'};
 const keys=Object.keys(labelsByMetric);
 const makeKey=(ref,dt=date,mode=order,b=branch)=>[dt,b,mode,ref].join('/');
 const measure=(p,dt=date,mode=order,b=branch)=>book[makeKey(p.ref,dt,mode,b)]||{};
 const fmt=n=>n==null?'—':num(n);
 const validN=n=>n===null||(Number.isSafeInteger(n)&&n>=0&&n<=99999999);
 const validAmount=n=>n==null||Number.isFinite(n)&&n>=0&&n<=99999999.99&&Math.round(n*100)/100===n;
 const fieldsOk=record=>record&&keys.every(k=>k==='net'?validAmount(record[k]):validN(record[k]))&&!(record.net>0&&!record.bills);
 let compareDate='',compareOrder='',incoming=null;
 const orderText=o=>o==='legacy'?'المقترح القديم':o==='smart'?'ترتيب البيع':'الأصلي';
 function remember(next){
   book=next;
   try{localStorage.setItem(storageKey,JSON.stringify(book));return true}
   catch{return false}
 }
 function loadBook(){
   try{
     const data=localStorage.getItem(storageKey);
     book=validated(JSON.parse(data??localStorage.getItem('dawaa.offersStudio.v2')??'{}'),data===null);
   }
   catch{book={};alertUser('تعذر قراءة النتائج على الجهاز. استخدم نسخة محفوظة لو متاحة.')}
 }
 function validated(input,legacy=false){
   if(!input||typeof input!=='object'||Array.isArray(input))throw Error();
   const clean={}, valid=new Set();
   for(const d of plan.days)for(const b of Object.keys(names)){
     const entries=batches(d,b,'original',new Set(),d.date).flatMap(s=>s.all);
     for(const p of entries)for(const m of ['smart','original','legacy'])valid.add(makeKey(p.ref,d.date,m,b));
   }
   for(const [k,r] of Object.entries(input)){
     if(!valid.has(k)||!fieldsOk(r))throw Error();
     const id=legacy?k.replace('/smart/','/legacy/'):k;
     clean[id]=Object.fromEntries(keys.map(n=>[n,r[n]??null]));
   }
   return clean;
 }
 function statsEditor(p){
   const values=measure(p);
   modal(title(p),`<div>${refs(p)} · ${names[branch]} · ${dateText(date)} · ${orderText(order)}</div>
     <p class="note">احسب الرد مرة لكل عميل على العرض. طابق الفاتورة بالكود والصنف والفرع. سجّل صافي سطور العروض بعد الخصم والمرتجع، من غير باقي السلة. لو فيها عرضين سجّلها مرة واحدة بكود بداية الطلب.</p>
     <div class="kpis edit">${keys.map(k=>`<label>${labelsByMetric[k]}<input type="text" inputmode="${k==='net'?'decimal':'numeric'}" maxlength="${k==='net'?11:8}" class="field" id="metric-${k}" placeholder="—" value="${values[k]??''}"></label>`).join('')}</div>
     <p class="sub">سيب المجهول فاضي. اكتب صفر لو متأكد. متكتبش أسماء أو أرقام تليفونات.</p>
     ${btn('save','حفظ على الجهاز','stats','primary',p.ref)}`);
 }
 function saveRow(p){
   const r={};
   for(const k of keys){
     let str=Offers.fold($('metric-'+k).value.trim());
     if(k==='net'){
       str=str.replace(/[٫,]/g,'.');
       if(str&&!/^\d{1,8}(?:\.\d{1,2})?$/.test(str))return alertUser('اكتب قيمة البيع بالجنيه من غير فواصل آلاف، زي ٢٣٦٫٥٠');
       r[k]=str===''?null:Number(str);continue;
     }
     if(!/^\d{0,8}$/.test(str))return alertUser('اكتب عدد صحيح أو سيب الخانة فاضية.');
     r[k]=str===''?null:Number(str);
   }
   if(!fieldsOk(r))return alertUser('اكتب عدد الفواتير المطابقة قبل تسجيل مبلغ البيع.');
   const next={...book},uid=makeKey(p.ref);
   if(keys.every(k=>r[k]==null))delete next[uid];else next[uid]=r;
   const saved=remember(next);
   dialog.close();render();alertUser(saved?'اتحفظت النتيجة على الجهاز.':'التخزين مش متاح، احفظ نسخة ملف قبل الخروج.');
 }

 const entriesFor=(dt,mode)=>{
   const d=plan.days.find(d=>d.date===dt);if(!d)return [];
   return batches(d,branch,'original',new Set(),d.date).flatMap(t=>t.all)
     .filter(sellable).map(p=>({p,r:measure(p,dt,mode)})).filter(({r})=>keys.some(k=>r[k]!=null));
 };
 const mfmt=(k,n)=>n==null?'—':k==='net'?money(n):fmt(n);
 function summary(dt,mode){
   const set=entriesFor(dt,mode);
   const stats={set};
   for(const k of keys){
     const values=set.map(({r})=>r[k]).filter(n=>n!=null);
     const sum=values.reduce((s,n)=>s+(k==='net'?Math.round(n*100):n),0);
     stats[k]={n:values.length?sum/(k==='net'?100:1):null,count:values.length};
   }
   const complete=(...ks)=>set.length&&ks.every(k=>stats[k].count===set.length);
   stats.per100=complete('net','views','bills')&&stats.views.n>0?stats.net.n*100/stats.views.n:null;
   stats.ratio=complete('responses','bills')&&stats.responses.n>0?stats.bills.n*100/stats.responses.n:null;
   stats.average=complete('net','bills')&&stats.bills.n>0?stats.net.n/stats.bills.n:null;
   stats.mix=set.map(({p})=>JSON.stringify([dTime(dt,p),codes(p),price(p),p.was,p.pack,p.design])).sort().join('|');
   return stats;
 }
 function dTime(dt,p){return plan.days.find(d=>d.date===dt)?.branches[branch].batches[p.batch]?.time}
 function advice(a){
   if(!a.set.length)return 'ابدأ بكود أول صورة اتنشرت. بعد ٢٤ ساعة سجّل ردودها والحجوزات والفواتير وقيمة البيع المطابقة.';
   const target=(f,k)=>a.set.filter(x=>f(x.r)).sort((x,y)=>y.r[k]-x.r[k])[0]?.p;
   const waiting=target(r=>r.orders>0&&r.bills===0,'orders');
   if(waiting)return waiting.ref+' · فيه حجوزات من غير فاتورة مسجلة. راجع التسليم وربط الفاتورة بالكود قبل ما تكرر العرض.';
   const undecided=target(r=>r.responses>0&&r.orders===0&&r.bills===0,'responses');
   if(undecided)return undecided.ref+' · فيه ردود من غير حجز. اتأكد من توافر العرض وجرّب رد واحد بالسعر وسؤال الاستلام أو التوصيل.';
   const blank=target(r=>keys.some(k=>r[k]==null),'views');
   if(blank)return blank.ref+' · فيه أرقام ناقصة. راجع اللي متاح وسيب المجهول فاضي قبل ما تحكم على العرض.';
   const quiet=target(r=>r.views>0&&r.responses===0&&!r.bills&&!r.orders,'views');
   if(quiet)return quiet.ref+' · فيه مشاهدات من غير ردود. غيّر سؤال أول صورة بس، وثبّت السعر والميعاد للمقارنة.';
   const lead=target(r=>r.bills>0&&r.net>0,'net');
   if(lead&&a.set.length===1)return lead.ref+' · فيه بيع مرتبط بالعرض. قارن بنفس العرض في موعد مشابه قبل ما تغيّر الترتيب.';
   return lead?lead.ref+' · أعلى قيمة بيع مسجّلة ضمن الاختيارات دي. كرّر العرض في نفس الميعاد يوم مشابه قبل زيادة عدد الصور.':'راجع توقيت النشر وتسجيل المبيعات قبل تغيير السعر.';
 }
 function insight(a,b){
   const numbers=[['بيع لكل ١٠٠ مشاهدة',mfmt('net',a.per100),mfmt('net',b.per100)],['فواتير لكل ١٠٠ رد',fmt(a.ratio),fmt(b.ratio)],['متوسط بيع العرض للفاتورة',mfmt('net',a.average),mfmt('net',b.average)]];
   let note='المقارنة وصفية. محتاجين نفس العروض والأسعار والمواعيد وأرقام مكتملة.';
   if(a.per100!=null&&b.per100!=null&&a.mix===b.mix){
     const delta=Math.round((a.per100-b.per100)*100)/100;
     note='فرق البيع لكل ١٠٠ مشاهدة '+(delta===0?'صفر':money(Math.abs(delta))+(delta>0?' أعلى':' أقل'))+' في اليوم المختار. اتأكد إن مدة القياس واحدة، وكرّر قبل ما تحكم.';
   }
   return `<div class="signal"><h3>الخطوة المقترحة</h3><p>${h(advice(a))}</p></div>
    <div class="stats">${numbers.map(([name,v,other])=>`<article class="box"><span>${name}</span><b>${v}</b><small>المقارنة · ${other}</small></article>`).join('')}</div>
    <p class="sub">${note} بنحسب كل مؤشر لما تتوفر أرقامه لكل العروض اللي بدأت تسجلها. المشاهدات مجموع الصور، وممكن نفس الشخص يشوف أكتر من صورة.</p>`;
 }
 function statsFeed(){
   const past=plan.days.filter(d=>d.date!==date&&d.date<=today());
   if(!past.some(d=>d.date===compareDate))compareDate=past.filter(d=>d.date<date).at(-1)?.date||past.at(-1)?.date||'';
   const otherOrder=compareOrder||(order==='smart'?'original':'smart');
   const a=summary(date,order),b=summary(compareDate,otherOrder);
   const recorded=all.filter(p=>!rows.some(r=>r.ref===p.ref)&&book[makeKey(p.ref)]&&match(p,query));
   const start=sets.flatMap(picks),show=[...start.filter(p=>visible.includes(p)),...visible.filter(p=>!start.includes(p)),...recorded].filter(p=>sellable(p)||book[makeKey(p.ref)]);
   $('total').textContent=num(show.length);
   const counts=keys.map(k=>`<article class="box"><span>${labelsByMetric[k]}</span><b>${mfmt(k,a[k].n)}</b><small>${a[k].count?'من '+num(a[k].count)+' حالات':'غير مسجّل'}</small><div class="line sub">المقارنة · ${mfmt(k,b[k].n)} ${b[k].count?'من '+num(b[k].count)+' حالات':''}</div></article>`).join('');
   $('feed').innerHTML=`<div class="stack results">
    <div class="note">سجّل الأرقام يدويًا لكل كود بعد نفس المدة. الإجماليات تخص العروض المسجّلة فقط في فرع ${names[branch]} · ${orderText(order)} · ${num(a.set.length)} عروض. الحالة غير البيعية لا تدخل في الإجماليات.</div>
    ${compareDate?`<div class="pair"><strong>قارن مع</strong>
      <select class="field compact" id="compareDate" aria-label="يوم المقارنة">${past.map(d=>`<option value="${d.date}" ${d.date===compareDate?'selected':''}>${dateText(d.date)}</option>`).join('')}</select>
      <select class="field compact" id="compareMode" aria-label="ترتيب المقارنة">${['original','smart','legacy'].map(m=>`<option value="${m}" ${otherOrder===m?'selected':''}>${orderText(m)}</option>`).join('')}</select></div>`:''}
    <div class="kpis salesTotals">${counts}</div>${insight(a,b)}
    <div class="box"><p class="sub">اختار يوم بنفس الميعاد وعروض متقاربة، وقارن نفس عدد الحالات. البحث بيصفّي القائمة بس.</p>
     ${show.map(p=>`<div class="line between"><div><strong>${h(title(p))}</strong> ${refs(p)}<br><small>${keys.map(k=>labelsByMetric[k]+' '+mfmt(k,measure(p)[k])).join(' · ')}</small></div>${btn('edit',book[makeKey(p.ref)]?'تعديل':'سجّل','','secondary',p.ref)}</div>`).join('')||'<p>مفيش حالات مطابقة.</p>'}</div></div>`;
 }


 function backup(){
   const snapshot={format:'dawaa-studio-v3',results:book};
   asFile(new Blob([JSON.stringify(snapshot,null,2)],{type:'application/json'}),'Dawaa-results-'+today()+'.json');
 }
 function restoreFile(){
   modal('استرجاع نتائج الفرعين',`<p>اختار ملف النتائج اللي حفظته من الاستوديو. الملف هيتقري على جهازك بس.</p><input type="file" class="field" id="file" accept=".json,application/json" aria-label="ملف النتائج"><div id="importDetails" class="stack"></div>`);
 }
 async function readBackup(file){
   const target=$('importDetails');incoming=null;target.replaceChildren();
   if(!file)return;
   try{
     if(file.size>1500000)throw Error();
     const payload=JSON.parse(await file.text());
     if(!['dawaa-studio-v2','dawaa-studio-v3'].includes(payload.format))throw Error();
     const clean=validated(payload.results,payload.format==='dawaa-studio-v2');
     if(!target.isConnected||$('file').files[0]!==file)return;
     const existing=Object.keys(clean).filter(k=>book[k]).length;
     incoming=clean;
     target.innerHTML=`<p>الملف فيه ${num(Object.keys(clean).length)} نتيجة للفرعين، منها ${num(existing)} موجودة بالفعل. تقدر تحفظ نسخة من أرقامك الحالية الأول.</p>${btn('export','حفظ نسخة حالية','download','outline')}${btn('addNew','إضافة الناقص فقط','','primary')}${existing?btn('overwrite','دمج مع تفضيل أرقام الملف','','outline'):''}`;
   }catch{target.textContent='الملف غير صالح للإصدار ده. راجع نسخة النتائج.'}
 }
 function importResults(overwrite){
   if(!incoming)return;
   const ok=remember(overwrite?{...book,...incoming}:{...incoming,...book});
   incoming=null;dialog.close();render();alertUser(ok?'اتحفظت النتائج.':'النتائج مؤقتة، احفظ نسخة قبل الخروج.');
 }
 document.addEventListener('change',e=>{
   if(e.target.id==='file')readBackup(e.target.files[0]);
   else if(e.target.id==='compareDate'){compareDate=e.target.value;feed()}
   else if(e.target.id==='compareMode'){compareOrder=e.target.value;feed()}
 });


 function preview(p,still=false,original=false,previous=false){
   const movie=!!p.reel?.file;
   modal(title(p),`
    <div class="between"><span>فرع ${names[branch]} · ${dateText(date)}</span>${refs(p)}</div>
    ${hint(p)?`<div class="warn">${h(hint(p))}</div>`:''}
     ${previous?`<div class="pairPreview" role="group" aria-label="مقارنة التصميمين"><figure><figcaption>التصميم الجديد</figcaption>${previewArt(p,true)}</figure><figure><figcaption>التصميم السابق</figcaption>${previewArt(p,true,true)}</figure></div>`:original?pic(p,true):movie&&!still?video(p):previewArt(p,true)}
    ${heroEligible(p)&&still&&!original?`<div class="compareDesign">${toggles('style',[['fresh','التصميم الجديد'],['previous','قارن بالسابق']],previous?'previous':'fresh')}<small>المقارنة للمعاينة. التحميل بالتصميم الجديد.</small></div>`:''}
    ${studioArt(p)?`<div class="group">${btn(original?'still':'source',original?'صورة الحجز':'قارن بالأصل','library','outline',p.ref)}${btn('imageOnly','نزّل صورة الحجز','download','primary',p.ref)}</div>`:''}
    ${movie&&!original?btn(still?'previewVideo':'still',still?'شوف الريل':'شوف الصورة',still?'play':'library','outline',p.ref):''}
    <div class="stack">${parts(p).map(q=>`<div>${h(line(q))}<br><small>${h([q.code,q.gift?'الهدية '+q.gift:'',q.alone?'لوحده '+money(q.alone):''].filter(Boolean).join(' · '))}</small></div>`).join('')}</div>
    ${p.reel?.review&&hint(p)!==p.reel.review?`<p class="warn">${h(p.reel.review)}</p>`:''}
    ${p.replaced?`<span class="note">بديل عن ${h(p.replaced)}</span>`:''}
    ${allowed(p)?`<label>الرد المقترح<textarea rows="4" id="draft" aria-label="الرد المقترح">${h(answer(p,branch))}</textarea></label><div class="group">${btn('copyDraft','نسخ الرد','copy','primary')}${btn('get','تحميل الحالة','download','outline',p.ref)}${movie&&!studioArt(p)?btn('imageOnly','تحميل الصورة','download','outline',p.ref):''}</div>`:''}
    ${view==='day'&&!p.info?`<div class="stack"><small>محاكاة على جهازك للفرع واليوم المحددين</small>${[...new Set(codes(p))].map(c=>btn('out','جرّب نفاد '+(p.gift===c?'الهدية ':'الصنف ')+c,'box','outline',c)).join('')}</div>`:''}`);
 }
 document.addEventListener('input',e=>{if(e.target.id==='query'){query=e.target.value;visible=rows.filter(p=>match(p,query));feed()}});
 document.addEventListener('change',e=>{if(e.target.id==='dates'){date=e.target.value;query='';render()}});
 document.addEventListener('click',async e=>{
   const hit=e.target.closest('[data-do]');if(!hit||hit.disabled||!plan)return;
   const {do:act,key:arg}=hit.dataset,p=rows.find(x=>x.ref===arg);
   if(act==='close')return dialog.close();
   if(act==='trial')return trialDialog(arg);
   if(act==='preview'||act==='still'||act==='source'){preview(p,studioArt(p)||act==='still',act==='source');paintArt(dialog);return}
   if(act==='style'){
     const shown=rows.find(x=>x.ref===dialog.querySelector('img[data-art]')?.dataset.art);
     if(shown&&heroEligible(shown)){preview(shown,true,false,arg==='previous');paintArt(dialog)}
     return;
   }
   if(act==='previewVideo'){preview(p,false);return}
   if(act==='edit')return statsEditor(all.find(item=>item.ref===arg));
   if(act==='save')return saveRow(all.find(item=>item.ref===arg));
   if(act==='export')return backup();
   if(act==='import')return restoreFile();
   if(act==='addNew'||act==='overwrite')return importResults(act==='overwrite');
   if(act==='reply'&&p&&allowed(p))return copy(answer(p,branch));
   if(act==='get'||act==='imageOnly')return download([p],hit,false,act==='imageOnly');
   if(act==='copyDraft')return copy($('draft').value);
   if(act==='compose')return choose('',true);
   if(act==='dayPack'||act==='batch')return choose(arg,false);
   if(act==='shortPack'||act==='shortText')return choose(arg,act==='shortText',true);
   if(act==='zip'||act==='salesZip')return download(selected(),hit,true,act==='salesZip');
   if(act==='out'||act==='restore'){
     if(act==='out')out.add(arg);else out.clear();
     memory[key()]=[...out];dialog.close();render();alertUser(out.size?'اتغيرت المحاكاة بس':'رجعنا لخطة الفرع');return;
   }
   if(act==='branch')branch=arg;
   else if(act==='view'){view=arg;if(view!=='stats'&&order==='legacy')order='smart'}
   else if(act==='order'){order=arg;compareOrder=''}
   else if(act==='filter')filter=arg;
   else if(act==='today')date=today();
   else if(act!=='reset')return;
   if(act!=='order')query='';if(act==='view')window.scrollTo(0,0);
   render();
 });
 async function init(){
   $('lines').innerHTML=Array.from({length:27},(_,i)=>`<path d="M -50 ${-158+i*9} C 115 ${-62+i*4} 140 ${315+i*2} 336 ${159+i*5} S 515 ${-110+i*7} 670 ${55+i*8}" fill="none" stroke="#6cebd4" stroke-width="1.2" opacity="${0.1+i*.006}"/>`).join('');
   const load=async path=>{const r=await fetch(path);if(!r.ok)throw Error();return r.json()};
   try{
     [plan,extras]=await Promise.all([load('brand-days.json'),load('near.json')]);
     loadBook();
     const days=plan.days.map(d=>d.date);
     const params=new URLSearchParams(location.search);
     date=days.includes(params.get('day'))?params.get('day'):days.includes(today())?today():days.includes('2026-12-29')?'2026-12-29':days[0];
     if(Object.hasOwn(names,params.get('branch')))branch=params.get('branch');
     if(params.get('order')==='original')order='original';
     render();
   }catch(err){console.error(err);$('feed').innerHTML='<div class="empty">تعذّر فتح جدول الحالات. راجع اتصالك وأعد تحميل الصفحة.</div>'}
 }
 init();

})();
