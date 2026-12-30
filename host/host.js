// Runs one game: serves its display, keeps its game server sealed in a process of its own, and passes
// messages between the two. Sign-in and records come from the realm library. See host/README.md.
//
//   const running = await runGame({ folder: "examples/maze" });
//   ... running.base is the address to play at; running.stop() ends it.
//
// openGame is the same without a web server of its own, for a server that answers for several things
// (see hosting.js): give its `handle` each request that arrives for the game's address.

import { Buffer } from "node:buffer";
import { fileURLToPath, pathToFileURL } from "node:url";
import { extname, join, resolve, sep } from "node:path";
import { isId, signerFromWords } from "../shared/keys.js";
import { DEFAULT_PORTAL, openRealm, secretWords } from "../realm/realm.js";
import { dial, whyNotName } from "./relay.js";
import { pack, serveRelease } from "./release.js";
import { checkWasm } from "./sealed.js";

const MEMORY_MB = 64; // a game server that needs more memory than this is stopped
const NURSERY_MB = 8; // room for short-lived things; with the engine's tiny default for so small a memory, a busy game server spends its share of the processor tidying up
const PING_MS = 2000; // how often a game server is asked whether it is still answering
const DEAF_MS = 6000; // one that has not answered for this long is stopped
const RESTART_MS = 1000; // a stopped game server is not started again sooner than this
const IDLE_MS = 60 * 1000; // a game server with nobody playing for this long rests until someone comes
const SHARE = 0.5; // the part of one processor a game server may use, measured over SHARE_MS
const SHARE_MS = 30 * 1000;
const SHARE_CHECK_MS = 5000; // how often its use of the processor is measured
const PENALTY_MS = 5 * 60 * 1000; // the longest a game server stopped for that waits before starting again
const RELAY_MS = 5000; // how long starting waits for a relay before carrying on, or trying the next one
const LEAVE_MS = 10 * 60 * 1000; // a relay that was found and has not answered for this long is left for another
const AGAIN_MS = 60 * 1000; // how long a game with no relay that has room waits before asking them all again
const MAX_MESSAGE = 64 * 1024; // the longest message a display or a game server may send, in characters
const MAX_DATA = 4 * 1024 * 1024; // the most a game server may keep with save(), as JSON
const SEAL = ["--no-prompt", "--no-remote", "--no-npm", "--no-config", "--no-lock"]; // and no --allow flags at all
const SEALED_JS = new URL("./sealed.js", import.meta.url).href;
const PLAY_JS = new URL("./play.js", import.meta.url);

/** @type {Record<string, string>} */
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".wasm": "application/wasm",
  ".mp3": "audio/mpeg",
  ".ogg": "audio/ogg",
  ".woff2": "font/woff2",
};

/**
 * @typedef {{
 *   folder?: string,
 *   release?: import("./release.js").Release,
 *   secretFile?: string,
 *   base?: string,
 *   board?: string,
 *   relay?: string | true,
 *   hosts?: { relays(): Promise<string[]> },
 *   store?: string,
 *   portal?: string,
 *   data?: string,
 *   memory?: number,
 *   idle?: number,
 *   share?: { part: number, over: number, every: number },
 *   watch?: boolean,
 *   leaveRelay?: number,
 *   log?: (text: string) => void,
 * }} GameOptions
 * `folder` holds the game: `game.js` or `game.wasm` (the game server), `card.json` (its name and description) and the
 * display's files, starting at `index.html`. `base` is the address players use, ending in "/". `relay`
 * is the address of a relay to be reached through instead: it gives the game an address of its own, so
 * players anywhere can join a game on this computer. With `relay` true, the first relay among the
 * known `hosts` that has room is used, and when it has not answered for `leaveRelay` milliseconds (ten
 * minutes unless given) the game moves to another, which gives it a new address. `data` is where the realm's secret phrase and everything the
 * game saves are kept: `.data/` in the folder unless given. `watch` restarts the game server when a
 * file in the folder changes. `store` is the folder where releases are kept: with it, a game from a
 * folder is packed as it starts, its realm card names that release, and the game hands its release to
 * any host that asks at its own address.
 *
 * Instead of `folder`, `release` runs a checked release of someone else's game. Its realm's secret is
 * not here, so the host signs under an ID of its own, kept in `secretFile`, and `data` must be given.
 * @typedef {GameOptions & { port?: number, hostname?: string }} RunOptions
 * @typedef {import("./relay.js").Line} Line
 * @typedef {import("./relay.js").Seat} Seat
 */

