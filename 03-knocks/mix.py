# Three Knocks at 3 AM: score (E minor -> E major, 60 bpm, Grandma's harp motif), knocks, beds, the user's narration -> out/mix.wav
import os, sys, json
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, 'engine'))
from mixlib import *
M = Mix(HERE); E, put = M.E, M.put
LN = [l['t0'] for l in json.load(open(os.path.join(HERE, 'lines.json'), encoding='utf-8'))]
DUR = M.dur; b = 1.0; bar = 4.0
GRAN = ['E5', 'G5', 'B5', 'A5', 'G5', 'F#5', 'E5', 'B4']        # Grandma's motif (minor)
GRANM = ['E5', 'G#5', 'B5', 'A5', 'G#5', 'F#5', 'E5', 'B4']     # the same in major for the ending

# A: the rule (0 - LN4): low drone + bowed glass note; the knocks are the percussion
put(M.music, drone(41.2, LN[4] + .5, .32), 0, 1, 0)
put(M.music, glass_note(659, LN[3] - 4.2, .14), 4.2, 1, .2)
for t0, n in [(LN[1], 'E2'), (LN[2], 'C2'), (LN[3], 'B1')]: E(t0, 'contrabass', n, 4.5, .3, 0); E(t0, 'cellos', S.midi(n) + 12, 4.5, .22, -.1)
E(LN[3] + .2, 'hand_chimes', 'B5', 2.0, .3, .2)
# B: Grandma (LN4 - LN7): the harp motif at dusk
for i, p in enumerate(GRAN): E(LN[4] + .4 + i * b * .75, 'harp', p, 1.4, .36, (-1) ** i * .25)
for t0, ns in [(LN[4], ['E3', 'B3']), (LN[4] + bar, ['C3', 'G3']), (LN[6], ['A2', 'E3'])]:
    for n in ns: E(t0, 'violas' if S.midi(n) >= 48 else 'cellos', n, bar + .3, .2, -.1)
# C: the first night (LN7 - LN13): no music, only the room (tension)
# D: night after night (LN13 - LN16): a dissonant string cluster
for n in ['E4', 'F4', 'B4']: E(LN[13], 'violins_trem', n, LN[16] - LN[13], .13, .2)
put(M.music, riser(LN[16] - LN[15], .2), LN[15], 1, 0)
# E: the clues (LN16 - LN20): harp motif returns, softer, then strings
for i, p in enumerate(GRAN): E(LN[18] + .3 + i * b * .9, 'harp', p, 1.5, .3, (-1) ** i * .25)
put(M.music, drone(82.4, LN[18] - LN[16], .18), LN[16], 1, 0)
for n in ['G4', 'B4', 'E5']: E(LN[19], 'violins', n, LN[20] - LN[19] + .5, .18, .2)
# F: the keyhole (LN20 - LN23): music box + choir, very quiet
for i, p in enumerate(GRAN):
    t = LN[20] + .5 + i * 1.3
    if t < LN[23]: put(M.music, mbox(p, .4, 2.8), t, 1, 0)
put(M.music, pad(['E4', 'G4', 'B4'], LN[23] - LN[21] + .5, .15), LN[21], 1, 0)
# G: the meaning (LN23 - LN25): strings swell
for t0, ns in [(LN[23], ['C4', 'E4', 'G4']), (LN[24], ['A3', 'C4', 'E4']), (LN[24] + bar, ['B3', 'D#4', 'F#4'])]:
    for n in ns: E(t0, 'violins', n, bar + .4, .24, .2)
    E(t0, 'cellos', S.midi(ns[0]) - 12, bar + .4, .3, -.2)
# H: 3 AM again (LN25 - end): the knocks dry, silence, then horns sing Grandma's motif in E major
for i, p in enumerate(GRANM):
    t = LN[26] + 2.6 + i * .75
    if t < DUR - .5: E(t, 'horn', S.midi(p) - 12, .9, .42, -.1)
E(LN[26] + 2.5, 'timpani', 'E2', 2, .55, 0)
for n in ['E4', 'G#4', 'B4', 'E5']: E(LN[26] + 2.5, 'violins', n, DUR - LN[26] - 2.5, .26, .2)
E(LN[26] + 2.5, 'cellos', 'E2', DUR - LN[26] - 2.5, .35, -.2)
E(DUR - 2.4, 'hand_chimes', 'B6', 1.8, .35, 0); E(DUR - 2.4, 'glockenspiel', 'E7', 1.2, .3, .2)
M.render_music(.3)
M.silence(LN[7] - .2, LN[13], .4)          # the first night: no music under the knocks
M.silence(LN[25] + .6, LN[26] + 2.4, .3)   # silence from the knocks until the door opens

FX = {
  'tick': lambda: tick(.45), 'knock': lambda: knock(1.0), 'knock_muffled': lambda: lp(knock(.6), 600).astype(np.float32), 'whoosh_soft': lambda: whoosh(.6, .3),
  'door_creak': lambda: creak(.5), 'smoke': lambda: whisper_air(1.6, .5), 'flame': lambda: sparkle(.4, 10, .8), 'step': lambda: step(.3),
  'thump_soft': lambda: thump(.3, 120), 'step_wood': lambda: step(.45), 'brush': lambda: rustle(.6, .35), 'rustle': lambda: rustle(.6, .45),
  'door_open': lambda: creak(.6), 'wind_gust': lambda: wind(1.6) * .5, 'shimmer': lambda: sparkle(.45, 12, .9),
}
M.foley(FX)
M.bed(0, 4.2, roomtone, .3); M.bed(4.2, LN[4], lambda d: wind(d) * .5 + crickets(d, .8), .45, .4, .4)
M.bed(LN[4], LN[7], lambda d: crickets(d, .4) + roomtone(d) * .5, .3)
M.bed(LN[7], LN[16], lambda d: crickets(d, .6) + roomtone(d), .4, .4, .4)
M.bed(LN[16], LN[25], lambda d: crickets(d, .5) + roomtone(d), .32)
M.bed(LN[25], DUR, lambda d: crickets(d, .6) + roomtone(d), .35, .3, 1.0)
M.master()
