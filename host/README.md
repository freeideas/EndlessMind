# The host program

Runs a game: serves its display, keeps its game server sealed, and passes messages between the two. A maker uses it to play a game on their own computer while making it, and to let friends anywhere join. On a server it hosts a game for good, and is a relay and an EntryPortal for others, with a board of the games the hosts it knows run. Hosts find each other, so no command needs another computer's address. The formats are in "Game servers", "Relays", "Hosts" and "Releases" in [specs/PROTOCOL.md](../specs/PROTOCOL.md); what is still to come is in [PLAN.md](../PLAN.md).

| File                  | What it is                                                                           |
| --------------------- | ------------------------------------------------------------------------------------ |
| `main.js`             | The command line                                                                     |
| `host.js`             | `runGame`: the web server, the sealed process, saved data, sign-in and records       |
| `sealed.js`           | Runs inside the seal: turns the host's messages into the calls a game server answers |
| `play.js`             | For the display: its line to the game server, served at `<base>endlessmind/play.js`  |
| `relay.js`            | `openRelay`: a host's relay. `dial`: how a game reaches players through one          |
| `hosting.js`          | `runHost`: one web server for a resident game, releases, a relay and an EntryPortal  |
| `release.js`          | Releases: packing a game under an ID, checking one, fetching one from a host         |
| `starting-hosts.json` | Where finding other hosts starts; each package adds more                             |
| `hosts.js`            | `openHosts`: a host's own card, the hosts it knows, and what each of them runs       |
| `board.js`            | `openBoard`: the games the known hosts run, with the play and wishes on record       |
| `board.html`          | The board's page, served at `endlessmind/board` under a host's main address          |
| `demand.js`           | `openDemand`: which games a host loads by itself, from the wishes on its board       |
| `setup.js`            | `endlessmind setup`: turns a Linux server into a host                                |
| `Caddyfile`           | For a server: HTTPS for the host's main name and every name under it                 |

## Use

The program is the `endlessmind` command (see [README.md](../README.md) for how to get it). From a checkout, `deno task run` stands for `endlessmind run`, `deno task pack` for `endlessmind pack`, and `deno task host` for `endlessmind host`. The examples below use `deno task`.

```
deno task run <folder>
```

It prints the address to open, and starts the game server again whenever a file in the folder changes, so a maker sees each change by reloading the page. [examples/maze/](../examples/maze/) is a game to try it with: `deno task maze`.

| Option       | Default                           | What it sets                                             |
| ------------ | --------------------------------- | -------------------------------------------------------- |
| `--port`     | `8000`, or the next free one      | The port to listen on                                    |
| `--hostname` | `127.0.0.1`                       | Who can reach it; the default is this computer only      |
| `--base`     | `http://localhost:<port>/`        | The address players use                                  |
| `--relay`    |                                   | Be reached through a relay: one found, or the one named  |
| `--hosts`    | `https://relay.endlessmind.com/`  | Where finding hosts starts, with commas between them     |
| `--portal`   | `https://portal.endlessmind.com/` | The EntryPortal its sign-in codes name                   |
| `--data`     | `.data/` in the game's folder     | Where the realm's secret phrase and saved data are kept  |
| `--store`    | `.endlessmind/`                   | Where releases and the known hosts are kept              |
| `--no-watch` |                                   | Do not restart when files change                         |

## A game's folder

The folder can be anywhere on the computer: give its path to `run`. The `import("../../host/sealed.js")` type comments in the examples only help an editor check types; outside this repository, drop them or fix the path.

| File          | What it is                                                             |
| ------------- | ---------------------------------------------------------------------- |
| `game.js`     | The game server. It may import other files in the folder               |
| `game.wasm`   | Or the game server as WebAssembly, from any language (not both)        |
| `card.json`   | The realm card's words: `name`, `description`, and optionally `tags`   |
| `index.html`  | Where the display starts. Every other file in the folder is served too |
| `.data/`      | Made by the host; never served, and the game server cannot read it     |

A file or folder whose name starts with a dot is never served and never loaded.

`card.json` may also hold `"confirmSignIn": true`, a stronger defense against someone who shows a player the game's sign-in code to be signed in as them: after the player signs in with their phone, the phone shows a two-digit number, and the game's screen lets them in only once they type it there. It is off unless the game turns it on, since every player then has one more thing to type. A release carries the choice to every host that runs it.

