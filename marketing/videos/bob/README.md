# Bob finds Endless Mind (short video)

A vertical video of about a minute (1080x1920) in which the BaitBuster narrator tells how Bob makes a game nobody can play and puts it online with Endless Mind. The words, shots and sounds are in [script.md](script.md); it is the only place to change the story.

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
4. **Screens.** The only readable screens are real recordings made on the EndlessMind AgentVM desktop: Bob's game on `localhost:8000` (shot 5, only the address bar is shown), and Claude Code typing the sentence and answering with the real `relay.endlessmind.com` link (shots 7 and 8 of the script). `build.py` crops them, re-stacks the link's lines larger so a phone can read it, and lays the sentence in large type over the typing. The end card uses the site's colours (`site/style.css`). The game itself is never shown.
5. **Shots.** `uv run film/build.py` (from this folder) writes `work/film/clips/<line>/clip.mp4` for every shot, each exactly its rehearsal length, and the end card.
6. **Cut.** Copy `work/rough/voice` to `work/film/cut/` so no line is voiced again, then:
   `uv run ../../../../VidFact/tools/video/rough-cut.py rehearsal/rough-cut.md --config film/rough-cut.json --voice elevenlabs --out work/film/cut --no-notes --gap 0.4 --stems`
   It lays the approved sound under the filmed shots, burns in the captions and makes the tune repeat seamlessly.
7. **The excited line.** "But wait! Bob just found Endless Mind dot com!" is one ElevenLabs take (`[excited]`, the first of three in `work/film/voice-takes/`, t1 to t3; t1 says "Mind" most clearly), split at its pause into the two lines' files in `work/film/cut/voice/eleven/` (the line ids 6.1 and 7.1 share one filmed take). The other two lines keep their own takes.
8. **Finished files.** The cut's sound is raised to -14 LUFS with a peak limit, then a phone copy is made: `bob-candidate.mp4` and `bob-candidate-phone.mp4`. `bob-candidate-alt-voice.mp4` (and its phone copy) is the same cut with a brisker take of the last line ("Because Bob made...", `voice-takes/e2.wav`, `[interrupting] [excited]`), rendered into `work/film/cut-alt/` with that take in place of the approved one.

## Checks

Frame sheets of the whole length; Bob compared with his sheets in every shot; hands and faces; Bob's lips; captions at phone size; a Whisper transcript compared with the script (VidFact `tools/sound/transcribe.py`); loudness (`ffmpeg -af ebur128=peak=true`).

## Costs

| Item                                                         | Cost                         |
| ------------------------------------------------------------ | ---------------------------- |
| Rehearsal sketches (Nano Banana, OpenRouter)                 | about $0.82                  |
| 17 start pictures (Nano Banana Pro, OpenRouter)              | about $2.40                  |
| Voice and sound effects (ElevenLabs)                         | plan credits                 |
| Flow clips, every take and variant tried                     | 680 Flow credits (AI Pro)    |

In all, about $3.22 in money; the rest comes with the owner's plans.

## What to know before changing a shot

- Veo has Bob laugh along with his friends in every take where both are seen (five tries), however the prompt is put. So shots 3 and 4 are one take (`pool4` start picture) that pans off Bob before the friends laugh: Bob is out of frame from 3.1 s, the laughing starts at 3.85 s, and the cut between the two lines falls on that frame, so line 4's caption and the laugh arrive with it and the voice follows half a second later.
- Every pool cue must be held, in the rack or on the table; check each stretch used for a cue standing by itself.
- In the ending (script shot 11) Veo makes Bob talk whatever the prompt says, even in takes made from a first and a last picture, and never holds a pose. So the shot is built in `build.py`'s `ending()`: the first 1.05 s of a setup take (his mouth opens into a pleased grin, his finger shoots up), a real freeze of 0.5 s on its last frame where the narrator steps in (`leads` 12.1), a dissolve into the reaction take from the same pose, and the reaction with its 'oh' (0.5 to 1.25 s) cut out under a short dissolve. The caption leaves when the line ends (`captions_while_spoken`, a `rough-cut.py` setting). Check any new take frame by frame: no speech-like lips after the narrator starts.
- The turning point (script shot 6): the tune drops under the `localhost` line (`levels` 5: -24) and almost away (6: -45) for the glum beat and "But wait!"; on "Bob just found" it comes back from its liveliest part (`work/sounds/uke-lively.wav`, the BaitBuster jingle from 15.02 s, a beat) with a sparkle (`sparkle.mp3`), at -13 so the voice stays 5 LU above it, and stays on that part to the end.
- The friends' cuts (script shot 9) are in the order bus, kitchen, couch, one buzz on each cut (`build.py` and the `buzz` sounds' `at`).
- Turn on Flow's "Return silent videos" (its settings): with sound on, Flow failed every take of shots 3, 10 and the over-the-shoulder shot on its audio step ("Audio generation failed"), and we replace the sound anyway.
- Flow may finish a clip after `flow.py` gives up waiting ("Timed out after 720s"); the credits are spent and the clip is in the Flow project. When a failed tile has the same title as a good one, `flow.py download` takes the failed one; the good one can be fetched from its tile in the page instead (720p).
- The empty hall (script shot 10) uses the first 5.5 s of its take, slowed to 7 s; after that Bob steps to the table.
- The typing and link in script shots 7 and 8 are the third real recording (`../footage/bob/coder.mp4`, made with Endless Mind 0.1.4, whose relay links are four words: https://vague-modify-trim-across.relay.endlessmind.com/, which loaded while it was recorded). The AI coder called the game "Lantern Tag", the name in its `card.json`. `coder-take2.mp4` and `coder-take1.mp4` are the earlier recordings, with the old 52-character links. To record again: stop the running host, start a fresh `~/film/start-bob.sh` terminal on the AgentVM desktop, size it to about 1040x1040 at the top left (`wmctrl`), then run `~/film/bob-type.sh`; `build.py`'s `TYPED`, `LINK` and the `restack` boxes follow the recording.
