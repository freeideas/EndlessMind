# Bob finds Endless Mind (short video)

A one-minute vertical video (1080x1920) in which the BaitBuster narrator tells how Bob makes a game nobody can play and puts it online with Endless Mind. The words, shots and sounds are in [script.md](script.md); it is the only place to change the story.

## Files

| Path                              | What it is                                                                      |
| --------------------------------- | ------------------------------------------------------------------------------- |
| `script.md`                       | The script: every line, shot and sound                                           |
| `rehearsal/rough-cut.md`          | The same script in the form VidFact's `rough-cut.py` reads                       |
| `rehearsal/rough-cut.json`        | The rehearsal's settings: voice, sounds and their levels, the tune, shot lengths |
| `rehearsal/pictures.json`         | Prompts for the rehearsal's sketches                                             |
| `rehearsal/sounds.json`           | Descriptions of every sound effect (made with ElevenLabs)                        |
| `film/keyframes.json`, `keys.py`  | Prompts and references for the filmed shots' start pictures, and their maker     |
| `film/clips.json`                 | Prompts for the Google Flow (Veo) clips and which seconds of each are used       |
| `film/build.py`                   | Builds each shot's picture from the clips, the screen recordings and the cards   |
| `film/rough-cut.json`             | The film's settings: the rehearsal's, at 1080x1920, filmed, -14 LUFS, no mark    |
| `work/` (not in Git)              | Everything generated, and the finished files in `work/film/`                     |

The screen recordings are in `../footage/bob/` (not in Git).

## How it is made

1. **Sound first (the rehearsal).** `rough-cut.py` turns `rehearsal/rough-cut.md` into a timed cut with sketches, the real narrator (ElevenLabs, voice `bait-buster-narrator`, eleven_v3, stability 0.5, `[cheerful]`), the sound effects and BaitBuster's ukulele tune. The owner approved that sound; the film keeps the same voice takes, sounds and levels.
2. **Start pictures.** `film/keys.py` makes one still per filmed shot with Nano Banana Pro (`google/gemini-3-pro-image` through OpenRouter, 2K, 9:16). Bob is drawn from his approved sheets, `BaitBuster/channel/characters/Bob/bob-young-faces.png` and `bob-young-sheet.png`; the three friends (made up, none like Bob) come from `friends-N.png`, the newest one, and are attached to every picture they are in, so they stay the same people.
3. **Clips.** Each start picture goes to Google Flow (Veo 3.1 Fast, 8 s, 9:16, upscaled, 20 credits) through VidFact's `tools/video/flow.py` on the VidFact VM, with the prompt in `film/clips.json` plus its `TAIL` (locked camera, photoreal, no speech, Bob never moves his lips, no music, no text). Shot 2 continues from the end of shot 1's clip. Upload pictures as JPEGs about 1080 wide: Flow does not finish processing a 6 MB PNG in time.
4. **Screens.** The only readable screens are real recordings made on the EndlessMind AgentVM desktop: Bob's game on `localhost:8000` (shot 6, only the address bar is shown), and Claude Code typing the sentence and answering with the real `relay.endlessmind.com` link (shots 7 and 8). `build.py` crops them, re-stacks the link's lines larger so a phone can read it, and lays the sentence in large type over the typing. The game itself is never shown.
5. **Shots.** `uv run film/build.py` (from this folder) writes `work/film/clips/<line>/clip.mp4` for every shot, each exactly its rehearsal length, and the end card.
6. **Cut.** Copy `work/rough/voice` to `work/film/cut/` so no line is voiced again, then:
   `uv run ../../../../VidFact/tools/video/rough-cut.py rehearsal/rough-cut.md --config film/rough-cut.json --voice elevenlabs --out work/film/cut --no-notes --gap 0.4 --stems`
   It lays the approved sound under the filmed shots, burns in the captions and makes the tune repeat seamlessly.

## Checks

Frame sheets of the whole length; Bob compared with his sheets in every shot; hands and faces; Bob's lips; captions at phone size; a Whisper transcript compared with the script (VidFact `tools/sound/transcribe.py`); loudness (`ffmpeg -af ebur128=peak=true`).

## Costs

| Item                                                         | Cost                         |
| ------------------------------------------------------------ | ---------------------------- |
| Rehearsal sketches (Nano Banana, OpenRouter)                 | about $0.82                  |
| 12 start pictures (Nano Banana Pro, OpenRouter)              | about $1.69                  |
| Voice and sound effects (ElevenLabs)                         | plan credits                 |
| 11 Flow clips, plus 2 more takes of shots 3-4 at 2 variants  | 300 Flow credits (AI Pro)    |

In all, about $2.51 in money; the rest comes with the owner's plans.

## What to know before changing a shot

- Shots 3 and 4 are one clip cut at the narrator's line. Veo has Bob laugh along with his friends in every take so far (three tries); it is laughter, not talk. Ask for something else for Bob to do rather than for him not to laugh.
- Flow may finish a clip after `flow.py` gives up waiting ("Timed out after 720s"); the credits are spent and the clip is in the Flow project under a title Flow chose. `flow.py assets '{"kind":"video"}'` lists it and `flow.py download` fetches it.
- Shot 10's clip has a ball roll in from the right just after 7 s; the cut stops at 6.9 s.
