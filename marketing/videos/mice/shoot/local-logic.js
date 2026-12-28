// Game rules and physics, no drawing. Loaded by the browser and by test.js.
(function (root) {
  const W = 960, H = 600;
  const WIN_TIME = 20;        // total seconds of holding needed
  const MOUSE_R = 22;
  const CHEESE_R = 18;
  const SPEED = 290;          // px/s without cheese
  const CARRY_SPEED = 250;    // px/s with cheese, so the chaser can catch up
  const PROTECT = 1.0;        // seconds a new holder cannot be robbed
  const KNOCK = 520;          // bump impulse, px/s

  // Cups to dodge around, mirrored so neither player has an edge.
  const OBSTACLES = [
    { x: 300, y: 170, r: 45 }, { x: 660, y: 170, r: 45 },
    { x: 300, y: 430, r: 45 }, { x: 660, y: 430, r: 45 },
  ];

  function makeMouse(x, angle) {
    return { x, y: H / 2, kx: 0, ky: 0, angle, score: 0, moving: false };
  }

  function createState() {
    return {
      mice: [makeMouse(90, 0), makeMouse(W - 90, Math.PI)],
      cheese: { x: W / 2, y: H / 2 },
      holder: null,
      protect: 0,
      winner: null,
    };
  }

  function keepInBounds(m) {
    for (const o of OBSTACLES) {
      const dx = m.x - o.x, dy = m.y - o.y;
      const d = Math.hypot(dx, dy), min = o.r + MOUSE_R;
      if (d < min) {
        const nx = d ? dx / d : 1, ny = d ? dy / d : 0;
        m.x = o.x + nx * min;
        m.y = o.y + ny * min;
      }
    }
    m.x = Math.max(MOUSE_R, Math.min(W - MOUSE_R, m.x));
    m.y = Math.max(MOUSE_R, Math.min(H - MOUSE_R, m.y));
  }

  // inputs: [{x, y}, {x, y}] with each axis -1, 0 or 1. Returns a list of events.
  function step(s, inputs, dt) {
    const events = [];
    if (s.winner !== null) return events;

    s.mice.forEach((m, i) => {
      const { x, y } = inputs[i];
      const len = Math.hypot(x, y);
      const speed = s.holder === i ? CARRY_SPEED : SPEED;
      m.moving = len > 0;
      if (len) m.angle = Math.atan2(y, x);
      m.x += ((len ? (x / len) * speed : 0) + m.kx) * dt;
      m.y += ((len ? (y / len) * speed : 0) + m.ky) * dt;
      const decay = Math.exp(-8 * dt);
      m.kx *= decay;
      m.ky *= decay;
      keepInBounds(m);
    });

    s.protect = Math.max(0, s.protect - dt);

    const [a, b] = s.mice;
    const dx = b.x - a.x, dy = b.y - a.y;
    const d = Math.hypot(dx, dy);
    if (d < MOUSE_R * 2) {
      const nx = d ? dx / d : 1, ny = d ? dy / d : 0;
      const push = (MOUSE_R * 2 - d) / 2;
      a.x -= nx * push; a.y -= ny * push;
      b.x += nx * push; b.y += ny * push;
      a.kx = -nx * KNOCK; a.ky = -ny * KNOCK;
      b.kx = nx * KNOCK; b.ky = ny * KNOCK;
      keepInBounds(a);
      keepInBounds(b);
      if (s.holder !== null && s.protect === 0) {
        s.holder = 1 - s.holder;
        s.protect = PROTECT;
        events.push('steal');
      } else {
        events.push('bump');
      }
    }

    if (s.holder === null) {
      const near = s.mice.map(m => Math.hypot(m.x - s.cheese.x, m.y - s.cheese.y));
      const i = near[0] <= near[1] ? 0 : 1;
      if (near[i] < MOUSE_R + CHEESE_R) {
        s.holder = i;
        s.protect = PROTECT;
        events.push('grab');
      }
    }

    if (s.holder !== null) {
      const m = s.mice[s.holder];
      s.cheese.x = m.x;
      s.cheese.y = m.y;
      m.score = Math.min(WIN_TIME, m.score + dt);
      // Tolerance for floating point drift from adding many small steps.
      if (m.score >= WIN_TIME - 1e-6) {
        m.score = WIN_TIME;
        s.winner = s.holder;
        events.push('win');
      }
    }
    return events;
  }

  const api = { W, H, WIN_TIME, MOUSE_R, CHEESE_R, OBSTACLES, createState, step };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Logic = api;
})(this);
