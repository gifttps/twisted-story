"""Director's package from one film's scenes.json + meta.json.
usage: python mkpackage.py <film_dir>
writes: scenes.json (adds lines / start / end estimates), script.md, director.md, handoff.txt
Timing estimate: 12 Thai characters a second plus 0.7 s between lines (film 04's real recording ran at that pace).
"""
import json, re, sys, pathlib
F = pathlib.Path(sys.argv[1])
sc = json.loads((F / 'scenes.json').read_text(encoding='utf-8'))
M = json.loads((F / 'meta.json').read_text(encoding='utf-8'))
RATE, GAP = 12.0, 0.7
chars = lambda s: len(re.sub(r'[\s"“”]', '', s))
t, k = 0.4, 0
for s in sc:
    assert len(s['th']) == len(s['en']), s['id']
    s['lines'] = [k, k + len(s['th']) - 1]; s['start'] = round(t, 1)
    for l in s['th']: t += chars(l) / RATE + GAP; k += 1
    s['end'] = round(t, 1)
(F / 'scenes.json').write_text(json.dumps(sc, ensure_ascii=False, indent=1), encoding='utf-8')
total = t
mmss = lambda x: f"{int(x // 60)}:{x % 60:04.1f}"
title = f"{M['title_th']} · {M['title_en']}"
narr = '\n\n'.join('\n'.join(s['th']) for s in sc)
eng = '\n\n'.join('\n'.join(s['en']) for s in sc)
cap = M['captions'].split('\n')[0].replace('TH: ', '')

# script.md
beats = '\n'.join(f"| {s['title']} | {mmss(s['start'])}–{mmss(s['end'])} |" for s in sc)
(F / 'script.md').write_text(f"""# {title}

Psychology twist story. Teaches: {M['teaches']}
Narrator: {M['narrator']} No mascot.

## Beat map (estimated ~{mmss(total)}; the real recording sets the final timing)

| Beat | Time |
|---|---|
{beats}

Misdirection: {M['misdirection']}
Planted details (all flip at the reveal): {' · '.join(M['planted'])}.

## Narration (Thai, spoken text only)

{narr}

## English translation (for bilingual subtitles)

{eng}

## Post package

Caption: {cap}
""", encoding='utf-8')

# director.md
chars_tbl = '\n'.join(f"| **{a}** | {b} |" for a, b in M['characters'])
def scene_md(s):
    subs = '\n'.join(f"- {a}\n  - {b}" for a, b in zip(s['th'], s['en']))
    return f"""### Scene {s['id']} — {s['title']}  ({mmss(s['start'])}–{mmss(s['end'])})

**Narration (verbatim):** {' '.join(s['th'])}

**Subtitles TH / EN:**

{subs}

**Visual:** {s['visual']}

**Action / expression:** {s['action']}

**Camera:** {s['camera']}

**Lighting, palette, effects:** {s['look']}

**Sound & music:** {s['sound']}
"""
scenes_md = '\n'.join(scene_md(s) for s in sc)
(F / 'director.md').write_text(f"""# {title} — Director's package

## 1. Video concept

- **Title:** {title}
- **Type:** story (เล่าเรื่อง). No Sprouty, no mascot, no presenter: only the story's own characters.
- **Viewer promise:** {M['promise']}
- **Psychology taught:** {M['teaches']} Truth status: {M['facts']}
- **Narrative engine:** world-rule mystery → misdirection → reveal through planted details → echo line → classroom-style summary with three tips.
- **Emotional arc:** {M['arc']}
- **Style:** Lemo-Opuscar *Mid-century Cartoon*: 1950s flat colour printed slightly off its ink line, geometric people whose bodies hold still while hands, eyes and mouths act, colour-plane rooms, numbered medallions for the rules and the tips, cool-jazz combo. Vertical 1080×1920.
- **Estimated length:** ~{mmss(total)} at film 04's reading pace.

## 2. สคริปต์พากย์เสียงสำหรับ Google AI Studio

```
{narr}
```

## 3. Voice style direction (paste into AI Studio's style box, not into the script)

```
{M['voice']}
```

## 4. Scene-by-scene storyboard

Timing is provisional, estimated from script length (~{mmss(total)}). The editor retimes every scene and subtitle cue to the real recorded voice; narration is never cut to fit an estimate.

### Characters and props (continuity sheet)

| Who / what | Design (keep identical in every scene) |
|---|---|
{chars_tbl}

{scenes_md}
## 5. Production handoff

The full self-contained brief (format, builder, voice, music, subtitles, fact notes, full narration, every scene) is in [handoff.txt](handoff.txt).

## 6. Post captions (Shorts / TikTok / Reels)

```
{M['captions']}
```
""", encoding='utf-8')

# handoff.txt
def scene_txt(s):
    subs = '\n'.join(f"    TH: {a}\n    EN: {b}" for a, b in zip(s['th'], s['en']))
    return f"""SCENE {s['id']} — {s['title']} ({mmss(s['start'])}–{mmss(s['end'])})
  Narration: {' '.join(s['th'])}
  Subtitles:
{subs}
  Visual: {s['visual']}
  Action: {s['action']}
  Camera: {s['camera']}
  Look: {s['look']}
  Sound: {s['sound']}
"""
chars_txt = '\n'.join(f"- {a}: {b}" for a, b in M['characters'])
(F / 'handoff.txt').write_text(f"""PRODUCTION HANDOFF — {title}

FORMAT: vertical 1080x1920, 24 fps (Mid-century Cartoon style runs poses on twos = 12 fps, camera at 24), ~{mmss(total)} depending on the recorded voice. MP4 H.264 + AAC, -14 LUFS.
BUILDER: Lemo-Opuscar library, style "midcentury-toon" (Mid-century Cartoon). Code-built picture only: no stock images, no generated images, no copyrighted characters.
TYPE: story. No mascot, no presenter.
VOICE: the user's own Thai recording made in Google AI Studio from the script below (narration.wav). Align subtitles and scene starts to the real waveform (faster-whisper word timing), not to the estimates.
MUSIC: downloaded royalty-free tracks (see CREDITS) as the bed, ducked under the voice; music drops out at the marked silences. Foley/SFX synthesized in code.
SUBTITLES: Thai on top (larger, primary) with English directly beneath (smaller) in one caption card (paper slab, thin ink border, bottom-centre, inside the platform safe zone). Export subtitles_th.srt, subtitles_en.srt, subtitles_bilingual.srt timed to the real audio.
FONTS: Mitr (Thai), Jost and Alfa Slab One (Latin), all OFL.
PSYCHOLOGY: {M['teaches']}
VIEWER PROMISE: {M['promise']}
MISDIRECTION: {M['misdirection']}
PLANTED DETAILS: {' · '.join(M['planted'])}.
FACT NOTES: {M['facts']}

FULL NARRATION (verbatim):
{narr}

VOICE DIRECTION:
{M['voice']}

CHARACTERS AND PROPS:
{chars_txt}

SCENES:
{chr(10).join(scene_txt(s) for s in sc)}
POST CAPTIONS:
{M['captions']}
""", encoding='utf-8')
print(F.name, len(sc), 'scenes', sum(len(s['th']) for s in sc), 'lines, est', mmss(total))
