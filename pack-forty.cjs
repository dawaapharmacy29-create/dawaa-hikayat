
// node pack-forty.cjs . Dawaa-40.html
const fs=require("fs");
const path=require('path');
const root=process.argv[2]||'.';
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const uri=(p,type)=>'data:'+type+';base64,'+fs.readFileSync(path.join(root,p)).toString('base64');
let page=read('forty.html').replace(/<a id="campaignLink"[^>]*>[^<]*<\/a>/,'').replace(/<a href="[^"]+">استوديو العروض<\/a>/,'').replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/,`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; connect-src data:; object-src 'none'; base-uri 'none'; form-action 'none'">`).replace(/<script defer[^>]+><\/script>/g,'');
const fonts=read('fonts.css').replace(/url\((fonts\/[\w-]+\.woff2)\)/g,(_,p)=>`url(${uri(p,'font/woff2')})`);
page=page.replace(/<link rel="stylesheet" href="fonts.css">/,()=>'<style>'+fonts+'</style>').replace(/<link rel="stylesheet" href="forty.css">/,()=>'<style>'+read('forty.css')+'</style>');
const code=read('forty.js');
const pics=Object.fromEntries([...code.matchAll(/code:'(\d{5})'/g)].map(([,c])=>['designs/nx-'+c+'.webp',uri('designs/nx-'+c+'.webp','image/webp')]));
if(Object.keys(pics).length!==5)throw Error('Check test products.');
const script=read('zip.js')+'\n;const embedded='+JSON.stringify(pics)+';\n'+code.replace("'art/forty.png'",()=>JSON.stringify(uri('art/forty.png','image/png'))).replace("fetch(path,","fetch(embedded[path],");
new (require("vm").Script)(script);
if(/<\/script/i.test(script)||!script.includes('fetch(embedded[path],')||!script.includes('data:image/png')||/<(?:script|link)\s/i.test(page))throw Error('Check assets.');
page=page.replace("</body>",()=>'<script>'+script+'</script><script type="text/plain" id="font-license">'+read('fonts/LICENSE.txt').replaceAll('<','&lt;')+'</script></body>');
fs.writeFileSync(process.argv[3]||'Dawaa-40.html',page,{flag:'wx'});
