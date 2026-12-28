// The game server. It owns the truth: screens only send which way they steer.
import { createState, makeMouse, removeMouse, step, MAX_MICE, W, H, WIN_TIME } from './rules.js';

const FRAME_MS = 33;
const DT = 1 / 120;
const COUNTDOWN = 3;      // seconds
const CELEBRATE = 6;      // seconds

/** @typedef {import("../../host/sealed.js").Game} Game */
/** @typedef {import("../../host/sealed.js").Player} Player */
/** @typedef {{ player: Player, mouse: import("./rules.js").Mouse | null }} Person */

let state = createState();
/** @type {Map<number, Person>} connection -> { player, mouse (null while watching) } */
let people = new Map();
/** @type {Map<string, number>} who -> score this round, so a dropped phone keeps its time */
let left = new Map();
let phase = 'waiting';
let clock = 0;
let last = 0;

function reset() {
  state = createState();
  people = new Map();
  left = new Map();
  phase = 'waiting';
  clock = 0;
}

const seated = () => [...people.values()].flatMap(({ player, mouse }) => (mouse ? [{ player, mouse }] : []));

/** @param {Person} person */
function sit(person) {
  const taken = new Set(state.mice.map(m => m.seat));
  const seat = [...Array(MAX_MICE).keys()].find(i => !taken.has(i));
  if (seat === undefined) return;
  person.mouse = makeMouse(seat);
  person.mouse.score = left.get(person.player.who) ?? 0;
  left.delete(person.player.who);
  state.mice.push(person.mouse);
}

function newRound() {
  state = createState();
  left.clear();
  for (const p of people.values()) p.mouse = null;
  for (const p of people.values()) sit(p);
}

/** @param {number} seconds */
function advance(seconds) {
  if (state.mice.length < 2) {
    // Alone you may run around, but the cheese stays put and nobody scores.
    phase = 'waiting';
    state.holder = null;
    state.winner = null;
    state.cheese = { x: -999, y: -999 };      // off the floor until a friend arrives
    for (let t = DT / 2; t < seconds; t += DT) step(state, DT);
  } else if (phase === 'waiting') {
    // Carry an interrupted round on if the one who dropped is back. Otherwise start afresh.
    const resume = !left.size && state.mice.some(m => m.score > 0) && state.mice.every(m => m.score < WIN_TIME);
    if (resume) state.cheese = { x: W / 2, y: H / 2 };
    else newRound();
    phase = 'countdown';
    clock = COUNTDOWN;
  } else if (phase === 'countdown') {
    if ((clock -= seconds) <= 0) phase = 'playing';
  } else if (phase === 'playing') {
    for (let t = DT / 2; t < seconds; t += DT) step(state, DT);
    if (state.winner !== null) { phase = 'over'; clock = CELEBRATE; }
  } else if ((clock -= seconds) <= 0) {
    newRound();
    phase = 'countdown';
    clock = COUNTDOWN;
  }
}

/** @param {Game} game */
function broadcast(game) {
  const mice = seated().map(({ player, mouse: m }) => ({
    seat: m.seat, name: player.id ? String(player.name).slice(0, 16) : null,
    x: Math.round(m.x), y: Math.round(m.y), angle: +m.angle.toFixed(2),
    score: +m.score.toFixed(2), moving: m.moving,
  }));
  const shared = {
    type: 'state', phase, clock, mice, winner: state.winner, holder: state.holder, protect: state.protect,
    cheese: { x: Math.round(state.cheese.x), y: Math.round(state.cheese.y) },
  };
  for (const p of people.values()) game.send(p.player, { ...shared, you: p.mouse?.seat ?? null });
}

export default {
  /** @param {Game} game */
  start(game) {
    reset();
    game.timer(null);
  },

  /** @param {Game} game @param {Player} player */
  join(game, player) {
    if (!people.size) { last = Date.now(); game.timer(FRAME_MS); }
    const person = { player, mouse: null };
    people.set(player.conn, person);
    sit(person);
    broadcast(game);
  },

  /** @param {Game} game @param {Player} player */
  leave(game, player) {
    const person = people.get(player.conn);
    if (!person) return;
    people.delete(player.conn);
    if (person.mouse) {
      left.set(player.who, person.mouse.score);
      removeMouse(state, person.mouse);
      const watcher = [...people.values()].find(p => !p.mouse);
      if (watcher) sit(watcher);
    }
    if (!people.size) { reset(); game.timer(null); }
  },

  /** @param {Game} game @param {Player} player @param {any} msg */
  message(game, player, msg) {
    const mouse = people.get(player.conn)?.mouse;
    if (!mouse || msg?.type !== 'input') return;
    const axis = (/** @type {any} */ v) => (Number.isFinite(v) ? Math.max(-1, Math.min(1, v)) : 0);
    mouse.input = { x: axis(msg.x), y: axis(msg.y) };
  },

  /** @param {Game} game */
  timer(game) {
    if (!people.size) return;
    const now = Date.now();
    advance(Math.min(now - last, 250) / 1000);
    last = now;
    broadcast(game);
    game.timer(FRAME_MS);
  },
};
