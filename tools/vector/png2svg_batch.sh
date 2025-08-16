#!/usr/bin/env bash
set -euo pipefail
if [ "$#" -lt 1 ]; then echo "Usage: $0 <png files...>"; exit 1; fi
for f in "$@"; do
  [ -f "$f" ] || continue
  base="${f%.*}"; pbm="${base}.pbm"; svg_fill="${base}.fill.svg"; svg_stroke="${base}.stroke.svg"
  THRESH="55%"
  magick "$f" -alpha off -colorspace Gray -threshold "$THRESH" -negate "$pbm"
  potrace "$pbm" --svg -o "$svg_fill" --turdsize 2 --alphamax 1.0 --opttolerance 0.4
  awk '{gsub(/fill="[^"]*"/,"fill=\"none\" stroke=\"#C8A24A\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"");print}' "$svg_fill" > "$svg_stroke"
  if ! grep -q "viewBox" "$svg_stroke"; then sed -i.bak 's/<svg /<svg viewBox="0 0 2048 2048" /' "$svg_stroke"; rm -f "${svg_stroke}.bak"; fi
  rm -f "$pbm"; echo "✓ $svg_fill  ✓ $svg_stroke"
done 