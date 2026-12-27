#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# ///
"""Write what film.html reads: work/data.js, with the word times, the two recorded matches and the game's own drawing code.

    uv run prepare.py LOCAL.json ONLINE.json
"""
import json, re, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
d = json.loads((HERE / "work/take1.json").read_text(encoding="utf-8"))
words = [[w["start"], w["word"].strip()] for w in (d.get("words") or [w for s in d["segments"] for w in s["words"]])]
FIX = {14: "floe.", 31: "Local-", 38: "Local-", 115: "ngrok", 175: "local-", 151: "Mind.", 197: "EndlessMind", 201: "Claude", 327: "sentence is", 330: "video.", 331: "Paste", 335: "Code,", 336: "Codex,", 338: "Open-", 339: "Code,", 199: "/", 200: "agents."}
assert len(words) == 366, len(words)
for i, w in FIX.items():
    words[i][1] = w
def match(path, a, b):
    m = json.loads(Path(path).read_text())
    return {"ids": m["ids"], "log": [[round(t, 3), s] for t, s in m["log"] if a <= t <= b]}
game = (HERE / "../../../examples/penguins/index.html").resolve().read_text(encoding="utf-8")
drawing = re.search(r"// ---- drawing ----(.*?)\nconnect\(\);", game, re.S).group(1)
js = f"window.WORDS = {json.dumps(words)};\nwindow.LOCAL = {json.dumps(match(sys.argv[1], 0, 40))};\nwindow.ONLINE = {json.dumps(match(sys.argv[2], 0, 60))};\n"
js += """// The game's own drawing code, unchanged, with its screen handed in.
window.gameScreen = (canvas, W, H, dpr) => {
  canvas.width = W * dpr; canvas.height = H * dpr; const ctx = canvas.getContext('2d'); ctx.scale(dpr, dpr);
  let state = null, myId = null, drag = null; const STICK = 60, requestAnimationFrame = () => {};
""" + drawing + "\n  return (s, me, now, finger) => { state = s; myId = me; drag = finger; draw(now); };\n};\n"
(HERE / "work/data.js").write_text(js, encoding="utf-8")
print(len(js))
