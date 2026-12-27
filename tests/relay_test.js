// The relay: a game on one computer is played at an address of its own on another.

import assert from "node:assert/strict";
import { join } from "node:path";
import { runGame } from "../host/host.js";
import { runHost } from "../host/hosting.js";
import { chosenNamesFile, openSiteNames, refuse, relayedBase, siteBase, siteNamesFile, whyNotName } from "../host/relay.js";
import { newWords, signerFromWords } from "../shared/keys.js";
import { isSiteWords, siteWords } from "../shared/names.js";
import { addSignature } from "../shared/signed.js";
import { makeMaze, solution } from "../examples/maze/maze.js";

let nextPort = 18900 + Math.floor(Math.random() * 500);

/** A host that only relays, on this computer. Names under `localhost` all lead here, so each game gets a site of its own. */
async function relaying(games = 20, kept = "") {
  const port = nextPort++;
  /** @type {string[]} */
  const said = [];
  const store = kept || (await Deno.makeTempDir());
  const host = await runHost({ base: `http://localhost:${port}/`, port, games, entryPortal: false, store, log: (text) => said.push(text) });
  const relay = {
    games: host.games,
    async stop() {
      await host.stop();
      // A store given is the caller's to remove.
      if (!kept) await Deno.remove(store, { recursive: true });
    },
  };
  return { relay, said, port, store, base: host.base };
}

/**
 * A game reached through `relay`, made here unless `folder` names one. With `relay` true, it is found among `hosts`.
 * @param {string | true} relay @param {{ folder?: string, link?: unknown, server?: string, data?: string, hosts?: { relays(): Promise<string[]> }, leaveRelay?: number }} [game]
 */
async function relayed(relay, game = {}) {
  const temp = await Deno.makeTempDir();
  let folder = game.folder;
  if (!folder) {
    folder = join(temp, "game");
    await Deno.mkdir(folder);
    await Deno.writeTextFile(join(folder, "card.json"), JSON.stringify({ name: "Test", description: "A test game.", link: game.link }));
    await Deno.writeTextFile(join(folder, "game.js"), game.server ?? `export default { message(game, player, data) { game.send(player, data === "who" ? player.who : data); } };`);
    await Deno.writeTextFile(join(folder, "index.html"), "<!doctype html><title>Test</title>");
    await Deno.writeFile(join(folder, "big.bin"), Uint8Array.from({ length: 300000 }, (_, i) => (i * 7) % 251));
  }
  const port = nextPort++;
  /** @type {string[]} */
  const said = [];
  const data = game.data ?? join(temp, "data");
  /** @type {Awaited<ReturnType<typeof runGame>>} */
  let host;
  try {
    host = await runGame({ folder, port, relay, data, hosts: game.hosts, leaveRelay: game.leaveRelay, log: (text) => said.push(text) });
  } catch (error) {
    // A relay that refuses the game, or none at all: nothing is left behind.
    await Deno.remove(temp, { recursive: true });
    throw error;
  }
  return {
    host,
    said,
    port,
    data,
    base: host.base,
    async stop() {
      await host.stop();
      // A folder given for the game's data is the caller's to remove.
      await Deno.remove(temp, { recursive: true });
    },
  };
}

/** A display's line to the game server. @param {string} base the game's address @param {string} [guest] @param {Record<string, string>} [headers] */
async function display(base, guest = "0123456789abcdef0123456789abcdef", headers = {}) {
  // Deno's WebSocket takes headers, which a browser's does not; a browser sends its own cookies.
  const socket = new WebSocket(base.replace(/^http/, "ws") + "endlessmind/play?guest=" + guest, /** @type {any} */ ({ headers }));
  /** @type {any[]} */
  const heard = [];
  /** @type {(() => void)[]} */
  const waiting = [];
  socket.onmessage = (event) => {
    heard.push(JSON.parse(event.data));
    waiting.splice(0).forEach((wake) => wake());
  };
  const closed = new Promise((done) => (socket.onclose = () => done(null)));
  closed.then(() => waiting.splice(0).forEach((wake) => wake()));
  await new Promise((done, failed) => {
    socket.onopen = () => done(null);
    socket.onerror = () => failed(new Error("could not connect"));
  });
  return {
    closed,
    /** @param {unknown} data */
    send: (data) => socket.send(JSON.stringify(data)),
    /** The next message, or null if the line closed first. */
    async next() {
      while (!heard.length && socket.readyState === WebSocket.OPEN) await new Promise((wake) => waiting.push(() => wake(null)));
      return heard.shift() ?? null;
    },
    async close() {
      socket.close();
      await closed;
    },
  };
}

