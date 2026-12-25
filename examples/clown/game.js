// The game server of Clown Sausage Hen Vessel. It owns the truth: displays only say which way they
// want to go, the rules in world.js move everyone about 12 times a second, and every display hears
// where everyone is. No timer is set while nobody is connected.

import { createWorld } from "./world.js";

const TICK_MS = 80;
const FORGET_MS = 30000; // a deck left empty this long starts over

const FIRST = ["Soggy", "Captain", "Wobbly", "Sir", "Lady", "Salty", "Grumpy", "Fancy", "Sneaky", "Sticky", "Dizzy", "Mighty"];
const LAST = ["Noodle", "Pickle", "Biscuit", "Waffle", "Turnip", "Drumstick", "Pudding", "Barnacle", "Mustard", "Dumpling", "Kipper", "Bonk"];

/** A made-up name that stays the same for one browser. @param {string} seed */
export function funnyName(seed) {
  let n = 2166136261;
  for (const c of seed) n = Math.imul(n ^ c.charCodeAt(0), 16777619) >>> 0;
  return `${FIRST[n % FIRST.length]} ${LAST[(n >>> 8) % LAST.length]}`;
}

/**
 * @typedef {import("../../host/sealed.js").Game} Game
 * @typedef {import("../../host/sealed.js").Player} Player
 */

let world = createWorld();
/** Everyone connected, by connection. @type {Map<number, Player>} */
let players = new Map();
/** Scores of those who left this round, so that a dropped line costs nothing. @type {Map<string, { round: number, score: number }>} */
let kept = new Map();
let ticking = false;
let emptied = 0;

/** The deck as it is now, for the tests. */
export const deck = () => world;

/** @param {Game} game */
function keepTime(game) {
  const wanted = players.size > 0;
  if (wanted === ticking) return;
  ticking = wanted;
  game.timer(wanted ? TICK_MS : null);
}

/** What every display needs to draw the deck. @param {number} now */
function picture(now) {
  const { actors, clown, safeUntil, wave, over } = world;
  return {
    type: "t",
    p: [...actors.values()].map((a) => [a.id, Math.round(a.x), Math.round(a.y), Math.round(a.vx), Math.round(a.vy), a.name, Math.floor(a.score * 10) / 10, now < a.dizzyUntil ? 1 : 0]),
    clown,
    safe: Math.max(0, safeUntil - now),
    wave: wave ? wave.dir : 0,
    over: over ? { id: over.id, name: over.name } : null,
  };
}

/** @param {Game} game */
function tell(game) {
  const now = picture(Date.now());
  for (const player of players.values()) game.send(player, now);
}

/** A signed-in winner is offered a record. @param {Game} game @param {Player} player */
function award(game, player) {
  const wins = (game.load(player.who)?.wins ?? 0) + 1;
  game.save(player.who, { wins });
  game.offer(player, [{ text: `Won round ${wins} of Clown Sausage Hen Vessel: held the sausage for 60 seconds.`, data: { wins } }]);
  game.send(player, { type: "record" });
}

export default {
  /** @param {Game} game */
  start(game) {
    world = createWorld();
    players = new Map();
    kept = new Map();
    ticking = false;
    emptied = 0;
    game.timer(null);
  },

  /** @param {Game} game @param {Player} player */
  join(game, player) {
    const now = Date.now();
    if (!players.size && emptied && now - emptied > FORGET_MS) {
      world = createWorld();
      kept = new Map();
    }
    players.set(player.conn, player);
    const name = (player.id && player.name) || funnyName(player.guest);
    const before = kept.get(player.guest);
    world.addPlayer(player.conn, name, now, before?.round === world.round ? before.score : 0);
    game.send(player, { type: "you", id: player.conn, name, player: player.id });
    game.send(player, picture(now));
    keepTime(game);
  },

  /** @param {Game} game @param {Player} player */
  leave(game, player) {
    const now = Date.now();
    const actor = world.actors.get(player.conn);
    if (actor) kept.set(player.guest, { round: world.round, score: actor.score });
    players.delete(player.conn);
    world.removePlayer(player.conn, now);
    if (!players.size) {
      emptied = now;
      world.pause();
    }
    keepTime(game);
  },

  /** @param {Game} _game @param {Player} player @param {any} asked */
  message(_game, player, asked) {
    if (asked?.type === "steer") world.steer(player.conn, asked.x, asked.y);
  },

  /** @param {Game} game */
  timer(game) {
    ticking = false;
    if (players.size) {
      const winner = world.tick(Date.now());
      const player = winner && players.get(winner.id);
      if (player?.id) award(game, player);
      tell(game);
    }
    keepTime(game);
  },
};
