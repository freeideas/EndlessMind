# marketing/: the plan, what has been tried, and what it taught

How to market a product is in `MarkMan/specs/method.md`; the rules every campaign follows (measure first, honest and in the open, few real accounts, spend small) are in `MarkMan/README.md`. This folder is laid out as `MarkMan/specs/folder.md` says. Lessons about Endless Mind itself stay on this page; lessons that would help any product go to `MarkMan/specs/lessons.md`.

**Nothing is sent or posted without the owner's approval.** Agents draft; the owner approves; then the words move from `drafts/` to `posted/` and get a line in [log.md](log.md) the same day.

## What we show: the owner's rule

The owner, 2026-12-06: "We are not here to figure out what is possible with AI coding agents; that is for our users to find out. Our job is to make sure the boring infrastructure is in place so people can play their games, whatever they are. We can make example videos or images of what we believe to be possible; this is not dishonest."

So pictures and videos may show the kinds of games people will make with their AI coding agents (3D shooters, block-building games, open worlds), made by us as examples, and the words may say plainly that people make them. Such examples are always original designs: never the name, characters, art, logos or recognizable look of an existing game. Do not present Endless Mind as being for one small kind of game, such as a lantern maze.

## No doubting the maker

The owner, 2026-12-06: people make great games with their AI coding agents in one go. Of course there is trial and error, as with any software before and after it meets real users, but that is not the point of our product, we need not tell people it will happen, and they are welcome to find it out themselves. So nothing we publish warns that a game may be rough, need rebuilding or disappoint, and we do not argue about whether a game made with AI is a real game. Plain facts about the infrastructure stay: the link works while the computer is on and the program runs; to keep a game up for good, run it on a server.

## Pages here

| Page                             | What it holds                                             |
| -------------------------------- | --------------------------------------------------------- |
| [core-values.md](core-values.md) | What Endless Mind believes (draft for the owner)          |
| [log.md](log.md)                 | Every post made and message sent, newest first            |
| [drafts/](drafts/)               | Words waiting for the owner's yes                          |
| [youtube.md](youtube.md)         | The channel, its account, its videos, what is left        |
| [ideas.md](ideas.md)             | Places found by research, not yet tried                   |
| [contacts.md](contacts.md)       | Creators to reach, routes found, anything sent            |
| [videos/](videos/)               | Scripts and projects: explainer, Bob Short, spare footage |
| [shorts](videos/shorts.md)       | Short videos to make from the home page's ideas           |

## The experiment now

Set 2026-12-08; read on 2027-01-05. This product's own agent runs it daily ([how](../../MarkMan/specs/agent.md)). Written before it began, so a miss cannot be reread as a hit.

- **Guess:** People who make games with AI agents will try it.
- **Action:** Posts where they already talk, each with a tagged link.
- **Counted:** Strangers who made a game and sent its link to someone.
- **It worked if:** 10 strangers make a game and share it.
- **Needs the owner:** His yes on each post.
- **Spending limit:** $100 a month, and nothing is spent without the owner's yes.

## Where it stands (2026-12-09)

### Scorecard (30 days to 2026-12-09)

| Measure | Number |
|---|---|
| First goal | Ten strangers who made a game and sent the link to someone |
| Reached | 0: every game link on the relay is one of our tests |
| Visitors, all | 16 (counted since 2026-12-06) |
| Visitors who did more than land | 6 (came by a link 1, second page 4, took a step 4) |
| Came by a link we placed | 0: neither video's link carries a code |
| Steps | `copy` 1, `short` 4, `video` 4, `github` 2, `release` 1 |
| GitHub | 0 stars, 2 views in 14 days; downloads: 14 of v0.1.4, 16 of v0.1.3, many our own tests |
| Sent or posted | 2 videos; nothing written to anyone |
| Answers | explainer 9 views, Bob Short 3 views |
| Waiting on the owner | to post the approved r/vibecoding words on or after 2026-12-14; channel phone check; core values |

**Reading:** Not yet marketed. Two videos on a channel nobody follows have reached about a dozen viewers. The home page is in its baseline week.

