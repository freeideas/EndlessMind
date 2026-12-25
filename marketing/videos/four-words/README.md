# Four words (short video)

A vertical YouTube Short of 32 seconds (1080x1920, 30 fps, -14 LUFS). It opens by telling the viewer to do something, "Say these four words out loud": clown, sausage, hen, vessel. The four words are a real address of a real game ([examples/clown/](../../../examples/clown/README.md), always on), which is the way this Short is better than the last, chosen beforehand: what it shows is there to be played, at an address short enough to type, EndlessMind.com/hen, since links under a Short cannot be tapped. It ends by asking for the words back. Hens, clown and sausage are drawn with the game's own code.

## Script, word for word

> Say these four words out loud. Clown. Sausage. Hen. Vessel. Congratulations. You just said... a whole video game. Whoever has the sausage is the clown. Everyone else... is a hen. One sentence, pasted into an AI coding agent, and four words came back. Say them to Grandma: she has the sausage. Now. No scrolling back. What were the four words? Describe a game to your AI coding agent tonight, and send your friends the link. EndlessMind dot com, slash hen.

The narrator is `bait-buster-narrator` (ElevenLabs, eleven_v3, stability 0.5), take 2 of two, with the tags `[mischievously]`, `[pause]`, `[deadpan]`, `[dramatic]`, `[flatly]`, `[warmly]`, `[laughs]` and `[cheerful]`. The take also said "Say them to your brother: he is in", which `trim.py` leaves out, along with parts of the pauses; it plays the rest 10% faster.

## Rebuild

As [../sprouts/README.md](../sprouts/README.md) (`trim.py`, then the transcript with `--model small`, then `render.py`). New effects: `cluck` ("startled hen cluck squawk, comedic, short", 0.9 s) and `honk` ("rubber clown horn honk, two quick honks, comedic", 0.8 s). Music prompt: "sneaky comedic sailor shanty groove, pizzicato strings, accordion, clarinet and claps, original melody, then bursts into a bright bouncy cartoon chase groove with synth bass, 126 BPM, no vocals" (38 s). If a transcript is stopped half way, delete its `.partial.jsonl` before trying again.
