#!/usr/bin/env -S uv run --script
# /// script
# dependencies = []
# ///
"""Listening search on itch.io's community boards (marketing/listening.md): the newest topics whose titles mention friends, multiplayer, servers or AI. Takes about 20 seconds. Read a topic at https://itch.io/t/<number>/x (without the /x itch.io says not found). Usage: uv run marketing/listen_itch.py"""
import re,html,time,urllib.request
def get(u): return urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"Mozilla/5.0"}),timeout=20).read().decode("utf8","replace")
W=re.compile(r"multiplayer|friend|localhost|online|co-?op|2 player|two.player|server|vibe|claude| ai\b",re.I)
for b in ["10019/general-development","255031/get-feedback","10020/help-wanted-or-offered","580406/ideas-feedback","10017/general-discussion"]:
    u=f"https://itch.io/board/{b}"; n=0; print("##",b)
    for _ in range(4):
        h=get(u)
        for m in re.finditer(r'href="(/t/\d+/[^"]*)"[^>]*class="topic_link"[^>]*>([^<]*)|class="topic_link"[^>]*href="(/t/\d+/[^"]*)"[^>]*>([^<]*)',h):
            l=m[1] or m[3]; t=html.unescape(m[2] or m[4]); n+=1
            if W.search(t): 
                print(l.split("/")[2],t)
        x=re.search(r'href="(/board/[^"]*\?before=\d+)"',h) or re.search(r'href="(\?before=\d+)"',h)
        if not x: break
        u="https://itch.io"+x[1] if x[1][0]=="/" else f"https://itch.io/board/{b}"+x[1]; time.sleep(1)
    print(n,"topics")
