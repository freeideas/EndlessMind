// Rules and physics, shared by the game server (game.js) and the screen (index.html).
export const W = 960, H = 600;
export const WIN_TIME = 20;        // total seconds of holding needed
export const MOUSE_R = 22;
export const CHEESE_R = 18;
export const MAX_MICE = 8;
const SPEED = 290;                 // px/s without cheese
const CARRY_SPEED = 250;           // px/s with cheese
const PROTECT = 1.0;               // seconds a new holder cannot be robbed
const KNOCK = 520;                 // bump impulse, px/s

export const OBSTACLES = [
  { x: 300, y: 170, r: 45 }, { x: 660, y: 170, r: 45 },
  { x: 300, y: 430, r: 45 }, { x: 660, y: 430, r: 45 },
];

/** @typedef {{ seat: number, x: number, y: number, kx: number, ky: number, angle: number, score: number, moving: boolean, input: { x: number, y: number } }} Mouse */
/** @typedef {{ mice: Mouse[], cheese: { x: number, y: number }, holder: number | null, protect: number, winner: number | null }} State */

// One start place per seat, all around the edge.
const SPAWNS = [
  [90, 300], [870, 300], [480, 60], [480, 540],
  [90, 70], [870, 530], [870, 70], [90, 530],
];

/** @param {number} seat @returns {Mouse} */
export function makeMouse(seat) {
  const [x, y] = SPAWNS[seat];
  return { seat, x, y, kx: 0, ky: 0, angle: Math.atan2(H / 2 - y, W / 2 - x),
           score: 0, moving: false, input: { x: 0, y: 0 } };
}

/** @returns {State} */
export function createState() {
  return { mice: [], cheese: { x: W / 2, y: H / 2 }, holder: null, protect: 0, winner: null };
}

/** @param {State} s @param {Mouse} m */
export function removeMouse(s, m) {
  s.mice.splice(s.mice.indexOf(m), 1);
  if (s.holder === m.seat) {       // the cheese drops where the mouse was
    s.holder = null;
    s.protect = 0;
  }
}

/** @param {Mouse} m */
function keepInBounds(m) {
  for (const o of OBSTACLES) {
    const dx = m.x - o.x, dy = m.y - o.y;
    const d = Math.hypot(dx, dy), min = o.r + MOUSE_R;
    if (d < min) {
      m.x = o.x + (d ? dx / d : 1) * min;
      m.y = o.y + (d ? dy / d : 0) * min;
    }
  }
  m.x = Math.max(MOUSE_R, Math.min(W - MOUSE_R, m.x));
  m.y = Math.max(MOUSE_R, Math.min(H - MOUSE_R, m.y));
}

// Advances one time step. holder and winner are seat numbers.
/** @param {State} s @param {number} dt */
export function step(s, dt) {
  if (s.winner !== null) return;

  for (const m of s.mice) {
    const { x, y } = m.input;
    const len = Math.hypot(x, y);
    const speed = (s.holder === m.seat ? CARRY_SPEED : SPEED) * Math.min(len, 1);
    m.moving = len > 0;
    if (len) m.angle = Math.atan2(y, x);
    m.x += ((len ? (x / len) * speed : 0) + m.kx) * dt;
    m.y += ((len ? (y / len) * speed : 0) + m.ky) * dt;
    const decay = Math.exp(-8 * dt);
    m.kx *= decay;
    m.ky *= decay;
    keepInBounds(m);
  }

  s.protect = Math.max(0, s.protect - dt);

  for (let i = 0; i < s.mice.length; i++) {
    for (let j = i + 1; j < s.mice.length; j++) {
      const a = s.mice[i], b = s.mice[j];
      const dx = b.x - a.x, dy = b.y - a.y;
      const d = Math.hypot(dx, dy);
      if (d >= MOUSE_R * 2) continue;
      const nx = d ? dx / d : 1, ny = d ? dy / d : 0;
      const push = (MOUSE_R * 2 - d) / 2;
      a.x -= nx * push; a.y -= ny * push;
      b.x += nx * push; b.y += ny * push;
      a.kx = -nx * KNOCK; a.ky = -ny * KNOCK;
      b.kx = nx * KNOCK; b.ky = ny * KNOCK;
      keepInBounds(a);
      keepInBounds(b);
      if (s.protect === 0 && (s.holder === a.seat || s.holder === b.seat)) {
        s.holder = s.holder === a.seat ? b.seat : a.seat;
        s.protect = PROTECT;
      }
    }
  }

  if (s.holder === null) {
    let best = null, bestD = MOUSE_R + CHEESE_R;
    for (const m of s.mice) {
      const d = Math.hypot(m.x - s.cheese.x, m.y - s.cheese.y);
      if (d < bestD) { best = m; bestD = d; }
    }
    if (best) { s.holder = best.seat; s.protect = PROTECT; }
  }

  const m = s.mice.find(m => m.seat === s.holder);
  if (m) {
    s.cheese.x = m.x;
    s.cheese.y = m.y;
    m.score += dt;
    if (m.score >= WIN_TIME - 1e-6) {   // tolerate floating point drift
      m.score = WIN_TIME;
      s.winner = m.seat;
    }
  }
}
