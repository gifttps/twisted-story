#!/bin/sh
# sh shared/newfilm.sh <film_dir> <name> "<title>" <poster_line>: copies the series template into a film folder
D=$1; T=$(cd "$(dirname "$0")" && pwd)/template
mkdir -p "$D/engine" "$D/tools" "$D/music" "$D/out"
cp "$T/main.js" "$D/"; sed "s#__TITLE__#$3#" "$T/index.html" > "$D/index.html"
cp -r "$T/fonts" "$D/"; cp "$T/engine/mixlib.py" "$D/engine/"; cp "$T/tools/"*.py "$D/tools/"
cp "$T/../series/"*.js "$D/engine/"
sed -e "s#__NAME__#$2#g" -e "s#__POSTER__#$4#" "$T/build.sh" > "$D/build.sh"
