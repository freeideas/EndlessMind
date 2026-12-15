#!/usr/bin/env -S uv run --script
# /// script
# dependencies = []
# ///
"""Listening search (marketing/listening.md): last 7 days of Reddit posts via Arctic Shift that ask a question about friends joining, localhost or hosting a game. Prints one JSON line per find as it comes. Usage: uv run marketing/listen.py [YYYY-MM-DD start]"""
import json, re, sys, time, urllib.parse, urllib.request
subs = "aigamedev vibecoding ClaudeAI ClaudeCode webdev godot learnprogramming SideProject IndieDev ChatGPTCoding gamedev threejs javascript cursor phaser".split()
words = ["localhost", "friends", "multiplayer", "host"]
pat = re.compile(r"(friends?|buddies|my kids).{0,80}(play|join|connect|access)|localhost|(how|where).{0,30}(host|deploy|put).{0,40}(game|online)|port forward|ngrok|lan only", re.I)
seen = set()
for s in subs:
    for w in words:
        q = urllib.parse.urlencode({"subreddit": s, "query": w, "after": sys.argv[1] if len(sys.argv) > 1 else time.strftime("%Y-%m-%d", time.gmtime(time.time() - 7*86400)), "limit": 100, "sort": "desc"})
        for attempt in range(3):
            try:
                req = urllib.request.Request("https://arctic-shift.photon-reddit.com/api/posts/search?" + q, headers={"User-Agent": "listening-script"})
                data = json.load(urllib.request.urlopen(req, timeout=40)).get("data") or []
                break
            except Exception as e:
                print("ERR", s, w, e, file=sys.stderr, flush=True); time.sleep(8); data = []
        for d in data:
            if d["id"] in seen: continue
            seen.add(d["id"])
            text = (d.get("title") or "") + "\n" + (d.get("selftext") or "")
            if pat.search(text) and "?" in text:
                print(json.dumps({"sub": s, "id": d["id"], "date": time.strftime("%Y-%m-%d", time.gmtime(d["created_utc"])), "n": d.get("num_comments"), "title": d["title"], "text": (d.get("selftext") or "")[:500]}), flush=True)
        time.sleep(3)
print("DONE", len(seen), file=sys.stderr)
