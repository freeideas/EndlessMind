Your Claude game works. Your friends get an error page. I built the missing half.

The saddest link you can send your friends is http://localhost:3000. On your computer it opens the game Claude just made you. On their phones it opens an error page, because localhost means "this device", and your game is not on their device.

The usual way out is a second job: rent a server, set up certificates, keep it all running, for a game four people will play on a Tuesday.

So I built Endless Mind, free and open source. The game and its server run on your own computer, and a relay gives them a public https link of four words. Friends tap it on their phones and they are in, with nothing to install and no account.

You paste this into Claude Code and change the game to whatever you want:

> Make me a small game that my family and I can play together, using Endless Mind (https://EndlessMind.com/agents). Dad is the monster. Everyone else runs. I want a link I can send them.

How I used Claude: I worked out the design with Claude first and wrote it down as two spec files (the design, and the protocol between the game, the relay and the player's phone). Claude Code wrote nearly all of the code from those, in plain JavaScript on Deno. It also wrote the Playwright tests that play the whole loop in real browsers: start a game, open the link, sign in with a second browser acting as the phone. The page at that address is written for Claude to read, not for people. I gave the sentence to a fresh coding agent on clean Windows, macOS and Linux machines and fixed whatever tripped it.

The one thing to know: the link works while your computer is on. To keep a game up day and night, the same program runs on a server.

It is at https://EndlessMind.com/?s=r-claudegamedev and the source is https://github.com/freeideas/EndlessMind

What is the first game you would drop in your group chat?
