# Explainer video: the problems Endless Mind solves

The script of one video, 4 minutes 44 seconds long. It says every word that is spoken and, briefly, what each scene shows. The video is all drawings timed to the voice, with a few recurring characters: the maker, the player, friends, hosts and a thief. It uses no screen recordings; the recorded clips are kept as spare footage (see "Spare footage" at the end). It is made with [VidFact](../../VidFact/README.md)'s explainer tool, following VidFact's [advice](../../VidFact/specs/making-videos.md) and [checks](../../VidFact/specs/quality.md).

The video project is in [explainer/](explainer/): `script.md` (the narration, with the marks the pictures are timed to), `scenes.js` (the drawings) and `video.json` (voice and look). The "Show" lines below are the brief; `scenes.js` is what is drawn. To render it, run `uv run ../../../VidFact/tools/explainer/explainroo.py render explainer` in this folder; the video lands in `explainer/out/video.mp4`.

Posted (public, English subtitles, channel trailer) at <https://youtu.be/Pr8rEnrSkzg> on the YouTube channel EndlessMind, @EndlessMindCom, <https://www.youtube.com/@EndlessMindCom> (channel id `UC9Ci3vPWzPWRHHWIIOBc_Qg`), in the same Google account as BaitBuster's channel, driven from EmeraldVM-EndlessMind. YouTube refused "EndlessMind.com" as the channel name.

## The plan

- **Who it is for:** someone who can make a game with an AI coding agent, or can imagine doing it, and has never heard of Endless Mind.
- **The one idea:** you made a game with AI; Endless Mind is how everyone else gets to play it.
- **Order:** five problems, in the order a maker runs into them. Each part opens with the problem in the maker's own words, on screen, and only then shows the fix. Nothing is explained before the viewer knows why they would want it.
- **How each fix is told:** what the maker or player does first (it is short), then one or two sentences on why it works. The machinery is never the subject.
- **Pace:** about 2.7 words a second, with something new on screen every 2 to 4 seconds. Each scene's time is where it starts in the video and how long it lasts, pauses included.
- **The example game:** Lantern Tag, an original game of tag in a dark maze. Each player carries a lantern, and whoever is "it" carries a red one.
- **Sound off:** each problem is a line of text on screen, and each fix has a short line of its own.

| Problem, in the maker's words                               | Fix                                        | Scenes |
| ----------------------------------------------------------- | ------------------------------------------ | ------ |
| "I made a game. How does anyone else play it?"              | A link that works anywhere, with no server | 3-7    |
| "Players want to keep their progress and who they are."     | One identity for every game: scan and tap  | 8-11   |
| "I want my game to earn a real reputation."                 | Records of real play                       | 12-15  |
| "My game stops when my computer does."                      | Hosts pick up the games people wish for    | 16-20  |
| "A platform could switch my game off."                      | No center                                  | 21-22  |

## Script

### Opening

**1. The problem everyone hits (0:00, 12 s)**

- Show: Lantern Tag running in one window on the maker's computer. A friend's message pops up: "Looks great. How do I play it?" The internet appears between the friends and the computer, and the way in is blocked. Text: "I made a game. Now what?"
- Say: "You can make a multi-player game with AI in one evening. Then comes the hard part. The game is on your computer, and your friends cannot reach your computer across the internet."

**2. The name (0:12, 5 s)**

- Show: the single window is joined by friends' windows, all in the same maze. Title: "Endless Mind".
- Say: "Endless Mind solves that problem, and the four that come right after it."

### Problem 1: "How does anyone else play it?"

**3. The usual answer (0:17, 10 s)**

- Show: a to-do list grows down the screen: rent a server, buy a name, set up certificates, learn to deploy, keep it running. The maker's shoulders drop. Text: the problem line.
- Say: "The usual answer is to rent a server, buy a name, set up certificates, and learn to deploy. That is a second project, and it is not the fun one."

**4. Ask your agent instead (0:27, 12 s)**

