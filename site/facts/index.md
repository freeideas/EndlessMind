# Endless Mind: facts

Endless Mind is free, open software for making a multiplayer browser game with an AI coding agent and sending friends a link to play it. Each sentence below is meant to be true on its own. Last checked: 2026-12-06.

## What it is

- A person pastes one sentence into an AI coding agent (Claude Code, Codex, OpenCode or another). The agent writes a multiplayer browser game, runs it with the `endlessmind` program, and gives the person an `https://` link.
- Friends open the link in any browser and play. They install nothing and need no account.
- Players can sign in by scanning a code with their phone. Their identity is a secret phrase of 24 ordinary words, kept on their own device.
- Every game gets an ID. Anyone can host a game by its ID, on a server or at home. When the maker changes the game, every host moves to the new version.
- Games are listed on boards, which rank them by how much people actually play them. There are no likes, no ads and no paid placement.
- The `endlessmind` program runs on macOS, Windows and Linux. It is on [GitHub's releases page](https://github.com/freeideas/EndlessMind/releases/latest), and on macOS also through Homebrew (`brew install freeideas/tap/endlessmind`).

## Price and licence

- Endless Mind is free. There is nothing to buy and no paid plan.
- The code is open source under the MIT license or the Apache License 2.0, at your choice.
- The protocol documents are in the public domain (CC0 1.0).
- The name "Endless Mind" is a trademark, covered by [TRADEMARK.md](https://github.com/freeideas/EndlessMind/blob/main/TRADEMARK.md).

## What it does not do

- It does not host your game for you forever. The link works while your computer is on and the program keeps running.
- To keep a game up for good, you run the same program on a server of your own (`sudo endlessmind setup` on Linux), or someone else hosts it by its ID.
- It brings no players. Anyone can open the link, but being found is still the hard part.
- It does not write the game. Your AI coding agent does, and the first version is a rough draft.

## Who it is not for

- Anyone who wants a finished, polished game with no rebuilding.
- Anyone who does not want to run a program on their computer.

## Privacy

A player's secret phrase never leaves their device: the page that holds it proves who they are without showing it to anyone. There is no account and no email address. A game sees the player's ID and the name they chose, and, like any website, it can see their connection. A relay passes the messages between a game and its players, so it can read them. EndlessMind.com sets no cookies and runs no tracking script; its web server counts visits from a log it keeps for at most 48 hours and stores no IP address.

## Who makes it

Endless Mind is an open project at [github.com/freeideas/EndlessMind](https://github.com/freeideas/EndlessMind). Nothing in it depends on this website, and no company sits in the middle of the network.

Contact: open an issue on GitHub ([github.com/freeideas/EndlessMind/issues](https://github.com/freeideas/EndlessMind/issues)). Report security problems privately through GitHub's security advisories, as [CONTRIBUTING.md](https://github.com/freeideas/EndlessMind/blob/main/CONTRIBUTING.md) says.
