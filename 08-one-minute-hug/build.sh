#!/bin/sh
# One command: (align) + picture + mix + master -> one-minute-hug.mp4, poster.jpg, 3 SRTs
# Mid-century Cartoon, 1080x1920, 24 fps. Psychology twist series (shared engine in ../shared/series).
#   sh build.sh                with narration.wav in this folder: aligns the film to your voice first
#   sh build.sh                without it: estimated timings, music + foley preview (no voice)
#   WORKERS=1 sh build.sh      if the machine runs out of memory
#   ALIGN=0 sh build.sh        keep the current lines.json (skip re-aligning to the voice)
set -e
LIB=${LIB:-/c/Users/Administrator/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
export LIB PYTHONIOENCODING=utf-8
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
PY="$LIB/.venv/bin/python"; [ -x "$PY" ] || PY="$LIB/.venv/Scripts/python.exe"
SIZE=1080x1920; FPS=24; NAME=one-minute-hug; OUT="$HERE/out"; mkdir -p "$OUT"
HW=$(cygpath -m "$HERE" 2>/dev/null || echo "$HERE")
# the page is served from this folder only, so the shared series engine is copied in
[ -d "$HERE/../shared/series" ] && cp "$HERE/../shared/series/"*.js "$HERE/../shared/series/"*.py "$HERE/engine/"

if [ -f "$HERE/narration.wav" ]; then
  echo "== aligning the film to narration.wav"
  if [ "${ALIGN:-1}" = 1 ]; then WHISPER=${WHISPER:-medium} "$PY" "$HERE/tools/align.py" "$HERE"; else echo "   (ALIGN=0: keeping lines.json)"; fi
  rm -f "$OUT"/part*.mp4 "$OUT"/.preview   # timings changed: re-render every slice
else
  echo "== no narration.wav yet: estimated timings, preview without voice"
  "$PY" "$HERE/tools/mkstory.py" "$HERE" --estimate; NAME=${NAME}_preview; touch "$OUT/.preview"
fi
"$PY" "$HERE/tools/mkstory.py" "$HERE"       # story.json (th/en per line) from scenes.json

cd "$LIB"
"$PY" core/audio/sampler.py --need "$HERE/mix.py"
node core/render/events.mjs "$HERE" --size $SIZE
OUT="$OUT" "$PY" "$HERE/mix.py"

# picture in 20 s slices (?t0=&len=), so a crash costs one slice; joined losslessly
DUR=$("$PY" -c "import json;print(json.load(open('$HW/events.json'))['dur'])")
N=$("$PY" -c "import math;print(math.ceil($DUR/20))")
: > "$OUT/list.txt"; i=0
while [ $i -lt $N ]; do
  T0=$((i*20))
  [ -s "$OUT/part$i.mp4" ] || node core/render/video.mjs "$HERE" --fps $FPS --workers ${WORKERS:-2} --size $SIZE --q "t0=$T0&len=20" --out "$OUT/part$i.mp4"
  echo "file 'part$i.mp4'" >> "$OUT/list.txt"; i=$((i+1))
done
ffmpeg -v error -y -f concat -safe 0 -i "$OUT/list.txt" -c copy "$OUT/video.mp4"
sh core/render/mux.sh "$OUT/video.mp4" "$OUT/mix.wav" "$HERE/$NAME.mp4" $FPS 4
"$PY" "$HERE/tools/subs.py" "$HERE"
POS=$("$PY" -c "import json;L=json.load(open('$HW/lines.json',encoding='utf-8'));print(L[30]['t0']+1.2)")
ffmpeg -v error -y -ss "$POS" -i "$HERE/$NAME.mp4" -frames:v 1 -q:v 2 "$HERE/poster.jpg"
echo "done: $HERE/$NAME.mp4"
