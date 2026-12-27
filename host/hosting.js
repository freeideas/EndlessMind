// A host: one web server that does every job. At its main address it keeps a resident game; it is a
// relay for games on other computers, each at a name of its own under the main one; and it serves a
// spare EntryPortal at a name that serves nothing else. See host/README.md.
//
//   const host = await runHost({ base: "https://myvps.example/", game: "examples/maze" });
//
//   https://myvps.example/                          the resident game
//   https://eportal.myvps.example/                  the EntryPortal
//   https://coffee-path-plate-goose.myvps.example/  each release it runs, and each relayed game, at the
//                                                   site name made from its ID; at <ID>.myvps.example too
//
// It also hands the releases it runs, its resident game's among them, to any host that asks, and takes
// part in finding: it publishes a card of its own and the hosts it knows (see hosts.js). Under its main
// address it serves a board of the games the known hosts run (see board.js), and it can load the most
// wished-for of them by itself (see demand.js). Each realm it runs follows that realm's newest release.

import { join } from "node:path";
import { isId } from "../shared/keys.js";
import { DEFAULT_PORTAL, openRealm } from "../realm/realm.js";
import { openBoard } from "./board.js";
import { openDemand } from "./demand.js";
import { openGame } from "./host.js";
import { openHosts } from "./hosts.js";
import { openRelay, openSiteNames, page, readRefused, refuse, refusedFile, relayedBase, toSiteName } from "./relay.js";
import { findRelease, newerRelease, removeRelease, serveRelease } from "./release.js";

const PORTAL_NAME = "eportal"; // the EntryPortal's name under the host's own
const PORTAL_FILES = new URL("../portal/", import.meta.url);
const ROUND_MS = 10 * 60 * 1000; // how often a host that loads games by itself chooses again
const MISSING_MS = 60 * 1000; // how soon a host looks again for a named realm that no known host offered
const REFUSED_MS = 2000; // how often a host looks whether its admin refused another ID

/**
 * The EntryPortal's published files, exactly as they are in portal/: the page that forwards to the
 * newest version, and each version with its fingerprints. Nothing else is ever served at its name,
 * since any other page there could use the keys players keep with it.
 * @param {Request} request
 */
