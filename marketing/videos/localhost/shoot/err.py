# /// script
# dependencies = ["playwright"]
# ///
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/chromium",args=["--no-sandbox"])
    m=b.new_context(viewport={"width":390,"height":720},device_scale_factor=2,is_mobile=True,has_touch=True).new_page()
    try: m.goto("http://localhost:3000")
    except Exception as e: print(str(e)[:120])
    m.wait_for_timeout(1500); m.screenshot(path="foot/error.png"); print(m.evaluate("document.body.innerText")[:200])
