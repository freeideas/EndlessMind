# Dad is the monster (short video)

A vertical YouTube Short of 29 seconds (1080x1920, 30 fps, -14 LUFS): family game night, somebody reads the rules for forty minutes, Dad cheats and nobody can prove it; so you make your own game, Dad is the monster, everyone else runs, and now they argue about your rules. Everything on screen is drawn in code; captions are burned in. The one way it is better than the last Short, chosen beforehand: it works on the step from watching to visiting, with EndlessMind.com on screen for the last 7 seconds instead of the last 3, and a sentence to paste that is already a funny game.

## Script, word for word

> Every family game night ends the same way. Somebody reads the rules. For forty minutes. Dad is cheating. Nobody can prove it. So make your own game! Paste one sentence into your AI coding agent. "Dad is the monster. Everyone else... RUNS." Back comes a link of four words. They tap it. And now they are arguing about YOUR rules. Describe a game to your AI coding agent tonight, and send your friends the link. EndlessMind dot com.

The narrator is `bait-buster-narrator` (ElevenLabs, eleven_v3, stability 0.5), one take, with the tags `[dramatic]`, `[flatly]`, `[deadpan]`, `[mischievously]`, `[excited]`, `[laughs]`, `[warmly]` and `[cheerful]` before the matching sentences.

## Rebuild

As [../second-job/README.md](../second-job/README.md), with its effects plus `roar` ("cartoon monster roar, playful, goofy, short", 1.2 s), `dice` ("two dice rolling and landing on a wooden table", 1 s) and `tick` ("slow old clock ticking, tick tock, dry", 2 s), and this music prompt: "sneaky comedic family board game night, pizzicato strings and clarinet, then bursts into a bright bouncy cartoon chase groove with claps and synth bass, 124 BPM, no vocals" (36 s). `work/` is not in Git. The word times in `film.html` come from this take; a new take needs them updated.

Keep effects off the spoken words: the first mix had the roar over "monster" and the end jingle over the address, and Whisper heard neither. `transcribe.py --model small` takes seconds here; the default model takes minutes.
