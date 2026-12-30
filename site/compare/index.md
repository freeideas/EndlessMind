# Endless Mind, itch.io, Rosebud, Rocketcrab Nova, antics, a free web host or a tunnel: which one for a game your AI made?

For a multiplayer game that your friends play together from a link tonight, Endless Mind is the shortest road, because it runs the game's server on your own computer and gives it a public link; for selling a game or finding strangers to play it, itch.io is the better choice, and for a game that must stay up while your computer is off, a host is.

Every fact about another service below was read on its own pages on 2026-12-06 (Rosebud's on 2026-12-20, Rocketcrab Nova's on 2026-12-21, antics's on 2026-12-23, those of Colyseus, Playroom Kit and PartyKit on 2026-12-29). Services change their plans, so check the linked page before you decide.

## The short answer

| If you want                                               | Use                                |
| --------------------------------------------------------- | ---------------------------------- |
| Friends in your multiplayer game tonight, nothing to set up | Endless Mind                     |
| An audience, a store page, or to sell your game           | itch.io                            |
| A browser game hosted for you, moved into its own editor  | Rosebud                            |
| A party game that is one HTML file, played peer to peer   | Rocketcrab Nova                    |
| A small multiplayer game that stays up with your computer off | antics                         |
| Your own multiplayer code, to grow over months            | Colyseus or Playroom Kit           |
| A single-player browser game online for good, for free    | a free web host                    |
| Any local web page shown to someone for an hour           | a tunnel                           |

## Endless Mind

- Your AI coding agent writes the game for Endless Mind and starts it with `endlessmind run <folder> --relay`. The game server runs on your computer; a relay on the web passes players to it through an `https://` link.
- Free, no account for you or your players, nothing to install for players.
- **Where it is worse:** the link works only while your computer is on and the program keeps running (or you run the same program on a server of your own). It brings no players. The game must be written for it, which your agent does. A relay passes the game's messages, so it can read them.

## itch.io

- Free for makers: it "costs nothing to use" ([itch.io creators FAQ](https://itch.io/docs/creators/faq)). You choose the share itch.io takes, from 0% to 100%, 10% by default; payment companies take their own fee ([payments](https://itch.io/docs/creators/payments)).
- Browser games are uploaded as a ZIP with an `index.html`: up to 1,000 files, 500 MB unpacked, 200 MB per file ([HTML5 games](https://itch.io/docs/creators/html5)). The files are served for you; the page describes no way to run a game server of your own there, so a real-time multiplayer game needs its server somewhere else (our reading of that page). The two go together: [the page on itch.io, the server on Endless Mind](/multiplayer-game-on-itch-io/).
- **Where it is better:** an existing audience of players, a page people can find, and selling or taking donations. For a single-player game, or one whose server already runs elsewhere, it is the natural home.

## Rosebud

- Rosebud offers two ways to put a game made with Claude Code online: send its team "the folder, a zip, or a repo" through a form and they host it, or paste the game into a new Rosebud project, ask its assistant to "Reformat this game to run on Three.js in the browser", and press publish for "a public playable link"; "you can start building and publishing on Rosebud for free" ([publish your Claude Code game](https://lab.rosebud.ai/blog/publish-your-claude-code-game-on-rosebud), May 2026). That page says to "Keep game logic client-side".
- For multiplayer it points makers to its Multiplayer Ready template and a Supabase account, and players open the link with "no login required" ([how to make a multiplayer game](https://lab.rosebud.ai/blog/how-to-make-a-multiplayer-game)).
- **Where it is better:** the game stays up when your computer is off, on a site built for making and sharing games, with no program to run yourself. **Where it differs:** the game moves into Rosebud (or is handed to its team) and keeps its logic in the browser, with a Supabase account for multiplayer; Endless Mind runs the server your agent already wrote, unchanged, on your own computer.

## Rocketcrab Nova

- Rocketcrab is a free, open source (MIT) lobby for party games played on phones in the browser. Its Nova feature: "you copy a prompt into your favorite AI, work with it to build a game, and paste the resulting one-shot HTML back into Rocketcrab. No login needed!" The game is "stored only in your browser and is sent to your friends via iframe when playing together", and players connect peer to peer with the Trystero library, with Cloudflare Durable Objects and a fallback relay for strict networks ([its maker's announcement](https://news.ycombinator.com/item?id=50642976), 25 November 2026; [source](https://github.com/tannerkrewson/rocketcrab)).
- **Where it is better:** nothing to run at all, not even on your own computer: paste the HTML and send the party link. For a small party game that fits in one file, it is the quickest of all.
- **Where it differs:** the whole game is one HTML file with no server of its own, and players talk to each other directly; Endless Mind runs the game server your agent writes, in as many files as it needs, on your own computer, and the same program runs on a server when the game should stay up.

## antics

- antics hosts browser games and passes the players' messages between them. Your AI coding agent adds it through a small add-on (an MCP server) or a JavaScript library, then uploads the game as one HTML file or a folder, up to 3 MB a file and 12 MB in all, and you get a link. "Deploying needs no account", and players need none either ([add multiplayer](https://antics.gg/add-multiplayer)).
- Free without an account: 8 players in a room, and rooms end after 24 hours. Free with a Google sign-in: 16 players in a room, and links that do not expire. A game whose rules run on its own server needs the Pro plan, which has a waiting list and no price yet ([pricing](https://antics.gg/pricing)).
- **Where it is better:** the game stays up when your computer is off, with no program to run and no server to look after.
- **Where it differs:** the game is written for antics's library and lives on antics's servers, and on the free plans the players' own browsers run it. Endless Mind runs the game server your agent writes on your own computer, its program is open source, and players can carry one name and their records from game to game.

## A multiplayer library (Colyseus, Playroom Kit, PartyKit)

These are parts for building multiplayer into your game, not a place that takes a finished game and puts it online. With each of them, somebody (you or your AI coding agent) still has to split the game: the rules in one place, the drawing on each player's screen.

- **Colyseus** is "an open-source Node.js framework for building authoritative game servers" ([documentation](https://docs.colyseus.io/)): one server decides what happens, and every player's screen is told. Free to run on a server of your own; its own hosting starts at $15 a month for each location ([pricing](https://colyseus.io/pricing/)).
- **Playroom Kit** gives a game rooms, players and shared state "without running your own backend" ([documentation](https://docs.joinplayroom.com/)). Free for games that make no money, up to 10 players a day; $10 a month for up to 10,000 players a month ([pricing](https://joinplayroom.com/pricing/)).
- **PartyKit's own hosting has closed.** Its documentation says the platform "shuts down on 23 October 2026" and sends makers to PartyServer, which runs in your own Cloudflare account ([PartyKit](https://docs.partykit.io/)). A guide or an AI that tells you to deploy to PartyKit is out of date.
- **Where they are better:** a game you mean to grow, with many rooms and players at all hours. Playroom Kit also needs no computer of yours to stay on.
- **Where they differ:** you still need somewhere to put the game's page, and with Colyseus its server too. Endless Mind is the shorter road when the aim is friends in the game tonight: your agent does the splitting, and the server runs on your own computer behind a link.

## A free web host (GitHub Pages, Netlify, Cloudflare)

- **GitHub Pages** serves files only: sites up to 1 GB, a soft limit of 100 GB of traffic a month, and not meant for running a business ([limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)).
- **Netlify's free plan** gives a monthly allowance of credits that deploys and traffic draw from ([pricing](https://www.netlify.com/pricing/)). Its functions answer one request at a time ([functions](https://docs.netlify.com/build/functions/overview/)); a long-running server with WebSockets is in early access ([Netlify Server](https://docs.netlify.com/build/server/)).
- **Cloudflare** can run a small multiplayer game on its free plan with Durable Objects: 100,000 requests a day, where WebSocket messages count too, and calls fail past the limit ([Durable Objects pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/), [Workers limits](https://developers.cloudflare.com/workers/platform/limits/)). The game's server must be written for Workers.
- **Where it is better:** the game stays up when your computer is off, at a lasting address. For a game that is only files in the browser, a free host is simpler than anything else here.

## A tunnel (ngrok, Cloudflare quick tunnels)

- **ngrok's free plan** needs an ngrok account, shows visitors a warning page before an HTML site, and allows 1 GB of traffic and 20,000 HTTP requests a month, with one free address that stays the same ([free plan limits](https://ngrok.com/docs/pricing-limits/free-plan-limits/), [getting started](https://ngrok.com/docs/getting-started/)).
- **Cloudflare quick tunnels** need no account and give a random `trycloudflare.com` address that changes each time, with up to 200 requests in flight, no server-sent events, and are meant for testing and development ([quick tunnels](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/do-more-with-tunnels/trycloudflare/)).
- **Where it is better:** any local web page, not only a game, shown to someone right now with one command and no change to the page itself.

## Try Endless Mind tonight

1. Copy this sentence:

   > Make me a small game that my friends and I can play together, using Endless Mind (https://EndlessMind.com/agents). I want a link I can send them.

2. Paste it into Claude Code, Codex, OpenCode or another AI coding agent.
3. Change "a small game" to the game you want.
4. Send your friends the link it gives you.

Free. No account. Your friends install nothing. [Copy it on the home page](/), or read [what your agent will do](/agents/).
