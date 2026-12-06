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
| `film/rough-cut.json`             | The film's settings: the rehearsal's at 1080x1920, filmed, -14 LUFS, no mark     |
| `work/` (not in Git)              | Everything generated, and the finished files in `work/film/`                     |

The screen recordings are in `../footage/bob/` (not in Git).

## How it is made

1. **Sound first (the rehearsal).** `rough-cut.py` turns `rehearsal/rough-cut.md` into a timed cut with sketches, the real narrator (ElevenLabs, voice `bait-buster-narrator`, eleven_v3, stability 0.5, `[cheerful]`), the sound effects and BaitBuster's ukulele tune. The owner approved that sound; the film keeps the same voice takes, sounds and levels.
2. **Start pictures.** `film/keys.py` makes one still per filmed shot with Nano Banana Pro (`google/gemini-3-pro-image` through OpenRouter, 2K, 9:16). Bob is drawn from his approved sheets, `BaitBuster/channel/characters/Bob/bob-young-faces.png` and `bob-young-sheet.png`; the three friends (made up, none like Bob) come from `friends-N.png`, the newest one, and are attached to every picture they are in, so they stay the same people.
3. **Clips.** Each start picture goes to Google Flow (Veo 3.1 Fast, 8 s, 9:16, upscaled, 20 credits) through VidFact's `tools/video/flow.py` on the VidFact VM, with the prompt in `film/clips.json` plus its `TAIL` (locked camera, photoreal, no speech, Bob never moves his lips, no music, no text). Shot 2 continues from the end of shot 1's clip. Upload pictures as JPEGs about 1080 wide: Flow does not finish processing a 6 MB PNG in time.
4. **Screens.** The only readable screens are real recordings made on the EndlessMind AgentVM desktop: Bob's game on `localhost:8000` (shot 6, only the address bar is shown), and Claude Code typing the sentence and answering with the real `relay.endlessmind.com` link (shots 7 and 8). `build.py` crops them, re-stacks the link's lines larger so a phone can read it, and lays the sentence in large type over the typing. The end card uses the site's colours (`site/style.css`). The game itself is never shown.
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
| 15 start pictures (Nano Banana Pro, OpenRouter)              | about $2.11                  |
| Voice and sound effects (ElevenLabs)                         | plan credits                 |
| Flow clips, every take and variant tried                     | 560 Flow credits (AI Pro)    |

In all, about $2.93 in money; the rest comes with the owner's plans.

## What to know before changing a shot

- Veo has Bob laugh along with his friends in every take where both are seen (five tries), however the prompt is put. So shots 3 and 4 are one take (`pool4` start picture) that pans off Bob before the friends laugh: Bob is out of frame from 3.1 s, the laughing starts at 3.85 s, and the cut between the two lines falls on that frame, so line 4's caption and the laugh arrive with it and the voice follows half a second later.
- Every pool cue must be held, in the rack or on the table; check each stretch used for a cue standing by itself.
- In shot 10 Veo makes Bob talk whatever the prompt says, even in a take made from a first and a last picture. So the shot is two takes joined on the narrator's first syllable (`leads` 10.1): 0.35 s of Bob's mouth starting to open (`c11`), then `c11b` from 1.85 s, the frame where his mouth has closed and his eyes go up. Check any new take frame by frame: no speech-like lips after the narrator starts.
- Turn on Flow's "Return silent videos" (its settings): with sound on, Flow failed every take of shots 3, 10 and the over-the-shoulder shot on its audio step ("Audio generation failed"), and we replace the sound anyway.
- Flow may finish a clip after `flow.py` gives up waiting ("Timed out after 720s"); the credits are spent and the clip is in the Flow project. When a failed tile has the same title as a good one, `flow.py download` takes the failed one; the good one can be fetched from its tile in the page instead (720p).
- Shot 9 uses the first 5.5 s of its take, slowed to 7 s; after that Bob steps to the table.
- The typing and link in shots 6 and 7 are a second real recording (`../footage/bob/coder.mp4`, the first is `coder-take1.mp4`). On that run Claude Code put the host's log inside the game folder, as the README then said, which restarted the game server; it fixed that and pushed a warning to the README itself.
