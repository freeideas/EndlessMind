# Bob gets a link: script (draft for the owner's approval)

A YouTube Short for Endless Mind starring Bob from BaitBuster, told in the style of "Meet BaitBuster Bob!" (https://youtu.be/FH_LekeoIkY, sources in `../../../../BaitBuster/channel/video/intro/` and `INTRO-PLAN.md` there). Vertical 1080x1920, about 58 seconds. Nothing has been produced yet: this page is for approval first.

## The style it copies

- **Only the narrator speaks.** The announcer voice (`bait-buster-narrator`, see `../../../../BaitBuster/channel/characters/Narrator/character.md`) talks about Bob in the third person, in short, warm, amused sentences. Bob and his friends never speak; we hear the friends laugh, nothing more. Bob reacts in the pause after each line (in the intro he waves after "This is Bob"), so every line gets a silent beat of Bob being Bob.
- **Photoreal, locked camera, one place per shot.** Each shot is one still camera, in one of two places (Bob's room at home, the pool hall), no camera moves. Shots are chained clips, so Bob is never a frozen frame.
- **Cheer against the sad beats.** A cheerful ukulele jingle runs at full speed under everything, ducked under the voice, even while Bob is let down. The joke is the bright tone over his small disappointments.
- **It ends on Bob's face.** As in the intro, the last beat with Bob is him looking straight into the lens, puzzled; here it turns into a small proud smile before the card.

## Shots

Four acts: home, pool hall, home, pool hall. Times are where the shot starts and how long it lasts. "N" is the narrator. Narration is captioned word by word in every shot (burned in, for muted phones); the "On screen" column is only words that belong to the picture itself. Bob never takes his laptop to the pool hall.

| # | Time | Seen | Heard | On screen |
|---|------|------|-------|-----------|
| 1 | 0:00, 6 s | Home. Bob's small sunny room, locked wide shot. Bob at his laptop, delighted, throws both arms up, then ducks his head, shy about it. | N: "This is Bob. Bob just made the best multiplayer game in the world." | none |
| 2 | 0:06, 4 s | Home, same shot. Bob pats the laptop like a good dog. | N: "He and his AI coder built it in one afternoon." | none |
| 3 | 0:10, 4 s | Pool hall, warm light over the table. Bob, no laptop, mimes something big and wonderful to three friends holding cues. | N: "Bob tells his friends." | none |
| 4 | 0:14, 5 s | Pool hall. The friends burst out laughing, one wipes an eye, then they turn back to the table and break. | Laughter, then the clack of the break. N: "His friends don't believe him." | none |
| 5 | 0:19, 3 s | Pool hall. Bob gives a small shrug and a smile, and chalks his cue. | N: "Bob takes it well." | none |
| 6 | 0:22, 5 s | Home. Close on the laptop: the real game in a browser, the address bar reading `localhost`. A real recording, not a drawn screen. | N: "But the game lives on Bob's computer, and his friends can't get in." | `localhost` (in the real address bar) |
| 7 | 0:27, 5 s | Home. Bob types with two fingers; cut in: his real AI coder's window as the sentence is typed. | N: "Then Bob finds Endless Mind, and gives his AI coder one more sentence." | the typed sentence (below) |
| 8 | 0:32, 5 s | Home. The real AI coder's window prints an `https://` link. Cut to Bob: his face lights up and he taps send on his phone. | N: "Five minutes later, Bob has a link. He sends it to his friends." | the real link |
| 9 | 0:37, 6 s | Quick cuts: each friend somewhere else (a couch, a bus, a kitchen), phone buzzing, then glued to it. Cut in for a second: the real game on a phone screen, several players in one maze. | Buzzes. N: "They tap it, and they're in. Nothing to install. No accounts." | none |
| 10 | 0:43, 6 s | Pool hall, empty. Balls racked, cues in the rack. Bob alone with his cue, looking around. | Quiet; the jingle alone for a beat. N: "Now the pool hall is empty. Bob's friends are all busy playing Bob's game." | none |
| 11 | 0:49, 4 s | Bob looks into the camera, puzzled, then a small proud smile. | N: "Because it is the best multiplayer game in the world." | none |
| 12 | 0:53, 5 s | End card: the jingle's last notes. | N: "Tell your AI coder. Send your friends the link. Endless Mind dot com. Free and open." | "Tell your AI coder." "Send your friends the link." "EndlessMind.com" "free and open" |

Total: 58 seconds. The voice's real lengths set the final cut (the video is cut to the voice, never the reverse); shots 2, 5 and 10 are where to trim or stretch.

## The sentence Bob types (shot 7)

> My friends don't believe my game is real. Put it online using Endless Mind. I want a link I can send them.

## The narration, in full

> This is Bob. Bob just made the best multiplayer game in the world. He and his AI coder built it in one afternoon. Bob tells his friends. His friends don't believe him. Bob takes it well. But the game lives on Bob's computer, and his friends can't get in. Then Bob finds Endless Mind, and gives his AI coder one more sentence. Five minutes later, Bob has a link. He sends it to his friends. They tap it, and they're in. Nothing to install. No accounts. Now the pool hall is empty. Bob's friends are all busy playing Bob's game. Because it is the best multiplayer game in the world. Tell your AI coder. Send your friends the link. Endless Mind dot com. Free and open.

## Keeping it true

- "Best game in the world" is the narrator's fond joke about Bob's opinion.
- One sentence to an AI coder gets a link in about five minutes; friends join from the link with nothing to install and can play as guests. Whether one sentence puts an existing game online is still being checked; the sentence in shot 7 may change.
- The link works while Bob's computer is on. His laptop stays at home and on while the friends play (shots 9 to 11); it is never shown closed or off, and never taken to the pool hall.
- Screens the viewer can read (shots 6, 7, 8, 9) are real recordings of the product, cut in as screens, not generated.

## How it would be made (after approval)

- Bob: Google Flow (Veo) clips on the Google AI Pro plan, with his approved face and body sheets as references, each shot compared with `ref/` and redone where he is not Bob. The friends are made-up people, the same three in every shot from one reference picture. Every clip asked for with no dialogue, and its own sound replaced in the edit.
- Narrator: ElevenLabs, voice `bait-buster-narrator`, `eleven_v3`, as the Narrator character file says. It is the only voice.
- Laughter, buzzes and the clack of the balls: sound effects that are ours to use (made in code with VidFact's `sfx.py` or `earshot.py`, or from a royalty-free library), no recorded person's voice.
- Screens: fresh recordings on the EndlessMind AgentVM desktop, or `../footage/`.
- Music: a cheerful ukulele jingle like the channel's, under the voice.
