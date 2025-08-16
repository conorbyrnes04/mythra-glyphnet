#!/usr/bin/env python3
from pathlib import Path, PurePosixPath as P
import json
meta_dir=Path("assets/metadata"); out=Path("dist/gallery"); out.mkdir(parents=True, exist_ok=True)
cards=[]
for m in sorted(meta_dir.glob("*.json")):
  d=json.loads(m.read_text()); img=d["files"]["preview_webp"]
  cards.append(f'<a class="card" href="/glyph/{d["id"]}"><img src="/{P(img)}"/><div>{d["name"]}</div></a>')
html=f"""<!doctype html><meta charset="utf-8"><title>Glyph Gallery</title>
<style>body{{font-family:sans-serif;background:#0b0b0b;color:#fff}}.grid{{display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));padding:24px}}.card{{background:#121212;border-radius:12px;padding:12px;text-decoration:none;color:#fff;display:block}}img{{width:100%;height:180px;object-fit:contain;background:#000;border-radius:8px}}</style>
<div class="grid">{''.join(cards)}</div>"""
(out/"index.html").write_text(html); print("✓ gallery built:", out/"index.html") 