async function portalFile(request) {
  const m = new URL(request.url).pathname.match(/^\/(v[0-9]+\.[0-9]+)?(\/?)(index\.html|SHA256SUMS)?$/);
  const get = request.method === "GET" || request.method === "HEAD";
  if (!m || !get || (m[1] && !m[2])) return new Response("Not found", { status: 404 });
  const name = (m[1] ? m[1] + "/" : "") + (m[3] ?? "index.html");
  try {
    return new Response(await Deno.readFile(new URL(name, PORTAL_FILES)), {
      headers: {
        "content-type": name.endsWith(".html") ? "text/html; charset=utf-8" : "text/plain; charset=utf-8",
        "cache-control": "no-cache",
        // No other page may show this one inside itself.
        "content-security-policy": "frame-ancestors 'none'",
        "x-frame-options": "DENY",
        "x-content-type-options": "nosniff",
        "referrer-policy": "no-referrer",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}

/**
 * @param {{
 *   base: string,
 *   game?: string,
 *   port?: number,
 *   hostname?: string,
 *   data?: string,
 *   portal?: string,
 *   relay?: boolean | string[],
 *   entryPortal?: boolean,
 *   games?: number,
 *   store?: string,
 *   load?: string[],
 *   auto?: number,
 *   trust?: string[],
 *   hosts?: string[],
 *   log?: (text: string) => void,
 *   now?: () => number,
 * }} options
 * `base` is the host's main address, a site's root; every name under it must lead here too. `game` is
 * the resident game's folder, and `data` and `portal` are that game's, as in runGame. `relay` is who
 * is relayed: anyone unless false (nobody) or a list of the only IDs to relay; IDs in the store's
 * refused.txt never are. `entryPortal` is on unless false. `games` is how many games are relayed at once. `load` lists the
 * IDs of realms to run, each from its newest release in `store` or, if there is none there, the newest
 * a known host offers. `store` is the folder where this host keeps releases, their data, the hosts it
 * knows and its own secret phrase. `auto` is how many more games the host loads by itself, the most wished-for first:
 * none unless given. `trust` lists the IDs of realms and hosts whose records it trusts besides its own:
 * on its board, a player counts only with play on record signed by one of them. `hosts` lists the addresses of the hosts to start finding others
 * from. `now` is the clock the board reads lists by.
 */
export async function runHost(options) {
  const own = new URL(options.base);
  if (own.pathname !== "/" || own.search || own.hash) throw new Error("A host's address is a site's root, such as https://myvps.example/");
  const log = options.log ?? ((text) => console.log(text));
  const portalHost = `${PORTAL_NAME}.${own.host}`;
  const entryPortal = options.entryPortal === false ? null : `${own.protocol}//${portalHost}/`;
  const store = options.store ?? ".endlessmind";
  await Deno.mkdir(store, { recursive: true });
  const auto = options.auto ?? 0;
  if (!Number.isInteger(auto) || auto < 0) throw new Error("How many games a host loads by itself is a whole number, 0 or more.");
  for (const id of options.trust ?? []) if (!isId(id)) throw new Error(`${id} is not the ID of a realm or a host.`);
  const only = Array.isArray(options.relay) ? new Set(options.relay) : null;
  for (const id of only ?? []) if (!isId(id)) throw new Error(`${id} is not the ID of a game to relay.`);
  let refused = await readRefused(store);
  for (const id of options.load ?? []) if (!isId(id)) throw new Error(`${id} is not the ID of a realm.`);
  // Each game here, run or relayed, is at the site name made from its ID; the first ID given a name holds it.
  const names = await openSiteNames(store);
  /** The ID of the game at a name under the host's own: the name's holder, or the ID that is the name. @param {string} label */
  const idAt = (label) => (isId(label) ? label : names.holder(label) ?? "");

  const hosts = await openHosts({
    store,
    start: options.hosts,
    address: own.href,
    log,
    offers: () => ({ relay: !!relay && !only, portal: entryPortal, runs: runs(), relays: games().map((id) => ({ id, play: relay?.address(id) ?? relayedBase(own.href, id) })) }),
  });

  /** The releases run here, by the ID of each one's realm. @type {Map<string, { release: import("./release.js").Release, game: Awaited<ReturnType<typeof openGame>> }>} */
  const hosted = new Map();
  const boardUrl = new URL("endlessmind/board", own).href;

  /**
   * Run a release at the site name made from its realm's ID (or, if another ID holds those words here,
   * at the realm's ID), in place of any other release of that realm.
   * @param {import("./release.js").Release} release
   */
  async function open(release) {
    await close(release.realm);
    const game = await openGame({
      release,
      board: boardUrl,
      base: relayedBase(own.href, (await names.claim(release.realm)) ?? release.realm),
      data: join(store, "games", release.realm),
      secretFile: join(store, "host-secret.txt"),
      portal: options.portal,
      log,
    });
    hosted.set(release.realm, { release, game });
    hosts.changed();
  }
  /** Stop the release run at a realm's name, if there is one. @param {string} realm */
  async function close(realm) {
    const running = hosted.get(realm);
    if (!hosted.delete(realm)) return;
    hosts.changed();
    await running?.game.stop();
  }
  /** Stop the release run at a realm's name and take it out of the store. @param {string} realm */
  async function drop(realm) {
    const running = hosted.get(realm);
    await close(realm);
    if (running) await removeRelease(store, running.release.id);
  }
  /** The realms the admin named, which run whatever is wished. */
  const named = options.load ?? [];
  /** Named realms not running yet, since no known host offered a release of one: looked for again every minute. */
  const missing = new Set(named);
  /** Run each named realm that is not running yet, if a release of it can be had now. Returns whether any started. */
  async function fetchMissing() {
    let started = false;
    for (const realm of [...missing]) {
      try {
        await open(await findRelease({ store, realm, hosts }));
        missing.delete(realm);
        started = true;
        log(`Realm ${realm} runs at ${hosted.get(realm)?.game.base}`);
      } catch (error) {
        log(`Realm ${realm} does not run yet: ${error instanceof Error ? error.message : error} Looking again in a minute.`);
      }
    }
    return started;
  }

  /** Releases found to be no newer than the one running, or not their realm's: never fetched again. @type {Set<string>} */
  const passed = new Set();
  /** Move each realm run here to a newer release, if a known host offers one. Returns whether any moved. */
  async function follow() {
    let moved = false;
    for (const [realm, { release }] of [...hosted]) {
      const newer = await newerRelease({ store, than: release, hosts, passed });
      if (!newer || hosted.get(realm)?.release !== release) continue;
      try {
        await open(newer);
      } catch (error) {
        log(`A newer release of ${newer.note.card.name} (${newer.id}) did not start, so ${release.id} runs on. ${error instanceof Error ? error.message : error}`);
        passed.add(newer.id);
        await removeRelease(store, newer.id);
        await open(release);
        continue;
      }
      passed.add(release.id);
      await removeRelease(store, release.id);
      moved = true;
      log(`${newer.note.card.name} has a newer release: ${newer.id} runs in place of ${release.id}. What its players saved is kept.`);
    }
    return moved;
  }

  const relay = options.relay === false ? null : openRelay({
    base: own.href,
    names,
    games: options.games,
    allowed: (id) => !refused.has(id) && (!only || only.has(id)),
    taken: (id) => hosted.has(id),
    changed: hosts.changed,
    log,
  });
  // The admin refuses an ID with `endlessmind refuse`, from another process: the file is looked at
  // every few seconds, and a game refused there is dropped at once.
  let refusedAt = await Deno.stat(refusedFile(store)).then((info) => info.mtime?.getTime() ?? 0, () => 0);
  let looking = false;
  const watching = setInterval(async () => {
    if (looking) return;
    looking = true;
    try {
      const at = await Deno.stat(refusedFile(store)).then((info) => info.mtime?.getTime() ?? 0, () => 0);
      if (at === refusedAt) return;
      refusedAt = at;
      refused = await readRefused(store);
      relay?.recheck();
    } catch (error) {
      log(`The list of refused IDs could not be read. ${error instanceof Error ? error.message : error}`);
    } finally {
      looking = false;
    }
  }, REFUSED_MS);
  // The resident game is packed as it starts, so that others can host it from its ID.
  const resident = options.game ? await openGame({ folder: options.game, base: own.href, board: boardUrl, data: options.data, portal: options.portal, store, log }) : null;

  /** What this host's card says it runs: the resident game, then each release. @returns {import("./hosts.js").Run[]} */
  const runs = () => [
    ...(resident?.release ? [{ realm: resident.realm.id, release: resident.release.id, time: resident.release.note.time, name: resident.realm.card.name, play: own.href }] : []),
    ...[...hosted.values()].map(({ release, game }) => ({ realm: release.realm, release: release.id, time: release.note.time, name: release.note.card.name, play: game.base })),
  ];
  const games = () => relay?.games() ?? [];

  // Players sign in at the main address to wish for a game: in the resident game's realm or, with no
  // resident game, in a realm the host opens there under its own ID.
  const lobby = resident ? null : await openRealm({
    base: own.href,
    portal: options.portal ?? DEFAULT_PORTAL,
    secretFile: join(store, "host-secret.txt"),
    dataFile: join(store, "host-realm-data.json"),
    card: { name: own.host, description: "An Endless Mind host: it runs games for anyone to play." },
  });
  const board = openBoard({
    hosts,
    realm: resident?.realm ?? /** @type {import("../realm/realm.js").Realm} */ (lobby),
    games: () => [...hosted.values()].map(({ game }) => game.realm),
    trust: [/** @type {string} */ (hosts.id), ...(resident ? [resident.realm.id] : []), ...(options.trust ?? [])],
    now: options.now,
  });
  const demand = await openDemand({
    store,
    auto,
    board,
    hosts,
    fixed: () => [...named, ...(resident ? [resident.realm.id] : [])],
    taken: (realm) => hosted.has(realm) || games().includes(realm),
    find: (realm) => findRelease({ store, realm, hosts }),
    open,
    close: drop,
    log,
  });

  const server = Deno.serve({ port: options.port ?? 8000, hostname: options.hostname ?? "127.0.0.1", onListen() {} }, (request) => {
    const host = (request.headers.get("host") ?? "").toLowerCase();
    // The web server in front asks, at this computer's own address, whether a name is one of this
    // host's before it gets a certificate for it.
    if (host !== own.host && !host.endsWith("." + own.host)) {
      const url = new URL(request.url);
      if (url.pathname !== "/endlessmind/known") return new Response("Not found", { status: 404 });
      const name = (url.searchParams.get("domain") ?? "").toLowerCase();
      const under = name.endsWith("." + own.hostname) ? name.slice(0, -own.hostname.length - 1) : "";
      const known = name === own.hostname || (entryPortal && under === PORTAL_NAME) || hosted.has(idAt(under)) || games().includes(idAt(under));
      return new Response(known ? "yes" : "no", { status: known ? 200 : 404 });
    }
    // The EntryPortal's name comes first, so that nothing else can ever answer there.
    if (host === portalHost) return entryPortal ? portalFile(request) : new Response("Not found", { status: 404 });
    const label = host === own.host ? "" : host.slice(0, -own.host.length - 1);
    const game = label ? hosted.get(idAt(label)) : null;
    if (game) {
      // At the realm's long address, a browser is sent on to its site name.
      const elsewhere = label !== game.game.base.slice(own.protocol.length + 2).split(".")[0] ? toSiteName(request, game.game.base) : null;
      return elsewhere ?? game.game.handle(request);
    }
    const relayed = relay?.handle(request);
    if (relayed) return relayed;
    if (host !== own.host) return page("Nothing is at this name", "This host has no game here.", 404);
    const finding = hosts.handle(request) ?? board.handle(request);
    if (finding) return finding;
    if (new URL(request.url).pathname.startsWith("/endlessmind/release/")) {
      return serveRelease(store, runs().map((run) => run.release), request).then((answer) => answer ?? new Response("Not found", { status: 404 }));
    }
    if (resident) return resident.handle(request);
    return /** @type {import("../realm/realm.js").Realm} */ (lobby).handle(request).then((answer) => {
      if (answer) return answer;
      if (new URL(request.url).pathname !== "/") return new Response("Not found", { status: 404 });
      return page("An Endless Mind host", `This computer runs games for anyone to play. <a href="endlessmind/board">See the games</a>.`, 200);
    });
  });

  // Now that this host answers at its address, the hosts it knows are told of it.
  await hosts.refresh();
  // A named realm whose release no host offers now, such as a game relayed through this very host
  // that has not come back since it restarted, must not keep the rest from running: it is looked for again.
  if (await fetchMissing()) await hosts.refresh();

  /** Choose again which games to run by demand, move each realm to its newest release, and tell the known hosts if that changed anything. */
  async function round() {
    const chose = auto > 0 || demand.loaded().length ? await demand.round() : false;
    if ((await follow()) || chose) await hosts.refresh();
  }
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let next;
  let stopped = false;
  /** Choose now, then again in ten minutes and a little: hosts that all chose at one moment would all choose alike. */
  async function rounds() {
    await round().catch((error) => log(`This round of choosing games did not finish. ${error instanceof Error ? error.message : error}`));
    if (!stopped) next = setTimeout(rounds, ROUND_MS * (1 + Math.random() / 10));
  }
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let retry;
  /** Until every named realm runs, look for the missing ones every minute. */
  function lookAgain() {
    if (stopped || !missing.size) return;
    retry = setTimeout(async () => {
      if (await fetchMissing().catch(() => false)) await hosts.refresh().catch(() => {});
      lookAgain();
    }, MISSING_MS);
  }
  lookAgain();
  if (auto > 0 || named.length || hosted.size) await rounds();

  return {
    base: own.href,
    /** The resident game's realm, if there is one. */
    realm: resident?.realm ?? null,
    /** The resident game's release, which others can host from its ID. */
    release: resident?.release ?? null,
    /** Finding: this host's own card, and the hosts it knows. See hosts.js. */
    hosts,
    /** The board: the games the known hosts run, and the play and wishes on record for each. See board.js. */
    board,
    /** Choose again which games to run by demand, and move each realm run here to its newest release. */
    round,
    /** The IDs of the realms this host loaded by itself. */
    loaded: demand.loaded,
    /** The releases run here: each one's ID, its realm, and where it is played. */
    hosted: () => [...hosted.values()].map(({ release, game }) => ({ id: release.id, realm: release.realm, name: release.note.card.name, base: game.base })),
    /** The address of the EntryPortal served here, or null. */
    entryPortal,
    /** The IDs of the realms relayed now. */
    games,
    /** Never relay an ID again, and drop it now if it is relayed. @param {string} id */
    async refuse(id) {
      await refuse(store, id);
      refused = await readRefused(store);
      relay?.recheck();
    },
    async stop() {
      stopped = true;
      clearInterval(watching);
      clearTimeout(next);
      clearTimeout(retry);
      await demand.stop();
      await board.stop();
      await hosts.stop();
      relay?.stop();
      await resident?.stop();
      for (const { game } of hosted.values()) await game.stop();
      await server.shutdown();
    },
  };
}
