// The rules of Clown Sausage Hen Vessel as plain functions: a ship's deck, one clown with a sausage,
// hens that chase. The deck is W by H, the bow at the top (y = 0). Times are in milliseconds.

export const W = 600;
export const H = 1000;
export const R = 32; // how big a hen or clown is (radius)
export const HEN_SPEED = 230; // deck units a second
export const CLOWN_SPEED = 205;
export const BOT_SLOWNESS = 0.85; // computer hens are a bit slower than people
export const SAFE_MS = 1500;
export const DIZZY_MS = 700; // how long a robbed clown stands seeing stars
export const WIN = 60; // seconds with the sausage
export const OVER_MS = 6000;
export const WAVE_MS = 1000;
export const WAVE_PUSH = 190;
export const FEWEST = 4; // computer hens fill the deck up to this many

const BOT_NAMES = ["Robo Nugget", "Tin Henrietta", "Beep Cluck", "Clockwork Peg"];

/** How far the deck reaches to each side of the middle at height y. @param {number} y */
export function halfWidth(y) {
  if (y < 330) return 100 + 200 * Math.sin((Math.max(0, y) / 330) * (Math.PI / 2));
  if (y > 850) return 300 - 50 * ((Math.min(H, y) - 850) / 150) ** 2;
  return 300;
}

/** Put someone back on the deck. @param {{ x: number, y: number }} a */
export function keepOnDeck(a) {
  a.y = Math.min(H - R, Math.max(R, a.y));
  const reach = halfWidth(a.y) - R;
  a.x = Math.min(W / 2 + reach, Math.max(W / 2 - reach, a.x));
}

/**
 * @typedef {{ id: number, name: string, bot: boolean, x: number, y: number, vx: number, vy: number,
 *   ix: number, iy: number, score: number, dizzyUntil: number }} Actor
 */

