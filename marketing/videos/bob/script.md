# Bob gets a link: script (draft for the owner's approval)

A YouTube Short for Endless Mind starring Bob from BaitBuster, told in the style of "Meet BaitBuster Bob!" (https://youtu.be/FH_LekeoIkY, sources in `../../../../BaitBuster/channel/video/intro/` and `INTRO-PLAN.md` there). Vertical 1080x1920, about 59 seconds. Nothing has been produced yet: this page is for approval first.

## The style it copies

- **Only the narrator speaks.** The announcer voice (`bait-buster-narrator`, see `../../../../BaitBuster/channel/characters/Narrator/character.md`) talks about Bob in the third person, in short, warm, amused sentences. Bob and his friends never speak; we hear the friends laugh, nothing more. Bob reacts in the pause after each line (in the intro he waves after "This is Bob"), so every line gets a silent beat of Bob being Bob.
- **Photoreal, locked camera, one place per shot.** Each shot is one still camera, mostly in one pool hall, warm light over the table, no camera moves. Shots are chained clips, so Bob is never a frozen frame.
- **Cheer against the sad beats.** A cheerful ukulele jingle runs at full speed under everything, ducked under the voice, even while Bob is let down. The joke is the bright tone over his small disappointments.
- **It ends on Bob's face.** As in the intro, the last beat with Bob is his smile fading as he looks straight into the lens, puzzled, before the card.

## Shots

Times are where the shot starts and how long it lasts. "N" is the narrator. Narration is captioned word by word in every shot (burned in, for muted phones); the "On screen" column is only words that belong to the picture itself.

| # | Time | Seen | Heard | On screen |
|---|------|------|-------|-----------|
| 1 | 0:00, 6 s | A pool hall, locked wide shot. Bob and three friends around a table. Bob holds his laptop open toward them, proud, ducking his head. | N: "This is Bob. Bob just made the best multiplayer game in the world." | none |
| 2 | 0:06, 4 s | Same shot. Bob pats the laptop like a good dog. | N: "He and his AI coder built it in one afternoon." | none |
| 3 | 0:10, 7 s | The friends burst out laughing; one leans on his cue, another wipes an eye. Bob smiles along, unsure. | Laughter. N: "His friends don't believe him. Send us the link, they say." | none |
| 4 | 0:17, 3 s | Close on Bob's laptop: the real game in a browser, the address bar reading `localhost`. A real recording, not a drawn screen. | N: "There is no link." | `localhost` (in the real address bar) |
| 5 | 0:20, 4 s | Bob, three-quarter close. His smile fades as he works it out; the friends still laughing behind him. | Laughter, fading. N: "The game lives on Bob's computer, and his friends can't get in." | none |
| 6 | 0:24, 3 s | Bob alone at a corner table of the pool hall, laptop glowing, the friends playing pool in the background. A long, still beat. | N: "Bob is sad." | none |
| 7 | 0:27, 6 s | Bob sits up and types with two fingers, careful. Cut in: his real AI coder's window as the sentence is typed. | N: "So Bob gives his AI coder one more sentence." | the typed sentence (below) |
| 8 | 0:33, 4 s | The real AI coder's window prints an `https://` link. Cut to Bob: his face lights up and he taps send on his phone. | N: "Five minutes later, Bob has a link." | the real link |
| 9 | 0:37, 2 s | Three phones buzz on the rail of the pool table; three hands grab them. | Buzz, buzz, buzz. | none |
| 10 | 0:39, 7 s | Quick cuts: each friend somewhere else (a couch, a bus, a kitchen), glued to a phone. Cut in for a second: the real game on a phone screen, several players in one maze. | N: "His friends tap it, and they're in. Nothing to install. No accounts." | none |
| 11 | 0:46, 6 s | The pool hall again, empty. Balls racked, three cues leaning untouched. Bob alone with his cue, his laptop open and running on a side table. | N: "Now Bob's friends are too busy playing Bob's game to hang out with Bob." | none |
| 12 | 0:52, 3 s | Bob looks into the camera, puzzled, his smile fading, then takes a shot by himself. | Music only; the click of the balls. | none |
| 13 | 0:55, 4 s | End card: the jingle's last notes. | N: "Tell your AI coder. Send your friends the link. Endless Mind dot com. Free and open." | "Tell your AI coder." "Send your friends the link." "EndlessMind.com" "free and open" |

Total: 59 seconds. The voice's real lengths set the final cut (the video is cut to the voice, never the reverse); shots 2, 6 and 9 are where to trim or stretch.

## The sentence Bob types (shot 7)

> My friends don't believe my game is real. Put it online using Endless Mind. I want a link I can send them.

## The narration, in full

> This is Bob. Bob just made the best multiplayer game in the world. He and his AI coder built it in one afternoon. His friends don't believe him. Send us the link, they say. There is no link. The game lives on Bob's computer, and his friends can't get in. Bob is sad. So Bob gives his AI coder one more sentence. Five minutes later, Bob has a link. His friends tap it, and they're in. Nothing to install. No accounts. Now Bob's friends are too busy playing Bob's game to hang out with Bob. Tell your AI coder. Send your friends the link. Endless Mind dot com. Free and open.

## Keeping it true

- "Best game in the world" is the narrator's fond joke about Bob's opinion.
- One sentence to an AI coder gets a link in about five minutes; friends join from the link with nothing to install and can play as guests. Whether one sentence puts an existing game online is still being checked; the sentence in shot 7 may change.
- The link works while Bob's computer is on. His laptop is never shown closed or off: it is open and running in every pool-hall shot after the link, on the side table in shot 11, while the friends play from their own places.
- Screens the viewer can read (shots 4, 7, 8, 10) are real recordings of the product, cut in as screens, not generated.

## How it would be made (after approval)

- Bob: Google Flow (Veo) clips on the Google AI Pro plan, with his approved face and body sheets as references, each shot compared with `ref/` and redone where he is not Bob. The friends are made-up people, the same three in every shot from one reference picture. Every clip asked for with no dialogue, and its own sound replaced in the edit.
- Narrator: ElevenLabs, voice `bait-buster-narrator`, `eleven_v3`, as the Narrator character file says. It is the only voice.
- Laughter, buzzes and the click of the balls: sound effects that are ours to use (made in code with VidFact's `sfx.py` or `earshot.py`, or from a royalty-free library), no recorded person's voice.
- Screens: fresh recordings on the EndlessMind AgentVM desktop, or `../footage/`.
- Music: a cheerful ukulele jingle like the channel's, under the voice.
