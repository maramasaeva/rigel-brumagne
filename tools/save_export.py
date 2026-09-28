"""Turn a browser export of a Pic-Time album into image files plus a manifest.

Usage: python3 tools/save_export.py <cdp-response.json> <album-slug>
"""
import base64
import json
import sys
from pathlib import Path

src, slug = sys.argv[1], sys.argv[2]
raw = json.load(open(src))
payload = json.loads(raw["result"]["value"])

out_dir = Path(__file__).resolve().parent.parent / "images" / slug
out_dir.mkdir(parents=True, exist_ok=True)

manifest = []
for i, item in enumerate(payload["out"], start=1):
    name = f"{i:02d}.jpg"
    (out_dir / name).write_bytes(base64.b64decode(item["data"].split(",", 1)[1]))
    manifest.append({"src": f"images/{slug}/{name}", "w": item["w"], "h": item["h"], "scene": item["scene"]})

(out_dir / "manifest.json").write_text(json.dumps(manifest, indent=1))
print(f"{payload['title']}: saved {len(manifest)} photos to {out_dir}")
