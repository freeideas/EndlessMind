# How do I put a multiplayer game on itch.io?

Upload the game's page to itch.io as an HTML game and run its game server somewhere else, because itch.io serves your files but does not run a server for you. With Endless Mind the server runs on your own computer, and the page on itch.io connects to it through a public link.

> Put my Endless Mind game on itch.io too: make its page work as an uploaded HTML game there, playing in the same game as my link. Follow https://EndlessMind.com/multiplayer-game-on-itch-io

That sentence is for a game that already runs with Endless Mind. No game yet, or one that only works for one player? [Make it multiplayer first](/make-my-game-multiplayer/).

## Why the upload alone is a lonely game

You zip the game, upload it, press Play, and it works. Then a friend presses Play, and it works for them too: alone, in a room of their own. itch.io handed each of you a copy of the page, and no copy knows about any other.

What is missing is the referee, one small program that every player's page talks to. It decides who was first, and tells everyone. That program has to run on a computer that stays on, and [itch.io's page on HTML5 games](https://itch.io/docs/creators/html5) describes hosting files, not running programs.

## What to change, for you or your AI agent

You need Endless Mind 0.1.7 or later, and a game that already runs with `endlessmind run <folder> --relay`. In the examples below its link is `https://tiny-tanks.relay.endlessmind.com/`.

1. In the game's `card.json`, name the site that may connect. It is the address itch.io serves uploaded games from, not `itch.io` itself:

   ```
   "pages": ["https://html-classic.itch.zone"]
   ```

2. In the copy of `index.html` for itch.io, import the connection by its full address:

   ```
   import { play } from "https://tiny-tanks.relay.endlessmind.com/endlessmind/play.js";
   ```

3. Leave out the sign-in box in that copy. Players on itch.io are always guests; those who want to keep their name and records use your own link.
4. If the page has an "Invite friends" button, let it copy your own link, not the address of the page it is on.
5. Stop the program and start it again, so that it reads `card.json`.
6. On itch.io choose "HTML" as the kind of project, upload the page (a single `index.html`, or a ZIP with everything it needs), tick "This file will be played in the browser", and answer the question about AI honestly.

Players on itch.io and players at your link are then in the same game.

## Before you make it public

Strangers arrive at any hour, one at a time. So a game for itch.io should be fun for one player until a second one turns up, and its server should be up while you sleep. A link from your own computer stops when the computer does; to keep the game up for good, [run the same program on a server](/facts/).

## One that works

Grandma Is Looking is one of our example games: run while her back is turned, freeze when she looks. The same file is [on itch.io](https://endlessmind.itch.io/grandma-is-looking) and [at its own link](https://grandma-is-looking.relay.endlessmind.com/), and both lead into the same living room. [Read its code](https://github.com/freeideas/EndlessMind/tree/main/examples/grandma).

Free. No account with us. Your players install nothing.
