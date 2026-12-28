# How do I make my Claude game multiplayer? (wide video)

A wide video of 2 minutes 4 seconds (1920x1080, 30 fps, -14 LUFS) for people who search with a game for one keyboard in hand. It says why two phones make two games, what a game server does ("the referee"), where it can run, then shows the job on a real screen.

The one way it differs from [the localhost video](../localhost/README.md), chosen beforehand: it opens on the joke in the scene (an elbow in the ribs), explains the one idea a beginner lacks before naming us, and keeps a mistake in (Claude finds and fixes a bug).

## What is real

- **The terminal** is a recording of Claude Code (Sonnet 5.6) on 2026-12-28. It made the one-keyboard game in 56 seconds, then made it multiplayer from one sentence in 2 minutes 54 seconds. The waiting is sped up; the clock shows real time. The bug is real: "with two players, one phone dropping reset the round and wiped both scores".
- **The first match** is played by the first game's own rules (`shoot/local-logic.js`, unchanged) with two test players; the keys that light up are the ones they press.
- **The second match** was played through the public link by four real browsers, three of them phone-size, steered by a script (`shoot/online.py`). Waiting between the joins is cut.
- Both are drawn again with the game's own drawing code.
- **The game** is [examples/mice/](../../../examples/mice/README.md), always on at https://two-mice-one-cheese.relay.endlessmind.com/.

## Rebuild

`shoot/start.sh` opens a clean terminal on a screen of its own and `shoot/say.sh` types like a person. `work/` is not in Git: it needs `take1.mp3` and `align.json` (from `narration.txt`, voice and settings as in [../second-job/README.md](../second-job/README.md), with `--alignment work/align.json`, which gives every word's time without transcribing), `music.mp3` and `sfx/` (the localhost video's, plus `squeak`: "tiny cartoon mouse squeak, single, cute", 0.5 s), `term/` (stills of the recording), `local.json` (`node shoot/local.mjs work/local.json`) and `online.json`. Then `uv run prepare.py`, `uv run render.py --stills 1,30,60` to look, and `uv run render.py` to make it.

The script, word for word with the voice's tags, is [narration.txt](narration.txt).
