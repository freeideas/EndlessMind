// Plays a real match on the game's own server with N bot players and saves every state the first player receives.
//   node match.mjs ws://localhost:3000 out.json 40 2
import { writeFileSync } from 'node:fs';
const [url, out, secs, n] = [process.argv[2], process.argv[3], +process.argv[4], +process.argv[5]];
const log = [], ids = []; const t0 = Date.now(); const aggr = [1, .8, .65, .7];
for (let k = 0; k < n; k++) setTimeout(() => {
  const ws = new WebSocket(url); let me = null, last = 0;
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.type === 'hello') { me = m.id; ids[k] = me; return; }
    const t = (Date.now() - t0) / 1000; if (k === 0) log.push([t, m]);
    if (t - last < .09) return; last = t;
    const p = m.players.find(q => q.id === me); let x = 0, y = 0;
    if (p?.alive && (m.phase === 'playing' || m.phase === 'over')) {
      const foes = m.players.filter(q => q.alive && q.id !== me), rr = Math.hypot(p.x, p.y);
      const beat = (t + k * .55) % 1.7; // back off towards your own side, then charge
      if (!foes.length || rr > m.radius * .72) { x = -p.x; y = -p.y; }
      else { const f = foes.sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0], g = beat < .6 ? -1 : 1; x = g * (f.x - p.x); y = g * (f.y - p.y); }
      const l = Math.hypot(x, y) || 1; x /= l; y /= l;
    }
    ws.send(JSON.stringify({ type: 'input', x, y }));
  };
}, k * 700);
setTimeout(() => { writeFileSync(out, JSON.stringify({ ids, log })); console.log(log.length, 'states', ids, [...new Set(log.map(l => l[1].phase))]); process.exit(); }, secs * 1000);
