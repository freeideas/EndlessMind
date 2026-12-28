#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# ///
"""Write work/data.js for film.html: word times (from the voice's own timings, work/align.json), the recorded matches and the game's own drawing code."""
import json, re
from pathlib import Path
HERE = Path(__file__).resolve().parent
d = json.loads((HERE / "work/align.json").read_text(encoding="utf-8"))
words, cur, tag, start = [], "", False, 0
for ch, a in zip(d["characters"] + [" "], d["start"] + [0]):
    tag = tag or ch == "["
    if not tag and not ch.isspace():
        start = start if cur else a
        cur += ch
    elif cur:
        words.append([round(start, 3), cur]); cur = ""
    if ch == "]": tag = False
assert len(words) == 365, len(words)
for i, w in {200: "EndlessMind.com/agents.", 201: "", 202: "", 203: "", 204: "", 362: "EndlessMind.com", 363: "", 364: ""}.items():
    words[i][1] = w
online = [[round(t, 3), {k: v for k, v in s.items() if k not in ("type", "you")}] for t, s in json.loads((HERE / "work/online.json").read_text())["log"] if t < 30]
page = (HERE / "../../../examples/mice/index.html").resolve().read_text(encoding="utf-8")
drawing = re.search(r"// ---- drawing ----(.*?)\nlet last = performance.now\(\);", page, re.S).group(1)
js = f"window.WORDS = {json.dumps(words)};\nwindow.LOCAL = {(HERE / 'work/local.json').read_text()};\nwindow.ONLINE = {json.dumps(online)};\n"
js += """// The game's own drawing code, unchanged, on a canvas that is handed in.
window.gameScreen = (canvas, wide) => {
  const W = 960, H = 600, WIN_TIME = 20, MOUSE_R = 22, CHEESE_R = 18, OBSTACLES = [{ x: 300, y: 170, r: 45 }, { x: 660, y: 170, r: 45 }, { x: 300, y: 430, r: 45 }, { x: 660, y: 430, r: 45 }];
  const COLORS = ['#6fc3ff', '#ff8f8f', '#8fe388', '#d6a2ff'], NAMES = ['Blue', 'Red', 'Green', 'Purple'];
  canvas.width = wide; canvas.height = wide * H / W; const ctx = canvas.getContext('2d'), k = wide / W;
""" + drawing + """
  return (s, you, time, big = 18) => {
    ctx.setTransform(k, 0, 0, k, 0, 0); drawFloor();
    if (s.holder === null && s.phase !== 'waiting') drawCheese(s.cheese.x, s.cheese.y, 1 + Math.sin(time * 4) * .08);
    for (const m of s.mice) {
      drawMouse(m, m, time);
      if (you !== null) text(m.seat === you ? 'YOU' : NAMES[m.seat], m.x, m.y + 28 + big, big, COLORS[m.seat]);
      if (s.holder === m.seat) {
        if (s.protect > 0) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(m.x, m.y, MOUSE_R + 12, 0, Math.PI * 2 * Math.min(1, s.protect)); ctx.stroke(); }
        drawCheese(m.x, m.y - 30, .85);
      }
    }
    s.mice.forEach((m, i) => { const x = 12 + i * 236; text(`${NAMES[m.seat]} ${m.score.toFixed(1)}s`, x, 24, 20, COLORS[m.seat], 'left'); ctx.fillStyle = COLORS[m.seat]; ctx.fillRect(x, 32, 200 * Math.min(1, m.score / WIN_TIME), 6); });
    if (s.phase === 'countdown') text(String(Math.max(1, Math.ceil(s.clock))), W / 2, H / 2 - 40, 80, '#ffd23f');
  };
};
"""
(HERE / "work/data.js").write_text(js, encoding="utf-8")
print(len(js))
