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
 if(ok&&button.id==='copySelection'){
  const status=$('selectionStatus');
  if(status)status.textContent='اتنسخت الرسالة';
  return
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
function live(t){
 const ok=p=>!Link.out(p)&&!late(p);
 const main=t.products.filter(p=>!p.spare);
 const slots=main.map(p=>ok(p)?p:null);
 const used=new Set(slots.filter(Boolean).flatMap(Link.items).map(p=>p.code));
 const reserves=t.products.filter(p=>p.spare&&ok(p));
 const free=p=>Link.items(p).every(x=>!used.has(x.code));
 const fill=(i,p)=>{
  if(!p)return;
  slots[i]=p;Link.items(p).forEach(x=>used.add(x.code))
 };
 // Reserve a dedicated replacement before considering general alternatives.
 main.forEach((q,i)=>{
  if(!slots[i])fill(i,reserves.find(p=>p.instead===q.code+'+'+q.gift&&free(p)))
 });
 main.forEach((q,i)=>{
  if(!slots[i])fill(i,reserves.find(p=>!p.instead&&free(p)))
 });
 return slots.filter(Boolean)
}
function branchControl(){
 return '<div class="switch" role="group" aria-label="اختيار الفرع">'+Object.entries(branches).map(([b,t])=>'<button data-branch="'+b+'" aria-pressed="'+(branch===b)+'">فرع '+t+'</button>').join('')+'</div>';
}
function textCard(title,text){
 return '<article class="textcard"><div><h3>'+esc(title)+'</h3>'+copyButton(text)+'</div><p>'+esc(text)+'</p></article>';
}
// The customer list follows the selected day's cards, including substitutions.
// Prewritten "all available" captions may include other days and reserve products.
const storyName=p=>p.mainName||String(p.name||p.code||'').replace(/ - [A-Z& -]+$/,'');
const packDescription=p=>{
 const key=String(p.pack||'').replace(/\s/g,'');
 if(p.gift)return p.gift===p.code?'التاني هدية':p.giftName+' هدية';
 if(key==='1+1')return 'عبوتين';
 if(key==='1+50%')return 'عبوتين، التانية بنص السعر';
 return key?'عرض '+p.pack:''
};
const money=n=>ar(String(n).replace('.', '٫'))+' جنيه';
const saving=p=>{const {now,was}=sale(p);return was?Math.round((was-now)*100)/100:0};
function offerLines(p){
 if(p.items)return p.items.flatMap(offerLines);
 if(p.info||!['offer','near','mom'].includes(typeOf(p)))return [];
 const {now,was}=sale(p);
 if(!(now>0)||!p.name||(p.gift&&!p.giftName))return [];
 const extra=packDescription(p);
 const name=storyName(p)+(extra?(p.gift&&p.gift!==p.code?' + ':' · ')+extra:'');
 const exp=x=>ar(x.slice(5)+'/'+x.slice(0,4));
 const dates=p.exp?' · صلاحية '+exp(p.exp)+(p.giftExp?' والهدية '+exp(p.giftExp):''):'';
 const line=name+' بـ'+money(now)+(was?' بدل '+ar(was):'')+dates;
 return [{name,line,price:now,save:saving(p),code:p.key||p.code,gift:p.giftKey||p.gift}]
}
function offersFor(ps){
 const seen=new Set();
 return ps.flatMap(offerLines).filter(x=>{
  const id=JSON.stringify([x.code,x.gift,x.line]);
  if(seen.has(id))return false;
  seen.add(id);return true
 })
}
function customerReply(entries){
 if(!entries.length)return '';
 const best=Math.max(...entries.map(x=>x.save));
 const title=(screen==='today'?'عروض النهارده':'عروض '+shortDay(day.date))+' من صيدليات دواء · فرع '+branches[branch];
 const lead=best>0?'وفّر لحد '+money(best)+' على العرض الواحد 🎁':'اختار اللي يناسبك من عروضنا 💚';
 if(entries.length===1)return title+'\n\n'+entries[0].line+(best?'\nتوفير '+money(best)+' 🎁':'')+
  '\n\nتحب نأكدلك التوفر للتوصيل ولا للاستلام من الفرع؟';
 const list=entries.map(x=>'• '+x.line).join('\n');
 return title+'\n'+lead+'\n\n'+list+'\n\n'+
  'تحب نحجزلك إيه؟ ابعتلنا اسم العرض ونأكدلك المتاح 💚\n🛵 توصيل ٢٤ ساعة في المحلة الكبرى.'
}
function singleReply(p){
 const lines=offerLines(p);
 if(!lines.length)return '';
 if(lines.length>1)return customerReply(lines);
 const x=lines[0];
 return (screen==='next'?'عرض '+shortDay(day.date):'أهلًا بيك في صيدليات دواء 💚')+'\n'+x.line+
  (x.save?'\nتوفير '+money(x.save)+' 🎁':'')+
  '\nتحب نأكدلك التوفر للتوصيل ولا للاستلام من فرع '+branches[branch]+'؟'
}
function dayTexts(d,ps){
 const on=new Set(ps.map(p=>p.spare));
 const ids=new Set(ps.flatMap(Link.items).map(p=>p.code));
 return (d.captions||[]).filter(c=>{
  if(c.title.includes('العروض المتاحة دلوقتي')||(c.spare&&!on.has(c.spare)))return false;
  const keys=Object.values(c.lines||{}).flat();
  return !keys.length||keys.some(k=>ids.has(k))
 }).map(c=>[c.title,Link.caption(c)]).filter(c=>c[1].trim())
}
function previewOffers(){
 const all=offersFor(day.branches[branch].batches.flatMap(live));
 if(!all.length)return;
 const choices=all.map((x,i)=>'<label><input type="checkbox" checked value="'+i+'"><span>'+esc(x.name)+'</span><b>'+esc(money(x.price))+'</b></label>').join('');
 openView('رسالة العروض · فرع '+branches[branch],
  '<div class="compose"><details><summary>اختيار العروض <span id="chosenCount">'+ar(all.length)+'</span></summary>'+
  '<div class="chooseOffers"><button type="button" id="toggleOffers">إلغاء تحديد الكل</button>'+choices+'</div></details>'+
  '<p id="messagePreview" dir="rtl"></p>'+
  '<button class="primary" data-copy="selection" id="copySelection">'+icon('copy')+'نسخ الرسالة</button><span id="selectionStatus" role="status"></span></div>');
 const checks=Array.from(view.querySelectorAll('.chooseOffers input'));
 const update=()=>{
  const selected=checks.filter(x=>x.checked).map(x=>all[+x.value]);
  $('selectionStatus').textContent='';
  $('chosenCount').textContent=ar(selected.length);
  $('toggleOffers').textContent=selected.length?'إلغاء تحديد الكل':'اختيار الكل';
  $('messagePreview').textContent=customerReply(selected)||'اختار عرض واحد على الأقل.';
  $('copySelection').disabled=!selected.length
 };
 checks.forEach(x=>x.onchange=update);
 $('toggleOffers').onclick=()=>{const select=!checks.some(x=>x.checked);checks.forEach(x=>x.checked=select);update()};
 update()
}

function storyCard(p,i){
 const a=activeProducts.push(p)-1,r=p.reel,clip=!!r?.file,video=clip&&r.duo;
 const name=storyName(p),offer=packDescription(p),{now,was,off}=sale(p);
 const label=p.spare?'بديل':p.gift?'هدية':p.pack?'عرض خاص':off?'خصم '+ar(off)+'٪':types[typeOf(p)][0];
 const code=p.code+(p.gift?'+'+p.gift:'');
 const thumb='<button class="storyThumb" type="button" '+(video?'data-clip':'data-image')+'="'+a+'" aria-label="'+(video?'تشغيل فيديو ':'تكبير صورة ')+esc(name)+'">'+
  '<img width="1080" height="1920" loading="'+(i<4?'eager':'lazy')+'" decoding="async" alt="" src="'+esc(fileURL(video&&r.cover||p.design))+'">'+
  (video?'<span>'+icon('play')+'</span>':'')+'</button>';
 const price=p.items||p.kind==='near'||p.kind==='mom'?deal(p):now?
  '<div class="storyPrice"><strong>'+esc(money(now))+'</strong>'+(was?'<s aria-label="بدل '+esc(money(was))+'">'+ar(was)+'</s>':'')+'</div>':'';
 const review=p.review?.includes('العروض المتاحة دلوقتي')?'':p.review;
 const special=r?.review&&!/^اسمع (الفيديو|الريل) قبل النشر[.]?$/.test(r.review);
 const alert=warning(review,'قبل النشر')+(special?warning(r.review,'راجع الفيديو'):'');
 const reply=singleReply(p);
 const caption=p.cap?copyButton(p.cap,'نسخ الكابشن'):'';
 const imageLink=link(p.design,p.code+ending(p),video?'تحميل صورة البوست':'تحميل الصورة');
 const clipLink=clip?link(r.file,p.code+'-reel.mp4','تحميل الفيديو'):'';
 const canMark=screen==='today'&&!TRIAL&&!p.info;
 const codes=p.info?'':Link.items(p).map(x=>'<li>'+esc(x.name||name)+' <bdi>'+esc(x.code)+'</bdi></li>').join('');
 const stock=canMark?'<div class="stockActions">'+Link.items(p).map(x=>
  '<button class="soldout" data-soldout="'+esc(x.code)+'">'+icon('x')+esc(p.gift||p.items?x.name:'الصنف')+' خلص</button>').join('')+'</div>':'';
 const why=p.why?'<div class="why"><b>عن العرض</b><p>'+esc(p.why)+'</p>'+
  (p.how?'<ul>'+[p.mainName,p.giftName].map((v,j)=>'<li><span>'+esc(p.how[j])+'</span>'+esc(v)+'</li>').join('')+'</ul>':'')+'</div>':'';
 const files=clip?'<div class="mediaDetails">'+(r.by?'<p>الريل من <bdi>'+esc(r.by)+'</bdi></p>':'')+
  '<div class="actions">'+(video?'<button class="light" data-image="'+a+'">'+icon('post')+'معاينة الصورة</button>'+imageLink:
  '<button class="light" data-clip="'+a+'">'+icon('play')+'معاينة الفيديو</button>'+clipLink)+'</div></div>':'';
 const info=why+(p.gift?'<p>الهدية من غير خصم إضافي.'+(p.alone?' سعر الصنف لوحده '+esc(money(p.alone))+'.':'')+'</p>':'')+
  (reply?'<div class="replySample"><b>الرد على العميل</b><p>'+esc(reply)+'</p></div>':'')+
  (p.cap&&reply?'<div class="storyCaption"><b>كابشن الاستوري</b><p>'+esc(p.cap)+'</p>'+caption+'</div>':'')+
  files+(codes?'<ul class="stockCodes">'+codes+'</ul>':'')+stock;
 return '<article class="product storyCard" data-code="'+esc(code)+'">'+
  '<div class="storyTop">'+thumb+'<div class="storyBody"><div class="storyMeta"><span class="storyNo">'+ar(i+1)+'</span>'+
  '<span class="storyTag'+(p.gift?' withGift':'')+'">'+esc(label)+'</span></div>'+
  '<h3>'+esc(name)+'</h3>'+(offer?'<p class="bonus">'+(p.gift?icon('gift'):'')+esc(offer)+'</p>':'')+
  (p.info&&p.cap?'<p class="intro">'+esc(p.cap)+'</p>':'')+price+'</div></div>'+alert+
  '<div class="storyTools">'+(reply?copyButton(reply,'نسخ الرد'):caption)+(video?clipLink:imageLink)+'</div>'+
  (info?'<details class="storyDetails"><summary>التفاصيل</summary><div>'+info+'</div></details>':'')+'</article>'
}

// Keep the existing per-batch publication action visible before all the stories.
function publishPanel(batches){
 const entries=batches.map((t,i)=>{
  const action=Link.batchFoot(i,live(t).length>0);
  if(!action)return '';
  return '<div class="publishRow"><span class="publishTime">'+icon('clock')+esc(t.time)+'</span>'+action+'</div>';
 }).filter(Boolean);
 if(!entries.length)return '';
 return '<section class="publishPanel" aria-label="تسجيل نشر اليوم">'+
  '<div class="publishIntro"><h2>تأكيد نشر اليوم</h2><p>بعد نشر كل صور وريلز الدفعة على حالات واتساب، اضغط «تم النشر» واختر اسمك.</p></div>'+
  '<div class="publishList">'+entries.join('')+'</div></section>';
}

function showDay(){
 const isNow=screen==='today',d=day?.branches[branch];
 const datePicker=isNow?'':'<label class="pick">'+icon('date')+'<select id="dateChoice" aria-label="اختار اليوم">'+
  plan.days.filter(d=>d.date!==iso).map(d=>'<option '+(d.date===day?.date?'selected ':'')+'value="'+d.date+'">'+esc(pretty(d.date))+(d.date<iso?' · فات':'')+'</option>').join('')+'</select></label>';
 const tools='<div class="dayTools">'+branchControl()+
  '<button class="daySearch" type="button" data-find aria-label="ابحث بالاسم أو الكود">'+icon('search')+'<span>بحث عن صنف</span></button>'+
  '<a class="dayHelp" href="guide/" aria-label="شرح الموقع">'+icon('video')+'<span>الشرح</span></a></div>';
 if(!d){
  main.innerHTML=tools+datePicker+'<section class="empty"><h1>مفيش جدول لليوم ده</h1><p>الجدول من '+shortDay(plan.days[0].date)+' لحد '+shortDay(plan.days[plan.days.length-1].date)+'.</p><a href="#next">شوف الأيام المتاحة</a></section>';
  return
 }
 const ps=d.batches.flatMap(live),offers=offersFor(ps),texts=dayTexts(d,ps);
 const prevOpen=new Set(Array.from(main.querySelectorAll('.daily[data-day="'+day.date+'"][data-branch-name="'+branch+'"] details[open]'),el=>el.id||el.closest('[data-code]')?.dataset.code));
 const action=offers.length?'<div class="dayActions">'+
  copyButton(customerReply(offers),isNow?'نسخ عروض اليوم':'نسخ العروض')+
  '<button type="button" class="previewOffers" data-preview-offers>معاينة واختيار</button></div>':'';
 const head='<section class="brief dayBrief"><div><p class="date">'+icon('date')+esc(dayName(day.date))+'</p>'+
  '<h1>'+esc(d.title)+'</h1><div class="dayStats">'+(offers.length?'<span>'+mixLabel(offers.length)+'</span>':'')+
  (isNow?Link.header(d.batches.length):'')+'</div></div>'+action+'</section>';
 const note=!TRIAL&&!Link.connected()?'<p class="offline" role="status">المخزون مش محدّث. راجع التوفر قبل ما تبعت العروض.</p>':'';
 const jump=d.batches.length>1?'<div class="quick">'+d.batches.map((t,i)=>'<button data-jump="'+i+'">'+icon('clock')+esc(t.time)+'</button>').join('')+'</div>':'';
 let acc=0;
 const batches=d.batches.map((t,i)=>{
  const ls=live(t),rows=rowsOf(t),size=rows.reduce((n,r)=>n+bytes[r.file],0)/1048576;
  const sizeLabel=size?'حجم الملف '+ar(size.toFixed(1))+' م.ب':'';
  const dl=ls.length?'<button class="primary" title="'+sizeLabel+'" data-batch="'+i+'">'+icon('save')+'تحميل '+(d.batches.length===1?'الكل':'الدفعة')+'</button>':'';
  const heading='<div class="batchTitle"><div><h2>'+icon('clock')+esc(t.time)+'</h2>'+
   (ls.length?'<p>'+ar(rows.length)+' '+(rows.length===1?'ملف':'ملفات')+(ls.some(p=>p.reel?.file)?' · اسمع الفيديو قبل النشر':'')+'</p>':'')+
   '</div><div class="batchLoad">'+dl+'</div></div>';
  const cards=ls.map(p=>storyCard(p,acc++)).join('')||'<p class="allGone">مفيش استوريز متاحة في الدفعة دي.</p>';
  return '<section class="batch" id="batch'+i+'">'+heading+Link.goneNote(t)+'<div class="storyGrid">'+cards+'</div></section>'
 }).join('');
 const extra=(d.more||[]).filter(p=>!Link.out(p)&&!late(p));
 const rest=d.more?.length?'<details id="batchmore" class="moreBox"><summary>'+icon('grid')+'عروض خارج الاستوريز <span>'+ar(extra.length)+'</span></summary><p>للرد على استفسار العميل فقط.</p>'+Link.goneNote({products:d.more})+'<div class="tidyList">'+extra.map(p=>tidy(p)).join('')+'</div></details>':'';
 const other=texts.length?'<details id="texts"><summary>'+icon('file')+'ردود إضافية <span>'+ar(texts.length)+'</span></summary><div class="textlist">'+texts.map(c=>textCard(...c)).join('')+'</div></details>':'';
 const notes=[d.goal,...d.batches.map(t=>t.role)].filter(Boolean);
 const guide=notes.length?'<details id="instructions" class="dayNotes"><summary>'+icon('story')+'تعليمات النشر</summary>'+notes.map(x=>'<p>'+esc(x)+'</p>').join('')+'</details>':'';
 main.innerHTML='<div class="daily" data-day="'+day.date+'" data-branch-name="'+branch+'">'+tools+datePicker+head+(isNow?publishPanel(d.batches):'')+note+jump+batches+other+rest+guide+'</div>';
 for(const el of main.querySelectorAll('details')){
  if(prevOpen.has(el.id||el.closest('[data-code]')?.dataset.code))el.open=true
 }
}
function mixLabel(n){
 return n===1?'عرض واحد':n===2?'عرضين':ar(n)+(n<=10?' عروض':' عرض')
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
 if(old&&branch!==old[1]){branch=old[1];save('branch',branch);Link.changed()}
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
 const startedAt=day,startedIn=branch;
 await Link.refresh(true);
 if(day!==startedAt||branch!==startedIn)return;
 el=document.querySelector('[data-batch="'+el.dataset.batch+'"]');if(!el||el.disabled)return;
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
 if((d.copy!=null||d.previewOffers!=null)&&(screen==='today'||screen==='next')){
  if(siteDay()!==iso){location.reload();return}
  if(Link.syncChanges()){
   closeView();notify('المتاح اتغيّر. راجع العروض وانسخ تاني.');return
  }
 }
 if(d.previewOffers!=null)previewOffers();
 else if(d.copy==='selection')copyText($('messagePreview').textContent,btn);
 else if(d.copy!=null&&messages[+d.copy])copyText(messages[+d.copy],btn);
 else if(d.branch)changeBranch(d.branch);
 else if(d.jump!=null){
  if(d.jump==='texts')$('texts').open=true;
  $(d.jump==='texts'?'texts':'batch'+d.jump).scrollIntoView({block:'start'})
 }
 else if(d.image!=null){const p=activeProducts[+d.image];openView(storyName(p),'<img src="'+esc(fileURL(p.design))+'" alt="صورة العرض"><div class="actions">'+link(p.design,p.code+ending(p),'تحميل الصورة')+'</div>')}
 else if(d.play!=null){
  const p=activeProducts[+d.play],v=document.createElement('video');v.controls=true;v.playsInline=true;v.preload='none';v.setAttribute('aria-label','ريل '+p.code);v.src=fileURL(p.reel.file);
  btn.replaceWith(v);v.play().catch(()=>{if(v.isConnected)notify('اضغط تشغيل على الفيديو.')})
 }
 else if(d.clip!=null){const p=activeProducts[+d.clip],r=p.reel;openView('فيديو '+storyName(p),warning(r.review,'ملاحظة الريل')+'<video controls playsinline autoplay src="'+esc(fileURL(r.file))+'"'+(r.cover?' poster="'+esc(fileURL(r.cover))+'"':'')+'></video>'+(r.duo&&!r.by?'':'<p>'+(r.duo?'أصحاب الريلز':'صاحب الريل')+': <bdi>'+esc(r.by||'الاسم مش مذكور')+'</bdi></p>')+'<div class="actions">'+link(r.file,p.code+'-reel.mp4','تحميل الفيديو')+'</div>')}
 else if(d.kind){kind=d.kind;messages=[];activeProducts=[];showGifts()}
 else if(Near.click(d))return;
 else if(d.find!=null)Find.open();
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