**The display on another site, such as itch.io.** `"pages": ["https://html-classic.itch.zone"]` in `card.json` lets a copy of the display on that site play in the same game as everyone at the game's own link. Name the site the page is really served from, with no path and no slash at the end: itch.io serves uploaded HTML games from `https://html-classic.itch.zone`, not from `itch.io`. In that copy, import the line by its full address, `import { play } from "https://tiny-tanks.relay.example/endlessmind/play.js"`, and leave out `signin.js`: players there are always guests. No other site's pages may connect. [Grandma Is Looking](../examples/grandma/README.md) does this with one `index.html` for both places.

The display imports two files the host serves: `./endlessmind/play.js` for its line to the game server, and `./endlessmind/signin.js` for the sign-in box (see [realm/README.md](../realm/README.md)).

## Releases

A release is one exact version of a game that anyone can host. Its realm's ID is all another host needs: given that, it runs the newest release.

```
deno task pack <folder>
```

It prints the release's ID. The release is signed with the realm's secret phrase from the folder's `.data/`, and packing the same files again gives the same ID. A host packs its resident game by itself, so `pack` is only for seeing the ID beforehand.

To run someone else's game at home, give its realm's ID in place of a folder; with `--relay`, players anywhere can come:

```
deno task run <realm ID> --relay
```

Its newest release is fetched from whichever known host runs it, or the one already in the store is used if it still checks out, and runs until the program is started again. Everything fetched is checked against its ID and signed by the realm, so the host it comes from need not be trusted. The realm's secret is not on this computer, so the game runs under an ID of this computer's own, and its link is the site name made from that ID: four words, the same each time this computer runs it.

The host program keeps releases, the data of the games it runs from them, the hosts it knows, which games it loaded by itself and its own secret phrase in `.endlessmind/` in the folder it is started from; `--store` names another place.

## Relaying

A game on a computer at home cannot be reached from outside. A relay is a computer that can: the game connects out to it, and the relay gives the game an address of its own and passes players through.

```
deno task run <folder> --relay
```

It uses the first known host that relays and has room, asking the starting hosts first and then the others by how long this computer has known them, so a host that appeared moments ago is asked last; `--relay https://relay.example/` names one instead. The link it prints is made of four words, such as `https://coffee-path-plate-goose.relay.example/`, and works for anyone, for as long as this computer stays on and connected. The words are the game's site name, made from its realm ID by a fixed recipe, so with the same relay it is the same link every time. The relay gives a site name to the first ID that asks for it and to no other ID ever after, even after it restarts; a game whose words another ID already holds there (rare: about one chance in ten million million for any two IDs) is given its long address, `https://<realm ID>.relay.example/`, instead, and the program prints that. The long address works for every game, and sends browsers on to the site name.

**Naming the link.** `"link": "tiny-tanks"` in the game's `card.json` asks the relay for `https://tiny-tanks.relay.example/`. A name has 3 to 40 small letters, digits and single hyphens, and starts with a letter. The first game to ask for a name gets it, and the game's four words and long address send browsers on to it. If another game has the name, the program says so and the game is at its four words. To change the name, change `link` and start the program again: the two names before it still lead to the game, and older ones are let go. A name whose game has not been at the relay for 180 days goes to whoever asks for it next. A few names, such as `login` and any with `endlessmind` in it, are kept for the relay itself. A name belongs to one relay: at another, it may be someone else's. A release run by someone else never asks for the name.

 A relay can read and change what passes through it, so name one you trust if that matters.

If a relay that was found stops answering, the game keeps trying it for ten minutes, so a relay that restarts keeps the same link. After that the game moves to another relay, and since the link holds the relay's name, the link changes. The program prints:

```
The relay at https://relay.example/ has not answered for 10 minutes, so this game is moving to another relay.
Play at https://coffee-path-plate-goose.other.example/ from now on. The old link, https://coffee-path-plate-goose.relay.example/, no longer works: send the new one to everyone you gave the old one to.
```

Send the new link to your players: the old one stays dead even if the old relay comes back. (The old relay is asked too, last, so if it is back before another has room, the link stays as it was.) A relay named with `--relay` is never left; the game waits for it however long it takes. Players signed in through the old link sign in again at the new one, with the same player IDs and records.

A game run this way is packed as it starts, and prints its release's ID. While it is running, any host can fetch that release and run it, given only the realm's ID.

Every host is a relay (see "Hosting" below), unless its admin turns that off or relays only games they chose. A relay that will not carry a game says so, and the game stops asking it.

## Finding hosts

Every host signs a card that says its address, the releases it runs and the games it relays, and hands out the cards of the hosts it knows. The host program reads those lists, starting from the addresses in `--hosts` (by default those in `starting-hosts.json`) and from every address where a host answered in the last 30 days, and a host sends its own card to every host it learns of, again every hour. A host that stops answering is forgotten within a day, but its address is still asked for a month, so a program that was off for a while finds the others again through any one that is still there.

