# How do I put a game my AI made online so my friends can play?

Run it with Endless Mind: one command, `endlessmind run <folder> --relay`, gives the game a public `https://` link made of four words, such as `https://coffee-path-plate-goose.relay.endlessmind.com/`, that anyone can open, while the game keeps running on your own computer.

## Why the game is not online yet

Your AI coding agent made the game on your computer. It answers at an address like `http://localhost:8000`, which means "this computer": it works for you and nobody else. Your friends' browsers cannot reach your computer, because your home router lets nothing in.

The usual answers are a lot of work: rent a server, buy a name, set up certificates, learn to deploy, and keep it all running. A second project, and not the fun one.

## What Endless Mind does instead

Your computer connects out to a relay, a go-between on the web, and the relay gives your game an address of its own and passes your friends through. Nothing to open on your router, nothing to rent. Your friends open the link in a browser and play; they install nothing.

Ask your agent to do it: it follows [the instructions for AI coding agents](/agents/). The link works while your computer is on and the program keeps running. To keep the game up for good, run the same program on a server of your own (`sudo endlessmind setup` on Linux), or let anyone who wants it host it: every game has an ID, and any host can run it.

If you are comparing ways to do this, see [Endless Mind, itch.io, a free web host or a tunnel](/compare/).

## You already have the game

Open your AI coding agent in the folder with the game, and paste this:

> My friends can't open localhost. Move this game to Endless Mind and give me a link I can send them: https://EndlessMind.com/agents

When we tried it with a penguin game Claude Code had made at `localhost:3000`, it kept the game's rules as they were, and the link came after 3 minutes 54 seconds. That game is still up: [shove a penguin](https://ice-floe-shove.relay.endlessmind.com/) (bring a friend, it needs two). [Watch it happen](https://youtu.be/0OCarqL9IdM), 2 minutes.

In a game jam? [Let friends test the game before the deadline](/test-your-jam-game-with-friends/).

Was it your child who made the game? [What a parent should know before sending the link](/my-kid-made-a-game-with-ai/).

## Try it tonight

1. No game yet? Copy this sentence:

   > Make me a small game that my friends and I can play together, using Endless Mind (https://EndlessMind.com/agents). I want a link I can send them.

2. Paste it into Claude Code, Codex, OpenCode or another AI coding agent.
3. Change "a small game" to the game you want.
4. Send your friends the link it gives you.

Free. No account. Your friends install nothing. [Copy it on the home page](/), or read [what your agent will do](/agents/).
