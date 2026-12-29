# Build a compact copy of the trial. Run with python3 make-preview.py NEW_DIRECTORY
from pathlib import Path
import json
import shutil
import sys

root = Path(__file__).resolve().parent
if len(sys.argv) != 2:
    raise SystemExit("Use python3 make-preview.py NEW_DIRECTORY")
dest = Path(sys.argv[1]).resolve()
dest.mkdir(parents=True, exist_ok=False)
plan = json.loads((root / "brand-days.json").read_text(encoding="utf-8"))
assets = {f"designs/nx-{sku}.webp" for sku in ("81305","83539","81043","76213","78033","74258")}
for day in plan["days"]:
    for branch in day["branches"].values():
        for batch in branch["batches"]:
            for p in batch["products"]:
                assets.add(p["design"])
                if day["date"] == "2026-12-29" and p.get("reel", {}).get("file"):
                    assets.add(p["reel"]["file"])
for rel in sorted(assets):
    path = (root / rel).resolve()
    if not path.is_relative_to(root) or path.suffix.lower() not in {".mp4", ".jpg", ".png", ".webp"}:
        raise ValueError(rel)
    target = dest / path.relative_to(root)
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(path, target)
for rel in ["index.html","campaign.html","campaign-plan.js","campaign.css","campaign.js","forty.html","forty.css","forty.js","studio.js","studio.css","offer-plan.js","zip.js","fonts.css","brand-days.json","near.json"]:
    shutil.copyfile(root / rel, dest / rel)
for name in ["art","fonts"]:
    shutil.copytree(root / name,dest / name)
(dest / "media-index.js").write_text("window.DawaaAssets=new Set("+json.dumps(sorted(assets),separators=(",",":"))+");\n", encoding="utf-8")
print("Trial saved in", dest)