/** A length of time in words. @param {number} ms */
const span = (ms) => {
  const [n, unit] = ms >= 60 * 1000 ? [Math.round(ms / 60000), "minute"] : [Math.round(ms / 1000), "second"];
  return `${n} ${unit}${n === 1 ? "" : "s"}`;
};

/** @param {string} path a name with a part that starts with a dot is never served and never loaded */
const hidden = (path) => path.split(/[\\/]/).some((part) => part.startsWith("."));

/**
 * Refuse a game server that loads anything from outside its own folder. A sealed process may not read
 * files, but the files it imports are loaded for it before it starts, so those are checked here.
 * @param {string} entry
 * @param {string} folder
 */
async function checkImports(entry, folder) {
  const info = await new Deno.Command(Deno.execPath(), { args: ["info", "--json", ...SEAL.slice(1), pathToFileURL(entry).href], stderr: "piped" }).output();
  if (!info.success) throw new Error(new TextDecoder().decode(info.stderr).trim());
  const graph = JSON.parse(new TextDecoder().decode(info.stdout));
  // Only what the code loads counts. A file named just for its types, in a comment, is never loaded
  // when the game server runs, so it may be anywhere, or missing.
  /** @type {Map<string, any>} */
  const modules = new Map((graph.modules ?? []).map((/** @type {any} */ module) => [module.specifier, module]));
  /** @type {Set<string>} */
  const wanted = new Set();
  const next = [...(graph.roots ?? [])];
  for (let specifier = next.pop(); specifier !== undefined; specifier = next.pop()) {
    specifier = graph.redirects?.[specifier] ?? specifier;
    if (wanted.has(specifier)) continue;
    wanted.add(specifier);
    const module = modules.get(specifier);
    if (module?.error) throw new Error(String(module.error));
    for (const dependency of module?.dependencies ?? []) {
      if (dependency.code?.error) throw new Error(String(dependency.code.error));
      if (dependency.code?.specifier) next.push(dependency.code.specifier);
    }
  }
  const own = pathToFileURL(folder + sep).href;
  for (const specifier of wanted) {
    if (specifier === SEALED_JS || specifier === pathToFileURL(entry).href) continue;
    const inside = specifier.startsWith(own) && !hidden(decodeURIComponent(specifier.slice(own.length)));
    const real = inside ? await Deno.realPath(fileURLToPath(specifier)) : "";
    if (!real.startsWith(folder + sep) || hidden(real.slice(folder.length))) {
      throw new Error(`The game server may only load files from its own folder, not ${specifier}`);
    }
  }
}

/** Run a game with a web server of its own. @param {RunOptions} options */
export async function runGame(options) {
  const hostname = options.hostname ?? "127.0.0.1";
  // With no port asked for, take 8000 or the next free one, so a second game or another program on 8000 is no obstacle.
  const port = options.port ?? freePort(8000, hostname);
  const game = await openGame({ ...options, base: options.relay ? options.base : (options.base ?? `http://localhost:${port}/`) });
  /** @type {Deno.HttpServer} */
  let server;
  try {
    server = Deno.serve({ port, hostname, onListen() {} }, game.handle);
  } catch (e) {
    await game.stop();
    if (e instanceof Deno.errors.AddrInUse) throw new Error(`Port ${port} is already in use by another program. Choose another with --port, or leave --port out.`);
    throw e;
  }
  return {
    realm: game.realm,
    /** The address players use. A game that moved to another relay has a new one. */
    get base() {
      return game.base;
    },
    release: game.release,
    /** Whether the game server is running now. */
    get awake() {
      return game.awake;
    },
    async stop() {
      await game.stop();
      await server.shutdown();
    },
  };
}

