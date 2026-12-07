# The locked door (short video)

A vertical video of about 46 seconds (1080x1920) in which the BaitBuster narrator tells how Bob's game is a party with a locked door, until a sticker from EndlessMind.com opens it. The words, shots and sounds are in [script.md](script.md); it is the only place to change the story.

## Files

| Path                         | What it is                                                                      |
| ---------------------------- | ------------------------------------------------------------------------------- |
| `script.md`                  | The script: every line, shot and sound                                          |
| `rehearsal/rough-cut.md`     | The same script in the form VidFact's `rough-cut.py` reads                      |
| `rehearsal/rough-cut.json`   | The rehearsal's settings: voice, sounds and their levels, the tune, shot lengths |
| `rehearsal/pictures.json`    | Prompts for the rehearsal's sketches                                            |
| `rehearsal/sounds.json`      | Descriptions of every sound effect (made with ElevenLabs)                       |
| `rehearsal/stills.py`        | Draws the end card and sets the sticker's words into the sketches               |
| `work/` (not in Git)         | Everything generated; the rehearsal is `work/rough/rough-cut.mp4`               |

## How it is made

1. **Sketches.** One per shot from `rehearsal/pictures.json` with VidFact's `tools/picture/gen-image-openrouter.py` (Nano Banana, `google/gemini-3.1-flash-image`, 9:16), Bob's face sheet attached (`BaitBuster/channel/characters/Bob/bob-young-faces.png`), into `work/pictures/`. The friends are the three from the Bob Short. The sticker is drawn blank.
2. **Exact words.** `uv run rehearsal/stills.py` (from this folder) sets "EndlessMind.com" into the sketches' stickers and draws `end.png`, the card in the home page's look (`site/style.css` colours, `site/fonts/fraunces-900.woff2`).
3. **Sounds.** Each effect in `rehearsal/sounds.json` with VidFact's `tools/sound/sfx-elevenlabs.py`, into `work/sounds/`. `room-home`, `game-busy` and `uke-lively.wav` are copied from `../bob/work/sounds/`.
4. **Rehearsal.** From this folder:
   `uv run ../../../../VidFact/tools/video/rough-cut.py rehearsal/rough-cut.md --voice elevenlabs --out work/rough --no-notes --gap 0.4`
   The narrator is ElevenLabs voice `bait-buster-narrator` (eleven_v3, stability 0.5, `[cheerful]`), as in the Bob Short; BaitBuster's ukulele tune runs under it, thins out under the lonely shot, all but stops under "But wait!" and comes back at its liveliest on "Bob just found".

## Checks

A frame from each shot (sticker and card words), the length, a Whisper transcript compared with the script (VidFact `tools/sound/transcribe.py`), and the sound level of each shot with and without the tune, so voice, tune and effects are each heard.

## Costs

| Item                                            | Cost         |
| ----------------------------------------------- | ------------ |
| 10 rehearsal sketches (Nano Banana, OpenRouter) | about $0.68  |
| Voice and sound effects (ElevenLabs)            | plan credits |

## What to know before changing a shot

- A section whose heading has the word "card" in it is read by `rough-cut.py` as a silent card, so the last section is called "the last words".
- `stills.py` holds the sticker's four corners for the chosen sketches (`s05-2.png`, `s06-2.png`); a new sketch needs new corners.
- "GREAT" is in `keep_caps`, so ElevenLabs hears the capitals and leans on the word.
