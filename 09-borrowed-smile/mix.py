# The Borrowed Smile: music in three sections (story / reveal / summary), one beat of silence before the turn,
# synthesized foley on the frame, beds, and the user's narration -> out/mix.wav
# No narration.wav yet: a music + foley preview. Tracks not downloaded yet are skipped and named.
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, 'engine'))
from seriesmix import *

F = Film(HERE); LN, DUR = F.LN, F.DUR
F.lay('story_atlas-thailand.mp3', 0, LN[20] - .3, fi=.6, fo=1.4)
F.lay('reveal_gentle-sadness-plucked.mp3', LN[20] - .6, LN[33] - .3, fi=2.5, fo=1.4)
F.lay('summary_ukulele-by-the-beach.mp3', LN[33] + .2, DUR, fi=1.2, fo=2.6)
F.M.silence(LN[21] - 1.0, LN[21] - .1, fade=.25)   # one held breath before the turn
F.foley()
F.M.bed(LN[0], LN[4], lambda d: city(d, .8), 0.4)
F.M.bed(LN[4], LN[9], lambda d: roomtone(d), 0.3)
F.M.bed(LN[9], LN[11], lambda d: wind(d) * .6 + city(d, .4), 0.35)
F.M.bed(LN[11], LN[12], lambda d: roomtone(d), 0.3)
F.M.bed(LN[12], LN[15], lambda d: roomtone(d) + crickets(d) * .3, 0.3)
F.M.bed(LN[15], LN[17], lambda d: wind(d) * .5, 0.3)
F.M.bed(LN[17], LN[20], lambda d: crickets(d) + roomtone(d), 0.4)
F.M.bed(LN[20], LN[30], lambda d: roomtone(d) * .7, 0.3)
F.M.bed(LN[30], LN[33], lambda d: wind(d) * .6 + crickets(d) * .5, 0.4)
F.M.bed(LN[33], DUR, lambda d: roomtone(d), 0.28)
F.finish()
