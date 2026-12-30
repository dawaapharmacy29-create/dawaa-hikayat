(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const items=[["83539","شامبو كابيكسي",320,"شامبو ضد القشرة ٢٥٠ مل. راجع توافر العبوة وسعرها قبل اعتماد العرض."],["81043","سورالون سيكا",295,"العرض للعبوة الزرقاء ٦٠ مل. راجع مطابقة العبوة قبل إرفاق أي فيديو."],["76213","سيروم الرموش",550,"العرض يخص العبوة المُسعّرة بـ٥٥٠ جنيه فقط."],["78033","ريتينول فاكيشن",450,"مسودة لتشغيلة يونيو ٢٠٢٧. العرض موقوف حتى ١٠ يناير ٢٠٢٧ شاملًا."],["74258","غسول سيبيو",295,"العرض على الغسول بمفرده، من غير باكدج أو هدية إضافية."]].map(([code,name,base,hint])=>({code,name,base,hint}));
 const variants={A:{rate:40,label:'خصم ٤٠٪'},B:{rate:40,label:'التوفير بالجنيه'},C:{rate:20,label:'خصم ٢٠٪'}};
 const amount=(p,v)=>Math.round(p.base*(100-variants[v].rate))/100;
 const num=x=>x.toLocaleString('ar-EG',{maximumFractionDigits:2});
 const records=new Map();
 let item=items[0],mode='words';
 const names={words:['النسبة','التوفير'],price:['٢٠٪','٤٠٪']};
 const gallery=new Map([...document.querySelectorAll('figure[data-id]')].map(el=>[el.dataset.id+el.dataset.variant,el.querySelector('.photo')]));
 const picture=(p,v)=>v==='C'?'gallery/'+p.code+'-C-20-draft.jpg':gallery.get(p.code+v).getAttribute('href');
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

 function render(){
   const p=item;
   $('title').textContent=p.name+' · '+num(p.base)+' جنيه';
   $('warning').textContent=p.hint;
   $('method').textContent=mode==='words'?'السعر واحد. جرّب كل عنوان مع مجموعة مختلفة بنفس التوقيت، أو في يومين متشابهين مع تثبيت ترتيب الاستوري.':'نفس التصميم ونفس الصنف. ثبّت التوقيت والكمية المتاحة وقارن مجمل الربح لكل ١٠٠ مشاهدة. ما تجمعش الخصم مع عرض تاني.';
   document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));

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

   keys().forEach((v,i)=>{
     const box=document.createElement('div'),link=document.createElement('a'),img=document.createElement('img');
     box.textContent=names[mode][i]+' · '+num(amount(p,v))+' ج';
     link.className='photo';link.href=picture(p,v);link.setAttribute('aria-label','تكبير '+names[mode][i]);
     img.src=link.href;img.width=1080;img.height=1920;img.alt=p.name+' · '+variants[v].label;
     link.append(img);box.append(link);$('pair').append(box);
   });
 }
 document.addEventListener('click',e=>{
   const link=e.target.closest('a.photo');
   if(!link||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||typeof $('zoom').showModal!=='function')return;
   e.preventDefault();
   const label=link.querySelector('img').alt;
   $('caption').textContent=label.split(/[،·]/)[0].trim();
   $('hold').hidden=!link.href.includes('/78033-');
   $('big').src=link.href;$('big').alt=label;
   $('single').href=link.href;$('single').download=link.href.split('/').pop();
   $('zoom').showModal();
 });
 $('close').onclick=()=>$('zoom').close();
 $('zoom').onclick=e=>{if(e.target===$('zoom'))$('zoom').close()};
 $('item').onchange=e=>{item=items.find(p=>p.code===e.target.value)||items[0];render()};
 $('mode').onclick=e=>{if(e.target.dataset.mode){mode=e.target.dataset.mode;render()}};
 $('compare').hidden=false;
 $('compare').ontoggle=()=>{if($('compare').open){item=items.find(p=>p.code===$('item').value)||items[0];render()}};
 if($('compare').open)render();
})();