/** @param {() => boolean | Promise<boolean>} done */
async function until(done, ms = 15000) {
  for (const end = Date.now() + ms; !(await done());) {
    assert(Date.now() < end, "waited too long");
    await new Promise((wake) => setTimeout(wake, 50));
  }
}

/** @param {string} address */
const status = (address) => fetch(address).then((answer) => (answer.body?.cancel(), answer.status));

Deno.test("Endless Maze on one computer is played at an address of its own on a relay", async () => {
  const { relay, base } = await relaying();
  const game = await relayed(base, { folder: "examples/maze" });
  try {
    assert.equal(game.base, await siteBase(base, game.host.realm.id));
    assert.deepEqual(relay.games(), [game.host.realm.id]);
    assert.match(await (await fetch(game.base)).text(), /Endless Maze/);
    assert.equal(await (await fetch(game.base + "maze.js")).text(), await Deno.readTextFile("examples/maze/maze.js"));
    assert.equal(await status(game.base + ".data/realm-secret.txt"), 404);
    assert.equal(await status(game.base + "endlessmind/play.js"), 200);

    // The realm names the relayed address as its own, so sign-in notes made for it are accepted.
    const card = await (await fetch(game.base + "endlessmind-card.json")).json();
    assert.deepEqual(card.play, [game.base]);
    const start = await (await fetch(game.base + "endlessmind/start", { method: "POST" })).json();
    assert(JSON.stringify(start).includes(game.base + "join/"), "the join address is on the relay");

    let line = await display(game.base);
    assert.deepEqual(await line.next(), { type: "state", player: null, reached: 1, best: {} });
    line.send({ type: "start", n: 1, level: 1 });
    const { run } = await line.next();
    const moves = solution(makeMaze(1));
    await new Promise((wake) => setTimeout(wake, moves.length * 10 + 20));
    line.send({ type: "finish", run, moves });
    assert.equal((await line.next()).reached, 2);
    await line.close();

    // The maker, on the game's own computer, is the same guest with the same progress.
    line = await display(`http://localhost:${game.port}/`);
    assert.equal((await line.next()).reached, 2);
    await line.close();
  } finally {
    await game.stop();
    await relay.stop();
  }
  assert.equal(game.said.join("\n"), "");
});

Deno.test("a relay passes big files, posted bodies and refusals unchanged", async () => {
  const { relay, base } = await relaying();
  const game = await relayed(base);
  try {
    const big = new Uint8Array(await (await fetch(game.base + "big.bin")).arrayBuffer());
    assert.equal(big.length, 300000);
    assert(big.every((byte, i) => byte === (i * 7) % 251));

    const posted = await fetch(game.base + "join/NOSUCHCODE", { method: "POST", body: JSON.stringify({ any: "thing" }) });
    const direct = await fetch(`http://localhost:${game.port}/join/NOSUCHCODE`, { method: "POST", body: JSON.stringify({ any: "thing" }) });
    assert.equal(posted.status, direct.status);
    assert.equal(await posted.text(), await direct.text());
    assert.equal(await status(game.base + "missing.html"), 404);

    // A line the game refuses is closed, and one it accepts carries messages both ways.
    const refused = new WebSocket(game.base.replace(/^http/, "ws") + "endlessmind/play?guest=short");
    refused.onerror = () => {};
    await new Promise((done) => (refused.onclose = done));
    let line = await display(game.base);
    line.send({ hello: "there" });
    assert.deepEqual(await line.next(), { hello: "there" });
    await line.close();

    // A display asking whether its line still works hears from the host itself, through the relay
    // and straight; the game server never sees the question.
    for (const where of [game.base, `http://localhost:${game.port}/`]) {
      const asking = new WebSocket(where.replace(/^http/, "ws") + "endlessmind/play?guest=0123456789abcdef0123456789abcdef");
      await new Promise((done) => (asking.onopen = done));
      asking.send("ping");
      assert.equal(await new Promise((done) => (asking.onmessage = (event) => done(event.data))), "pong");
      asking.close();
      await new Promise((done) => (asking.onclose = done));
    }

    // The browser's session travels both ways, so the game knows a signed-in player through a relay.
    const out = await fetch(game.base + "endlessmind/signout", { method: "POST" });
    await out.body?.cancel();
    assert.match(out.headers.get("set-cookie") ?? "", /Max-Age=0/);
    const [cookie] = (out.headers.get("set-cookie") ?? "").split("=");
    const player = (await signerFromWords(await newWords())).id;
    game.host.realm.data.sessions["a".repeat(48)] = { player, created: Date.now() };
    line = await display(game.base, "0123456789abcdef0123456789abcdef", { cookie: `${cookie}=${"a".repeat(48)}` });
    line.send("who");
    assert.equal(await line.next(), "player:" + player);
    await line.close();
  } finally {
    await game.stop();
    await relay.stop();
  }
});

