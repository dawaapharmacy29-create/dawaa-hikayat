'use strict';
// Live link with the management app: who the doctor is, what ran out, and which batches were published.
const Link=(()=>{
 const blank={linked:false,doctors:[],stock_out:[],marked_out:[],published:[]};
 let state=blank,online=false,version=0,me={};
 const NOLINK='لتسجيل النشر أو نفاد صنف، افتح لينك الفرع من المدير.';
 const ERR={link:NOLINK,doctor:'الاسم ده مش من دكاترة الفرع دلوقتي. حدّث الصفحة.',plan:'الدفعة دي مش في جدول النهارده. حدّث الصفحة.',owner:'الدكتور اللي سجّل النشر بس هو اللي يقدر يرجع فيه.'};
 const store={get(){try{return JSON.parse(sessionStorage.getItem('dawaa.me')||'{}')}catch{return {}}},set(v){try{sessionStorage.setItem('dawaa.me',JSON.stringify(v))}catch{}}};
 me=store.get();
 // The branch link carries its private key after the #, which browsers never send to the site itself.
 const key=()=>read('link.'+branch);
 // Counts only. No staff ID, content, URL, customer or per-device identifier.
 const counted=new Set(),lastTap=new Map();
 function record(kind,b=branch){
  try{
   if(TRIAL||!online||!state.linked||b!==branch||!['shukri','shami'].includes(b))return;
   const k=key();
   if(!/^[0-9a-f]{24}$/.test(k||''))return;
   if(kind==='open'){
    if(counted.has(b))return;
    counted.add(b);
   }else{
    const tap=b+'|'+kind,now=Date.now();
    if(now-(lastTap.get(tap)||0)<350)return;
    lastTap.set(tap,now);
   }
   void fetch(DAWAA_API.url+'/functions/v1/youssef-telegram/activity',{
    method:'POST',mode:'cors',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',
    cache:'no-store',keepalive:true,headers:{'Content-Type':'application/json'},
    body:JSON.stringify({branch:b,key:k,kind})
   }).catch(()=>{});
  }catch{}
 }
 document.addEventListener('click',ev=>{
  if(!ev.isTrusted||ev.button!==0||!ev.target?.closest)return;
  const item=ev.target.closest('button[data-copy],button[data-batch],a.download[download],a[data-prepared][download]');
  if(!item||item.disabled||item.getAttribute('aria-disabled')==='true')return;
  record(item.hasAttribute('data-copy')?'copy':'download');
 },{capture:true,passive:true});
 function take(){
  const m=/^#k=(shami|shukri)\.([0-9a-f]{24})$/.exec(location.hash);if(!m)return false;
  branch=m[1];save('branch',branch);save('link.'+branch,m[2]);
  try{history.replaceState(null,'','#today-'+branch)}catch{}
  return true
 }
 async function rpc(name,args){
  const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);
  try{
   const r=await fetch(DAWAA_API.url+'/rest/v1/rpc/'+name,{method:'POST',signal:c.signal,cache:'no-store',headers:{'Content-Type':'application/json',apikey:DAWAA_API.key},body:JSON.stringify(args)});
   if(!r.ok)throw Error('http '+r.status);return await r.json()
  }finally{clearTimeout(t)}
 }
 const doctor=()=>me.branch===branch&&state.doctors.find(d=>d.id===me.id)?me:null;
 const marked=code=>state.marked_out.find(m=>m.code===code);
 const gone=code=>state.stock_out.includes(code)||!!marked(code);
 // A gift offer needs both products, so it goes when either one runs out.
 // A near-expiry box has its own key (code@month), so the new boxes of the same product stay on sale.
 const out=p=>p.items?p.items.some(out):gone(p.key||p.code)||(!!p.gift&&gone(p.giftKey||p.gift));
 // The one or two products behind a card.
 const items=p=>p.items?p.items.flatMap(items):!p.gift?[p.key?{...p,code:p.key}:p]:p.gift===p.code?[{code:p.code,name:p.mainName}]:[{code:p.key||p.code,name:p.mainName},{code:p.giftKey||p.gift,name:p.giftName}];
 const sig=()=>JSON.stringify([online,state]);
 // A redraw would stop a playing reel, an open window or a download that is being prepared.
 const busy=()=>!!document.querySelector('dialog[open],[data-batch]:disabled,.fileStatus a')||[...document.querySelectorAll('video')].some(v=>!v.paused);
 function redraw(){
  if(screen==='services'||!plan)return;
  const y=scrollY,open=$('texts')?.open;messages=[];activeProducts=[];screen==='gifts'?showGifts():screen==='near'?Near.show():screen==='brand'?Brand.redraw():showDay();
  if(open&&$('texts'))$('texts').open=true;window.scrollTo(0,y)
 }
 let drawn='';
 function draw(force){if(sig()===drawn||(!force&&busy()))return;drawn=sig();redraw()}
 function syncChanges(){
  if(!drawn||sig()===drawn)return false;
  draw(true);return true
 }
 async function refresh(force){
  if(TRIAL)return;
  const v=++version,b=branch;
  try{const s=await rpc('campaign_site_state_v2',{p_branch:b,p_key:key()});if(v!==version||b!==branch)return;if(!s.ok)throw Error();state=s;online=true;record('open',b)}
  catch{if(v!==version)return;online=false}
  draw(force)
 }
 function changed(){state=blank;online=false;drawn='';refresh(true)}
 // Near-expiry boxes without an offer come from the stock file, and only for a branch opened by its link.
 const stock={};
 function near(){
  const b=branch,k=key();if(TRIAL||!k)return [];
  if(!stock[b]){stock[b]=[];rpc('campaign_near_list_v1',{p_branch:b,p_key:k}).then(r=>{if(!r.ok)return;stock[b]=r.items;if(b===branch&&screen==='near')redraw()}).catch(()=>{delete stock[b]})}
  return stock[b]
 }
 async function start(){
  const route=/^#today-(shami|shukri)$/.exec(location.hash);
  if(route){branch=route[1];save('branch',branch)}else take();
  await refresh(true);drawn=sig();
  setInterval(()=>{if(!document.hidden)refresh()},60000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
 }
 async function act(who,action,extra={}){
  const v=++version,b=branch;let s;
  try{s=await rpc('campaign_site_action_v2',{p_branch:b,p_key:key(),p_staff:who.id,p_action:action,...extra})}
  catch{return 'التسجيل ماكملش. راجع النت وجرّب تاني.'}
  if(!s.ok)return ERR[s.error]||'حصلت مشكلة. جرّب تاني.';
  me={id:who.id,name:who.name,branch:b};store.set(me);
  if(b===branch){if(v===version){state=s;online=true;draw(true)}else await refresh(true)}
  return ''
 }
 // While the app cannot be reached, a published batch is reported on WhatsApp.
 function whatsapp(i){
  const d=day.branches[branch];
  $('teamTitle').textContent='دفعة '+d.batches[i].time;
  body.innerHTML='<form id="doneForm"><p>مفيش اتصال بالتطبيق دلوقتي، فالتسجيل هيبقى رسالة على جروب الفريق.</p><label>اسم الدكتور<input id="doctor" autocomplete="name" maxlength="60" required></label><button class="primary">'+icon('share')+'افتح واتساب</button></form>';
  $('doctor').value=read('doctor');
  $('doneForm').onsubmit=e=>{e.preventDefault();const n=$('doctor').value.trim();if(!n)return $('doctor').focus();save('doctor',n);window.open('https://wa.me/?text='+encodeURIComponent('✅ تم نشر دفعة '+d.batches[i].time+'\n'+pretty(day.date)+'\nالفرع: '+branches[branch]+'\nالدكتور: '+n+'\nالساعة: '+clock(Date.now())),'_blank','noopener');closeMenu()};
  menu.showModal()
 }
 // Every record starts with the doctor pressing their own name, because the branch phone is shared.
 const bare=n=>n.trim().replace(/^د\s*[\/.]?\s+|^د[\/.]\s*/,'');
 const fold=s=>s.replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/\s+/g,' ').trim();
 function say(title,text){$('teamTitle').textContent=title;body.innerHTML='<p>'+text+'</p>';menu.showModal()}
 function pick(title,text,run){
  if(!online)return say(title,'مفيش اتصال بالتطبيق دلوقتي. راجع النت وجرّب تاني.');
  if(!state.linked)return say(title,NOLINK);
  if(!state.doctors.length)return say(title,'مفيش دكاترة متسجلين في الفرع ده في التطبيق. كلّم المدير.');
  const list=state.doctors.map(d=>({...d,bare:bare(d.name)})).sort((a,b)=>a.bare.localeCompare(b.bare,'ar'));
  $('teamTitle').textContent=title;
  body.innerHTML='<p>'+text+'</p><input id="whoFind" type="search" autocomplete="off" placeholder="ابحث عن اسمك" aria-label="ابحث عن اسمك"><div id="whoList" class="names"></div><p id="teamMsg" role="alert"></p>';
  const show=()=>{const q=fold(bare($('whoFind').value));$('whoList').innerHTML=list.filter(d=>fold(d.bare).includes(q)).map(d=>'<button type="button" data-pick="'+esc(d.id)+'">د/ '+esc(d.bare)+'</button>').join('')||'<p>الاسم ده مش في فرع '+branches[branch]+'. لو ناقص، كلّم المدير.</p>'};
  $('whoFind').oninput=show;show();
  $('whoList').onclick=async e=>{
   const b=e.target.closest('[data-pick]');if(!b)return;e.stopPropagation();
   const all=[...body.querySelectorAll('button,input')],old=b.textContent;
   all.forEach(x=>x.disabled=true);b.textContent='بنسجّل…';$('teamMsg').textContent='';
   const err=await run(list.find(d=>d.id===b.dataset.pick));
   if(!b.isConnected)return;
   if(err){all.forEach(x=>x.disabled=false);b.textContent=old;$('teamMsg').textContent=err;return}
   closeMenu();redraw()
  };
  menu.showModal()
 }
 const time=i=>day.branches[branch].batches[i].time;
 const find=code=>(screen==='gifts'?gifts():screen==='near'?Near.list():screen==='brand'?Brand.list():[...day.branches[branch].batches.flatMap(t=>t.products),...(day.branches[branch].more||[])]).flatMap(items).find(p=>p.code===code);
 function click(btn){
  const d=btn.dataset;
  if(d.publish!=null){
   const i=+d.publish;if(!online){whatsapp(i);return true}
   pick('تم نشر دفعة '+time(i),'لو كل صور وريلز الدفعة نزلت على حالات فرع '+branches[branch]+'، دوس على اسمك عشان تتسجل.',async who=>{
    const e=await act(who,'publish',{p_slot:i});if(e)return e;
    const p=state.published.find(p=>p.slot===i);notify(p&&p.by!==who.name?'الدفعة متسجلة قبل كده باسم '+p.by+'.':'اتسجّلت باسم '+who.name+'.')})
  }
  else if(d.unpublish!=null){if(doctor())act(me,'unpublish',{p_slot:+d.unpublish}).then(e=>notify(e||'اتلغى تسجيل الدفعة.'))}
  else if(d.soldout){const p=find(d.soldout);pick('الصنف خلص؟','<b>'+esc(p.name||p.code)+'</b><br>هيتشال من فرع '+branches[branch]+' ومن تحميل الدفعة. لو نزّلت الاستوري بتاعته، امسحها. دوس على اسمك للتأكيد.',async who=>{const e=await act(who,'sold_out',{p_product:p.code});if(!e)notify('الصنف اتشال من الفرع.');return e})}
  else if(d.back){const p=find(d.back);pick('الصنف رجع؟','<b>'+esc(p?.name||d.back)+'</b><br>هيظهر تاني في فرع '+branches[branch]+'. دوس على اسمك للتأكيد.',async who=>{const e=await act(who,'back',{p_product:d.back});if(!e)notify('الصنف رجع.');return e})}
  else return false;
  return true
 }
 function header(n){
  if(TRIAL||!online)return '';
  const count=state.published.length;
  const label=n===1?(count?'تم النشر':'لم يُسجّل النشر'):'اتنشر '+ar(count)+' من '+ar(n)+' دفعات';
  return '<span class="publishState">'+(count===n?icon('check'):'')+label+'</span>'
 }
 function goneNote(t){
  const list=t.products.flatMap(items).filter((p,i,a)=>gone(p.code)&&a.findIndex(q=>q.code===p.code)===i);if(!list.length)return '';
  return '<div class="goneNote">'+list.map(p=>{const m=marked(p.code);return '<div><span>اتشال (خلص أو فاضل أقل من 2): <b>'+esc(p.name||p.code)+'</b></span>'+(m&&(screen==='today'||screen==='near'||screen==='brand')&&!state.stock_out.includes(p.code)?'<button data-back="'+esc(p.code)+'">رجّعه</button>':'')+'</div>'}).join('')+(screen==='today'?'<small>لو نزّلت الاستوري بتاعته، امسحها من الحالة.</small>':'')+'</div>'
 }
 function batchFoot(i,hasStories=true){
  if(TRIAL)return '<p class="offline" role="note">نسخة تجربة: زر "تم النشر" وزر "خلص" بيظهروا على موقع الدكاترة بس.</p>';
  if(!hasStories&&!state.published.some(p=>p.slot===i))return '';
  if(!online)return '<div class="batchFoot"><button class="done" data-publish="'+i+'">'+icon('check')+'تم النشر</button></div>';
  const p=state.published.find(p=>p.slot===i),who=doctor();
  if(!state.linked&&!p)return '<div class="batchFoot"><button type="button" class="done" disabled aria-describedby="publish-link-'+i+'">'+icon('check')+'تم النشر</button><p class="offline" id="publish-link-'+i+'" role="note">'+NOLINK+'</p></div>';
  return '<div class="batchFoot">'+(p?'<span class="published">'+icon('check')+'اتنشرت · '+(p.by?esc(p.by)+' · ':'')+clock(p.at)+'</span>'+(who&&who.name===p.by?'<button class="undo" data-unpublish="'+i+'">تراجع</button>':''):'<button class="done" data-publish="'+i+'">'+icon('check')+'تم النشر</button>')+'</div>'
 }
 function caption(c){return c.lines?c.text.split('\n').filter((l,n)=>!c.lines[n]||![].concat(c.lines[n]).some(gone)).join('\n'):c.text}
 return {near,connected:()=>online,syncChanges,linked:()=>state.linked,take,gone,out,items,refresh,changed,start,click,header,goneNote,batchFoot,caption}
})();
