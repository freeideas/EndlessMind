# Endless Mind™

A free, open network for anything AI can make: games, places, shops, tools, whole universes. Anyone can make it, and anyone can play it from a link.

AI coding agents now let anyone make a game just by describing it. Endless Mind connects all of them, the way the web connects websites, with no company in the middle. What ties it together is identity: you are the same player everywhere, and what you earn in one game you can show in another, with proof.

**Make a game:** paste one sentence into your AI coding agent and send your friends the link. Start at [EndlessMind.com](https://EndlessMind.com/?s=gh-readme).

**Try it:** [Endless Maze](https://relay.endlessmind.com/) is a small example realm, and [portal.endlessmind.com](https://portal.endlessmind.com/) is an EntryPortal.

## Your secret phrase

You are your **secret phrase**: 24 ordinary words. They are your one identity in every realm (a game, a place, anything you can enter). There is no account, password or email address.

- **It never leaves your device.** An EntryPortal turns your phrase into a key kept inside your browser. The key can prove that you have your phrase, but nobody can read it out, not even the page itself.
- **Keep it.** You see a new phrase only once. The easiest way: take a screenshot or a photo of the setup screen. It also shows a code that sets up any other device: scan it with that device, or give that device the picture. You never have to type the words. Or write them on paper. Keep the screenshot to yourself, since anyone who has it can impersonate you.
- **You get a name.** Games show you by a friendly name, such as "Witty Clover", which you can change in your EntryPortal. Behind it is your **player ID**, a long code that you never need to read or type.
- **Anyone who has it can impersonate you, forever.** If it is lost, nobody can get it back for you, not even us. If it is stolen, you can burn that identity: type the phrase into your EntryPortal once more and it reveals your secret so anyone can use it, and from then on any use of it is a ghost that nobody takes seriously, so it is worthless to the thief. Either way you start over with a new phrase and no history. You can also burn an identity on purpose, to retire it. Burning is permanent.
- **Any EntryPortal works.** An EntryPortal is a small web page, usually on your phone, that proves who you are. Anyone can host one, and they all turn the same phrase into the same **player ID**. If yours disappears, type your phrase into another and carry on.
- **Ask your AI helper before trusting a page.** "Someone asked me to type my secret phrase into [address]. Is it safe?" EntryPortals are built so that this question has a clear answer.
- **You type your phrase only when you set up a device, or when you choose to burn it.** If a page asks for it while you are playing, it is a trick. Close it.

## Playing

1. Open a realm's link, on a computer or anywhere else. Many realms let you play right away as a guest.
2. To play as yourself, choose to sign in. The realm shows a QR code. Scan it with your phone, check that your phone shows the same game name and site as the game's screen, and tap once. Your EntryPortal proves who you are to that realm, without showing your phrase to anyone, and your screen starts the game.
3. The first time, your phone has no EntryPortal yet. It offers to make your secret phrase, or to take the one you already have.
4. No phone, or the code will not scan? Use the "sign in on this computer" link, or type the short address shown under the code into your EntryPortal.

Only scan a sign-in code right after you pressed "Sign in" in a game yourself. If someone sends or shows you a code, on a web page, in a video or in a message, do not scan it: it would sign them in as you.

## Your records

A realm can give you signed **records**: "in good standing as of 1 December", or "finished the Glass Maze in 4 minutes 12 seconds".

- Your EntryPortal shows you every record before you sign it.
- When you sign a record you can add words of your own: a review, a boast. They travel with the record, and nobody else can change them.
- Records are signed by everyone involved, so anyone you show them to can check them, and nobody can fake them.
- You keep the records you want and drop the rest. Your reputation can only grow.
- Records only add up, so they show what you did, not what you have now: if you give a helmet away, you still have the record of earning it. Things you can trade are kept by one realm, which knows who holds them now.
- Your EntryPortal can save your records as a file, which any other EntryPortal can load.
- Each record has a **public** switch, on unless you turn it off. Public records are how your reputation becomes visible, and how good realms get found. Turn it off for anything you would rather keep to yourself.
- Want a separate identity for something private? Use a second secret phrase. Your player ID hides your name, but like any website, realms can see your connection, so this is privacy from other people, not a place to hide from the law.

## Finding realms

You find realms on **boards**: realms whose purpose is listing other realms, run by anyone. There are no likes or votes. Boards rank realms by real play: public records from players who are themselves known to play in realms the board trusts. Playing a realm a lot is the strongest recommendation you can give. Choose **More games** in a hosted example to open its board in another tab and keep your game open.

Every host has a board of its own at `endlessmind/board` under its address. It lists the games that the hosts it knows run, with where to play each one and how much play is on record for it. Search by game name, description or host. Your search stays in your browser. You can also **wish** for a game: a record, signed like any other, that asks hosts to run it. Your newest wish counts, for a week.

## Getting the program

One download, the `endlessmind` command, runs and hosts games. Nobody needs Deno installed first.

| On             | Install with                                                                              |
| -------------- | ----------------------------------------------------------------------------------------- |
| macOS          | `brew install freeideas/tap/endlessmind`                                                  |
| Debian, Ubuntu | the `.deb` from the releases page: `sudo apt install ./endlessmind_<version>_<arch>.deb`  |
| Arch           | download `PKGBUILD` from the releases page, then run `makepkg -si` in its folder          |
| Windows        | the `windows-x64` zip from the releases page; `winget install FreeIdeas.EndlessMind` soon |
| Anything else  | the archive for your system from the releases page, unpacked anywhere                     |

The releases page is [github.com/freeideas/EndlessMind/releases](https://github.com/freeideas/EndlessMind/releases). Working from a checkout of this repository needs [Deno](https://deno.com/) instead, and `deno task` in place of `endlessmind`.

## Making realms

Describe your game to your AI coding agent and point it at this repository. The agent writes the game and starts it on your computer with [the host program](host/README.md) (`endlessmind run <folder>`), which gives you a link to play it; [Endless Maze](examples/maze/README.md) is a small example to start from, and [Monster Maze](examples/monster/README.md) a fast one for several players at once. A game server may also be written in another language, such as Rust, and compiled to WebAssembly: see [Shared Button](examples/counter/README.md). Friends anywhere can join while your computer is on, through a relay: a go-between on the web that anyone can run with the same program, and that the program finds by itself. From then on your game has an ID, and anyone who has that ID can host your game on their own server, or at home, with no address to give: hosts find each other. When you change the game, the hosts that run it move to the new version by themselves, and it keeps every player and wish it had. To put a game on the web for good, run the same program on a server of your own (`sudo endlessmind setup` does the whole job on Linux), which needs no domain name; there it is also a relay and an EntryPortal for others. A host whose admin allows it also loads the most wished-for games by itself, so a game people want finds a home without anyone asking a host's owner. A game with private server code can instead use the realm library for [Deno](realm/README.md) or [Python](realm-py/README.md).

If an AI coding agent is making the game for you, it follows the next section.

## AI agents making a game for someone

The person wants a link their friends can open, so do not stop at a `localhost` address. The whole job, in order:

1. **Get the `endlessmind` program**, if the command is missing. The quickest way needs no administrator rights and no Deno: download the archive for this computer from [the latest release](https://github.com/freeideas/EndlessMind/releases/latest) (`endlessmind-<version>-<system>.tar.gz`, or the `windows-x64.zip` on Windows; `https://api.github.com/repos/freeideas/EndlessMind/releases/latest` lists them without signing in), unpack it anywhere, and run the `endlessmind` program inside it (`endlessmind.exe` on Windows). Unpacking does not put it on the PATH, so wherever a command below says `endlessmind`, give the program's full path. The Windows zip is about 70 MB: fetch it with `curl.exe -L -o` and unpack it with `tar -xf`, both built into Windows, since PowerShell's `Invoke-WebRequest` can take many minutes for it. Installed ways, if you may use them: `brew install freeideas/tap/endlessmind` on macOS, the `.deb` from the release on Debian and Ubuntu (`sudo apt install ./endlessmind_<version>_<arch>.deb`).
2. **Write the game** in a folder of its own, anywhere on the computer. You need not clone this repository: the files can be read on GitHub, and on a Mac without developer tools `git` opens an install dialog. Start from an example, which the release archive also holds in `lib/examples/`: [Endless Maze](examples/maze/README.md) (`https://github.com/freeideas/EndlessMind/tree/main/examples/maze`), a small game with sign-in and records; [Monster Maze](examples/monster/README.md) (`https://github.com/freeideas/EndlessMind/tree/main/examples/monster`), a fast one for several players at once; [Shared Button](examples/counter/README.md) (`https://github.com/freeideas/EndlessMind/tree/main/examples/counter`), a game server written in Rust and compiled to WebAssembly. Let players sign in (`mountSignIn`, as Endless Maze does) so that their names and records are their own; guest play may stay beside it. The screen (`index.html`) and the game server (`game.js`) talk like this: the screen imports `play` from `./endlessmind/play.js` and calls `server.send(data)`; the game server receives it in `message(game, player, data)` and answers with `game.send(player, data)`. `lib/host/play.js` and `lib/host/sealed.js` in the archive list all the calls. **If the person already has a game** that runs at `localhost`, move it instead of writing a new one: keep its rules and its drawing, put the server's part into `game.js` in place of its own web server and WebSocket code, and use `play` in the page. [Ice Floe Shove](https://github.com/freeideas/EndlessMind/blob/main/examples/penguins/README.md) was moved this way. If the game lives whole inside its page (one player, or two on one keyboard), move its rules into `game.js` so that one server decides everything, and let each page send only what its player does, as [Two Mice, One Cheese](https://github.com/freeideas/EndlessMind/blob/main/examples/mice/README.md) does.
3. **Start it with `--relay`**, as a separate background process that keeps running after your own session ends, or the link dies when you finish. For example, on macOS or Linux:

   ```
   nohup endlessmind run <folder> --relay > host.log 2>&1 &
   echo $! > host.pid
   ```

   On Windows, in PowerShell:

   ```
   $p = Start-Process <full path>\endlessmind.exe -ArgumentList 'run','<folder>','--relay' -RedirectStandardOutput host.log -RedirectStandardError host.err -WindowStyle Hidden -PassThru
   $p.Id > host.pid
   ```

   To stop it later, use that saved process number and nothing else (stopping by name can end other programs, or your own shell): `kill "$(cat host.pid)"` on macOS or Linux, `taskkill /PID (Get-Content host.pid) /T /F` in PowerShell.

   Write the log outside the game's folder, as here from its parent folder: any file that changes inside the game's folder makes the game server start again. From a checkout, `deno task run <folder> --relay` does the same. It prints a link made of four words, such as `Play at https://coffee-path-plate-goose.relay.endlessmind.com/` (or another relay's name). The words come from the game's realm ID, so they stay the same each time it starts.

   **The person can name the link.** Put `"link": "tiny-tanks"` in the game's `card.json` (3 to 40 small letters, digits and single hyphens, starting with a letter), stop the program and start it again, and the game is at `https://tiny-tanks.relay.endlessmind.com/`. The four words keep working and lead there. A name goes to the first game that asks for it; if it is taken, the program says so and the game stays at its four words, so read what it prints and suggest another. Offer this once the person likes their game, before they share the link widely: a browser treats a new name as a new site, so players who signed in at the old one sign in once more.
4. **Check with `curl` that the link answers** before you give it. A screenshot of a game from a browser with no window may come out blank, which does not mean the game is broken.
5. **Give the person the `https://` link** it printed, and tell them it works while their computer stays on and the program keeps running. If the relay it found goes away for good, the program moves the game to another relay and prints a new link (the old one stops working), so check its output if the link stops answering.
6. **Change it when asked.** A person can ask for a revision in one line, such as "Change my game: <what to change>. Keep the same link." Edit the game in the same folder and keep its `.data/` folder: `realm-secret.txt` there is the game's identity, and the link is made from it, so the link stays the same; `realm-data.json` there holds the players' sign-ins and records, so they stay too. While the program runs, it starts the game server again by itself when a file changes: players' screens reconnect by themselves, and a changed display shows when they reload the page. Then stop the program and start it again the same way (step 3 says how to do both), so the new version is packed and handed on: every host on a server that runs the game by its ID moves to it by itself within about ten minutes, and a copy someone runs at home by its ID picks it up when they start it again. Check with `curl` that the link still answers, and tell the person the link did not change.
7. **Be original:** do not make anything overly similar to someone else's game, and do not copy anyone's names, characters, art, music or logos.

## Learn more

| Document                         | What it covers                                          |
| -------------------------------- | ------------------------------------------------------- |
| [DESIGN.md](specs/DESIGN.md)     | The design, the reasons behind it, and what is not decided yet |
| [PROTOCOL.md](specs/PROTOCOL.md) | Exact formats: IDs, signing in, records, EntryPortal rules |
| [PLAN.md](PLAN.md)               | What is left to do                                      |
| [care.md](specs/care.md)         | How the live sites are looked after                     |

## License

The code is yours to use under your choice of the MIT license ([LICENSE-MIT](LICENSE-MIT)) or the Apache License 2.0 ([LICENSE-APACHE](LICENSE-APACHE)). The Apache option includes a patent grant from contributors. The documents in [specs/](specs/) are dedicated to the public domain under CC0 1.0 ([specs/LICENSE](specs/LICENSE)), so anyone can copy, change and republish the protocol. To contribute, see [CONTRIBUTING.md](CONTRIBUTING.md). The name "Endless Mind" is covered separately by [TRADEMARK.md](TRADEMARK.md).