- Show: a coding agent's window, with the request typed out: "Make a game called Lantern Tag for Endless Mind. Players carry lanterns in a dark maze, and whoever is 'it' has a red one. Follow github.com/freeideas/EndlessMind." Beside it, the names as plain text: Claude Code, Codex, OpenCode, "or another".
- Say: "Instead, ask your AI coding agent, Claude Code, Codex, OpenCode, or another, to build the game for Endless Mind. Just point it at the repository."

**5. You get a link (0:39, 5 s)**

- Show: the agent prints a link. A browser opens it and the player's lantern walks the maze. Text: "You get a link."
- Say: "The agent writes the game, starts it on your own computer, and hands you a link."

**6. The link works anywhere (0:45, 16 s)**

- Show: the link is pasted into the chat from scene 1. Friends in other cities open it. A go-between on the web carries their lines to the house. Four lanterns in one maze. Text: "No server. Nothing to install."
- Say: "That link works for anyone, anywhere. A relay, a go-between on the web that the program finds by itself, carries your friends to your computer. You rented nothing. They install nothing. Send the link, and you are all in the same maze."

**7. Playing together is already handled (1:00, 8 s)**

- Show: the game server in the middle of the four players, with messages going back and forth. A check mark lands on it. Text: "Already done for your agent".
- Say: "Keeping several players in step is normally the hard part of a game. Here, that part is already done for your agent."

### Problem 2: "Players want to keep their progress and who they are, in every game."

**8. The problem (1:09, 18 s)**

- Show: a player with a level, a trophy and a name they chose. They step into a second game and all of it is stripped away at the door: level 1, "Guest". Behind them, a sign-up form: email, password, "forgot your password?". Text: the problem line.
- Say: "Second problem. Players want to keep what they earn and what makes them unique: their progress, their name, their style. And they want it in every game, not locked inside one. Normally each game builds its own sign-up and passwords, and everything a player earned stays behind."

**9. Scan and tap (1:27, 17 s)**

- Show: in steps. The game's first page on the player's computer, with a "Sign in" button being pressed. A QR code on the computer. The phone scans it, names the site, and the player taps "Yes, this is me". The proof travels from the phone to the game (not to the computer), and the game opens the computer's screen under the name "Rosy Nebula". The phone is put down, and the player plays on the computer. Text: "Scan. Tap. In."
- Say: "Here, a player opens the game on their computer and presses Sign in. The game shows a QR code. They scan it with their phone, tap once, and the game starts on the computer. The first time, the phone sets them up in about a minute. You built nothing."

**10. Why nobody can take it away (1:44, 18 s)**

- Show: the phone, with twenty-four ordinary words shown once and a screenshot taken (a made-up phrase). The words stay inside the outline of the phone; arrows from a game and from a company try to reach them and stop at the edge. Text: "Yours. Not ours. Not the game's."
- Say: "It works because the player's identity is not kept by you, or by us. It lives on their phone, as a secret phrase of twenty-four words that never leaves it. The phrase is never sent anywhere, so no game holds a password that could be stolen, and nobody who can lock them out."

**11. One identity, every game (2:02, 20 s)**

- Show: on the phone, the player changes the name "Rosy Nebula" to "Rockstar 812". Rockstar 812 walks from Lantern Tag into three other, different games and is greeted by that name in each, trophies still in hand. Then a lost phone, a screenshot, and a new phone with the same name on it.
- Say: "The same identity works in every game on the network. The name is theirs to choose: Rosy Nebula can become Rockstar 812, everywhere at once. So a player arrives in your game with a name and a history, not as a stranger. And if the phone is lost, a screenshot of the phrase brings it all back."

### Problem 3: "I want my game to earn a real reputation, so people want to play it."

**12. The problem (2:22, 14 s)**

