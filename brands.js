'use strict';
// One page per brand: its discount, single offers, bundles and near-expiry boxes in the chosen branch.
const Brand=(()=>{
 // key: [Arabic name, other spellings, pattern for the near-expiry names]
 const table={
  CAPIXY:['كابيكسي','كابكسي كابيكسى كبيكسي',/capixy/i],VACATION:['فاكيشن','فكيشن فاكاشن',/vacation/i],VICHY:['فيشي','فيتشي',/vichy/i],"LA ROCHE-POSAY":['لاروش بوزيه','لا روش لاروش بوساي',/la roche|effaclar/i],
  CERAVE:['سيرافي','سيرافيه سيراڤي',/cerave/i],DERMACTIVE:['ديرماكتيف','ديرمكتيف درماكتيف',/derma+ctive/i],"DERMACTIVE BABY":['ديرماكتيف بيبي','ديرمكتيف اطفال',/dermactive baby/i],YOULICIOUS:['يوليشس','يوليشيوس',/youlicious/i],
  INFINITY:['إنفينيتي','انفنتي',/infinity|top hair/i],BIODERMA:['بيوديرما','بايوديرما',/bioderma/i],SORALONE:['سورالون','',/soralone/i],EUCERIN:['يوسيرين','',/eucerin/i],MELATIME:['ميلاتايم','',/melatime/i],
  STARVILLE:['ستارفيل','',/starville/i],"TWIST & GO":['تويست آند جو','تويست اند جو',/twist/i],"DR ELVISH":['د. إلفيش','دكتور الفيش',/elvish/i],KOLAGRA:['كولاجرا','',/kolagra/i],FLOURISH:['فلوريش','',/flourish/i],
  "SEE LIT":['سي ليت','',/see[- ]lit/i],BEESLINE:['بيزلين','',/beesline/i],TELOFILL:['تيلوفيل','',/telofill/i],URIAGE:['يورياج','',/uriage/i],ANIVAGENE:['انيفاجين','',/anivagene/i],TOLA:['تولا','',/\btola\b/i],
  ACM:['إيه سي إم','اي سي ام',/\bacm\b/i],"NANO TREAT":['نانو تريت','',/nano treat/i],ALEJON:['أليجون','اليخون',/alejon/i],
  NIVEA:['نيفيا','',/nivea|نيفيا/i],REXONA:['ريكسونا','',/rexona/i],EVA:['إيفا','ايفا كوزمتكس',/\beva\b/i],BIOLIQ:['بيوليك','',/bioliq/i],LOREAL:['لوريال','',/loreal|elvive|الفيف/i],GARNIER:['جارنييه','غارنييه',/garnier|غارنييه/i],
  SOFILIFE:['سوفي لايف','صوفي لايف',/sofi ?life/i],CENTRAVITA:['سنترافيتا','',/centravita/i],SANSO:['سانسو','سانسوفيت',/sanso/i],IMTENAN:['إمتنان','',/imtenan|امتنان/i],DETTOL:['ديتول','',/det+ol/i],BOBANA:['بوبانا','',/boba/i],
  SENSODYNE:['سنسوداين','',/sensodyne/i],HAIRODEX:['هيروديكس','',/hairodex/i],SUNSILK:['صانسيلك','صن سيلك',/sun ?silk/i],DERMATIQUE:['ديرماتيك','',/dermatique/i],AXE:['أكس','',/\baxe\b/i],CLEO:['كليو','',/\bcleo\b/i],
  MASH:['ماش','',/\bmash\b/i],ZAK:['زاك','',/\bzak\b/i],CENTRUM:['سنتروم','',/centrum/i],ARGENTO:['أرجنتو','',/argento/i]
 };
 const start='2026-12-28',slug=k=>k.toLowerCase().replace(/[^a-z]+/g,'-'),of=p=>(p.name||'').split(' - ').pop(),plain=p=>(p.name||'').replace(/ - [A-Z& -]+$/,'');
 const end=()=>plan.days[plan.days.length-1].date;
 let memo={};
 // Every offer of the branch in the campaign, once.
 function offers(){
  if(memo[branch])return memo[branch];
  const map=new Map,put=p=>{if(p.info||p.items||!table[of(p)])return;const id=p.code+(p.gift||''),old=map.get(id);if(!old||(!old.reel&&p.reel))map.set(id,old?.alone&&!p.alone?{...p,alone:old.alone}:p)};
  if(iso<=end()){(plan.gifts?.[branch]||[]).forEach(put);for(const d of plan.days){const x=d.branches[branch];if(d.date<start||!x)continue;[...x.batches.flatMap(t=>t.products),...(x.more||[])].forEach(put)}}
  return memo[branch]=[...map.values()]
 }
 function get(k){
  const mine=offers().filter(p=>of(p)===k),re=table[k][2];
  return {all:mine,singles:mine.filter(p=>!p.gift&&!Link.out(p)),bundles:mine.filter(p=>p.gift&&!Link.out(p)),near:Near.open().filter(p=>re.test((p.en||'')+' '+p.name)&&(k!=='DERMACTIVE'||!/baby/i.test(p.en||''))&&!Link.out(p))}
 }
 const some=b=>b.singles.length+b.bundles.length+b.near.length;
 const keys=()=>Object.keys(table).filter(k=>some(get(k))).sort((a,b)=>offers().filter(p=>of(p)===b).length-offers().filter(p=>of(p)===a).length);
 // Bundles whose main product has no card of its own still show what it costs alone.
 const percent=b=>b.singles.some(p=>!p.pack&&p.was)||b.bundles.some(p=>p.alone&&!p.pack)?20:0;
 const amount=(n,one,two,few,many)=>n===1?one:n===2?two:ar(n)+' '+(n<11?few:many);
 const sum=b=>[b.singles.length&&amount(b.singles.length,'صنف واحد','صنفين','أصناف','صنف'),b.bundles.length&&amount(b.bundles.length,'باندل واحد','٢ باندل','باندل','باندل'),b.near.length&&amount(b.near.length,'عرض تاريخ قريب','عرضين تاريخ قريب','عروض تاريخ قريب','عرض تاريخ قريب')].filter(Boolean).join(' · ');
 const names=k=>table[k][0]+' '+k+' '+table[k][1];
 function card(k){const b=get(k),p=percent(b);return '<button type="button" class="brandHit" data-goto="'+esc('brand||'+slug(k))+'"><span><b>'+esc(table[k][0])+' <bdi>'+esc(k)+'</bdi></b><small>'+sum(b)+'</small></span>'+(p?'<em>خصم '+p+'%</em>':'')+'</button>'}
 const until=()=>shortDay(end());
 function text(k,b){
  return '❤️ دلّع نفسك مع دواء\nعروض '+table[k][0]+' لحد '+until()+':\n'+[...b.singles.map(p=>'• '+plain(p)+(p.pack?' (عرض '+p.pack+')':'')+': '+p.now+' جنيه'+(p.was?' بدل '+p.was:'')),...b.bundles.map(p=>'🎁 '+p.mainName+' + '+p.giftName+' هدية: '+p.price+' جنيه بدل '+p.was)].join('\n')+'\nالكمية محدودة. ابعتلنا هنا ونحجزهولك.'
 }
 const row=(p,id,name,price,was,note)=>'<button type="button" class="offerRow" data-offer="'+esc(id)+'"><span>'+esc(name)+'<small><bdi>'+esc(p.code+(p.gift?' + '+p.gift:''))+'</bdi>'+(note?' · '+note:'')+'</small></span><b>'+price+' جنيه'+(was?' <s>'+was+'</s>':'')+'</b></button>';
 const cardId=p=>p.code+(p.gift?'+'+p.gift:'');
 let now='';
 function show(s){
  const k=Object.keys(table).find(k=>slug(k)===s);if(!k){location.hash='today';return}
  now=k;messages=[];activeProducts=[];
  const b=get(k),p=percent(b),offer=b.singles.length+b.bundles.length;
  document.title=table[k][0]+' | صيدليات دواء';
  const part=(t,rows)=>rows.length?'<h2 class="nearMonth">'+t+'</h2><div class="offerList">'+rows.join('')+'</div>':'';
  main.innerHTML=Find.button+'<div class="topline">'+branchControl()+'</div><section class="brief"><div><h1>'+esc(table[k][0])+' <bdi>'+esc(k)+'</bdi></h1>'+(p?'<p class="count">خصم '+p+'% على الأصناف اللي تحت</p>':'')+'<p class="giftDates">'+(offer?'متاح في أي يوم لحد '+until()+'، أو لحد نفاد الكمية.':some(b)?'':'مفيش عروض على البراند ده في فرع '+branches[branch]+' دلوقتي.')+'</p></div></section>'
   +Link.goneNote({products:b.all})
   +part('خصم على الصنف',b.singles.map(p=>row(p,cardId(p),plain(p),p.now,p.was,p.pack?'عرض <bdi>'+esc(p.pack)+'</bdi>':'')))
   +part('الباندل: علبة والتانية هدية',b.bundles.map(p=>row(p,cardId(p),p.mainName+' + '+p.giftName+' هدية',p.price,p.was,p.alone?'لوحده '+p.alone+' جنيه':'')))
   +part('تاريخ قريب بسعر خاص',b.near.map(p=>row(p,p.id,p.name,p.gift?p.price:p.now,p.was,'صلاحية '+expiry(p.exp))))
   +(offer?'<div class="brandCopy">'+copyButton(text(k,b),'نسخ كل عروض '+esc(table[k][0]))+'</div>':'')
   +(some(b)?'<h2 class="nearMonth">التصميمات والفيديوهات</h2><div class="items allGifts">'+[...b.singles,...b.bundles].map((p,i)=>product(p,i)).join('')+b.near.map((p,i)=>Near.cell(p,i+offer)).join('')+'</div>':'')
 }
 function click(d){
  if(d.offer==null)return false;
  const el=[...document.querySelectorAll('.product')].find(x=>x.dataset.code===d.offer&&!x.closest('[data-near]'))||[...document.querySelectorAll('[data-near]')].find(x=>x.dataset.near===d.offer);
  if(el){el.scrollIntoView({block:'start'});el.classList.add('found');setTimeout(()=>el.classList.remove('found'),4000)}
  return true
 }
 return {table,keys,names,card,show,click,offers,redraw:()=>show(slug(now)),list:()=>{const b=get(now);return [...b.all,...Near.open()]}}
})();
