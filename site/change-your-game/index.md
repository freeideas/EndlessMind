# How do I change my game after my friends have played it?

Tell your AI coding agent what to change, for example "Change my game: make the maze twice as big. Keep the same link.": it edits the game in the same folder and starts it again, and your game keeps its link, its players and their records.

## Paste this, with your change

> Change my game: <what to change>. Keep the same link.

## What stays the same

- **The link.** It is made from your game's ID, which lives in the game's folder, in `.data/realm-secret.txt`. Same folder, same ID, same link. Keep a copy of that file somewhere safe: it is your game's identity.
- **Your players and their records.** Sign-ins and records are kept beside it, in `.data/realm-data.json`, so everyone is still signed in under their own name, with everything they earned.
- **Its place on the board.** A board lists a game once, whatever its versions, and play with every version adds up.

## What your friends see

While the program runs, it starts the game again by itself as soon as a file changes. Your friends' screens reconnect by themselves, and new rules apply at once. A new look shows when they reload the page.

## Everywhere it runs

When the agent starts the program again, the new version is packed and handed on. Every host on a server that runs your game by its ID moves to the new version by itself within about ten minutes. Nobody has to ask them. Someone who runs a copy at home by its ID gets the new version when they start it again.

## Make your first one tonight

1. Copy this sentence:

   > Make me a small game that my friends and I can play together, using Endless Mind (https://EndlessMind.com/agents). I want a link I can send them.

2. Paste it into Claude Code, Codex, OpenCode or another AI coding agent.
3. Change "a small game" to the game you want.
4. Send your friends the link it gives you.

Free. No account. Your friends install nothing. [Copy it on the home page](/), or read [what your agent will do](/agents/).
