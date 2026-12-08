"""Write subtitles_th.srt, subtitles_en.srt, subtitles_bilingual.srt with the same cue
intervals the film draws on screen (film.js srtCues): usage python tools/subs.py <film_dir>"""
import json, sys, pathlib
film = pathlib.Path(sys.argv[1])
ln = json.loads((film / 'lines.json').read_text(encoding='utf-8'))
st = json.loads((film / 'story.json').read_text(encoding='utf-8'))
cues = []
for i, l in enumerate(ln):
    t1 = min(ln[i + 1]['t0'] - .05, max(l['t1'] + .35, l['t0'] + 1.8)) if i + 1 < len(ln) else l['t1'] + .6
    cues.append((l['t0'], t1, st[i]['th'], st[i]['en']))
def fmt(s):
    ms = int(round(max(0, s) * 1000)); return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"
for name, pick in [('th', lambda c: c[2]), ('en', lambda c: c[3]), ('bilingual', lambda c: c[2] + '\n' + c[3])]:
    out = '\n'.join(f"{k + 1}\n{fmt(c[0])} --> {fmt(c[1])}\n{pick(c)}\n" for k, c in enumerate(cues))
    (film / f'subtitles_{name}.srt').write_text(out, encoding='utf-8')
print('subtitles:', len(cues), 'cues x 3 files')
