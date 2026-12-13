// Jadwal efek suara ep. 09: dihitung dari timing.json dengan rumus waktu yang SAMA
// seperti scene.js, jadi bunyi selalu pas dengan animasi.
//   node episodes/09-terowongan/sfx.mjs  → episodes/09-terowongan/sfx.json
// Lalu: python3 tools/sfx.py episodes/09-terowongan  → mix.wav (narasi + efek)
import fs from 'node:fs';
import path from 'node:path';

const dir = path.dirname(new URL(import.meta.url).pathname);
const timing = JSON.parse(fs.readFileSync(path.join(dir, 'timing.json'), 'utf8'));
const by = Object.fromEntries(timing.lines.map((l) => [l.id, l]));
const s = (id) => by[id].start, e = (id) => by[id].end, dur = (id) => e(id) - s(id);
const at = (id, f) => s(id) + dur(id) * f;

const ev = [];
const add = (t, type, o = {}) => ev.push({ t: +t.toFixed(3), type, ...o });

const tc = at('runtuh', 0.62), tSnap = at('lapuk', 0.8), tSlump = at('ambrol', 0.42), tBreak = at('berdiri', 0.18);
const cuts = [s('intro'), s('kayu'), s('bata'), s('semprot'), s('ambrol'), s('tbm'), at('tbm', 0.52), s('berdiri'), s('fakta'), s('outro')];

// hook: kereta keluar terowongan
add(0, 'train', { dur: s('intro') + 0.2, gain: 0.55 });
// gali
for (let d = 0; d < 6; d++) add(s('intro') + (d / 6) * dur('intro') + 0.05, 'dig', { gain: 0.55, pan: 0.3 });
// runtuh
add(at('runtuh', 0.3), 'crumble', { dur: tc - at('runtuh', 0.3), gain: 0.35 });
add(at('runtuh', 0.42), 'creak', { gain: 0.35 });
add(tc + 0.08, 'crash', { gain: 0.95 });
// kayu
for (let k = 0; k < 7; k++) add(at('kayu', 0.06 + 0.085 * k) + 0.22, 'knock', { gain: 0.5, pan: 0.25 - k * 0.05 });
add(at('kayu', 0.72), 'click', { gain: 0.45 });
add(at('kayu', 0.74), 'hum', { dur: e('lapuk') - at('kayu', 0.74), gain: 0.12 });
// lapuk
for (let k = 0; k < 9; k++) add(at('lapuk', 0.05 + k * 0.09), 'drip', { gain: 0.35, pan: ((k * 37) % 10) / 5 - 1 });
add(at('lapuk', 0.58), 'creak', { gain: 0.5, dur: 0.9 });
add(tSnap, 'snap', { gain: 0.9 });
add(tSnap + 0.32, 'thud', { gain: 0.6 });
// bata
for (let k = 0; k < 16; k++) add(at('bata', 0.04 + 0.03 * k), 'tick', { gain: 0.28, pan: k % 2 ? 0.4 : -0.4 });
add(at('bata', 0.55), 'whoomp', { gain: 0.35 });
for (let k = 0; k < 6; k++) add(at('longgar', 0.08 + 0.11 * k), 'tick', { gain: 0.22, pan: -0.5 });
// longgar: batu jatuh
for (let q = 0; q < 14; q++) add(at('longgar', 0.42 + 0.04 * q) + 0.72, 'rockfall', { gain: 0.45 + (q % 3) * 0.08, pan: ((q * 53) % 10) / 6 - 0.8 });
// semprot
add(s('semprot') + 0.1, 'rumble', { dur: dur('semprot') * 0.14, gain: 0.35 });
add(at('semprot', 0.16), 'hiss', { dur: dur('semprot') * 0.4, gain: 0.32 });
for (let k = 0; k < 6; k++) add(at('semprot', 0.58 + (k > 2 ? 0.08 : 0) + k * 0.024) + dur('semprot') * 0.05, 'thunk', { gain: 0.5, pan: (k % 3 - 1) * 0.5 });
add(at('semprot', 0.86), 'shimmer', { gain: 0.32 });
// ambrol
add(s('ambrol') + 0.15, 'rumble', { dur: dur('ambrol') * 0.18, gain: 0.3 });
for (let k = 0; k < 5; k++) add(at('ambrol', 0.05 + k * 0.08), 'drip', { gain: 0.3, pan: k % 2 ? 0.5 : -0.5 });
add(tSlump - 0.3, 'creak', { gain: 0.3, dur: 0.5 });
add(tSlump, 'squelch', { gain: 0.85 });
// TBM
add(s('tbm'), 'drill', { dur: at('tbm', 0.52) - s('tbm') + 0.15, gain: 0.5 });
const g0 = at('tbm', 0.52), gd = dur('tbm') * 0.48;
add(g0, 'drill', { dur: e('tbm') - g0, gain: 0.16 });
for (let i = 0; i < 6; i++) add(g0 + (0.06 + i * 0.13 + 0.1) * gd, 'clank', { gain: 0.6, pan: Math.cos(-Math.PI / 2 - Math.PI / 6 + (i + 0.5) * Math.PI / 3) * 0.6 });
add(g0 + 0.88 * gd, 'hydraulic', { gain: 0.45 });
add(s('berdiri'), 'drill', { dur: tBreak - s('berdiri') + 0.1, gain: 0.55 });
add(tBreak, 'crash', { gain: 0.9 });
add(tBreak + 0.05, 'shimmer', { gain: 0.4 });
// fakta & outro
add(s('fakta') - 0.1, 'wind', { dur: dur('fakta'), gain: 0.25 });
add(s('outro'), 'train', { dur: e('outro') - s('outro') + 0.6, gain: 0.5 });
// transisi
for (const c of cuts) add(c - 0.22, 'whoosh', { gain: 0.3 });

ev.sort((a, b) => a.t - b.t);
fs.writeFileSync(path.join(dir, 'sfx.json'), JSON.stringify({ duration: timing.duration, events: ev }, null, 1));
console.log(`sfx.json: ${ev.length} bunyi`);
