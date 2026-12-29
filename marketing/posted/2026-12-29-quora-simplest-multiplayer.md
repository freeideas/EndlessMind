# Quora: the simplest way to build a real-time online multiplayer game in HTML5

Posted 2026-12-29 by the agent from the product's new account Endless Mind (quora@EndlessMind.com, password in `~/creds` at `passwords/quora.com/EndlessMind`): https://www.quora.com/Whats-the-simplest-way-to-build-a-real-time-online-multiplayer-game-in-HTML5/answer/Endless-Mind-2 . Seen signed in; Quora shows this computer nothing signed out. No link, since the account is new. Quora's Platform Policies, read today, name as spam "Excessively promoting the same product or service" and nothing against a maker who says so; its terms give no right to post by automated technology, a risk the owner accepted on 2026-12-27.

Two mice, one cheese, one keyboard. That was our test game, and it was lovely until we opened it on two phones. Then there were two cheeses. Each phone was running a private little game of its own, and each was certain it was winning.

That is the whole problem of online multiplayer, and once you see it, the simplest way is clear: you need a referee.

1. Put the rules in one small program, the game server. It alone knows where everybody is and who has the cheese.

2. Each player's page sends only what the player does: "I'm running left". Never "I have the cheese", because sooner or later somebody opens the browser's console and always has the cheese.

3. The server decides what happened and sends everybody the same picture, ten or twenty times a second. That is plenty for a small game.

4. The pages only draw what they are told.

For the talking, use a WebSocket. It is built into every browser, and Node.js with ws or Socket.IO is enough at the other end.

Get two coloured squares chasing each other before you draw anything nice. And test the ugly moment early: close one player's page in the middle of a round. In our game, that wiped both scores.

What has changed since the older answers here is who does the typing. We gave the one-keyboard game to an AI coding agent (Claude Code) and asked for everybody to play on their own phone. It wrote the referee, found that score bug in its own test and fixed it, all in just under three minutes.

Then comes the step where most people stop. The game runs at "localhost", and on your friend's phone that means your friend's phone. You need a small rented server, or a tunnel to your own computer such as ngrok. I make a free, open source tool for exactly this step, called Endless Mind, so I am biased; the others do the job too.

So: one referee, players who only say what they do, squares first. And only one cheese.
