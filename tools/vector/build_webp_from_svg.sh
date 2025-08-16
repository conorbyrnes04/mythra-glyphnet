#!/usr/bin/env bash
#
# build_webp_from_svg.sh — Convert SVG files to WebP format for previews.
#
# Requirements:
#   - ImageMagick (magick)  # macOS: brew install imagemagick
#
# Usage:
#   ./build_webp_from_svg.sh <SRC_DIR> [DST_DIR] [--size SIZE]
# Example:
#   ./build_webp_from_svg.sh assets/glyphs/archetypal/svg assets/glyphs/archetypal/webp --size 256
#
set -euo pipefail

if [ "$#" -lt 1 ]; then
  echo "Usage: $0 <SRC_DIR> [DST_DIR] [--size SIZE]"; exit 1
fi

SRC_DIR="$1"; shift || true
DST_DIR="${1:-assets/glyphs/archetypal/webp}"; [ "$#" -gt 0 ] && shift || true

SIZE="256"
for arg in "$@"; do
  if [ "$arg" = "--size" ] && [ "$#" -gt 1 ]; then
    SIZE="$2"; shift 2; break
  fi
done

if ! command -v magick >/dev/null 2>&1; then
  echo "❌ ImageMagick 'magick' not found. Install it first."; exit 1
fi

mkdir -p "$DST_DIR"

shopt -s nullglob
count=0
for svg in "$SRC_DIR"/*.svg; do
  name="$(basename "$svg")"
  base="${name%.*}"
  webp="$DST_DIR/${base}.webp"

  echo "→ $name → $(basename "$webp")"

  if ! magick "$svg" -resize "${SIZE}x${SIZE}" -background transparent "$webp" 2>/dev/null; then
    echo "⚠️  Failed to convert: $name"
    continue
  fi

  count=$((count+1))
done

echo "✓ Converted $count SVG(s) to WebP at ${SIZE}x${SIZE} in: $DST_DIR" 