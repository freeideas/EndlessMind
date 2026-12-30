# Grandma Is Looking

AI agents making a game for someone: first read [the instructions for AI coding agents](https://EndlessMind.com/agents).

A small party game for one player or many, in Grandma's living room. While her back is turned, run up the carpet; when she looks, freeze. Whoever moves then goes back to the start. The first to reach her wins the round. On a phone, hold anywhere to run; on a computer, hold Space, the up arrow or W.

| File         | What it is                                                                   |
| ------------ | ---------------------------------------------------------------------------- |
| `game.js`    | The game server: the timer, Grandma, everyone's place, names and records     |
| `index.html` | The display: one canvas, hold to run, invite friends, the small sign-in place |
| `card.json`  | The realm card's words                                                       |

- **Who owns what.** The game server owns everything. Each display only says when its player starts and stops holding; the server moves everyone and sends the whole scene every 100 ms. With nobody connected, no timer is set.
- **Grandma.** Her back is turned for a few seconds, she starts to turn as a warning, then she looks. Anyone still holding 0.45 seconds after she looks is sent back.
- **Tin runners.** The computer fills the carpet up to 3 runners and leaves when people come. They stop when she turns, but not always in time.
- **No sign-in is needed.** Guests get a made-up name. A signed-in player who wins a round is offered a record, once.

Run it with `deno task grandma` and open `http://localhost:8000/`; add `--relay` to play with friends anywhere (see [the host program](../../host/README.md)).

**On itch.io too.** `index.html` is uploaded there as it is ([endlessmind.itch.io/grandma-is-looking](https://endlessmind.itch.io/grandma-is-looking)); after a change, upload it again under the same name and tick "This file will be played in the browser" once more. On itch.io it opens its line to our always-on game, so players on both sites are in one room; `pages` in `card.json` allows it.

Ours is always on at https://grandma-is-looking.relay.endlessmind.com/ ([deploy/endless-grandma.service](../../deploy/endless-grandma.service)).
