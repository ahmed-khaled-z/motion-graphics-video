#!/usr/bin/env bash
# usage: sheet.sh <video> <out.jpg> <t1> <t2> ...   (seconds; 9 frames per row, in the order given)
set -euo pipefail
V="$1"; OUT="$2"; shift 2
TMP="$(mktemp -d)"; i=0
for t in "$@"; do
  ffmpeg -loglevel error -ss "$t" -i "$V" -frames:v 1 -vf scale=270:480 "$TMP/$(printf %02d $i).png"; i=$((i+1))
done
ffmpeg -loglevel error -y -i "$TMP/%02d.png" -vf "tile=9x$(( (i+8)/9 )):padding=4:color=white" "$OUT"
rm -rf "$TMP"; echo "$OUT"