- Show: Lantern Tag, new, with no stars and no players beside it. Around it, other games with rows of identical five-star reviews from identical gray faces. A passer-by looks at the stars and shrugs. Text: the problem line.
- Say: "Third problem. You want your game to earn a real reputation, so that strangers trust it enough to try it. But stars and reviews are easy to fake, and AI makes faking them free. So nobody believes them."

**13. Records of real play (2:36, 17 s)**

- Show: a player wins a round of Lantern Tag, and the game offers a card: "Won a round of Lantern Tag." The phone shows the same words. The player approves, and two marks appear: the player's and the game's. Another game checks the card and lights up; a copy with one word changed goes dark. Text: "Proof of play."
- Say: "Here, a reputation is made of records. When a player does something worth remembering, your game offers them a record. Their phone shows the exact words, and if they agree, both sign it. Anyone can check it. Nobody can fake it, or change a word."

**14. Reviews that mean something (2:53, 13 s)**

- Show: the player's shelf of records from many games. On one, they type a few words: "Harder than it looks." The words attach to the record.
- Say: "A player can add words of their own: a review that sits on proof that they really played. They can show their records anywhere, and anyone can check them, and every one of them points back at your game."

**15. A reputation nobody can buy (3:06, 18 s)**

- Show: the star reviews and gray faces from scene 12 fade to zero. Light spreads from one trusted game, to the players who really played there, to Lantern Tag when they spend time in it. Lantern Tag rises on a list. Text: "No likes. No votes. Play."
- Say: "That is your game's reputation: real play, by real players, not likes or votes. A thousand invented players add nothing to it, because a player counts only when a game that is already trusted has their play on record. It cannot be bought, so people believe it."

### Problem 4: "My game stops when my computer does."

**16. The problem (3:24, 7 s)**

- Show: the maker closes the laptop. In four other windows the lanterns freeze, then go dark. Text: the problem line.
- Say: "Fourth problem. Your game stops when your computer does, and you still do not want to run a server."

**17. Hosts and their boards (3:30, 10 s)**

- Show: several small servers, each owned by a different person. On one, a board: a list of games with how many players have played each.
- Say: "Other people do. Anyone can run a host: the same program, on a small rented server. Every host has a board of the games the network runs."

**18. Wishes (3:41, 12 s)**

- Show: a player taps "wish" on Lantern Tag on a board. Wish counts rise on several boards, and one host loads the game, then another. Text: "Wanted games find a home."
- Say: "A player who likes your game can wish for it there. Hosts that allow it load the most wished-for games by themselves. So your game finds a home without you asking anyone, or paying anyone."

**19. Why a stranger would run your code (3:52, 10 s)**

- Show: Lantern Tag's game server inside a sealed glass box on a host. It reaches for the files and the network and cannot touch them. Messages to players pass through one small slot.
- Say: "Why would a stranger run your code? Because every game server is sealed. It has no files and no network. All it can do is talk to its players."

**20. The game plays on (4:02, 4 s)**

- Show: the closed laptop from scene 16. The four windows light up again, now connected to hosts.
- Say: "Turn your computer off. The game plays on."

### Problem 5: "A platform could switch my game off."

**21. The problem (4:06, 8 s)**

- Show: a big storefront with Lantern Tag on its shelf. A hand changes a sign on the door: new rules, a bigger cut, then "closed". Text: the problem line.
- Say: "Last problem. Put your game on someone's platform, and they can change the rules, take a cut, or switch it off."

**22. No center (4:14, 15 s)**

- Show: the storefront fades out. What is left is many small hosts, none bigger than the others. Cards pass along the lines between them. One host goes dark, and the rest stay lit and connected.
- Say: "Endless Mind has no center. Hosts find each other by passing along signed cards that say where they are and what they run. Reach one host, and you can find the rest. No host is special, ours included."

### Close

**23. Your turn (4:29, 15 s)**

- Show: the chat from scene 1. This time the maker answers the friend with a link. Text: "endlessmind.com", held for at least four seconds.
- Say: "So describe a game tonight, and send someone the link. The rest is already solved. Endless Mind is free, open, and yours to build on."

