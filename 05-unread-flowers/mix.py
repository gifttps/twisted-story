# The Unread Flowers: music in three sections (story / reveal / summary), one beat of silence before the turn,
# synthesized foley on the frame, beds, and the user's narration -> out/mix.wav
# No narration.wav yet: a music + foley preview. Tracks not downloaded yet are skipped and named.
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, 'engine'))
from seriesmix import *

F = Film(HERE); LN, DUR = F.LN, F.DUR
F.lay('story_warm-folk-acoustic.mp3', 0, LN[27] - .3, fi=.6, fo=1.4)
F.lay('reveal_emotional-piano.mp3', LN[27] - .6, LN[35] - .3, fi=2.5, fo=1.4)
F.lay('summary_ukulele-by-the-beach.mp3', LN[35] + .2, DUR, fi=1.2, fo=2.6)
F.M.silence(LN[27] - 1.0, LN[27] - .1, fade=.25)   # one held breath before the turn
F.foley()
F.M.bed(LN[0], LN[3], lambda d: city(d, .7), 0.4)
F.M.bed(LN[3], LN[7], lambda d: roomtone(d), 0.3)
F.M.bed(LN[7], LN[10], lambda d: city(d, .9), 0.45)
F.M.bed(LN[10], LN[22], lambda d: roomtone(d), 0.3)
F.M.bed(LN[22], LN[27], lambda d: crickets(d) + roomtone(d), 0.4)
F.M.bed(LN[27], LN[35], lambda d: roomtone(d) * .7, 0.3)
F.M.bed(LN[35], DUR, lambda d: roomtone(d), 0.28)
F.finish()
