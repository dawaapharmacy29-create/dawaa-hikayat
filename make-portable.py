"""Run python3 make-portable.py OUTPUT.html inside the full trial branch.
Also accepts a generated preview directory as the second argument.
"""
import base64
import json
from pathlib import Path
import re
import sys

if len(sys.argv) not in (2, 3):
    raise SystemExit("python3 make-portable.py OUTPUT.html [PREVIEW_DIR]")
root = Path(sys.argv[2]).resolve() if len(sys.argv) == 3 else Path(__file__).resolve().parent
destination = Path(sys.argv[1])
if destination.suffix.lower() != ".html":
    raise SystemExit("Choose a new .html file")

def text(path):
    return (root / path).read_text(encoding="utf-8")

def data_uri(path):
    target = (root / path).resolve()
    if not target.is_relative_to(root) or not re.fullmatch(r"(fonts|designs|stories|reels|art)/[\w+ .%-]+", path):
        raise ValueError(path)
    mime = {".png":"image/png", ".webp":"image/webp", ".jpg":"image/jpeg", ".mp4":"video/mp4", ".woff2":"font/woff2"}[target.suffix.lower()]
    return "data:" + mime + ";base64," + base64.b64encode(target.read_bytes()).decode("ascii")

def js(value):
    return json.dumps(value, ensure_ascii=False, separators=(",",":")).replace("<", r"\u003c")

plan = json.loads(text("brand-days.json"))
example = next(day for day in plan["days"] if day["date"] == "2026-12-29")
media = {}
for branch in example["branches"].values():
    for batch in branch["batches"]:
        for product in batch["products"]:
            for file in (product["design"], product.get("reel", {}).get("file")):
                if file and file not in media:
                    media[file] = data_uri(file)
page = text("index.html").replace('<a href="campaign.html">حملة ٣ أيام للفرعين</a> · ', '').replace('<a href="forty.html">تجربة ٤٠٪ لفرع شكري</a> · ', '')
page = page.replace("default-src 'self';", "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:;")
page = page.replace("'self' blob:", "data: blob:").replace("connect-src 'self'", "connect-src data: blob:")
page = page.replace('art/dawaa.png',data_uri('art/dawaa.png'))
page = page.replace('art/sea.png',data_uri('art/sea.png'))
page = page.replace('art/emerald.png',data_uri('art/emerald.png'))
page = page.replace('art/signature.png',data_uri('art/signature.png'))
fonts = re.sub(r'url\((fonts/[^)]+)\)', lambda m: "url("+data_uri(m.group(1))+")", text("fonts.css"))
page = page.replace('<link rel="stylesheet" href="fonts.css">','<style>'+fonts+'</style>')
page = page.replace('<link rel="stylesheet" href="studio.css">','<style>'+text("studio.css")+'</style>')
page = re.sub(r'<script defer src="[^"]+"></script>', '', page)
app = text("studio.js")
def replace(source, old, new):
    if source.count(old) != 1:
        raise ValueError("Check integration before packaging: "+old[:40])
    return source.replace(old,new)

app = replace(app, "const load=async path=>{const r=await fetch(path);if(!r.ok)throw Error();return r.json()};", "const load=async path=>offlineData[path];")
app = replace(app, "...(window.DawaaAssets&&!window.DawaaAssets.has(path)?[]:[path])", "...(embedded[path]?[embedded[path]]:[])")
app = replace(app, "history.replaceState(null,'',url);", "if(location.protocol!=='file:')history.replaceState(null,'',url);")
app = replace(app, "const params=new URLSearchParams(location.search);", "const params=new URLSearchParams(location.search);if(!params.has('day'))params.set('day','2026-12-29');")
# Use short, in-memory URLs in rendered markup, including in the video player.
setup = """
const objectURLs={};
function localURL(path){
 if(!objectURLs[path]){
   const [start,encoded]=embedded[path].split(',');
   const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
   objectURLs[path]=URL.createObjectURL(new Blob([bytes],{type:start.split(';')[0].slice(5)}));
 }
 return objectURLs[path];
}
"""
app = replace(app,"...(embedded[path]?[embedded[path]]:[])","...(embedded[path]?[localURL(path)]:[])")
app = replace(app, "const res=await fetch(url,{credentials:'same-origin',signal:AbortSignal.timeout(45000)});", """if(url.startsWith('blob:'))return new Uint8Array(await (await fetch(url)).arrayBuffer());
       const res=await fetch(url,{credentials:'omit',signal:AbortSignal.timeout(45000)});""")
data = {"brand-days.json":plan,"near.json":json.loads(text("near.json"))}
script = "\n".join([text("zip.js"),text("offer-plan.js"),"const embedded="+js(media)+";", "const offlineData="+js(data)+";",setup,app])
page = page.replace("</body>",'<script>'+script+'</script>\n<script type="text/plain" id="font-license">'+text("fonts/LICENSE.txt").replace('<','&lt;')+'</script></body>')
with destination.open("x",encoding="utf-8") as result:
    result.write(page)
print(len(media), "local media files,",destination.stat().st_size,"bytes")
