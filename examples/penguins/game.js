// Ice Floe Shove's game server for Endless Mind. The rules are in rules.js; this file connects them
// to the host's calls and keeps the clock. It runs sealed, so it has no network or files of its own.
import { Game, TICK } from './rules.js';

const FRAME_MS = 33;          // step and broadcast about 30 times a second
let world = new Game();
let seats = new Map();        // connection -> { player, penguin id (null if the floe is full) }
let last = 0;

export default {
  /** @param {import("../../host/sealed.js").Game} game */
  start(game) {
    world = new Game();
    seats = new Map();
    game.timer(null);
  },

  /** @param {import("../../host/sealed.js").Game} game @param {import("../../host/sealed.js").Player} player */
  join(game, player) {
    const p = world.join();
    if (!seats.size) { last = Date.now(); game.timer(FRAME_MS); }
    seats.set(player.conn, { player, id: p && p.id });
    game.send(player, { type: 'hello', id: p && p.id });
  },

  /** @param {import("../../host/sealed.js").Game} game @param {import("../../host/sealed.js").Player} player */
  leave(game, player) {
    const seat = seats.get(player.conn);
    if (!seat) return;
    seats.delete(player.conn);
    world.leave(seat.id);
    if (!seats.size) { world = new Game(); game.timer(null); }
  },

  /** @param {import("../../host/sealed.js").Game} game @param {import("../../host/sealed.js").Player} player @param {any} msg */
  message(game, player, msg) {
    const seat = seats.get(player.conn);
    if (seat && msg?.type === 'input') world.input(seat.id, msg.x, msg.y);
  },

  /** @param {import("../../host/sealed.js").Game} game */
  timer(game) {
    if (!seats.size) return;
    const now = Date.now();
    let steps = Math.round(Math.min(now - last, 250) / (TICK * 1000));
    last = now;
    while (steps-- > 0) world.step(TICK);
    const state = world.snapshot();
    for (const { player } of seats.values()) game.send(player, state);
    game.timer(FRAME_MS);
  },
};
