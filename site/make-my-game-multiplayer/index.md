# How do I make my Claude game multiplayer?

Open your AI coding agent in the folder with the game and paste one sentence: it moves the rules into a game server, gives every player a place, and hands you a link your friends open on their own phones.

> Make this game multiplayer, so every friend plays on their own phone or computer. Use Endless Mind and give me a link I can send them: https://EndlessMind.com/agents

## Why two phones do not make two players

Most games an AI makes live whole inside one page. Open that page on two phones and you get two games that know nothing of each other. Two cheeses, and nobody to steal from.

A multiplayer game needs a referee: one small program, called a game server, that every phone talks to. Each phone says only what its player does ("I'm running left"). The referee decides what happened and tells everyone, so all the screens agree and nobody can simply announce that they won.

## Where the referee runs

It has to run somewhere every phone can reach. You can rent a server and put it there. With Endless Mind it runs on your own computer, and a relay on the web passes your friends through to it: nothing to rent, no account, no router settings. The link works while your computer is on and the program keeps running; to keep the game up for good, run the same program on a server.

## What happened when we tried it

We asked Claude Code for a game for two players on one keyboard: two mice, one cheese. That took 56 seconds. Then we pasted the sentence above. It wrote the game server, added touch controls and room for eight mice, tested it, found that one dropped phone wiped both scores, fixed that, and gave us the link after 2 minutes 54 seconds.

That game is still up: [steal the cheese](https://two-mice-one-cheese.relay.endlessmind.com/) (bring a friend, it needs two). [Watch it happen](https://youtu.be/eLC0OtX1iV0), 2 minutes. [Read its code](https://github.com/freeideas/EndlessMind/tree/main/examples/mice).

## If your game is on itch.io

It can stay there: [the page on itch.io plays in the same game as your link](/multiplayer-game-on-itch-io/).

## If your game already has a server

Then it only needs a way out of your computer: [share a localhost game with friends](/share-a-localhost-game/).

Free. No account. Your friends install nothing. No game yet? [Start from the home page](/), or read [what your agent will do](/agents/).
