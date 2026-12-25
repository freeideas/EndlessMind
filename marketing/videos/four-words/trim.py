#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# ///
"""Shorten the pauses of a voice take, leave one sentence out, speed it up a little: uv run trim.py work/take2.mp3 work/voice.mp3"""
import subprocess
import sys

# (from, to, seconds of quiet to keep), read with ffmpeg's silencedetect from take2. The long one is "Say them to
# your brother. He is in.", left out to stay near 30 seconds.
CUTS = [(2.247, 3.982, .45), (4.523, 5.048, .30), (6.680, 7.373, .32), (7.884, 9.256, .70), (12.98, 13.48, .30), (16.910, 17.495, .40),
        (18.213, 19.034, .35), (24.00, 27.25, .25), (29.874, 30.500, .40)]
TEMPO = 1.10

keep, at = [], 0.0
for a, b, k in CUTS:
    keep.append((at, a + k / 2))
    at = b - k / 2
keep.append((at, 999))
graph = ";".join(f"[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS[p{i}]" for i, (a, b) in enumerate(keep))
graph += ";" + "".join(f"[p{i}]" for i in range(len(keep))) + f"concat=n={len(keep)}:v=0:a=1,atempo={TEMPO}[o]"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", sys.argv[1], "-filter_complex", graph, "-map", "[o]", "-b:a", "192k", sys.argv[2]], check=True)
