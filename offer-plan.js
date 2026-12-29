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
    if(/رموش|حواجب/.test(t))return 'lashes';
    if(/شمس|spf/.test(t))return 'sun';
    if(/رول|استيك|ستيك|عرق/.test(t))return 'body';
    if(/شعر|شامبو|كابيكسي|تويست|فروه/.test(t))return 'hair';
    if(/غسول|تنظيف/.test(t))return 'wash';
    return 'skin';
  };

  // Only use verified art, product, bundle and price combinations for the full campaign layout.
  const editions={
    'nx-70509.webp':['70509',144,180,'','غسول واحد للوش والجسم','ستارفيل وايتننج  •  ٢٠٠ مل',115],
    'ny-shami-C-deal.webp':['80633',320,570,'80630','الغسول علينا','كريم الأرز د. إلفيش + غسول سيكا هدية',115],
    'ny-shami-D.webp':['81010',550,775,'75949','يوم العناية بشعرك','زيوت تويست آند جو + ماسك هدية',108],
    'ny-shukri-F.webp':['75605',220,null,'pack','واحد للبيت وواحد للشنطة','رول أون ستارفيل  •  التانية بنص السعر',108],
    'ny-shukri-C-deal.webp':['77588',550,1025,'77587','السيروم التاني هدية','هيالورونيك فاكيشن + فيتامين سي هدية',115],
    'nx-76213.webp':['76213',440,550,'','لرموشك وحواجبك','سيروم كابيكسي  •  ١٠ مل',108]
  };
  function edition(p){
    const v=editions[p.design?.split('/').pop()];
    if(!v||!sellable(p)||p.items||p.code!==v[0]||price(p)!==v[1]||(p.was??null)!==v[2]||p.exp||p.giftExp||p.until||p.review)return null;
    const kind=p.pack?'pack':p.gift||'';
    if(v[3]!==kind||p.pack&&p.pack.replace(/\s/g,'')!=='1+50%')return null;
    return {hook:v[4],subtitle:v[5],arch:v[6]};
  }
  const saving=p=>price(p)>0&&p.was>price(p)?Math.round(100*(p.was-price(p)))/100:null;
  const double=p=>p.pack?.replace(/\s/g,'')==='1+50%';
  const terms=p=>double(p)?'التانية بنص السعر، والسعر للاتنين':p.pack?'عرض '+p.pack:p.gift?p.giftName+' هدية':'';
  const ready=p=>sellable(p)&&!p.items&&price(p)>0&&!priceReview(p)&&!p.review&&!p.giftExp&&!p.exp&&!/مختلف|تاريخها|صلاحية/.test(p.reel?.review||'');
  // Pick one manageable entry point, one value bundle, then a different need.
  function shortlist(rows){
    const pool=rows.filter(ready).sort((a,b)=>a.position-b.position);
    const picked=[];
    const prefer=(score)=>{const p=pool.filter(p=>!picked.includes(p)&&!picked.some(q=>codes(q).some(c=>codes(p).includes(c)))).sort((a,b)=>score(b)-score(a)||a.position-b.position)[0];if(p)picked.push(p)};
    prefer(p=>(price(p)<=300?1e5:0)-price(p));
    prefer(p=>(p.gift?1e5:0)+(saving(p)||0)-price(p)*.05);
    prefer(p=>(picked.every(q=>group(q)!==group(p))?1e5:0)+(edition(p)?1e4:0)-price(p));
    return picked;
  }
  function arrange(rows){
    const featured=shortlist(rows);
    const rest=rows.filter(p=>sellable(p)&&!featured.includes(p)).sort((a,b)=>Number(priceReview(a))-Number(priceReview(b))||a.position-b.position);
    const ordered=[...featured,...rest,...rows.filter(p=>p.kind==='review')];
    return rows.map(p=>sellable(p)||p.kind==='review'?ordered.shift():p);
  }
  function answer(p,branch){
    if(!sellable(p))return reply(p,branch);
    return ['أهلاً بحضرتك 💚 صيدليات دواء، فرع '+names[branch]+' · '+p.ref,parts(p).map(line).join('\n'),
      p.items?'ممكن تحدد الصنف اللي محتاجه عشان نراجع التوفر؟':'تحب تستلم من الفرع ولا تفضّل التوصيل؟ هنراجع التوفر ونأكد لحضرتك قبل الحجز.'].join('\n');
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
    if(p.pack)label+=' ('+terms(p)+')';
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
  window.Offers={shortlist,answer,saving,terms,edition,double,names,today,dateText,num,money,price,title,fold,parts,codes,match,sellable,available,priceReview,batches,assets,line,reply};
})();
