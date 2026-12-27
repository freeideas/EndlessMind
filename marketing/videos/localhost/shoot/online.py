# /// script
# dependencies = ["playwright"]
# ///
"""A real match through the public link: one computer browser and two phone-size browsers, every message the first one gets saved."""
import json, math, random, sys, time
from playwright.sync_api import sync_playwright
url, out, secs = sys.argv[1], sys.argv[2], float(sys.argv[3])
HOOK = """(()=>{const W=WebSocket; window.__log=[]; const t0=performance.now(); window.WebSocket=class extends W{constructor(...a){super(...a);this.addEventListener('message',e=>{
 let m; try{m=JSON.parse(e.data)}catch{return} const f=o=>{ if(!o||typeof o!=='object')return; if(o.type==='hello')window.__me=o.id; if(o.type==='state'){window.__s=o; window.__log.push([(performance.now()-t0)/1000,o]);} else for(const v of Object.values(o)) f(v)}; f(m)})}}})()"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/chromium", args=["--use-gl=angle", "--use-angle=swiftshader"]); ps = []
    for i, k in enumerate(["desk", "phone", "phone"]):
        c = b.new_context(viewport={"width": 1120, "height": 700}) if k == "desk" else b.new_context(viewport={"width": 390, "height": 720}, device_scale_factor=2, is_mobile=True, has_touch=True)
        c.add_init_script(HOOK); pg = c.new_page(); pg.goto(url); pg.wait_for_timeout(1200); ps.append((pg, k, c.new_cdp_session(pg), {"k": set(), "t": False}))
    end = time.time() + secs; shot = 0
    while time.time() < end:
        for pg, k, cdp, m in ps:
            r = pg.evaluate("window.__s?{s:__s,me:__me}:null")
            if not r: continue
            s = r["s"]; me = next((q for q in s["players"] if q["id"] == r["me"]), None); x = y = 0
            if me and me["alive"] and s["phase"] in ("playing", "over"):
                foes = [q for q in s["players"] if q["alive"] and q["id"] != me["id"]]
                if math.hypot(me["x"], me["y"]) > s["radius"] * .6 or not foes: x, y = -me["x"], -me["y"]
                elif random.random() < .85:
                    f = min(foes, key=lambda q: math.hypot(q["x"] - me["x"], q["y"] - me["y"])); x, y = f["x"] - me["x"], f["y"] - me["y"]
                d = math.hypot(x, y) or 1; x /= d; y /= d
            if k == "desk":
                want = {n for n, v in (("ArrowRight", x > .38), ("ArrowLeft", x < -.38), ("ArrowDown", y > .38), ("ArrowUp", y < -.38)) if v}
                for q in m["k"] - want: pg.keyboard.up(q)
                for q in want - m["k"]: pg.keyboard.down(q)
                m["k"] = want
            else:
                pt = lambda a, c: {"touchPoints": [{"x": 200 + a * 50, "y": 560 + c * 50}]}
                if (x or y) and not m["t"]: cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", **pt(0, 0)}); m["t"] = True
                if x or y: cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", **pt(x, y)})
                elif m["t"]: cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}); m["t"] = False
            if s["phase"] == "playing" and k == "phone" and not shot and s["radius"] < 380: pg.screenshot(path="foot/phone-real.png"); shot = 1
        ps[0][0].wait_for_timeout(60)
    log = ps[0][0].evaluate("window.__log"); ids = [q[0].evaluate("window.__me") for q in ps]
    json.dump({"ids": ids, "log": log}, open(out, "w")); b.close()
    print(len(log), "states", ids, sorted({l[1]["phase"] for l in log}))
    prev = None
    for t, s in log:
        key = (s["phase"], tuple(q["alive"] for q in s["players"]), s["winner"])
        if key != prev: print(round(t, 1), key, round(s["radius"])); prev = key
