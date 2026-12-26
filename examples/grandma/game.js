// Grandma Is Looking's game server. It owns the time, Grandma and everyone's place on the carpet; each
// display only says whether its player is holding to run. It runs sealed (see host/README.md).

/**
 * @typedef {import("../../host/sealed.js").Game} Game
 * @typedef {import("../../host/sealed.js").Player} Player
 * `at` is how far along the carpet, from 0 to 1.
 * @typedef {{ player: Player, name: string, hue: number, at: number, holding: boolean, wins: number, caught: number }} Runner
 */

const TICK = 100, RUN_MS = 11000, GRACE = 450;
const NAMES = ["Pickle", "Waffle", "Turnip", "Noodle", "Biscuit", "Muffin", "Radish", "Dumpling", "Crumpet", "Peanut", "Sprout", "Pretzel"];

/** Everyone connected, by connection. @type {Map<number, Runner>} */
let runners = new Map();
/** "turned" (run), "turning" (a warning), "looking" (freeze) or "won". */
let phase = "turned";
/** @type {string | null} */
let winner = null;
let until = 0, last = 0, ticking = false, joined = 0, lookStart = 0;

const rand = (/** @type {number} */ a, /** @type {number} */ b) => a + Math.random() * (b - a);

/** Start a phase. @param {string} next @param {number} now */
function set(next, now) {
  phase = next;
  if (next === "looking") lookStart = now;
  until = now + (next === "turned" ? rand(1800, 4200) : next === "turning" ? rand(450, 800) : next === "looking" ? rand(1500, 3200) : 5000);
}

/** Send everyone the whole scene. @param {Game} game */
function tell(game) {
  const all = [...runners].map(([c, r]) => [c, r.name, r.hue, Math.round(r.at * 1000) / 1000, r.holding ? 1 : 0, r.wins, r.caught]);
  for (const [conn, r] of runners) game.send(r.player, { type: "s", you: conn, phase, winner, all, id: r.player.id });
}

/** Set the next tick while anyone is here. @param {Game} game */
function arm(game) {
  if (!ticking && runners.size) { ticking = true; game.timer(TICK); }
}

export default {
  /** @param {Game} game */
  start(game) { runners = new Map(); ticking = false; phase = "turned"; until = 0; winner = null; game.timer(null); },
  /** @param {Game} game @param {Player} player */
  join(game, player) {
    const now = Date.now();
    if (!runners.size) { set("turned", now + 1500); last = now; winner = null; }
    const n = joined++;
    const name = player.id ? player.name : NAMES[n % NAMES.length];
    runners.set(player.conn, { player, name, hue: (n * 83 + 20) % 360, at: 0, holding: false, wins: game.load(player.who)?.wins ?? 0, caught: 0 });
    arm(game);
    tell(game);
  },
  /** @param {Game} game @param {Player} player */
  leave(game, player) {
    runners.delete(player.conn);
    if (!runners.size) { ticking = false; game.timer(null); } else tell(game);
  },
  /** @param {Game} game @param {Player} player @param {any} m */
  message(game, player, m) {
    const r = runners.get(player.conn);
    if (r && m?.type === "hold") r.holding = m.down === true;
  },
  /** @param {Game} game */
  timer(game) {
    ticking = false;
    const now = Date.now(), dt = Math.min(now - last, 300);
    last = now;
    if (phase === "won") {
      if (now >= until) { for (const r of runners.values()) { r.at = 0; r.caught = 0; } winner = null; set("turned", now); }
    } else {
      if (now >= until) set(phase === "turned" ? "turning" : phase === "turning" ? "looking" : "turned", now);
      const lookedFor = phase === "looking" ? now - lookStart : -1;
      for (const r of runners.values()) {
        if (!r.holding) continue;
        if (phase === "looking") {
          if (lookedFor >= GRACE && r.at > 0) { r.at = 0; r.caught++; }
        } else {
          r.at = Math.min(1, r.at + dt / RUN_MS);
          if (r.at >= 1) {
            winner = r.name; r.wins++;
            game.save(r.player.who, { wins: r.wins });
            if (r.player.id && r.wins === 1) game.offer(r.player, [{ text: "Sneaked all the way to Grandma and lived.", data: { wins: 1 } }]);
            set("won", now);
            break;
          }
        }
      }
    }
    tell(game);
    arm(game);
  },
};
