#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# ///
"""Shorten the pauses of a voice take, play it a little faster, and move its word times along with it.

    uv run trim.py work/take1.mp3 work/take1.json     # writes work/voice.mp3 and words.js (read by film.html)
"""
import json
import subprocess
import sys

# (from, to, seconds of quiet to keep), read with ffmpeg's silencedetect from take1
CUTS = [(1.221, 3.115, .55), (4.377, 5.284, .35), (7.372, 7.803, .20), (8.871, 10.706, .40), (12.776, 13.762, .25), (14.670, 15.687, .80),
        (16.490, 16.890, .22), (18.516, 19.096, .30), (19.955, 20.359, .25), (23.313, 23.679, .25), (26.123, 26.696, .25), (29.560, 30.172, .30),
        (32.183, 33.198, .35), (34.566, 35.299, .35), (40.143, 40.565, .20), (42.127, 43.648, .35)]
TEMPO = 1.12


def moved(t: float) -> float:
    """A moment of the take on the trimmed voice's clock."""
    gone = 0.0
    for a, b, k in CUTS:
        lo, hi = a + k / 2, b - k / 2
        if t >= hi:
            gone += hi - lo
        elif t > lo:
            gone += t - lo
    return round((t - gone) / TEMPO, 3)


keep, at = [], 0.0
for a, b, k in CUTS:
    keep.append((at, a + k / 2))
    at = b - k / 2
keep.append((at, 999))
graph = ";".join(f"[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS[p{i}]" for i, (a, b) in enumerate(keep))
graph += ";" + "".join(f"[p{i}]" for i in range(len(keep))) + f"concat=n={len(keep)}:v=0:a=1,atempo={TEMPO}[o]"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", sys.argv[1], "-filter_complex", graph, "-map", "[o]", "-b:a", "192k", "work/voice.mp3"], check=True)
d = json.load(open(sys.argv[2]))
words = d.get("words") or [w for s in d["segments"] for w in s["words"]]
rows = [[moved(w["start"]), w["word"].strip()] for w in words]
# Whisper leaves out "Shh." and writes "EndlessMind.com" as two words; film.html counts the script's own words
i = next(n for n, r in enumerate(rows) if n > 45 and r[1] == "She")
rows.insert(i, [moved(30.17), "Shh."])
j = next(n for n, r in enumerate(rows) if r[1].startswith(".com"))
rows.insert(j, [round(rows[j][0] - .25, 3), "dot"])
assert len(rows) == 81, len(rows)
open("words.js", "w", encoding="utf-8").write("// Written by trim.py: when each word is heard, in seconds of work/voice.mp3\nwindow.HEARD = " + json.dumps(rows) + ";\n")
print(len(rows), "words, last at", rows[-1])