That is how `--relay` finds a relay and how a game is fetched from its realm's ID alone. `--hosts ""` starts nowhere: the program then knows only the hosts that send it their cards. A game at home has no address of its own, so it only reads.

Anyone can read what a host knows: `https://myvps.example/endlessmind/host.json` is its own card, and `https://myvps.example/endlessmind/hosts.json` the cards of the hosts it knows.

## Hosting

On a Linux server, `sudo endlessmind setup` sets one up: it asks for the web address (by default the free name made from the server's number) and the resident game's folder (by default a copy of Endless Maze), says what it is about to change, and on a yes installs Caddy with apt, pacman or dnf, writes the Caddyfile and a systemd unit for the host, starts them and prints the address to open. `--base`, `--game` and `--yes` answer its questions in advance so it can run unattended. Ports 80 and 443 must be open. The game is copied to `/var/lib/endlessmind/`, where the host runs as an account of its own. The options below go on the command in `/etc/systemd/system/endless-host.service`; after changing it, `sudo systemctl daemon-reload && sudo systemctl restart endless-host`. What the host says, its realm ID among it, is in `journalctl -u endless-host`. To do the same by hand, or on a computer that is not a Linux server, one command does every job:

```
deno task host --base https://myvps.example/ --game <folder>
```

| Name                         | What is there                                                     |
| ---------------------------- | ----------------------------------------------------------------- |
| `myvps.example`              | The game in `<folder>`, the resident game, and the board          |
| `eportal.myvps.example`      | An EntryPortal: the published versions in `portal/`, nothing else |
| `<site name>.myvps.example`  | Each realm from `--load` or demand, and each relayed game         |
| `<ID>.myvps.example`         | The same game at its long address, which sends browsers on        |

Each game's site name is four words made from its realm's ID (for a game relayed from a release at home, from that host's ID), such as `coffee-path-plate-goose.myvps.example`. The host keeps which ID holds each site name in `site-names.txt` in its store, and never gives a name to a second ID: a later ID with the same words is at its long address only. A relayed game can also have a name its maker chose (see "Relaying"); the host keeps those in `chosen-names.json` in its store.

| Option         | Default                           | What it sets                                            |
| -------------- | --------------------------------- | ------------------------------------------------------- |
| `--base`       |                                   | The host's main address: a site's root                  |
| `--game`       |                                   | The resident game's folder; without it, a plain page    |
| `--load`       |                                   | IDs of realms to run, with commas between them          |
| `--auto`       | `0`                               | How many more games it loads by itself, by demand       |
| `--trust`      |                                   | IDs whose players its board counts, besides its own          |
| `--hosts`      | `https://relay.endlessmind.com/`  | Where finding hosts starts, with commas between them    |
| `--store`      | `.endlessmind/`                   | Releases, their data, known hosts, the host's secret    |
| `--port`       | `8000`                            | The port to listen on                                   |
| `--hostname`   | `127.0.0.1`                       | Who can reach it; the default is this computer only     |
| `--data`       | `.data/` in the game's folder     | Where the resident game's secret phrase and data are    |
| `--portal`     | `https://portal.endlessmind.com/` | The EntryPortal the sign-in codes at its main name name |
| `--games`      | `20`                              | How many games it relays at once                        |
| `--relay-only` |                                   | IDs of the only games it relays, with commas between    |
| `--no-relay`   |                                   | Do not relay                                            |
| `--no-portal`  |                                   | Do not serve an EntryPortal                             |

**Names.** The main name and every name under it must lead to the server. With a domain, that is two DNS records: `myvps.example` and `*.myvps.example`. Without one, a free name made from the server's number works with no setup at all: for the server at `203.0.113.7`, use `--base https://203-0-113-7.sslip.io/`.

**HTTPS.** The host program speaks plain HTTP on this computer only, and [Caddy](Caddyfile) in front of it provides HTTPS (setup installs it): it gets a certificate for each name the first time someone asks for it, after checking with the host program that the name is one of its own. Games are shared by their site names, so a game's long address gets a certificate only if someone opens it. Certificate authorities ration certificates by parent name. For a free name that ration is shared with everyone who uses the naming service; with a domain of one's own, a single certificate for `*.myvps.example` avoids it (see [deploy/README.md](../deploy/README.md) for how the relay at relay.endlessmind.com does that).

**Relaying means lending your name.** A relayed game's pages come from a computer you do not control and are served at a name under yours. Nothing seals or checks them, as the game server is sealed. If one of them is made to trick people, such as a fake sign-in page for a bank, the lists of dangerous sites that browsers use may block that name, or every name of your host, your own game included, and your provider may hear complaints. Relaying is on for anyone by default, because it is what lets a maker share a game with no server at all. To limit it:

- `--relay-only <ID>,...` relays only the games with those IDs (the ID is in each relayed game's name); `--no-relay` relays none. A host that relays only chosen games does not tell other hosts that it relays.
- `endlessmind refuse <ID>` never relays that ID again: it is written to `refused.txt` in the store (`--store` names the store; on a server set up by `setup`, `/var/lib/endlessmind/.endlessmind`), and a running host drops the game within seconds. Delete its line from the file to allow it again.
- `--games` caps how many games are relayed at once: 20 unless given. The log names each game as it comes and goes, and `endlessmind/host.json` lists the ones relayed now.

**Other people's games.** When it starts, the host prints its resident game's realm ID. Anyone can host that game by giving the ID to their own: `deno task host --base https://other.example/ --load <realm ID>`. A realm that no known host offers yet, such as a game relayed through this host that has not come back since it restarted, does not stop the rest: the host looks for it again every minute, and the log says so. A host runs each realm at its newest release: every ten minutes it looks for a newer one among the known hosts, and runs it in place of the older one at the same name, keeping what its players saved; the log says so. A host is responsible for what it serves, like anyone who runs a website; the seal protects the computer, not its owner.

**The board.** `https://myvps.example/endlessmind/board` lists every game that this host and the hosts it knows run, one entry for each realm whatever its versions: which hosts run it and where to play, how many players have play on record with it on all of them together, and the newest words players wrote on those records. Play with every release of a realm adds up, so a new version keeps what the old ones earned. Only players this host has reason to believe count: those with play on record signed by this host, by its resident game, or by an ID in `--trust` (a realm's or a host's). All play by such a player counts, wherever it happened; anyone else's play and wishes are left out, but every game is still listed. A game that only runs on its maker's computer, through a relay, is listed as run by no host. The same facts are at `endlessmind/board.json` for any program. The host reads each other host's lists at most once in ten minutes. With no resident game, the plain page at the main address links to the board.

**More games.** Put `<a id="more-games" hidden target="_blank" rel="noopener noreferrer">More games</a>` where players can find it between rounds. Pass `boardLink: document.getElementById("more-games")` alongside `onMessage` in the call to `play`. The link opens the board of the host or relay in a new tab. It stays hidden when running alone or if the lookup fails. Games that leave out `boardLink` make no lookup.

**Wishes.** A player signs in on the board's page and presses "Wish for this game". The wish is a record that names the realm, so it holds for every version: the player claims it through their EntryPortal like any other, and it is then in this host's public list, where every host's board reads it. Players sign in to the resident game's realm; a host with no resident game opens a realm of its own at its main address for this, under the host's ID. Only a player's newest wish counts, for a week.

**Loading by demand.** With `--auto <n>` the host also runs the `n` most wished-for games it can fetch, besides its resident game and those named with `--load`. Every ten minutes it counts the wishes on its board, which come only from players it has reason to believe. Each game's wishes are divided by the number of hosts that run it, this one included, so a wanted game that no host runs comes first. A game it loaded leaves when another has more wishes per host, never for an equal one; its release is then removed from the store, and what its players saved is kept. The log says what was loaded or dropped, and why. Without `--auto`, nothing is loaded without being asked.

To try a host with no setup, use `--base http://localhost:8000/`: browsers treat every name under `localhost` as this computer, and an EntryPortal accepts plain `http` at those names. The host's own EntryPortal is then at `http://eportal.localhost:8000/`; a game relayed through the host names it with `--portal http://eportal.localhost:8000/`. A second host started with `--hosts http://localhost:8000/` finds the first.

## The seal

Each game server runs in a process of its own, started with no permissions at all: it cannot open files, use the network, start programs or read anything about the computer. Before it starts, the host checks that every file it imports is inside the game's own folder; a WebAssembly module may import only `host.ask`, and must declare the most memory it may use, no more than the limit, since the engine's own memory flag does not bound it. It is stopped if it needs more than 64 MB of memory, goes six seconds without answering, or uses more than half of one processor over thirty seconds, and started again when the next player connects. With nobody playing for a minute it rests; the host keeps its timer and starts it again when the timer is due. The processor's use is not measured on Windows. The realm's secret phrase stays with the host, outside the seal. [tests/host_test.js](../tests/host_test.js) tries to break out.

`.data/` holds `realm-secret.txt` (the realm's identity; keep a copy), `realm-data.json` (sign-ins and records) and `game-data.json` (what the game server saved).
