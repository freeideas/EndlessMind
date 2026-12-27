// The relay: how players reach a game that runs on a computer they cannot connect to, such as its
// maker's computer at home. The maker's host program dials out to a relay and proves which realm it is;
// the relay then gives the game a site of its own, named with the words made from that ID
// (`coffee-path-plate-goose.<the relay's name>`), and passes every request and every display's line for
// that site down the connection the maker opened. The game answers at `<ID>.<the relay's name>` too.
// See "Relays" and "Site names" in specs/PROTOCOL.md.
//
//   openRelay({ base })  the relay's side, used by a host (see hosting.js)
//   dial({ relay, ... }) the game's side, used by openGame
//
// A relay serves strangers' pages under its owner's name, so its admin decides who is relayed, and can
// refuse an ID for good: `refuse` writes it to the store's refused.txt, which a running host rereads.

import { join } from "node:path";
import { hex, isId } from "../shared/keys.js";
import { isSiteWords, siteWords } from "../shared/names.js";
import { addSignature, isComplete } from "../shared/signed.js";

const CHUNK = 32 * 1024; // an answer's body travels in pieces of this many bytes
const MAX_BODY = 1024 * 1024; // the longest body a relay passes on from a player
const MAX_MESSAGE = 64 * 1024; // the longest message on a display's line, in characters
const MAX_OPEN = 200; // how many requests and lines one game may have open at once
const ANSWER_MS = 60 * 1000; // how long a relay waits for a game to start answering a request
const BUFFER = 1024 * 1024; // the game waits while this many bytes are still on their way to the relay
const CHECK_MS = 20 * 1000; // how often a game with a quiet connection asks whether the relay still hears it
const NAMES_EACH = 3; // how many chosen names one game holds: the one it uses, and the last ones before it, which lead there
const NAME_MS = 180 * 24 * 60 * 60 * 1000; // a chosen name whose game has not been here for this long goes to whoever asks next
const QUIET_MS = 45 * 1000; // a connection that has heard nothing for this long is taken for dead and dialed again

/** Headers that belong to one connection and are never passed on. */
const OWN = new Set(["connection", "keep-alive", "transfer-encoding", "upgrade", "host", "content-length", "te", "trailer"]);

/** @param {Headers} headers @returns {[string, string][]} */
const passable = (headers) => [...headers].filter(([name]) => !OWN.has(name) && !name.startsWith("sec-websocket-") && !name.startsWith("proxy-"));

/** @param {Uint8Array} bytes */
function toBase64(bytes) {
  let text = "";
  for (let i = 0; i < bytes.length; i += 8192) text += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(text);
}

/** @param {string} text */
const fromBase64 = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

/** The file in a host's store that lists the IDs it never relays, one per line. @param {string} store */
export const refusedFile = (store) => join(store, "refused.txt");

