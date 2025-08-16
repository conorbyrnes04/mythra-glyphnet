#!/usr/bin/env bash
#
# tri_convert_celtic.sh — Create THREE SVG variants (fill, stroke, centerline) from Celtic PNGs.
#   1) .celtic.fill.svg      — potrace filled shapes (posterized), gold gradient optional.
#   2) .celtic.stroke.svg    — stroked paths (gold stroke), from potrace result.
#   3) .celtic.centerline.svg— VTracer centerline-like vector (gold stroke).
#
# Requirements:
#   - ImageMagick (magick)  # macOS: brew install imagemagick
#   - potrace                # macOS: brew install potrace
#   - vtracer (optional for centerline)  # npm i -g @vtracer/cli
#
# Usage:
#   ./tri_convert_celtic.sh <SRC_DIR> [DST_DIR] [--no-centerline] [--gradient]
# Example:
#   ./tri_convert_celtic.sh assets/glyphs/celtic/png assets/glyphs/archetypal/svg --gradient
#
set -euo pipefail

if [ "$#" -lt 1 ]; then
  echo "Usage: $0 <SRC_DIR> [DST_DIR] [--no-centerline] [--gradient]"; exit 1
fi

SRC_DIR="$1"; shift || true
DST_DIR="${1:-assets/glyphs/archetypal/svg}"; [ "$#" -gt 0 ] && shift || true

NO_CENTERLINE=false
USE_GRADIENT=false
for arg in "$@"; do
  if [ "$arg" = "--no-centerline" ]; then NO_CENTERLINE=true; fi
  if [ "$arg" = "--gradient" ]; then USE_GRADIENT=true; fi
done

if ! command -v magick >/dev/null 2>&1; then
  echo "❌ ImageMagick 'magick' not found. Install it first."; exit 1
fi
if ! command -v potrace >/dev/null 2>&1; then
  echo "❌ potrace not found. Install it first."; exit 1
fi
if [ "$NO_CENTERLINE" = false ] && ! command -v vtracer >/dev/null 2>&1; then
  echo "⚠ vtracer not found; centerline variant will be skipped. Install with: npm i -g @vtracer/cli"
  NO_CENTERLINE=true
fi

mkdir -p "$DST_DIR"

slugify() {
  # to-lower, spaces/punct -> '-', trim repeated '-'
  printf "%s" "$1" | tr '[:upper:]' '[:lower:]' | sed -E 's/[^a-z0-9]+/-/g; s/^-+|-+$//g; s/-+/-/g'
}

make_stroke_svg() {
  # transform fill attrs to gold stroke styling; add viewBox if missing
  local in_svg="$1"; local out_svg="$2"; local gradient="$3"
  if [ "$gradient" = "true" ]; then
    # inject gradient defs if not present
    if ! grep -q 'id="gold"' "$in_svg"; then
      # insert after <svg ...>
      awk 'BEGIN{ins=0}
      /<svg[^>]*>/ && !ins {print; print "<defs><linearGradient id=\"gold\"><stop offset=\"0\" stop-color=\"#D8B45A\"/><stop offset=\"1\" stop-color=\"#B8892E\"/></linearGradient></defs>"; ins=1; next} {print}' "$in_svg" > "$out_svg.tmp"
    else
      cp "$in_svg" "$out_svg.tmp"
    fi
    sed -i.bak 's/fill="[^"]*"/fill="none" stroke="url(#gold)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/g' "$out_svg.tmp"
  else
    cp "$in_svg" "$out_svg.tmp"
    sed -i.bak 's/fill="[^"]*"/fill="none" stroke="#C8A24A" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/g' "$out_svg.tmp"
  fi
  rm -f "$out_svg.tmp.bak"
  # ensure viewBox
  if ! grep -q "viewBox" "$out_svg.tmp"; then
    sed -i.bak 's/<svg /<svg viewBox="0 0 2048 2048" /' "$out_svg.tmp"
    rm -f "$out_svg.tmp.bak"
  fi
  mv "$out_svg.tmp" "$out_svg"
}

THRESH="55%"

shopt -s nullglob
count=0
for png in "$SRC_DIR"/*.png; do
  name="$(basename "$png")"
  base="${name%.*}"
  slug="$(slugify "$base")"

  echo "→ $name"

  # 1) PBM for potrace
  tmp_pbm="$(mktemp -t glyph_XXXX).pbm"
  if ! magick "$png" -alpha off -colorspace Gray -threshold "$THRESH" -negate "$tmp_pbm" 2>/dev/null; then
    echo "⚠️  Skipping corrupted file: $name"
    continue
  fi

  # 2) Fill variant (posterized shapes with gradient fill optional)
  fill_svg="$DST_DIR/${slug}.celtic.fill.svg"
  if ! potrace "$tmp_pbm" --svg -o "$fill_svg" --turdsize 2 --alphamax 1.0 --opttolerance 0.4 2>/dev/null; then
    echo "⚠️  Potrace failed for: $name"
    rm -f "$tmp_pbm"
    continue
  fi
  
  if [ "$USE_GRADIENT" = true ]; then
    # change flat black fill to gradient fill
    if ! grep -q 'id="gold"' "$fill_svg"; then
      awk 'BEGIN{ins=0} /<svg[^>]*>/ && !ins {print; print "<defs><linearGradient id=\"gold\"><stop offset=\"0\" stop-color=\"#D8B45A\"/><stop offset=\"1\" stop-color=\"#B8892E\"/></linearGradient></defs>"; ins=1; next} {print}' "$fill_svg" > "$fill_svg.tmp"
      mv "$fill_svg.tmp" "$fill_svg"
    fi
    sed -i.bak 's/fill="[^"]*"/fill="url(#gold)"/g' "$fill_svg"; rm -f "${fill_svg}.bak"
  fi
  # ensure viewBox
  if ! grep -q "viewBox" "$fill_svg"; then
    sed -i.bak 's/<svg /<svg viewBox="0 0 2048 2048" /' "$fill_svg"; rm -f "${fill_svg}.bak"
  fi

  # 3) Stroke variant (from fill, restyled to gold stroke)
  stroke_svg="$DST_DIR/${slug}.celtic.stroke.svg"
  make_stroke_svg "$fill_svg" "$stroke_svg" "false"

  # 4) Centerline variant (vtracer) if available
  if [ "$NO_CENTERLINE" = false ]; then
    center_svg="$DST_DIR/${slug}.celtic.centerline.svg"
    if ! vtracer -i "$png" -o "$center_svg" --colormode bw --filter-s 2 --hierarchical 0 --mode polygon --corner-threshold 120 --length-threshold 4 2>/dev/null; then
      echo "⚠️  VTracer failed for: $name"
    else
      # restyle as gold stroke
      sed -i.bak 's/fill="[^"]*"/fill="none" stroke="#C8A24A" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/g' "$center_svg"
      rm -f "${center_svg}.bak"
      # ensure viewBox
      if ! grep -q "viewBox" "$center_svg"; then
        sed -i.bak 's/<svg /<svg viewBox="0 0 2048 2048" /' "$center_svg"; rm -f "${center_svg}.bak"
      fi
    fi
  fi

  rm -f "$tmp_pbm"
  count=$((count+1))
done

echo "✓ Converted $count PNG(s) into three SVG variants each at: $DST_DIR"
