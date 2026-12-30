(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const items=[
  {code:'83539',brand:'CAPIXY',name:'شامبو كابيكسي',lines:['شامبو كابيكسي','ضد القشرة'],size:'٢٥٠ مل',word:'شامبو',base:320,note:'عرض العبوة الواحدة',hint:'راجع توافر عبوة ٢٥٠ مل وسعرها قبل تجربة الشامبو.',hash:'18773146ee423c0eef509c8c59a848c24a91fdd5b9f4d46d6c71987e9602f0a8',
   mask:'M86 81 Q130 59 216 70 L222 72 L220 78 L214 81 L214 127 L240 133 L242 203 L262 208 Q271 209 271 222 L272 705 Q272 718 259 721 Q190 734 119 722 Q105 718 105 707 L106 225 Q106 211 118 209 L134 205 L134 134 L162 128 L162 83 Q124 82 95 91 Z',cx:189,off:360,scale:1.15,r:96},
  {code:'81043',brand:'SORALONE',name:'سورالون سيكا',lines:['سورالون','سيكا كريم جل'],size:'٦٠ مل',word:'سيكا',base:295,note:'عرض العبوة الواحدة',hint:'طابق العبوة الزرقاء قبل الاعتماد. الفيديو في الجدول بيعرض عبوة مختلفة.',hash:'13d84384ad77c22e9bd2d22280e4236a33b869530ee4619d4ef8f0a3065c737e',
   mask:'M263 40 H497 L498 66 C483 113 477 249 472 372 L460 614 Q460 629 455 634 L456 706 Q456 729 379 729 Q304 729 303 706 V635 Q298 630 298 612 L287 376 C282 226 277 124 262 66 Z',cx:380,off:160,scale:1.10,r:93},
  {code:'76213',brand:'CAPIXY',name:'سيروم الرموش',lines:['سيروم كابيكسي','للرموش'],size:'١٠ مل',word:'رموش',base:550,note:'لعبوة الـ٥٥٠ جنيه فقط',hint:'التجربة لعبوة ٥٥٠ جنيه فقط. استبعد أي تشغيلة بسعر مختلف من العرض.',hash:'7c8a5b46c12c5c4d8ee8f063edd69da4360f22030cf30f1ee11b2f62723a6e29',
   mask:'M105 53 L405 40 L455 57 V137 H528 V729 H446 V688 L134 707 L85 680 L84 93 Q101 71 105 53Z',cx:306,off:160,scale:1.057,r:177},
  {code:'78033',brand:'VACATION',name:'ريتينول فاكيشن',lines:['سيروم فاكيشن','ريتينول'],size:'٣٠ مل',word:'ريتينول',base:450,note:'الصلاحية يونيو ٢٠٢٧',hint:'التصميم خاص بتشغيلة يونيو ٢٠٢٧. أكّد التاريخ للعميل قبل الحجز.',hash:'0af8de622be28d83a979b0e0f98912abf0c791489a1e7a799c9c8556a8177b45',
   mask:'M152 72 C152 28 207 28 207 72 V151 H240 V275 Q259 275 259 290 V712 Q259 727 244 727 Q173 732 111 727 Q100 726 100 712 V290 Q100 276 118 275 V151 H152 Z',cx:180,off:360,scale:1.10,r:87},
  {code:'74258',brand:'VACATION',name:'غسول سيبيو',lines:['غسول فاكيشن','سيبيو كنترول'],size:'٢٠٠ مل',word:'غسول',base:295,note:'الغسول لوحده',hint:'تجربة منفصلة لشراء الغسول لوحده. ما تجمعهاش مع باكدج أو هدية.',hash:'f4a225da16e0950ba51848b70ad923bad022c992448d52616990a44e9e1727c6',
   mask:'M77 49 Q124 35 209 39 V106 L256 109 V192 Q284 192 284 201 V715 Q284 727 198 729 Q107 729 107 715 V202 Q107 193 134 192 V109 L166 105 V51 L78 58 Z',cx:195,off:360,scale:1.086,r:92}
 ];
 const variants={A:{rate:40,label:'خصم ٤٠٪'},B:{rate:40,label:'التوفير بالجنيه'},D:{rate:30,label:'خصم ٣٠٪'},C:{rate:20,label:'خصم ٢٠٪'}};
 const amount=(p,v)=>Math.round(p.base*(100-variants[v].rate))/100;
 const num=x=>x.toLocaleString('ar-EG',{maximumFractionDigits:2});
 const loaded=new Map(),art=new Map();
 const bytesToHex=bytes=>Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
 const background=new Image();
 background.src='art/forty.png';
 const ready=Promise.all([background.decode(),...['800 96px arabic','700 56px arabic','800 160px latin','700 54px latin'].map(font=>document.fonts.load(font))]);
 async function packshot(p){
   if(!loaded.has(p.code))loaded.set(p.code,(async()=>{
     const path='designs/nx-'+p.code+'.webp';
     // Keep the owner's session on this relative image path in a private preview.
     const response=await fetch(path,{credentials:'same-origin'});
     if(!response.ok)throw Error('missing asset');
     const bytes=await response.arrayBuffer();
     if(bytesToHex(await crypto.subtle.digest('SHA-256',bytes))!==p.hash)throw Error('pack image changed');
     const image=new Image(),url=URL.createObjectURL(new Blob([bytes],{type:'image/webp'}));
     try{image.src=url;await image.decode();if(image.naturalWidth!==1080||image.naturalHeight!==1920)throw Error('image size');return image}
     finally{URL.revokeObjectURL(url)}
   })());
   return loaded.get(p.code);
 }
 function ambient(g,x,y,r,h,a){
   g.save();g.translate(x,y);g.scale(r,h);
   const fill=g.createRadialGradient(0,0,0,0,0,1);
   fill.addColorStop(0,`rgba(0,8,15,${a})`);fill.addColorStop(1,'rgba(0,8,15,0)');
   g.fillStyle=fill;g.fillRect(-1,-1,2,2);g.restore();
 }
 function type(g,str,x,y,size,max,color='#fff',font='arabic',weight=800){
   g.save();g.direction=font==='arabic'?'rtl':'ltr';g.textAlign='center';g.textBaseline='alphabetic';
   g.font=`${weight} ${size}px ${font},sans-serif`;
   const fit=Math.min(1,max/g.measureText(str).width);
   if(fit<1)g.font=`${weight} ${Math.floor(fit*size)}px ${font},sans-serif`;
   const m=g.measureText(str);g.fillStyle=color;
   g.fillText(str,x,y+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2,max);
   g.restore();return m.width;
 }
 function metal(g,str,x,y,size,max,font='arabic'){
   g.save();
   const gold=g.createLinearGradient(0,y-size*.39,0,y+size*.39);
   gold.addColorStop(0,'#fffad1');gold.addColorStop(.38,'#ffe594');gold.addColorStop(.8,'#ffc448');gold.addColorStop(1,'#f9a823');
   g.shadowColor='#00151f';g.shadowBlur=11;g.shadowOffsetY=9;
   type(g,str,x,y+5,size,max,'#7c4b0c',font);
   g.shadowColor='transparent';type(g,str,x,y+1,size,max,'#ffefaf',font);
   type(g,str,x,y,size,max,gold,font);g.restore();
 }
 function round(g,x,y,w,h,r,fill){
   g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill();
 }
 async function draw(p,v,draft){
   const [img]=await Promise.all([packshot(p),ready]);
   const c=document.createElement('canvas');c.width=1080;c.height=1920;
   const g=c.getContext('2d',{alpha:false});g.imageSmoothingQuality='high';
   g.drawImage(background,0,0,941,465,0,-49,1080,534);
   g.drawImage(background,0,465,941,442,0,485,1080,567);
   g.drawImage(background,0,907,941,765,0,1052,1080,868);
   const price=amount(p,v);
   if(v==='B'){
     metal(g,'وفّر',782,389,89,171);
     metal(g,String(p.base-price),535,391,124,270,'latin');
     metal(g,'جنيه',292,397,88,185);
   }else{
     metal(g,'خصم',728,390,110,302);
     metal(g,variants[v].rate+'%',380,395,138,360,'latin');
   }
   const x=719,y=1298;
   ambient(g,x-12,y-1,p.r*2.4,33,.65);ambient(g,x,y-3,p.r*1.25,14,.82);
   if(p.code==='76213'){ambient(g,x-59,y-30,229,25,.78);ambient(g,x+192,y-3,75,14,.95)}
   g.save();g.translate(x,y);g.scale(p.scale,p.scale);
   g.translate(-p.cx,-729);g.clip(new Path2D(p.mask));g.drawImage(img,-p.off,-560);g.restore();
   const mid=244;
   type(g,p.brand,mid,645,47,367,'#f8d586','latin');
   type(g,p.lines[0],mid,741,63,405);
   type(g,p.lines[1],mid,826,66,399);
   type(g,p.size,mid,909,46,338,'#bfefeb','arabic',700);
   round(g,105,974,278,3,1,'#dabe7c');
   metal(g,String(price),mid,1090,157,378,'latin');
   type(g,'جنيه',mid,1200,54,278);
   type(g,'بدل',mid+82,1302,43,107,'#ebefef','arabic',700);
   const old=type(g,String(p.base),mid-57,1304,62,159,'#f1f4f5','latin',700);
   g.beginPath();g.moveTo(mid-68-old/2,1316);g.lineTo(mid-45+old/2,1290);
   g.strokeStyle='#ff5363';g.lineWidth=7;g.stroke();
   g.save();g.shadowColor='#001919';g.shadowBlur=10;g.shadowOffsetY=3;
   type(g,p.note,715,1402,42,488,'white','arabic',700);g.restore();
   const band=g.createLinearGradient(120,0,956,0);
   band.addColorStop(0,'#dca447');band.addColorStop(.18,'#ffe9a5');band.addColorStop(.58,'#fff0b9');band.addColorStop(1,'#f6bf5a');
   round(g,123,1562,834,132,66,band);
   type(g,'للحجز ابعت «'+(draft?draft.ref:p.word)+'»',540,1626,62,737,'#032934');
   type(g,draft?'فرع '+draft.branch+'   •   '+draft.day+'   •   مسودة للمراجعة':'فرع شكري   •   مسودة للمراجعة',540,1774,39,824,'#c1e5e2','arabic',700);
   return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('image')),'image/jpeg',.96));
 }
 function story(p,v){
   const k=p.code+v;
   if(!art.has(k))art.set(k,draw(p,v).catch(e=>{art.delete(k);throw e}));
   return art.get(k);
 }

 // Campaign uses the same verified assets and typography as the five original drafts.
 if(document.getElementById('campaign')){
   window.DawaaDrafts={
     items,
     render(p,rate,details){
       if(![30,40].includes(rate)||!details?.ref)throw Error('Invalid campaign draft');
       return draw(p,rate===30?'D':'A',details);
     }
   };
   return;
 }
 const records=new Map();
 let item=items[0],mode='words',serial=0,urls=[],timer;
 const names={words:['النسبة','التوفير'],price:['٢٠٪','٤٠٪']};
 function showMessage(m){clearTimeout(timer);$('message').textContent=m;timer=setTimeout(()=>$('message').textContent='',4200)}
 const keys=()=>mode==='words'?['A','B']:['C','A'];
 const current=()=>records.get(item.code+mode);
 function decimal(value=''){
   const s=value.trim().replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[٫,]/g,'.');
   return s===''?null:/^\d{1,8}(?:\.\d{1,4})?$/.test(s)?Number(s):NaN;
 }
 function rate(){
   const state=current(),cost=decimal(state.cost),output=$('score');
   output.replaceChildren();
   const line=s=>{const el=document.createElement('span');el.textContent=s;output.append(el)};
   if(Number.isNaN(cost))return line('راجع تكلفة العبوة. اكتب رقم موجب أو سيب الخانة فاضية.');
   for(const [i,v] of keys().entries()){
     const views=decimal(state['views'+i]),orders=decimal(state['orders'+i]),units=decimal(state['units'+i]);
     if([views,orders,units].some(n=>n!==null&&!Number.isSafeInteger(n))||views===0)return line('اكتب أعداد صحيحة، والمشاهدات لازم تكون أكبر من صفر.');
     if(units!==null&&orders!==null&&(units<orders||(!orders&&units>0)))return line('راجع عدد الفواتير والعبوات المباعة من العرض.');
     const parts=[];
     if(views&&orders!==null)parts.push(num(100*orders/views)+' فاتورة لكل ١٠٠ مشاهدة');
     if(views&&units!==null&&cost!==null)parts.push('مجمل الربح لكل ١٠٠ مشاهدة '+num((amount(item,v)-cost)*units*100/views)+' جنيه');
     if(parts.length)line(names[mode][i]+' · '+parts.join('، '));
   }
   if(!output.childElementCount)line('هنا هتشوف عدد الفواتير لكل ١٠٠ مشاهدة. ضيف عدد العبوات والتكلفة لمقارنة مجمل الربح.');
   if(mode==='price'&&cost!==null){
     const margin=amount(item,'A')-cost;
     if(margin<=0)line('خصم ٤٠٪ هيوصل للسعر عند التكلفة أو أقل.');
     else line('للحفاظ على مجمل ربح ٢٠٪، محتاج تبيع حوالي '+num((amount(item,'C')-cost)/margin)+' ضعف الكمية عند ٤٠٪.');
   }
 }
 async function render(){
   const cycle=++serial;
   for(const url of urls)URL.revokeObjectURL(url);
   urls=[];
   const p=item;
   $('title').textContent=p.name+' · '+num(p.base)+' جنيه';
   $('warning').textContent=p.hint;
   $('method').textContent=mode==='words'?'السعر واحد. جرّب كل عنوان مع مجموعة مختلفة بنفس التوقيت، أو في يومين متشابهين مع تثبيت ترتيب الاستوري.':'نفس التصميم ونفس الصنف. ثبّت التوقيت والكمية المتاحة وقارن مجمل الربح لكل ١٠٠ مشاهدة. ما تجمعش الخصم مع عرض تاني.';
   document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
   document.querySelectorAll('[data-code]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.code===p.code));
   if(!current())records.set(p.code+mode,{cost:''});
   const state=current();
   $('stats').innerHTML='<b></b>'+names[mode].map(t=>'<b>'+t+'</b>').join('');
   for(const [key,label] of [['views','المشاهدات'],['orders','الفواتير'],['units','العبوات']]){
     const lab=document.createElement('span');lab.textContent=label;$('stats').append(lab);
     names[mode].forEach((tag,i)=>{
       const input=document.createElement('input');
       input.setAttribute('aria-label',label+' '+tag);input.autocomplete='off';input.inputMode='numeric';input.maxLength=8;
       input.value=state[key+i]||'';input.oninput=()=>{state[key+i]=input.value;rate()};$('stats').append(input);
     });
   }
   $('cost').value=state.cost;$('cost').oninput=()=>{state.cost=$('cost').value;rate()};
   rate();
   $('pair').replaceChildren();
   const jobs=keys().map(async(v,i)=>{
     const fig=document.createElement('figure'),cap=document.createElement('figcaption'),button=document.createElement('button'),img=document.createElement('img');
     cap.textContent=names[mode][i]+' · '+num(amount(p,v))+' ج';
     button.setAttribute('aria-label','تكبير '+names[mode][i]);button.disabled=true;
     img.alt=p.name+' · '+variants[v].label;img.width=1080;img.height=1920;
     button.append(img);fig.append(cap,button);$('pair').append(fig);
     try{
       const blob=await story(p,v);
       if(cycle!==serial)return;
       const url=URL.createObjectURL(blob);urls.push(url);img.src=url;
       await img.decode();button.disabled=false;
       button.onclick=()=>{$('big').src=url;$('big').alt=img.alt;$('zoom').showModal()};
     }catch{if(cycle===serial)button.replaceWith('تعذر تحميل الصورة المطابقة. راجع الأصل.')}
   });
   await Promise.all(jobs);
 }
 $('close').onclick=()=>$('zoom').close();
 $('zoom').onclick=e=>{if(e.target===$('zoom'))$('zoom').close()};
 for(const p of items){
   const b=document.createElement('button');b.dataset.code=p.code;b.textContent=p.name;
   b.onclick=()=>{item=p;render()};$('products').append(b);
 }
 $('mode').onclick=e=>{if(e.target.dataset.mode){mode=e.target.dataset.mode;render()}};
 $('zip').onclick=async()=>{
   const zip=storyZip(),btn=$('zip'),original=btn.textContent;
   btn.disabled=true;
   try{
     let n=0;
     for(const p of items){
       for(const v of ['A','B']){
         btn.textContent='تجهيز '+num(++n)+' من ١٠';
         const blob=await story(p,v);
         zip.add(`${p.code}-${v==='A'?'A-percent':'B-saving'}-draft.jpg`,new Uint8Array(await blob.arrayBuffer()));
       }
     }
     const a=document.createElement('a'),url=URL.createObjectURL(zip.blob());
     a.download='Dawaa-Shukri-40-Drafts.zip';a.href=url;document.body.append(a);a.click();a.remove();
     setTimeout(()=>URL.revokeObjectURL(url),45000);showMessage('اتجهزت العشر مسودات للمراجعة.');
   }catch{showMessage('تعذر تجهيز المجموعة. راجع صور الأصناف.')}
   finally{btn.disabled=false;btn.textContent=original}
 };
 render();

})();