Deno.test("a relayed game is at its site name; its long address sends browsers there and still answers the rest", async () => {
  const { relay, base, store } = await relaying();
  const game = await relayed(base);
  try {
    const id = game.host.realm.id;
    const long = relayedBase(base, id);
    const words = await siteWords(id);
    assert(isSiteWords(words));
    assert.equal(game.base, relayedBase(base, words));
    assert.match(await Deno.readTextFile(siteNamesFile(store)), new RegExp(`^${words} ${id}$`, "m"));

    // A page at the long address leads to the same page at the site name.
    const page = await fetch(long + "index.html?level=2", { redirect: "manual" });
    await page.body?.cancel();
    assert.equal(page.status, 302);
    assert.equal(page.headers.get("location"), game.base + "index.html?level=2");
    // Anything else is answered there too: a sign-in code asked for, and a display's line.
    const start = await fetch(long + "endlessmind/start", { method: "POST" });
    assert.equal(start.status, 200);
    assert(JSON.stringify(await start.json()).includes(game.base + "join/"), "sign-in codes name the site name");
    const line = await display(long);
    line.send("who");
    assert.match(String(await line.next()), /^guest:/);
    await line.close();

    // A site name nobody holds leads nowhere.
    assert.equal(await status(relayedBase(base, "labor-burst-aisle-panel")), 503);
    assert.deepEqual(relay.games(), [id]);
  } finally {
    await game.stop();
    await relay.stop();
  }
});

Deno.test("a site name stays with the first ID given it, across restarts; another ID with the same words gets its long address", async () => {
  const temp = await Deno.makeTempDir();
  const store = join(temp, "store");
  const words = await newWords();
  const id = (await signerFromWords(words)).id;
  const name = await siteWords(id);
  const earlier = (await signerFromWords(await newWords())).id;
  await Deno.mkdir(join(temp, "late"));
  await Deno.writeTextFile(join(temp, "late", "realm-secret.txt"), words + "\n");
  // Two IDs that make the same four words take about 2^43 tries to find, so the relay is told that
  // another ID was given this game's words first, as if it had been.
  await Deno.mkdir(store);
  await Deno.writeTextFile(siteNamesFile(store), `${name} ${earlier}\n`);
  try {
    for (let round = 0; round < 2; round++) {
      // The same before and after the relay restarts.
      const { relay, base } = await relaying(20, store);
      const game = await relayed(base, { data: join(temp, "late") });
      try {
        assert.equal(game.base, relayedBase(base, id));
        assert(game.said.some((text) => text.includes("Another game holds this game's site name")), game.said.join("\n"));
        // The long address is the game's own here, so nothing is sent on.
        assert.equal(await status(game.base), 200);
        assert.equal(await status(relayedBase(base, name)), 503);
        const card = await (await fetch(game.base + "endlessmind-card.json")).json();
        assert.deepEqual(card.play, [game.base]);
        // A game with words of its own still gets them, and keeps them after the restart.
        const other = await relayed(base);
        assert.equal(other.base, await siteBase(base, other.host.realm.id));
        await other.stop();
      } finally {
        await game.stop();
        await relay.stop();
      }
    }
    const names = await openSiteNames(store);
    assert.equal(names.holder(name), earlier);
    assert.equal(await names.claim(id), null);
    assert.equal(await names.claim(earlier), name);
    assert.equal((await Deno.readTextFile(siteNamesFile(store))).trim().split("\n").length, 3, "each name is written once");
  } finally {
    await Deno.remove(temp, { recursive: true });
  }
});

