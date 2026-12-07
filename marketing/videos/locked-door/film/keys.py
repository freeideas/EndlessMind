#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# ///
"""Make the film's start pictures from keyframes.json: keys.py NAME [NAME ...] (writes work/film/keys/NAME-N.png).
The newest NAME-N.png of a key is the one later keys attach; delete or rename a bad one to use another.
Bob, his friends and his room are the Bob Short's (../bob/work/film/keys/), so both films show the same people."""
import json, pathlib, subprocess, sys
HERE = pathlib.Path(__file__).resolve().parent
BOB = HERE.parents[4] / "BaitBuster/channel/characters/Bob"
BOBKEYS = HERE.parents[1] / "bob/work/film/keys"
TOOL = HERE.parents[4] / "VidFact/tools/picture/gen-image-openrouter.py"
KEYS = HERE.parent / "work/film/keys"
spec = json.loads((HERE / "keyframes.json").read_text())

def newest(name):
    got = sorted(KEYS.glob(f"{name}-*.png"), key=lambda p: int(p.stem.rsplit("-", 1)[1]))
    if not got:
        sys.exit(f"no picture for {name} yet")
    return got[-1]

FIXED = {"FACES": BOB / "bob-young-faces.png", "BODY": BOB / "bob-young-sheet.png",
         "FRIENDS": BOBKEYS / "friends-2.png", "HOME": BOBKEYS / "home-1.png"}
for name in sys.argv[1:]:
    k = spec[name]
    refs = [FIXED.get(r) or newest(r) for r in k["refs"]]
    cmd = ["uv", "run", str(TOOL), "--prompt", k["prompt"] + spec["LOOK"], "--aspect", "9:16", "--size", "2K",
           "--out", str(KEYS), "--name", name]
    for r in refs:
        cmd += ["--image", str(r)]
    r = subprocess.run(cmd, capture_output=True, text=True)
    print(name, r.stdout.strip(), r.stderr.strip()[-200:], flush=True)
