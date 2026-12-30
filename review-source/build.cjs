// Build the private review gallery separately, without changing campaign.html or the live site.
// node review-source/build.cjs NEW_DIRECTORY
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
if(process.argv.length!==3)throw Error('Choose a new output directory');
const dest=path.resolve(process.argv[2]),root=path.dirname(__dirname);
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const current=read('forty.js');
const marker=" if(document.getElementById('campaign'))";
if(!current.includes(marker))throw Error('Check the current renderer before rebuilding');
const engine=current.slice(0,current.indexOf(marker))+`
 const action=document.getElementById('export');
 action.onclick=async()=>{
  action.disabled=true;
  try{
   const assets=storyZip(), group=storyZip();
   for(const p of items){
    for(const [variant,label] of [['A','A-percent'],['B','B-saving'],['C','C-20']]){
     action.textContent=p.name+' '+variant;
     const blob=await story(p,variant);
     const bytes=new Uint8Array(await blob.arrayBuffer()), file=p.code+'-'+label+'-draft.jpg';
     assets.add(file,bytes);
     if(variant!=='C')group.add(file,bytes);
    }
   }
   assets.add('Dawaa-Shukri-40-Drafts.zip',new Uint8Array(await group.blob().arrayBuffer()));
   const a=document.createElement('a'); a.download='gallery.zip';a.href=URL.createObjectURL(assets.blob());
   document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
   action.textContent='تم تجهيز الملفات';
  }catch(err){action.textContent='راجع صور المنتجات والخلفية والخطوط ثم أعد المحاولة';console.error(err)}
  finally{action.disabled=false}
 };
})();`;
new vm.Script(engine);
fs.mkdirSync(dest);
const copy=src=>fs.cpSync(path.join(root,src),path.join(dest,src),{recursive:true});
for(const n of ['fonts','fonts.css','zip.js','art/forty.png'])copy(n);
for(const p of ['83539','81043','76213','78033','74258'])copy('designs/nx-'+p+'.webp');
for(const f of ['forty.html','forty.css','forty.js'])fs.copyFileSync(path.join(__dirname,f),path.join(dest,f));
fs.writeFileSync(path.join(dest,'export.js'),engine);
fs.writeFileSync(path.join(dest,'export.html'),'<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>تجهيز المعرض</title><link rel="stylesheet" href="fonts.css"><button id="export">تجهيز ملفات المعرض للمراجعة</button><script src="zip.js"></script><script src="export.js"></script></html>');
console.log('Open export.html on localhost, extract gallery.zip into gallery/, then review forty.html. For hosting use the existing studio plus the three forty files, fonts and gallery/ only.');
