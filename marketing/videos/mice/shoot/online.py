# /// script
# dependencies = ["playwright"]
# ///
"""A real match through the public link: one computer browser and three phone-size browsers. Every state the first one gets is saved.
    uv run online2.py URL OUT.json SECONDS"""
import json, math, random, sys, time
from playwright.sync_api import sync_playwright
url, out, secs = sys.argv[1], sys.argv[2], float(sys.argv[3])
random.seed(4)
HOOK = """(()=>{const W=WebSocket; window.__log=[]; const t0=performance.now(); window.WebSocket=class extends W{constructor(...a){super(...a);this.addEventListener('message',e=>{
 let m; try{m=JSON.parse(e.data)}catch{return} const f=o=>{ if(!o||typeof o!=='object')return; if(o.type==='state'){window.__s=o; window.__log.push([(performance.now()-t0)/1000,o]);} else for(const v of Object.values(o)) f(v)}; f(m)})}}})()"""
CUPS = [(300, 170), (660, 170), (300, 430), (660, 430)]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/chromium", args=["--use-gl=angle", "--use-angle=swiftshader"]); ps = []
    for i, k in enumerate(["desk", "phone", "phone", "phone"]):
        c = b.new_context(viewport={"width": 1120, "height": 700}) if k == "desk" else b.new_context(viewport={"width": 720, "height": 390}, is_mobile=True, has_touch=True)
        c.add_init_script(HOOK); pg = c.new_page(); pg.on("pageerror", lambda e: print("ERR", e)); pg.goto(url); pg.wait_for_timeout(1500); ps.append((pg, k, c.new_cdp_session(pg), {"k": set(), "t": False}))
    end = time.time() + secs; shot = 0
    while time.time() < end:
        for pg, k, cdp, m in ps:
            s = pg.evaluate("window.__s||null")
            if not s: continue
            me = next((q for q in s["mice"] if q["seat"] == s["you"]), None); x = y = 0
            if me and s["phase"] == "playing":
                foes = [q for q in s["mice"] if q["seat"] != me["seat"]]
                if s["holder"] == me["seat"]:   # run from the nearest, and from the walls
                    for q in foes:
                        d = math.hypot(me["x"] - q["x"], me["y"] - q["y"]) or 1; x += (me["x"] - q["x"]) / d ** 2 * 100; y += (me["y"] - q["y"]) / d ** 2 * 100
                    x += (480 - me["x"]) / 480 * 1.1; y += (300 - me["y"]) / 300 * 1.1
                else: x, y = s["cheese"]["x"] - me["x"], s["cheese"]["y"] - me["y"]
                for cx, cy in CUPS:             # steer round the cups
                    dx, dy = me["x"] - cx, me["y"] - cy; d = math.hypot(dx, dy)
                    if d < 85: L = math.hypot(x, y) or 1; x = x / L + dx / d * .7 - dy / d * .8; y = y / L + dy / d * .7 + dx / d * .8
                L = math.hypot(x, y) or 1; x /= L; y /= L
            if k == "desk":
                want = {n for n, v in (("ArrowRight", x > .38), ("ArrowLeft", x < -.38), ("ArrowDown", y > .38), ("ArrowUp", y < -.38)) if v}
                for q in m["k"] - want: pg.keyboard.up(q)
                for q in want - m["k"]: pg.keyboard.down(q)
                m["k"] = want
            else:
                pt = lambda a, c: {"touchPoints": [{"x": 560 + a * 50, "y": 250 + c * 50}]}
                if (x or y) and not m["t"]: cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", **pt(0, 0)}); m["t"] = True
                if x or y: cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", **pt(x, y)})
                elif m["t"]: cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}); m["t"] = False
        if shot < 1 and time.time() > end - secs * .6: ps[0][0].screenshot(path="foot/desk-real.png"); ps[1][0].screenshot(path="foot/phone-real.png"); shot = 1
        ps[0][0].wait_for_timeout(40)
    log = ps[0][0].evaluate("window.__log"); b.close()
    json.dump({"log": log}, open(out, "w")); prev = None
    print(len(log), "states")
    for t, s in log:
        key = (s["phase"], len(s["mice"]), s["holder"], s["winner"])
        if key != prev: print(round(t, 1), key); prev = key
