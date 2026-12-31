# YouTube

## The account

- Channel: EndlessMind, handle @EndlessMindCom, https://www.youtube.com/@EndlessMindCom (channel id `UC9Ci3vPWzPWRHHWIIOBc_Qg`). YouTube refused "EndlessMind.com" as the channel name.
- It sits in the same Google account as BaitBuster's channel, so there is no password of its own in `~/creds`. It is driven from the EmeraldVM-EndlessMind desktop.
- Profile picture (2026-12-12): [youtube-avatar.png](youtube-avatar.png), the site's icon (amber play button on #15130f), full-bleed for YouTube's round crop.
- **Phone-verified on 2026-12-12** at https://www.youtube.com/verify with the owner's Irish mobile (ending 0131; done by MarkMan from this desktop). Links in descriptions can be clicked, and custom thumbnails, pinned comments and videos over 15 minutes are open. Since 2026-12-13 the explainer's description links https://EndlessMind.com/?s=yt-explainer and the Bob Short's https://EndlessMind.com/?s=yt-bob, and the explainer has its custom cover picture (`video.cover.jpg`, "I made a game. Now what?").

## Videos

| Date       | Video                 | Link                         | Project                                      |
| ---------- | --------------------- | ---------------------------- | -------------------------------------------- |
| 2026-12-28 | One keyboard to multiplayer, 2:04, wide | https://youtu.be/eLC0OtX1iV0 | [videos/mice/](videos/mice/README.md) |
| 2026-12-27 | Friends and localhost, 2:06, wide | https://youtu.be/0OCarqL9IdM | [videos/localhost/](videos/localhost/README.md) |
| 2026-12-26 | Don't move, 0:33, tall | https://youtu.be/2ziaCJHo-rw | [videos/freeze/](videos/freeze/README.md) |
| 2026-12-25 | Four words, 0:32, tall | https://youtu.be/_Q0-657EB7g | [videos/four-words/](videos/four-words/README.md) |
| 2026-12-24 | Grandma throws sprouts, 0:31, tall | https://youtu.be/ePcYGmYVnCY | [videos/sprouts/](videos/sprouts/README.md) |
| 2026-12-23 | Dad is the monster, 0:29, tall | https://youtu.be/4qbChye0uHk | [videos/dad-monster/](videos/dad-monster/README.md) |
| 2026-12-22 | The saddest link, 0:33, tall | https://youtu.be/mTOLDlYX_WQ | [videos/sad-link/](videos/sad-link/README.md) |
| 2026-12-21 | Second job, 0:30, tall | https://youtu.be/IxQ-QfyvRAM | [videos/second-job/](videos/second-job/README.md) |
| 2026-12-07 | Explainer, 4:44, wide | https://youtu.be/fQEZpryDQ1Y | [videos/explainer.md](videos/explainer.md)   |
| 2026-12-07 | Bob Short, 1:07, tall | https://youtu.be/qtMEb9UAXTQ | [videos/bob/script.md](videos/bob/script.md) |
| 2026-12-05 | Explainer, first cut  | https://youtu.be/Pr8rEnrSkzg | Unlisted since 2026-12-07                    |

