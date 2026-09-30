#!/usr/bin/env bash
# One-time: Python venv with faster-whisper for word-level timings.
set -euo pipefail
cd "$(dirname "$0")"
python3 -m venv .venv
./.venv/bin/pip install -q faster-whisper numpy
./.venv/bin/python -c "import faster_whisper; print('ready')"
