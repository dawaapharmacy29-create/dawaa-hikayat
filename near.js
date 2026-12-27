'use strict';
// Near-expiry offers, their gift offers, the winter tips and the mama campaign, for one branch at a time.
const Near=(()=>{
 let all=[],tab='near',month='',term='',keep='';
 const tabs={near:'تاريخ قريب',gift:'هدايا',tip:'نصايح الشتا',mom:'في ضهرك يا ماما'};
 const ex=e=>+e.slice(5)+'/'+e.slice(0,4);
 const fold=s=>String(s||'').replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).toLowerCase().replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/چ/g,'ج');
 // Offers whose last selling day has passed are not shown at all.
 const mine=g=>all.filter(p=>p.group===g&&p.branches.includes(branch)&&!late(p)&&!(p.hold&&iso<=p.hold)).sort((a,b)=>(a.until||'').localeCompare(b.until||''));
 const list=()=>mine(tab).map(p=>p);
 function text(p){
  if(p.kind==='tip')return '❄️ شتا من غير جفاف\n'+p.headline+'\nالنصيحة في الصورتين. محتارة تختاري إيه؟ ابعتيلنا هنا.';
  if(p.code==='mom-0')return '💚 في ضهرك يا ماما\nهدية بيبي جوي مع حاجات البيبي.\nالكميات والمقاسات محدودة. ابعتيلنا هنا.';
  if(p.kind==='mom')return '💚 في ضهرك يا ماما\nاشتري '+p.mainName+' وخدي باكت بيبي جوي صغير هدية 🎁\nالاتنين بـ'+p.price+' جنيه بدل '+p.was+'.\nالكميات والمقاسات محدودة. ابعتيلنا هنا ونحجزهولك.';
  if(p.gift)return '⏳ آخر قطع بسعر خاص\nاشتري '+p.mainName+' وخد '+p.giftName+' هدية 🎁\nالاتنين بـ'+p.price+' جنيه بدل '+p.was+'.\nالصلاحية: '+p.mainName+' '+ex(p.exp)+'، والهدية '+ex(p.giftExp)+'.\nالكمية محدودة. ابعتلنا هنا ونحجزهولك.';
  return '⏳ آخر قطع بسعر خاص\n'+p.name+'\n'+(p.was?'بدل '+p.was+' بقى '+p.now:'السعر '+p.now)+' جنيه.\nالصلاحية '+ex(p.exp)+'.\nالكمية محدودة. ابعتلنا هنا ونحجزهولك.'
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
 const cell=(p,i)=>'<div class="nearCell" data-near="'+esc(p.id)+'">'+product({...p,review:note(p)},i).replace('</article>',copyButton(text(p),'نسخ النص')+'</article>')+'</div>';
 function draw(){
  messages=[];activeProducts=[];
  const base=mine(tab),here=base.filter(p=>!Link.out(p)),q=fold(term).trim().split(/\s+/).filter(Boolean);
  const months=[...new Set(here.map(p=>p.exp))].filter(Boolean).sort();
  if(month&&!months.includes(month))month='';
  const shown=here.filter(p=>q.length?q.every(w=>fold([p.name,p.en,p.code,p.gift,p.headline].join(' ')).includes(w)):!month||p.exp===month);
  let last='';
  $('nearMonths').innerHTML=tab==='near'?[['','كل الشهور'],...months.map(m=>[m,'شهر '+ar(+m.slice(5))])].map(([m,t])=>'<button data-month="'+m+'" aria-pressed="'+(m===month)+'">'+t+' <span>'+ar(m?here.filter(p=>p.exp===m).length:here.length)+'</span></button>').join(''):'';
  $('nearMonths').hidden=tab!=='near';
  $('nearList').innerHTML=shown.map((p,i)=>{let h='';if(tab==='near'&&p.exp!==last){last=p.exp;h='<h2 class="nearMonth">صلاحية <bdi>'+ex(p.exp)+'</bdi> <small>آخر يوم للبيع '+esc(shortDay(p.until))+'</small></h2>'}return h+cell(p,i)}).join('')||'<p class="allGone">مفيش حاجة هنا في فرع '+branches[branch]+'.</p>';
  $('nearGone').innerHTML=Link.goneNote({products:base})
 }
 function show(){
  const rule=tab==='near'||tab==='gift'?'<p class="nearRule">قول للعميل تاريخ الصلاحية قبل ما يدفع، وراجعه على العلبة نفسها. السعر للعلبة القريبة بس.</p>':'';
  main.innerHTML='<div class="topline">'+branchControl()+'</div><section class="brief"><div><h1>'+tabs[tab]+'</h1><p class="count">فرع '+branches[branch]+' · '+count(mine(tab).filter(p=>!Link.out(p)).length,'تصميم','تصميمات')+'</p></div></section><div class="nearTools"><div class="kinds" role="group" aria-label="القسم">'+Object.entries(tabs).map(([k,t])=>'<button data-near-tab="'+k+'" aria-pressed="'+(k===tab)+'">'+t+'</button>').join('')+'</div>'+rule+'<input id="nearFind" type="search" autocomplete="off" placeholder="ابحث باسم الصنف أو الكود" aria-label="ابحث في القسم"><div id="nearMonths" class="kinds" role="group" aria-label="شهر الصلاحية"></div></div><div id="nearGone"></div><div class="items allGifts" id="nearList"></div>';
  const i=$('nearFind');i.value=term;i.oninput=()=>{term=i.value;draw()};draw()
 }
 function click(d){
  if(d.nearTab){tab=d.nearTab;month='';term='';show();return true}
  if(d.month!=null){month=d.month;term='';$('nearFind').value='';draw();return true}
  return false
 }
 function goal(id){const p=all.find(p=>p.id===id);if(p){tab=p.group;month='';term=''}}
 return {set(v){all=v},get all(){return all},list,show,click,goal}
})();
