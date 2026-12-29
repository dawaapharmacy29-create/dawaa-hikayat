(()=>{
  'use strict';
  const names={shami:'الشامي',shukri:'شكري'};
  const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Africa/Cairo',dateStyle:'short'}).format(new Date());
  const dateText=(d,full=false)=>new Intl.DateTimeFormat('ar-EG',{timeZone:'Africa/Cairo',weekday:'long',day:'numeric',month:'long',...(full?{year:'numeric'}:{})}).format(new Date(d+'T12:00:00Z'));
  const num=n=>Number(n).toLocaleString('ar-EG',{maximumFractionDigits:2});
  const money=v=>num(v)+' ج.م';
  const price=p=>p.gift?p.price:p.now;
  const title=p=>p.mainName||p.headline||String(p.name||p.code).replace(/ - [A-Z& .-]+$/,'');
  const fold=x=>String(x??'').toLowerCase().replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[\u064B-\u065F\u0640]/g,'');
  const parts=p=>p.items||[p];
  const codes=p=>parts(p).flatMap(q=>[q.code,q.gift].filter(Boolean).map(String));
  const match=(p,term)=>{const words=fold([p.code,p.ref,p.name,p.headline,p.why,...parts(p).flatMap(q=>[q.name,q.mainName,q.giftName,q.code,q.gift,q.en])].join(' '));return fold(term).trim().split(/\s+/).every(w=>words.includes(w))};
  const sellable=p=>!p.info&&p.kind!=='new'&&(price(p)>0||p.items?.length>0);
  const available=(p,date,out)=>[p,...parts(p)].every(q=>(!q.hold||date>q.hold)&&(!q.until||q.until>=date)&&(!q.exp||q.exp>=date.slice(0,7))&&(!q.giftExp||q.giftExp>=date.slice(0,7)))&&!codes(p).some(c=>out.has(c));
  const priceReview=p=>p.code==='74706'&&!p.gift&&p.now!==375;
  const group=p=>{
    const t=fold(p.name);
    if(/شمس|spf/.test(t))return 'sun';
    if(/رول|استيك|ستيك|عرق/.test(t))return 'body';
    if(/شعر|شامبو|كابيكسي|تويست|فروه/.test(t))return 'hair';
    if(/غسول|تنظيف/.test(t))return 'wash';
    return 'skin';
  };
  function arrange(rows){
    // Keep covers, services and prescription notices in place. Move testimonials after the offers.
    const pool=rows.filter(sellable).sort((a,b)=>{
      const tier=p=>priceReview(p)?4:p.items?3:p.gift?2:price(p)<=300?0:price(p)>600?3:1;
      return tier(a)-tier(b)||(price(a)||0)-(price(b)||0)||a.position-b.position;
    });
    if(!pool.length)return rows;
    const sorted=[];
    while(pool.length){
      const next=pool.findIndex(p=>!sorted.length||group(p)!==group(sorted.at(-1))&&!!p.gift===!!pool[0].gift&&!priceReview(p)&&!p.items&&price(p)<=Math.max(600,price(pool[0])));
      sorted.push(pool.splice(Math.max(0,next),1)[0]);
    }
    sorted.push(...rows.filter(p=>p.kind==='review'));
    return rows.map(p=>sellable(p)||p.kind==='review'?sorted.shift():p);
  }
  function batches(day,branch,order,out,asOf){
    let serial=0;
    const entries=day.branches[branch].batches.map((t,i)=>{
      const all=t.products.map((p,k)=>({...p,position:k,ref:(branch==='shami'?'M':'K')+day.date.slice(8)+String(++serial).padStart(2,'0'),batch:i}));
      const main=all.filter(p=>!p.spare), spare=all.filter(p=>p.spare&&available(p,asOf,out));
      const slots=main.map(p=>available(p,asOf,out)?p:null),used=new Set(slots.filter(Boolean).flatMap(codes));
      for(const dedicated of [true,false])main.forEach((q,j)=>{
        if(slots[j]||q.info||q.kind==='new')return;
        const swap=spare.find(p=>(dedicated?p.instead===q.code+'+'+q.gift:!p.instead)&&codes(p).every(c=>!used.has(c)));
        if(swap){slots[j]={...swap,replaced:title(q)};codes(swap).forEach(c=>used.add(c))}
      });
      const live=slots.filter(Boolean);
      return {time:t.time,rows:order==='smart'?arrange(live):live,all,removed:main.filter((p,k)=>slots[k]?.ref!==p.ref)};
    });
    return entries;
  }
  function assets(rows){
    const files=new Map();
    for(const p of rows){
      if(p.reel?.file)files.set(p.reel.file,files.get(p.reel.file)||p.ref);
      if(!p.reel?.duo&&p.design)files.set(p.design,files.get(p.design)||p.ref);
    }
    return Array.from(files,([path,ref],i)=>({path,ref,name:String(i+1).padStart(2,'0')+'-'+ref+'-'+path.split('/').pop()}));
  }
  function line(p){
    let label=title(p);
    if(p.gift)label+=' + '+p.giftName+' هدية';
    if(p.pack)label+=' (عرض '+p.pack+')';
    if(price(p)>0)label+=' بـ'+money(price(p))+(p.was>price(p)?' بدل '+money(p.was):'');
    if(p.exp)label+=' · صلاحية '+p.exp;
    if(p.giftExp)label+=' · صلاحية الهدية '+p.giftExp;
    if(p.until)label+=' · آخر يوم '+dateText(p.until,true);
    return label;
  }
  function reply(p,branch){
    const ask='ابعتلنا «'+p.ref+'»'+(p.items?' واسم الصنف':'')+' ونأكدلك التوفر في فرع '+names[branch]+' 💚';
    if(!sellable(p))return (p.cap||title(p))+(p.kind==='new'?'\nالصرف بروشتة الطبيب.':'')+'\nللاستفسار ابعتلنا «'+p.ref+'»';
    return [p.why,parts(p).map(line).join('\n'),ask].filter(Boolean).join('\n');
  }
  window.Offers={names,today,dateText,num,money,price,title,fold,parts,codes,match,sellable,available,priceReview,batches,assets,line,reply};
})();
