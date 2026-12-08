"""Align a known Thai script to a narration WAV.

usage: python align.py <film_dir>
reads  <film_dir>/script.md (the fenced narration block) and narration.wav
writes <film_dir>/lines.json : [{i, text, t0, t1}] one entry per script line
"""
import json, re, sys, difflib, pathlib
from faster_whisper import WhisperModel

film = pathlib.Path(sys.argv[1])
md = (film / "script.md").read_text(encoding="utf-8")
block = re.search(r"Google AI Studio\n```\n(.*?)\n```", md, re.S).group(1)
lines = [l.strip() for l in block.splitlines() if l.strip()]

model = WhisperModel("small", device="cpu", compute_type="int8")
segs, _ = model.transcribe(str(film / "narration.wav"), language="th", word_timestamps=True, vad_filter=False)
chars, times = [], []
for s in segs:
    for w in s.words:
        txt = re.sub(r"\s+", "", w.word)
        n = max(len(txt), 1)
        for k, c in enumerate(txt):
            chars.append(c)
            times.append(w.start + (w.end - w.start) * k / n)
heard = "".join(chars)

norm = lambda s: re.sub(r"[\s…,.!?]", "", s)
script = "".join(norm(l) for l in lines)
bounds, pos = [], 0
for l in lines:
    bounds.append((pos, pos + len(norm(l))))
    pos += len(norm(l))

sm = difflib.SequenceMatcher(None, script, heard, autojunk=False)
s2h = [None] * len(script)
for a, b, n in sm.get_matching_blocks():
    for k in range(n):
        s2h[a + k] = b + k

def t_at(idx, forward=True):
    rng = range(idx, len(script)) if forward else range(idx, -1, -1)
    for j in rng:
        if s2h[j] is not None:
            return times[s2h[j]]
    return times[-1] if forward else 0.0

out = []
for i, (a, b) in enumerate(bounds):
    t0 = t_at(a, True)
    t1 = t_at(b - 1, False) + 0.25
    out.append({"i": i, "text": lines[i], "t0": round(t0, 2), "t1": round(t1, 2)})
# make monotonic, close gaps
for i in range(1, len(out)):
    if out[i]["t0"] < out[i - 1]["t0"]:
        out[i]["t0"] = out[i - 1]["t1"]
    out[i - 1]["t1"] = min(out[i - 1]["t1"], out[i]["t0"])
ratio = sm.ratio()
(film / "lines.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
print(film.name, "match ratio", round(ratio, 3), "lines", len(out), "last t1", out[-1]["t1"])
print("HEARD:", heard[:400])
