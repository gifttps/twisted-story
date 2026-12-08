# Shared sound kit for the three films: synth voices, foley, beds, reverb and the final voice-led mix.
import os, sys, json
import numpy as np, soundfile as sf, soxr
LIB = os.environ.get('LIB') or os.path.expanduser('~/lemo-opuscar')
sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR, add, limit, compress, bp, lp, hp, noise, brown, t_, norm, whoosh, thump, ding, pop, click, step, creak, heartbeat
S.seed(7)
R = np.random.default_rng(3)

class Mix:
    def __init__(self, here):
        self.here = here
        ev = json.load(open(os.path.join(here, 'events.json'), encoding='utf-8'))
        self.dur = ev['dur']; self.ev = ev['ev']
        self.N = int(self.dur * SR) + SR
        self.music = np.zeros((self.N, 2), np.float32); self.fx = np.zeros((self.N, 2), np.float32); self.amb = np.zeros((self.N, 2), np.float32)
        self.EVT = []
    def put(self, buf, x, at, gain=1.0, pan=0.0):
        if 0 <= at <= self.dur: add(buf, x, at, gain, pan)
    def E(self, t, inst, p, d, v, pan=0):
        if 0 <= t <= self.dur: self.EVT.append((t, inst, p, d, v, pan))
    def bed(self, t0, t1, gen, gain, fi=.4, fo=.4):
        d = t1 - t0; x = gen(d); n = len(x); a = np.ones(n); i = int(fi * SR); o = int(fo * SR)
        a[:i] = np.linspace(0, 1, i); a[-o:] = np.linspace(1, 0, o); self.put(self.amb, (x * a).astype(np.float32), t0, gain, 0)
    def render_music(self, reverb=.25):
        if self.EVT:
            S.ensure(sorted({e[1] for e in self.EVT}))
            self.music += S.render(self.EVT, dur=self.N / SR, master=False)[:self.N]
        self.music = room(self.music, mix=reverb)
    def silence(self, t0, t1, fade=.25):
        # carve a real silence in music + ambience + fx (DIRECTOR 6)
        a = np.ones(self.N, np.float32); i0, i1, f = int(t0 * SR), int(t1 * SR), int(fade * SR)
        a[i0:i1] = 0; a[max(0, i0 - f):i0] = np.linspace(1, 0, i0 - max(0, i0 - f)); a[i1:i1 + f] = np.linspace(0, 1, len(a[i1:i1 + f]))
        for b in (self.music, self.amb): b *= a[:, None]
    def foley(self, FX):
        for e in self.ev:
            f = FX.get(e['type'])
            if f is None: print('no sound for', e['type']); continue
            self.put(self.fx, f(), e['t'], 1, float(R.uniform(-.25, .25)))
    def master(self, voice_file='narration.wav', music_db=-11, out_dir=None):
        v, vsr = sf.read(os.path.join(self.here, voice_file), dtype='float32')
        if v.ndim > 1: v = v.mean(1)
        v = soxr.resample(v, vsr, SR); v = hp(v, 80).astype(np.float32)
        v = compress(v / (np.abs(v).max() + 1e-9) * .8, thr=.2, ratio=3.0)
        voice = np.zeros((self.N, 2), np.float32); add(voice, v, 0.0, 1.0, 0.0)
        win = int(.05 * SR); e = np.sqrt(np.convolve(voice[:, 0] ** 2, np.ones(win) / win, 'same'))
        duck = 1 - .45 * np.clip(e / (e.max() * .25 + 1e-9), 0, 1)
        duck = np.convolve(duck, np.ones(int(.2 * SR)) / int(.2 * SR), 'same')[:, None]
        rms = lambda x: np.sqrt(np.mean(x[np.abs(x).sum(1) > 1e-4] ** 2)) + 1e-9
        mg = rms(voice) / rms(self.music) * 10 ** (music_db / 20)
        out = voice + self.music * mg * duck + self.fx * .85 * (.6 + .4 * duck) + self.amb * .7 * duck
        out = limit(out.astype(np.float32), .95)
        od = out_dir or os.environ.get('OUT') or os.path.join(self.here, 'out'); os.makedirs(od, exist_ok=True)
        sf.write(os.path.join(od, 'mix.wav'), out[:int(self.dur * SR)], SR)
        open(os.path.join(self.here, 'instruments.txt'), 'w').write('\n'.join(S.credits(sorted({e[1] for e in self.EVT}))))
        print('mix ok', round(self.dur, 2), 's  music gain', round(float(mg), 3))

