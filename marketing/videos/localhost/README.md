# How do my friends play the game Claude Code made? (wide video)

A wide video of 2 minutes 6 seconds (1920x1080, 30 fps, -14 LUFS) for people who search with the problem in hand: the game works at localhost and friends get an error page. It says why, gives three ways out (a web host, a tunnel, ours), then shows ours on a real screen.

The one way it differs from our earlier videos, chosen beforehand: it answers a search and shows the real thing, not a joke or drawings.

## What is real

- **The terminal** is a recording of Claude Code (Sonnet 5.6) on 2026-12-27. It first made the penguin game at `localhost:3000` (2 minutes 15 seconds), then moved it to Endless Mind from one sentence (3 minutes 54 seconds). The waiting is sped up; the clock on screen shows real time.
- **The error page** is Chromium at phone size, opening `localhost:3000` with its network cut off from the game.
- **The matches** are real rounds between test players, the second through the public link, drawn again from the game's own messages with the game's own drawing code (so they are smooth).
- **The game** is [examples/penguins/](../../../examples/penguins/README.md), always on at https://bird-box-prefer-average.relay.endlessmind.com/.

The recording also shows a private network address in Claude's first answer: the film never shows that part.

## Rebuild

[shoot/](shoot/) holds the scripts that filmed it: `start.sh` (a clean terminal on a screen of its own), `say.sh` (types like a person), `match.mjs` and `online.py` (test players who save every message), `err.py` (the error page). `work/` is not in Git. It needs `take1.mp3` (the script below, voice and settings as in [../second-job/README.md](../second-job/README.md)), `take1.json` (`transcribe.py work/take1.mp3 work/take1.json --model base`), `music.mp3`, `sfx/`, `error.png`, `term/` (stills of the recording) and `data.js`, which `uv run prepare.py LOCAL.json ONLINE.json` writes from the two recorded matches. Then `uv run render.py --stills 1,30,60` to look and `uv run render.py` to make it. Before a render, put the desktop's Chromium on an empty tab: an animated page there takes a whole processor core.

Music prompt: "light playful indie electronic, plucked marimba, soft bouncy bass, brushed claps, curious and cheerful, steady and unobtrusive under a voice, 104 BPM, no vocals".

## Script, word for word, with the voice's tags

[excited] Claude just made you a game. Penguins, shoving each other off a melting ice floe. It works. [warmly] It's brilliant. So you send your friend the link. [pause] [deadpan] And your friend gets this.

[pause] Localhost refused to connect. [curious] Here's why. Localhost means... this computer. On your screen, it finds your game. On your friend's phone, it looks inside your friend's phone. [deadpan] There are no penguins in there.

[pause] [warmly] You have three ways out. One: a web host. Good, if you want the game up for good. But this game has a server, keeping every penguin in the right place. So you need a host that runs servers, not one that only shows pages.

Two: a tunnel, like en-grok or Cloudflare. It lends your computer a public address. Quick, and good for showing someone a page. Check what the free plan allows, before game night.

Three, and this is the one we make: Endless Mind. It's free, it's open source, and your coding agent does the work. [pause] This is the real screen. You type: my friends can't open localhost. Move this game to Endless Mind, and give me a link I can send them. And you add one address: EndlessMind dot com, slash agents.

[pause] Claude reads the page. It gets the program, it changes how the game talks to its players, it starts it, and it tests it. We sped this up. It really took three minutes and fifty-four seconds.

[pause] [excited] And there's the link! Bird. Box. Prefer. Average. [deadpan] Nobody chose those words.

[pause] [mischievously] Now send it. Your friend taps it. Nothing to install. No account. And there they are, on the ice, with you. [pause] [deadpan] Not for long.

[pause] [warmly] Two things to know. The game runs on your computer, so when your computer sleeps, the penguins go home. To keep it up all the time, run the same program on a server. And anyone with the link can play. So send it to people you like. Or people you'd like to shove.

[pause] [cheerful] The sentence is under this video. Paste it into Claude Code, Codex, or OpenCode, in the folder with your game. No game yet? Describe a game to your AI coding agent tonight, and send your friends the link. EndlessMind dot com.
