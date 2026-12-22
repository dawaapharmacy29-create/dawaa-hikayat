'use strict';
// Live link with the management app: who the doctor is, what ran out, and which batches were published.
const Link=(()=>{
 const blank={doctors:[],stock_out:[],marked_out:[],published:[]};
 let state=blank,online=false,version=0,me={};
 const ERR={code:'الكود مش صح. راجعه وجرّب تاني.',locked:'الكود اتكتب غلط كذا مرة. استنى ربع ساعة أو كلّم المدير.',plan:'الدفعة دي مش في جدول النهارده. حدّث الصفحة.',owner:'الدكتور اللي سجّل النشر بس هو اللي يقدر يرجع فيه.'};
 const store={get(){try{return JSON.parse(sessionStorage.getItem('dawaa.me')||'{}')}catch{return {}}},set(v){try{sessionStorage.setItem('dawaa.me',JSON.stringify(v))}catch{}}};
 me=store.get();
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
 const sig=()=>JSON.stringify([online,state]);
 // A redraw would stop a playing reel, an open window or a download that is being prepared.
 const busy=()=>!!document.querySelector('dialog[open],[data-batch]:disabled,.fileStatus a')||[...document.querySelectorAll('video')].some(v=>!v.paused);
 function redraw(){
  if(screen==='services'||!plan)return;
  const y=scrollY,open=$('texts')?.open;messages=[];activeProducts=[];showDay();
  if(open&&$('texts'))$('texts').open=true;window.scrollTo(0,y)
 }
 let drawn='';
 function draw(force){if(sig()===drawn||(!force&&busy()))return;drawn=sig();redraw()}
 async function refresh(force){
  const v=++version,b=branch;
  try{const s=await rpc('campaign_site_state_v1',{p_branch:b});if(v!==version||b!==branch)return;if(!s.ok)throw Error();state=s;online=true}
  catch{if(v!==version)return;online=false}
  draw(force)
 }
 function changed(){state=blank;online=false;drawn='';refresh(true)}
 async function start(){
  await refresh(true);drawn=sig();
  setInterval(()=>{if(!document.hidden)refresh()},60000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
 }
 async function act(action,extra={}){
  const v=++version,b=branch;let s;
  try{s=await rpc('campaign_site_action_v1',{p_branch:b,p_staff:me.id,p_code:me.code,p_action:action,...extra})}
  catch{return 'التسجيل ماكملش. راجع النت وجرّب تاني.'}
  if(!s.ok){if(s.error==='code'||s.error==='locked'){me={};store.set(me)}return ERR[s.error]||'حصلت مشكلة. جرّب تاني.'}
  if(b===branch){if(v===version){state=s;online=true;draw(true)}else refresh(true)}
  return ''
 }
 // Until a branch has codes, or while the app cannot be reached, a published batch is reported on WhatsApp.
 function whatsapp(i){
  const d=day.branches[branch];
  $('teamTitle').textContent='دفعة '+d.batches[i].time;
  body.innerHTML='<form id="doneForm"><p>'+(online?'أكواد الفرع لسه ما اتعملتش':'مفيش اتصال بالتطبيق دلوقتي')+'، فالتسجيل هيبقى رسالة على جروب الفريق.</p><label>اسم الدكتور<input id="doctor" autocomplete="name" maxlength="60" required></label><button class="primary">'+icon('share')+'افتح واتساب</button></form>';
  $('doctor').value=read('doctor');
  $('doneForm').onsubmit=e=>{e.preventDefault();const n=$('doctor').value.trim();if(!n)return $('doctor').focus();save('doctor',n);window.open('https://wa.me/?text='+encodeURIComponent('✅ تم نشر دفعة '+d.batches[i].time+'\n'+pretty(day.date)+'\nالفرع: '+branches[branch]+'\nالدكتور: '+n+'\nالساعة: '+clock(Date.now())),'_blank','noopener');closeMenu()};
  menu.showModal()
 }
 // Ask who is working once per browser tab, then carry on with what was pressed.
 function login(then){
  if(doctor())return then();
  const list=state.doctors;
  $('teamTitle').textContent='مين بينشر في فرع '+branches[branch]+'؟';
  if(!online||!list.length){body.innerHTML='<p>'+(online?'لسه مفيش أكواد لدكاترة الفرع ده. كلّم المدير يعملهالك من التطبيق.':'مفيش اتصال بالتطبيق دلوقتي. راجع النت وجرّب تاني.')+'</p>';return menu.showModal()}
  body.innerHTML='<form id="loginForm"><label>الدكتور<select id="who" required><option value="">اختار اسمك</option>'+list.map(d=>'<option value="'+esc(d.id)+'">'+esc(d.name)+'</option>').join('')+'</select></label><label>الكود بتاعك<input id="pin" class="code" type="password" inputmode="numeric" autocomplete="off" maxlength="6" required></label><p id="teamMsg" role="alert"></p><button class="primary">'+icon('check')+'دخول</button></form>';
  $('loginForm').onsubmit=async e=>{
   e.preventDefault();const btn=e.target.querySelector('.primary');
   const code=$('pin').value.trim().replace(/[٠-٩]/g,v=>'٠١٢٣٤٥٦٧٨٩'.indexOf(v));
   if(!/^\d{6}$/.test(code)){$('teamMsg').textContent='الكود 6 أرقام.';return $('pin').focus()}
   const d=list.find(d=>d.id===$('who').value);me={id:d.id,name:d.name,branch,code};
   btn.disabled=true;const err=await act('login');btn.disabled=false;
   if(!$('teamMsg'))return;
   if(err){$('teamMsg').textContent=err;$('pin').value='';return $('pin').focus()}
   store.set(me);closeMenu();redraw();then()
  };
  menu.showModal()
 }
 function confirmBox(title,text,label,run){
  $('teamTitle').textContent=title;
  body.innerHTML='<form id="okForm"><p>'+text+'</p><p id="teamMsg" role="alert"></p><button class="primary">'+icon('check')+label+'</button></form>';
  $('okForm').onsubmit=async e=>{e.preventDefault();const btn=e.target.querySelector('.primary');btn.disabled=true;const err=await run();btn.disabled=false;if(err){if($('teamMsg'))$('teamMsg').textContent=err;return}closeMenu();redraw()};
  menu.showModal()
 }
 const time=i=>day.branches[branch].batches[i].time;
 const find=code=>day.branches[branch].batches.flatMap(t=>t.products).find(p=>p.code===code);
 function click(btn){
  const d=btn.dataset;
  if(d.publish!=null){const i=+d.publish;if(!online||!state.doctors.length)whatsapp(i);else login(()=>{if(state.published.some(p=>p.slot===i))return notify('الدفعة دي متسجلة قبل كده.');confirmBox('دفعة '+time(i),'نزّلت كل صور وريلز الدفعة دي على حالات فرع '+branches[branch]+'؟','أيوه، اتنشرت',async()=>{const e=await act('publish',{p_slot:i});if(!e)notify('اتسجّل. شكرًا يا '+me.name);return e})})}
  else if(d.unpublish!=null)login(async()=>{const e=await act('unpublish',{p_slot:+d.unpublish});notify(e||'اتلغى تسجيل الدفعة.')});
  else if(d.soldout){const p=find(d.soldout);login(()=>confirmBox('الصنف خلص؟',esc(p.name||p.code)+'<br>هيتشال من فرع '+branches[branch]+' ومن تحميل الدفعة. لو نزّلت الاستوري بتاعته، امسحها.','أيوه، خلص',async()=>{const e=await act('sold_out',{p_product:p.code});if(!e)notify('الصنف اتشال من الفرع.');return e}))}
  else if(d.back)login(async()=>{const e=await act('back',{p_product:d.back});notify(e||'الصنف رجع.')});
  else if(d.who!=null){me={};store.set(me);redraw();login(()=>{})}
  else return false;
  return true
 }
 function header(n){
  const who=doctor(),k=state.published.length;
  return '<div class="status"><span class="progress">اتنشر '+ar(k)+' من '+ar(n)+' دفعات</span><div class="who"><button data-who>'+(who?esc(who.name)+' · تغيير':'سجّل دخولك بالكود')+'</button></div></div>'
 }
 function goneNote(t){
  const list=t.products.filter(p=>gone(p.code));if(!list.length)return '';
  return '<div class="goneNote">'+list.map(p=>{const m=marked(p.code);return '<div><span>خلص: <b>'+esc(p.name||p.code)+'</b></span>'+(m&&screen==='today'&&!state.stock_out.includes(p.code)?'<button data-back="'+esc(p.code)+'">رجّعه</button>':'')+'</div>'}).join('')+'</div>'
 }
 function batchFoot(i){
  if(!online)return '<p class="offline" role="note">مفيش اتصال بالتطبيق، فالأصناف اللي خلصت ممكن تكون لسه ظاهرة. راجع المتاح قبل النشر.</p><div class="batchFoot"><button class="done" data-publish="'+i+'">'+icon('check')+'تم نشر الدفعة</button></div>';
  const p=state.published.find(p=>p.slot===i),who=doctor();
  return '<div class="batchFoot">'+(p?'<span class="published">'+icon('check')+'اتنشرت · '+esc(p.by)+' · '+clock(p.at)+'</span>'+(who&&who.name===p.by?'<button class="undo" data-unpublish="'+i+'">تراجع</button>':''):'<button class="done" data-publish="'+i+'">'+icon('check')+'تم نشر الدفعة</button>')+'</div>'
 }
 function caption(c){return c.lines?c.text.split('\n').filter((l,n)=>!c.lines[n]||!gone(c.lines[n])).join('\n'):c.text}
 return {gone,refresh,changed,start,click,header,goneNote,batchFoot,caption}
})();
