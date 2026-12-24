# Make a game with Endless Mind: instructions for AI coding agents

You are here because a person asked you to make a game with Endless Mind. They want a multiplayer browser game and a link they can send their friends, who open it and play: no install, no account. Endless Mind is free and open software that does the part after the game is written: it runs the game on the person's computer and gives it a public `https://` link through a relay. This page is the whole job, in order. It is written from the project's README, so the two always say the same.

**Are you a person, and not an AI?** This page is written for your AI coding agent. On your computer, paste this into Claude Code, Codex or OpenCode, and change the game to whatever you want:

> Make me a small game that my friends and I can play together, using Endless Mind (https://EndlessMind.com/agents). I want a link I can send them.

## If you cannot run programs on the person's computer

You may be a chat on a phone or on a web page, with no way to run a program on their computer. Then you cannot give them a working link yourself, so do not make one up. Say so in one sentence, and help with the part you can do now:

1. Ask what the game is: who plays, what they do, and what makes it funny. Two or three questions are enough.
2. Write them one message to paste into an AI coding agent that runs on a computer (Claude Code, Codex, OpenCode). Start from the sentence above, keep the address `https://EndlessMind.com/agents` in it, and add the game you worked out together.
3. Tell them the next step: on the computer, open the agent, paste the message, and it does everything below and gives them the link.

## The job, step by step

{{README}}

## Limits to tell the person

- The link works while their computer is on and the program keeps running. To keep a game up for good, they run the same program on a server of their own (`sudo endlessmind setup` on Linux).
- A relay passes every message between the game and its players, so it can read them. Name a relay you trust with `--relay <address>` if that matters.

## More

- [What Endless Mind is, in one page for AI readers](/llms.txt)
- [Facts: what it is and is not, price, licence, privacy](/facts/)
- [The design and the protocol](/docs/)
- [Source, examples and README on GitHub](https://github.com/freeideas/EndlessMind)
- [The latest release](https://github.com/freeideas/EndlessMind/releases/latest)
