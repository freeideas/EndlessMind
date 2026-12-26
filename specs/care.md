# Looking after Endless Mind

What a care run does here ([FrontDesk's care.md](../../FrontDesk/specs/care.md) is the order; this page is what is particular to this product). Written 2026-12-20. Not published on the site (`DOCS_NOT_PUBLISHED` in `deploy/site.py`).

## Chores

Once a week, Monday.

1. **The sites answer.** Each of these gives 200: `https://endlessmind.com/`, `https://endlessmind.com/news/`, `https://portal.endlessmind.com/`, `https://relay.endlessmind.com/`, `https://eportal.relay.endlessmind.com/`, `https://relay.endlessmind.com/endlessmind/hosts.json`. Check with `curl -s -o /dev/null -w '%{http_code}' <address>`.
2. **The services run.** `ssh ordinarydata.com 'systemctl is-active endless-host caddy visitlog-endlessmind.timer'` says `active` three times.
3. **The server's checkout is not far behind.** `ssh ordinarydata.com 'cd ~/Desktop/prjx/EveryGame && git fetch -q && git diff --stat HEAD origin/main -- . ":!marketing" ":!news"'`. When it shows changes to `site/`, `portal/` or `shared/`, deploy them as [deploy/README.md](../deploy/README.md) says and check the live page; changes to `host/` or `examples/` also need `sudo systemctl restart endless-host`.

## Reports and messages

The sites have no report form and no contact address of their own. People reach the project through GitHub: `gh issue list --state open` and `gh pr list` in this repo (discussions are off). Mark an issue done by closing it with a comment saying what was done; a comment or a closed issue goes out to the public, so it needs the owner's yes unless it only says what was fixed.

## Errors

- The host: `ssh ordinarydata.com 'sudo journalctl -q -u endless-host --since "8 days ago" --no-pager | grep -iE "error|exception|uncaught|panic|warn" | tail -50'`
- Caddy, for these sites: `ssh ordinarydata.com 'sudo journalctl -q -u caddy --since "8 days ago" --no-pager | grep -i endlessmind | grep "\"level\":\"error\"" | tail -20'`
- News publishing: `ssh ordinarydata.com 'journalctl -q -t endlessmind-news --since "8 days ago" --no-pager | grep -iv "is current\|nothing done" | tail -20'`

## Wishes

## Done

- 2026-12-20: no care page yet; wrote this one, kept it off the published docs. No open issues or PRs, all six addresses answer 200, the three services run, no errors in the host, Caddy or news logs over 8 days. The server checkout is behind only by `deno.json` (version) and a marketing note, so nothing to deploy.
