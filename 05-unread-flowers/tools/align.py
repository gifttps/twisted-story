"""Align a known Thai script to a narration WAV.

usage: python align.py <film_dir>
reads  <film_dir>/director.md (or script.md): the fenced "Google AI Studio" narration block, and narration.wav
writes <film_dir>/lines.json : [{i, text, t0, t1}] one entry per script line
"""
import json, re, sys, difflib, pathlib
from faster_whisper import WhisperModel

film = pathlib.Path(sys.argv[1])
block = None
for name in ("director.md", "script.md"):
    f = film / name
    if f.exists():
        m = re.search(r"Google AI Studio[^\n]*\s*\n```[^\n]*\n(.*?)\n```", f.read_text(encoding="utf-8"), re.S)
        if m:
            block = m.group(1)
            break
if block is None:
    sys.exit("no 'Google AI Studio' narration block in director.md or script.md")
lines = [l.strip() for l in block.splitlines() if l.strip()]

U = ["ศูนย์", "หนึ่ง", "สอง", "สาม", "สี่", "ห้า", "หก", "เจ็ด", "แปด", "เก้า"]
def thai_num(n):
    """0..9999 as spoken Thai (whisper writes digits, the script spells numbers out)."""
    if n == 0: return U[0]
    out = ""
    for v, name in ((1000, "พัน"), (100, "ร้อย")):
        if n >= v: out += U[n // v] + name; n %= v
    t, u = divmod(n, 10)
    if t: out += ("" if t == 1 else "ยี่" if t == 2 else U[t]) + "สิบ"
    if u: out += "เอ็ด" if (u == 1 and (t or out)) else U[u]
    return out
digits = lambda s: re.sub(r"\d+", lambda m: thai_num(int(m.group())) if len(m.group()) < 5 else m.group(), s)

import os
model = WhisperModel(os.environ.get("WHISPER", "small"), device="cpu", compute_type="int8")
segs, _ = model.transcribe(str(film / "narration.wav"), language="th", word_timestamps=True,
                           vad_filter=True, condition_on_previous_text=False, temperature=0.0)
chars, times = [], []
for s in segs:
    for w in s.words:
        txt = re.sub(r"[\s.,!?…\"']+", "", digits(w.word))
        n = max(len(txt), 1)
        for k, c in enumerate(txt):
            chars.append(c)
            times.append(w.start + (w.end - w.start) * k / n)
heard = "".join(chars)
norm = lambda s: re.sub(r"[\s…,.!?\"'“”]", "", s)

# one global, order-preserving alignment (edit distance) of the whole script against what was heard:
# matches can never cross, so a misheard stretch only costs the lines inside it
import numpy as np
S = "".join(norm(l) for l in lines); n, m = len(S), len(heard)
Ha = np.array([ord(c) for c in heard]); ar = np.arange(m + 1)
D = np.zeros((n + 1, m + 1), np.int32); D[0] = ar
for i in range(1, n + 1):
    T = np.minimum(D[i - 1, :-1] + (Ha != ord(S[i - 1])), D[i - 1, 1:] + 1)
    T = np.concatenate([[i], T]); D[i] = np.minimum.accumulate(T - ar) + ar
s2h = [None] * n; i, j = n, m
while i > 0 and j > 0:
    c = 0 if S[i - 1] == heard[j - 1] else 1
    if D[i, j] == D[i - 1, j - 1] + c:
        if c == 0: s2h[i - 1] = j - 1
        i -= 1; j -= 1
    elif D[i, j] == D[i - 1, j] + 1: i -= 1
    else: j -= 1
out, pos, hits = [], 0, 0
for i, l in enumerate(lines):
    L = len(norm(l)); idx = [s2h[k] for k in range(pos, pos + L) if s2h[k] is not None]; pos += L
    rec = {"i": i, "text": l, "t0": None, "t1": None}
    if len(idx) >= .35 * L:
        t0, t1 = times[idx[0]], times[idx[-1]] + .25
        if t1 - t0 <= L / 13 * 2.2 + 1.5:          # a real line, not chars scattered over a gap
            rec["t0"], rec["t1"] = t0, t1; hits += 1
    out.append(rec)
# lines the walk could not place: share the gap between their placed neighbours by length
total = times[-1] + .5 if times else 0
i = 0
while i < len(out):
    if out[i]["t0"] is not None: i += 1; continue
    j = i
    while j < len(out) and out[j]["t0"] is None: j += 1
    g0 = out[i - 1]["t1"] + .2 if i else 0.0
    g1 = out[j]["t0"] - .2 if j < len(out) else total
    w = [len(norm(out[k]["text"])) for k in range(i, j)]; W = sum(w); t = g0
    for k in range(i, j):
        d = (g1 - g0) * w[k - i] / W; out[k]["t0"], out[k]["t1"] = t, t + d * .92; out[k]["guess"] = True; t += d
    i = j
# guessed runs: snap the line breaks to real pauses in the voice (the run's breaks are chosen together, in order,
# trading distance from the length-based estimate against how long each pause is)
import soundfile as sf
wav, wsr = sf.read(str(film / "narration.wav"), dtype="float32", always_2d=True); wav = wav.mean(1)
hop = int(wsr * .01); fr = len(wav) // hop
rms = np.sqrt(np.mean(wav[:fr * hop].reshape(fr, hop) ** 2, 1)); rms = np.convolve(rms, np.ones(5) / 5, "same")
quiet = rms < max(np.percentile(rms, 92) * .06, 1e-4)
pauses = []  # (start, end) in seconds, at least .18 s long
k = 0
while k < fr:
    if quiet[k]:
        e = k
        while e < fr and quiet[e]: e += 1
        if e - k >= 18: pauses.append((k * .01, e * .01))
        k = e
    else: k += 1
i = 0
while i < len(out):
    if not out[i].get("guess"): i += 1; continue
    j = i
    while j < len(out) and out[j].get("guess"): j += 1
    g0 = out[i - 1]["t1"] if i else 0.0
    g1 = out[j]["t0"] if j < len(out) else total
    cand = [p for p in pauses if g0 + .4 < (p[0] + p[1]) / 2 < g1 - .4]
    K = j - i - 1  # breaks needed inside the run
    if K > 0 and len(cand) >= K:
        w = [len(norm(out[q]["text"])) for q in range(i, j)]; W = sum(w)
        exp = [g0 + (g1 - g0) * sum(w[:q + 1]) / W for q in range(K)]
        span = (g1 - g0) / (K + 1)
        cost = lambda q, c: abs((cand[c][0] + cand[c][1]) / 2 - exp[q]) / span - 1.5 * min(cand[c][1] - cand[c][0], .8)
        P = len(cand); INF = 1e9
        best = [[INF] * P for _ in range(K)]; prev = [[-1] * P for _ in range(K)]
        for c in range(P): best[0][c] = cost(0, c)
        for q in range(1, K):
            for c in range(q, P):
                b, bp_ = INF, -1
                for c0 in range(q - 1, c):
                    if best[q - 1][c0] < b: b, bp_ = best[q - 1][c0], c0
                best[q][c] = b + cost(q, c); prev[q][c] = bp_
        c = min(range(P), key=lambda c: best[K - 1][c]); picks = [c]
        for q in range(K - 1, 0, -1): c = prev[q][c]; picks.append(c)
        picks = picks[::-1]
        starts = [g0] + [cand[c][1] - .05 for c in picks]; ends = [cand[c][0] + .1 for c in picks] + [g1]
        for q in range(i, j): out[q]["t0"], out[q]["t1"] = starts[q - i], ends[q - i]; out[q]["guess"] = "pause"
    i = j
for k in range(1, len(out)): out[k - 1]["t1"] = min(out[k - 1]["t1"], out[k]["t0"])
for r in out: r["t0"], r["t1"] = round(r["t0"], 2), round(r["t1"], 2)
(film / "lines.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
print(film.name, "placed", hits, "of", len(out), "lines; guessed:", [r["i"] for r in out if r.get("guess")], "last t1", out[-1]["t1"])