def room(x, size=.55, mix=.22, predelay=.015, damp=.5):
    from scipy.signal import oaconvolve, butter, sosfilt
    rt = .4 + 3.0 * size; n = int(rt * SR); t = np.arange(n) / SR; r = np.random.default_rng(3); out = np.zeros_like(x)
    for c in range(2):
        w = r.standard_normal(n); lp_ = sosfilt(butter(1, 9000 * (1 - .75 * damp) + 1500, 'low', fs=SR, output='sos'), w)
        k = np.clip(t / rt, 0, 1) ** .6; ir = (w * (1 - k) + lp_ * k * 1.4) * np.exp(-6.9 * t / rt)
        ir[:int(.004 * SR)] *= np.linspace(0, 1, int(.004 * SR)); ir = np.concatenate([np.zeros(int(predelay * SR)), ir]); ir /= np.sqrt(np.sum(ir ** 2)) + 1e-9
        out[:, c] = oaconvolve(x[:, c].astype(np.float32), ir.astype(np.float32))[:len(x)] * .5
    return (x * (1 - mix) + out * mix * 2.2).astype(np.float32)

# ---------------- synth voices ----------------
def mbox(pitch, v=.6, d=2.2):
    f = S.hz(pitch); tt = t_(d)
    x = np.sin(2*np.pi*f*tt) * np.exp(-tt/1.1) + .35*np.sin(2*np.pi*f*6.27*tt) * np.exp(-tt/.25) + .12*np.sin(2*np.pi*f*17.55*tt) * np.exp(-tt/.06) + .3*np.sin(2*np.pi*f*1.003*tt) * np.exp(-tt/1.0)
    x[:int(.002*SR)] *= np.linspace(0, 1, int(.002*SR))
    return (x * v * .35).astype(np.float32)
def pad(pitches, d, v=.3):
    tt = t_(d); x = np.zeros_like(tt)
    for p in pitches:
        f = S.hz(p)
        for det in (-.004, 0, .005):
            ph = 2*np.pi*f*(1+det)*tt + .3*np.sin(2*np.pi*5.2*tt)*(1+det*50); x += np.sign(np.sin(ph)) * .15 + np.sin(ph) * .6
    x = bp(x, 600, 820) * 1.4 + bp(x, 1100, 1350) * .8 + bp(x, 2400, 2800) * .3 + lp(x, 400) * .5
    a = np.minimum(1, tt/.6) * np.minimum(1, (d - tt)/.8)
    return (norm(x) * a * v).astype(np.float32)
def drone(f, d, v=.3):
    tt = t_(d); x = np.sin(2*np.pi*f*tt) + .5*np.sin(2*np.pi*f*1.5*tt + 1) + .3*np.sin(2*np.pi*f*2.01*tt)
    x = lp(x, 900) * (1 + .3*np.sin(2*np.pi*.15*tt)); a = np.minimum(1, tt/1.5) * np.minimum(1, (d - tt)/1.5)
    return (norm(x) * a * v).astype(np.float32)
def riser(d=1.0, v=.5):
    tt = t_(d); f = 200 * (1 + 8 * (tt/d)**2)
    x = np.sin(2*np.pi*np.cumsum(f)/SR) * .4 + bp(noise(d), 1500, 6000) * .5 * (tt/d)
    return (x * (tt/d)**1.6 * v).astype(np.float32)
def sub_hit(v=.8):
    tt = t_(1.6); f = 55 + 60*np.exp(-tt/.05)
    return (np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-tt/.5) * v).astype(np.float32)
