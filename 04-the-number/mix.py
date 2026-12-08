# The Number Above His Head: three Pixabay tracks per section, the treatment's silences,
# synthesized foley on the frame, beds, and the user's narration -> out/mix.wav
# No narration.wav yet? It writes a music + foley preview instead (out/mix.wav, no voice).
import os, sys, json, subprocess
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, 'engine'))
from mixlib import *
import soundfile as sf

M = Mix(HERE); put = M.put
LN = [l['t0'] for l in json.load(open(os.path.join(HERE, 'lines.json'), encoding='utf-8'))]
LE = [l['t1'] for l in json.load(open(os.path.join(HERE, 'lines.json'), encoding='utf-8'))]
DUR = M.dur

def track(name):
    """Decode an mp3 to float32 stereo at the mix rate (ffmpeg)."""
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(HERE, 'music', name), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()

def lay(name, t0, t1, start=0.0, fi=1.0, fo=1.5, gain=1.0):
    """Place track[start : start + (t1-t0)] at t0 with fades."""
    x = track(name); n = int((t1 - t0) * SR); a = int(start * SR); x = x[a:a + n]
    n = len(x); env = np.ones(n, np.float32)
    i, o = min(n, int(fi * SR)), min(n, int(fo * SR))
    if i: env[:i] = np.linspace(0, 1, i)
    if o: env[-o:] = np.minimum(env[-o:], np.linspace(1, 0, o))
    i0 = int(t0 * SR); M.music[i0:i0 + n] += x * env[:, None] * gain

def dip(t0, t1, depth=0.0, fade=.12):
    """Brief music drop (a 'beat' out) without touching ambience."""
    a = np.ones(M.N, np.float32); i0, i1, f = int(t0 * SR), int(t1 * SR), int(fade * SR)
    a[i0:i1] = depth; a[i0 - f:i0] = np.linspace(1, depth, f); a[i1:i1 + f] = np.linspace(depth, 1, f)
    M.music *= a[:, None]

# 1-7: hook -> making him wait (cool jazz 7)
lay('cafe_cool-jazz-session-7.mp3', 0, LN[21] - .1, fi=.6, fo=.5)
dip(LN[2] + 2.0, LN[2] + 2.9)                      # one beat out on "มีเลขแค่สาม"
# 9-12: the box -> the smile (Evening On Your Shoulder), fades in under the handwriting
lay('reveal_evening-on-your-shoulder-1.mp3', LN[25] - .3, LN[42] - .6, fi=3.0, fo=1.2)
# 13-14: the summary (cool jazz 8), one beat of room tone first
lay('summary_cool-jazz-session-8.mp3', LN[42] + .3, DUR, fi=1.2, fo=2.6)

# the treatment's silences (music + ambience carved; foley and voice stay)
M.silence(LN[13] - .05, LN[14] - .1, fade=.08)     # stops dead on "เร็วๆ หน่อย ไม่มีเวลา"
M.silence(LN[21] - .1, LN[25] - .3, fade=.3)       # section 8 handled by room tone only (bed added after)
M.silence(LN[36] - .4, LN[37], fade=.2)            # silence before "แก้วเดียว"

FX = {
  'step': lambda: step(.35), 'stamp': lambda: thump(.55, 90) + 0, 'pop': lambda: pop(.5),
  'swish': lambda: whoosh(.35, .35), 'iris': lambda: whoosh(.5, .45), 'ping': lambda: chime('E6', .35),
  'whistle_down': lambda: whistle_down(), 'bell': lambda: shop_bell(), 'pour': lambda: pour(.8),
  'clink': lambda: ding(.18), 'squeak': lambda: squeak(), 'tap': lambda: click(1.2, .35),
  'thump_card': lambda: thump(.4, 140), 'drop': lambda: thump(.35, 70), 'rustle': lambda: rustle(.7, .55),
  'door': lambda: knock(.5), 'shimmer': lambda: sparkle(.5, 14, 1.2), 'slide': lambda: rustle(.45, .35),
}
def whistle_down(d=.7, v=.35):
    tt = t_(d); f = 1600 - 1100 * (tt / d) ** .8
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, tt / .03) * np.minimum(1, (d - tt) / .1) * v).astype(np.float32)
def shop_bell(v=.35):
    x = S.note('hand_chimes', 'A6', 1.2, vel=v); y = S.note('hand_chimes', 'E7', 1.0, vel=v * .7)
    out = np.zeros(max(len(x), len(y) + int(.09 * SR)), np.float32); out[:len(x)] += x; out[int(.09 * SR):int(.09 * SR) + len(y)] += y
    return out
def pour(d=.8, v=.4): return (bp(noise(d), 600, 3000) * (.6 + .4 * np.sin(np.linspace(0, 40, int(round(d * SR))))) * np.sin(np.linspace(0, np.pi, int(round(d * SR)))) * v * .4).astype(np.float32)
def squeak(d=.25, v=.25):
    tt = t_(d); f = 2200 + 600 * np.sin(2 * np.pi * 9 * tt)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.linspace(0, np.pi, len(tt))) * v * .4).astype(np.float32)

for e in M.ev:                                      # foley on the frame, honouring each event's gain
    f = FX.get(e['type'])
    if f is None: print('no sound for', e['type']); continue
    x = f()
    if x.ndim > 1: x = x.mean(1)
    put(M.fx, x.astype(np.float32), e['t'], float(e.get('gain', 1)), float(R.uniform(-.25, .25)))

def tick_bed(d, v=1.0, rate=1.0):
    x = np.zeros(int(round(d * SR)), np.float32); c = click(2.0, .25 * v); c = c.mean(1) if c.ndim > 1 else c
    for k in range(int(d * rate)):
        i = int(k / rate * SR); x[i:i + len(c)] += c[:len(x) - i]
    return x
# beds
M.bed(0, LN[3], lambda d: city(d, .8), .4, .4, .4)                          # warm street air
M.bed(LN[3], LN[9], roomtone, .3)                                           # rules
M.bed(LN[9] - .3, LN[19], lambda d: roomtone(d) + tick_bed(d, .4), .4)      # café + mantel clock
M.bed(LN[19], LN[21], lambda d: roomtone(d) + tick_bed(d, 1.0), .45)       # waiting: clock louder
M.bed(LN[21] - .1, LN[23], roomtone, .45, .2, .3)                           # "ขอโทษนะหนู": room tone only
M.bed(LN[23], LN[25], lambda d: city(d, .7), .4, .3, .4)                    # the run, across the street
M.bed(LN[25], LN[29], roomtone, .3); M.bed(LN[29], LN[35], lambda d: roomtone(d) * .7, .3)   # empty café, night hush
M.bed(LN[35], LN[42], lambda d: roomtone(d) + tick_bed(d, .35), .35)       # Monday
M.bed(LN[42], DUR, roomtone, .28, .4, 1.2)                                  # summary

if os.path.exists(os.path.join(HERE, 'narration.wav')):
    M.master()
else:  # preview without the voice: the same balance the master would give, minus ducking
    out = M.music * .32 + M.fx * .85 + M.amb * .7
    out = limit(out.astype(np.float32), .95)
    od = os.environ.get('OUT') or os.path.join(HERE, 'out'); os.makedirs(od, exist_ok=True)
    sf.write(os.path.join(od, 'mix.wav'), out[:int(DUR * SR)], SR)
    print('preview mix (no narration.wav yet)', round(DUR, 2), 's')