/** @param {() => number} [random] */
export function createWorld(random = Math.random) {
  /** @type {Map<number, Actor>} */
  const actors = new Map();
  /** @type {number | null} */
  let last = null;
  let nextBot = -1;

  const world = {
    actors,
    round: 1,
    /** @type {number | null} */
    clown: null,
    safeUntil: 0,
    /** @type {{ dir: number, until: number } | null} */
    wave: null,
    nextWave: 0,
    /** @type {{ id: number, name: string, until: number } | null} */
    over: null,

    humans: () => [...actors.values()].filter((a) => !a.bot).length,

    /** @param {number} id @param {string} name @param {number} now @param {number} [score] */
    addPlayer(id, name, now, score = 0) {
      add(id, name, false, score);
      fill(now);
    },

    /** @param {number} id @param {number} now */
    removePlayer(id, now) {
      drop(id, now);
      if (world.humans() > 0) fill(now);
    },

    /** Where a player wants to go: a direction no longer than 1. @param {number} id @param {unknown} x @param {unknown} y */
    steer(id, x, y) {
      const a = actors.get(id);
      if (!a || typeof x !== "number" || typeof y !== "number" || !Number.isFinite(x) || !Number.isFinite(y)) return;
      const long = Math.max(1, Math.hypot(x, y));
      a.ix = x / long;
      a.iy = y / long;
    },

    /** Stop the clock while nobody is here. */
    pause() {
      last = null;
    },

    /** Move everything on to `now`. Returns who just won the round, if someone did. @param {number} now @returns {Actor | null} */
    tick(now) {
      const passed = last === null ? 0 : Math.min(0.2, Math.max(0, (now - last) / 1000));
      last = now;
      if (world.over) {
        if (now >= world.over.until) newRound(now);
        return null;
      }
      if (world.wave && now >= world.wave.until) world.wave = null;
      if (!world.nextWave) world.nextWave = now + 7000 + random() * 6000;
      if (now >= world.nextWave) {
        world.wave = { dir: random() < 0.5 ? -1 : 1, until: now + WAVE_MS };
        world.nextWave = now + 9000 + random() * 8000;
      }

      for (const a of actors.values()) {
        if (a.bot) think(a, now);
        const speed = (a.id === world.clown ? CLOWN_SPEED : HEN_SPEED) * (a.bot ? BOT_SLOWNESS : 1);
        const stuck = now < a.dizzyUntil;
        a.vx = (stuck ? 0 : a.ix * speed) + (world.wave ? world.wave.dir * WAVE_PUSH : 0);
        a.vy = stuck ? 0 : a.iy * speed;
        a.x += a.vx * passed;
        a.y += a.vy * passed;
        keepOnDeck(a);
      }
      spread();

      const clown = world.clown === null ? undefined : actors.get(world.clown);
      if (!clown) return null;
      clown.score = Math.min(WIN, clown.score + passed);
      if (clown.score >= WIN) {
        world.over = { id: clown.id, name: clown.name, until: now + OVER_MS };
        return clown;
      }
      if (now >= world.safeUntil) steal(clown, now);
      return null;
    },
  };

  /** A place on deck far from the clown. */
  function somewhere() {
    const clown = world.clown === null ? undefined : actors.get(world.clown);
    let best = { x: W / 2, y: H / 2 };
    let far = -1;
    for (let n = 0; n < 8; n++) {
      const spot = { x: random() * W, y: 100 + random() * (H - 150) };
      keepOnDeck(spot);
      const d = clown ? Math.hypot(spot.x - clown.x, spot.y - clown.y) : 0;
      if (d > far) [best, far] = [spot, d];
    }
    return best;
  }

  /** @param {number} id @param {string} name @param {boolean} bot @param {number} score */
  function add(id, name, bot, score) {
    actors.set(id, { id, name, bot, ...somewhere(), vx: 0, vy: 0, ix: 0, iy: 0, score, dizzyUntil: 0 });
  }

  /** @param {number} id @param {number} now */
  function drop(id, now) {
    actors.delete(id);
    if (world.clown === id) {
      world.clown = null;
      pickClown(now);
    }
  }

  /** Hand the sausage to someone, a computer hen if there is one. @param {number} now */
  function pickClown(now) {
    const all = [...actors.values()];
    const bots = all.filter((a) => a.bot);
    const from = bots.length ? bots : all;
    if (!from.length) return;
    world.clown = from[Math.floor(random() * from.length)].id;
    world.safeUntil = now + SAFE_MS;
  }

  /** Computer hens come and go so that there are always at least FEWEST on deck. @param {number} now */
  function fill(now) {
    while (actors.size < FEWEST) {
      const name = BOT_NAMES.find((n) => ![...actors.values()].some((a) => a.name === n)) ?? "Spare Robot";
      add(nextBot--, name, true, 0);
    }
    while (actors.size > FEWEST) {
      const bots = [...actors.values()].filter((a) => a.bot);
      if (!bots.length) break;
      drop((bots.find((a) => a.id !== world.clown) ?? bots[0]).id, now);
    }
    if (world.clown === null) pickClown(now);
  }

  /** The first hen touching the clown gets the sausage. @param {Actor} clown @param {number} now */
  function steal(clown, now) {
    for (const hen of actors.values()) {
      if (hen === clown || now < hen.dizzyUntil) continue;
      let dx = clown.x - hen.x, dy = clown.y - hen.y;
      const d = Math.hypot(dx, dy);
      if (d > R * 2) continue;
      [dx, dy] = d ? [dx / d, dy / d] : [1, 0];
      world.clown = hen.id;
      world.safeUntil = now + SAFE_MS;
      // The robbed one tumbles back and sees stars, so the new clown can get away.
      clown.x += dx * 90;
      clown.y += dy * 90;
      clown.dizzyUntil = now + DIZZY_MS;
      keepOnDeck(clown);
      return;
    }
  }

  /** Hens do not stand inside each other. */
  function spread() {
    const all = [...actors.values()];
    for (let i = 0; i < all.length; i++) {
      for (let j = i + 1; j < all.length; j++) {
        const a = all[i], b = all[j];
        if (a.id === world.clown || b.id === world.clown) continue;
        const d = Math.hypot(b.x - a.x, b.y - a.y);
        if (d >= R * 1.7 || !d) continue;
        const push = (R * 1.7 - d) / 2 / d;
        const dx = (b.x - a.x) * push, dy = (b.y - a.y) * push;
        a.x -= dx;
        a.y -= dy;
        b.x += dx;
        b.y += dy;
        keepOnDeck(a);
        keepOnDeck(b);
      }
    }
  }

  /** A computer hen chases the clown; a computer clown runs to where the hens are not. @param {Actor} a @param {number} now */
  function think(a, now) {
    const clown = world.clown === null ? undefined : actors.get(world.clown);
    if (!clown) return;
    if (a !== clown) {
      const sway = Math.sin(now / 600 + a.id * 2) * 0.6;
      const at = Math.atan2(clown.y - a.y, clown.x - a.x) + sway;
      const eager = now < world.safeUntil ? 0.35 : 1; // they dawdle while the clown cannot be robbed
      [a.ix, a.iy] = [eager * Math.cos(at), eager * Math.sin(at)];
      return;
    }
    let best = -Infinity;
    for (let n = 0; n < 16; n++) {
      const x = Math.cos((n * Math.PI) / 8), y = Math.sin((n * Math.PI) / 8);
      const spot = { x: a.x + x * 130, y: a.y + y * 130 };
      keepOnDeck(spot);
      let near = 500;
      for (const hen of actors.values()) if (hen !== a) near = Math.min(near, Math.hypot(spot.x - hen.x, spot.y - hen.y));
      const worth = near + Math.hypot(spot.x - a.x, spot.y - a.y) + (x * a.ix + y * a.iy) * 20;
      if (worth > best) [best, a.ix, a.iy] = [worth, x, y];
    }
  }

  /** @param {number} now */
  function newRound(now) {
    world.round++;
    world.over = null;
    world.wave = null;
    world.nextWave = 0;
    world.clown = null;
    for (const a of actors.values()) Object.assign(a, { score: 0, dizzyUntil: 0 }, somewhere());
    pickClown(now);
  }

  return world;
}