/** The IDs a host never relays. @param {string} store @returns {Promise<Set<string>>} */
export async function readRefused(store) {
  try {
    const text = await Deno.readTextFile(refusedFile(store));
    return new Set(text.split("\n").map((line) => line.replace(/#.*/, "").trim()).filter(isId));
  } catch (error) {
    if (error instanceof Deno.errors.NotFound) return new Set();
    throw error;
  }
}

/**
 * Never relay an ID again. A host running on this store drops it at once if it relays it now.
 * @param {string} store @param {string} id
 */
export async function refuse(store, id) {
  if (!isId(id)) throw new Error(`${id} is not an ID.`);
  if ((await readRefused(store)).has(id)) return;
  await Deno.mkdir(store, { recursive: true });
  await Deno.writeTextFile(refusedFile(store), `${id} # refused ${new Date().toISOString()}\n`, { append: true });
}

/** A plain page of the host program's own. @param {string} title @param {string} text @param {number} status */
export function page(title, text, status) {
  const html = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${title}</title>` +
    `<body style="font: 1.1rem system-ui, sans-serif; max-width: 34rem; margin: 3rem auto; padding: 0 1rem; overflow-wrap: anywhere"><h1>${title}</h1><p>${text}</p>`;
  return new Response(html, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}

/**
 * An address under a relay's or a host's name: a site of its own for one game.
 * @param {string} relay the relay's address, such as "https://relay.example/"
 * @param {string} name the game's ID, or its site name (see siteWords)
 */
export function relayedBase(relay, name) {
  const url = new URL(relay);
  if (url.pathname !== "/" || url.search || url.hash) throw new Error("A relay's address is a site's root, such as https://relay.example/");
  return `${url.protocol}//${name}.${url.host}/`;
}

/**
 * A game's address at its site name under a relay's or a host's name, such as
 * "https://coffee-path-plate-goose.relay.example/".
 * @param {string} relay @param {string} id the game's ID
 */
export const siteBase = async (relay, id) => relayedBase(relay, await siteWords(id));

/** The file in a host's store that says which ID holds each site name there. @param {string} store */
export const siteNamesFile = (store) => join(store, "site-names.txt");

/** The file in a host's store that says which ID holds each chosen name there. @param {string} store */
export const chosenNamesFile = (store) => join(store, "chosen-names.json");

/** Names that could pass for the relay's own pages, or for the EntryPortal. */
const RESERVED = new Set("admin api board help host hosts login mail portal relay signin sign-in support www".split(" "));
const RESERVED_PART = /endless-?mind|entry-?portal|eportal/;

/**
 * Why a maker cannot have a name for their game's link, in words for the maker; or "" if they can.
 * @param {unknown} name
 */
export function whyNotName(name) {
  if (typeof name !== "string" || !/^[a-z](?:-?[a-z0-9])+$/.test(name) || name.length < 3 || name.length > 40) {
    return "it needs 3 to 40 small letters, digits and single hyphens, starting with a letter and not ending with a hyphen";
  }
  if (isSiteWords(name)) return "it could be the four words of another game";
  if (RESERVED.has(name) || RESERVED_PART.test(name)) return "that name is kept for the relay itself";
  return "";
}

/**
 * @typedef {{
 *   claim(id: string): Promise<string | null>,
 *   choose(id: string, name: string, still: (holder: string) => boolean | undefined): Promise<boolean>,
 *   seen(id: string): Promise<void>,
 *   holder(name: string): string | undefined,
 *   of(id: string): string | undefined,
 * }} SiteNames
 * Which ID holds each name at one host: its site name, for good, and the names its maker chose.
 */

/**
 * The site names a host has given. A game's site name is the words made from its ID, but two IDs can
 * make the same words, so the first ID given a name here holds it for good, and a later one with the
 * same words is given only its long address, `<ID>.<the host's name>`. With a store, the names are kept
 * in its site-names.txt, one "words ID" per line, so they outlive a restart. The names makers chose
 * are kept beside it, in chosen-names.json, each with its ID and when that game was last here.
 * @param {string} [store]
 * @returns {Promise<SiteNames>}
 */
export async function openSiteNames(store) {
  const file = store ? siteNamesFile(store) : null;
  /** The ID holding each name. @type {Map<string, string>} */
  const holders = new Map();
  /** The name each ID holds. @type {Map<string, string>} */
  const names = new Map();
  /** @param {string} name @param {string} id */
  const hold = (name, id) => {
    if (holders.has(name) || names.has(id)) return;
    holders.set(name, id);
    names.set(id, name);
  };
  if (file) {
    try {
      for (const line of (await Deno.readTextFile(file)).split("\n")) {
        const [name, id] = line.trim().split(" ");
        if (name && isSiteWords(name) && isId(id)) hold(name, id);
      }
    } catch (error) {
      if (!(error instanceof Deno.errors.NotFound)) throw error;
    }
  }
  /** The chosen names, each game's newest last. @type {Map<string, { id: string, seen: number }>} */
  const chosen = new Map();
  if (store) {
    try {
      for (const [name, { id, seen }] of Object.entries(JSON.parse(await Deno.readTextFile(chosenNamesFile(store))))) {
        if (!whyNotName(name) && isId(id) && Number.isFinite(seen)) chosen.set(name, { id, seen });
      }
    } catch (error) {
      if (!(error instanceof Deno.errors.NotFound)) throw error;
    }
  }
  let writing = Promise.resolve();
  const keepChosen = () => (writing = writing.catch(() => {}).then(async () => {
    if (!store) return;
    await Deno.mkdir(store, { recursive: true });
    await Deno.writeTextFile(chosenNamesFile(store) + ".new", JSON.stringify(Object.fromEntries(chosen), null, 1) + "\n");
    await Deno.rename(chosenNamesFile(store) + ".new", chosenNamesFile(store));
  }));
  return {
    /**
     * Give a name its maker chose to `id`, unless another game holds it. Returns whether `id` has it.
     * `still` says of the holder that it is here now (true) or barred from here (false).
     */
    async choose(id, name, still) {
      if (whyNotName(name)) return false;
      const held = chosen.get(name);
      if (held && held.id !== id) {
        const keeps = still(held.id) ?? Date.now() - held.seen < NAME_MS;
        if (keeps) return false;
      }
      chosen.delete(name);
      chosen.set(name, { id, seen: Date.now() });
      const own = [...chosen].filter(([, entry]) => entry.id === id).map(([each]) => each);
      for (const old of own.slice(0, -NAMES_EACH)) chosen.delete(old);
      for (const each of own.slice(-NAMES_EACH)) /** @type {{ seen: number }} */ (chosen.get(each)).seen = Date.now();
      await keepChosen();
      return true;
    },
    /** A game is here, or was until now: its chosen names stay its own. */
    async seen(id) {
      const own = [...chosen.values()].filter((entry) => entry.id === id);
      if (!own.length) return;
      for (const entry of own) entry.seen = Date.now();
      await keepChosen();
    },
    /** The site name `id` holds here, given to it now if no ID holds those words yet; or null if another ID does. */
    async claim(id) {
      const held = names.get(id);
      if (held) return held;
      const name = await siteWords(id);
      const holder = holders.get(name);
      if (holder) return holder === id ? name : null;
      hold(name, id);
      if (file) {
        const line = `${name} ${id}\n`;
        await (writing = writing.catch(() => {}).then(async () => {
          await Deno.mkdir(/** @type {string} */ (store), { recursive: true });
          await Deno.writeTextFile(file, line, { append: true });
        }));
      }
      return name;
    },
    /** The ID that holds a site name or a chosen name here, if any. */
    holder: (name) => holders.get(name) ?? chosen.get(name)?.id,
    /** The site name an ID holds here, if any. */
    of: (id) => names.get(id),
  };
}

/**
 * A browser that opened a game at another of its names is sent to the same page at the one it uses, so that the
 * game has one site in the browser (one set of cookies and stored data). Only pages are sent on:
 * anything else, a display's line or a sign-in note among them, is answered at every name of the game.
 * Returns null for a request that is answered where it is.
 * @param {Request} request @param {string} base the address the game uses
 */
export function toSiteName(request, base) {
  const get = request.method === "GET" || request.method === "HEAD";
  if (!get || request.headers.get("upgrade")) return null;
  const url = new URL(request.url);
  return new Response(null, { status: 302, headers: { location: base + url.pathname.slice(1) + url.search, "cache-control": "no-store" } });
}

/**
 * @typedef {{ answer?: (response: Response) => void, timer?: ReturnType<typeof setTimeout>, body?: ReadableStreamDefaultController<Uint8Array>, socket?: WebSocket }} Open
 * One request or one display's line that a relay is passing to a game.
 * @typedef {{ socket: WebSocket, next: number, open: Map<number, Open>, base: string }} Passage
 * A game's connection to the relay, and the address players use for it.
 */

/**
 * A relay without a web server of its own: give `handle` each request that arrives. The relay must be
 * reachable at `base` and at every name under it, with HTTPS in front of both.
 * @param {{ base: string, names: SiteNames, games?: number, allowed?: (id: string) => boolean, taken?: (id: string) => boolean, changed?: () => void, log?: (text: string) => void }} options
 * `names` says which ID holds each site name here (see openSiteNames). `games` is how many games it
 * passes at once. `allowed` says whether the admin lets an ID be relayed here. `taken` says whether an
 * ID's names are already in use for something else, so that it is not relayed. `changed` is called
 * when a game comes or goes.
 */
export function openRelay(options) {
  const own = new URL(options.base);
  relayedBase(own.href, "x");
  const most = options.games ?? 20;
  const names = options.names;
  const log = options.log ?? ((text) => console.log(text));
  /** The games here now, by realm ID. @type {Map<string, Passage>} */
  const games = new Map();

  /** @param {Passage} game @param {Record<string, unknown>} message */
  const tell = (game, message) => game.socket.readyState === WebSocket.OPEN && game.socket.send(JSON.stringify(message));

  /** The game's connection ended: nothing it was answering can finish. @param {Passage} game */
  function drop(game) {
    for (const open of game.open.values()) {
      clearTimeout(open.timer);
      open.answer?.(page("This game just left", "It runs on its maker's computer, so it is here only while that computer is on.", 502));
      try {
        open.body?.error(new Error("the game left"));
        open.socket?.close(1012, "the game left");
      } catch {
        // Already closed.
      }
    }
    game.open.clear();
  }

  /** A game's host program asks to be relayed. @param {Request} request */
  function welcome(request) {
    const { socket, response } = Deno.upgradeWebSocket(request);
    /** @type {Passage} */
    const game = { socket, next: 0, open: new Map(), base: "" };
    const nonce = hex(crypto.getRandomValues(new Uint8Array(16)));
    /** @type {string | null} */
    let id = null;
    let checking = false;
    socket.onopen = () => tell(game, { t: "hello", nonce });
    socket.onmessage = async (event) => {
      /** @type {any} */
      let m;
      try {
        m = JSON.parse(event.data);
      } catch {
        return socket.close(1008, "not JSON");
      }
      // Anyone can connect here, so a message that is not an object, such as `null`, ends that line and no more.
      if (m === null || typeof m !== "object") return socket.close(1008, "not a message");
      if (id) return heard(game, m);
      if (checking) return;
      checking = true;
      const note = m.note;
      const signer = note?.signers?.[0];
      let good = false;
      try {
        good = m.t === "note" && note?.v === 1 && note.type === "relay" && Array.isArray(note.signers) && note.signers.length === 1 &&
          isId(signer) && note.relay === own.href && note.nonce === nonce && (await isComplete(note));
      } catch {
        // A note of the wrong shape proves nothing.
      }
      if (!good) return socket.close(1008, "that note does not prove an ID");
      if (options.allowed && !options.allowed(signer)) {
        tell(game, { t: "refused" });
        return socket.close(1008, "not relayed here");
      }
      if (options.taken?.(signer)) return socket.close(1008, "that name is in use here");
      // The game's site name, unless another ID holds those words here: then its long address alone. A
      // host program from before site names does not say it knows them, and expects its long address.
      /** @type {string | null} */
      let name = null;
      /** Why the game's chosen name is not its own here. @type {string} */
      let why = "";
      try {
        if (m.siteNames === true) name = await names.claim(signer);
        if (m.siteNames === true && m.link !== undefined) {
          const still = (/** @type {string} */ holder) => (options.allowed?.(holder) === false ? false : games.has(holder) || undefined);
          why = whyNotName(m.link) || ((await names.choose(signer, m.link, still)) ? "" : "another game has it here");
          if (!why) name = m.link;
        } else await names.seen(signer);
      } catch (error) {
        log(`A site name could not be kept. ${error instanceof Error ? error.message : error}`);
        return socket.close(1011, "try again later");
      }
      if (socket.readyState !== WebSocket.OPEN) return;
      game.base = relayedBase(own.href, name ?? signer);
      const before = games.get(signer);
      if (!before && games.size >= most) {
        tell(game, { t: "full" });
        return socket.close(1013, "no room");
      }
      // The same realm dialing again takes over: its maker started the game again.
      before?.socket.close(1000, "the game connected again");
      games.set((id = signer), game);
      options.changed?.();
      tell(game, { t: "ready", base: game.base, ...(why ? { link: why } : {}) });
      log(`Relaying ${game.base}${name || m.siteNames !== true ? "" : " at its long address: another ID here holds the words made from its ID"}`);
    };
    socket.onclose = () => {
      if (id && games.get(id) === game && games.delete(id)) {
        options.changed?.();
        names.seen(id).catch((error) => log(`When a game was last here could not be kept. ${error instanceof Error ? error.message : error}`));
      }
      drop(game);
    };
    return response;
  }

  /** What a game sent back. @param {Passage} game @param {any} m */
  function heard(game, m) {
    if (m.t === "ping") return tell(game, { t: "pong" });
    const open = game.open.get(m.n);
    if (!open) return;
    if (m.t === "response") {
      if (open.socket) {
        // The game refused this display's line.
        game.open.delete(m.n);
        return open.socket.close(1008, "refused");
      }
      if (!open.answer) return;
      clearTimeout(open.timer);
      const status = Number.isInteger(m.status) && m.status >= 200 && m.status <= 599 ? m.status : 502;
      const empty = status === 204 || status === 205 || status === 304;
      const body = empty ? null : new ReadableStream({
        start: (controller) => void (open.body = controller),
        cancel() {
          if (game.open.delete(m.n)) tell(game, { t: "close", n: m.n });
        },
      });
      let headers;
      try {
        headers = new Headers(passable(new Headers(m.headers)));
      } catch {
        headers = new Headers();
      }
      open.answer(new Response(body, { status, headers }));
      open.answer = undefined;
    } else if (m.t === "body" && open.body && typeof m.data === "string") {
      try {
        open.body.enqueue(fromBase64(m.data));
      } catch {
        // Not base64, or the player stopped listening.
      }
    } else if (m.t === "end" && !open.socket && !open.answer) {
      game.open.delete(m.n);
      open.body?.close();
    } else if (m.t === "text" && open.socket?.readyState === WebSocket.OPEN && typeof m.data === "string" && m.data.length <= MAX_MESSAGE) {
      open.socket.send(m.data);
    } else if (m.t === "close" && open.socket) {
      game.open.delete(m.n);
      const code = m.code === 1000 || (m.code >= 3000 && m.code <= 4999) ? m.code : 1012;
      open.socket.close(code, typeof m.reason === "string" ? m.reason.slice(0, 100) : "");
    }
  }

  /** Pass one of a player's requests to a game. @param {Passage} game @param {Request} request @param {URL} url */
  async function pass(game, request, url) {
    if (game.open.size >= MAX_OPEN) return page("This game is busy", "Try again in a moment.", 503);
    const n = ++game.next;
    const path = url.pathname + url.search;
    const headers = passable(request.headers);

    if (request.headers.get("upgrade")?.toLowerCase() === "websocket") {
      const { socket, response } = Deno.upgradeWebSocket(request);
      game.open.set(n, { socket });
      socket.onopen = () => {
        if (game.open.has(n)) tell(game, { t: "open", n, path, headers });
        else socket.close(1012, "the game left");
      };
      socket.onmessage = (event) => {
        if (typeof event.data === "string" && event.data.length <= MAX_MESSAGE && game.open.has(n)) tell(game, { t: "text", n, data: event.data });
      };
      socket.onclose = () => {
        if (game.open.delete(n)) tell(game, { t: "close", n });
      };
      return response;
    }

    /** @type {string | undefined} */
    let body;
    if (request.body) {
      if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY) return new Response("Too much", { status: 413 });
      const parts = [];
      let size = 0;
      for await (const part of request.body) {
        if ((size += part.length) > MAX_BODY) return new Response("Too much", { status: 413 });
        parts.push(part);
      }
      const bytes = new Uint8Array(size);
      let at = 0;
      for (const part of parts) {
        bytes.set(part, at);
        at += part.length;
      }
      body = toBase64(bytes);
    }
    return await new Promise((answer) => {
      const timer = setTimeout(() => {
        game.open.delete(n);
        answer(page("This game is not answering", "Try again in a moment.", 504));
      }, ANSWER_MS);
      game.open.set(n, { answer, timer });
      tell(game, { t: "request", n, method: request.method, path, headers, ...(body ? { body } : {}) });
    });
  }

  return {
    base: own.href,
    /** The IDs of the realms relayed now. */
    games: () => [...games.keys()],
    /** The address players use for a game relayed now, by its ID. @param {string} id */
    address: (id) => games.get(id)?.base,
    /** Drop at once every game the admin no longer lets be relayed, telling each it is refused. */
    recheck() {
      for (const [id, game] of [...games]) {
        if (options.allowed?.(id) !== false) continue;
        games.delete(id);
        options.changed?.();
        log(`No longer relaying ${game.base}: it is refused here.`);
        drop(game);
        tell(game, { t: "refused" });
        game.socket.close(1008, "not relayed here");
      }
    },
    /**
     * Answer a request that is the relay's: a game asking to be relayed, or anything for a name under
     * the relay's own. Returns null for everything else at the relay's own name.
     * @param {Request} request
     * @returns {Response | Promise<Response> | null}
     */
    handle(request) {
      const url = new URL(request.url);
      const host = (request.headers.get("host") ?? "").toLowerCase();
      if (host === own.host) {
        const asks = url.pathname === "/endlessmind/relay" && request.headers.get("upgrade")?.toLowerCase() === "websocket";
        return asks ? welcome(request) : null;
      }
      if (!host.endsWith("." + own.host)) return null;
      // A game is at the address it was given: the name its maker chose, its site name or its long
      // address. Its other names send browsers on there. (A game given its long address alone does not
      // know its site name, which leads nowhere then.)
      const label = host.slice(0, -own.host.length - 1);
      const id = isId(label) ? label : names.holder(label) ?? "";
      const there = games.get(id);
      const words = names.of(id);
      const at = there?.base ?? (isId(label) && words ? relayedBase(own.href, words) : null);
      if (at && at !== relayedBase(own.href, label) && at !== relayedBase(own.href, id)) {
        const elsewhere = toSiteName(request, at);
        if (elsewhere) return elsewhere;
      }
      const game = there && (label === id || there.base !== relayedBase(own.href, id)) ? there : null;
      if (!game) return page("This game is not running now", "It runs on its maker's computer, so it is here only while that computer is on.", 503);
      return pass(game, request, url);
    },
    stop() {
      for (const game of games.values()) game.socket.close(1001, "the relay is closing");
    },
  };
}

/**
 * @typedef {{ send(text: string): void, close(code?: number, reason?: string): void }} Line
 * A display's connection, whether it came straight to this computer or through a relay.
 * @typedef {{ open(line: Line): unknown, message(text: string): void, close(): void }} Seat
 * What a game does with one display's line.
 */

/**
 * Keep a game connected to a relay, dialing again whenever the connection drops.
 * @param {{
 *   relay: string,
 *   signer: import("../shared/keys.js").Signer,
 *   link?: string,
 *   answer: (request: Request) => Promise<Response>,
 *   seat: (request: Request) => Promise<Response | Seat>,
 *   patient?: boolean,
 *   leaveAfter?: number,
 *   left?: () => void,
 *   based?: (base: string) => void,
 *   log?: (text: string) => void,
 * }} options
 * `link` is the name the maker chose for the game's address, used if the relay gives it. `answer` answers a player's request; `seat` accepts or refuses a display's line. Unless `patient` is
 * false, a relay that is full or not answering is tried again for as long as it takes; with it false,
 * the dialing ends there if the relay has never yet accepted this game. With `leaveAfter`, a relay that
 * accepted this game and has not answered for that many milliseconds since is left for good, and
 * `left` is called, so that the game can find another. The game's address is its site name under the
 * relay's, or its long address if the relay says another ID holds that name there; `based` is called
 * if the relay gives an address other than the one `base` said before.
 */
export function dial(options) {
  const relay = new URL(options.relay).href;
  /** The game's long address at this relay, which it answers at whatever its site name. */
  const long = relayedBase(relay, options.signer.id);
  /** Its address at its site name, once the words are made. @type {string | null} */
  let named = null;
  /** Its address at the name its maker chose, if any. */
  const chosen = options.link ? relayedBase(relay, options.link) : null;
  /** What was last said about that name. */
  let toldOfLink = "";
  /** The address players use: the chosen name or the site name, or the long address if the relay said another ID holds the site name there. */
  let base = long;
  const log = options.log ?? ((text) => console.log(text));
  /** @type {WebSocket | undefined} */
  let socket;
  let stopped = false;
  let wait = 500;
  let quiet = false;
  let accepted = false;
  let refused = false;
  const patient = options.patient !== false;
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let again;
  let heardAt = Date.now();
  /** When the relay last carried this game: when it said `ready`, or anything after, on a connection it accepted. */
  let carriedAt = Date.now();
  let carrying = false;
  /** @type {(accepted: boolean) => void} */
  let isReady = () => {};
  /** @type {Promise<boolean>} */
  const ready = new Promise((done) => (isReady = done));
  /** The displays' lines open now. @type {Map<number, { seat: Promise<Seat | null> }>} */
  const seats = new Map();
  /** The requests being answered now. @type {Set<number>} */
  const answering = new Set();

  /** @param {WebSocket} mine @param {Record<string, unknown>} message */
  const send = (mine, message) => mine.readyState === WebSocket.OPEN && mine.send(JSON.stringify(message));

  /** @param {any} m */
  const asked = (m) => {
    if (typeof m.path !== "string" || !m.path.startsWith("/")) throw new Error("bad path");
    return new Request(base.slice(0, -1) + m.path, { method: m.method ?? "GET", headers: m.headers, body: m.body ? fromBase64(m.body) : undefined });
  };

  /** @param {WebSocket} mine @param {any} m */
  async function request(mine, m) {
    answering.add(m.n);
    try {
      const response = await options.answer(asked(m));
      send(mine, { t: "response", n: m.n, status: response.status, headers: passable(response.headers) });
      for await (const part of response.body ?? []) {
        for (let at = 0; at < part.length; at += CHUNK) {
          while (mine.bufferedAmount > BUFFER && mine.readyState === WebSocket.OPEN) await new Promise((later) => setTimeout(later, 10));
          if (!answering.has(m.n) || mine.readyState !== WebSocket.OPEN) return;
          send(mine, { t: "body", n: m.n, data: toBase64(part.subarray(at, at + CHUNK)) });
        }
      }
    } catch (error) {
      log(`A request through the relay failed. ${error instanceof Error ? error.message : error}`);
      send(mine, { t: "response", n: m.n, status: 500, headers: [] });
    } finally {
      if (answering.delete(m.n)) send(mine, { t: "end", n: m.n });
    }
  }

  /** @param {WebSocket} mine @param {any} m */
  function hear(mine, m) {
    if (m.t === "hello") {
      const note = { v: 1, type: "relay", signers: [options.signer.id], time: Date.now(), relay, nonce: m.nonce };
      addSignature(note, options.signer).then((signed) => send(mine, { t: "note", note: signed, siteNames: true, ...(options.link ? { link: options.link } : {}) }));
    } else if (m.t === "ready") {
      if (m.base !== named && m.base !== long && (!chosen || m.base !== chosen)) {
        log(`The relay offered ${m.base}, not ${named}, so it is not used.`);
        stopped = true;
        isReady(false);
        return mine.close();
      }
      if (m.base !== base) {
        base = m.base;
        if (base === long) log(`Another game holds this game's site name at ${relay}, so it is played at ${long} there.`);
        options.based?.(base);
      }
      if (chosen && base !== chosen) {
        const why = typeof m.link === "string" ? m.link.slice(0, 200) : "this relay does not give chosen names";
        if (why !== toldOfLink) log(`This game's link cannot be ${chosen}: ${why}. Choose another "link" in card.json, or leave it out.`);
        toldOfLink = why;
      } else toldOfLink = "";
      if (quiet) log("Connected to the relay again.");
      carrying = true;
      carriedAt = Date.now();
      wait = 500;
      quiet = false;
      accepted = true;
      isReady(true);
    } else if (m.t === "refused") {
      log(`The relay at ${relay} does not relay this game, so it is not used.`);
      refused = true;
      stopped = true;
      isReady(false);
      return mine.close();
    } else if (m.t === "full") {
      if (!quiet && (patient || accepted)) log("The relay has no room for another game now. Still trying.");
      quiet = true;
    } else if (m.t === "request") {
      request(mine, m);
    } else if (m.t === "open") {
      const n = m.n;
      /** @type {Line} */
      const line = {
        send: (text) => seats.has(n) && send(mine, { t: "text", n, data: text }),
        close(code, reason) {
          const entry = seats.get(n);
          if (!entry) return;
          seats.delete(n);
          send(mine, { t: "close", n, code, reason });
          entry.seat.then((seat) => seat?.close());
        },
      };
      const seat = (async () => {
        try {
          const seat = await options.seat(asked(m));
          if (!(seat instanceof Response)) {
            // The line may have closed while the game was deciding.
            if (seats.has(n)) await seat.open(line);
            return seat;
          }
          send(mine, { t: "response", n, status: seat.status, headers: [] });
        } catch (error) {
          log(`A display's line through the relay failed. ${error instanceof Error ? error.message : error}`);
          send(mine, { t: "response", n, status: 500, headers: [] });
        }
        seats.delete(n);
        return null;
      })();
      seats.set(n, { seat });
    } else if (m.t === "text") {
      const entry = seats.get(m.n);
      if (entry && typeof m.data === "string") entry.seat = entry.seat.then((seat) => (seat?.message(m.data), seat));
    } else if (m.t === "close") {
      const entry = seats.get(m.n);
      seats.delete(m.n);
      entry?.seat.then((seat) => seat?.close());
      answering.delete(m.n);
    }
  }

  function open() {
    if (stopped) return;
    const mine = (socket = new WebSocket(relay.replace(/^http/, "ws") + "endlessmind/relay"));
    heardAt = Date.now();
    mine.onmessage = (event) => {
      if (mine !== socket) return;
      heardAt = Date.now();
      if (carrying) carriedAt = heardAt;
      try {
        hear(mine, JSON.parse(event.data));
      } catch {
        // Nothing this game can use.
      }
    };
    mine.onerror = () => {};
    mine.onclose = () => mine === socket && lost();
  }

  /** The connection to the relay ended: what it carried is gone, and the relay is dialed again. */
  function lost() {
    for (const entry of seats.values()) entry.seat.then((seat) => seat?.close());
    seats.clear();
    answering.clear();
    carrying = false;
    if (stopped || leaving()) return;
    if (!patient && !accepted) {
      stopped = true;
      return isReady(false);
    }
    if (!quiet) log(`The relay at ${relay} is not answering. Still trying.`);
    quiet = true;
    again = setTimeout(open, wait);
    wait = Math.min(wait * 2, 10000);
  }
  // The site name is made first, so the relay's answer can be checked against it.
  siteWords(options.signer.id).then((words) => {
    base = named = relayedBase(relay, words);
    open();
  });

  /** Leave a relay that has not carried this game for `leaveAfter`. Returns whether it was left. */
  function leaving() {
    if (stopped || !accepted || carrying || options.leaveAfter === undefined || Date.now() - carriedAt < options.leaveAfter) return false;
    stop();
    options.left?.();
    return true;
  }

  function stop() {
    stopped = true;
    clearTimeout(again);
    clearInterval(checking);
    socket?.close();
  }

  // A connection can die without closing, when a network between here and the relay forgets it: the
  // relay would still list the game, and players would reach nothing. So a quiet connection asks
  // whether the relay still hears it, and one that stays quiet is replaced.
  const checking = setInterval(() => {
    const mine = socket;
    if (!mine || stopped || leaving() || mine.readyState !== WebSocket.OPEN) return;
    const quietFor = Date.now() - heardAt;
    if (quietFor >= QUIET_MS) {
      mine.onclose = null;
      mine.close();
      lost();
    } else if (quietFor >= CHECK_MS) send(mine, { t: "ping" });
  }, CHECK_MS / 4);

  return {
    relay,
    /** The address players use: the game's chosen name or its site name under the relay's, or its long address there. */
    get base() {
      return base;
    },
    /** Settles once the relay has first accepted this game, with true, or once dialing has ended without that, with false. */
    ready,
    /** Whether the relay refused this game: its admin does not relay it. */
    get refused() {
      return refused;
    },
    stop,
  };
}
