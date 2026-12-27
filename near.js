'use strict';
// Near-expiry offers, their gift offers, the winter tips and the mama campaign, for one branch at a time.
const Near=(()=>{
 let all=[],tab='near',month='',term='',cat='',group='';
 const tabs={near:'تاريخ قريب',gift:'هدايا',tip:'نصايح الشتا',mom:'في ضهرك يا ماما'};
 const ex=e=>+e.slice(5)+'/'+e.slice(0,4);
 const fold=s=>String(s||'').replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).toLowerCase().replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/چ/g,'ج');
 // Offers whose last selling day has passed are not shown at all.
 const held=p=>!!p.hold&&iso<=p.hold;
 const mine=g=>all.filter(p=>p.group===g&&p.branches.includes(branch)&&!late(p)&&!held(p)).sort((a,b)=>(a.until||'').localeCompare(b.until||''));
 const list=()=>tab==='near'?[...mine('near'),...mine('gift')]:mine(tab);
 // Near-expiry offers a customer can take today, with and without a gift.
 const open=()=>[...mine('near'),...mine('gift')];
 // Boxes in the branch's stock file that have no near-expiry offer: name, month and type only.
 function plainList(){
  const has=new Set(all.filter(p=>p.branches.includes(branch)).flatMap(p=>[p.key,p.giftKey]));
  return Link.near().filter(x=>!has.has(x.code+'@'+x.exp))
 }
 const words=p=>fold([p.name,p.en,p.code,p.gift,p.headline,p.cat?Cats.words(p.cat):''].join(' '));
 const match=(t,q)=>q.every(w=>t.includes(w)||(w.length>4&&w.startsWith('ال')&&t.includes(w.slice(2))));
 const plainRow=x=>'<li><span><bdi>'+esc(x.name)+'</bdi><small>كود <bdi>'+esc(x.code)+'</bdi>'+(Brand.offers().some(p=>!p.gift&&p.code===x.code)?' · عليه عرض السنة الجديدة':'')+'</small></span><b>'+expiry(x.exp)+'</b></li>';
 function text(p){
  if(p.kind==='tip')return '❄️ شتا من غير جفاف\n'+p.headline+'\nالنصيحة في الصورتين. محتارة تختاري إيه؟ ابعتيلنا هنا.';
  if(p.code==='mom-0')return '💚 في ضهرك يا ماما\nهدية بيبي جوي مع حاجات البيبي.\nالكميات والمقاسات محدودة. ابعتيلنا هنا.';
  if(p.kind==='mom')return '💚 في ضهرك يا ماما\nاشتري '+p.mainName+' وخدي باكت بيبي جوي صغير هدية 🎁\nالاتنين بـ'+p.price+' جنيه بدل '+p.was+'.\nالكميات والمقاسات محدودة. ابعتيلنا هنا ونحجزهولك.';
  if(p.gift)return '⏳ آخر قطع بسعر خاص\nاشتري '+p.mainName+' وخد '+p.giftName+' هدية 🎁\nالاتنين بـ'+p.price+' جنيه بدل '+p.was+'.\nالصلاحية: '+p.mainName+' '+ex(p.exp)+'، والهدية '+ex(p.giftExp)+'.\nالكمية محدودة. ابعتلنا هنا ونحجزهولك.';
  return '⏳ آخر قطع'+(p.was?' بسعر خاص':'')+'\n'+p.name+'\n'+(p.was?'بدل '+p.was+' بقى '+p.now:'السعر '+p.now)+' جنيه.\nالصلاحية '+ex(p.exp)+'.\nالكمية محدودة. ابعتلنا هنا ونحجزهولك.'
 }
 function note(p){
  const n=[];
  if(p.kind==='tip'&&p.part===1)n.push('نزّل الصورتين ورا بعض.');
  if(p.kind==='tip'&&p.part===2)n.push('اتأكد إن الأصناف التلاتة موجودة في الفرع قبل ما تنزّلها.');
  if(p.site?.includes(branch))n.push('السعر ده للعلبة القريبة بس. الصنف ليه سعر تاني في عروض الموقع، فما تنزّلش الاتنين في نفس اليوم.');
  if(p.alt)n.push(p.gift?'الصنف ده عليه عرض خصم كمان. العميل ياخد عرض واحد بس.':'الصنف ده عليه عرض هدية كمان. العميل ياخد عرض واحد بس.');
  if(p.code==='mom-0')n.push('دي افتتاح الحملة، تنزل الأول.');
  else if(p.kind==='mom')n.push('اتأكد من مقاس الحفاضات الموجود الأول.');
  return n.join(' ')
 }
 const cell=(p,i)=>p.group==='near'||p.group==='gift'?'<div class="nearCell" data-near="'+esc(p.id)+'">'+tidy({...p,review:note(p)},text(p))+'</div>':'<div class="nearCell" data-near="'+esc(p.id)+'">'+product({...p,review:note(p)},i).replace('</article>',copyButton(text(p),'نسخ النص')+'</article>')+'</div>';
 function draw(){
  messages=[];activeProducts=[];
  const near=tab==='near',base=near?open():mine(tab),here=base.filter(p=>!Link.out(p)),q=fold(term).trim().split(/\s+/).filter(Boolean),stock=near?plainList():[];
  const months=[...new Set([...here,...stock].map(p=>p.exp))].filter(Boolean).sort();
  if(month&&!months.includes(month))month='';
  const ok=p=>(!month||p.exp===month)&&(q.length?match(words(p),q):(!group||Cats.group(p.cat)===group)&&(!cat||p.cat===cat));
  const inMonth=p=>!month||p.exp===month,n=f=>ar(here.filter(f).length+stock.filter(f).length);
  const chip=(k,v,on,t,num)=>'<button data-'+k+'="'+v+'" aria-pressed="'+on+'">'+t+' <span>'+num+'</span></button>';
  $('nearGroups').hidden=$('nearCats').hidden=$('nearMonths').hidden=!near;
  if(near){
   $('nearGroups').innerHTML=chip('ngroup','',!group,'كل الأنواع',n(inMonth))+Object.entries(Cats.groups).map(([k,g])=>chip('ngroup',k,group===k,g[0],n(p=>inMonth(p)&&Cats.group(p.cat)===k))).join('');
   const cs=Cats.order.filter(c=>group&&Cats.group(c)===group&&(c===cat||[...here,...stock].some(p=>p.cat===c&&inMonth(p))));
   $('nearCats').hidden=!cs.length;
   $('nearCats').innerHTML=cs.map(c=>chip('ncat',c,cat===c,Cats.label(c),n(p=>inMonth(p)&&p.cat===c))).join('');
   $('nearMonths').innerHTML=chip('month','',!month,'كل الشهور',ar(here.length+stock.length))+months.map(m=>chip('month',m,m===month,'شهر '+ar(+m.slice(5)),n(p=>p.exp===m))).join('');
  }
  const sorted=near?here.filter(ok).sort((a,b)=>Cats.rank(a.cat)-Cats.rank(b.cat)||a.exp.localeCompare(b.exp)):here.filter(p=>!q.length||match(words(p),q)),rest=stock.filter(ok);
  let last='';
  $('nearList').className=near||tab==='gift'?'tidyList':'items allGifts';
  $('nearList').innerHTML=sorted.map((p,i)=>{let h='';if(near&&p.cat!==last){last=p.cat;h='<h2 class="nearMonth">'+Cats.label(p.cat)+' <small>'+count(sorted.filter(x=>x.cat===p.cat).length,'عرض','عروض')+'</small></h2>'}return h+cell(p,i)}).join('')||(rest.length?'':'<p class="allGone">'+(near&&(group==='med'||q.length)&&!Link.linked()?'افتح الموقع من لينك الفرع عشان تظهر الأصناف اللي لسه من غير عرض.':'مفيش حاجة هنا في فرع '+branches[branch]+'.')+'</p>');
  $('nearPlain').innerHTML=rest.length?'<details class="moreBox"'+(group||cat||month||q.length?' open':'')+'><summary>'+icon('date')+'تاريخها قريب ومن غير عرض <span>'+ar(rest.length)+'</span></summary><p>السعر العادي. ما تقولش للعميل على خصم. راجع التاريخ على العلبة.</p>'+Cats.order.filter(c=>rest.some(x=>x.cat===c)).map(c=>'<h3>'+Cats.label(c)+'</h3><ul class="plainList">'+rest.filter(x=>x.cat===c).map(plainRow).join('')+'</ul>').join('')+'</details>':'';
  $('nearGone').innerHTML=Link.goneNote({products:base})
 }
 function show(){
  const rule=tab==='near'||tab==='gift'?'<p class="nearRule">قول للعميل تاريخ الصلاحية قبل ما يدفع، وراجعه على العلبة نفسها. السعر للعلبة القريبة بس.</p>':'';
  main.innerHTML='<div class="topline">'+branchControl()+'</div><section class="brief"><div><h1>'+tabs[tab]+'</h1><p class="count">فرع '+branches[branch]+' · '+count(list().filter(p=>!Link.out(p)).length,'تصميم','تصميمات')+'</p></div></section><div class="nearTools"><div class="kinds" role="group" aria-label="القسم">'+Object.entries(tabs).map(([k,t])=>'<button data-near-tab="'+k+'" aria-pressed="'+(k===tab)+'">'+t+'</button>').join('')+'</div>'+rule+'<input id="nearFind" type="search" autocomplete="off" placeholder="اسم أو كود أو نوع: أوميجا، كحة، شعر" aria-label="ابحث في القسم"><div id="nearGroups" class="kinds" role="group" aria-label="النوع"></div><div id="nearCats" class="kinds small" role="group" aria-label="التصنيف"></div><div id="nearMonths" class="kinds small" role="group" aria-label="شهر الصلاحية"></div></div><div id="nearGone"></div><div class="items allGifts" id="nearList"></div><div id="nearPlain"></div>';
  const i=$('nearFind');i.value=term;i.oninput=()=>{term=i.value;draw()};draw()
 }
 function click(d){
  if(d.nearTab){tab=d.nearTab;month=term=cat=group='';show();return true}
  if(d.ngroup!=null){group=d.ngroup;cat=term='';$('nearFind').value='';draw();return true}
  if(d.ncat!=null){cat=cat===d.ncat?'':d.ncat;term='';$('nearFind').value='';draw();return true}
  if(d.month!=null){month=d.month;draw();return true}
  return false
 }
 function goal(id){const p=all.find(p=>p.id===id);if(p){tab=p.group;month=term=cat=group=''}}
 function pick(c){tab='near';month=term='';group=c[0]==='@'?c.slice(1):Cats.group(c);cat=c[0]==='@'?'':c}
 return {set(v){all=v},get all(){return all},list,show,click,goal,pick,open,held,plainList,plainRow,cell,words,fold}
})();