Deno.test("a relay gives a realm's address only to whoever proves they are that realm", async () => {
  const { relay, base, port } = await relaying();
  const realm = await signerFromWords(await newWords());
  const thief = await signerFromWords(await newWords());
  /**
   * Dial the relay and answer its hello with whatever `note` makes.
   * @param {(nonce: string) => Promise<any>} note @param {Record<string, unknown>} [extra]
   */
  async function dialing(note, extra = { siteNames: true }) {
    const socket = new WebSocket(`ws://localhost:${port}/endlessmind/relay`);
    /** @type {any[]} */
    const heard = [];
    socket.onmessage = async (event) => {
      const m = JSON.parse(event.data);
      heard.push(m);
      if (m.t === "hello") socket.send(JSON.stringify({ t: "note", note: await note(m.nonce), ...extra }));
    };
    return { socket, heard, closed: new Promise((done) => (socket.onclose = done)) };
  }
  /** @param {string} nonce */
  const honest = (nonce) => ({ v: 1, type: "relay", signers: [realm.id], time: Date.now(), relay: base, nonce });
  try {
    const attempts = [
      async (/** @type {string} */ nonce) => addSignature(honest(nonce), thief),
      async (/** @type {string} */ nonce) => addSignature({ ...honest(nonce), nonce: "0".repeat(32) }, realm),
      async (/** @type {string} */ nonce) => addSignature({ ...honest(nonce), relay: "http://another.example/" }, realm),
      async (/** @type {string} */ nonce) => ({ ...(await addSignature(honest(nonce), realm)), time: 1 }),
      // Notes of the wrong shape, from anyone at all, are turned away like any other and the relay carries on.
      async () => null,
      async () => ({ v: 1, type: "relay" }),
      async (/** @type {string} */ nonce) => ({ ...honest(nonce), signers: "x", sigs: 1 }),
    ];
    for (const attempt of attempts) {
      const tried = await dialing(attempt);
      await tried.closed;
      assert.deepEqual(tried.heard.map((m) => m.t), ["hello"]);
      assert.deepEqual(relay.games(), []);
    }
    assert.equal(await status(await siteBase(base, realm.id)), 503);

    const real = await dialing(async (nonce) => addSignature(honest(nonce), realm));
    await until(() => real.heard.length === 2);
    assert.deepEqual(real.heard[1], { t: "ready", base: await siteBase(base, realm.id) });
    assert.deepEqual(relay.games(), [realm.id]);
    // A message that is not an object, such as `null`, ends that game's line and nothing else.
    real.socket.send("null");
    await real.closed;
    await until(() => relay.games().length === 0);

    // A host program from before site names does not say it knows them, and is given its long address.
    const before = await dialing(async (nonce) => addSignature(honest(nonce), realm), {});
    await until(() => before.heard.length === 2);
    assert.deepEqual(before.heard[1], { t: "ready", base: relayedBase(base, realm.id) });
    // It holds its site name from before, but it is not there now, so pages stay at its long address.
    // (This game never answers, so a request passed to it is still waiting when it is given up.)
    await assert.rejects(fetch(relayedBase(base, realm.id), { redirect: "manual", signal: AbortSignal.timeout(1000) }));
    assert.equal(await status(await siteBase(base, realm.id)), 503);
    before.socket.close();
    await before.closed;
    await until(() => relay.games().length === 0);
  } finally {
    await relay.stop();
  }
});

Deno.test("a relay's admin chooses who is relayed, and can refuse an ID for good, at once", async () => {
  const temp = await Deno.makeTempDir();
  const port = nextPort++;
  const store = join(temp, "store");
  const words = await newWords();
  const chosen = (await signerFromWords(words)).id;
  await Deno.mkdir(join(temp, "chosen"));
  await Deno.writeTextFile(join(temp, "chosen", "realm-secret.txt"), words + "\n");
  /** @type {string[]} */
  const said = [];
  const host = await runHost({ base: `http://localhost:${port}/`, port, relay: [chosen], entryPortal: false, store, hosts: [], log: (text) => said.push(text) });
  const base = host.base;
  /** @type {Awaited<ReturnType<typeof relayed>>[]} */
  const games = [];
  try {
    // Only the IDs the admin named are relayed, and the host's card does not invite anyone else.
    assert.equal((await host.hosts.card())?.relay, undefined);
    await assert.rejects(() => relayed(base), /does not relay this game/);
    const game = await relayed(base, { data: join(temp, "chosen") });
    games.push(game);
    assert.deepEqual(host.games(), [chosen]);
    assert.equal(await status(game.base), 200);

    // Refused for good: dropped at once, and told so.
    await host.refuse(chosen);
    assert.deepEqual(host.games(), []);
    assert.equal(await status(game.base), 503);
    await until(() => game.said.some((line) => /does not relay this game/.test(line)));
    assert.match(await Deno.readTextFile(join(store, "refused.txt")), new RegExp(chosen));
  } finally {
    for (const game of games) await game.stop();
    await host.stop();
    await Deno.remove(temp, { recursive: true });
  }

  // A host that relays anyone drops a game its admin refuses from another program (`endlessmind refuse`).
  const open = await relaying();
  const game = await relayed(open.base);
  try {
    assert.deepEqual(open.relay.games(), [game.host.realm.id]);
    await refuse(open.store, game.host.realm.id);
    await until(() => open.relay.games().length === 0);
    assert.equal(await status(game.base), 503);
    await assert.rejects(() => relayed(open.base, { data: game.data }), /does not relay this game/);
  } finally {
    await game.stop();
    await open.relay.stop();
  }
});

