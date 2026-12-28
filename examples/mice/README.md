# Two Mice, One Cheese

AI agents making a game for someone: first read [the instructions for AI coding agents](https://EndlessMind.com/agents).

Mice fight over one cheese. Touch it to pick it up, bump the holder to steal it; the first to hold it for 20 seconds in total wins the round. Two to eight players. WASD or arrow keys on a computer, drag on a phone.

It is the example of making a one-page game multiplayer: an AI coding agent first made it for two players on one keyboard, with the whole game inside the page, then moved it here when asked "Make this game multiplayer, so every friend plays on their own phone or computer. Use Endless Mind and give me a link I can send them: https://EndlessMind.com/agents".

| File         | What it is                                                                  |
| ------------ | --------------------------------------------------------------------------- |
| `rules.js`   | The game itself: mice, bumping, stealing, scores; read by server and page   |
| `game.js`    | The game server: who sits where, rounds, the clock, and who has the cheese  |
| `index.html` | The display: one canvas, keys or drag                                       |
| `card.json`  | The realm card's words and the name of its link                             |

- **Who owns what.** The game server owns everything. Each display only says which way its player runs; the server sends the whole scene about 30 times a second. With nobody connected, no timer is set.
- **A dropped phone keeps its score** for the rest of the round. A ninth player watches until a place is free.
- **Sign-in is optional.** Guests are named by colour; a signed-in player shows by name.

Run it with `deno task mice` and open `http://localhost:8000/`; add `--relay` to play with friends anywhere (see [the host program](../../host/README.md)).

Ours is always on at https://two-mice-one-cheese.relay.endlessmind.com/ ([deploy/endless-mice.service](../../deploy/endless-mice.service)).
