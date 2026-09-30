#!/usr/bin/env bash
# usage: timings.sh <voiceover audio> <out dir>
# Writes <out>/words.tsv (word, whisper times, snapped onset, frame @30fps) and <out>/silences.txt.
set -euo pipefail
SKILL="$(cd "$(dirname "$0")/.." && pwd)"
[ -x "$SKILL/.venv/bin/python" ] || bash "$SKILL/setup.sh"
AUDIO="$1"; OUT="$2"; mkdir -p "$OUT"
ffprobe -v error -show_entries format=duration -of default=nw=1 "$AUDIO"
ffmpeg -loglevel error -y -i "$AUDIO" -ar 16000 -ac 1 -f f32le "$OUT/vo16.f32"
ffmpeg -hide_banner -i "$AUDIO" -af silencedetect=noise=-38dB:d=0.08 -f null - 2>&1 | grep silence_ > "$OUT/silences.txt" || true
"$SKILL/.venv/bin/python" "$SKILL/scripts/transcribe.py" "$OUT/vo16.f32" "$OUT/silences.txt" "$OUT/words.tsv" "${MODEL:-medium}"
