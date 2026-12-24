# Reddit

## The account

- u/EndlessMindCom, made 2026-12-13 by the agent with the email reddit@endlessmind.com (mail to endlessmind.com forwards to freeideas@gmail.com since the same day). Password in `~/creds` at `passwords/reddit.com/EndlessMindCom/password`, username there too; since 2026-12-20 it is the same as the owner's ChatGPT password, at his request. Signed in in this account's own browser in the AgentVM.
- Birthday given at Reddit's "About you" step: 15 January 1980 (a product account; the step blocks posting until it is filled).
- The owner also has his own personal Reddit account (2021). The approved posts were first meant for it; see [README.md](README.md) and the open requests.

## Rules of the communities we aim at (read 2026-12-13, signed in, `/r/<name>/about/rules.json`)

- **r/aigamedev** (311K weekly visitors): about game making with generative AI; "No promotion of commercial services or products" (Endless Mind is free, so a tool post is allowed); a project post must talk about how it was made with AI, and "a fire and forget video/image with no text, chatGPT bullet list may be removed". Flair required: Tools or Resource fits.
- **r/vibecoding**: "All vibe coding startups must first submit their tool for mod approval via the Vibe Coding Community on X.com" (https://x.com/i/communities/1898129646782497027); project posts must explain how it was built; "fully generated AI slop isn't allowed". So our approved post would be removed unless the tool is approved on X first.
- **r/ClaudeAI**: showing your project is welcome if it was built with Claude or Claude Code, or for Claude, by you, with "a clear description of what was built, how Claude helped in detail, and what it does", and free to try. Our approved words say what it does but not how Claude helped build it.

- **r/ClaudeGameDev** (read 2026-12-23): promotion is allowed without spamming, any cost must be stated, and the post must say how Claude was used and with what other tools ("I used Claude" is not enough). Posts there are mostly showcases, about 28 a day. Draft: [drafts/2026-12-23-reddit-claudegamedev.md](drafts/2026-12-23-reddit-claudegamedev.md), not posted: the owner answered request 25 "Please do this without my help" (2026-12-24), and our account cannot post.

## Posts

| Date | Where | Code | Link | State |
|---|---|---|---|---|
| 2026-12-13 | r/aigamedev | `r-aigamedev` | [post](https://www.reddit.com/r/aigamedev/comments/1yjrz2f/) | removed by Reddit's filter at once; on 12-14 no removal mark for its author, but not in the community's list; moderators asked by message 12-14 |

## What was learned here

- 2026-12-24: u/EndlessMindCom cannot post at all: the submit page shows "Your account is restricted" and `/api/me.json` says `is_suspended: true`. "Register as App" is no way round the owner: it says the account "must be managed by a separate, human-run Reddit account". The other button, "Verify You're Human", needs a person's passkey. No other product's account or a fresh one is used instead: that would be dodging the restriction. The owner does not want to press the button here, so do not ask him to post on Reddit again; reading it for people with the problem goes on.
- 2026-12-22: the account now shows "Your account is restricted. Your account has been labeled as an app. To continue using Reddit, verify you're human or register as an app." Reading and searching pages still work; `fetch` of search.json from the page answers 403.
- 2026-12-21: why PennyPinchNetwork's r/Dublin post worked and ours did not: Reddit's filter hid ours, so nobody judged its words, but it also opened on the tool where theirs opened on the reader's problem and ended on a question anyone could answer. The comparison and the steps for a next post are in MarkMan's `specs/lessons.md` (2026-12-21) and `specs/places.md` ("Reddit: before a product's first post").
- 2026-12-20: the owner said no to the passkey check (request 23), so u/EndlessMindCom loses posting, commenting and voting about 21 December. His own r/ClaudeAI repost (request 22, sent 19 Dec) does not show in Reddit's search of r/ClaudeAI for "Endless Mind" or anywhere for "I built Endless Mind". Asked whether to stop Reddit (request 24).
- A brand-new account's first post, with a link, was removed by Reddit's own filter within seconds (`removed_by_category: "reddit"`), not by the community. Only that community's moderators can release it. Earn some karma with plain comments before the next post from this account.
- 2026-12-14: a message to a community's moderators goes through `https://www.reddit.com/message/compose/?to=/r/<name>` in the account's own browser (driven with Playwright `connect_over_cdp` after `agent-browser-start`): click the Title and Message boxes, insert the words, press Send; the form clears when it is sent, and it lands in their mod mail, not in the account's sent list. `/api/compose` from the page answered 401.
- 2026-12-15: opening the comment box on any post shows "Verify you're human: We detected automated activity on your account. Verify you're human or register your account as an app on the Reddit Developer Platform within 7 days to continue posting, commenting, and voting." The account was driven by Playwright through the account's own browser on 12-13 and 12-14. Until a person verifies, the comment box cannot be used; the owner was asked for 3 minutes at 17:00 (request 9). The approved reply to u/LegacyffChamp waits for it.
- 2026-12-17: the owner opened the screen link (request 15) and pressed Done after 41 seconds, but the box stayed. Behind 'Verify You're Human' Reddit asks for the account's password, then for a security key or passkey ('Use your security key with reddit.com'), which the VM's Chromium cannot give. The password box also stays stuck when typed through Playwright; typed with `xdotool` on the desktop it works. So the check can only be done on a device with a passkey: asked the owner to do it on his iPhone (request 19), signing in with Reddit's 'Email me a one-time link' (mail to reddit@endlessmind.com reaches his Gmail).
- 2026-12-19: the owner answered request 19/20 'done' from his iPhone, but the verify box still opened in the VM afterwards ('within 2 days') and `/settings/account` still showed 'Create a Passkey', so no passkey was saved. A 'done' on this check is only true once the box is gone in the account's own browser; check it there. Re-asked as request 21, starting from 'Create a Passkey' in settings.
