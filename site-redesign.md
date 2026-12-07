# Site redesign: one sentence, pasted tonight

A brief for the agent who rebuilds the public pages of https://EndlessMind.com/. It says what to change, and first why, so that every choice not covered here can be made from the reasons. Written 2026-12-06 by the marketing agent (MarkMan), after the owner asked that every site get a beauty upgrade built on one strong idea, start from its belief, make one offer, and strongly support search engines and AI agents.

Read before starting: [marketing/core-values.md](marketing/core-values.md) (what Endless Mind believes), [marketing/README.md](marketing/README.md) (who it is for, the plan, what has been tried), `MarkMan/specs/principles.md` (the three ideas every page is tested against), `MarkMan/specs/site.md` (the rules every product site follows; this brief does not repeat them) and `MarkMan/specs/measurement.md`, section "A static site". The page is [site/index.html](site/index.html) with [site/style.css](site/style.css); [deploy/site.py](deploy/site.py) copies `site/` to `~/domains/endlessmind.com/` on ordinarydata.com and writes `docs/` from `specs/`, reusing the home page's `<nav>` and `<footer>`; [site/README.md](site/README.md) says how pages are laid out. The checkout on the server is `~/Desktop/prjx/EveryGame` (from `deploy/README.md` and the Caddyfile comments).

**Where it stands (2026-12-07):** steps 1 to 5 are done. Counting is live and the agent files (`llms.txt`, `robots.txt`, `sitemap.xml`, `/agents`) are deployed. The home page was redrawn on 2026-12-07 at the owner's request, to show far more design and to explain and demonstrate the need first: a game-night poster (loud serif headlines in Fraunces, served from `site/fonts/`; the sentence on a paper ticket), and in the first screen a picture that moves: a game at localhost, three friends getting an error page, then let in by a four-word link. That picture and the marker stroke under TONIGHT replace this brief's "nothing else moves". Under it, "Why this exists" in three steps, and the Bob Short beside the explainer. The home page, the question pages, `/facts` and `/compare` are committed but NOT deployed: they wait for the owner's approval of the words and the look (step 6). Until then, do not run `deploy/site.py` on the server, since it publishes whatever `main` holds. At deploy, add a `short` step for `/go/short/` (the Bob Short) to the counting timer and to `specs/marketing.md`.

## Why we are doing this

**Nothing is counted, so step one is counting.** Visits to EndlessMind.com are not recorded anywhere: Caddy's catch-all block on ordinarydata.com logs only the tailnet relay, and `/var/log/caddy/` holds only `tsrelay.log` (seen over ssh, 2026-12-06). The plan in `marketing/README.md` already says no campaign starts until counting works. What can be read today is outside the site: the GitHub repository had 2 views by 2 people in the last 14 days, one sent from claude.ai; 0 stars, 0 forks; release downloads 32, 17, 14 and 15 for v0.1.0 to v0.1.3, many of them our own tests (all read with `gh api`, 2026-12-06). The explainer video shows 7 views on its public page (read with curl, 2026-12-06). The board at relay.endlessmind.com lists 4 games, all named Endless Maze, with 1 player on record between them (read from `/endlessmind/board.json`).

**The page sells a protocol, and the pitch is a sentence.** The headline is "Anything AI can make, connected into one open network." The pitch in `marketing/README.md` is "Describe a game to your AI coding agent tonight, and send your friends the link." The page never says it. Its body is five points about secret phrases, EntryPortals, signed records and boards: the machinery a player meets later, not the reason a maker starts.

