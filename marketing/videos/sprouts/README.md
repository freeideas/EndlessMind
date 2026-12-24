# Grandma throws sprouts (short video)

A vertical YouTube Short of 31 seconds (1080x1920, 30 fps, -14 LUFS) for Christmas Eve: Christmas dinner, count the phones; six people, seven phones, Grandma has two. You will never get them to put the phones down, so put everybody in the same game: Grandma throws sprouts, everyone else ducks. Everything on screen is drawn in code; captions are burned in. The one way it is better than the last Short, chosen beforehand: it opens by telling the viewer to do something ("Count the phones"), after GodModeReader's Shorts that did so had 1,186 views in a day (MarkMan `specs/lessons.md`, 2026-12-23). The puzzle is fair: the seventh phone stands behind the bowl of sprouts from the first frame.

## Script, word for word

> Christmas dinner. Count the phones. Six people. Seven phones. Grandma has two. You will never get them to put the phones down. So don't. Put everybody in the same game! Paste one sentence into your AI coding agent. "Grandma throws sprouts. Everyone else... DUCKS." Back comes a link of four words. They tap it. And now, nobody is quiet. Describe a game to your AI coding agent tonight, and send your friends the link. EndlessMind dot com.

The narrator is `bait-buster-narrator` (ElevenLabs, eleven_v3, stability 0.5), take 2 of two, with the tags `[dramatic]`, `[pause]`, `[flatly]`, `[deadpan]`, `[sighs]`, `[mischievously]`, `[excited]`, `[warmly]`, `[laughs]` and `[cheerful]` before the matching sentences. `trim.py` shortens its pauses and plays it 6% faster.

## Rebuild

As [../second-job/README.md](../second-job/README.md), then `uv run trim.py work/take2.mp3 work/voice.mp3` before the transcript. Effects are those of [../dad-monster/README.md](../dad-monster/README.md) plus `splat` ("wet cartoon splat, small vegetable hitting a face, playful", 0.6 s), `whoosh` ("quick cartoon throw whoosh, small object flying past", 0.6 s) and `reveal` ("sparkling camera zoom ta-da reveal sting, comedic, short", 1 s). Music prompt: "sneaky comedic Christmas family dinner, sleigh bells, pizzicato strings and clarinet, original melody, then bursts into a bright bouncy cartoon snowball-fight groove with claps, bells and synth bass, 124 BPM, no vocals" (36 s). `work/` is not in Git. A new take needs new word times in `film.html` and new pauses in `trim.py`.

If a render is stopped half way, its worker processes go on writing frames: stop them too before starting another.
