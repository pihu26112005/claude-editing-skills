#!/usr/bin/env bash
# run.sh <reel folder> [voice.mp3] [--preview]: make a map short.
#   reel folder = script.txt + story.js (see README.md). Output: <reel folder>/<name>.mp4 (work files in <reel folder>/work/)
#   voice.mp3   = your own recording (e.g. ElevenLabs). Without it a free draft voice is used.
#   --preview   = half size, fast, for checking timing.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
pick_py() { for p in "${PY:-}" "$here/.venv/bin/python" "$here/../../venv/bin/python"; do [ -n "$p" ] && [ -x "$p" ] && { echo "$p"; return; }; done; echo python3; }
PY="$(pick_py)"
reel="$(cd "$1" && pwd)"; shift; mp3=""; scale=1
for a in "$@"; do case "$a" in --preview) scale=0.5 ;; *) mp3="$(realpath "$a")" ;; esac; done
work="$reel/work"; mkdir -p "$work"; name="$(basename "$reel")"
[ -f "$here/data/layers.json" ] || "$PY" "$here/tools/fetch_map.py"
[ -d "$here/node_modules/playwright-core" ] || (cd "$here" && npm install --silent)
if [ -n "$mp3" ]; then "$PY" "$here/tools/voice.py" "$reel" "$work" --mp3 "$mp3"; else "$PY" "$here/tools/voice.py" "$reel" "$work"; fi
node "$here/render.mjs" "$reel" "$work" video "$scale"
"$PY" "$here/tools/mix.py" "$work"
out="$reel/$name.mp4"; [ "$scale" = 1 ] || out="$reel/$name-preview.mp4"
ffmpeg -v error -y -i "$work/picture.mp4" -i "$work/audio.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "$out"
echo "done: $out"
