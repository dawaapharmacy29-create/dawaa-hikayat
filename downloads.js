'use strict';
// Keep a user-activated Save link in the clicked card or dialog. Some browsers
// ignore automatic downloads after a slow fetch, or after the ZIP is built.
const mediaSave=(()=>{
 const pending=new WeakMap(),ready=new WeakMap();
 function feedback(el){
  let box=pending.get(el);
  if(!box?.isConnected){
   box=document.createElement('div');
   box.setAttribute('role','status');
   box.className='fileStatus';
   (el.closest('.poptions,.actions,.plannedHead,.scheduleBar,.tdActs,#voiceBar')||el).after(box);
   pending.set(el,box);
  }
  return box;
 }
 function release(el){
  const record=ready.get(el);
  if(record){clearTimeout(record.timer);URL.revokeObjectURL(record.url);ready.delete(el)}
 }
 function status(el,text){
  release(el);
  feedback(el).textContent=text;
 }
 async function read(src,video){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),240000);
  try{
   const res=await fetch(src,{signal:controller.signal});
   if(!res.ok||res.status===206)throw Error('Incomplete file');
   const blob=await res.blob();
   const bytes=new Uint8Array(await blob.slice(0,12).arrayBuffer());
   const header=String.fromCharCode(...bytes);
   if(video){
    if(blob.size<32||header.slice(4,8)!=='ftyp')throw Error('Invalid MP4');
    return blob.type==='video/mp4'?blob:blob.slice(0,blob.size,'video/mp4');
   }
   const type=header.startsWith('RIFF')&&header.endsWith('WEBP')?'image/webp':
     bytes[0]===255&&bytes[1]===216?'image/jpeg':
     header.slice(1,4)==='PNG'?'image/png':'';
   if(!type)throw Error('Invalid image');
   return blob.type===type?blob:blob.slice(0,blob.size,type);
  }finally{clearTimeout(timer)}
 }
 function save(el,blob,name){
  if(!blob.size)throw Error('Empty file');
  release(el);
  const box=feedback(el),a=document.createElement('a'),url=URL.createObjectURL(blob);
  a.href=url;a.download=name;a.dataset.prepared='1';a.textContent='اضغط هنا للحفظ';
  box.replaceChildren('الملف جاهز. لو التحميل ما بدأش، ',a);
  const timer=setTimeout(()=>{
   release(el);
   if(box.contains(a))box.textContent='لتحميل نسخة تانية، اضغط على زر التحميل.';
  },300000);
  ready.set(el,{timer,url});
  a.click();
 }
 async function single(el,load,name){
  if(el.getAttribute('aria-busy')==='true')return;
  el.setAttribute('aria-busy','true');status(el,'جاري تجهيز الملف…');
  try{const blob=await load();if(el.isConnected)save(el,blob,name)}
  catch{status(el,'التحميل ماكملش. راجع الاتصال واضغط على زر التحميل تاني.')}
  finally{el.removeAttribute('aria-busy')}
 }
 if(typeof document!=='undefined')document.addEventListener('click',event=>{
  const a=event.target.closest('a[download]');
  if(!a||a.dataset.prepared||event.defaultPrevented||event.metaKey||event.ctrlKey||
     !/^https?:$/.test(a.protocol)||a.origin!==location.origin)return;
  event.preventDefault();
  single(a,()=>read(a.href,/\.mp4$/i.test(a.download)),a.download);
 });
 return {read,single,save,status};
})();
