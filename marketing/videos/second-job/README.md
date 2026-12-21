# The second job (short video)

A vertical YouTube Short of 29.6 seconds (1080x1920, 30 fps, -14 LUFS) made from the home page's "The usual way out is a second job." The problem first (your game works, your friends get an error page), then the crossed-out list of chores, then the answer (one sentence, a link of four words, friends tap it), then the end card EndlessMind.com. Everything on screen is drawn in code in the home page's colours and Fraunces type; captions are burned in.

## Script, word for word

> Your game works. Your friends get an error page. The usual way out? A second job. Rent a server. Buy a web address. Set up certificates. Build "forgot my password". Keep it all running. Or... paste one sentence into your AI coding agent. About five minutes later, your game has a link of four words. Your friends tap it. Nothing to install. No account. Endless Mind. Free and open. EndlessMind dot com.

The narrator is ElevenLabs voice `bait-buster-narrator` (id `bpYSFt8Fe4CIfUH6k3ba`, eleven_v3, stability 0.5) on the owner's plan, one take with the audio tags `[dramatic]`, `[sighs]`, `[rushed]`, `[pause]`, `[excited]` and `[cheerful]` placed before the matching sentences.

## Files

| Path          | What it is                                                                              |
| ------------- | --------------------------------------------------------------------------------------- |
| `film.html`   | The whole picture: `draw(t)` draws the frame at second t; captions with word times      |
| `render.py`   | Draws every frame in Chromium, mixes voice, music and effects, brings it to -14 LUFS    |
| `work/`       | Not in Git: voice, music, effects, frames, stills and `second-job.mp4`                  |

## Rebuild

From this folder, with VidFact checked out beside this repo:

1. Voice: `uv run ../../../../VidFact/tools/sound/say-elevenlabs.py --voice-id bpYSFt8Fe4CIfUH6k3ba --model eleven_v3 --stability 0.5 --text "<the script with its tags>" --out work/voice.mp3`, then `uv run ../../../../VidFact/tools/sound/transcribe.py work/voice.mp3 work/take1.json`. A new take needs the word times in `film.html`'s `CAPS` and the scene times updated from its transcript.
2. Music: `uv run ../../../../VidFact/tools/sound/make-music.py "upbeat playful indie electronic, bouncy synth bass, claps, bright plucks, game night energy, 118 BPM, no vocals" work/music.mp3 --seconds 34`. `render.py` muffles it under the problem, hushes it before "Or" and opens it up for the answer.
3. Effects with `../../../../VidFact/tools/sound/sfx-elevenlabs.py` into `work/sfx/`: `error` ("short low computer error buzz, harsh denied sound", 0.8 s), `slap` ("single paper sheet slapped down on a wooden desk", 0.5 s), `strike` ("fast marker pen strike-through scribble on paper, one quick swipe", 0.6 s), `pop` ("soft bright pop, bubble pop, clean", 0.5 s), `ding` ("friendly phone notification chime, short, two notes", 0.8 s), `typing` ("fast typing on a laptop keyboard, light keys", 1.5 s), `end` ("warm triumphant short game success jingle, bright", 1.5 s).
4. `uv run render.py --stills 0,5,12.9` to look at moments; `uv run render.py` for `work/second-job.mp4` (about 3 minutes on 6 cores; `--sound-only` remixes the sound onto the last picture).

## Checks done

Frame sheet of the whole length, every on-screen word against the home page, captions at phone size, a Whisper transcript of the finished file against the script (it matches), loudness -14.0 LUFS with peaks at -1.5 dBFS.

The link coffee-path-plate-goose.relay.endlessmind.com is an example of the form; the sentence on the ticket is the home page's, word for word.