The explainer (https://youtu.be/fQEZpryDQ1Y) is public, with English subtitles uploaded from `videos/explainer/out/video.srt`, and is the channel trailer (the channel has a trailer only for people who have not subscribed; there is no separate video for returning subscribers). It is marked "not made for kids" and "No" to the AI question, category People & Blogs, language English, other settings left as YouTube offers them. Its description holds the two sentences to paste into an AI coding agent, both pointing at https://EndlessMind.com/agents, the same as the Bob Short and the video itself. Its title and description are in [posted/2026-12-07-youtube-explainer.md](posted/2026-12-07-youtube-explainer.md). Its custom cover picture went up on 2026-12-13, after phone verification (the file is in `~/Downloads/explainer2/` on this account).

The explainer's first cut (https://youtu.be/Pr8rEnrSkzg) is unlisted, not deleted: anyone with its link can still watch it, but it no longer shows on the channel. It pointed agents at the GitHub repository; it has the same title, so in Studio's lists tell the two apart by their IDs.

The Bob Short ("Bob made the best multiplayer game in the world") is public and YouTube treats it as a Short. It is marked "not made for kids" and "Yes, AI was used". Its title and description are in [posted/2026-12-07-youtube-bob.md](posted/2026-12-07-youtube-bob.md).

Uploading: in YouTube Studio's upload dialog, "Select files" opens the desktop's file chooser; pick the file from `~/Downloads` and press Open. The Google account picks its own personal channel ("Ace") after a sign-in, so switch to EndlessMind at https://www.youtube.com/channel_switcher first. The browser on the desktop can be signed out of Google between sessions; on 2026-12-07 signing back in needed the owner to approve a prompt on his phone. Later the same day it was signed out again, and the stored password alone was enough (no phone prompt).

Driving Studio from a shell works well through the browser's debugging port (`ssh -L 9238:localhost:9238 EmeraldVM-EndlessMind`, see `AgentVM/specs/chromium.md`): the Chrome DevTools Protocol call `DOM.setFileInputFiles` hands a file on the VM to Studio's hidden file boxes (the video, and the subtitles box that appears after choosing "Upload file" in the subtitles dialog), so no file chooser is needed, and `Input.insertText` into the focused title or description box fills it the way typing would. The channel trailer is changed in Studio under Customization, Home tab, the trailer section's three-dot menu, "Change video", then Publish.

## Pinned questions

Every video gets one comment from the channel itself, pinned: a question its viewers want to answer, then one line naming the product with a tagged link (MarkMan `specs/agent.md`). Add one to each new video the day it goes up, and answer real comments under it the same day. The unlisted first cut gets none.

| Date | Video | Code | The comment |
|---|---|---|---|
| 2026-12-28 | One keyboard to multiplayer | none: it names the game's four words | in [posted/](posted/2026-12-28-youtube-multiplayer.md) |
| 2026-12-27 | Friends and localhost | none: it names the game's four words | in [posted/](posted/2026-12-27-youtube-localhost.md) |
| 2026-12-26 | Don't move | none: it names the game's four words | in [posted/](posted/2026-12-26-youtube-dont-move.md) |
| 2026-12-25 | Four words | none: it names EndlessMind.com/hen | in [posted/](posted/2026-12-25-youtube-four-words.md) |
| 2026-12-24 | Grandma throws sprouts | `ytc-sprouts` | in [posted/](posted/2026-12-24-youtube-sprouts.md) |
| 2026-12-23 | Dad is the monster | `ytc-dadmonster` | in [posted/](posted/2026-12-23-youtube-dad-monster.md) |
| 2026-12-22 | The saddest link | `ytc-saddestlink` | in [posted/](posted/2026-12-22-youtube-saddest-link.md) |
| 2026-12-21 | Second job | `ytc-secondjob` | in [posted/](posted/2026-12-21-youtube-second-job.md) |
| 2026-12-13 | Explainer | `ytc-explainer` | see below |
| 2026-12-13 | Bob Short | `ytc-bob` | see below |

Explainer: "Should a game network belong to anyone? Ours belongs to nobody, like email: no company can switch your game off, and no company is there to blame when a player misbehaves. Freedom or chaos? Pick a side below." then "Endless Mind, free and open: make a game tonight and send your friends the link. https://EndlessMind.com/?s=ytc-explainer"

Bob Short: "Bob's friends didn't believe his game was real. What's the game YOUR friends wouldn't believe you made? One line. The most unbelievable one wins." then "Endless Mind, free and open: make it tonight with your AI coding agent and send them the link. https://EndlessMind.com/?s=ytc-bob"

How (2026-12-13): the browser signed in to Google with the stored password and no phone tap; switch to EndlessMind at https://www.youtube.com/account (channel switcher). In a background tab YouTube never loads comments: bring the tab to the front, pause the video, scroll `ytd-comments` into view. Pin from the comment's "Action menu" button, "Pin", then confirm, with real mouse clicks (DesktopIA): clicks sent by script did not take on 2026-12-21.

## Plan for this place

1. Read views and where viewers came from in YouTube Studio each session, into the campaign table in [README.md](README.md).
2. Answer real comments under each pinned question the same day.

## Where people leave

Read weekly with `uv run ../MarkMan/tools/retention.py --port 9238 --channel @EndlessMindCom` (MarkMan `specs/method.md`, step 9), newest first; read it before writing the next Short.

- 2026-12-28:
  - "Don't move" (211 views; 60.5% stayed in the feed, the best so far): 0:26.7 to 0:28.3, 42% to 20%, as the scene ends; 0:08.1 to 0:09.8, 89% to 81%. No steep fall at 0:15 to 0:19, where the sentence is told inside the scene: that change works, keep it.
- 2026-12-27 ("Don't move" has no graph yet; "4 words" has its first):
  - "4 words" (1,229 views; 58.5% stayed in the feed): 0:15.4 to 0:17.0, 70% to 46%, the steepest fall of any of ours, at the same place as in the others.
- 2026-12-26 ("4 words" and "Don't move" had no graph yet):
  - "Count the phones" (1,220 views; 54.5% stayed when it came up in the feed): 0:14.9 to 0:16.5, 62% to 49%, at "into your AI coding agent", the same page of text as in the others; 0:09.4 to 0:11.0, 88% to 75%, at "So don't"; 0:26.5 to 0:28.1, 30% to 17%, in the closing sentence.
  - "4 words": 58.7% stayed in the feed, the best so far.
- 2026-12-25 ("Count the phones" and "4 words" had no graph yet, Studio runs about two days behind):
  - "Dad is the monster" (159 views, so a rough graph): 0:11.5 to 0:13.0, 73% to 52%, at "into your AI coding agent".
  - "The saddest link" (742 views): 0:16.8 to 0:18.5, 64% to 51%, at the same words. Also 0:28.2 to 0:29.9, 34% to 21%, on the closing card.
  - "Second job" (1,121 views): 0:03.9 to 0:05.5, 114% to 93%, when the joke gives way to the text "The usual way out is a second job".
- **Tried on 2026-12-26 in "Don't move":** the sentence is told inside the scene, with the joke running, instead of on a page of text. Compare its fall at 0:15 to 0:19 with the 12 to 21 points the others lose there.

## What was learned here

- 2026-12-31: yt-dlp gets no captions from the AgentVM; `uv run scripts/transcript.py <url>` in BaitBuster does, a three-hour stream included.
- 2026-12-30: Google had signed the browser out again, and this time the password was not enough: it sent a prompt to the owner's iPhone. So `signin.py` can set off a prompt nobody sees; ask with `ask.py send --kind phone` first.
- 2026-12-29: the two wide videos have 5 views after two days and 4 after one: YouTube's search does not show a channel this new, so no more of them for now. A comment under another maker's video did more: yesterday's to Sup Bro Programming (208 views) brought the first answer.
- 2026-12-28: `say-elevenlabs.py --alignment FILE` gives the time of every letter, so captions and scenes need no transcript of the voice (`videos/mice/prepare.py`). `yt_desktop.py comment` can stop with a timeout after the comment is already up: look signed out before trying again.

- 2026-12-27: `upload.py` and `pin.py` work for a wide video too (it prints a `/shorts/` link, but YouTube plays it as an ordinary video). Leave the desktop's browser on an empty tab while rendering: a tab with moving pictures took more than one processor core and slowed everything.

- 2026-12-25: Studio's Analytics, Engagement, "How viewers engaged" says how many people stayed when a Short came up in the feed: "Count the phones" 53.8%, "the saddest link" 49.5%, "Dad is the monster" 32.6% ("second job" did not load). In views: 1,077 in one day, 742, and 158. The Short that lost two of three opened on a general remark ("Every family game night ends the same way"); the best opened with an order. Open with an order or a sharp picture, never a remark.
- 2026-12-25: links in a Short's description and comments cannot be tapped (YouTube's help page, MarkMan `specs/lessons.md`, 2026-12-24). The one link that can is "Related video": all Shorts since 21 December now point to the explainer. Do it for each new one, and show a short address on screen (EndlessMind.com/hen).
- 2026-12-25: uploading takes four shared commands, no clicking (browser signed in and switched to EndlessMind): `YT_PORT=9238 YT_CHANNEL_ID=UC9Ci3vPWzPWRHHWIIOBc_Qg YT_AI=Yes uv run ../BleepingCensorShip/scripts/upload.py VIDEO THUMB.jpg TITLE.txt DESC.txt` (unlisted); `uv run ../BaitBuster/scripts/yt_desktop.py publish ID`; the same with `related ID "send your friends a link"`; `YT_PORT=9238 YT_HANDLE=@EndlessMindCom YT_NAME=EndlessMind uv run ../BleepingCensorShip/scripts/pin.py ID PIN.txt`. A comment elsewhere: `YT_HANDLE=@EndlessMindCom uv run ../BaitBuster/scripts/yt_desktop.py comment URL WORDS.txt`.
- 2026-12-25: signing in to Google again: `desktopia --transport vnc://EmeraldVM-EndlessMind type-secret google/freeideas/password --element <the text_field>`, then Return. Without the `--transport` DesktopIA says Linux is not supported.
- 2026-12-24: YouTube's app takes a closing bracket into a link: "(https://EndlessMind.com/agents)" in a description opened `/agents%29`, which was not found, for a real viewer of the explainer, twice. The site answers that address since today; still, in a description put no bracket or full stop right after a link.
- 2026-12-24: the Shorts feed stops after about two days: "second job" went 162, 1,123, 1,120 and "the saddest link" 738, 742. "Dad is the monster" had 153 after one day. The explainer, with 18 views in all, brought the first viewer who pressed Copy.
- 2026-12-24: driving the browser: the Google session was gone again and the stored password was enough. The channel is picked at `/channel_switcher?next=%2Faccount&feature=settings`; without those two words the page stayed empty.
- 2026-12-23: Shorts keep growing on the second day: "second job" went from 162 to 1,123 views in 24 hours, "the saddest link" reached 738 in its first day. 87% and 94% of views come from the Shorts feed, almost none from search, so the first 2 seconds matter and the title's search words do not. Studio showed only 63 unique viewers for "second job" while its views said 1.1K; that number lags by a day or more, so read it again. First real comment (@privateuse-l6x on "the saddest link": "is this ad from 1980. pretty cool i like the voice style"), answered the same day: keep this narrator.
- 2026-12-23: working from a shell: 40 old tabs restored with the browser slowed everything; freezing them (`Page.setWebLifecycleState` "frozen" through CDP) helped without closing any. Studio's analytics pages need about 20 seconds before their numbers show. After "Publish", Studio may say "We're still checking your content": press "Got it", wait about 3 minutes, publish then. Pinning works from Playwright with `page.mouse.click` on the comment's menu button.
- 2026-12-22: a hook in the first 2 seconds and under 35 seconds works far better here. The Short "second job" had 162 views and 2 likes after one day; the Bob Short had 20 views in 15 days and the 4:44 explainer 16. Nobody commented, and nobody came to the site by its links (the 5 visits with its codes came within 90 seconds of posting: link checkers). So Shorts get seen, but do not bring visits yet.
- 2026-12-22: upload, publish, comment and pin all work from Playwright through the debugging port (pinning on the `/shorts/<id>` page too). Open one Studio page at a time: four at once all timed out. In the upload dialog the file goes to `ytcp-uploads-dialog input[type=file]`; the video's link is not an `a.ytcp-video-info`. If a script stops half way, the draft is under Shorts: use its "Edit draft", do not upload again.
