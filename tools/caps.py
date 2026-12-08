"""lines.json + subs.json ([[th, en], ...] per line) -> caps.json [[t0, t1, th, en], ...] for the page and subtitles_*.srt.
usage: python caps.py <film_dir>"""
import json, sys, pathlib
film = pathlib.Path(sys.argv[1])
L = json.loads((film / "lines.json").read_text(encoding="utf-8"))
S = json.loads((film / "subs.json").read_text(encoding="utf-8"))
assert len(L) == len(S), (len(L), len(S))
caps = []
for l, (th, en) in zip(L, S):
    t0, t1 = l["t0"], l["t1"]
    t1 = max(t1, t0 + 1.8)  # hold at least 1.8 s (DIRECTOR 7)
    caps.append([round(t0, 2), round(t1, 2), th, en])
for i in range(len(caps) - 1):  # no overlaps
    caps[i][1] = min(caps[i][1], caps[i + 1][0] - .02)
(film / "caps.json").write_text(json.dumps(caps, ensure_ascii=False, indent=0), encoding="utf-8")
def ts(t):
    h, r = divmod(t, 3600); m, s = divmod(r, 60); return f"{int(h):02}:{int(m):02}:{int(s):02},{int(round((s % 1) * 1000)):03}"
for lang, f in (("th", lambda c: c[2]), ("en", lambda c: c[3]), ("bilingual", lambda c: c[2] + "\n" + c[3])):
    out = "\n".join(f"{i + 1}\n{ts(c[0])} --> {ts(c[1])}\n{f(c)}\n" for i, c in enumerate(caps))
    (film / f"subtitles_{lang}.srt").write_text(out, encoding="utf-8")
print(film.name, len(caps), "cues")
