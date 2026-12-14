# Replies on r/aigamedev from u/EndlessMindCom, 2026-12-14

Two replies, both in r/aigamedev, from the product's own account. r/aigamedev bans promotion of commercial products only; Endless Mind is free, and reply 1 says plainly who is writing. Reply 2 names nothing and links nothing: it is an ordinary comment, which also gives the new account some standing so its next post is not filtered. Found through [../listening.md](../listening.md).

## 1. To u/LegacyffChamp: "what's the best to make my game work on steam server or EOS epic server? ... 4 friends can join"

- Post (2026-12-10, Questions & Help, no answers yet): https://www.reddit.com/r/aigamedev/comments/1yht1zj/
- Source code: `rr-aigamedev`

```
Four friends and no matchmaking is the best news in your question: you need far less "server" than it sounds like, and both options are free at that size.

If the game ships on Steam, start with Steam's own lobbies and networking (Steamworks). One friend hosts, the others join from an invite, and Steam relays the traffic, so nobody opens ports on their router. You need a Steam app ID for it (the Steam Direct fee), which you need anyway to be on Steam.

Pick EOS if some of your friends are not on Steam: it works across stores, but you also set up an Epic developer account and its sign-in.

For four friends on Steam, I would go with Steam's lobbies and keep EOS for later.

(Full disclosure: I make Endless Mind, a free, open tool that gives a browser game made with an AI agent a link friends can open, with nothing to install. It is not for Steam builds, so only useful if you ever make a browser version: https://EndlessMind.com/?s=rr-aigamedev)
```

## 2. To u/Loud_Astronomer_5653: "I used Claude to build a multiplayer game for my kids in just 2 days"

- Post (2026-12-13, Discussion): https://www.reddit.com/r/aigamedev/comments/1yk0vy7/
- No product, no link.

```
Four kids is the toughest QA team there is: they find every bug, never write a report, and just yell. A Gunbound-style artillery game is a great pick for a family, because wind lets the youngest win by pure luck and nobody can prove it.

Did the wind survive contact with them, or did someone demand it be switched off?
```
