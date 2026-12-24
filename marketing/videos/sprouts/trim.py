#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# ///
"""Shorten the pauses of a voice take, then speed it up a little: uv run trim.py work/take2.mp3 work/voice.mp3"""
import subprocess
import sys

# (silence start, silence end, seconds of it to keep), read with ffmpeg's silencedetect from take2
PAUSES = [(0.972, 1.718, .35), (2.730, 4.772, 1.75), (6.944, 8.020, .75), (9.158, 9.893, .45), (12.044, 12.520, .30)]
TEMPO = 1.06

keep, at = [], 0.0
for a, b, k in PAUSES:
    keep.append((at, a + k / 2))
    at = b - k / 2
keep.append((at, 999))
graph = ";".join(f"[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS[p{i}]" for i, (a, b) in enumerate(keep))
graph += ";" + "".join(f"[p{i}]" for i in range(len(keep))) + f"concat=n={len(keep)}:v=0:a=1,atempo={TEMPO}[o]"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", sys.argv[1], "-filter_complex", graph, "-map", "[o]", "-b:a", "192k", sys.argv[2]], check=True)
