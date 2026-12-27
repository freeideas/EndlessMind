// Game rules and physics. No networking here, so it can be tested on its own.

const TICK = 1 / 60;
const RADIUS = 28;          // penguin body radius, in world units
const FLOE_START = 420;
const MELT_TIME = 45;       // seconds until the floe is completely gone
const ACCEL = 620;
const DRAG = 1.7;           // low drag = slippery ice
const BOUNCE = 1.25;        // above 1 so that shoves feel punchy
const MAX_PLAYERS = 12;
const COUNTDOWN = 3;
const RESULT_TIME = 4;
const COLORS = ['#e6483d', '#2f7ed8', '#f2a900', '#2ba24c', '#9b51e0', '#ec5fa8',
                '#00a7a7', '#f26b21', '#6d4c41', '#5c6bc0', '#8aa600', '#455a64'];
const NAMES = ['Red', 'Blue', 'Gold', 'Green', 'Purple', 'Pink',
               'Teal', 'Orange', 'Brown', 'Indigo', 'Lime', 'Slate'];

function makeShape() {
  const a = Math.random() * 7, b = Math.random() * 7;
  return Array.from({ length: 48 }, (_, i) => {
    const t = (i / 48) * Math.PI * 2;
    return +(1 + 0.07 * Math.sin(3 * t + a) + 0.04 * Math.sin(7 * t + b)).toFixed(4);
  });
}

class Game {
  constructor() {
    this.players = new Map();
    this.nextId = 1;
    this.phase = 'waiting';   // waiting -> countdown -> playing -> over
    this.timer = 0;
    this.radius = FLOE_START;
    this.shape = makeShape();
    this.winner = null;
  }

  // Returns the new player, or null if the game is full.
  join() {
    const used = new Set([...this.players.values()].map(p => p.slot));
    let slot = 0;
    while (used.has(slot)) slot++;
    if (slot >= MAX_PLAYERS) return null;
    const p = { id: this.nextId++, slot, name: NAMES[slot], color: COLORS[slot], wins: 0,
                x: 0, y: 0, vx: 0, vy: 0, ix: 0, iy: 0, face: Math.PI / 2, alive: false };
    this.players.set(p.id, p);
    // Anyone arriving before the action starts gets into this round.
    if (this.phase === 'countdown') this.place();
    return p;
  }

  /** @param {number} id */
  leave(id) {
    this.players.delete(id);
  }

  /** @param {number} id @param {number} x @param {number} y */
  input(id, x, y) {
    const p = this.players.get(id);
    if (!p || !Number.isFinite(x) || !Number.isFinite(y)) return;
    const len = Math.max(1, Math.hypot(x, y));
    p.ix = x / len;
    p.iy = y / len;
  }

  /** @param {number} angle */
  edge(angle) {
    const n = this.shape.length;
    const f = ((angle / (Math.PI * 2)) % 1 + 1) % 1 * n;
    const i = Math.floor(f), t = f - i;
    return this.radius * (this.shape[i % n] * (1 - t) + this.shape[(i + 1) % n] * t);
  }

  place() {
    const all = [...this.players.values()];
    all.forEach((p, i) => {
      const t = (i / all.length) * Math.PI * 2;
      p.x = Math.cos(t) * FLOE_START * 0.6;
      p.y = Math.sin(t) * FLOE_START * 0.6;
      p.vx = p.vy = 0;
      p.face = t + Math.PI;
      p.alive = true;
    });
  }

  startCountdown() {
    this.phase = 'countdown';
    this.timer = COUNTDOWN;
    this.radius = FLOE_START;
    this.shape = makeShape();
    this.winner = null;
    this.place();
  }

  step(dt = TICK) {
    if (this.phase === 'waiting') {
      if (this.players.size >= 2) this.startCountdown();
      else {
        // A lone penguin can waddle around while waiting; it can't fall.
        this.radius = FLOE_START;
        for (const p of this.players.values()) {
          if (!p.alive) { p.x = p.y = p.vx = p.vy = 0; p.alive = true; }
          this.move(p, dt);
          const a = Math.atan2(p.y, p.x), max = this.edge(a) - RADIUS;
          if (Math.hypot(p.x, p.y) > max) {
            p.x = Math.cos(a) * max; p.y = Math.sin(a) * max; p.vx = p.vy = 0;
          }
        }
      }
      return;
    }
    if (this.phase === 'countdown') {
      if (this.players.size < 2) { this.phase = 'waiting'; return; }
      this.timer -= dt;
      if (this.timer <= 0) { this.phase = 'playing'; this.timer = 0; }
      return;
    }

    // 'playing' and 'over' both simulate, so the winner can still slide around.
    this.radius = Math.max(0, this.radius - (FLOE_START / MELT_TIME) * dt);
    const alive = [...this.players.values()].filter(p => p.alive);
    for (const p of alive) this.move(p, dt);
    for (let i = 0; i < alive.length; i++)
      for (let j = i + 1; j < alive.length; j++) this.collide(alive[i], alive[j]);

    if (this.phase === 'playing') {
      for (const p of alive)
        if (Math.hypot(p.x, p.y) > this.edge(Math.atan2(p.y, p.x))) p.alive = false;
      const left = alive.filter(p => p.alive);
      if (left.length <= 1) {
        this.phase = 'over';
        this.timer = RESULT_TIME;
        this.winner = left[0] ? left[0].id : null;
        if (left[0]) left[0].wins++;
      }
    } else {
      this.timer -= dt;
      if (this.timer <= 0) {
        if (this.players.size >= 2) this.startCountdown();
        else {
          this.phase = 'waiting';
          for (const p of this.players.values()) p.alive = false;
        }
      }
    }
  }

  /** @param {any} p @param {number} dt */
  move(p, dt) {
    p.vx += (p.ix * ACCEL - p.vx * DRAG) * dt;
    p.vy += (p.iy * ACCEL - p.vy * DRAG) * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.ix || p.iy) p.face = Math.atan2(p.iy, p.ix);
  }

  /** @param {any} a @param {any} b */
  collide(a, b) {
    let dx = b.x - a.x, dy = b.y - a.y;
    const d = Math.hypot(dx, dy);
    if (d >= RADIUS * 2) return;
    if (d === 0) { dx = 1; dy = 0; } else { dx /= d; dy /= d; }
    const push = (RADIUS * 2 - d) / 2;
    a.x -= dx * push; a.y -= dy * push;
    b.x += dx * push; b.y += dy * push;
    const closing = (a.vx - b.vx) * dx + (a.vy - b.vy) * dy;
    if (closing <= 0) return;
    const j = closing * (1 + BOUNCE) / 2;
    a.vx -= dx * j; a.vy -= dy * j;
    b.vx += dx * j; b.vy += dy * j;
  }

  snapshot() {
    return {
      type: 'state',
      phase: this.phase,
      timer: +this.timer.toFixed(2),
      radius: +this.radius.toFixed(1),
      shape: this.shape,
      winner: this.winner,
      players: [...this.players.values()].map(p => ({
        id: p.id, name: p.name, color: p.color, wins: p.wins, alive: p.alive,
        x: +p.x.toFixed(1), y: +p.y.toFixed(1), face: +p.face.toFixed(2),
      })),
    };
  }
}

export { Game, TICK, MAX_PLAYERS, FLOE_START, MELT_TIME };
