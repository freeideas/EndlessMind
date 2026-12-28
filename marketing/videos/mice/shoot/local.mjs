// Plays rounds of the first, one-keyboard game with its own rules and saves every step, keys and all: node local.mjs OUT.json
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
const mod = { exports: {} };
new Function('module', readFileSync(new URL('./local-logic.js', import.meta.url), 'utf8'))(mod);
const { createState, step, OBSTACLES } = mod.exports;
function round(seed) {
  let r = seed; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const s = createState(), log = [], inp = [{ x: 0, y: 0 }, { x: 0, y: 0 }], next = [.15, .3];
  for (let n = 0; n < 40 * 120 && s.winner === null; n++) {
    const t = n / 120;
    s.mice.forEach((m, i) => {
      if (t < next[i]) return; next[i] = t + .1 + rnd() * .12;
      const f = s.mice[1 - i]; let x, y;
      if (s.holder === i) { const d = Math.hypot(m.x - f.x, m.y - f.y) || 1; x = (m.x - f.x) / d + (480 - m.x) / 330; y = (m.y - f.y) / d + (300 - m.y) / 190 + Math.sin(t * 1.7 + i * 2 + seed) * 1.3; }
      else { x = s.cheese.x - m.x; y = s.cheese.y - m.y; }
      for (const o of OBSTACLES) { const dx = m.x - o.x, dy = m.y - o.y, d = Math.hypot(dx, dy); if (d < 90) { const L = Math.hypot(x, y) || 1; x = x / L + dx / d * .6 - dy / d * .8; y = y / L + dy / d * .6 + dx / d * .8; } }
      const L = Math.hypot(x, y) || 1; inp[i] = { x: Math.abs(x / L) > .38 ? Math.sign(x) : 0, y: Math.abs(y / L) > .38 ? Math.sign(y) : 0 };
    });
    step(s, inp, 1 / 120);
    if (n % 4 === 0) log.push([+t.toFixed(3), { phase: s.winner === null ? 'playing' : 'over', holder: s.holder, protect: s.protect, winner: s.winner, cheese: { ...s.cheese }, keys: inp.map(k => ({ ...k })),
      mice: s.mice.map((m, i) => ({ seat: i, name: null, x: m.x, y: m.y, angle: m.angle, score: m.score, moving: m.moving })) }]);
  }
  return log;
}
const rounds = [round(11), round(77)];
writeFileSync(process.argv[2], JSON.stringify(rounds));
for (const l of rounds) { let p; for (const [t, s] of l) if (s.holder !== p) { console.log(t, s.holder); p = s.holder; } console.log('end', l.at(-1)[0]); }