def glass_note(f=880, d=3.0, v=.25):
    tt = t_(d); x = np.sin(2*np.pi*f*tt) * (1 + .2*np.sin(2*np.pi*4*tt)) + .2*np.sin(2*np.pi*f*2.76*tt)
    return (x * np.minimum(1, tt/.8) * np.minimum(1, (d - tt)/.8) * v).astype(np.float32)

# ---------------- foley ----------------
def crackle(d, v=.5, dens=30):
    x = np.zeros(int(round(d * SR)))
    for i in R.integers(0, len(x) - 400, int(d * dens)): x[i:i + 300] += hp(noise(300 / SR), 1500) * np.exp(-np.arange(300) / 40) * R.uniform(.2, 1)
    return (x * v + lp(brown(d), 300) * v * .4).astype(np.float32)
def sparkle(v=.5, n=8, d=.6):
    x = np.zeros(int((d + .5) * SR))
    for i in range(n):
        f = R.uniform(3000, 7000); tt = t_(.3); s = np.sin(2*np.pi*f*tt) * np.exp(-tt/.06); a = int(R.uniform(0, d) * SR); x[a:a + len(s)] += s * R.uniform(.3, 1)
    return (x * v * .3).astype(np.float32)
def rustle(d=.6, v=.5): return (bp(noise(d), 800, 5000) * np.sin(np.linspace(0, np.pi, int(round(d * SR)))) ** 2 * v * .5).astype(np.float32)
def chime(p='C6', v=.5): return S.note('hand_chimes', p, 1.0, vel=v)
def tick(v=.4): return click(2.0, v)
def knock(v=.9):
    tt = t_(.35); x = lp(noise(.35), 900) * np.exp(-tt/.025) * 2 + np.sin(2*np.pi*110*tt) * np.exp(-tt/.06)
    return (x * v * .5).astype(np.float32)
def whisper_air(d=1.0, v=.3): return (bp(noise(d), 1500, 6000) * np.sin(np.linspace(0, np.pi, int(round(d * SR)))) * v * .3).astype(np.float32)
def shh(v=.5): d = .7; return (bp(noise(d), 2500, 7000) * np.sin(np.linspace(0, np.pi, int(round(d * SR)))) ** .7 * v * .4).astype(np.float32)
def match_strike(v=.6): d = .5; tt = t_(d); return ((bp(noise(d), 1500, 6000) * np.exp(-tt/.08) + bp(noise(d), 300, 1200) * np.exp(-tt/.25) * .5) * v * .5).astype(np.float32)

# ---------------- beds ----------------
wind = lambda d: (bp(brown(d), 150, 900) * (.6 + .4 * np.sin(np.linspace(0, d * 1.3, int(round(d * SR)))))).astype(np.float32)
roomtone = lambda d: (lp(brown(d), 200) * .5).astype(np.float32)
def crickets(d, v=1.0):
    tt = t_(d); x = np.zeros_like(tt)
    for k, f in enumerate([4200, 4700, 5100]):
        gate = (np.sin(2*np.pi*(2.2 + k*.4)*tt) > .6) * (np.sin(2*np.pi*31*tt) > 0)
        x += np.sin(2*np.pi*f*tt) * gate * (.5 + .5*np.sin(2*np.pi*.07*tt + k))
    return (lp(x, 7000) * .08 * v).astype(np.float32)
def rain(d, v=1.0): return ((bp(noise(d), 800, 8000) * .5 + lp(brown(d), 400) * .3) * v).astype(np.float32)
def tv_murmur(d, v=1.0):
    tt = t_(d); env = .5 + .5 * np.sin(2*np.pi*3.1*tt) * np.sin(2*np.pi*.7*tt)
    return (bp(noise(d), 300, 2500) * env * .25 * v).astype(np.float32)
def city(d, v=1.0): return ((lp(brown(d), 500) * .5 + bp(noise(d), 200, 1200) * .08) * v).astype(np.float32)