## Spare footage

The video uses none of these clips: every scene is drawn. They are real screens, kept for a later cut or for other videos, recorded on 2026-11-15 on a Linux desktop with the live network (relay.endlessmind.com). The clips are in `marketing/videos/footage/` on the owner's Mac, which Git ignores: they are not in the repository. All are 1920x1080, 30 frames a second, H.264. Every clip shows the same Lantern Tag, the one the agent built in `s04-build.mp4`; its folder is `marketing/videos/footage/LanternTag/`. An earlier take, with a different build, is in `marketing/videos/footage/take1/`, and earlier phone clips (before the narrow-screen fixes) in `marketing/videos/footage/take2-phone/`.

| Clip                    | Scene  | Length | What it shows                                              |
| ----------------------- | ------ | ------ | ---------------------------------------------------------- |
| `s04-build.mp4`         | 4, 5   | 19:26  | The request, the whole build, the link, the game opened    |
| `s01-one-lantern.mp4`   | 1      | 0:32   | One window, the player's lantern in the dark maze          |
| `s06-four-players.mp4`  | 6      | 0:55   | Four windows from the relay link; the red lantern moves on |
| `s09-phone-signin.mp4`  | 9      | 0:37   | Sign in, first-time setup on the phone, "Rosy Nebula"      |
| `s11-phone-rename.mp4`  | 11     | 0:23   | Renamed to "Rockstar 812" on the phone; the game shows it  |
| `s13-round-won.mp4`     | 13     | 0:20   | The end of a real round: "You won the round!"              |
| `s13-record-claim.mp4`  | 13, 14 | 0:24   | The record offered, words added on the phone, signed       |
| `s14-records-shelf.mp4` | 14     | 0:14   | The phone's records, with the player's words on this one   |
| `s17-board.mp4`         | 17     | 0:25   | The board at relay.endlessmind.com, scrolling              |
| `s18-wish.mp4`          | 18     | 0:37   | Signed in on the board, a wish for Lantern Tag, signed     |

**Cutting `s04-build.mp4`** (one request, nothing typed after it):

- 0:04 to 0:13: the request is typed and sent.
- 0:17 to 12:18: the build. It fetches Endless Mind from GitHub at 0:21 and writes the first game file at 2:40. Speed this up.
- 13:22: the agent starts the game with `--relay`; 13:46: it prints the link. From request to link took 13 minutes 33 seconds.
- 13:50 to 18:30: nothing changes on screen. Cut it.
- 18:32: the browser opens the link; 19:01 to 19:18: the player's lantern walks the maze.

**Before using a clip:**

- **Blur the secret phrase in `s09-phone-signin.mp4`.** It is a throwaway identity, but the setup screen shows its real 24 words and setup code, and anyone who reads them could act as it.
- **The players are steered by a script.** In scenes 1, 6 and 13 they are real browser windows on the real game, moved by a script, not by people. The win in scene 13 is a real round, played with three more scripted players kept off screen; it is shared with one of them ("Guest 2"), and the game's line reads "You have won 1 of 14 rounds" because the lost tries count. Crop that line if it distracts.
- **End `s18-wish.mp4` before its last page.** After the wish is signed, the phone's "Records kept" page says "go back to the game", although the player came from the board.
- **Fewer than four people bring "wisps".** The game adds lanterns of its own, so scene 1 cannot show a single lantern alone.
- **In `s04-build.mp4`**, Claude Code shows a tip at the top and "auto mode on" at the bottom, and a leftover window's name sits in the taskbar for the first seconds. Crop or cover them if they distract.
- **What no clip shows:** a board's wish count rising. Scene 18's wish was real, but the board's count stayed at 0, because a board counts only wishes from players whose play it already trusts, and a throwaway identity has none. Lantern Tag also shows "No play on record yet" for the same reason.
- **Names of AI agents** appear as plain text, without logos.
