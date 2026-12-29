'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const {branches,schedule,iso,pretty,num,price,offer,keys,parse,score}=Campaign;
 const art=window.DawaaDrafts;
 const storageKey='dawaa-campaign-dec29-v1';
 const groups=Object.keys(branches);
 const okDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&s>='2026-12-29'&&s<='2027-12-29'&&iso(s,0)===s;
 const empty=()=>({version:1,start:'2026-12-30',rates:{},records:{}});
 function validate(raw){
   const v=JSON.parse(raw),data=empty();
   if(v?.version!==1||!okDate(v.start)||!v.rates||!v.records)throw Error();
   data.start=v.start;
   for(const [k,n] of Object.entries(v.rates)){
     if(!/^\d{5}$/.test(k)||![30,40].includes(n))throw Error();
     data.rates[k]=n;
   }
   for(const [k,values] of Object.entries(v.records)){
     if(!/^(shukri|shami)\/202[67]-\d\d-\d\d\/\d{5}\/(30|40)$/.test(k)||typeof values!=='object'||!values)throw Error();
     const row={};
     for(const [field,value] of Object.entries(values)){
       if(!keys.includes(field)||field==='cost'||typeof value!=='string'||Number.isNaN(parse(value,field)))throw Error();
       row[field]=value;
     }
     data.records[k]=row;
   }
   return data;
 }
 let data=empty(),branch='shukri',day=0,rate,serial=0,url,job,timer;
 const costs=new Map();
 try{const str=localStorage.getItem(storageKey);if(str)data=validate(str)}catch{$('stored').textContent='راجع ملف النتائج. تعذّر استعادة الأرقام المحلية.'}
 const persist=()=>{
   try{localStorage.setItem(storageKey,JSON.stringify(data));$('stored').textContent='اتحفظت الخطة والأرقام محليًا من غير التكلفة. سيب المجهول فاضي.'}
   catch{$('stored').textContent='تعذّر الحفظ المحلي. نزّل نسخة النتائج قبل الخروج.'}
 };
 function notify(s){clearTimeout(timer);$('notice').textContent=s;timer=setTimeout(()=>$('notice').textContent='',4100)}
 const planned=(b,i)=>offer(b,i,art.items,data.start,data.rates[schedule[b][i][0]]);
 const selected=()=>offer(branch,day,art.items,data.start,rate??planned(branch,day).rate);
 const recordKey=o=>[o.branch,o.date,o.p.code,o.rate].join('/');
 const costKey=o=>o.branch+'/'+o.p.code;
 const row=o=>({...data.records[recordKey(o)],cost:costs.get(costKey(o))});
 const currency=v=>v==null?'—':num(v)+' ج.م';
 const count=v=>v==null?'—':num(v);
 function dialog(question,act){
   $('question').textContent=question;
   $('ok').onclick=()=>{$('confirm').close();act()};
   $('cancel').onclick=()=>$('confirm').close();
   $('confirm').showModal();
 }
 function download(blob,name){
   const a=document.createElement('a'),u=URL.createObjectURL(blob);
   a.href=u;a.download=name;document.body.append(a);a.click();a.remove();
   setTimeout(()=>URL.revokeObjectURL(u),45000);
 }
 function paint(o){return art.render(o.p,o.rate,{branch:branches[o.branch],day:o.day,ref:o.ref})}
 const dayLabels=['اليوم الأول','اليوم التاني','اليوم التالت'];
 function render(){
   const o=selected(),p=o.p,chosen=planned(branch,day).rate===o.rate;
   const id=++serial;
   $('start').value=data.start;
   document.querySelectorAll('[data-branch]').forEach(t=>t.setAttribute('aria-pressed',t.dataset.branch===branch));
   document.querySelectorAll('[data-rate]').forEach(t=>t.setAttribute('aria-pressed',+t.dataset.rate===o.rate));
   $('days').replaceChildren();
   for(let i=0;i<3;i++){
     const x=planned(branch,i),b=document.createElement('button');
     b.setAttribute('aria-pressed',i===day);
     b.innerHTML='<span>'+dayLabels[i]+' · '+x.day+'</span><strong>'+x.p.name+'</strong><em>'+num(x.rate)+'٪</em><b>'+currency(x.sale)+'</b>';
     b.onclick=()=>{day=i;rate=null;render()};$('days').append(b);
   }
   $('day').textContent=o.day+' · '+branches[branch];
   $('sku').textContent='كود الصنف '+p.code;
   $('product').textContent=p.lines.join(' ')+' '+p.size;
   $('price').innerHTML='<strong>'+currency(o.sale)+'</strong><del>'+currency(p.base)+'</del><span>وفّر '+currency(p.base-o.sale)+'</span>';
   $('mode').textContent=chosen?'النسبة المختارة في مسودات اليوم':'معاينة بديلة فقط. الملف المجمع فيه النسبة المختارة.';
   $('choose').disabled=chosen;
   $('choose').textContent=chosen?'ضمن الخطة':'اختيار النسبة للخطة';
   $('ref').textContent=o.ref;
   $('copy').textContent=o.text;
   $('hint').textContent=(branch==='shami'&&day!==1?'معلّق لمراجعة التكلفة والرصيد. ':'')+p.hint;
   $('preview').disabled=$('save').disabled=true;
   $('photo').hidden=true;$('loading').hidden=false;$('loading').textContent='بنجهّز التصميم…';
   job=paint(o);
   job.then(async blob=>{
     if(id!==serial)return;
     if(url)URL.revokeObjectURL(url);
     url=URL.createObjectURL(blob);
     $('photo').src=url;$('photo').alt=p.name+' · '+o.ref;
     await $('photo').decode();if(id!==serial)return;
     $('photo').hidden=false;$('loading').hidden=true;$('save').disabled=$('preview').disabled=false;
   }).catch(()=>{if(id===serial)$('loading').textContent='تعذّر التحقق من الصورة الأصلية. راجع ملف العبوة.'});
   $('who').textContent=branches[branch]+' · '+o.day+' · '+p.name+' · '+num(o.rate)+'٪';
   $('instructions').textContent='قارن نفس الصنف والفرع والمدة بعرض سابق بخصم ٢٠٪ بسعر '+currency(price(p.base,20))+'. احسب بس فواتير الردود المؤكدة بعد المرتجعات. لو مفيش فترة مماثلة، سيب المقارنة فاضية.';
   $('cost').value=costs.get(costKey(o))||'';
   const labels={views:'المشاهدات',replies:'عملاء ردّوا',bills:'الفواتير',units:'العبوات',beforeViews:'مشاهدات السابق',beforeBills:'فواتير السابق',beforeUnits:'عبوات السابق'};
   $('fields').replaceChildren();
   const values=row(o);
   for(const [k,label] of Object.entries(labels)){
     const l=document.createElement('label'),input=document.createElement('input');
     input.inputMode='numeric';input.maxLength=8;input.value=values[k]||'';input.placeholder='—';input.autocomplete='off';input.dataset.field=k;
     input.oninput=()=>{
       const value=input.value;
       input.setCustomValidity(Number.isNaN(parse(value,k))?'أدخل عدد صحيح أو اتركه فارغًا':'');
       if(!input.validity.valid){$('score').textContent='اكتب أرقام صحيحة. القيمة دي ما اتحفظتش.';return}
       const rec=data.records[recordKey(o)]??={};rec[k]=value;persist();calculate();
     };
     l.append(label,input);$('fields').append(l);
   }
   calculate();
 }
 function calculate(){
   const o=selected(),values=row(o),s=score(values,o);
   const cost=parse(values.cost,'cost'),gross=cost===null?null:o.sale-cost;
   $('margin').className=gross!==null&&gross<=0?'bad':'';
   $('margin').textContent=cost===null?'أدخل التكلفة عشان تعرف مجمل الربح للعبوة والكمية المطلوبة لتعويض الخصم.':
     Number.isNaN(cost)?'راجع قيمة التكلفة.':gross<=0?'أوقف العرض. سعر البيع عند التكلفة أو أقل. الفرق '+currency(gross)+' للعبوة.':
     'مجمل ربح العبوة '+currency(gross)+'. للحفاظ على مجمل ربح خصم ٢٠٪، محتاج تبيع '+num((price(o.p.base,20)-cost)/gross)+' ضعف الكمية.';
   $('choose').disabled=planned(branch,day).rate===o.rate||(gross!==null&&!(gross>0));
   if(s.error){$('score').textContent=s.error;return}
   const line=(t,a,b,fn=currency)=>'<span>'+t+'</span><b>'+fn(a)+'</b><b>'+fn(b)+'</b>';
   const delta=(v)=>v==null?'—':(v>0?'+':'')+currency(v);
   $('score').innerHTML='<div class="matrix"><strong>لكل ١٠٠ مشاهدة</strong><strong>السابق</strong><strong>التجربة</strong>'+
     line('الفواتير',s.prior.invoiceRate,s.actual.invoiceRate,count)+line('قيمة المبيعات',s.prior.salesRate,s.actual.salesRate)+line('مجمل الربح',s.prior.profitRate,s.actual.profitRate)+'</div>'+
     '<p>فرق المبيعات '+delta(s.salesDelta)+' &nbsp; · &nbsp; فرق مجمل الربح '+delta(s.profitDelta)+'</p>'+
     '<small>ردود التجربة لكل ١٠٠ مشاهدة '+count(s.replyRate)+' · إجمالي بيع الصنف '+currency(s.actual.revenue)+'</small>';
 }
 $('cost').oninput=()=>{costs.set(costKey(selected()),$('cost').value);calculate()};
 $('branches').onclick=e=>{if(e.target.dataset.branch){branch=e.target.dataset.branch;rate=null;render()}};
 $('rates').onclick=e=>{if(e.target.dataset.rate){rate=+e.target.dataset.rate;render()}};
 $('choose').onclick=()=>{
   const o=selected(),matching=groups.filter(b=>schedule[b].some(([sku])=>sku===o.p.code));
   const loss=matching.some(b=>{const c=parse(costs.get(b+'/'+o.p.code),'cost');return c!=null&&!(o.sale>c)});
   if(loss)return notify('راجع تكلفة الصنف في الفرعين قبل اختيار الخصم.');
   dialog('تثبت خصم '+num(o.rate)+'٪ في المسودة '+(matching.length>1?'للفرعين بنفس السعر':'لفرع '+branches[branch])+'؟ نتائج كل نسبة هتفضل منفصلة.',()=>{
     data.rates[o.p.code]=o.rate;rate=null;persist();render();
   });
 };
 $('start').onchange=()=>{
   const d=$('start').value;
   if(!okDate(d)){$('start').value=data.start;return notify('اختار تاريخ ضمن الفترة المتاحة.')}
   data.start=d;rate=null;persist();render();
 };
 $('preview').onclick=()=>{$('big').src=url;$('zoom').showModal()};
 $('close').onclick=()=>$('zoom').close();
 $('zoom').onclick=e=>{if(e.target===$('zoom'))$('zoom').close()};
 $('save').onclick=async()=>{const o=selected();try{download(await job,'Dawaa-'+o.ref+'-'+o.p.code+'-draft.jpg')}catch{notify('تعذر تنزيل المسودة.')}};
 $('archive').onclick=async()=>{
   const btn=$('archive'),title=btn.textContent,zip=storyZip(),start=data.start;
   const list=groups.flatMap(b=>schedule[b].map((_,i)=>planned(b,i)));
   const lines=['مسودات للمراجعة فقط. راجع التكلفة والسعر والرصيد والصلاحية في الفرع. لا تجمع العرض مع أي هدية أو خصم.'];
   btn.disabled=true;
   try{
     let n=0;
     for(const o of list){
       btn.textContent='تجهيز '+num(++n)+' من ٦';
       const name=o.branch+'-'+o.date+'-'+o.ref+'-'+o.p.code;
       const blob=await paint(o);
       zip.add(name+'-draft.jpg',new Uint8Array(await blob.arrayBuffer()));
       lines.push([o.date+' · فرع '+branches[o.branch]+' · ١١ صباحًا · '+o.p.code,o.text].join('\r\n'));
     }
     zip.add('captions-draft.txt',new TextEncoder().encode('\uFEFF'+lines.join('\r\n\r\n')));
     download(zip.blob(),'Dawaa-3-days-'+start+'-drafts.zip');
     notify('اتجهزت ٦ مسودات ونصوصها للمراجعة.');
   }catch{notify('تعذر تجهيز كل الصور. مفيش ملف ناقص اتنزّل.')}
   finally{btn.disabled=false;btn.textContent=title}
 };
 $('export').onclick=()=>download(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),'Dawaa-review-'+data.start+'.json');
 $('import').onclick=()=>$('file').click();
 $('file').onchange=async()=>{
   const file=$('file').files[0];if(!file)return;$('file').value='';
   try{
     if(file.size>2000000)throw Error();
     const next=validate(await file.text());
     dialog('استيراد الخطة والنتائج؟ هنحتفظ بالسجلات الأخرى ونستبدل أي سجل بنفس الفرع واليوم والصنف والخصم.',()=>{
       next.records={...data.records,...next.records};data=next;rate=null;persist();render();
     });
   }catch{notify('ملف غير صالح. استخدم ملف نتائج حملة ٣ أيام.')}
 };
 // Build a small, standalone source bundle from static public assets only.
 $('source').onclick=async()=>{
   const button=$('source'),title=button.textContent,zip=storyZip();
   button.disabled=true;
   const assets=['campaign.html','campaign-plan.js','campaign.css','campaign.js','forty.js','fonts.css','zip.js','art/dawaa.png','art/forty.png','fonts/LICENSE.txt',
     ...['arabic','latin'].flatMap(f=>[400,500,700,800].map(w=>'fonts/'+f+w+'.woff2')),
     ...[...new Set(Object.values(schedule).flat().map(([sku])=>sku))].map(s=>'designs/nx-'+s+'.webp')];
   const encode=s=>new TextEncoder().encode(s);
   try{
     for(const [i,f] of assets.entries()){
       button.textContent='تجهيز الملفات '+num(i+1)+' من '+num(assets.length);
       const r=await fetch(f);if(!r.ok)throw Error();
       const bytes=new Uint8Array(await r.arrayBuffer());
       if(f==='campaign.html'){
         const page=new TextDecoder().decode(bytes).replace(/<nav[\s\S]*?<\/nav>/,'<nav><b>حملة ٣ أيام</b></nav>');
         zip.add('campaign.html',encode(page));
         zip.add('index.html',encode('<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=campaign.html"><a href="campaign.html">حملة دواء</a>'));
       }else{
         if(new TextDecoder().decode(bytes.slice(0,40)).toLowerCase().includes('<!doctype html'))throw Error();
         zip.add(f,bytes);
       }
     }
     zip.add('README.md',encode('# حملة دواء\n\nافتح المجلد بأداة التعديل وشغّل python -m http.server 8080 --bind 127.0.0.1 ثم افتح http://127.0.0.1:8080/ في المتصفح. استخدم HTTPS للاستضافة.\n\nالخطة في campaign-plan.js والتصميم في forty.js والواجهة في campaign.html وcampaign.css والتفاعل في campaign.js. النسخة تخص الحملة فقط وتشمل الإعدادات الافتراضية. احفظ نتائجك وتعديلاتك من زر حفظ نتائج الفرعين واستوردها محليًا. لا ترفع ملف النتائج إلى GitHub.\n'));
     download(zip.blob(),'Dawaa-Campaign-Source.zip');notify('اتجهزت ملفات البرمجة بالإعدادات الافتراضية، من غير تكلفة أو نتائج.');
   }catch{notify('تعذّر تجهيز الملفات. افتح فرع التجربة على GitHub.')}
   finally{button.disabled=false;button.textContent=title}
 };
 render();
})();