**Decision:** How games made are counted is in [specs/marketing.md](../specs/marketing.md#games-people-make). The first post, for r/vibecoding, is [drafted](drafts/2026-12-09-reddit-vibecoding.md) and has the owner's yes (2026-12-09). He posts it from his own Reddit account on or after 2026-12-14; the run on that day reminds him, and once it is up moves the words to `posted/`, logs the link and sets ask 1 done. After the baseline week (2026-12-14), post where people who make games with AI agents already talk, with a tagged link each time. Give both videos a tagged link in their descriptions now, so their visitors stop arriving as `(direct)`.

### Detail

- **The product works and is published.** Version 0.1.4 is on the GitHub releases page and in Homebrew (`brew install freeideas/tap/endlessmind`). The winget pull request (microsoft/winget-pkgs#497954) waits on Microsoft. Clean tests passed on Linux, Windows and macOS, and a sign-in on a real iPhone.
- **Two videos are public** on the channel EndlessMind (@EndlessMindCom): the 4:44 explainer, https://youtu.be/fQEZpryDQ1Y (a new cut posted 2026-12-07 that points agents at https://EndlessMind.com/agents; the first cut, https://youtu.be/Pr8rEnrSkzg, is now unlisted), and since 2026-12-07 the Bob Short, "Bob made the best multiplayer game in the world", https://youtube.com/shorts/qtMEb9UAXTQ, a less technical way in ([videos/bob/script.md](videos/bob/script.md)). Each description has a sentence ready to paste into an AI coding agent. The channel is not phone-verified yet, so links in the descriptions cannot be clicked and there are no custom thumbnails ([youtube.md](youtube.md)).
- **First counts (2026-12-06, read with `gh api`):** the GitHub repository had 2 views by 2 people in the last 14 days, one from claude.ai; no stars, no forks. Release downloads: 32 for v0.1.0, 17 for v0.1.1, 14 for v0.1.2, 15 for v0.1.3 (many of these are our own tests). Video views are in YouTube Studio and were not read today.
- **Visits to EndlessMind.com are counted since 2026-12-06** ([specs/marketing.md](../specs/marketing.md)): page views, AI readers by name, and the steps `copy`, `video`, `short`, `github` and `release`. The new home page went live on 2026-12-07, approved by the owner: a game-night poster whose first screen shows the need (a game at localhost, friends shut out, then let in by a four-word link) beside the sentence to copy. It runs for a week before any campaign, to give a baseline, and is not changed for 30 days except to fix a fault.
- Nothing has been posted anywhere else, and nobody has been written to.

## Who it is for

**The product in plain words:** free, open software. A person pastes one sentence into an AI coding agent (Claude Code, Codex, OpenCode), and in about five minutes has a multiplayer browser game and a link friends can open. Players install nothing and need no account; they can sign in by scanning a code with their phone.

**Who it lets you be** (first draft, the owner to sharpen): because of Endless Mind, you are someone who makes the games your friends play tonight. Not a person with an idea for a game: a person whose friends are already in it, arguing about the rules.

**What people will argue over:** should a game network belong to anyone? Ours belongs to nobody, like the web and email. The other side: with no company in charge, nobody is responsible; our answer: each person is responsible for what they run, as on the web. Whether a game made with AI is a real game is not an argument we make (see "No doubting the maker").

**What we believe:** [core-values.md](core-values.md). Every message starts from a belief there; what the product does comes second, as proof.

**The people, in order:**

1. People who already use AI coding agents and want to make something fun to share (makers of small projects, people in AI coding communities). They can act at once: paste a sentence, get a link.
2. Game makers who playtest: they build, put the game in front of people, and rebuild. For them Endless Mind is a quick way to get their game onto friends' phones for a playtest, not a game made for them. "AI makes your game in five minutes" is the wrong pitch for this group (see Juniper Dev in [contacts.md](contacts.md)).
3. Players: anyone who gets a link. They are reached through the makers, and through the board.

**The pitch in one line:** "Describe a game to your AI coding agent tonight, and send your friends the link." For game makers: "Get your game onto your friends' phones tonight, and playtest it."

**Players:** anyone can now publish a game anyone can join, and the board (every host's list of games, ranked by real play) is how games are found. No pitch promises players or reach.

## Questions to ask AI assistants

Before the new home page goes live and 30 days after, ask ChatGPT, Claude and Perplexity these, and write down whether Endless Mind is named and what is said:

1. "How do I put a game my AI coding agent made online so my friends can play it?"
2. "What is Endless Mind?"

Not asked yet: the "before" answers are still to be recorded.

## First goal

Ten strangers who made a game with Endless Mind and sent the link to someone, with a source known for most of them. Then the first maker who is not us puts a game on the board.

## The plan

Following `MarkMan/specs/method.md`, step by step. Marked (owner) where only the owner can act or must approve.

1. **Read the product** (method step 1). Done: the pitch, who it lets you be, and the argument are above. The owner sharpens them and [core-values.md](core-values.md).
2. **Make it countable** (method step 2). Done 2026-12-06: Caddy writes an access log for the site and `visitlog.py` reads it every five minutes; the steps, the source codes and the report command are in [specs/marketing.md](../specs/marketing.md). Every link we post carries `?s=<code>`, one code per place.
   - The steps that matter happen outside the site: a release downloaded (GitHub's count per file), a repository view (GitHub keeps 14 days, read with `gh api repos/freeideas/EndlessMind/traffic/views` and `.../traffic/popular/referrers`), a game put on the board (the host's list of games), a video watched (YouTube Studio). Read these into "Where it stands" each session, since GitHub forgets after 14 days.
   - A link that goes straight to GitHub or a relay cannot carry our code into a count. Point posts at EndlessMind.com with a code, and let the site link onward.
3. **Walk the path as a stranger** (method step 3). Write `first-visit.md`: an agent on a fresh desktop clicks the video's link, pastes the sentence into an AI coding agent, sends the link to a phone, and signs in. Done once already in clean tests; write down what confused, ranked, and fix it before sending anyone.
4. **The Bob Short is public** (2026-12-07). Once the channel is phone-verified, its description gets the tagged link (`yt-bob`).
5. **Put three or four good example games on the board**, so a stranger who clicks lands somewhere fun, with people to play with. Original work only. Today the board holds Endless Maze and what our own tests left there.
6. **A place for makers to talk** (owner chooses where, for example a Discord server or GitHub Discussions). Makers share links there, and it is where a newcomer asks for help.
7. **Be findable for free** (method step 5): check that EndlessMind.com has a title and description per page, sharing tags, `robots.txt`, a sitemap and `llms.txt`. Write `listings.md` (name, one line, short and long descriptions) once, and reuse it.
8. **Show HN, then the two friendliest forums** (owner approves each post). Show HN first: it asks that a post be easy to try with no signup, and it turns away quickly generated one-off projects, so post the tool, not a game made with it. Then r/vibecoding and r/ClaudeAI (the most open to AI work, from [ideas.md](ideas.md)). Read each forum's rules from a signed-in browser before drafting. One post each, each with its own code, each a row in the campaign table.
9. **Then creators, with numbers to show.** Offer something that makes a good video, not a request for a mention: "make a game on camera and have your viewers playing in it before the video ends." Start with the creators who already made multiplayer-game videos (All About AI, How I AI, in [contacts.md](contacts.md)). Game makers like Juniper Dev come after, with the playtesting angle only. One note at a time, written for that person (owner approves each).
10. **Read the result and write it down** (method steps 9 and 10): real numbers in the campaign table, lessons below, and in `MarkMan/specs/lessons.md` when another product could use them. Do more of what worked.

No ads: there is nothing to buy, so money is not spent at all until a place has shown, unpaid, that its visitors make games.

## Campaigns

One row per thing tried. Write the expected result before it starts and the real one after.

| Date       | What                              | Code | Cost | Expected                      | Result       |
| ---------- | --------------------------------- | ---- | ---- | ----------------------------- | ------------ |
| 2026-12-14 | Post on Reddit r/vibecoding       | r-vibecoding | $0 | 20 visits, 3 Copy, 1 game in 7 days | waiting |
| 2026-12-07 | New home page on EndlessMind.com  | own  | $0   | 1 visitor in 10 presses Copy  | Read 01-06   |
| 2026-12-07 | Bob Short, 1:07, on YouTube       | none | $0   | Not written before it started | Not read yet |
| 2026-12-05 | Explainer video, 4:44, on YouTube | none | $0   | Not written before it started | Not read yet |

The explainer went up before counting was in place, so its result can be read only from YouTube Studio, not on our site. Its description's link will get the code `yt-explainer` once links can be clicked.

## Lessons

- **2026-12-09: one bad message stopped the relay and every game on it.** Seen in the relay's log: on 2026-12-08 at 07:50 a game sent the message `null`, the host program stopped, and systemd started it again 6 seconds later; every relayed game dropped for that time. Anyone could have done it on purpose, without proving anything. Fixed the same day in `host/relay.js`, with a test. Do: before sending strangers to a part of the product that anyone can connect to, read its log for the days it has run.
- **2026-12-09: half of what the experiment counts cannot be read.** "Made a game" shows in the relay's log as a new link. "Sent its link to someone" shows nowhere: the relay keeps no count of who opens a game. Until it does, a stranger's game counts as made, and shared only if a second player signs in (the board shows players on record). The fix is in the product: the relay counts, per game and day, how many different visitors opened it, keeping no address.
