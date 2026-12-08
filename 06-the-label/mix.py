# The Label: music in three sections (story / reveal / summary), one beat of silence before the turn,
# synthesized foley on the frame, beds, and the user's narration -> out/mix.wav
# No narration.wav yet: a music + foley preview. Tracks not downloaded yet are skipped and named.
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, 'engine'))
from seriesmix import *

F = Film(HERE); LN, DUR = F.LN, F.DUR
F.lay('story_midnight-tiptoe.mp3', 0, LN[28] - .3, fi=.6, fo=1.4)
F.lay('reveal_tender.mp3', LN[28] - .6, LN[36] - .3, fi=2.5, fo=1.4)
F.lay('summary_ukulele-by-the-beach.mp3', LN[36] + .2, DUR, fi=1.2, fo=2.6)
F.M.silence(LN[28] - 1.0, LN[28] - .1, fade=.25)   # one held breath before the turn
F.foley()
F.M.bed(LN[0], LN[4], lambda d: roomtone(d), 0.3)
F.M.bed(LN[4], LN[9], lambda d: roomtone(d), 0.3)
F.M.bed(LN[9], LN[21], lambda d: roomtone(d) + city(d, .3), 0.35)
F.M.bed(LN[21], LN[28], lambda d: roomtone(d), 0.3)
F.M.bed(LN[28], LN[35], lambda d: roomtone(d) * .7, 0.3)
F.M.bed(LN[35], LN[36], lambda d: crickets(d) + roomtone(d), 0.4)
F.M.bed(LN[36], DUR, lambda d: roomtone(d), 0.28)
F.finish()
