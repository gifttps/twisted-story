"""Repair lines.json: lines Whisper skipped get times by character share, then every
line start snaps to the nearest pause in the narration.  usage: python fixtimes.py <film_dir>"""
import json, sys, pathlib, re
import numpy as np, soundfile as sf

film = pathlib.Path(sys.argv[1])
L = json.loads((film / "lines.json").read_text(encoding="utf-8"))
y, sr = sf.read(film / "narration.wav")
if y.ndim > 1: y = y.mean(1)
hop = int(sr * 0.02)
rms = np.sqrt(np.convolve(y ** 2, np.ones(hop) / hop, "same")[::hop])
thr = max(np.percentile(rms, 20) * 2.5, 0.004)
quiet = rms < thr
# pauses: runs of >= 0.18 s quiet -> midpoint
pauses, i = [], 0
while i < len(quiet):
    if quiet[i]:
        j = i
        while j < len(quiet) and quiet[j]: j += 1
        if (j - i) * 0.02 >= 0.18: pauses.append(((i + j) / 2) * 0.02)
        i = j
    else: i += 1
pauses = np.array(pauses)
dur = len(y) / sr

n = len(L)
ok = [l["t1"] - l["t0"] > 0.4 for l in L]
for k in range(1, n):  # non-monotonic starts are unreliable
    if L[k]["t0"] < L[k - 1]["t0"]: ok[k] = False
k = 0
while k < n:
    if ok[k]: k += 1; continue
    m = k
    while m < n and not ok[m]: m += 1
    a = L[k - 1]["t1"] if k > 0 else 0.0
    b = L[m]["t0"] if m < n else dur
    if k > 0 and m < n and ok[k - 1]:
        a = L[k - 1]["t0"] + 0.4 if L[k - 1]["t1"] - L[k - 1]["t0"] > (b - L[k-1]["t0"]) else a
    chars = [len(re.sub(r"\s", "", L[j]["text"])) for j in range(k, m)]
    tot, acc = sum(chars), a
    for j, c in zip(range(k, m), chars):
        L[j]["t0"] = acc; acc += (b - a) * c / tot; L[j]["t1"] = acc
    k = m
# snap starts to pauses
for j in range(1, n):
    t = L[j]["t0"]
    if len(pauses):
        p = pauses[np.argmin(abs(pauses - t))]
        if abs(p - t) < 0.9: L[j]["t0"] = float(p)
for j in range(n):
    L[j]["t0"] = round(max(L[j]["t0"], L[j - 1]["t0"] + 0.5 if j else 0), 2)
for j in range(n - 1):
    L[j]["t1"] = L[j + 1]["t0"]
L[-1]["t1"] = round(dur, 2)
(film / "lines.json").write_text(json.dumps(L, ensure_ascii=False, indent=1), encoding="utf-8")
print(film.name, "dur", round(dur, 2), "pauses", len(pauses))
for l in L: print(l["i"], l["t0"], l["t1"], l["text"][:22])
