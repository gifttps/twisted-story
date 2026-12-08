#!/bin/sh
# copy the shared engine and fonts into each film folder (films stay self-contained)
HERE=$(cd "$(dirname "$0")/.." && pwd)
for f in 01-laughs 02-candle 03-knocks; do
  mkdir -p "$HERE/$f/engine" "$HERE/$f/fonts"
  cp "$HERE"/shared/*.js "$HERE"/shared/*.py "$HERE/$f/engine/"
  cp ~/lemo-my-styles/cartoon-3d/demo/fonts/* "$HERE/$f/fonts/"
  [ -f "$HERE/$f/index.html" ] || cat > "$HERE/$f/index.html" <<'H'
<!doctype html>
<html><head><meta charset="utf-8"><title>film</title>
<style>html,body{margin:0;background:#000;overflow:hidden}#stage,#ov{position:absolute;left:0;top:0}canvas{display:block}</style>
<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script>
</head><body><div id="stage"></div><canvas id="ov"></canvas>
<script type="module" src="film.js"></script></body></html>
H
done
echo synced
