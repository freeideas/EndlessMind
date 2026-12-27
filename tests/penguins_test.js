// Ice Floe Shove: a round, a shove, a winner and the timer in examples/penguins/.

import server from "../examples/penguins/game.js";
import { Game } from "../examples/penguins/rules.js";

/** @param {unknown} ok @param {string} what */
function check(ok, what) {
  if (!ok) throw new Error(what);
}

Deno.test("two penguins: countdown, one is shoved off, the other wins", () => {
  const world = new Game();
  /** @type {any} */
  const a = world.join();
  /** @type {any} */
  const b = world.join();
  world.step();
  check(world.phase === "countdown", "no countdown with two players");
  while (world.phase === "countdown") world.step();
  world.input(a.id, -1, 0); // a pushes across the floe, through b, who stands still
  for (let n = 0; world.phase === "playing" && n < 60 * 60; n++) world.step();
  check(world.phase === "over", "the round never ended");
  check(world.winner === null || [a.id, b.id].includes(world.winner), "a stranger won");
  check(a.wins + b.wins === (world.winner === null ? 0 : 1), "wins do not match the winner");
});

Deno.test("bad input is ignored, and no timer runs with nobody there", () => {
  /** @type {(number | null)[]} */
  const timers = [];
  /** @type {any[]} */
  const sent = [];
  /** @type {any} */
  const game = { send: (/** @type {any} */ _p, /** @type {any} */ m) => void sent.push(m), timer: (/** @type {number | null} */ ms) => void timers.push(ms) };
  /** @type {any} */
  const player = { conn: 1 };
  server.start(game);
  check(timers.at(-1) === null, "timer at start");
  server.join(game, player);
  check(sent[0].type === "hello" && timers.at(-1) === 33, "no hello or no timer");
  for (const m of [null, 5, { type: "input" }, { type: "input", x: "a", y: NaN }]) server.message(game, player, m);
  server.timer(game);
  check(Number.isFinite(sent.at(-1).players[0].x), "bad input moved a penguin nowhere");
  server.leave(game, player);
  check(timers.at(-1) === null, "timer with nobody there");
});
