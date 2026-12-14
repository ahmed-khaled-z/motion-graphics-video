#!/usr/bin/env bash
# One-time: Python venv with faster-whisper for word-level timings.
# `setup.sh cutout` instead makes .venv-cutout with rembg, for scripts/cutout.sh.
set -euo pipefail
cd "$(dirname "$0")"
if [ "${1:-}" = "cutout" ]; then
  python3 -m venv .venv-cutout
  ./.venv-cutout/bin/pip install -q "rembg[cpu]" pillow
  ./.venv-cutout/bin/python -c "import rembg; print('cutout ready')"
  exit 0
fi
python3 -m venv .venv
./.venv/bin/pip install -q faster-whisper numpy
./.venv/bin/python -c "import faster_whisper; print('ready')"
