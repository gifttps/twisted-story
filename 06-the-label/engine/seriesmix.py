# Series mix kit (films 05-09): music lay-in from music/, beat dips, synthesized foley for every event type
# the films use, beds, and the voice-led master (or a voiceless preview while narration.wav is missing).
# Instruments used: hand_chimes
import os, json, subprocess
import numpy as np, soundfile as sf
from mixlib import *

class Film:
    def __init__(self, here):
        self.here = here; self.M = Mix(here)
        L = json.load(open(os.path.join(here, 'lines.json'), encoding='utf-8'))
        self.LN = [l['t0'] for l in L]; self.LE = [l['t1'] for l in L]; self.DUR = self.M.dur; self.missing = []

    def track(self, name):
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(self.here, 'music', name), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
                             capture_output=True, check=True).stdout
        return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()

    def lay(self, name, t0, t1, start=0.0, fi=1.0, fo=1.5, gain=1.0):
        """track[start : start + (t1-t0)] at t0 with fades; a track not downloaded yet is skipped (and named at the end)."""
        if not os.path.exists(os.path.join(self.here, 'music', name)): self.missing.append(name); return
        M = self.M; x = self.track(name); n = int((t1 - t0) * SR); a = int(start * SR); x = x[a:a + n]
        if len(x) < n:  # too short: loop it with a crossfade rather than leave a hole
            reps = [x]; xf = int(1.5 * SR)
            while sum(len(r) for r in reps) < n + xf: reps.append(x)
            y = reps[0]
            for r in reps[1:]:
                ramp = np.linspace(0, 1, xf, dtype=np.float32)[:, None]
                y = np.concatenate([y[:-xf], y[-xf:] * (1 - ramp) + r[:xf] * ramp, r[xf:]])
            x = y[:n]
        n = len(x); env = np.ones(n, np.float32)
        i, o = min(n, int(fi * SR)), min(n, int(fo * SR))
        if i: env[:i] = np.linspace(0, 1, i)
        if o: env[-o:] = np.minimum(env[-o:], np.linspace(1, 0, o))
        i0 = int(t0 * SR); M.music[i0:i0 + n] += x * env[:, None] * gain

    def dip(self, t0, t1, depth=0.0, fade=.12):
        M = self.M; a = np.ones(M.N, np.float32); i0, i1, f = int(t0 * SR), int(t1 * SR), int(fade * SR)
        a[i0:i1] = depth; a[i0 - f:i0] = np.linspace(1, depth, f); a[i1:i1 + f] = np.linspace(depth, 1, f)
        M.music *= a[:, None]

    def foley(self, extra=None):
        FX = dict(FXK); FX.update(extra or {})
        for e in self.M.ev:
            f = FX.get(e['type'])
            if f is None: print('no sound for', e['type']); continue
            x = f()
            if x.ndim > 1: x = x.mean(1)
            self.M.put(self.M.fx, x.astype(np.float32), e['t'], float(e.get('gain', 1)), float(R.uniform(-.25, .25)))

    def finish(self):
        M = self.M
        if self.missing: print('music not downloaded yet (skipped):', ', '.join(sorted(set(self.missing))))
        if os.path.exists(os.path.join(self.here, 'narration.wav')): M.master(); return
        out = M.music * .32 + M.fx * .85 + M.amb * .7   # preview: the master's balance without the voice
        out = limit(out.astype(np.float32), .95)
        od = os.environ.get('OUT') or os.path.join(self.here, 'out'); os.makedirs(od, exist_ok=True)
        sf.write(os.path.join(od, 'mix.wav'), out[:int(self.DUR * SR)], SR)
        print('preview mix (no narration.wav yet)', round(self.DUR, 2), 's')

# ---------------- synthesized foley ----------------
def _sweep(f0, f1, d, v, curve=1.0):
    tt = t_(d); f = f0 + (f1 - f0) * (tt / d) ** curve
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, tt / .02) * np.minimum(1, (d - tt) / .08) * v).astype(np.float32)
def whistle_down(): return _sweep(1600, 500, .7, .35, .8)
def boing(): tt = t_(.6); return (np.sin(2 * np.pi * np.cumsum(220 + 80 * np.sin(2 * np.pi * 9 * tt) * np.exp(-tt / .2)) / SR) * np.exp(-tt / .25) * .45).astype(np.float32)
def grow(): return _sweep(300, 900, .8, .25, 1.6)
def twinkle(): return sparkle(.55, 6, .4)
def ring(v=.35):
    tt = t_(1.2); g = (np.sin(2 * np.pi * 20 * tt) > 0) * (tt % .6 < .4)
    return ((np.sin(2 * np.pi * 1300 * tt) + .6 * np.sin(2 * np.pi * 1700 * tt)) * g * v * .3).astype(np.float32)