/** The first port from `from` on that nothing listens on yet. @param {number} from @param {string} hostname */
function freePort(from, hostname) {
  for (let port = from; port < from + 100; port++) {
    try {
      Deno.listen({ port, hostname }).close();
      return port;
    } catch (e) {
      if (!(e instanceof Deno.errors.AddrInUse)) throw e;
    }
  }
  return from;
}

/** @param {GameOptions} options */
export async function openGame(options) {
  const { release } = options;
  if (!release === !options.folder) throw new Error("A game is a folder or a release: give one of them.");
  if (release && !(options.data && options.secretFile)) throw new Error("A release needs somewhere to keep its data, and its host's secret phrase.");
  const folder = await Deno.realPath(release?.folder ?? /** @type {string} */ (options.folder));
  // Absolute, since the sealed process runs in the game's folder and is given a path in here.
  const data = resolve(options.data ?? join(folder, ".data"));
  await Deno.mkdir(data, { recursive: true });
  const log = options.log ?? ((text) => console.log(text));
  const encoder = new TextEncoder();
  const secretFile = options.secretFile ?? join(data, "realm-secret.txt");
  if (options.relay && options.base) throw new Error("A relay gives the game its address, so give a relay or a base, not both.");
  // A relayed game's address holds the ID it signs under, so the secret is read before the realm opens.
  if (!options.relay && !options.base) throw new Error("A game needs an address: give a base or a relay.");

  // The release this game hands on: the one it runs, or its own folder packed as it is now.
  let shared = options.store && release ? release : null;
  if (options.store && !release) {
    try {
      shared = await pack({ folder, store: options.store, data, secretFile });
    } catch (error) {
      log(`This game cannot be packed, so no other host can run it. ${error instanceof Error ? error.message : error}`);
    }
  }

  // Players who cannot connect to this computer reach the game through a relay. The relay comes first,
  // since the game's address is the one the relay gives it; players wait until the game is ready.
  /** @type {() => void} */
  let isOpen = () => {};
  /** @type {Promise<void>} */
  const open = new Promise((done) => (isOpen = done));
  /** @type {ReturnType<typeof dial> | null} */
  let relayed = null;
  const found = options.relay === true;
  const leaveAfter = options.leaveRelay ?? LEAVE_MS;
  const signer = options.relay ? await signerFromWords(await secretWords(secretFile)) : null;

  // The name the maker chose for the game's link. Someone else's copy, run from its release, does not ask for it.
  /** @type {unknown} */
  const link = options.relay && !release ? JSON.parse(await Deno.readTextFile(join(folder, "card.json"))).link : undefined;
  const unfit = link === undefined ? "" : whyNotName(link);
  if (unfit) log(`The "link" in card.json, ${JSON.stringify(link)}, cannot be used: ${unfit}. The game is at its four words.`);

  /**
   * Dial each relay in turn, and return the line to the first that takes this game, or null. A relay
   * that was named is waited for; one that was found and is full or gone gives way to the next.
   * @param {string[]} relays
   */
  async function reach(relays) {
    for (const relay of relays) {
      const line = dial({
        relay,
        signer: /** @type {import("../shared/keys.js").Signer} */ (signer),
        ...(typeof link === "string" && !unfit ? { link } : {}),
        patient: !found,
        // Only a relay that was found is ever left: a named one is the maker's choice.
        ...(found ? { leaveAfter, left: () => move(relay) } : {}),
        // The relay gave another address than its first answer, or than the site name expected before
        // it answered: another ID holds this game's site name there.
        based: (address) =>
          open.then(async () => {
            if (relayed !== line || address === base) return;
            base = address;
            realm.base = base;
            await realm.signCard();
            log(`Play at ${base} from now on.`);
          }),
        answer: async (request) => (await open, answer(request)),
        seat: async (request) => (await open, seat(request)),
        log,
      });
      // Wait a little for the relay, so that the address is good by the time it is shown.
      /** @type {ReturnType<typeof setTimeout> | undefined} */
      let slow;
      const ready = await Promise.race([line.ready, new Promise((later) => (slow = setTimeout(() => later(false), RELAY_MS)))]);
      clearTimeout(slow);
      if (line.refused && !found) throw new Error(`The relay at ${relay} does not relay this game: its admin relays only games they chose, or none.`);
      if (ready || !found) return line;
      line.stop();
    }
    return null;
  }

  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let pause;
  /**
   * The relay this game was found at has not answered for `leaveAfter`: move to another. The address
   * holds the relay's name, so it changes, and the maker is told the new one.
   * @param {string} from
   */
  async function move(from) {
    await open;
    if (stopped) return;
    const old = base;
    log(`The relay at ${from} has not answered for ${span(leaveAfter)}, so this game is moving to another relay.`);
    for (let said = false; ; said = true) {
      const relays = ((await options.hosts?.relays()) ?? []).filter((relay) => relay !== from);
      // The relay just left is asked last, in case it is back and no other has room.
      const line = await reach([...relays, from]).catch(() => null);
      if (stopped) return line?.stop();
      if (line) {
        relayed = line;
        if (line.base === old) return log(`The relay at ${from} is answering again, so the link is unchanged: ${old}`);
        base = line.base;
        // A relayed game's address is always a site's root, so only the name changes, and the realm card names the new one.
        realm.base = base;
        await realm.signCard();
        log(`Play at ${base} from now on. The old link, ${old}, no longer works: send the new one to everyone you gave the old one to.`);
        return;
      }
      if (!said) log(`No known relay has room for this game now. Asking them all again every ${span(AGAIN_MS)}.`);
      await new Promise((later) => (pause = setTimeout(later, AGAIN_MS)));
      if (stopped) return;
    }
  }

  if (options.relay) {
    relayed = await reach(options.relay === true ? ((await options.hosts?.relays()) ?? []) : [options.relay]);
    if (!relayed) throw new Error("No known host has room to relay this game now. Name a relay with --relay <address>, or hosts to ask with --hosts <addresses>.");
  }
  let base = relayed?.base ?? /** @type {string} */ (options.base);

  const basePath = new URL(base).pathname;

  // card.json holds the card's words and the game's own choices; a release carries it unchanged.
  const cardFile = JSON.parse(await Deno.readTextFile(join(folder, "card.json")));
  // Other sites that hold a copy of the display, such as itch.io, and may connect it to this game server.
  const elsewhere = new Set(Array.isArray(cardFile.pages) ? cardFile.pages : []);
  const realm = await openRealm({
    base,
    portal: options.portal ?? DEFAULT_PORTAL,
    secretFile,
    dataFile: join(data, "realm-data.json"),
    card: release ? release.note.card : cardFile,
    confirmSignIn: cardFile.confirmSignIn === true,
    ...(release ? { runs: { realm: release.realm, release: release.id } } : shared ? { release: shared.id } : {}),
  });

  // What the game server keeps with save(): one JSON file, written a moment after each change.
  const dataFile = join(data, "game-data.json");
  /** @type {Record<string, unknown>} */
  let kept = {};
  try {
    kept = JSON.parse(await Deno.readTextFile(dataFile));
  } catch {
    kept = {};
  }
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let writing;
  async function write() {
    writing = undefined;
    const text = JSON.stringify(kept);
    if (text.length > MAX_DATA) return log(`The game keeps more than ${MAX_DATA} characters of data, so its latest changes are not saved.`);
    await Deno.writeTextFile(dataFile + ".new", text);
    await Deno.rename(dataFile + ".new", dataFile);
  }

  /** The displays connected now. @type {Map<number, Line>} */
  const seated = new Map();
  let connections = 0;

  /** The sealed process, while it runs. @type {{ child: Deno.ChildProcess, writer: WritableStreamDefaultWriter<Uint8Array>, heard: number } | null} */
  let sealed = null;
  let started = 0;
  /** When the last display left, or 0 while someone is playing. */
  let emptySince = Date.now();
  /** True while the game server is being stopped only because nobody is playing. */
  let resting = false;
  /** When the game's one timer is due, kept here so that it rings even after a rest. @type {number | null} */
  let due = null;
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let ringing;
  /** How long a game server stopped for using too much of the processor waits before it starts again. */
  let penalty = 0;
  let notBefore = 0;
  const share = options.share ?? { part: SHARE, over: SHARE_MS, every: SHARE_CHECK_MS };
  const idle = options.idle ?? IDLE_MS;

  /** Set, or with null clear, the game's one timer. @param {number | null} at */
  function setTimer(at) {
    clearTimeout(ringing);
    due = at;
    if (at === null || stopped) return;
    // Timers cannot be set further ahead than about 24 days, so a longer wait is taken in steps.
    ringing = setTimeout(async () => {
      if (due === null || Date.now() < due) return setTimer(due);
      due = null;
      await awake();
      tell({ t: "timer" });
    }, Math.min(Math.max(0, at - Date.now()), 2 ** 31 - 1));
  }
  /** @type {Promise<void> | null} */
  let starting = null;
  let stopped = false;

  /** @param {Record<string, unknown>} message */
  const tell = (message) => void sealed?.writer.write(encoder.encode(JSON.stringify(message) + "\n")).catch(() => {});

  /** @param {any} m a line from the game server */
  function hear(m) {
    if (!sealed) return;
    if (m.t === "pong") sealed.heard = Date.now();
    else if (m.t === "send") {
      const text = JSON.stringify(m.data);
      if (text.length <= MAX_MESSAGE) seated.get(m.conn)?.send(text);
    } else if (m.t === "save" && typeof m.key === "string") {
      if (m.value === undefined) delete kept[m.key];
      else kept[m.key] = m.value;
      writing ||= setTimeout(() => write().catch((error) => log(String(error))), 200);
    } else if (m.t === "offer" && isId(m.id) && Array.isArray(m.records)) {
      realm.offer(m.id, m.records).catch((error) => log(String(error)));
    } else if (m.t === "timer") {
      setTimer(typeof m.ms === "number" && Number.isFinite(m.ms) ? Date.now() + Math.max(0, m.ms) : null);
    } else if (m.t === "log" || m.t === "error") log(`[game] ${m.text}`);
  }

  /** @param {ReadableStream<Uint8Array>} stream @param {(line: string) => void} each */
  async function lines(stream, each) {
    const decoder = new TextDecoder();
    let rest = "";
    for await (const chunk of stream) {
      const parts = (rest + decoder.decode(chunk, { stream: true })).split("\n");
      rest = parts.pop() ?? "";
      for (const line of parts) if (line) each(line);
    }
    if (rest) each(rest);
  }

  async function start() {
    started = Date.now();
    const entry = join(data, "sealed-entry.js");
    const names = (await Promise.all(["game.js", "game.wasm"].map((name) => Deno.stat(join(folder, name)).then(() => name, () => "")))).filter(Boolean);
    if (names.length !== 1) throw new Error("A game's folder holds game.js or game.wasm, one of them.");
    const pages = Math.floor(((options.memory ?? MEMORY_MB) * 1024) / 64);
    /** @type {Uint8Array | null} */
    let module = null;
    if (names[0] === "game.wasm") {
      // A module imports nothing from anywhere, so there are no files to check. Its bytes go in over its input.
      module = await Deno.readFile(join(folder, "game.wasm"));
      checkWasm(module, pages);
      await Deno.writeTextFile(entry, `import { sealWasm } from ${JSON.stringify(SEALED_JS)};\nsealWasm();\n`);
    } else {
      const game = pathToFileURL(join(folder, "game.js")).href;
      await Deno.writeTextFile(entry, `import server from ${JSON.stringify(game)};\nimport { seal } from ${JSON.stringify(SEALED_JS)};\nseal(server);\n`);
      await checkImports(entry, folder);
    }
    const child = new Deno.Command(Deno.execPath(), {
      args: ["run", ...SEAL, `--v8-flags=--max-old-space-size=${options.memory ?? MEMORY_MB},--max-semi-space-size=${NURSERY_MB}`, entry],
      cwd: folder,
      clearEnv: true,
      stdin: "piped",
      stdout: "piped",
      stderr: "piped",
    }).spawn();
    const mine = (sealed = { child, writer: child.stdin.getWriter(), heard: Date.now() });
    lines(child.stdout, (line) => {
      try {
        if (sealed === mine) hear(JSON.parse(line));
      } catch {
        log(`[game] ${line}`);
      }
    });
    const said = /** @type {string[]} */ ([]);
    lines(child.stderr, (line) => said.length < 5 && said.push(line.replace(/\x1b\[[0-9;]*m/g, "")));
    child.status.then((status) => {
      if (sealed !== mine) return;
      sealed = null;
      const rested = resting;
      resting = false;
      if (rested) return;
      // A game server that stopped for any other reason starts from what it saved, with no timer set.
      setTimer(null);
      if (!stopped) log(`The game server stopped (${status.signal ?? "exit " + status.code}). ${said.join(" ")}`.trim());
      for (const line of [...seated.values()]) line.close(1012, "the game server stopped");
      seated.clear();
      emptySince = Date.now();
    });
    emptySince = Date.now();
    if (module) tell({ t: "module", wasm: Buffer.from(module).toString("base64"), pages });
    tell({ t: "start", data: kept });
  }

  /** Make sure the game server is running, waiting a moment if it has only just stopped. */
  function awake() {
    if (sealed) return Promise.resolve();
    return (starting ??= (async () => {
      const wait = Math.max(started + RESTART_MS, notBefore) - Date.now();
      if (wait > 0) await new Promise((done) => setTimeout(done, wait));
      try {
        if (!sealed && !stopped) await start();
      } catch (error) {
        log(`The game server did not start. ${error instanceof Error ? error.message : error}`);
      } finally {
        starting = null;
      }
    })());
  }

  /** @param {string} why */
  function halt(why) {
    if (!sealed) return;
    log(why);
    sealed.child.kill("SIGKILL");
  }

  /** Let the game server rest: nobody is playing, and its timer, if set, is not due soon. */
  function rest() {
    if (!sealed || resting) return;
    resting = true;
    sealed.writer.close().catch(() => {});
  }

  const pinging = setInterval(() => {
    if (!sealed || resting) return;
    if (Date.now() - sealed.heard > DEAF_MS) return halt("The game server stopped answering, so it was stopped.");
    const quiet = emptySince && Date.now() - emptySince > idle && seated.size === 0 && (due === null || due - Date.now() > idle);
    if (quiet) return rest();
    tell({ t: "ping", n: Date.now() });
  }, Math.min(PING_MS, Math.max(100, idle)));

  /** The processor time a process has used so far, in seconds, or null if it cannot be told. @param {number} pid */
  async function used(pid) {
    try {
      if (Deno.build.os === "linux") {
        // Deno 2.9 lets only --allow-all read another process's /proc files, so without it the
        // file is read through `cat`, which --allow-run permits.
        const path = `/proc/${pid}/stat`;
        const stat = await Deno.readTextFile(path).catch(async () => {
          const out = await new Deno.Command("cat", { args: [path], stderr: "null" }).output();
          return out.success ? new TextDecoder().decode(out.stdout) : "";
        });
        const fields = stat.split(") ").pop()?.split(" ") ?? [];
        const ticks = Number(fields[11]) + Number(fields[12]);
        return Number.isNaN(ticks) ? null : ticks / 100;
      }
      if (Deno.build.os === "windows") return null;
      const out = await new Deno.Command("ps", { args: ["-o", "time=", "-p", String(pid)], stderr: "null" }).output();
      const parts = new TextDecoder().decode(out.stdout).trim().split(/[-:]/).map(Number);
      if (!out.success || !parts.length || parts.some(Number.isNaN)) return null;
      return parts.reduce((total, part, i) => total * (i === parts.length - 3 && parts.length === 4 ? 24 : 60) + part, 0);
    } catch {
      return null;
    }
  }

  // A game server may keep answering while using a whole processor, so its use is measured from
  // outside. One that takes more than its share is stopped, and waits longer each time before it may
  // start again.
  /** @type {{ pid: number, at: number, cpu: number }[]} */
  let samples = [];
  let measuring = false;
  const sharing = setInterval(async () => {
    const mine = sealed;
    if (!mine || resting || measuring) return;
    measuring = true;
    const cpu = await used(mine.child.pid);
    measuring = false;
    if (cpu === null || sealed !== mine) return;
    const now = Date.now();
    samples = samples.filter((sample) => sample.pid === mine.child.pid && now - sample.at <= share.over + share.every);
    samples.push({ pid: mine.child.pid, at: now, cpu });
    const first = samples[0];
    if (now - first.at < share.over) return;
    if ((cpu - first.cpu) / ((now - first.at) / 1000) <= share.part) return void (penalty = 0);
    penalty = Math.min(Math.max(penalty * 2, 5000), PENALTY_MS);
    notBefore = now + penalty;
    samples = [];
    halt(`The game server used more than its share of the processor, so it was stopped. It may start again in ${Math.round(penalty / 1000)} seconds.`);
  }, share.every);

  /**
   * A display asks for its line to the game server: refuse it, or say what to do with the line.
   * @param {Request} request
   * @returns {Promise<Response | Seat>}
   */
  async function seat(request) {
    const url = new URL(request.url);
    if (url.pathname !== basePath + "endlessmind/play") return new Response("Not found", { status: 404 });
    const guest = url.searchParams.get("guest") ?? "";
    if (!/^[a-f0-9]{32}$/.test(guest)) return new Response("Bad guest name", { status: 400 });
    // Browsers send the player's session with a connection opened by any page, so only this game's own
    // pages may connect as the player. A page on a site that card.json names under "pages" plays as a guest.
    const origin = request.headers.get("origin");
    const own = !origin || origin === new URL(base).origin || (URL.canParse(origin) && new URL(origin).host === request.headers.get("host"));
    if (!own && !elsewhere.has(origin)) return new Response("Not from this game's pages", { status: 403 });
    const id = own ? await realm.player(request) : null;
    const conn = ++connections;
    let open = true;
    /** @type {Line | null} */
    let mine = null;
    return {
      async open(line) {
        await awake();
        if (!open) return;
        if (!sealed) return line.close(1012, "the game server is not running");
        seated.set(conn, (mine = line));
        emptySince = 0;
        const records = id ? realm.records(id).map(({ text, data, time, notes }) => ({ text, data, time, note: notes?.[id]?.text })) : [];
        tell({ t: "join", p: { conn, who: id ? "player:" + id : "guest:" + guest, id, name: id ? realm.playerName(id) : "Guest", guest: "guest:" + guest, records } });
      },
      message(text) {
        // The display asking whether its line still works; the host answers, the game server never sees it.
        if (text === "ping") return mine?.send("pong");
        if (text.length > MAX_MESSAGE || !seated.has(conn)) return;
        try {
          tell({ t: "message", conn, data: JSON.parse(text) });
        } catch {
          // Not JSON: nothing a game server could use.
        }
      },
      close() {
        open = false;
        if (mine && seated.get(conn) === mine && seated.delete(conn)) tell({ t: "leave", conn });
        if (seated.size === 0 && !emptySince) emptySince = Date.now();
      },
    };
  }

  /** One of the display's files. @param {string} name its path under the game's address */
  async function file(name) {
    if (name === "" || name.endsWith("/")) name += "index.html";
    if (hidden(name) || name.includes("\\")) return null;
    try {
      const path = await Deno.realPath(join(folder, name));
      if (!path.startsWith(folder + sep) || hidden(path.slice(folder.length))) return null;
      return new Response(await Deno.readFile(path), {
        headers: { "content-type": TYPES[extname(path).toLowerCase()] ?? "application/octet-stream", "cache-control": "no-cache" },
      });
    } catch {
      return null;
    }
  }

  /** Answer a request that is not a display's line. @param {Request} request */
  async function answer(request) {
    const mine = await realm.handle(request);
    if (mine) return mine;
    const url = new URL(request.url);
    if (!url.pathname.startsWith(basePath) || (request.method !== "GET" && request.method !== "HEAD")) return new Response("Not found", { status: 404 });
    const handed = shared && options.store ? await serveRelease(options.store, [shared.id], request) : null;
    if (handed) return handed;
    const name = decodeURIComponent(url.pathname.slice(basePath.length));
    if (name === "endlessmind/board-link") {
      // A game can move to a different relay while it is running.
      const board = relayed ? new URL("endlessmind/board", relayed.relay).href : options.board ?? null;
      return Response.json(board, { headers: { "cache-control": "no-store" } });
    }
    if (name === "endlessmind/play.js") {
      return new Response(await Deno.readFile(PLAY_JS), { headers: { "content-type": TYPES[".js"], "cache-control": "no-cache", "access-control-allow-origin": "*" } });
    }
    return (await file(name)) ?? new Response("Not found", { status: 404 });
  }

  /** Answer any request for the game's address. @param {Request} request @returns {Promise<Response>} */
  async function handle(request) {
    if (request.headers.get("upgrade")?.toLowerCase() !== "websocket") return answer(request);
    const place = await seat(request);
    if (place instanceof Response) return place;
    const { socket, response } = Deno.upgradeWebSocket(request);
    socket.onopen = () => place.open({ send: (text) => socket.readyState === WebSocket.OPEN && socket.send(text), close: (code, reason) => socket.close(code, reason) });
    socket.onmessage = (event) => typeof event.data === "string" && place.message(event.data);
    socket.onclose = () => place.close();
    return response;
  }

  // While a game is being made, a changed file restarts its game server; displays reconnect by themselves.
  const watcher = options.watch ? Deno.watchFs(folder) : null;
  if (watcher) {
    (async () => {
      /** @type {ReturnType<typeof setTimeout> | undefined} */
      let soon;
      for await (const event of watcher) {
        if (event.kind === "access" || event.paths.every((path) => hidden(path.slice(folder.length)))) continue;
        clearTimeout(soon);
        soon = setTimeout(() => halt("A file changed, so the game server starts again."), 200);
      }
    })().catch(() => {});
  }

  await awake();
  isOpen();
  return {
    realm,
    /** The address players use. A game that moved to another relay has a new one. */
    get base() {
      return base;
    },
    /** The release this game hands to other hosts, or null. */
    release: shared,
    handle,
    /** Whether the game server is running now. */
    get awake() {
      return sealed !== null;
    },
    async stop() {
      if (stopped) return;
      stopped = true;
      clearInterval(pinging);
      clearInterval(sharing);
      clearTimeout(ringing);
      clearTimeout(pause);
      watcher?.close();
      relayed?.stop();
      for (const line of [...seated.values()]) line.close(1001, "the game is closing");
      const child = sealed?.child;
      await sealed?.writer.close().catch(() => {});
      await child?.status;
      if (writing) {
        clearTimeout(writing);
        await write();
      }
    },
  };
}
