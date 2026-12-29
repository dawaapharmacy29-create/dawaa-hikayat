(()=>{

 'use strict';
 const {names,today,dateText,num,money,price,title,parts,codes,match,sellable,available,priceReview,batches,assets,line,reply}=window.Offers;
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
 const urls=path=>mediaFile(path)?[path,origin+path,'https://dawaapharmacy29-create.github.io/dawaa-hikayat/'+path]:[];
 const fallback=el=>{
   const next=Number(el.dataset.at||0)+1;
   const src=urls(el.dataset.file)[next];
   if(src){el.dataset.at=String(next);el.src=src}
   else{const m=document.createElement('span');m.className='broken';m.textContent='تعذّر عرض الملف';el.replaceWith(m)}
 };
 document.addEventListener('error',e=>{if(e.target.dataset?.file)fallback(e.target)},true);
 const pic=(p,large=false)=>`<img ${large?'class="media"':'loading="lazy"'} alt="${h(title(p))}" data-file="${h(p.design)}" src="${h(urls(p.design)[0])}">`;
 const video=p=>`<video class="media" controls playsinline preload="metadata" poster="${h(p.design)}" data-file="${h(p.reel.file)}" src="${h(urls(p.reel.file)[0])}"></video>`;
 const flagged=p=>priceReview(p)||parts(p).some(priceReview);
 const hint=p=>flagged(p)?'راجع سعر ميلاتايم 74706. الجدول فيه ٣٠٠ ج.م والقرار السابق ٣٧٥ ج.م. نسخ العرض وتنزيله متوقفين.':p.review||p.reel?.review||'';
 const refs=p=>`<bdi class="ref">${h(p.ref)}</bdi>`;
 const info=p=>p.gift?p.giftName+' هدية':p.why||p.cap||(p.items?'راجع صلاحية كل صنف':p.pack?'باكدج '+p.pack:'');
 function tag(p){
   if(p.gift)return `<span class="tag gift">${icon('gift')}هدية</span>`;
   if(p.pack)return `<span class="tag neutral"><bdi>${h(p.pack)}</bdi></span>`;
   if(p.was>p.now&&p.now>0)return `<span class="tag">خصم ${num(Math.round(100*(1-p.now/p.was)))}٪</span>`;
   return `<span class="tag neutral">${h(({review:'رأي عميل',new:'وصل حديثًا',service:'خدمة',tip:'نصيحة',near:'تاريخ قريب',cover:'غلاف'})[p.kind]||'حالة')}</span>`;
 }
 const amount=p=>price(p)>0?`<div class="price">${money(price(p))}${p.was>price(p)?`<del>${money(p.was)}</del>`:''}</div>`:'';
 const row=(p,i)=>`<article class="card">
  <button class="cover" data-do="preview" data-key="${p.ref}" aria-label="معاينة ${h(title(p))}">${pic(p)}${p.reel?.file?`<span class="play">${icon('play')}</span>`:''}</button>
  <div class="desc">
   <div class="meta"><span class="serial">${num(i+1).padStart(2,'٠')}</span>${tag(p)}${p.replaced?'<span class="tag">بديل</span>':''}<span class="tail">كود الرد ${refs(p)}</span></div>
   <h3>${h(title(p))}</h3>
   ${info(p)?`<p>${h(info(p))}</p>`:''}
   ${amount(p)}
   <small>${p.reel?.file?(p.reel.duo?'ريل مدمج':'ريل ثم صورة'):'صورة'}${/^\d+$/.test(p.code)?` · صنف <bdi>${p.code}</bdi>`:''}${p.until?' · آخر يوم '+dateText(p.until):''}</small>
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
     const src=more?data.more||[]:extras;
     rows=src.map((p,i)=>({...p,ref:(branch==='shami'?'M':'K')+date.slice(8)+(more?'E':'L')+String(i+1).padStart(2,'0')}))
       .filter(p=>(more||p.branches.includes(branch)&&(filter===p.group||filter==='gift'&&p.gift))&&available(p,asOf(),out));
   }
   visible=rows.filter(p=>match(p,query));
 }
 const labels=[['day','الحالات','day'],['library','المكتبة','library']];
 const stat=(ic,s)=>`<span>${icon(ic)}${h(s)}</span>`;
 function render(){
   populate();
   $('branch').innerHTML=toggles('branch',Object.entries(names),branch);
   $('nav').innerHTML=toggles('view',labels,view);
   $('datebar').innerHTML=`<label class="date">${icon('day')}${dateText(date,true)}${icon('down')}<select aria-label="تاريخ الجدول" id="dates">${plan.days.map(d=>`<option value="${d.date}" ${date===d.date?'selected':''}>${dateText(d.date,true)}</option>`).join('')}</select></label>`+(date!==today()&&plan.days.some(d=>d.date===today())?btn('today','النهارده'):'');
   $('name').textContent=view==='day'?current().branches[branch].title:view==='library'?'مكتبة العروض':'نتائج الحالات';
   $('summary').innerHTML=stat('bag','فرع '+names[branch])+(view==='day'?stat('library',num(rows.length)+' حالات')+stat('clock',sets.length===1?sets[0].time:num(sets.length)+' دفعات'):stat('text',view==='library'?'حسب الفرع والتاريخ':'تسجيل يدوي على الجهاز'));
   $('actions').innerHTML=actions();
   $('toolbar').innerHTML=`<div class="tools"><div class="pair"><h2>${view==='day'?'حالات اليوم':view==='library'?'المكتبة':'متابعة الحجوزات'}</h2><span class="count" id="total"></span></div>
    <div class="toolsLeft">${view==='day'?`<div class="tabs">${toggles('order',[['smart','المقترح'],['original','الأصلي']],order)}</div>`:''}
    <label class="search">${icon('find')}<input type="search" value="${h(query)}" id="query" aria-label="بحث بالاسم أو الكود" placeholder="ابحث بالاسم أو الكود"></label></div></div>`;
   feed();
 }
 function feed(){
   $('total').textContent=num(visible.length);
   const empty=`<div class="empty">${query?'مفيش نتائج في الاختيار ده.':'مفيش حالات متاحة للاختيار ده.'}${query?btn('reset','مسح البحث','','outline'):''}</div>`;
   let body='';
   if(view==='library')body=`<div class="options">${toggles('filter',Object.entries(collection),filter)}</div><br>`;
   if(view==='day'){
     if(out.size)body+=`<div class="note between"><span>محاكاة نفاد · ${num(out.size)} صنف</span>${btn('restore','استرجاع الكل','','outline')}</div>`;
     body+=sets.map((t,i)=>{
       const subset=visible.filter(p=>p.batch===i);
       if(!subset.length)return '';
       return (sets.length>1?`<div class="bar"><h3>${h(t.time)}</h3>${btn('batch','تحميل الدفعة','download','outline',i)}</div>`:'')+`<div class="grid">${subset.map(p=>row(p,rows.indexOf(p))).join('')}</div>`;
     }).join('');
   }else body+=`<div class="grid">${visible.map(p=>row(p,rows.indexOf(p))).join('')}</div>`;
   $('feed').innerHTML=body+(!visible.length?empty:'');
 }


 let busy=false;
 const allowed=p=>!flagged(p)&&available(p,asOf(),out);
 const disabled=p=>allowed(p)?'':'disabled title="العرض محتاج مراجعة"';
 function cardButtons(p){
   return btn('reply','نسخ الرد','copy','secondary',p.ref,disabled(p))+
    btn('get','تحميل','download','dl outline',p.ref,'aria-label="تحميل الحالة" '+disabled(p))+
    btn('preview','','more','more iconbtn outline',p.ref,'aria-label="التفاصيل والبدائل" title="التفاصيل والبدائل"');
 }
 function actions(){
   if(view==='stats')return btn('export','حفظ نسخة','download','primary')+btn('import','استرجاع','import');
   if(view==='library')return '';
   return btn('dayPack','تحميل اليوم','download','primary')+btn('compose','رسالة العروض','text');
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
   const list=assets(imageOnly?ps.map(p=>({...p,reel:null})):ps);
   if(!list.length)return alertUser('مفيش ملفات متاحة.');
   const filename='Dawaa-'+scope()+'-'+ps[0].ref;
   const old=button.innerHTML;
   const zip=pack||list.length>1?storyZip():null;
   const replyList=ps.map(p=>p.ref+' · '+title(p)+'\n'+reply(p,branch)).join('\n\n');
   busy=true;button.disabled=true;
   try{
     let i=0;
     for(const file of list){
       button.textContent='تحميل '+num(++i)+' / '+num(list.length);
       const bytes=await getBytes(file.path);
       if(zip)zip.add(file.name,bytes);
       else asFile(new Blob([bytes],{type:/\.mp4$/i.test(file.path)?'video/mp4':/\.png$/i.test(file.path)?'image/png':'image/webp'}),file.name);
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
 function choose(batch,forMessage){
   const ps=batch===''?rows:sets[+batch].rows;
   const packed=ps.filter(p=>!forMessage||sellable(p));
   const warnings=packed.filter(p=>!allowed(p));
   if(!packed.length)return alertUser('مفيش عروض متاحة دلوقتي.');
   modal(forMessage?'جهّز رسالة العروض':'تحميل الحالات بالترتيب',`
     <p>فرع ${names[branch]} · ${dateText(date)} · ${order==='smart'?'الترتيب المقترح':'الترتيب الأصلي'}</p>
     ${warnings.length?`<div class="warn">مستبعد للمراجعة · ${h(warnings.map(p=>title(p)+' '+p.code).join('، '))}</div>`:''}
     ${packed.map(p=>`<label class="check"><input type="checkbox" value="${p.ref}" ${allowed(p)?'checked':'disabled'}><span>${refs(p)} · ${h(title(p))}${price(p)>0?' · '+money(price(p)):''}</span></label>`).join('')}
     ${forMessage?`<textarea aria-label="الرسالة" id="draft" rows="7"></textarea>${btn('copyDraft','نسخ الرسالة','copy','primary')}`:
     `<p class="sub">هتنزل الصور والريلز في ملف ZIP بالترتيب، ومعاها ملف بالردود وأكواد الحجز. راجع الصوت والصورة والرصيد قبل النشر.</p>${btn('zip','تحميل المحدد','download','primary')}`}`);
   if(forMessage)updateMessage();
 }
 dialog.addEventListener('change',e=>{if(e.target.type==='checkbox'&&$('draft'))updateMessage()});


 function preview(p,still=false){
   const movie=!!p.reel?.file;
   modal(title(p),`
    <div class="between"><span>فرع ${names[branch]} · ${dateText(date)}</span>${refs(p)}</div>
    ${hint(p)?`<div class="warn">${h(hint(p))}</div>`:''}
    ${movie&&!still?video(p):pic(p,true)}
    ${movie?btn(still?'preview':'still',still?'شوف الريل':'شوف الصورة',still?'play':'library','outline',p.ref):''}
    <div class="stack">${parts(p).map(q=>`<div>${h(line(q))}<br><small>${h([q.code,q.gift?'الهدية '+q.gift:'',q.alone?'لوحده '+money(q.alone):''].filter(Boolean).join(' · '))}</small></div>`).join('')}</div>
    ${p.reel?.review&&hint(p)!==p.reel.review?`<p class="warn">${h(p.reel.review)}</p>`:''}
    ${p.replaced?`<span class="note">بديل عن ${h(p.replaced)}</span>`:''}
    ${allowed(p)?`<label>الرد المقترح<textarea rows="4" id="draft" aria-label="الرد المقترح">${h(reply(p,branch))}</textarea></label><div class="group">${btn('copyDraft','نسخ الرد','copy','primary')}${btn('get','تحميل الحالة','download','outline',p.ref)}${movie?btn('imageOnly','تحميل الصورة','download','outline',p.ref):''}</div>`:''}
    ${view==='day'&&!p.info?`<div class="stack"><small>محاكاة على جهازك للفرع واليوم المحددين</small>${[...new Set(codes(p))].map(c=>btn('out','جرّب نفاد '+(p.gift===c?'الهدية ':'الصنف ')+c,'box','outline',c)).join('')}</div>`:''}`);
 }
 document.addEventListener('input',e=>{if(e.target.id==='query'){query=e.target.value;visible=rows.filter(p=>match(p,query));feed()}});
 document.addEventListener('change',e=>{if(e.target.id==='dates'){date=e.target.value;query='';render()}});
 document.addEventListener('click',async e=>{
   const hit=e.target.closest('[data-do]');if(!hit||hit.disabled||!plan)return;
   const {do:act,key:arg}=hit.dataset,p=rows.find(x=>x.ref===arg);
   if(act==='close')return dialog.close();
   if(act==='preview'||act==='still')return preview(p,act==='still');
   if(act==='reply'&&p&&allowed(p))return copy(reply(p,branch));
   if(act==='get'||act==='imageOnly')return download([p],hit,false,act==='imageOnly');
   if(act==='copyDraft')return copy($('draft').value);
   if(act==='compose')return choose('',true);
   if(act==='dayPack'||act==='batch')return choose(arg,false);
   if(act==='zip')return download(selected(),hit,true);
   if(act==='out'||act==='restore'){
     if(act==='out')out.add(arg);else out.clear();
     memory[key()]=[...out];dialog.close();render();alertUser(out.size?'اتغيرت المحاكاة بس':'رجعنا لخطة الفرع');return;
   }
   if(act==='branch')branch=arg;
   else if(act==='view')view=arg;
   else if(act==='order')order=arg;
   else if(act==='filter')filter=arg;
   else if(act==='today')date=today();
   else if(act!=='reset')return;
   if(act!=='order')query='';
   render();
 });
 async function init(){
   $('lines').innerHTML=Array.from({length:27},(_,i)=>`<path d="M -50 ${-158+i*9} C 115 ${-62+i*4} 140 ${315+i*2} 336 ${159+i*5} S 515 ${-110+i*7} 670 ${55+i*8}" fill="none" stroke="#6cebd4" stroke-width="1.2" opacity="${0.1+i*.006}"/>`).join('');
   const load=async path=>{const r=await fetch(path);if(!r.ok)throw Error();return r.json()};
   try{
     [plan,extras]=await Promise.all([load('brand-days.json'),load('near.json')]);
     const days=plan.days.map(d=>d.date);
     date=days.includes(today())?today():days.includes('2026-12-29')?'2026-12-29':days[0];
     render();
   }catch(err){console.error(err);$('feed').innerHTML='<div class="empty">تعذّر فتح جدول الحالات. راجع اتصالك وأعد تحميل الصفحة.</div>'}
 }
 init();

})();