def send(): return _sweep(700, 1800, .25, .3, .6)
def giggle():
    out = np.zeros(int(.9 * SR), np.float32)
    for k in range(5):
        s = _sweep(700 + 60 * k, 520, .12, .18); a = int(k * .15 * SR); out[a:a + len(s)] += s
    return out
def bus(): d = 1.6; tt = t_(d); return ((lp(brown(d), 160) * .8 + bp(noise(d), 80, 400) * .2) * np.sin(np.pi * tt / d) * .9 + 0).astype(np.float32)
def bloom(): return (sparkle(.45, 10, .6) + 0).astype(np.float32)
def tape(): d = .45; tt = t_(d); return (bp(noise(d), 1500, 7000) * (.6 + .4 * np.sin(2 * np.pi * 60 * tt)) * np.sin(np.pi * tt / d) * .25).astype(np.float32)
def brush(): return rustle(.5, .35)
def leaf(): return rustle(.35, .3)
def lock(): x = click(1.4, .5); y = click(.8, .45); out = np.zeros(int(.3 * SR) + max(len(x), len(y)), np.float32); out[:len(x)] += (x.mean(1) if x.ndim > 1 else x); out[int(.12 * SR):int(.12 * SR) + len(y)] += (y.mean(1) if y.ndim > 1 else y); return out
def pin(): return ding(.25)
def clink(): return ding(.18)
def blink_pop(): return pop(.35)
def crack(): d = .5; tt = t_(d); return ((hp(noise(d), 2000) * np.exp(-tt / .03) + bp(noise(d), 300, 2000) * np.exp(-tt / .12) * .5) * .5).astype(np.float32)
def feedback(): tt = t_(1.0); return (np.sin(2 * np.pi * 2400 * tt) * np.minimum(1, tt / .5) * np.minimum(1, (1 - tt) / .1) * .12).astype(np.float32)
def sizzle(): d = 1.4; tt = t_(d); return (hp(noise(d), 3000) * (.6 + .4 * np.abs(np.sin(2 * np.pi * 7 * tt))) * np.sin(np.pi * tt / d) * .22).astype(np.float32)
def _can():
    out = np.zeros(int(1.0 * SR), np.float32)
    for k, a in enumerate([0, .22, .4]):
        x = ding(.25 / (k + 1)); x = x.mean(1) if x.ndim > 1 else x; i = int(a * SR); out[i:i + len(x)] += x[:len(out) - i]
    return out
def tap_water(): d = 2.4; tt = t_(d); return (bp(noise(d), 900, 5000) * (.7 + .3 * np.sin(2 * np.pi * 13 * tt)) * np.minimum(1, tt / .3) * np.minimum(1, (d - tt) / .6) * .18).astype(np.float32)
def buzz(): tt = t_(.45); return (np.sign(np.sin(2 * np.pi * 110 * tt)) * np.exp(-tt / .3) * .12).astype(np.float32)

FXK = {
  'step': lambda: step(.35), 'stamp': lambda: thump(.55, 90), 'pop': lambda: pop(.5), 'thump_card': lambda: thump(.4, 140),
  'swish': lambda: whoosh(.35, .35), 'iris': lambda: whoosh(.5, .45), 'whoosh_soft': lambda: whoosh(.6, .3),
  'ping': lambda: chime('E6', .35), 'chime_soft': lambda: chime('A5', .3), 'ding': lambda: chime('C6', .4), 'shimmer': lambda: sparkle(.5, 14, 1.2),
  'tap': lambda: click(1.2, .35), 'tick': lambda: click(2.0, .3), 'drop': lambda: thump(.35, 70), 'rustle': lambda: rustle(.7, .55),
  'slide': lambda: rustle(.45, .35), 'flip': lambda: rustle(.25, .5), 'door': lambda: knock(.5), 'creak': lambda: creak(.5),
  'whistle_down': whistle_down, 'boing': boing, 'grow': grow, 'twinkle': twinkle, 'ring': ring, 'send': send, 'giggle': giggle,
  'bus': bus, 'bloom': bloom, 'tape': tape, 'brush': brush, 'leaf': leaf, 'lock': lock, 'pin': pin, 'clink': clink,
  'blink_pop': blink_pop, 'crack': crack, 'feedback': feedback, 'sizzle': sizzle, 'can': _can, 'tap_water': tap_water, 'buzz': buzz,
}