Deno.test("a relayed game is gone while its computer is off, and back at the same address afterwards", async () => {
  const { relay, base } = await relaying(1);
  const data = await Deno.makeTempDir();
  let game = await relayed(base, { data });
  const address = game.base;
  try {
    const line = await display(address);
    await game.stop();
    await line.closed;
    await until(async () => (await status(address)) === 503);

    // The relay has room for one game, so another realm waits its turn.
    const first = await relayed(base);
    game = await relayed(base, { data });
    assert.match(game.said.join("\n"), /no room/);
    assert.equal(await status(address), 503);
    await first.stop();
    await until(async () => (await status(address)) === 200);
    assert.equal(game.base, address);
    const again = await display(address);
    again.send(1);
    assert.equal(await again.next(), 1);
    await again.close();
  } finally {
    await game.stop();
    await relay.stop();
    await Deno.remove(data, { recursive: true });
  }
});

Deno.test("a game whose relay was found moves to another once it is gone a while, and says the new link; a named relay is kept", async () => {
  const first = await relaying();
  const second = await relaying();
  let firstUp = true;
  const hosts = { relays: async () => (firstUp ? [first.base, second.base] : [second.base]) };
  const found = await relayed(true, { hosts, leaveRelay: 1500 });
  const named = await relayed(first.base, { leaveRelay: 1500 });
  try {
    const old = found.base;
    assert.equal(old, await siteBase(first.base, found.host.realm.id));
    assert.equal(await status(old), 200);
    await first.relay.stop();
    firstUp = false;

    // While the relay is merely gone for a moment, the game keeps dialing it.
    await until(() => found.said.some((text) => /not answering/.test(text)));
    assert.equal(found.host.base, old);

    // Gone for longer, the game moves, and its link changes, since it holds the relay's name.
    await until(() => found.said.some((text) => text.startsWith("Play at ")));
    const now = await siteBase(second.base, found.host.realm.id);
    assert.equal(found.host.base, now);
    assert.deepEqual(second.relay.games(), [found.host.realm.id]);
    assert(found.said.includes(`Play at ${now} from now on. The old link, ${old}, no longer works: send the new one to everyone you gave the old one to.`), found.said.join("\n"));
    assert.match(await (await fetch(now)).text(), /Test/);
    const card = await (await fetch(now + "endlessmind-card.json")).json();
    assert.deepEqual(card.play, [now], "the realm card names the new address");
    const line = await display(now);
    line.send("who");
    assert.match(String(await line.next()), /^guest:/);
    await line.close();

    // A relay the maker named is never left.
    assert(!named.said.some((text) => /moving/.test(text)));
    assert.equal(named.host.base, await siteBase(first.base, named.host.realm.id));
  } finally {
    await found.stop();
    await named.stop();
    await second.relay.stop();
  }
});

/** Where a page at an address leads. @param {string} address */
async function leads(address) {
  const answer = await fetch(address, { redirect: "manual" });
  await answer.body?.cancel();
  return answer.status === 302 ? answer.headers.get("location") : answer.status;
}

