#!/bin/bash
# setup.sh: one-time install (run from anywhere). Needs node 18+, python 3.10+, ffmpeg and Google Chrome
# (set CHROME=/path/to/chrome if it is not /usr/bin/google-chrome). Installs three.js + playwright-core and a Python venv with numpy + scipy.
# Nothing else is downloaded: figures, sets, textures, music and sounds are all code.
set -e; cd "$(dirname "$0")"
for c in ffmpeg node python3; do command -v $c >/dev/null || { echo "install $c first"; exit 1; }; done
[ -x "${CHROME:-/usr/bin/google-chrome}" ] || echo "warn: Chrome not found at ${CHROME:-/usr/bin/google-chrome}; set CHROME=/path/to/chrome"
[ -d node_modules/three ] && [ -d node_modules/playwright-core ] || npm install --silent
[ -d .venv ] || python3 -m venv .venv
.venv/bin/pip install -q numpy scipy
echo "ready. Test: ./run.sh sheet work-in-silence work/test 1.5,13.3,22.8,38.6 4x1 0.4"
