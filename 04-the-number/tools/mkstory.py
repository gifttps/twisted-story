"""story.json (every line: th, en, scene) from scenes.json; lines.json estimated if there is no narration yet.
usage: python mkstory.py <film_dir> [--estimate]"""
import json, sys, pathlib
F = pathlib.Path(sys.argv[1])
sc = json.loads((F / 'scenes.json').read_text(encoding='utf-8'))
story = []
for s in sc:
    for th, en in zip(s['th'], s['en']): story.append({'th': th, 'en': en, 'scene': s['id']})
(F / 'story.json').write_text(json.dumps(story, ensure_ascii=False, indent=1), encoding='utf-8')
if '--estimate' in sys.argv:
    RATE, GAP = 13.0, 0.45; t = 0.6; out = []
    for i, l in enumerate(story):
        d = len(l['th'].replace(' ', '')) / RATE
        out.append({'i': i, 'text': l['th'], 't0': round(t, 2), 't1': round(t + d, 2)}); t += d + GAP
    (F / 'lines.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf-8')
    print('estimated lines.json, end', round(t, 1))
print('story lines', len(story))