Deno.test("a maker names their game's link; its other names lead there, and nobody else gets it", async () => {
  const temp = await Deno.makeTempDir();
  const store = join(temp, "store");
  const mine = join(temp, "mine");
  let { relay, base } = await relaying(20, store);
  /** @type {{ stop(): Promise<void> }[]} */
  const open = [];
  const start = async (/** @type {{ link?: unknown, data?: string }} */ game) => {
    const started = await relayed(base, game);
    open.push(started);
    return started;
  };
  try {
    let game = await start({ link: "tiny-tanks", data: mine });
    const id = game.host.realm.id;
    const words = await siteBase(base, id);
    assert.equal(game.base, relayedBase(base, "tiny-tanks"));
    assert.equal(await leads(game.base), 200);
    assert.equal(await leads(words + "index.html?level=2"), game.base + "index.html?level=2");
    assert.equal(await leads(relayedBase(base, id)), game.base);
    const card = await (await fetch(game.base + "endlessmind-card.json")).json();
    assert.deepEqual(card.play, [game.base], "sign-in goes by the chosen name");
    // A display that still knows the four words keeps its line.
    const line = await display(words);
    line.send("who");
    assert.match(String(await line.next()), /^guest:/);
    await line.close();

    // Someone else's game, or a copy of this one, asks for the same name.
    const copy = await start({ link: "tiny-tanks" });
    assert.equal(copy.base, await siteBase(base, copy.host.realm.id));
    assert(copy.said.some((text) => text.includes("another game has it here")), copy.said.join("\n"));
    const odd = await start({ link: "Tiny Tanks" });
    assert.equal(odd.base, await siteBase(base, odd.host.realm.id));
    assert(odd.said.some((text) => text.includes("cannot be used")), odd.said.join("\n"));

    // Named again: the name before leads to the new one, after the relay restarts too.
    await game.stop();
    await relay.stop();
    ({ relay, base } = await relaying(20, store));
    assert.equal(await leads(relayedBase(base, "tiny-tanks")), 503);
    const thief = await start({ link: "tiny-tanks" });
    assert.equal(thief.base, await siteBase(base, thief.host.realm.id), "a game that is away keeps its name");
    game = await start({ link: "big-tanks", data: mine });
    assert.equal(game.base, relayedBase(base, "big-tanks"));
    assert.equal(await leads(relayedBase(base, "tiny-tanks")), game.base);

    // Without a name again, every name leads to the four words.
    await game.stop();
    game = await start({ data: mine });
    assert.equal(game.base, await siteBase(base, id));
    assert.equal(await leads(relayedBase(base, "big-tanks")), game.base);
  } finally {
    for (const each of open) await each.stop().catch(() => {});
    await relay.stop();
    await Deno.remove(temp, { recursive: true });
  }
});

Deno.test("chosen names: which are fit, how many one game holds, and when one is free again", async () => {
  for (const name of ["ai-meat-grinder", "abc", "maze3", "a1-b2-c3"]) assert.equal(whyNotName(name), "", name);
  const words = await siteWords((await signerFromWords(await newWords())).id);
  for (const name of ["", "ab", "a--b", "-abc", "abc-", "3maze", "Maze", "ma ze", "ma.ze", "xn--abc", "m\u00e4ze", "a".repeat(41), "www", "eportal", "my-entryportal", "endless-mind-login", words, null, 7, {}]) {
    assert.notEqual(whyNotName(name), "", String(name));
  }
  const store = await Deno.makeTempDir();
  const [a, b] = [(await signerFromWords(await newWords())).id, (await signerFromWords(await newWords())).id];
  const unsure = () => undefined;
  try {
    let names = await openSiteNames(store);
    for (const name of ["one", "two", "three", "four"]) assert(await names.choose(a, name, unsure));
    assert.equal(names.holder("one"), undefined, "the oldest of four is let go");
    assert.equal(names.holder("two"), a);
    assert(!(await names.choose(b, "two", unsure)));
    assert(await names.choose(b, "two", () => false), "a game that is barred here loses its names");
    // Half a year away frees a name, unless the game is here.
    const kept = JSON.parse(await Deno.readTextFile(chosenNamesFile(store)));
    kept.three.seen -= 181 * 24 * 60 * 60 * 1000;
    await Deno.writeTextFile(chosenNamesFile(store), JSON.stringify(kept));
    names = await openSiteNames(store);
    assert(!(await names.choose(b, "three", () => true)));
    assert(await names.choose(b, "three", unsure));
    assert(!(await names.choose(b, "four", unsure)));
  } finally {
    await Deno.remove(store, { recursive: true });
  }
});
