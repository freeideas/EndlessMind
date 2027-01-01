# Privacy at Endless Mind

This is what EndlessMind.com knows about you when you visit, and what we do with it.

**What we keep.** When you open a page we note the page, the day, the site that sent you (if any), and your IP address. From your IP address we work out a rough place (country, region and city) and whether it belongs to a hosting company, which usually means a program rather than a person. The lookup happens on our own server, using a database file, so your IP is not sent to anyone for it.

**What we do not do.** We use no cookies for counting or tracking, and nothing for that is stored on your device. We run no tracking script and we do not use advertising companies. We do not sell or share this information.

**Why.** To count visitors, to learn where interest in Endless Mind comes from, and to keep the site safe from abuse. The legal basis is our legitimate interest in doing so. We think this is fair because the information is small, kept briefly and used for nothing else.

**How long.** Your IP address is deleted after 12 months. The country, region and city stay, with no IP address and no way to tie them to you. The web server's own log, which also holds IP addresses, is kept for at most 48 hours.

**Your rights.** You can ask us what we hold about you, ask us to delete it, or object to our using it. Write to hello@EndlessMind.com and tell us your IP address (we cannot find you otherwise). We will answer within one month.

**Complaints.** If you are not happy with our answer, you can complain to the Data Protection Commission in Ireland (dataprotection.ie), or to the authority in your own country.

## Playing and signing in

- **Videos.** The home page loads a YouTube video only when you press play, from YouTube's no-cookie address. From then on, YouTube's own privacy rules apply to that video.
- **Signing in.** You have no account here and give no email address. The EntryPortal (portal.endlessmind.com) keeps your player identity in your own browser's storage, so it can prove who you are; your secret phrase itself is not kept, and nothing of it is sent to us. Clearing the site's data in your browser removes it.
- **Games.** A game you open is run by whoever made it, and like any website it can see your connection. When a game is reached through relay.endlessmind.com, the relay passes the messages between the game and its players, so it can read them; it keeps no record of who opened a game.

## The Endless Mind program on your computer

This part is about `endlessmind`, the program you install to make, run and host games. It has no account, no advertising, no usage statistics and no automatic error reports. You start it yourself, and it stops when you close it, unless you set it up as a service on a server.

**What it keeps, on your own computer.** We never receive these files.

- In a `.data` folder inside each of your games: the game's own secret phrase (its identity), what the game saves, and what it knows of players who signed in: player ID, the friendly name they chose, which EntryPortal they use, when they last signed in, their sign-in sessions (they work for 30 days) and the records they earned. A player who only plays as a guest is not listed there by the program.
- In an `.endlessmind` folder: packed copies of games, the public addresses of other hosts and, if you host for others, your host's secret phrase and which game holds which link name.

**What it sends, and to whom.**

- **To find other hosts,** it asks the hosts it knows, starting with relay.endlessmind.com, for their public lists. Like any web request, that shows them your IP address.
- **With `--relay`,** your game gets a public link, and everything that passes between the game and its players goes through the relay you use. Connections to the relay are encrypted, but the relay itself can read what passes. Your game's name, description, ID and link, a packed copy of its files that other hosts may fetch, and its public records become public.
- **With `sudo endlessmind setup`** and no address given, it asks api.ipify.org (or icanhazip.com) for the server's public number.
- **A game you run** is somebody's code, yours or another maker's, and its pages can contact other websites from a player's browser. Ask its maker what it does with what you type into it.

Microphone, camera, contacts, location and your other files are not collected by the program.

**What our relay keeps.** relay.endlessmind.com does not write down what players send, or who opened a game. Its log holds the link of each game that joins and the time, and technical errors; the server deletes old log entries as the log fills up. It remembers which game ID holds a link's four words for good, so that nobody else can take them, and a name you chose for 180 days after the game was last there. Other people run other relays and hosts, and they answer for their own.

**Why.** To give your game a link, pass its players through, and keep the relay working. We sell none of it and share none of it, apart from what is public by its nature, as listed above. The server is rented from Contabo, a hosting company, and Cloudflare answers the internet's questions about where our names lead.

**Your choices.**

- Run a game without `--relay`, and it is open to your own computer only. Add `--hosts ""`, and the program asks no other host for anything.
- Nothing goes through a relay until you, or the AI agent you told to, start the program with `--relay`. Stop the program and the link stops working.
- Players may play as guests. For one who signs in, the visit and each new record are public unless they turn that off, which the EntryPortal lets them do.
- To delete what the program keeps, delete the `.data` and `.endlessmind` folders. Copy the secret phrase first if you want the game to keep its identity and link.
- To have a link name or a game's public records removed from our relay, write to hello@EndlessMind.com with the game's link. We answer within one month.

**Security.** Secret phrases are files only your user account can read on macOS and Linux; on Windows they have the permissions of the folder they are in. Keep them as you would a password.

**Changes.** If what the program keeps or sends changes, this page changes with it. Last changed on 1 January 2027, for version 0.1.7.

**Credit.** IP geolocation by DB-IP (db-ip.com), CC BY 4.0.
