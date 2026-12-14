#!/usr/bin/env bash
# usage: cutout.sh <in image> <out.png> [width]
# Transparent cut-out of the person or object in a real photo, for the kinetic style's stickers.
# Its own venv (.venv-cutout) so the timings setup stays small; the model (~180 MB) downloads on first use.
set -euo pipefail
SKILL="$(cd "$(dirname "$0")/.." && pwd)"
[ -x "$SKILL/.venv-cutout/bin/python" ] || bash "$SKILL/setup.sh" cutout
"$SKILL/.venv-cutout/bin/python" "$SKILL/scripts/cutout.py" "$@"
