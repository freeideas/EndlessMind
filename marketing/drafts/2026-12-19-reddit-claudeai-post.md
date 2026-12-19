I built Endless Mind with Claude Code: a free relay that gives the game Claude makes on your computer a link your friends can open

I built Endless Mind, a free, open source program that puts a game running on your own computer at a public link, so friends can play it from a phone or laptop. I built it with Claude Code, and it is also made for Claude Code to use.

What it does: you paste one sentence into Claude Code ("Make me a small game that my friends and I can play together, using Endless Mind (https://EndlessMind.com/agents). I want a link I can send them."). Claude reads that page, writes the game, starts it through the endlessmind program, and gives you a link like coffee-path-plate-goose.relay.endlessmind.com. Players need no install and no account. A player who wants to keep a name and score signs in by scanning a code with their phone; their identity is a 24-word phrase that never leaves the phone.

How Claude Code helped build it:

- I worked out the design with Claude first (a host program anyone can run, sign-in by phone, signed records), and wrote it down in specs/DESIGN.md and specs/PROTOCOL.md. Claude Code wrote nearly all of the code from those: about 20,000 lines of JavaScript on Deno, a Python copy of the realm library, and a small example game in Rust compiled to WebAssembly, over about 300 commits since September.
- The repo's AGENTS.md (CLAUDE.md just points to it) holds the rules Claude follows in every session: plain JavaScript with no build step, run `deno task check`, `deno task test` and `deno task browser` before every commit, and update PROTOCOL.md with any protocol change.
- PLAN.md lists what is left to do; Claude Code takes a step, builds it, and deletes the step when the checks pass.
- The test that mattered most: Claude Code wrote Playwright tests that run the whole loop in real browsers (start a game, open the link, scan in with a second browser acting as the phone, sign in). The key derivation is checked against the published BIP39 and SLIP-0010 test vectors, because a mistake there would silently give people different identities.
- The page Claude reads when you use it (EndlessMind.com/agents) was written for an AI reader, and tested by giving the sentence above to a fresh coding agent on clean Linux, Windows and macOS machines and fixing whatever it tripped on (for example, it now fetches the release archive itself, with no admin rights).

Free to try: install with `brew install freeideas/tap/endlessmind` (macOS), the .deb or the Windows zip from the GitHub releases, or just paste the sentence into Claude Code and it fetches the program itself. MIT or Apache 2.0. It also works with Codex and OpenCode.

Limits: the link works while your computer is on and the program runs; to keep a game up for good you run the same program on a server.

https://EndlessMind.com/?s=r-claudeai
