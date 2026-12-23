'use strict';
// Search every product of the schedule by name, brand (Arabic or English) or code, then jump to its card.
const Find=(()=>{
 const brands={VICHY:'فيشي فيتشي',"LA ROCHE-POSAY":'لاروش بوزيه لا روش لاروش بوساي',CERAVE:'سيرافي سيرافيه',CAPIXY:'كابيكسي كابكسي',VACATION:'فاكيشن فكيشن',SORALONE:'سورالون',STARVILLE:'ستارفيل',ALEJON:'اليجون',DERMACTIVE:'ديرماكتيف ديرمكتيف',YOULICIOUS:'يوليشيوس يوليشس',INFINITY:'انفينيتي انفنتي',EUCERIN:'يوسيرين',URIAGE:'يورياج',BIODERMA:'بيوديرما',ANIVAGENE:'انيفاجين'};
 const digits=s=>s.replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c));
 const fold=s=>digits(String(s)).toLowerCase().replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 let index,term='',goal=null;
 function build(){
  const all=new Map();
  for(const d of plan.days)for(const [b,x] of Object.entries(d.branches))x.batches.forEach((t,slot)=>{for(const p of t.products){
   if(!all.has(p.code)){
    const brand=p.name.split(' - ').pop(),alias=Object.keys(brands).filter(k=>brand.startsWith(k)).map(k=>brands[k]).join(' ');
    all.set(p.code,{p,at:[],text:fold(p.name+' '+alias+(/واقي شمس|spf/i.test(p.name)?' واقي شمس صن بلوك صن سكرين':''))})
   }
   all.get(p.code).at.push({b,slot,date:d.date,time:t.time})
  }});
  return [...all.values()]
 }
 function search(q){
  const words=fold(q).split(' ').filter(Boolean);if(!words.length)return [];
  const has=(x,w)=>{
   if(/^\d+$/.test(w))return x.p.code.startsWith(w)||x.text.split(' ').includes(w);
   return x.text.includes(w)||(w.length>4&&w.startsWith('ال')&&x.text.includes(w.slice(2)))
  };
  const here=x=>x.at.some(a=>a.b===branch);
  return index.filter(x=>words.every(w=>has(x,w))).sort((a,b)=>(b.p.code===words[0])-(a.p.code===words[0])||here(b)-here(a))
 }
 const when=a=>(a.date===iso?'النهارده':new Intl.DateTimeFormat('ar-EG',{timeZone:tz,weekday:'long',day:'numeric',month:'long'}).format(new Date(a.date+'T12:00:00Z')))+' · '+a.time+(a.date<iso?' · فات':'');
 function card(x){
  const mine=x.at.filter(a=>a.b===branch),other=x.at.filter(a=>a.b!==branch),out=Link.gone(x.p.code);
  return '<article class="hit"><img src="'+esc(x.p.design)+'" alt="" width="1080" height="1920" loading="lazy" decoding="async"><div><h3>'+esc(x.p.name)+'</h3><p>كود <bdi>'+esc(x.p.code)+'</bdi></p>'
   +(out?'<p class="hitOut">خلص من فرع '+branches[branch]+'</p>':mine.map(a=>'<button type="button" class="light" data-goto="'+esc([a.date,a.slot,x.p.code].join('|'))+'">'+icon('date')+esc(when(a))+'</button>').join(''))
   +(mine.length?'':'<p class="hitOther">مش في جدول فرع '+branches[branch]+'. موجود في فرع '+branches[other[0].b]+': '+esc(other.map(when).join('، '))+'</p>')+'</div></article>'
 }
 function show(){
  term=$('findText').value;const box=$('findList');
  if(!fold(term)){box.innerHTML='<p class="findHint">اكتب اسم الصنف أو الماركة أو الكود.</p>';return}
  const r=search(term),top=r.slice(0,20);
  box.innerHTML=r.length?'<p class="findHint" role="status">'+count(r.length,'صنف','أصناف')+(r.length>20?' · ظاهر أول ٢٠، اكتب كلمة كمان للتحديد':'')+'</p>'+top.map(card).join(''):'<p class="findHint" role="status">مفيش صنف بالاسم أو الكود ده في الجدول. جرّب كلمة واحدة من الاسم.</p>'
 }
 function open(){
  index??=build();
  openView('ابحث عن صنف','<input id="findText" type="search" autocomplete="off" enterkeyhint="search" placeholder="اسم الصنف أو الكود" aria-label="اسم الصنف أو الكود"><div id="findList"></div>');
  const i=$('findText');i.value=term;i.oninput=show;i.onkeydown=e=>{if(e.key==='Enter')i.blur()};
  $('findList').onclick=e=>{const b=e.target.closest('[data-goto]');if(b){e.stopPropagation();go(...b.dataset.goto.split('|'))}};
  show();i.focus();i.select()
 }
 function go(date,slot,code){
  goal={slot,code};term='';
  const to=date===iso?'today':'next/'+date;
  if(location.hash.slice(1)===to)render();else location.hash=to
 }
 // Called after a page is drawn: show the product the doctor picked.
 function land(){
  if(!goal)return;const {slot,code}=goal;goal=null;
  const el=document.querySelector('#batch'+slot+' .product[data-code="'+code+'"]')||$('batch'+slot);if(!el)return;
  el.scrollIntoView({block:'start'});
  if(el.dataset.code){el.classList.add('found');setTimeout(()=>el.classList.remove('found'),4000)}
 }
 const button='<button type="button" class="find" data-find>'+icon('search')+'<span>ابحث باسم الصنف أو الكود</span></button>';
 return {open,land,button,search:q=>{index??=build();return search(q)}}
})();
