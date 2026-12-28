# Deploying endlessmind.com

`site/` is published to `~/domains/endlessmind.com/` and `portal/` to `~/domains/portal.endlessmind.com/` on ordinarydata, which Caddy serves for those names: in the checkout there (`~/Desktop/prjx/EveryGame`), `git pull --ff-only && uv run deploy/site.py`. To publish a new EntryPortal version alone, leaving endlessmind.com as it is, add `--portal-only`. It also writes `docs/` from `specs/`. See `site/README.md` and `portal/README.md`.

DNS for endlessmind.com is on Cloudflare.

## News pieces

NewsDesk pushes each news piece as one file in `news/` ([news/README.md](../news/README.md), [site/README.md](../site/README.md#news)). The checkout on ordinarydata brings them in and publishes them by itself, with `deploy/pull_news.py` run by cron every 5 minutes: it fetches, and if every commit between the checkout's HEAD and `origin/main` changes only files under `news/`, it fast-forwards. If any of those commits touches anything else (a marketing note, a page not published yet), it brings in only the `news/` folder as `origin/main` has it and leaves the rest for the normal deploy above, whose pull passes over the news files already there. Then, if `news/` is not what the published site was made from (`deploy/site.py` leaves a fingerprint of the pieces in `news/.published` in the web folder, which Caddy never serves), it runs `deploy/site.py`, so a new piece shows and a deleted one goes. It prints a line for each step and exits 1 only when something failed. Checked by `tests/news_test.js`.

The cron line, for `crontab -e` as `ace` on ordinarydata (each run's lines go to the system journal, read with `journalctl -t endlessmind-news`):

```
*/5 * * * * cd /home/ace/Desktop/prjx/EveryGame && /home/ace/.local/bin/uv run -q deploy/pull_news.py 2>&1 | logger -t endlessmind-news
```

## The host

One host runs at `https://relay.endlessmind.com/` as the systemd unit in [endless-host.service](endless-host.service), which says how to install it. After `git pull --ff-only`, `sudo systemctl restart endless-host`; relayed games reconnect by themselves.

| Name                                | What is there                                              |
| ----------------------------------- | ---------------------------------------------------------- |
| `relay.endlessmind.com`             | Endless Maze, the resident game                            |
| `eportal.relay.endlessmind.com`     | An EntryPortal                                             |
| `<site name>.relay.endlessmind.com` | Each game run somewhere with `--relay` that it relays      |
| `<ID>.relay.endlessmind.com`        | The same game at its long address, which sends browsers on |

Our example game Clown Sausage Hen Vessel runs beside it as [endless-clown.service](endless-clown.service), through the relay like any maker's game, at https://clown-sausage-hen-vessel.relay.endlessmind.com/. Its link depends on `examples/clown/.data/realm-secret.txt` in that checkout (ignored by Git), so keep that file.

Our example game Grandma Is Looking runs the same way as [endless-grandma.service](endless-grandma.service), at https://grandma-is-looking.relay.endlessmind.com/. The name is `link` in its `card.json`, held for the realm in `examples/grandma/.data/realm-secret.txt` in that checkout (ignored by Git), so keep that file.

Our example game Ice Floe Shove runs the same way as [endless-penguins.service](endless-penguins.service), at https://ice-floe-shove.relay.endlessmind.com/. The name is `link` in its `card.json`, held for the realm in `examples/penguins/.data/realm-secret.txt` in that checkout (ignored by Git), so keep that file.

Our example game Two Mice, One Cheese runs the same way as [endless-mice.service](endless-mice.service), at https://two-mice-one-cheese.relay.endlessmind.com/. The name is `link` in its `card.json`, held for the realm in `examples/mice/.data/realm-secret.txt` in that checkout (ignored by Git), so keep that file.

- **Names.** Cloudflare has two records, `relay.endlessmind.com` and `*.relay.endlessmind.com`, both pointing straight at ordinarydata. `maze.endlessmind.com` and `garden.endlessmind.com` forward to the host.
- **Certificate.** One certificate covers both names, so a new game never waits for one, at its site name or its long address. Certbot gets and renews it by proving control of the names through Cloudflare, with the token in `/etc/letsencrypt/cloudflare.ini` (`certbot certonly --dns-cloudflare --dns-cloudflare-credentials /etc/letsencrypt/cloudflare.ini --cert-name relay.endlessmind.com -d relay.endlessmind.com -d '*.relay.endlessmind.com'`). After each renewal, [relay-certificate-hook.sh](relay-certificate-hook.sh), installed as `/etc/letsencrypt/renewal-hooks/deploy/endless-relay.sh`, copies it to `/etc/caddy/certs/` and reloads Caddy.
- **Caddy.** A site of its own in `/etc/caddy/Caddyfile` for the two names uses that certificate and passes everything to `127.0.0.1:8790`.
- **Finding.** Its address is in `host/starting-hosts.json`, where every host program starts looking, so its list of known hosts, `https://relay.endlessmind.com/endlessmind/hosts.json`, is where a new host first learns of the others.
- **What to keep.** `.endlessmind/site-names.txt` says which ID holds each site name; losing it would let the next ID with the same words take a game's name. The maze's secret phrase, its realm identity, exists only in `examples/maze/.data/realm-secret.txt` in the checkout on ordinarydata (ignored by Git). The host's own data, its secret phrase and the hosts it knows among it, is in `.endlessmind/` there. Copy the phrase somewhere safe if the realm should outlive that machine.

## The package

`uv run deploy/package.py` builds everything into `dist/` (ignored by Git) and publishes nothing. Each package's copy of `host/starting-hosts.json` also names up to 20 hosts that the ones listed there know at the time, so a package does not depend on any one host. The version is `version` in `deno.json`; the pinned Deno is `DENO_VERSION` in the script, and every Deno it downloads is checked against the SHA-256 Deno publishes. Building for Windows compiles its launcher, so it needs `deno` on the computer that builds.

| File in `dist/`                                  | What it is                                             |
| ------------------------------------------------ | ------------------------------------------------------ |
| `endlessmind-<version>-<target>.tar.gz` / `.zip` | Deno, the repository's code and a launcher, per system |
| `endlessmind_<version>_amd64.deb` / `_arm64.deb` | The same for apt, under `/usr/lib/endlessmind`         |
| `endlessmind.rb`                                 | The Homebrew formula                                   |
| `PKGBUILD`                                       | The Arch package                                       |
| `winget/`                                        | The three winget manifest files                        |

The targets are `macos-arm64`, `macos-x64`, `linux-x64`, `linux-arm64` and `windows-x64`. The formula, `PKGBUILD` and manifest are written when all five are built, and each names its archive's address under `https://github.com/freeideas/EndlessMind/releases/download/v<version>/` and its SHA-256.

To publish a version:

1. Raise `version` in `deno.json`, commit and push, and run `uv run deploy/package.py`. Publish exactly this build, so the checksums in the formula and manifests match the files.
2. Make a release named `v<version>` at that commit on the repository's GitHub page (`gh release create`) and attach the archives, the `.deb` files, `PKGBUILD` and `endlessmind.rb`.
3. Homebrew: replace `Formula/endlessmind.rb` in [freeideas/homebrew-tap](https://github.com/freeideas/homebrew-tap) with `endlessmind.rb` and push. Check with `brew upgrade endlessmind` (or `brew install freeideas/tap/endlessmind`) and `brew test endlessmind`.
4. Arch: the `PKGBUILD` attached to the release is the Arch package; people download it and run `makepkg -si` in its folder. It is not in the AUR, which needs an account.
5. winget: copy `winget/` to `manifests/f/FreeIdeas/EndlessMind/<version>/` in the fork [freeideas/winget-pkgs](https://github.com/freeideas/winget-pkgs), check it on Windows with `winget validate --manifest <folder>` and `winget install --manifest <folder>`, and open a pull request to `microsoft/winget-pkgs` following its template. Microsoft reviews it before `winget install FreeIdeas.EndlessMind` works.
6. apt: the `.deb` is installed from the release page; a package repository for `apt update` is not set up.
