#!/usr/bin/env -S uv run --script
# /// script
# dependencies = []
# ///
"""Listening search (marketing/listening.md): last 7 days of Reddit posts via Arctic Shift that ask a question about friends joining, localhost or hosting a game. Prints one JSON line per find as it comes. Usage: uv run marketing/listen.py [YYYY-MM-DD start] [subreddit ...]

It pages through every post in each subreddit (100 at a time, newest first) and matches the words here, rather than asking Arctic Shift to search the text: its full-text search answers "422 Timeout. Maybe slow down a bit" under load (seen 2026-12-15 and 12-16), while plain paging answers. On a 422 or 429 it waits 20 seconds and tries again, up to 5 times."""
import json, re, sys, time, urllib.error, urllib.parse, urllib.request
SUBS = "aigamedev vibecoding ClaudeAI ClaudeCode webdev godot learnprogramming SideProject IndieDev ChatGPTCoding gamedev threejs javascript cursor phaser".split()
pat = re.compile(r"(friends?|buddies|my kids).{0,80}(play|join|connect|access)|localhost|(how|where).{0,30}(host|deploy|put).{0,40}(game|online)|port forward|ngrok|lan only", re.I)
start = sys.argv[1] if len(sys.argv) > 1 else time.strftime("%Y-%m-%d", time.gmtime(time.time() - 7*86400))
subs = sys.argv[2:] or SUBS

def get(params):
    url = "https://arctic-shift.photon-reddit.com/api/posts/search?" + urllib.parse.urlencode(params)
    for attempt in range(5):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "listening-script"})
            return json.load(urllib.request.urlopen(req, timeout=60)).get("data") or []
        except Exception as e:
            print("ERR", params.get("subreddit"), e, file=sys.stderr, flush=True); time.sleep(20)
    return None

total = 0
for s in subs:
    before, n = None, 0
    while True:
        p = {"subreddit": s, "after": start, "limit": 100, "sort": "desc"}
        if before: p["before"] = before
        data = get(p)
        if data is None: print("GAVE UP", s, "after", n, "posts", file=sys.stderr, flush=True); break
        for d in data:
            text = (d.get("title") or "") + "\n" + (d.get("selftext") or "")
            if pat.search(text) and "?" in text:
                print(json.dumps({"sub": s, "id": d["id"], "date": time.strftime("%Y-%m-%d", time.gmtime(d["created_utc"])), "n": d.get("num_comments"), "title": d["title"], "text": (d.get("selftext") or "")[:500]}), flush=True)
        n += len(data)
        time.sleep(3)
        if len(data) < 100: break
        before = int(data[-1]["created_utc"])
    print("SUB", s, n, file=sys.stderr, flush=True); total += n
print("DONE", total, file=sys.stderr)
