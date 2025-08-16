#!/usr/bin/env bash
set -euo pipefail
if ! command -v vtracer >/dev/null 2>&1; then echo "npm i -g @vtracer/cli"; exit 1; fi
if [ "$#" -lt 1 ]; then echo "Usage: $0 <png files...>"; exit 1; fi
for f in "$@"; do
  base="${f%.*}"; svg="${base}.vtrace.svg"
  vtracer -i "$f" -o "$svg" --colormode bw --filter-s 2 --hierarchical 0 --mode polygon --corner-threshold 120 --length-threshold 4
  sed -i.bak 's/fill="[^"]*"/fill="none" stroke="#C8A24A" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/g' "$svg"; rm -f "${svg}.bak"
  echo "✓ $svg"
done 