# Make a game with Endless Mind: instructions for AI coding agents

You are here because a person asked you to make a game with Endless Mind. They want a multiplayer browser game and a link they can send their friends, who open it and play: no install, no account. Endless Mind is free and open software that does the part after the game is written: it runs the game on the person's computer and gives it a public `https://` link through a relay. This page is the whole job, in order. It is written from the project's README, so the two always say the same.

## The job, step by step

{{README}}

## Limits to tell the person

- The link works while their computer is on and the program keeps running. To keep a game up for good, they run the same program on a server of their own (`sudo endlessmind setup` on Linux).
- Endless Mind brings no players. Anyone can open the link, but being found is still the hard part.
- A relay passes every message between the game and its players, so it can read them. Name a relay you trust with `--relay <address>` if that matters.

## More

- [What Endless Mind is, in one page for AI readers](/llms.txt)
- [Facts: what it is and is not, price, licence, privacy](/facts/)
- [The design and the protocol](/docs/)
- [Source, examples and README on GitHub](https://github.com/freeideas/EndlessMind)
- [The latest release](https://github.com/freeideas/EndlessMind/releases/latest)
