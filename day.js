'use strict';
let bytes={},plan,day=null,screen='today',tab='reels',messages=[],activeProducts=[],pending=0,toastTimer;
const view=$('viewer'), main=$('main'), modes={reels:'ريلز',posts:'بوستات',stories:'ستوري',replies:'ردود واتساب'};
const controls={today:'النهارده',next:'الأيام الجاية',gifts:'كل الهدايا',near:'التاريخ القريب',services:'الخدمات والردود'};
const featured=[59,63,64,70,1,54,62,52,67,68,69,71,72,73,74,75,76,53,55,56,57,58,60,61,65,66];
const posts=[...featured.map(id=>catalog.posts.find(p=>p.id===id)),...catalog.posts.filter(p=>!featured.includes(p.id))];
const count=(n,word,plural)=>ar(n)+' '+(n>=3&&n<=10?plural:word);
function notify(msg){
 $('toast').textContent=msg;$('toast').hidden=false;
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,3200)
}
function closeView(){
 for(const video of view.querySelectorAll('video'))video.pause();
 if(view.open)view.close();$('viewerBody').replaceChildren()
}
function openView(title,html){
 $('modalTitle').textContent=title;$('viewerBody').innerHTML=html;
 if(!view.open)view.showModal();view.scrollTop=0
}
view.oncancel=e=>{e.preventDefault();closeView()};
view.onclick=e=>{if(e.target===view||e.target.closest('[data-close]'))closeView()};
async function copyText(txt,button){
 let ok=false;
 try{await navigator.clipboard.writeText(txt);ok=true}catch{
  const el=document.createElement('textarea');el.value=txt;el.style.cssText='position:fixed;opacity:0;top:0;right:0';
  (view.open?view:document.body).append(el);el.select();try{ok=document.execCommand('copy')}catch{}el.remove();
 }
 if(ok){const old=button.innerHTML;button.innerHTML=icon('check')+'اتنسخ';button.disabled=true;setTimeout(()=>{button.innerHTML=old;button.disabled=false},1600)}
 else{openView('انسخ النص من هنا','<textarea readonly id="copyme"></textarea>');$('copyme').value=txt;$('copyme').select()}
}
const copyButton=(t,label='نسخ')=>'<button class="light" data-copy="'+(messages.push(t)-1)+'">'+icon('copy')+label+'</button>';
const fileURL=src=>src;
const link=(src,name,label)=>'<a class="download" data-prepared="1" href="'+esc(fileURL(src,name))+'" download="'+esc(name)+'">'+icon('save')+label+'</a>';
const warning=(msg,kind)=>msg?'<div class="review" role="note"><b>'+kind+'</b> '+esc(msg)+'</div>':'';
// What a story is about: an offer, a medicine that arrived, a near-expiry product, a customer review or a service.
const types={offer:['عرض','عرض واحد','عرضين','عروض'],new:['وصل دلوقتي','دوا وصل','دوايين وصلوا','أدوية وصلت'],near:['تاريخ قريب','صنف تاريخه قريب','صنفين تاريخهم قريب','أصناف تاريخها قريب'],review:['رأي عميل','رأي عميل','رأيين عملاء','آراء عملاء'],service:['خدمة','خدمة','خدمتين','خدمات'],tip:['نصيحة','صورة نصيحة','صورتين نصيحة','صور نصايح'],mom:['في ضهرك يا ماما','عرض ماما','عرضين ماما','عروض ماما'],cover:['غلاف الحملة','غلاف','غلافين','أغلفة']};
const typeOf=p=>types[p.kind]?p.kind:'offer';
const mix=ps=>Object.entries(types).map(([k,t])=>[k,ps.filter(p=>typeOf(p)===k).length,t]).filter(x=>x[1]).map(([k,n,t])=>[k,n===1?t[1]:n===2?t[2]:ar(n)+' '+t[3]]);
const ending=p=>p.info&&p.kind!=='near'?'.webp':p.kind==='new'?'-new.webp':p.kind==='near'?'-near.webp':p.gift?'-gift.webp':'-offer.webp';
const slotName=i=>['13','17','20'][i]||String(i+1);
function rowsOf(batch,first=1){
 let n=first;const reels=new Set;return live(batch).flatMap(p=>{
  const entries=[];
  const add=(file,end)=>entries.push({file,name:String(n++).padStart(2,'0')+'-'+p.code+end,code:p.code});
  if(p.reel?.file&&!reels.has(p.reel.file)){reels.add(p.reel.file);add(p.reel.file,'-reel.mp4')}
  // A joined bundle video already holds the offer, so it is the whole story.
  if(!p.reel?.duo)add(p.design,ending(p));return entries;
 })
}
// Prices of an offer: on its own (20% off or a pack price) and with its gift when the branch has one.
const dayName=date=>new Intl.DateTimeFormat('ar-EG',{timeZone:tz,weekday:'long',day:'numeric',month:'long'}).format(new Date(date+'T12:00:00Z'));
const gifts=()=>plan.gifts?.[branch]||[];
const expiry=e=>e?'<bdi>'+(+e.slice(5))+'/'+e.slice(0,4)+'</bdi>':'';
const shortDay=date=>new Intl.DateTimeFormat('ar-EG',{timeZone:tz,day:'numeric',month:'long'}).format(new Date(date+'T12:00:00Z'));
const lastDay=p=>p.until?'<span>آخر يوم للبيع: <strong>'+esc(shortDay(p.until))+'</strong></span>':'';
function deal(p){
 const was=n=>n?' <s>'+n+'</s>':'',box=s=>'<div class="deal">'+s+'</div>';
 if(p.items)return box(p.items.map(x=>'<span class="oneOf"><b>'+x.now+' جنيه'+was(x.was)+'</b><small>'+esc(x.name)+(x.en?' <bdi>'+esc(x.en)+'</bdi>':'')+'</small></span>').join('')+'<span>الصلاحية: <strong>'+expiry(p.items[0].exp)+'</strong></span>'+lastDay(p));
 if(p.kind==='near'||p.kind==='mom'){
  const e=p.gift?p.exp&&'<span>صلاحية الصنف <strong>'+expiry(p.exp)+'</strong> · الهدية <strong>'+expiry(p.giftExp)+'</strong></span>':'<span>الصلاحية: <strong>'+expiry(p.exp)+'</strong></span>';
  return p.info?'':box('<b>'+(p.gift?'الاتنين بـ'+p.price:p.now)+' جنيه'+was(p.was)+'</b>'+(e||'')+lastDay(p))
 }
 if(p.gift)return box('<b>الاتنين بـ'+p.price+' جنيه'+was(p.was)+'</b>'+(p.alone?'<span>لوحده: <strong>'+p.alone+'</strong> جنيه ('+(p.pack?'عرض <bdi>'+esc(p.pack)+'</bdi>':'خصم 20%')+')</span>':'')+'<small>الهدية من غير خصم تاني</small>');
 if(!p.now)return '';
 let html=p.pack?'<b>'+p.now+' جنيه</b><span>عرض <bdi>'+esc(p.pack)+'</bdi></span>':'<b>لوحده بـ'+p.now+' جنيه'+was(p.was)+'</b><span>بعد خصم 20%</span>';
 const seen=new Set;
 for(const q of gifts()){if(/\/n[xy]-/.test(p.design)||q.code!==p.code||seen.has(q.gift)||Link.out(q))continue;seen.add(q.gift);html+='<span class="withGift">مع هدية '+esc(q.giftName)+': <strong>'+q.price+'</strong> جنيه</span>'}
 return box(html)
}
function product(p,i){
 const a=activeProducts.push(p)-1,r=p.reel,t='عرض الصنف '+p.code;
 const img='<button class="picture" aria-label="تكبير '+esc(t)+'" data-image="'+a+'"><img src="'+esc(fileURL(p.design))+'" alt="'+esc(t)+'" width="1080" height="1920" loading="'+(a<4?'eager':'lazy')+'" decoding="async"></button>';
 const dl=link(p.design,p.code+ending(p),'تحميل الصورة');
 const video=r?.file?'<div class="reel">'+(r.duo&&!r.by?'':'<div class="by"><span>'+(r.duo?'أصحاب الريلز':'صاحب الريل')+'</span><bdi>'+esc(r.by||'الاسم مش مذكور')+'</bdi></div>')+warning(r.review,'ملاحظة الريل')+'<div class="videoSlot"><button type="button" class="play'+(r.cover?' cover':'')+'" data-play="'+a+'" aria-label="تشغيل ريل '+p.code+'">'+(r.cover?'<img src="'+esc(fileURL(r.cover))+'" alt="غلاف الفيديو" width="720" height="1280" loading="'+(a<4?'eager':'lazy')+'" decoding="async"><span>'+icon('play')+'</span>':icon('play')+'تشغيل الريل')+'</button></div>'+link(r.file,p.code+'-reel.mp4',r.duo?'تحميل فيديو الاستوري':'تحميل الريل')+'</div>':'';
 return '<article class="product'+(p.gift?' gift':'')+(p.info?' info':'')+'" data-code="'+esc(p.code+(p.gift?'+'+p.gift:''))+'">'+(screen==='gifts'?'':'<span class="tag '+typeOf(p)+'">'+types[typeOf(p)][0]+'</span>')+'<h3>'+(p.gift?(screen==='gifts'||screen==='near'||screen==='brand'?'هدية':'هدية اليوم')+' <bdi>'+esc(p.code)+' + '+esc(p.gift):p.info||p.items?'<bdi style="font:inherit">'+esc(p.name):'كود الصنف <bdi>'+esc(p.code))+'</bdi></h3>'+(p.name&&(p.kind==='near'||p.kind==='mom')&&!p.items&&!p.info?'<p class="what">'+esc(p.name)+(p.en?'<bdi>'+esc(p.en)+'</bdi>':'')+'</p>':'')+deal(p)+(p.why?'<div class="why"><b>قول للعميل</b><p>'+esc(p.why)+'</p>'+(p.how?'<ul><li><span>'+esc(p.how[0])+'</span>'+esc(p.mainName)+'</li><li><span>'+esc(p.how[1])+'</span>'+esc(p.giftName)+'</li></ul>':'')+'</div>':'')+warning(p.review,p.info?'ملاحظة':'ملاحظة الصنف')+(r?.duo?video+'<details class="still"><summary>صورة العرض للبوست</summary>'+img+dl+'</details>':img+dl+video)+(p.cap?'<div class="cap"><b>كابشن الستوري</b><p>'+esc(p.cap)+'</p>'+copyButton(p.cap,'نسخ الكابشن')+'</div>':'')+(!TRIAL&&!p.info&&(screen==='today'||screen==='gifts'||screen==='near'||screen==='brand')?Link.items(p).map(x=>'<button class="soldout" data-soldout="'+esc(x.code)+'">'+icon('x')+esc(p.gift||p.items?x.name:'الصنف')+' خلص</button>').join(''):'')+'</article>'
}
// The same card everywhere a doctor looks for an offer: design, name, price before and after, then the actions.
const sale=p=>{const now=p.gift?p.price:p.now,was=p.was>now?p.was:0;return {now,was,off:was&&!p.gift?Math.round((1-now/was)*100):0}};
function tidy(p,copy,label='النص'){
 const a=activeProducts.push(p)-1,{now,was,off}=sale(p),near=p.kind==='near',bare=n=>String(n||'').replace(/ - [A-Z& -]+$/,'');
 const badge=p.gift?'هدية':off?'خصم '+off+'%':p.pack?'عرض <bdi>'+esc(p.pack)+'</bdi>':'';
 const price='<div class="prices">'+(was?'<span><small>قبل</small><s>'+was+'</s></span>':'')+'<span class="after"><small>'+(was?(p.gift?'الاتنين بـ':'بعد'):p.pack?'سعر العرض':'السعر')+'</small><b>'+now+' <i>جنيه</i></b></span></div>';
 const facts=[was?'وفّر '+(was-now)+' جنيه':p.pack?'':'السعر العادي، من غير خصم',p.gift&&p.alone?'الصنف لوحده بـ'+p.alone+' جنيه':'',near?(p.gift?'صلاحية الصنف '+expiry(p.exp)+' · الهدية '+expiry(p.giftExp):'الصلاحية '+expiry(p.exp)):'',p.until?'آخر يوم للبيع '+esc(shortDay(p.until)):''].filter(Boolean);
 return '<article class="tidy" data-code="'+esc(p.code+(p.gift?'+'+p.gift:''))+'"><button type="button" class="shot" data-image="'+a+'" aria-label="تكبير تصميم '+esc(bare(p.name))+'"><img src="'+esc(fileURL(p.design))+'" alt="" width="1080" height="1920" loading="'+(a<4?'eager':'lazy')+'" decoding="async"></button><div class="info">'+(badge?'<span class="off'+(p.gift?' gifted':'')+'">'+badge+'</span>':'')
  +'<h3>'+(p.gift?esc(p.mainName)+'<em>'+icon('gift')+esc(p.giftName)+'</em>':esc(bare(p.name)))+'</h3><p class="code">كود <bdi>'+esc(p.code+(p.gift?' + '+p.gift:''))+'</bdi></p>'+price+'<ul class="facts">'+facts.map(f=>'<li>'+f+'</li>').join('')+'</ul></div>'
  +(p.review&&near?'<p class="hint">'+esc(p.review)+'</p>':'')+(p.why?'<p class="hint say"><b>قول للعميل:</b> '+esc(p.why)+'</p>':'')
  +'<div class="acts">'+link(p.design,p.code+ending(p),'الصورة')+(p.reel?.file?'<button type="button" class="light" data-clip="'+a+'">'+icon('play')+'الفيديو</button>':'')+(copy?copyButton(copy,label):'')+'</div>'+(!TRIAL&&(screen==='gifts'||screen==='near'||screen==='brand'||screen==='today')?'<div class="acts gone">'+Link.items(p).map(x=>'<button type="button" class="soldout" data-soldout="'+esc(x.code)+'">'+icon('x')+(p.gift?esc(x.name):'الصنف')+' خلص</button>').join('')+'</div>':'')+'</article>'
}
const late=p=>!!p.until&&iso>p.until;
// A batch may carry reserve offers. One of them shows up only when an offer of the batch has gone.
const live=t=>{const ok=p=>!Link.out(p)&&!late(p),main=t.products.filter(p=>!p.spare),on=main.filter(ok);const back=t.products.filter(p=>p.instead&&ok(p)&&main.some(q=>q.code+'+'+q.gift===p.instead&&!ok(q)));const used=new Set(on.concat(back).flatMap(p=>[p.code,p.gift]));return on.concat(back,t.products.filter(p=>p.spare&&!p.instead&&ok(p)&&!used.has(p.code)&&!used.has(p.gift||'-')).slice(0,main.length-on.length-back.length))};
const counters=ps=>ps.some(p=>p.kind)?count(ps.length,'استوري','استوريز'):(ps.some(p=>p.gift)?count(ps.length,'عرض','عروض'):count(ps.length,'صنف','أصناف'))+' · '+count(ps.filter(p=>p.reel?.file).length,'ريل','ريلز');
const chips=ps=>ps.some(p=>p.kind)?'<ul class="mix">'+mix(ps).map(([k,t])=>'<li class="tag '+k+'">'+t+'</li>').join('')+'</ul>':'';
function branchControl(){
 return '<div class="switch" role="group" aria-label="اختيار الفرع">'+Object.entries(branches).map(([b,t])=>'<button data-branch="'+b+'" aria-pressed="'+(branch===b)+'">فرع '+t+'</button>').join('')+'</div>';
}
function textCard(title,text){
 return '<article class="textcard"><div><h3>'+esc(title)+'</h3>'+copyButton(text)+'</div><p>'+esc(text)+'</p></article>';
}
const dayTexts=d=>{const on=new Set(d.batches.flatMap(t=>live(t)).map(p=>p.spare));return d.captions.filter(c=>!c.spare||on.has(c.spare)).map(c=>[c.title,Link.caption(c)]).filter(c=>c[1].trim())};
function showDay(){
 const isNow=screen==='today',d=day?.branches[branch],ps=d?.batches.flatMap(t=>live(t));
 let heading=(isNow?'<button type="button" class="guide" data-guide>'+icon('video')+'<span>شرح نشر الاستوريز</span><small>دقيقة وربع</small></button>':'')+Find.button+'<div class="topline">'+branchControl();
 if(!isNow){
  const choices=plan.days.filter(d=>d.date!==iso);
  heading+='<label class="pick">'+icon('date')+'<select id="dateChoice" aria-label="اختار اليوم">'+choices.map(d=>'<option '+(d.date===day?.date?'selected ':'')+'value="'+d.date+'">'+esc(pretty(d.date))+(d.date<iso?' · فات':'')+'</option>').join('')+'</select></label>'
 }
 heading+='</div>';
 if(!d){main.innerHTML=heading+'<section class="empty"><h1>مفيش عروض للنهارده في الملف</h1><p>الجدول من '+shortDay(plan.days[0].date)+' لحد '+shortDay(plan.days[plan.days.length-1].date)+'.</p><a href="#next">شوف الأيام المتاحة</a></section>';return}
 const total=d.batches.map((t,i)=>'<button data-jump="'+i+'">'+icon('clock')+esc(t.time)+'</button>').join('');
 const status=isNow?Link.header(d.batches.length):'';
 heading+='<section class="brief"><div><p class="date">'+icon('date')+esc(pretty(day.date))+'</p><h1>'+esc(d.title)+'</h1>'+(d.goal?'<p class="goal">'+esc(d.goal)+'</p>':'')+'<p class="count">'+counters(ps)+'</p>'+chips(ps)+'</div>'+status+'</section>';
 let acc=0;
 const batches=d.batches.map((t,i)=>{
  const rows=rowsOf(t),ls=live(t),mb=(rows.reduce((n,r)=>n+bytes[r.file],0)/1048576).toFixed(1);
  const dl=ls.length?'<button class="primary" data-batch="'+i+'">'+icon('save')+'تحميل الدفعة</button>':'';
  const h='<section class="batch" id="batch'+i+'"><div class="batchTitle"><div><h2>'+icon('clock')+esc(t.time)+(t.role?' <span class="role">'+esc(t.role)+'</span>':'')+'</h2><p>'+counters(ls)+'</p></div><div class="batchLoad">'+dl+(ls.length?'<small>'+ar(mb)+' م.ب · ZIP</small>':'')+'</div></div>'+Link.goneNote(t)+'<div class="items" style="--n:'+Math.max(ls.length,1)+'">'+(ls.map((p,k)=>product(p,k+acc)).join('')||'<p class="allGone">كل أصناف الدفعة دي خلصت.</p>')+'</div>'+(isNow?Link.batchFoot(i):'')+'</section>';acc+=ls.length;return h
 }).join('');
 const extra=(d.more||[]).filter(p=>!Link.out(p)),rest=d.more?.length?'<details id="batchmore" class="moreBox"><summary>'+icon('grid')+'عروض تانية متاحة <span>'+ar(extra.length)+'</span></summary><p>مش للنشر. اعرضها على العميل لو سأل عنها.</p>'+Link.goneNote({products:d.more})+'<div class="tidyList">'+extra.map(p=>tidy(p)).join('')+'</div></details>':'';
 const texts='<details id="texts"><summary>'+icon('file')+'ردود على العميل <span>'+ar(dayTexts(d).length)+'</span></summary><div class="textlist">'+dayTexts(d).map(c=>textCard(...c)).join('')+'</div></details>';
 main.innerHTML=heading+'<div class="quick">'+total+'<button data-jump="texts">'+icon('copy')+'الردود</button></div>'+texts+batches+rest;
}
// Every gift offer of the branch, open on any day of the campaign.
const kinds={all:'الكل',skin:'البشرة',hair:'الشعر',sun:'واقي الشمس',body:'الجسم'};let kind='all';
const giftText=p=>'❤️ دلّع نفسك مع دواء\nاشتري '+p.mainName+' وخد '+p.giftName+' هدية 🎁\n'+(p.why?p.why+'.\n':'')+'الاتنين بـ'+p.price+' جنيه بدل '+p.was+'.\nالكمية محدودة. ابعتلنا هنا ونحجزهولك.';
function showGifts(){
 const all=gifts().filter(p=>!Link.out(p)),list=all.filter(p=>kind==='all'||p.cat===kind);
 main.innerHTML=Find.button+'<div class="topline">'+branchControl()+'</div><section class="brief"><div><h1>كل الهدايا</h1><p class="count">'+count(all.length,'عرض','عروض')+' · علبة والتانية هدية</p><p class="giftDates">متاحة لحد '+shortDay(plan.days[plan.days.length-1].date)+'، أو لحد نفاد الكمية. تقدر تعرضها على العميل في أي يوم.</p></div></section><div class="kinds" role="group" aria-label="نوع الأصناف">'+Object.entries(kinds).map(([k,t])=>'<button data-kind="'+k+'" aria-pressed="'+(k===kind)+'">'+t+' <span>'+ar(k==='all'?all.length:all.filter(p=>p.cat===k).length)+'</span></button>').join('')+'</div><div class="tidyList">'+(list.map(p=>tidy(p,giftText(p))).join('')||'<p class="allGone">مفيش هدايا متاحة هنا دلوقتي.</p>')+'</div>'
}
function serviceItems(){
 const area=$('serviceGrid');let html='';
 const term=$('search')?.value.trim().replace(/[٠-٩]/g,v=>'٠١٢٣٤٥٦٧٨٩'.indexOf(v)).toLowerCase()||'';
 const accept=(x,id)=>!term||(/^\d+$/.test(term)?Number(term)===id:term.split(/\s+/).every(t=>x.toLowerCase().includes(t)));
 if(tab==='replies')html=replies.filter(x=>accept(x.join(' '))).map(x=>textCard(...x)).join('');
 else{
  const reel=tab==='reels',story=tab==='stories';
  html=(reel?catalog.reels:posts).filter(x=>accept([x.title,x.caption,x.story].join(' '),x.id)).map(x=>{
   let thumb=(reel?'reels':story?'short':'thumb')+'/'+x.id+'.webp',file=tab+'/'+x.id+(reel?'.mp4':'.webp');
   return '<article class="service"><button data-service="'+x.id+'" class="picture"><img loading="lazy" class="'+(tab==='posts'?'post':'')+'" src="'+thumb+'" alt="'+esc(x.title)+'">'+(reel?'<span class="watch">'+icon('play')+'</span>':'')+'</button><h3>'+esc(x.title)+'</h3><div class="actions">'+link(file,'Dawaa-'+tab+'-'+x.id+(reel?'.mp4':'.webp'),'تحميل')+copyButton(story?x.story||x.caption:x.caption,'نسخ النص')+'</div></article>'
  }).join('')
 }
 area.className=tab==='replies'?'textlist':'serviceGrid';
 area.innerHTML=html||'<p class="empty">مفيش نتائج. جرّب كلمة تانية.</p>';
}
function openService(id){
 const reel=tab==='reels',story=tab==='stories',x=(reel?catalog.reels:catalog.posts).find(o=>o.id===id);
 if(!x)return;
 const file=tab+'/'+id+(reel?'.mp4':'.webp');
 const content=reel?'<video controls playsinline autoplay src="'+file+'" poster="reels/'+id+'.webp"></video>':'<img src="'+file+'" alt="'+esc(x.title)+'">';
 openView(x.title,content+'<div class="actions">'+link(file,'Dawaa-'+tab+'-'+id+(reel?'.mp4':'.webp'),'تحميل')+copyButton(x.caption,'نسخ الكابشن')+(story&&x.story?copyButton(x.story,'نسخ الستوري'):'')+'</div><p>'+esc(x.caption)+'</p>'+(story&&x.story?'<p>'+esc(x.story)+'</p>':''))
}
function showServices(){
 const ns={reels:catalog.reels.length,posts:catalog.posts.length,stories:catalog.posts.length,replies:replies.length};
 main.innerHTML='<div class="serviceHeading"><h1>الخدمات والردود</h1><input type="search" placeholder="ابحث بالاسم أو الرقم" aria-label="دور على خدمة أو رد" id="search"></div><div class="serviceTabs">'+Object.keys(modes).map(k=>'<button aria-pressed="'+(k===tab)+'" data-tab="'+k+'">'+modes[k]+' <span>'+ar(ns[k])+'</span></button>').join('')+'</div><div id="serviceGrid"></div>';
 $('search').oninput=serviceItems;serviceItems()
}
async function render(){
 if(!plan)return;
 if(Link.take())Link.changed();
 closeView();messages=[];activeProducts=[];
 let key=location.hash.slice(1),parts=key.split('/');
 const old=key.match(/^today-(shami|shukri)$/);
 if(old){branch=old[1];save('branch',branch)}
 let legacy=/^(post|reel|story)-(\d+)$/.exec(key);
 if(legacy)parts=['services',{story:'stories',post:'posts',reel:'reels'}[legacy[1]]];
 if(Object.hasOwn(modes,key))parts=['services',key];
 screen=parts[0]==='brand'||Object.hasOwn(controls,parts[0])?parts[0]:'today';
 const today=plan.days.find(d=>d.date===iso);
 list={day:today&&{iso:today.date}};
 day=screen==='today'?today:screen==='next'?plan.days.find(d=>d.date!==iso&&d.date===parts[1])||plan.days.find(d=>d.date>iso)||plan.days.find(d=>d.date!==iso):null;
 document.title=(controls[screen]||'براند')+' | صيدليات دواء';
 document.querySelectorAll('nav a').forEach(a=>a.dataset.page===screen?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 if(screen==='services'){tab=Object.hasOwn(modes,parts[1])?parts[1]:'reels';showServices();if(legacy)openService(+legacy[2])}
 else if(screen==='gifts')showGifts();
 else if(screen==='near')Near.show(parts[1]);
 else if(screen==='brand')Brand.show(parts[1]);
 else{
  showDay()
 }
 window.scrollTo(0,0);Find.land()
}
function changeBranch(b){
 if(!Object.hasOwn(branches,b))return;
 branch=b;save('branch',b);Link.changed();
 if(!['next','gifts','near','brand'].includes(screen)){try{history.replaceState(null,'','#today-'+b)}catch{location.hash='today-'+b}}
 render()
}
async function bundle(el){
 await Link.refresh(true);el=document.querySelector('[data-batch="'+el.dataset.batch+'"]');if(!el)return;
 const group=day.branches[branch].batches[+el.dataset.batch],rows=rowsOf(group),title=el.innerHTML;
 const name='Dawaa-'+day.date+'-'+branch+(day.branches[branch].batches.length>1?'-'+slotName(+el.dataset.batch)+'00':'')+'.zip';
 el.disabled=true;const zip=storyZip();let i=0;
 try{
  for(const r of rows){
   if(!el.isConnected)return;
   el.textContent='تجهيز '+ar(++i)+' من '+ar(rows.length);
   const file=await mediaSave.read(r.file,r.file.endsWith('.mp4'));
   if(file.size!==bytes[r.file])throw Error('size');
   zip.add(r.name,new Uint8Array(await file.arrayBuffer()))
  }
  if(el.isConnected)mediaSave.save(el,zip.blob(),name)
 }catch{if(el.isConnected)mediaSave.status(el,'الملف رقم '+ar(i)+' ما اكتملش. جرّب تاني أو حمّله لوحده.')}
 finally{el.disabled=false;el.innerHTML=title}
}
document.addEventListener('play',e=>{if(e.target.tagName==='VIDEO')document.querySelectorAll('video').forEach(v=>{if(v!==e.target)v.pause()})},true);
document.addEventListener('error',e=>{if(e.target.tagName==='VIDEO')notify('التشغيل وقف. جرّب التحميل أو افتح الريل تاني.')},true);
document.addEventListener('change',e=>{if(e.target.id==='dateChoice')location.hash='next/'+e.target.value});
document.addEventListener('click',e=>{
 const btn=e.target.closest('button');if(!btn||btn.disabled)return;const d=btn.dataset;
 if(d.copy!=null)copyText(messages[+d.copy],btn);
 else if(d.branch)changeBranch(d.branch);
 else if(d.jump!=null){
  if(d.jump==='texts')$('texts').open=true;
  $(d.jump==='texts'?'texts':'batch'+d.jump).scrollIntoView({block:'start'})
 }
 else if(d.image!=null){const p=activeProducts[+d.image];openView(p.info||p.items?p.name:'كود الصنف '+p.code,'<img src="'+esc(fileURL(p.design))+'" alt="صورة العرض"><div class="actions">'+link(p.design,p.code+ending(p),'تحميل الصورة')+'</div>')}
 else if(d.play!=null){
  const p=activeProducts[+d.play],v=document.createElement('video');v.controls=true;v.playsInline=true;v.preload='none';v.setAttribute('aria-label','ريل '+p.code);v.src=fileURL(p.reel.file);
  btn.replaceWith(v);v.play().catch(()=>{if(v.isConnected)notify('اضغط تشغيل على الفيديو.')})
 }
 else if(d.clip!=null){const p=activeProducts[+d.clip],r=p.reel;openView('فيديو '+(p.mainName||p.name.split(' - ')[0]),warning(r.review,'ملاحظة الريل')+'<video controls playsinline autoplay src="'+esc(fileURL(r.file))+'"'+(r.cover?' poster="'+esc(fileURL(r.cover))+'"':'')+'></video>'+(r.duo&&!r.by?'':'<p>'+(r.duo?'أصحاب الريلز':'صاحب الريل')+': <bdi>'+esc(r.by||'الاسم مش مذكور')+'</bdi></p>')+'<div class="actions">'+link(r.file,p.code+'-reel.mp4','تحميل الفيديو')+'</div>')}
 else if(d.kind){kind=d.kind;messages=[];activeProducts=[];showGifts()}
 else if(Near.click(d))return;
 else if(d.find!=null)Find.open();
 else if(d.guide!=null)openView('شرح نشر الاستوريز','<video controls playsinline autoplay muted src="guide/stories-guide-v3.mp4" poster="guide/stories-guide-v3.jpg" aria-label="فيديو شرح نشر الاستوريز، من غير صوت"></video>');
 else if(d.batch!=null)bundle(btn);
 else if(Link.click(btn))return;
 else if(d.tab)location.hash='services/'+d.tab;
 else if(d.service)openService(+d.service)
});
async function boot(){
 try{
  const load=f=>fetch(f,{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error(f);return r.json()});
  let near;[plan,bytes,near]=await Promise.all([load('brand-days.json'),load('sizes.json'),load('near.json').catch(()=>[])]);Near.set(near);
  if(!plan.days?.length)throw Error();
  await Link.start();render();window.addEventListener('hashchange',render);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&siteDay()!==iso)location.reload()});
 }catch(e){console.error(e);main.innerHTML='<div class="empty"><p>الجدول ما فتحش. راجع الاتصال وحاول تاني.</p><button class="primary" onclick="location.reload()">إعادة المحاولة</button></div>'}
}
