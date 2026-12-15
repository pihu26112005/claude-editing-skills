#!/bin/bash
# run.sh <cmd> <slug> <work> [args]: renders reels/<slug> with the engine in this folder. <work> is a scratch job folder.
#   ./run.sh sheet <slug> <work> t1,t2,... 6x2 [scale]   contact sheet -> <work>/sheet.jpg
#   ./run.sh still <slug> <work> t1,t2 [scale]          raw stills -> <work>/still_<t>.jpg
#   ./run.sh seg   <slug> <work> [scale]                full render, one browser per shot -> <work>/picture.mp4 (finished shots are kept)
#   ./run.sh post  <slug> <work>                        music + sound effects -> <work>/final.mp4 (-14 LUFS)
set -e; here="$(cd "$(dirname "$0")" && pwd)"
cmd=$1; reel="$here/reels/$2"; [ -f "$reel/scene.js" ] || { echo "no reel at $reel"; exit 1; }
mkdir -p "$3" "$here/assets/rocketbox"; work="$(cd "$3" && pwd)"; shift 3; PY=$here/.venv/bin/python
[ -f "$work/timeline.json" ] || python3 -c "import json;s=json.load(open('$reel/script.json'));json.dump({'duration':s['end'],'lines':{},'words':[]},open('$work/timeline.json','w'))"
cd "$here"
case $cmd in
  post)  "$PY" post.py "$reel" "$work" ;;
  still) rm -f "$work"/still_*; node render.mjs "$reel" "$work" still "$@" ;;
  sheet) ./sheet.sh "$reel" "$work" "$@" ;;
  seg)   ./seg.sh "$reel" "$work" "$@" ;;
  *) echo "unknown command: $cmd (sheet | still | seg | post)"; exit 1 ;;
esac
