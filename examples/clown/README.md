# Clown Sausage Hen Vessel

AI agents making a game for someone: first read "AI agents making a game for someone" in [the main README](../../README.md#ai-agents-making-a-game-for-someone).

A small example game for one player or many, on the deck of a ship seen from above. Whoever holds the sausage is the clown; everyone else is a hen. Touch the clown to take the sausage. The first to hold it for 60 seconds in all wins the round. On a phone, drag anywhere to steer; on a computer, use the arrows or W A S D.

| File         | What it is                                                           |
| ------------ | -------------------------------------------------------------------- |
| `game.js`    | The game server: the timer, who is playing, names and records        |
| `world.js`   | The rules as plain functions (deck, stealing, waves, computer hens)  |
| `index.html` | The display: one canvas, the touch joystick, the small sign-in place |
| `card.json`  | The realm card's words                                               |

- **Who owns what.** The game server owns everything. Each display only says which way it wants to go; the server moves everyone every 80 ms, so nobody can go faster than the rules allow. The display smooths movement between those steps. With nobody connected, no timer is set.
- **The chase.** The clown is a bit slower than the hens. A new clown cannot be robbed for 1.5 seconds and blinks meanwhile; the robbed one tumbles back and sees stars for a moment. Now and then a wave slides everyone sideways.
- **Computer hens** fill the deck up to 4 and leave when people come. They are a bit slower than people, and dawdle while the clown cannot be robbed.
- **No sign-in is needed.** Guests get a made-up name. A signed-in player who wins a round is offered a record.

Run it with `deno task clown` and open `http://localhost:8000/`; add `--relay` to play with friends anywhere (see [the host program](../../host/README.md)).

Ours is always on at https://clown-sausage-hen-vessel.relay.endlessmind.com/ ([deploy/endless-clown.service](../../deploy/endless-clown.service)).
