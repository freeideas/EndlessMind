# Working on this repository

Instructions for AI agents (and people) changing Endless Mind itself. The design is in [specs/DESIGN.md](specs/DESIGN.md). What is left to do is in [PLAN.md](PLAN.md).

## Layout

| Path         | What it is                                                                                |
| ------------ | ----------------------------------------------------------------------------------------- |
| `README.md`  | For end users: people who play and people who create                                      |
| `PLAN.md`    | What is left to do; each step is deleted once it is done                                  |
| `specs/`     | The design and the protocol                                                               |
| `shared/`    | Code run unchanged in browsers and Deno: keys, signed JSON, names, QR codes               |
| `portal/`    | portal.endlessmind.com: the EntryPortal's own site, one folder per version                |
| `realm/`     | The realm library for tied realms on Deno: sign-in, claims, realm card, public list       |
| `host/`      | The host program: runs games sealed, relays, and hosts on a server                        |
| `realm-py/`  | The same library's server side for tied realms in Python (uv project, ASGI adapter)       |
| `examples/`  | Example games: `maze/` Endless Maze, `monster/` Monster Maze, `clown/`, `grandma/`, `penguins/`, `mice/`, `counter/` in Rust |
| `tests/`     | Deno unit tests, and `browser/`: the whole loop in real browsers (Playwright, `uv`)       |
| `site/`      | The endlessmind.com website, one subfolder per page                                       |
| `news/`      | News pieces NewsDesk writes, one Markdown file each, published at `/news/` by `deploy/`   |
| `deploy/`    | How both sites and the downloadable package are published; `package.py` builds it         |
| `marketing/` | Marketing plan, campaigns and results, laid out as MarkMan's `specs/folder.md`; `videos/` |

## Conventions

- Plain JavaScript ES modules with JSDoc type comments; no build step, no bundler, no npm dependencies in browser or shared code. Browsers must be able to load every file as it is.
- `deno task check` and `deno task test` must pass before committing; run `deno task browser` too when changing the EntryPortal, the realm library, the host program or the example. After editing `shared/` or the EntryPortal, run `deno task portal`.
- `deno.json` holds the version and the `deno task` lines; `deploy/package.py` takes the package's version and permissions from it, and `host/Caddyfile` is the one Caddy template, used by `endlessmind setup`.
- `realm-py/` copies `realm/realm.js` and the `shared/` code it uses; change both together, and run `uv run pytest` in `realm-py/` (it compares the two with Deno).
- Protocol changes (formats, signing, the phrase-to-key recipe, the game server's calls, rules for realms and EntryPortals) must be reflected in [specs/PROTOCOL.md](specs/PROTOCOL.md). The phrase-to-key recipe must keep matching the published BIP39 and SLIP-0010 test vectors in `tests/keys_test.js`.
- Design decisions go in [specs/DESIGN.md](specs/DESIGN.md), using the terms in its "Words used here" section (realm, player, ID, secret phrase, proof, EntryPortal, record).
- Player-facing text uses plain words: secret phrase, player ID, proof, EntryPortal, record. Never key, signature or address of a key.
- Docs: plain language, no em or en dashes as punctuation, no hard-wrapped paragraphs, tables under 120 characters wide.
- Docs describe only what is so now: no history, no dropped alternatives, no "previously". Git keeps the history.
- Examples and demos are original work only (see "Original work only" in DESIGN.md).
