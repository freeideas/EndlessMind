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
- **No sign-in is needed.** Guests get a made-up name. A signed-in player who wins a round is offered a record, once.

Run it with `deno task grandma` and open `http://localhost:8000/`; add `--relay` to play with friends anywhere (see [the host program](../../host/README.md)).

Ours is always on at https://celery-still-again-between.relay.endlessmind.com/ ([deploy/endless-grandma.service](../../deploy/endless-grandma.service)).
