# Don't move, Grandma is looking (short video)

A vertical YouTube Short of 33 seconds (1080x1920, 30 fps, -14 LUFS). It orders the viewer not to move: if your thumb moves, you are out, and a thumb that scrolls has moved. Grandma turns round, the family runs, she looks, Dad was "only breathing", Dad is out. It ends on her still looking, which runs into the first second again.

The one way it is better than the last Short, chosen beforehand from [where people leave](../../youtube.md#where-people-leave): the sentence to the computer is told inside the scene, with Grandma watching Leo type, instead of on a page of text, where each earlier Short lost 12 to 21 of every 100 viewers. The game on the phone is real footage of [examples/grandma/](../../../examples/grandma/README.md), which an AI coding agent made from that sentence, with a working link about a minute after it started; it is always on.

## Script, word for word

> Don't move. Grandma is looking. If your thumb moves... you are out. She turned around. Run! FREEZE! Dad moved. He says he was only breathing. Dad is out. Nobody bought this game. We told the computer: Grandma is looking. Nobody move. It made the game, and a link for the whole family. Shh. She is looking again. You moved. Describe a game to your AI coding agent tonight, and send your friends the link. EndlessMind dot com. She is still looking.

The narrator is `bait-buster-narrator` (ElevenLabs, eleven_v3, stability 0.5), take 1 of two, with the tags `[whispering]`, `[pause]`, `[excited]`, `[dramatic]`, `[deadpan]`, `[flatly]`, `[mischievously]`, `[laughs]`, `[warmly]` and `[cheerful]`.

## Rebuild

As [../second-job/README.md](../second-job/README.md), but transcribe the take first (`transcribe.py work/take1.mp3 work/take1.json --model small`; one at a time, two together stall), then `uv run trim.py work/take1.mp3 work/take1.json`: it shortens the pauses, plays the voice 12% faster and writes `words.js`, from which `film.html` and `render.py` take every time, so no times are typed by hand. A new take needs its pauses in `trim.py`'s `CUTS`. `work/game/0001.jpg` to `0090.jpg` are 3 seconds of the game at 780x1400, 30 fps.

New effects: `tiptoe` ("quick tiptoe footsteps on a wooden floor, cartoon, sneaky", 2 s), `stab` ("single dramatic orchestral stab, comedic suspense, dun, short", 1.2 s), `creak` ("old armchair creak, slow turn, suspense, comedic", 1 s), `whistle` ("referee whistle, one short sharp blow", 0.6 s). Music prompt: "sneaky comedic living room tiptoe game, pizzicato strings, soft clarinet and ticking woodblock, original melody, with bursts of a bright bouncy cartoon chase groove with claps and synth bass, 126 BPM, no vocals" (38 s).
