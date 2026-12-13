#!/usr/bin/env bash
# setup.sh [--whisper]: one-time setup. Needs node 18+, python 3.10+, ffmpeg and Google Chrome (set CHROME=/path/to/chrome if it is
# not /usr/bin/google-chrome). Installs playwright-core, a Python venv (numpy, pillow, edge-tts; --whisper adds faster-whisper to
# time your own recording) and downloads the map data (NASA Blue Marble + Natural Earth countries, about 20 MB after processing).
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"; cd "$here"
for c in ffmpeg node python3; do command -v $c >/dev/null || { echo "install $c first"; exit 1; }; done
[ -x "${CHROME:-/usr/bin/google-chrome}" ] || echo "warn: Chrome not found at ${CHROME:-/usr/bin/google-chrome}; set CHROME=/path/to/chrome"
[ -d node_modules/playwright-core ] || npm install --silent
pick_py() { for p in "${PY:-}" "$here/.venv/bin/python" "$here/../../venv/bin/python"; do [ -n "$p" ] && [ -x "$p" ] && { echo "$p"; return; }; done; echo python3; }
PY="$(pick_py)"
if ! "$PY" -c "import numpy, PIL, edge_tts" 2>/dev/null; then python3 -m venv .venv; PY=.venv/bin/python; "$PY" -m pip install -q numpy pillow edge-tts; fi
[ "${1:-}" = --whisper ] && "$PY" -m pip install -q faster-whisper && shift
"$PY" tools/fetch_map.py "$@"
echo "ready. Test: ./run.sh example --preview"
