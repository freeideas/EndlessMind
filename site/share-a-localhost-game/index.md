# How do I share a localhost game with friends?

Start it with `endlessmind run <folder> --relay` instead of a local web server: Endless Mind prints a public `https://` link made of four words, such as `https://coffee-path-plate-goose.relay.endlessmind.com/`, that your friends can open from anywhere, and the game keeps running on your computer.

## Why localhost does not work for friends

`localhost` means "this computer". When a friend opens `http://localhost:3000`, their browser looks on their own computer and finds nothing. Your computer is usually behind a home router that lets nobody in, so even its real address does not help.

## Three ways round it

- **A relay (Endless Mind).** Your computer connects out to a relay on the web, which passes players in. No account, no router settings. Made for multiplayer games: the game server stays on your computer and every player talks to it through the link.
- **A tunnel** (such as ngrok or Cloudflare's quick tunnels). Good for showing any local web page quickly. Free plans have limits that matter for a live game: see [the comparison](/compare/).
- **Upload it somewhere.** Works for a game that is only files in the browser. A multiplayer game also needs its game server running somewhere, which a static host does not do.

With Endless Mind the game needs to be written for it, which your AI coding agent can do from [the instructions for AI coding agents](/agents/). The link works while your computer is on and the program keeps running.

## You already have the game

If everybody has to share one keyboard, start with [making it multiplayer](/make-my-game-multiplayer/). If friends could already join on your own network:

Open your AI coding agent in the folder with the game, and paste this:

> My friends can't open localhost. Move this game to Endless Mind and give me a link I can send them: https://EndlessMind.com/agents

When we tried it with a penguin game Claude Code had made at `localhost:3000`, it kept the game's rules as they were, and the link came after 3 minutes 54 seconds. That game is still up: [shove a penguin](https://ice-floe-shove.relay.endlessmind.com/) (bring a friend, it needs two). [Watch it happen](https://youtu.be/0OCarqL9IdM), 2 minutes.

## Try it tonight

1. No game yet? Copy this sentence:

   > Make me a small game that my friends and I can play together, using Endless Mind (https://EndlessMind.com/agents). I want a link I can send them.

2. Paste it into Claude Code, Codex, OpenCode or another AI coding agent.
3. Change "a small game" to the game you want.
4. Send your friends the link it gives you.

Free. No account. Your friends install nothing. [Copy it on the home page](/), or read [what your agent will do](/agents/).
