// Two Mice, One Cheese: grabbing, stealing, winning, a dropped phone and the timer in examples/mice/.

import server from "../examples/mice/game.js";
import { createState, makeMouse, MAX_MICE, step } from "../examples/mice/rules.js";

/** @param {unknown} ok @param {string} what */
function check(ok, what) {
  if (!ok) throw new Error(what);
}

Deno.test("a mouse grabs the cheese, another steals it, and 20 seconds win", () => {
  /** @type {any} */
  const s = createState();
  s.mice.push(makeMouse(0), makeMouse(1));
  s.mice[0].input = { x: 1, y: 0 };
  for (let n = 0; n < 600 && s.holder === null; n++) step(s, 1 / 120);
  check(s.holder === 0, "the first mouse there did not get the cheese");
  s.mice[0].input = { x: 0, y: 0 };
  for (let n = 0; n < 130; n++) step(s, 1 / 120);
  s.mice[1].input = { x: -1, y: 0 };
  for (let n = 0; n < 600 && s.holder === 0; n++) step(s, 1 / 120);
  check(s.holder === 1, "a bump did not steal the cheese");
  s.mice[1].input = { x: 0, y: 0 };
  for (let n = 0; n < 30 * 120; n++) step(s, 1 / 120);
  check(s.winner === 1 && s.mice[1].score === 20, "holding it for 20 seconds did not win");
});

Deno.test("scores survive a dropped phone, a ninth player watches, bad input is ignored, and nobody means no timer", () => {
  const realNow = Date.now;
  let now = 1000;
  Date.now = () => now;
  try {
    /** @type {any} */
    const inbox = {};
    /** @type {(number | null)[]} */
    const timers = [];
    /** @type {any} */
    const game = { send: (/** @type {any} */ p, /** @type {any} */ m) => void (inbox[p.conn] = m), timer: (/** @type {number | null} */ ms) => void timers.push(ms) };
    /** @param {number} i @returns {any} */
    const player = (i) => ({ conn: i, who: `guest:${i}`, id: null, name: "Guest" });
    const run = (/** @type {number} */ s) => {
      for (let i = 0; i < s * 30; i++) { now += 33; server.timer(game); }
    };
    server.start(game);
    check(timers.at(-1) === null, "timer at start");
    server.join(game, player(1));
    server.join(game, player(2));
    run(4);
    check(inbox[1].phase === "playing", "two players did not start a round");
    server.message(game, player(1), { type: "input", x: 1, y: 0 });
    run(1.45);
    server.message(game, player(1), { type: "input", x: 0, y: 0 });
    for (const m of [null, 5, { type: "input" }, { type: "input", x: "a", y: NaN }]) server.message(game, player(2), m);
    run(5);
    const score = inbox[1].mice[0].score;
    check(score > 3, "holding the cheese does not score");
    server.leave(game, player(1));
    run(0.1);
    server.join(game, player(1));
    run(0.1);
    check(inbox[1].mice.find((/** @type {any} */ m) => m.seat === inbox[1].you).score >= score - 0.1, "a dropped phone lost its score");
    for (let i = 3; i <= MAX_MICE + 1; i++) server.join(game, player(i));
    run(0.1);
    check(inbox[1].mice.length === MAX_MICE && inbox[MAX_MICE + 1].you === null, "the ninth player is not watching");
    check(inbox[1].mice.every((/** @type {any} */ m) => Number.isFinite(m.x) && Number.isFinite(m.y)), "bad input moved a mouse nowhere");
    for (let i = 1; i <= MAX_MICE + 1; i++) server.leave(game, player(i));
    check(timers.at(-1) === null, "timer with nobody there");
  } finally {
    Date.now = realNow;
  }
});
