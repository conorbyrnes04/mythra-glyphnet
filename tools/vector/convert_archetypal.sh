#!/usr/bin/env bash
# Convert all Archetypal PNGs into clean SVGs with three variants

SRC_DIR="assets/glyphs/archetypal/png"
DST_DIR="assets/glyphs/archetypal/svg"
mkdir -p "$DST_DIR"

# Check if VTracer is available and working
VTTRACER_AVAILABLE=false
if [ -f "./vtracer" ] && [ -x "./vtracer" ]; then
  if timeout 5s ./vtracer --version >/dev/null 2>&1; then
    VTTRACER_AVAILABLE=true
    echo "✓ VTracer available for centerline generation"
  else
    echo "⚠ VTracer found but not working properly"
  fi
else
  echo "⚠ VTracer not available, skipping centerline generation"
fi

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

  # 3. Centerline (vtracer, best for glyphs) - only if available
  if [ "$VTTRACER_AVAILABLE" = true ]; then
    if timeout 10s ./vtracer -i "$png" -o "$DST_DIR/$name.centerline.svg" \
      --colormode bw --mode polygon --corner_threshold 120 --filter_speckle 2 >/dev/null 2>&1; then
      echo "  ✓ Centerline generated"
    else
      echo "  ⚠ Centerline generation failed"
    fi
  fi
done

rm -f tmp.pbm
echo "✓ Done — SVGs in $DST_DIR"
if [ "$VTTRACER_AVAILABLE" = false ]; then
  echo "Note: Centerline variants not generated (VTracer unavailable)"
fi 