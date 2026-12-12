# YouTube

## The account

- Channel: EndlessMind, handle @EndlessMindCom, https://www.youtube.com/@EndlessMindCom (channel id `UC9Ci3vPWzPWRHHWIIOBc_Qg`). YouTube refused "EndlessMind.com" as the channel name.
- It sits in the same Google account as BaitBuster's channel, so there is no password of its own in `~/creds`. It is driven from the EmeraldVM-EndlessMind desktop.
- Profile picture (2026-12-12): [youtube-avatar.png](youtube-avatar.png), the site's icon (amber play button on #15130f), full-bleed for YouTube's round crop.
- **Phone-verified on 2026-12-12** at https://www.youtube.com/verify with the owner's Irish mobile (ending 0131; done by MarkMan from this desktop). Links in descriptions can now be clicked, and custom thumbnails, pinned comments and videos over 15 minutes are open: add the tagged links (`yt-bob` and the explainer's) to the two descriptions.

## Videos

| Date       | Video                 | Link                         | Project                                      |
| ---------- | --------------------- | ---------------------------- | -------------------------------------------- |
| 2026-12-07 | Explainer, 4:44, wide | https://youtu.be/fQEZpryDQ1Y | [videos/explainer.md](videos/explainer.md)   |
| 2026-12-07 | Bob Short, 1:07, tall | https://youtu.be/qtMEb9UAXTQ | [videos/bob/script.md](videos/bob/script.md) |
| 2026-12-05 | Explainer, first cut  | https://youtu.be/Pr8rEnrSkzg | Unlisted since 2026-12-07                    |

The explainer (https://youtu.be/fQEZpryDQ1Y) is public, with English subtitles uploaded from `videos/explainer/out/video.srt`, and is the channel trailer (the channel has a trailer only for people who have not subscribed; there is no separate video for returning subscribers). It is marked "not made for kids" and "No" to the AI question, category People & Blogs, language English, other settings left as YouTube offers them. Its description holds the two sentences to paste into an AI coding agent, both pointing at https://EndlessMind.com/agents, the same as the Bob Short and the video itself. Its title and description are in [posted/2026-12-07-youtube-explainer.md](posted/2026-12-07-youtube-explainer.md). YouTube refused its custom cover picture (`out/video.cover.jpg`) because the channel is not phone-verified.

The explainer's first cut (https://youtu.be/Pr8rEnrSkzg) is unlisted, not deleted: anyone with its link can still watch it, but it no longer shows on the channel. It pointed agents at the GitHub repository; it has the same title, so in Studio's lists tell the two apart by their IDs.

The Bob Short ("Bob made the best multiplayer game in the world") is public and YouTube treats it as a Short. It is marked "not made for kids" and "Yes, AI was used". Its title and description are in [posted/2026-12-07-youtube-bob.md](posted/2026-12-07-youtube-bob.md).

Uploading: in YouTube Studio's upload dialog, "Select files" opens the desktop's file chooser; pick the file from `~/Downloads` and press Open. The Google account picks its own personal channel ("Ace") after a sign-in, so switch to EndlessMind at https://www.youtube.com/channel_switcher first. The browser on the desktop can be signed out of Google between sessions; on 2026-12-07 signing back in needed the owner to approve a prompt on his phone. Later the same day it was signed out again, and the stored password alone was enough (no phone prompt).

Driving Studio from a shell works well through the browser's debugging port (`ssh -L 9238:localhost:9238 EmeraldVM-EndlessMind`, see `AgentVM/specs/chromium.md`): the Chrome DevTools Protocol call `DOM.setFileInputFiles` hands a file on the VM to Studio's hidden file boxes (the video, and the subtitles box that appears after choosing "Upload file" in the subtitles dialog), so no file chooser is needed, and `Input.insertText` into the focused title or description box fills it the way typing would. The channel trailer is changed in Studio under Customization, Home tab, the trailer section's three-dot menu, "Change video", then Publish.

## Plan for this place

1. Phone verification (owner), then make the description's first line a tagged link (`?s=yt-explainer`) and pin a comment with the sentence to paste.
2. After phone verification, give the Bob Short's description a tagged link with its own code, `yt-bob`.
3. Read views and where viewers came from in YouTube Studio each session, into the campaign table in [README.md](README.md).

## What was learned here

Nothing measured yet.
