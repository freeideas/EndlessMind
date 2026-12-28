# Looking after Endless Mind

What a care run does here ([FrontDesk's care.md](../../FrontDesk/specs/care.md) is the order; this page is what is particular to this product). Written 2026-12-20. Not published on the site (`DOCS_NOT_PUBLISHED` in `deploy/site.py`).

## Chores

Once a week, Sunday.

1. **The sites answer.** Each of these gives 200: `https://endlessmind.com/`, `https://endlessmind.com/news/`, `https://portal.endlessmind.com/`, `https://relay.endlessmind.com/`, `https://eportal.relay.endlessmind.com/`, `https://relay.endlessmind.com/endlessmind/hosts.json`, and our three example games `https://ice-floe-shove.relay.endlessmind.com/`, `https://clown-sausage-hen-vessel.relay.endlessmind.com/` and `https://grandma-is-looking.relay.endlessmind.com/`. Check with `curl -s -o /dev/null -w '%{http_code}' <address>`.
2. **The services run.** `ssh ordinarydata.com 'systemctl is-active endless-host endless-clown endless-grandma endless-penguins endless-mice caddy visitlog-endlessmind.timer'` says `active` seven times.
3. **The server's checkout is not far behind.** `ssh ordinarydata.com 'cd ~/Desktop/prjx/EveryGame && git fetch -q && git diff --stat HEAD origin/main -- . ":!marketing" ":!news"'`. When it shows changes to `site/`, `portal/` or `shared/`, deploy them as [deploy/README.md](../deploy/README.md) says and check the live page; changes to `host/` or `examples/` also need `sudo systemctl restart endless-host endless-clown endless-grandma`. The checkout can be up to date while a service still runs older code, so also compare when each one started (`systemctl show endless-host endless-clown endless-grandma -p Id,ActiveEnterTimestamp`) with the last change to what it runs (`git log -3 --format='%h %cI %s' -- host shared realm examples`), and restart one that is older.

## Reports and messages

The sites have no report form and no contact address of their own. People reach the project through GitHub: `gh issue list --state open` and `gh pr list` in this repo (discussions are off). Mark an issue done by closing it with a comment saying what was done; a comment or a closed issue goes out to the public, so it needs the owner's yes unless it only says what was fixed.

## Errors

- The host and our example games: `ssh ordinarydata.com 'sudo journalctl -q -u endless-host -u endless-clown -u endless-grandma -u endless-penguins -u endless-mice --since "8 days ago" --no-pager | grep -iE "error|exception|uncaught|panic|warn" | tail -50'`. A game that is relayed again about every 15 minutes, with "Relaying ..." lines and nothing else, is most likely on a laptop that sleeps and wakes, not a fault of the relay.
- Caddy, for these sites: `ssh ordinarydata.com 'sudo journalctl -q -u caddy --since "8 days ago" --no-pager | grep -i endlessmind | grep "\"level\":\"error\"" | tail -20'`
- News publishing: `ssh ordinarydata.com 'journalctl -q -t endlessmind-news --since "8 days ago" --no-pager | grep -iv "is current\|nothing done\|nothing to do" | tail -20'`

## Wishes

## Done

- 2026-12-27: no open issues or PRs, all addresses answer 200, services run, no errors in the logs. Docs were out of date: the winget request waits on a Microsoft moderator, not on the owner (`PLAN.md`); the news cron line is installed (`deploy/README.md`). This page now also checks our two example games, and its news log command leaves out the "nothing to do" lines. `endless-host` and `endless-clown` had been running since before the 25 December change to `host/host.js` (more room for a busy game server's short-lived things): restarted both, and chore 3 now looks for this.
- 2026-12-20: no care page yet; wrote this one, kept it off the published docs. No open issues or PRs, all six addresses answer 200, the three services run, no errors in the host, Caddy or news logs over 8 days. The server checkout is behind only by `deno.json` (version) and a marketing note, so nothing to deploy.
