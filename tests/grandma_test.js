// Grandma Is Looking: running, freezing, winning and the timer in examples/grandma/game.js.

import server from "../examples/grandma/game.js";

/** @param {unknown} ok @param {string} what */
function check(ok, what) {
  if (!ok) throw new Error(what);
}

Deno.test("run, freeze in time or go back, win once, no timer with nobody there", () => {
  const realNow = Date.now, realRandom = Math.random;
  let now = 1000;
  Date.now = () => now;
  Math.random = () => 0.5;
  try {
    /** @type {(number | null)[]} */
    const timers = [];
    /** @type {any[]} */
    const offers = [];
    /** @type {any} */
    let last;
    /** @type {import("../host/sealed.js").Game} */
    const game = {
      send: (_p, m) => void (last = m),
      load: () => undefined,
      save: () => {},
      timer: (ms) => void timers.push(ms),
      offer: (_p, records) => void offers.push(...records),
      players: () => [],
    };
    const player = { conn: 1, who: "player:x", id: "x", name: "Ann", guest: "guest:y", records: [] };
    const at = () => last.all[0][3];
    const tick = () => {
      now += 100;
      server.timer(game);
    };
    /** @param {string} phase */
    const until = (phase) => {
      for (let n = 0; last.phase !== phase && n < 200; n++) tick();
      check(last.phase === phase, `never ${phase}`);
    };
    server.start(game);
    check(timers.at(-1) === null, "timer at start");
    server.join(game, player);
    check(timers.at(-1) === 100, "no timer with a player");
    check(last.all.length === 3 && last.all[1][0] < 0 && last.all[2][0] < 0, "one player should race two runners of the computer's");
    const friends = [2, 3].map((conn) => ({ ...player, conn, who: "guest:" + conn, id: null, name: "Guest" }));
    for (const friend of friends) server.join(game, friend);
    check(last.all.length === 3 && last.all.every((/** @type {any[]} */ r) => r[0] > 0), "the computer's runners did not make room");
    for (const friend of friends) server.leave(game, friend);
    check(last.all.length === 3, "the computer's runners did not come back");

    server.message(game, player, { type: "hold", down: true });
    until("looking");
    check(at() > 0, "caught the moment she turned, with no time to stop");
    server.message(game, player, { type: "hold", down: false });
    const kept = at();
    for (let n = 0; n < 8; n++) tick();
    check(at() === kept, "moved or sent back while frozen");

    until("turned");
    server.message(game, player, { type: "hold", down: true });
    until("looking");
    for (let n = 0; n < 6; n++) tick();
    check(at() === 0 && last.all[0][6] === 1, "not sent back for moving");

    for (let n = 0; n < 1000 && offers.length === 0; n++) {
      server.message(game, player, { type: "hold", down: last.phase === "turned" });
      tick();
    }
    check(last.phase === "won" && last.winner === "Ann", "Ann did not win");
    check(offers.length === 1 && offers[0].data.wins === 1, "not offered one record");

    server.leave(game, player);
    check(timers.at(-1) === null, "timer left running");
    const before = timers.length;
    server.timer(game);
    check(timers.length === before, "timer set again with nobody there");
  } finally {
    Date.now = realNow;
    Math.random = realRandom;
  }
});
