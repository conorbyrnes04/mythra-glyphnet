#!/usr/bin/env bash
# Convert all Archetypal PNGs into clean SVGs with three variants

SRC_DIR="assets/glyphs/archetypal/png"
DST_DIR="assets/glyphs/archetypal/svg"
mkdir -p "$DST_DIR"

for png in "$SRC_DIR"/*.png; do
  name=$(basename "$png" .png)
  echo "→ $name"

  # 1. Fill version (potrace)
  magick "$png" -alpha off -colorspace Gray -threshold 55% -negate tmp.pbm
  potrace tmp.pbm -s -o "$DST_DIR/$name.fill.svg" --turdsize 2 --alphamax 1.0 --opttolerance 0.4

  # 2. Stroke outline (potrace styled)
  cp "$DST_DIR/$name.fill.svg" "$DST_DIR/$name.stroke.svg"
  # Remove all fill and stroke attributes, then add stroke styling
  sed -i '' 's/fill="[^"]*"//g; s/stroke="[^"]*"//g; s/stroke-width="[^"]*"//g; s/stroke-linecap="[^"]*"//g; s/stroke-linejoin="[^"]*"//g' "$DST_DIR/$name.stroke.svg"
  # Add stroke attributes to the g tag
  sed -i '' 's/<g transform="[^"]*"/<g transform="translate(0.000000,1024.000000) scale(0.100000,-0.100000)" fill="none" stroke="#D8B45A" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/' "$DST_DIR/$name.stroke.svg"

  # 3. Centerline (vtracer, best for glyphs)
  vtracer -i "$png" -o "$DST_DIR/$name.centerline.svg" \
    --colormode bw --mode centerline --line-width 6 \
    --corner-threshold 120 --length-threshold 8
done

rm -f tmp.pbm
echo "✓ Done — SVGs in $DST_DIR" 