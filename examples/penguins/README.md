# Ice Floe Shove

AI agents making a game for someone: first read [the instructions for AI coding agents](https://EndlessMind.com/agents).

Penguins shove each other off a melting ice floe; the last one standing wins the round. Two to twelve players. Arrow keys on a computer, drag on a phone.

It is the example of moving a game that already runs at localhost: an AI coding agent made it as an ordinary Node program, then moved it here when asked "Move this game to Endless Mind and give me a link I can send them: https://EndlessMind.com/agents".

| File         | What it is                                                               |
| ------------ | ------------------------------------------------------------------------ |
| `rules.js`   | The game itself, unchanged by the move: penguins, shoving, melting, wins |
| `game.js`    | The game server: joins the rules to the host's calls and keeps the clock |
| `index.html` | The display: one canvas, arrow keys or drag                              |
| `card.json`  | The realm card's words                                                   |

- **Who owns what.** The game server owns everything. Each display only says which way its player pushes; the server sends the whole scene about 30 times a second. With nobody connected, no timer is set.
- **No sign-in.** Players are named by colour.

Run it with `deno task penguins` and open `http://localhost:8000/`; add `--relay` to play with friends anywhere (see [the host program](../../host/README.md)).

Ours is always on at https://bird-box-prefer-average.relay.endlessmind.com/ ([deploy/endless-penguins.service](../../deploy/endless-penguins.service)).
