// Thousands of scribbles for the wall where drawings walk (game/walldraw.js), in node: node tests/t-walldraw.mjs [how many]
import { makeWall, bend, WALL, KINDS, MANY, LEAVING } from '../game/walldraw.js';
const N = +process.argv[2] || 6000;
let seed = 7;
const R = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0), seed / 4294967296),
  at = () => [R() * 760 - 5, R() * 320 - 5];
const HANDS = {
  dot: () => [at()],
  sameSpot: () => { const p = at(); return Array.from({ length: 30 }, () => p.slice()); },
  jab: () => { const p = at(); return [p, [p[0] + R() * 8, p[1] + R() * 8]]; },
  straight: () => [at(), at()],
  flat: () => { const y = R() * 313; return [[60, y], [690, y]]; },
  upright: () => { const x = R() * 750; return [[x, 0], [x, 313]]; },
  circle: () => { const [x, y] = at(), r = 5 + R() * 120; return Array.from({ length: 60 }, (_, i) => [x + Math.cos(i / 8) * r, y + Math.sin(i / 8) * r]); },
  zigzag: () => { const [x, y] = at(); return Array.from({ length: 14 }, (_, i) => [x + i * (6 + R() * 14), y + (i % 2) * (20 + R() * 60)]); },
  scrawl: () => { let [x, y] = at(); return Array.from({ length: 400 }, () => [(x += (R() - 0.5) * 60), (y += (R() - 0.5) * 60)]); },
  everywhere: () => Array.from({ length: 3000 }, at),
  outside: () => Array.from({ length: 20 }, () => [-400 + R() * 60, 900 + R() * 60])
};
const names = Object.keys(HANDS), kinds = {}, bad = {}, fail = (m, h) => (bad[m] = bad[m] || new Set()).add(h);
let W, woke = 0, most = 0, slow = 0;
const said = { wake: 0, trick: 0, join: 0, out: 0, land: 0 };
const check = (c, h) => {
  const f = c.turn;
  for (const l of c.lines) for (const p of l) { const [x, y] = bend(c, p); if (!isFinite(x + y + c.x + c.y + c.lift + f)) return fail('a point without a number', h); }
  if (c.state === 'up' || c.state === 'walk') {
    if (c.legs.length < 2) fail('fewer than two legs', h);
    if (c.legs.some(q => !isFinite(q.x + q.y + q.foot) || q.y > 0.01)) fail('a leg that hangs wrong', h);
    // (every leg begins on a line of the drawing)
    if (c.legs.some(q => !c.lines.flat().some(p => p[0] === q.x && p[1] === q.y))) fail('a loose leg', h);
    if (!c.ring && !c.lines.flat().some(p => p[0] === c.head[0] && p[1] === c.head[1])) fail('a loose head', h);
    const hy = c.y - c.lift + bend(c, c.head)[1], hx = c.x + bend(c, c.head)[0] * f;
    if (hx < WALL.x0 - 30 || hx > WALL.x1 + 30 || hy < WALL.y0 - 30 || hy > WALL.y1) fail('a face off the wall', h + ' ' + c.kind);
    if (c.y > WALL.y1 + 0.01) fail('feet under the floor', h);
  }
};
for (let run = 0; run * 40 < N; run++) {
  W = makeWall({ dice: R, say: (w, c) => { said[w]++; if (w === 'wake') { woke++; kinds[c.kind] = (kinds[c.kind] || 0) + 1; } } });
  let last = '';
  for (let k = 0; k < 40; k++) {
    const h = names[Math.floor(R() * names.length)], line = HANDS[h](), id = k % 3;
    last = h;
    // (some begin on whoever walks there)
    const who = W.here[Math.floor(R() * W.here.length)];
    if (who && R() < 0.3) line[0] = W.now(who)[0][0];
    W.down(id, line[0], '#a8432c');
    if (R() < 0.2) for (let i = 0; i < 20; i++) W.step(1 / 30);
    line.slice(1).forEach(p => W.move(id, p));
    if (R() < 0.9) W.up(id); // (else a finger that is never let go, until its number comes again)
    const n = Math.floor(R() * 90), t = performance.now();
    for (let i = 0; i < n; i++) W.step(R() < 0.02 ? 5 : 1 / 30);
    if (n) slow = Math.max(slow, (performance.now() - t) / n);
    W.here.filter(c => c.state !== 'drawn').forEach(c => check(c, last));
    most = Math.max(most, W.here.length);
    if (W.here.filter(c => c.state !== 'out').length > MANY || W.here.length > MANY + LEAVING) fail('too many', last);
  }
  for (const id of [...W.pens.keys()]) W.up(id);
  for (let i = 0; i < 900; i++) { W.step(1 / 30); if (i % 30 === 0) W.here.filter(c => c.state !== 'drawn').forEach(c => check(c, last)); }
  if (W.here.some(c => c.state === 'drawn')) fail('one that never got up', last);
  if (W.here.some(c => c.state === 'out')) fail('one that never got off the wall', last);
}
console.log(`${N} lines, ${woke} times somebody got up`, kinds, said, `at most ${most} at once, slowest step ${slow.toFixed(2)} ms`);
const none = KINDS.filter(k => !kinds[k]);
if (none.length) fail('never seen: ' + none, '');
for (const [m, s] of Object.entries(bad)) console.log('FAIL', m, [...s].slice(0, 6).join(', '));
if (!Object.keys(bad).length) console.log('ok   nothing broke');