**The thing to do is not on the page.** Making a game with Endless Mind is one act: paste a sentence into an AI coding agent. The sentence exists (it is in the explainer's YouTube description, below) and is not on the site. There is no button anywhere on the page, no picture and no video (screenshot: one column of text on a dark background, two links in the top bar).

**It starts from the product, and our rule is to start from a belief.** Principle 3. The belief in `core-values.md`: "Anyone who can describe a game can make one, and what people make together should belong to them, not to a company in the middle." A stranger can love or hate that in one second. The page should open there, with the sentence to paste as the proof.

**It does not say who the visitor becomes.** Principle 1. From `marketing/README.md`: someone who makes the games their friends play tonight. "Not a person with an idea for a game: a person whose friends are already in it, arguing about the rules." The page talks about identity and records instead.

**An AI agent sent here today is led astray.** This product's first user is literally an AI coding agent: the person says "make a game with Endless Mind", and the agent goes looking. On EndlessMind.com it finds no instructions, no `robots.txt` (404), no `sitemap.xml` (404), no facts page (404), and an `llms.txt` that answers 200 but describes the owner's resume, not Endless Mind. Cause, seen in the Caddyfile: `/home/ace/www/llms.txt` is a shared file served on every host that has no file of its own by that name. The instructions an agent needs are only in the GitHub README ("AI agents making a game for someone"). Also, `/README.md` (the folder note in `site/`) is published as a page, because `deploy/site.py` copies all of `site/`.

**The marketing agent's verdict, checked.** It said: bare text, no button, picture or video; the headline is about a protocol; the sentence with a copy button should be the offer; the video is not shown; selling to agents is the main road; counting first. All confirmed. Where this brief differs: (1) The headline should start from the belief, not be the pitch word for word; the pitch becomes the line under it and the instruction beside the copy box. (2) The explainer video (4:44, wide, 7 views) is proof, not the offer: it goes under the first screen, not in it. The first screen belongs to the sentence. (3) The protocol material is not waste: "no company in the middle" and "you own who you are" are the second argument, and the player's side. It moves down and gets shorter; the detail stays in `/docs/`. (4) The agent's road is worse than "not built": today it actively points agents at the wrong product, so fixing `llms.txt` is part of step one, not a later polish.

## What the page must do

One offer, in the first screen: **copy this sentence, paste it into your AI coding agent, send your friends the link it gives you.** Free, no account, about five minutes. One thing to press: Copy. Everything else on the page proves the offer or answers a doubt about it.

The one idea of the design, in two words: **played tonight.** From the belief that anyone who can describe a game can make it, and from who the visitor becomes: the one whose friends are in the game tonight. The page stays dark, with one warm accent colour (amber) for the Copy button and links; the copy box is the brightest thing on it. Lanterns are not the site's identity (owner, 2026-12-06): most people will want to make 3D shooters, block-building games and open worlds, not a lantern maze, and the site must not suggest that Endless Mind is for one small kind of game.

## The page, top to bottom

Words below are drafts for the owner to sharpen. Keep his voice: blunt, funny, capitals for emphasis.

1. **Top bar.** Logo and name; links: Make a game, Watch, For AI agents, Docs.

2. **First screen: the belief, the person, the offer.**
   - Headline, from the belief (draft): "If you can describe a game, you can make it. TONIGHT."
   - Under it, the plain line that is the page's `h1` or sits right under it (draft): "Endless Mind: make a multiplayer browser game with your AI coding agent and send your friends a link. Free and open."
   - Who you become, one line (draft): "Stop telling your friends about your game idea. Send them the link and let them argue about the rules."
   - The offer: a box holding the sentence, with one large Copy button. The sentence (draft, see the decision below): "Make me a small game that my friends and I can play together, using Endless Mind (https://EndlessMind.com/agents). I want a link I can send them." Above the box: "1. Copy this. 2. Paste it into Claude Code, Codex, OpenCode or another AI coding agent. 3. Change 'a small game' to the game you want. 4. Send your friends the link it gives you." Under the box, one small line: "Free. No account. Your friends install nothing."
   - When Copy is pressed: the button says "Copied" and a short line appears under it: "Now paste it into your AI coding agent. Your friends are next." That is the one moving thing in the first screen.
   - One small line for those without an agent (draft): "No AI coding agent yet? Here is how to get one." It links to a short page further down, not to another site directly.

3. **Watch it happen.** The explainer, https://youtu.be/Pr8rEnrSkzg, shown as a still (`video.cover.jpg` exists) with a play button; the YouTube player loads only when pressed, so the page stays fast and sends nothing to Google until then. Under it, three real frames from one recorded example (Lantern Tag) with one line each: the sentence typed, the link printed, four friends in one game. Heading: "One sentence, one link, four friends in one game." Just above it, under the first screen, example pictures of the kinds of games people make (see "Look and feel").

4. **No doubting the maker.** No section, sentence or question page argues whether a game made with AI is a real game, or warns that a game may be rough, need rebuilding or disappoint (owner, 2026-12-06: people make great games in one go; trial and error happens with any software and is not ours to announce; see `marketing/README.md`). The words are confident about what people make: great games, their games, tonight.

5. **Then it lives on.** Short, three points at most, no protocol words (draft): "Your game gets an ID. Anyone can host it, on a server or at home. Change it and every host moves to the new version." / "Your friends sign in by scanning a code with their phone. No account, no password, no email." / "Games are found by how much people actually play them. No likes, no ads, nobody paid to be on top." Link: "How it works, in full" to `/docs/`.

6. **Nobody owns this.** The second argument, short (draft): "Should a game network belong to a company? Ours belongs to nobody. Like the web, like email. If we vanish tomorrow, your game keeps running." The other side in one sentence: with no company in charge, nobody is responsible; our answer from `core-values.md`: each person is responsible for what they run, as on the web.

7. **Keeping your game up.** The two facts about the infrastructure, and nothing more: "Your link works while your computer is on and the program keeps running. To keep a game up for good, run it on a server of your own."

8. **No AI coding agent yet?** A short section: what an AI coding agent is in one sentence, the three named (Claude Code, Codex, OpenCode) with links to their own install pages, and "then come back and copy the sentence." This is where the Bob Short's audience lands.

9. **Close.** The same box and Copy button, same words as the first screen. A visitor who read to the bottom should not have to scroll back up.

10. **Footer.** "Endless Mind is free and open: the code under MIT or Apache 2.0, the protocol in the public domain." Links: GitHub, Docs, For AI agents, YouTube (@EndlessMindCom), releases. Keep "nothing depends on this website", it is true and it is the belief.

## Look and feel

- **One idea, carried everywhere: played tonight.** Keep the dark background. Replace the purple link colour with one warm accent colour (amber), used for the Copy button and links. Everything else is near-black, grey and off-white. No lantern marks and no "lanterns in the dark" wording (owner, 2026-12-06, reason above).
- **Small touches with a point.** On Copy, the button's words change and a short line says the friends are next. Nothing else moves; no background animation.
- **Pictures of what people will make.** The owner, 2026-12-06: "We are not here to figure out what is possible with AI coding agents; that is for our users to find out. Our job is to make sure the boring infrastructure is in place so people can play their games, whatever they are. We can make example videos or images of what we believe to be possible; this is not dishonest." So the page's main pictures are example pictures, made with AI, of the kinds of games people make with their AI coding agents (a 3D arena shooter, a block-building world, an open-world city), original designs that never use the name, characters, art, logos or recognizable look of an existing game. Real frames from a recorded example stay as proof of the steps. Each picture has `alt` text saying what it shows. Where each picture came from, and the prompts, are in `site/pictures/README.md`.
- **Phone first.** Many visitors will come from a video or a post on a phone, where there is no coding agent. On a phone, next to Copy, add "Send this to my computer" (opens the share sheet or a `mailto:` with the sentence and the address), so the visit is not lost.
- **Fast and plain underneath.** No outside fonts or scripts. The sentence, the steps and the headline are in the HTML as served; the copy button is the only script, and with scripts off the sentence is still there to select by hand.

## Found by search engines, and sold to AI agents

Follow all of `MarkMan/specs/site.md`, including its checks. What is particular to Endless Mind:

- **The agent's road is the main road.** A person tells their agent "make a game with Endless Mind"; the agent either follows the address in the sentence or searches. Both must land on one page written for it: **`/agents`** (HTML, plus the same text at `/agents.md`), linked from `llms.txt`, the footer and the sentence. Its content is the README's section "AI agents making a game for someone", in full and in order: get the `endlessmind` program (the release archive needs no administrator rights and no Deno; the API address that lists the files; the Windows `curl.exe` and `tar -xf` tip), start with `--relay`, run it as a background process that outlives the agent's session, check the link with `curl`, give the person the `https://` link, let players sign in with `mountSignIn`, tell the person the link works while the computer is on, be original. Do not keep two copies by hand: have `deploy/site.py` write `/agents` and `/agents.md` from that README section at deploy time, as it already writes `docs/` from `specs/`.
- **What an agent could use directly.** The `endlessmind` command itself: `brew install freeideas/tap/endlessmind`, the `.deb`, the archive, then `endlessmind run <folder> --relay`. Put a working example on `/agents`, with the example games (Endless Maze, Monster Maze, Shared Button) and their source addresses as starting points.
- **The facts page** (`/facts`, or a section of `/agents`, linked from `llms.txt` and the footer): what it is; that it is free and open (code under MIT or Apache 2.0, the protocol documents in the public domain); what it does not do (it does not host your game for you forever; the link lives while your computer runs the program; it brings no players); who it is not for (anyone who does not want to run a program on their computer); privacy in one paragraph (the secret phrase never leaves the device; no account, no email; realms can see a connection like any website); the maker and how to reach them (the repository has no contact address today, only GitHub issues and security advisories per `CONTRIBUTING.md`: the owner to say which address, if any); the date last checked.
- **`llms.txt`:** add `site/llms.txt` so EndlessMind.com stops serving the shared one. One paragraph on what it is, who it is for, free, the limits, then links: `/agents`, `/facts`, `/docs/`, the GitHub repository, the latest release.
- **`robots.txt` and `sitemap.xml`:** add both to `site/`. Disallow only `/go/`.
- **Questions people type** (one page each, first sentence answers): "How do I make a multiplayer game with AI?", "How do I put a game my AI made online so my friends can play?" (the Bob problem: the game lives on your computer, where nobody else can play it), "How do I share a localhost game with friends?", "Can Claude Code make a multiplayer game?", and a comparison page against the obvious alternatives a maker would try (itch.io, a free web host, a tunnel such as ngrok), each checked on the day written and honest about where they are the better choice.
- **Structured data:** `SoftwareApplication` (operating systems macOS, Windows, Linux; `offers` price 0; license; download address), `VideoObject` for the explainer, `FAQPage` for the questions on the page, `Organization` for Endless Mind.
- **Title and description** (drafts): "Endless Mind: make a multiplayer game with your AI coding agent and send your friends a link" / "Paste one sentence into Claude Code, Codex or OpenCode. In about five minutes you have a browser game your friends can join from a link. Free and open, no account."
- **Sharing tags:** `og:image` from an example picture of a game with friends in it (the arena shooter), so a pasted link shows a game.
- **Markdown form:** `/index.md` and `/agents.md`, linked with `<link rel="alternate" type="text/markdown">`. Serving it on `Accept: text/markdown` as well needs a Caddyfile rule; the owner's resume site has one to copy.
- **Count it:** AI reader fetches of `/agents` and `/llms.txt` are the closest thing we have to "someone pasted the sentence" (believed; check in the first week which names actually appear, since some coding agents fetch with `curl` or another plain client rather than a named AI reader). Before and after, ask ChatGPT, Claude and Perplexity "how do I put a game my AI coding agent made online so my friends can play it?" and "what is Endless Mind?", and record whether Endless Mind is named and what is said. Keep the questions in `marketing/README.md`.

## Words

- Plain language, short sentences, no em or en dashes. Say "game" on the first screen, not "realm"; say "your AI coding agent", not "AI helper". Protocol words (realm, record, EntryPortal, board) appear only below the fold, each explained once.
- Every number shown is real. Today none is worth showing (1 player on the board, 7 video views), so show none. When the board has real play, a live count of games and players can join the page.
- Do not claim a time we have not measured for others. "About five minutes" comes from our own clean tests (`marketing/README.md`); say "about", and keep it only while it stays true.
- When the words are approved, bring the GitHub README's first lines, the repository description and the video description into line with them, so a person meets the same promise everywhere.

## How we will know it worked

Measure first. Counting is step one of the build, below, and the "before" is taken from it.

- **Before** (2026-12-06): site visits not counted. GitHub: 2 views, 2 people, 14 days, one from claude.ai; 0 stars. Downloads: 78 across four releases, many our own. Video: 7 views. Board: 4 entries, all Endless Maze, 1 player.
- **Steps to count**, with `visitlog.py caddy --step`: `copy` (the Copy button also fetches a tiny file, `/go/copied.txt`), `video` (`/go/video`), `github` (`/go/github`), `release` (`/go/release`). The `/go/` pages are small HTML files that forward onward, so Caddy answers 200 and the step is recorded. AI reader fetches of `/agents` are read from the report's AI reader table.
- **Run the new page for a week before any campaign** so there is a baseline, then put the explainer's description link (`?s=yt-explainer`, once the channel is phone-verified) and the first posts on it.
- **What we expect:** at least 1 in 10 visitors presses Copy; `/agents` fetched by agents after Copy presses; the first stranger's game on the board. The first goal in `marketing/README.md` stays: ten strangers who made a game and sent the link.
- **Write it down:** a row in the campaign table in `marketing/README.md` on the day it goes live, with the expected result; the real numbers 30 days later. No changes in those 30 days except to fix a fault.

## How to build and ship it

1. **Count first.** Copy `MarkMan/tools/visitlog.py` to a folder on ordinarydata.com (for example `~/EndlessMindCount/`) and add a `log` for endlessmind.com and www.endlessmind.com to the catch-all `https://` block, exactly as `measurement.md` says (10 MiB, one old file, 48 hours, mode 0640, owner `caddy:caddy`). Watch out: that block already has a `log` for the tailnet relay and a `log_skip @not_tsrelay` that skips every request except the relay's, which would skip endlessmind.com too. Change that matcher so endlessmind.com is not skipped, and limit the relay's log to `hostnames ordinarydata.com` so it does not start collecting endlessmind.com lines (believed, from how `log_skip` works in Caddy v2.11.7, the version installed: confirm both log files after a reload). Then the systemd timer, with `--host endlessmind.com --host www.endlessmind.com` and the `--step` rules above. Write `specs/marketing.md` with the codes, the steps and the report command, and open the site with `?s=own` to check a visit lands.
2. **Agent files:** `site/llms.txt`, `site/robots.txt`, `site/sitemap.xml`; `/agents` and `/agents.md` written by `deploy/site.py` from the README section; stop `deploy/site.py` publishing `site/README.md` (as it already does for `portal/`).
3. **Build the page** in `site/index.html` and `site/style.css`, plain HTML and CSS, no build step, as `site/README.md` says. The docs index reuses the `<nav>` and `<footer>`, so keep both simple enough to work there, and check `/docs/` after.
4. **Pictures:** example pictures of the kinds of games people make, made with VidFact's picture tools, and frames from the footage; resize for the screen, put them in `site/pictures/`.
5. Look at phone and desktop widths, scripts on and off, and run the checks at the end of `MarkMan/specs/site.md`.
6. Show the owner screenshots of both widths. He approves the words and the look before it is deployed.
7. Deploy as `deploy/README.md` says (`git pull --ff-only && uv run deploy/site.py` in the checkout on the server). Open the live page with `?s=own`, press Copy and every link, and confirm each step lands in the report.

## For the owner to decide

Defaults are given so the work is not held up.

- **Which address the sentence names.** Default: `https://EndlessMind.com/agents`, because it is ours, it can be counted, and it can say exactly what an agent needs. The other way is the GitHub address the video already uses, which works today and needs nothing built, but we never see who followed it. The video's description can change once the channel is phone-verified.
- **The headline.** Default above. Others in the same spirit: "Your friends could be playing your game TONIGHT." / "Stop describing your game idea. Send the link."
- **The argument on the first page.** Decided (owner, 2026-12-06): none; see item 4 of the page.
- **The look.** Decided (owner, 2026-12-06): the dark page with one amber accent, no lantern identity, example pictures of many kinds of games.
- **Lantern Tag as a live example.** If it can be hosted on the relay like Endless Maze, "play the game this sentence made" is the strongest proof the page could have. Default: link Endless Maze until then.
