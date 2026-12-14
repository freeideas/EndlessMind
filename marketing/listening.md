# Listening: people who say they have the problem

The problem Endless Mind solves, in people's words: "my AI made a multiplayer game, it runs at localhost, and my friends can't get in", or "how do I host my game so my friends can play it". Kept as [MarkMan's agent.md](../../MarkMan/specs/agent.md) step 5 says: the search words, the places, each find, and what became of it. Newest first.

## How we search

- Reddit through the Arctic Shift archive (arctic-shift.photon-reddit.com, `api/posts/search?subreddit=..&query=..&after=..`), which returns the last week's posts with their text; reddit.com refuses scripts. It answers "Too many requests" when asked quickly: wait 3 seconds between calls and retry after 8.
- Words: `multiplayer`, `friends` (also tried `localhost`, `online`, cut short by the rate limit).
- Places: r/aigamedev, r/vibecoding, r/ClaudeAI, r/ClaudeCode, r/gamedev, r/SideProject, r/IndieDev, r/ChatGPTCoding.
- Web search for first-person posts outside Reddit (2026-12-14): only months-old articles and tunnel makers' guides; no fresh first-person post.

## What the searches show (2026-12-14)

- In 7 days about 150 posts in these places mention multiplayer or friends. Nearly all are makers showing a game they have already put online (Firebase, a droplet, Steam, itch.io). People asking how to get friends in are rare: one in a week.
- r/vibecoding: tool posts need the moderators' approval on X first, so we answer nobody there. r/gamedev: no self-promotion. r/aigamedev: free tools may be named; it is where we answer.

## Finds

| Date | Where | Their words | What became of it |
|---|---|---|---|
| 2026-12-13 | [r/aigamedev](https://www.reddit.com/r/aigamedev/comments/1yk0vy7/) | "I used Claude to build a multiplayer game for my kids in just 2 days" (hosted on Firebase) | Plain comment, no product: [draft](drafts/2026-12-14-reddit-replies.md) |
| 2026-12-12 | [r/gamedev](https://www.reddit.com/r/gamedev/comments/1yizb0a/) | "My game only works 2v2 ... and dedicated servers cost money" (Unity) | Not answered: r/gamedev bars promotion, and it is not a browser game |
| 2026-12-10 | [r/aigamedev](https://www.reddit.com/r/aigamedev/comments/1yht1zj/) | "what's the best to make my game work on steam server or EOS ... 4 friends can join" | Reply drafted, helps with Steam first: [draft](drafts/2026-12-14-reddit-replies.md) |
| 2026-12-07 | [r/gamedev](https://www.reddit.com/r/gamedev/comments/1yf34gn/) | "making a game that you don't release and only make it for your or your friends to play" | Not answered: r/gamedev bars promotion |
