// Clown Sausage Hen Vessel: the rules in examples/clown/world.js, and the game server's timer and records.

import { createWorld, FEWEST, H, halfWidth, keepOnDeck, OVER_MS, R, SAFE_MS, W, WIN } from "../examples/clown/world.js";
import server, { deck } from "../examples/clown/game.js";

/** @param {unknown} ok @param {string} what */
function check(ok, what) {
  if (!ok) throw new Error(what);
}

/** Two people side by side, the computer hens parked far off; `a` holds the sausage. */
function duel() {
  const world = createWorld(() => 0.5);
  world.addPlayer(1, "a", 0);
  world.addPlayer(2, "b", 0);
  for (const [id, actor] of world.actors) if (actor.bot) world.actors.delete(id);
  const a = world.actors.get(1), b = world.actors.get(2);
  if (!a || !b) throw new Error("players missing");
  Object.assign(a, { x: 300, y: 500 });
  Object.assign(b, { x: 340, y: 500 });
  world.clown = 1;
  world.safeUntil = SAFE_MS;
  world.nextWave = Infinity;
  return { world, a, b };
}

Deno.test("a touch steals the sausage, but not during the safe time", () => {
  const { world, a, b } = duel();
  world.tick(SAFE_MS - 1);
  check(world.clown === 1, "stolen during the safe time");
  world.tick(SAFE_MS);
  check(world.clown === 2, "no steal");
  check(world.safeUntil === 2 * SAFE_MS, "the new clown is not safe");
  check(Math.hypot(a.x - b.x, a.y - b.y) > R * 2, "the robbed one did not tumble away");
});

Deno.test("holding the sausage scores seconds; 60 wins and a new round follows", () => {
  const { world, a, b } = duel();
  b.x = 100;
  world.tick(0);
  world.tick(100);
  check(Math.abs(a.score - 0.1) < 1e-9 && b.score === 0, "wrong score");
  a.score = WIN - 0.05;
  check(world.tick(200) === a && world.over?.name === "a", "no winner");
  world.tick(300);
  check(world.over && a.score === WIN, "the round went on");
  world.tick(200 + OVER_MS);
  check(!world.over && world.round === 2 && a.score === 0 && world.clown !== null, "no new round");
});

Deno.test("computer hens fill up to four and leave when people come", () => {
  const world = createWorld();
  const bots = () => [...world.actors.values()].filter((a) => a.bot).length;
  world.addPlayer(1, "a", 0);
  check(world.actors.size === FEWEST && bots() === 3, "not filled");
  check((world.clown ?? 0) < 0, "a lone player should start as a hen");
  for (let id = 2; id <= 6; id++) world.addPlayer(id, `p${id}`, 0);
  check(world.actors.size === 6 && bots() === 0, "computer hens stayed");
  check(world.actors.has(world.clown ?? 0), "the sausage left with a computer hen");
  for (let id = 2; id <= 6; id++) world.removePlayer(id, 0);
  check(bots() === 3 && world.actors.has(world.clown ?? 0), "not refilled");
});

Deno.test("nobody gets off the deck", () => {
  for (const [x, y] of [[-999, -999], [999, -999], [-999, 999], [999, 999], [0, 100]]) {
    const at = { x, y };
    keepOnDeck(at);
    check(at.y >= R && at.y <= H - R && Math.abs(at.x - W / 2) <= halfWidth(at.y) - R + 1e-9, `off deck at ${x},${y}`);
  }
  const world = createWorld();
  world.addPlayer(1, "a", 0);
  world.steer(1, 1000, 0);
  check(world.actors.get(1)?.ix === 1, "a move was not limited");
  for (let now = 0; now < 30000; now += 80) {
    world.tick(now);
    for (const a of world.actors.values()) check(Math.abs(a.x - W / 2) <= halfWidth(a.y) - R + 1e-6, "walked off");
  }
});

Deno.test("no timer while nobody is connected; a signed-in winner is offered a record", () => {
  /** @type {(number | null)[]} */
  const timers = [];
  /** @type {any[]} */
  const offers = [];
  /** @type {any} */
  let last;
  /** @type {import("../host/sealed.js").Game} */
  const game = {
    send: (_p, m) => (/** @type {any} */ (m).type === "t" ? (last = m) : undefined),
    load: () => undefined,
    save: () => {},
    timer: (ms) => void timers.push(ms),
    offer: (_p, records) => void offers.push(...records),
    players: () => [],
  };
  const player = { conn: 1, who: "player:x", id: "x", name: "Ann", guest: "guest:y", records: [] };
  server.start(game);
  check(timers.at(-1) === null, "timer at start");
  server.join(game, player);
  check(timers.at(-1) === 80, "no timer with a player");
  const me = deck().actors.get(1);
  if (!me) throw new Error("player missing");
  deck().clown = 1;
  deck().safeUntil = Infinity;
  me.score = WIN;
  server.timer(game);
  server.timer(game);
  check(last.over?.name === "Ann", "Ann did not win");
  check(offers.length === 1 && offers[0].data.wins === 1, "not offered one record");
  server.leave(game, player);
  check(timers.at(-1) === null, "timer left running");
  const before = timers.length;
  server.timer(game);
  check(timers.length === before, "timer set again with nobody there");
});
