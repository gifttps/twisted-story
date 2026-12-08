# One Light: music in three sections (story / reveal / summary), one beat of silence before the turn,
# synthesized foley on the frame, beds, and the user's narration -> out/mix.wav
# No narration.wav yet: a music + foley preview. Tracks not downloaded yet are skipped and named.
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, 'engine'))
from seriesmix import *

F = Film(HERE); LN, DUR = F.LN, F.DUR
F.lay('story_closer-indie-vibe.mp3', 0, LN[26] - .3, fi=.6, fo=1.4)
F.lay('reveal_lucid-dreamscape.mp3', LN[26] - .6, LN[32] - .3, fi=2.5, fo=1.4)
F.lay('summary_ukulele-by-the-beach.mp3', LN[32] + .2, DUR, fi=1.2, fo=2.6)
F.M.silence(LN[26] - 1.0, LN[26] - .1, fade=.25)   # one held breath before the turn
F.foley()
F.M.bed(LN[0], LN[4], lambda d: roomtone(d) + tv_murmur(d, .5), 0.35)
F.M.bed(LN[4], LN[11], lambda d: roomtone(d), 0.3)
F.M.bed(LN[11], LN[16], lambda d: tv_murmur(d, .8) + roomtone(d), 0.4)
F.M.bed(LN[16], LN[23], lambda d: roomtone(d), 0.3)
F.M.bed(LN[23], LN[26], lambda d: tv_murmur(d, .6) + roomtone(d), 0.35)
F.M.bed(LN[26], LN[32], lambda d: roomtone(d) * .7, 0.3)
F.M.bed(LN[32], DUR, lambda d: roomtone(d), 0.28)
F.finish()
