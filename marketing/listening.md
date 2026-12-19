# Listening: people who say they have the problem

The problem Endless Mind solves, in people's words: "my AI made a multiplayer game, it runs at localhost, and my friends can't get in", or "how do I host my game so my friends can play it". Kept as [MarkMan's agent.md](../../MarkMan/specs/agent.md) step 5 says: the search words, the places, each find, and what became of it. Newest first.

## How we search

- Reddit through the Arctic Shift archive (arctic-shift.photon-reddit.com, `api/posts/search?subreddit=..&after=..`), which returns the last week's posts with their text; reddit.com refuses scripts. Its text search (`query=`) answers "422 Timeout. Maybe slow down a bit" under load, so since 2026-12-16 [listen.py](listen.py) pages through every post of the week, 100 at a time, and matches the words itself; on a 422 it waits 20 seconds and tries again. Even so the archive refuses often: a full pass over all 15 places takes more than 40 minutes, so start with the places not reached last time (`uv run marketing/listen.py <start date> <subreddit> ...`).
- Words: `multiplayer`, `friends`, `localhost`, `host` (2026-12-15: all four in every place below; `online` tried 12-14).
- Places: r/aigamedev, r/vibecoding, r/ClaudeAI, r/ClaudeCode, r/gamedev, r/SideProject, r/IndieDev, r/ChatGPTCoding; from 2026-12-15 also r/webdev, r/godot, r/learnprogramming, r/threejs, r/javascript, r/cursor, r/phaser. A post counts as a find when it asks a question and names friends joining, localhost, or where to host a game (the search is [listen.py](listen.py): `uv run marketing/listen.py`).
- Web search for first-person posts outside Reddit (2026-12-14): only months-old articles and tunnel makers' guides; no fresh first-person post.

## What the searches show

- 2026-12-19: every post since 2026-12-15 in r/ClaudeAI (997), r/IndieDev (1,323), r/webdev (142), r/godot (327), r/ChatGPTCoding (55), r/threejs (117) and r/cursor (72), 3,033 in all; 10 matched the words, none asked how to get friends into a game. Closest: a r/threejs co-op horror game made with GPT-6.3 Astra whose maker "wanted to be able to send a few friends a link" (already online), and an r/IndieDev maker who cut multiplayer backend costs by 75%. Two web searches found no first-person post; Rosebud now offers to host Claude Code games at a shareable link (lab.rosebud.ai, "Publish your Claude Code game on Rosebud"), a rival answer to the same problem.
- 2026-12-18: every post since 2026-12-11 in r/vibecoding (1,170), r/aigamedev (2,317), r/ClaudeCode (1,168) and r/SideProject (10,006), 14,661 in all; 73 matched the words, none asked how to get friends into a game (showcases already online, such as a horse idle game on a $12 a year server). Five web searches outside Reddit found only old or undated threads (itch.io, Godot forum, Steam), none from the last 7 days.
- 2026-12-17: the 7 places not reached on 12-16, every post since 2026-12-10: r/SideProject (part, cut off), r/ChatGPTCoding (135), r/webdev (573), r/godot (770), r/gamedev (578), r/learnprogramming (211) and r/ClaudeAI (2,574), about 4,900 posts in all; 30 matched the words, none new asked how to get friends into a game. Every multiplayer game shown is already online (Elf Mayhem and Claude of Tanks in r/ClaudeAI, Crumble and a "send your friend a link" 2-player site in r/SideProject). Two r/gamedev threads touch the pain from the side: "Finishing my first game exposed how fake my friendships were" (77 comments, friends did not play it) and a Steam playtest where 72 of 242 who signed up played; r/gamedev bars promotion, so not answered. Creators: one public email found (Vibe Vibers, game already online), so none written to ([contacts.md](contacts.md)).
- 2026-12-16: every post since 2026-12-09 in r/threejs (256), r/javascript (64), r/cursor (158), r/phaser (4), r/aigamedev (2,336), r/ClaudeCode (1,278), r/IndieDev (2,974) and the newest 1,200 of r/vibecoding; about 8,300 posts, 59 matched the words, none new asked how to get friends into a game. Not reached: r/SideProject, r/ChatGPTCoding, r/webdev, r/godot, r/gamedev, r/learnprogramming, r/ClaudeAI. Seen instead: Clay (https://clay.now), which pitches Three.js games joined into one universe (r/threejs and r/aigamedev, 2026-12-15), a rival idea to our one identity across games. Outside Reddit, two web searches found only tunnel makers' guides again.
- 2026-12-15: 4 words, 7 days, 39 posts matched the words, 2 asked the question. Not complete: Arctic Shift answered "422 Unprocessable Entity" to 69 calls (r/SideProject, r/IndieDev, r/gamedev among them), and the 15-minute limit stopped the search at r/gamedev, so r/threejs, r/javascript, r/cursor and r/phaser were not searched. One beginner in r/godot asked where to host a free online card game (15 answers already: Steam, peer to peer, Cloudflare, a cheap server); r/godot bans comments written by AI, so we answer nobody there. The rest show games already online. Same picture as 12-14: people stuck at localhost do not post.

### 2026-12-14


- In 7 days about 150 posts in these places mention multiplayer or friends. Nearly all are makers showing a game they have already put online (Firebase, a droplet, Steam, itch.io). People asking how to get friends in are rare: one in a week.
- r/vibecoding: tool posts need the moderators' approval on X first, so we answer nobody there. r/gamedev: no self-promotion. r/aigamedev: free tools may be named; it is where we answer.

## Finds

| Date | Where | Their words | What became of it |
|---|---|---|---|
| 2026-12-13 | [r/godot](https://www.reddit.com/r/godot/comments/1yjneci/) | "How can I host an online game ... for either extremely cheap or for free?" (Godot card game) | Not answered: r/godot bans comments written by AI (rule 4) |
| 2026-12-13 | [r/aigamedev](https://www.reddit.com/r/aigamedev/comments/1yk0vy7/) | "I used Claude to build a multiplayer game for my kids in just 2 days" (hosted on Firebase) | Approved (request 8), dropped 12-15: Reddit's filter removed the post itself, so nobody would see the comment |
| 2026-12-12 | [r/gamedev](https://www.reddit.com/r/gamedev/comments/1yizb0a/) | "My game only works 2v2 ... and dedicated servers cost money" (Unity) | Not answered: r/gamedev bars promotion, and it is not a browser game |
| 2026-12-10 | [r/aigamedev](https://www.reddit.com/r/aigamedev/comments/1yht1zj/) | "what's the best to make my game work on steam server or EOS ... 4 friends can join" | Approved (request 8); waits on 12-15 for Reddit's "verify you're human" on our account ([reddit.md](reddit.md)) |
| 2026-12-07 | [r/gamedev](https://www.reddit.com/r/gamedev/comments/1yf34gn/) | "making a game that you don't release and only make it for your or your friends to play" | Not answered: r/gamedev bars promotion |
