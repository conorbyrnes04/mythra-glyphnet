#!/usr/bin/env bash
set -euo pipefail

# Create output directories in meru folder
mkdir -p assets/glyphs/meru/svg
mkdir -p assets/glyphs/meru/svg_fill

# Create temporary directory for intermediate files
TEMP_DIR=$(mktemp -d)
trap "rm -rf $TEMP_DIR" EXIT

echo "Using temporary directory: $TEMP_DIR"

# Process PNGs from celtic directory
for f in assets/glyphs/celtic/png/*.png; do
  [ -f "$f" ] || continue
  
  base="${f%.*}"
  pbm="$TEMP_DIR/$(basename "$base").pbm"
  svg_fill="assets/glyphs/meru/svg_fill/$(basename "$base").fill.svg"
  svg_stroke="assets/glyphs/meru/svg/$(basename "$base").svg"

  echo "Converting: $(basename "$f")"
  
  # Convert PNG to PBM using ImageMagick (with error handling)
  if ! magick "$f" -alpha off -colorspace Gray -threshold 55% -negate "$pbm" 2>/dev/null; then
    echo "⚠️  Skipping corrupted file: $(basename "$f")"
    continue
  fi
  
  # Convert PBM to SVG using Potrace
  if ! potrace "$pbm" --svg -o "$svg_fill" --turdsize 2 --alphamax 1.0 --opttolerance 0.4 2>/dev/null; then
    echo "⚠️  Potrace failed for: $(basename "$f")"
    continue
  fi
  
  # Convert fill to stroke style
  if ! awk '{gsub(/fill="[^"]*"/,"fill=\"none\" stroke=\"#C8A24A\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"");print}' "$svg_fill" > "$svg_stroke" 2>/dev/null; then
    echo "⚠️  Stroke conversion failed for: $(basename "$f")"
    continue
  fi
  
  echo "✓ Generated: $(basename "$svg_stroke")"
done

echo "Conversion complete! SVGs saved to assets/glyphs/meru/svg/" 