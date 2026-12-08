#!/bin/sh
# One command: picture + score + mix + master -> knocks.mp4, poster.jpg (3D Cartoon, 1080x1920, 30 fps)
#   sh build.sh              WORKERS=2 by default; SSAA=2 (set SSAA=1.5 for a faster render)
set -e
LIB=${LIB:-/c/Users/Administrator/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
PY="$LIB/.venv/bin/python"; [ -x "$PY" ] || PY="$LIB/.venv/Scripts/python.exe"
SIZE=1080x1920; FPS=30; NAME=knocks; SSAA=${SSAA:-2}; OUT="$HERE/out"; mkdir -p "$OUT"
cd "$LIB"
"$PY" core/audio/sampler.py --need "$HERE/mix.py"
node core/render/events.mjs "$HERE" --size $SIZE
OUT="$OUT" "$PY" "$HERE/mix.py"
# picture in 20 s slices (?t0=&len=), so a crash costs one slice; joined losslessly
HW=$(cygpath -m "$HERE" 2>/dev/null || echo "$HERE")
DUR=$("$PY" -c "import json;print(json.load(open('$HW/events.json'))['dur'])")
N=$("$PY" -c "import math;print(math.ceil($DUR/20))")
: > "$OUT/list.txt"; i=0
while [ $i -lt $N ]; do
  T0=$((i*20))
  [ -s "$OUT/part$i.mp4" ] || node core/render/video.mjs "$HERE" --fps $FPS --workers ${WORKERS:-2} --size $SIZE --q "t0=$T0&len=20&ssaa=$SSAA" --out "$OUT/part$i.mp4"
  echo "file 'part$i.mp4'" >> "$OUT/list.txt"; i=$((i+1))
done
ffmpeg -v error -y -f concat -safe 0 -i "$OUT/list.txt" -c copy "$OUT/video.mp4"
sh core/render/mux.sh "$OUT/video.mp4" "$OUT/mix.wav" "$HERE/$NAME.mp4" $FPS 0
ffmpeg -v error -y -ss 115 -i "$HERE/$NAME.mp4" -frames:v 1 -q:v 2 "$HERE/poster.jpg"
echo "done: $HERE/$NAME.mp4"
