# Bob gets a link: script (draft for the owner's approval)

A YouTube Short for Endless Mind starring Bob from BaitBuster, told in the style of "Meet BaitBuster Bob!" (https://youtu.be/FH_LekeoIkY, sources in `../../../../BaitBuster/channel/video/intro/` and `INTRO-PLAN.md` there). Vertical 1080x1920, about 58 seconds. Nothing has been produced yet: this page is for approval first.

## The style it copies

- **The narrator tells, Bob mimes.** The announcer voice (`bait-buster-narrator`, see `BaitBuster/channel/characters/Narrator/character.md`) talks about Bob in the third person, in short, warm, amused sentences. Bob never speaks. He reacts in the pause after each line (in the intro he waves after "This is Bob"), so every line gets a silent beat of Bob being Bob.
- **Photoreal, locked camera, one place per shot.** Each shot is one still camera on Bob at full or three-quarter length, natural window light, no camera moves. Shots are chained clips, so Bob is never a frozen frame.
- **Cheer against the sad beats.** A cheerful ukulele jingle runs at full speed under everything, ducked under the voice, even while Bob is let down. The joke is the bright tone over his small disappointments.
- **It ends on Bob's face.** As in the intro, the last beat with Bob is his smile fading as he looks straight into the lens, puzzled, before the card.

## Shots

Times are where the shot starts and how long it lasts. "N" is the narrator. Narration is captioned word by word in every shot (burned in, for muted phones); the "On screen" column is only words that belong to the picture itself.

| # | Time | Seen | Heard | On screen |
|---|------|------|-------|-----------|
| 1 | 0:00, 6 s | Bob's small sunny living room, locked wide shot. Bob on the couch, laptop on his knees, grinning at it. In the pause he turns the laptop a little toward us, proud, and ducks his head. | N: "This is Bob. Bob just made the best multiplayer game in the world." | none |
| 2 | 0:06, 4 s | Same shot. Bob pats the laptop like a good dog. | N: "He and his AI coder built it in one afternoon." | none |
| 3 | 0:10, 6 s | Same room, three friends on the other couch. Bob holds the laptop up to them, hopeful. They laugh and one waves him off, kindly. | N: "His friends don't believe him." Friend: "Sure, Bob. Send us the link." | none |
| 4 | 0:16, 3 s | Close on the laptop screen: the real game in a browser, the address bar reading `localhost`. A real recording, not a drawn screen. | N: "There is no link." | `localhost` (in the real address bar) |
| 5 | 0:19, 4 s | Back on Bob's face, three-quarter close. His smile slowly fades as he works it out. | N: "The game lives on Bob's computer, and his friends can't get in." | none |
| 6 | 0:23, 3 s | Same room, evening, friends gone. Bob alone on the couch, hugging a cushion, laptop glowing beside him. A long, still beat. | N: "Bob is sad." | none |
| 7 | 0:26, 6 s | Bob sits up and types, careful, two fingers. Cut in: his real AI coder's window as the sentence is typed. | N: "So Bob gives his AI coder one more sentence." | the typed sentence (below) |
| 8 | 0:32, 4 s | The real AI coder's window prints an `https://` link. Cut to Bob: his face lights up and he taps send on his phone. | N: "Five minutes later, Bob has a link." | the real link |
| 9 | 0:36, 2 s | Three phones buzz on a coffee table in a friend's living room; three hands grab them. | buzz, buzz, buzz | none |
| 10 | 0:38, 7 s | The three friends on that couch, each glued to a phone, leaning, shouting, laughing. Cut in for a second: the real game on a phone screen, several players in one maze. | N: "His friends tap it, and they're in. Nothing to install. No accounts." | none |
| 11 | 0:45, 4 s | The friend's front door opens: Bob in the doorway with a pizza box, smiling, lifting it a little. Nobody looks up. One friend, eyes on the phone: "Not now, Bob." | Friend: "Not now, Bob." | none |
| 12 | 0:49, 5 s | Bob, still holding the pizza, slowly looks into the lens, puzzled, his smile fading (the intro's ending). | N: "Now Bob's friends are too busy playing Bob's game to hang out with Bob." | none |
| 13 | 0:54, 4 s | End card: the jingle's last notes. | N: "Tell your AI coder. Send your friends the link. Endless Mind dot com. Free and open." | "Tell your AI coder." "Send your friends the link." "EndlessMind.com" "free and open" |

Total: 58 seconds. The voice's real lengths set the final cut (the video is cut to the voice, never the reverse); shots 2, 6 and 9 are where to trim or stretch.

## The sentence Bob types (shot 7)

> My friends don't believe my game is real. Put it online using Endless Mind. I want a link I can send them.

## The narration, in full

> This is Bob. Bob just made the best multiplayer game in the world. He and his AI coder built it in one afternoon. His friends don't believe him. There is no link. The game lives on Bob's computer, and his friends can't get in. Bob is sad. So Bob gives his AI coder one more sentence. Five minutes later, Bob has a link. His friends tap it, and they're in. Nothing to install. No accounts. Now Bob's friends are too busy playing Bob's game to hang out with Bob. Tell your AI coder. Send your friends the link. Endless Mind dot com. Free and open.

Friends' lines: "Sure, Bob. Send us the link." and "Not now, Bob."

## Keeping it true

- "Best game in the world" is the narrator's fond joke about Bob's opinion.
- One sentence to an AI coder gets a link in about five minutes; friends join from the link with nothing to install and can play as guests.
- The link works while Bob's computer is on. His laptop is never shown closed or off; in shots 9 to 12 the friends are at a friend's place and Bob's laptop is at home, running.
- Screens the viewer can read (shots 4, 7, 8, 10) are real recordings of the product, cut in as screens, not generated.

## How it would be made (after approval)

- Bob: Google Flow (Veo) clips on the Google AI Pro plan, with his approved face and body sheets as references, each shot compared with `ref/` and redone where he is not Bob. The friends are made-up people, the same three in every shot from one reference picture.
- Narrator: ElevenLabs, voice `bait-buster-narrator`, `eleven_v3`, as the Narrator character file says. Friends' two lines: designed voices that copy nobody.
- Screens: fresh recordings on the EndlessMind AgentVM desktop, or `marketing/videos/footage/`.
- Music: a cheerful ukulele jingle like the channel's, under the voice.
