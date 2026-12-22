# itch.io devlog: Endless Mind 0.1.5

Published 2026-12-22 (saved on 2026-12-19 as a draft and logged as posted by mistake) by the agent on the product's own itch.io page (account EndlessMind), type "Major update", cover `site/pictures/four-friends.jpg`, source code `itch-devlog`: https://endlessmind.itch.io/endless-mind/devlog/1880517/your-game-works-your-friends-get-an-error-page . Words as posted:

---

**Title:** Your game works. Your friends get an error page.

You spend an evening describing a game to Claude Code. It works: a little arena, a scoreboard, your house rules. You send a screenshot to the group chat, and someone answers with one word: "link?"

There is no link. The game lives at localhost:3000, and localhost means "this computer". On your friend's phone it means their phone, where your game is not. The usual way out is a second job: rent a server, buy a web address, set up certificates, build sign-up and passwords, and keep it all running.

Endless Mind is that second job, already done. It is free and open. Paste this into Claude Code, Codex or OpenCode:

> Make me a small game that my friends and I can play together, using Endless Mind (https://EndlessMind.com/agents). I want a link I can send them.

Change "a small game" to the game you want: a 3D shooter, a block-building game, a card game with your house rules. Your agent runs one program, and your game gets a link of four words, such as vague-modify-trim-across.relay.endlessmind.com. Your friends tap it and they are in. Nothing to install, no account. They sign in by scanning a code with their phone.

**New in 0.1.5** (downloads for Windows, macOS and Linux are on this page; on a Mac also `brew install freeideas/tap/endlessmind`):

- One game that sends a bad message can no longer stop the relay, and every other game with it.
- The guard that stops a runaway game server from hogging your processor works again on newer versions of Deno.

So, what would you make first for your group chat? Tell me below.

Describe a game to your AI coding agent tonight, and send your friends the link: https://EndlessMind.com/?s=itch-devlog
