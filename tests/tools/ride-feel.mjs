// The fair's roller coaster (game/fair-track.js) without the game: when it gets where, how fast, how near the rails come to themselves, and the
// flight. OUT=<file.json> also writes its shape, to draw it.
//   node tests/tools/ride-feel.mjs <three.module.mjs>       (three 0.160, a copy anywhere outside the repository)
import { pathToFileURL } from 'node:url';
import { writeFileSync } from 'node:fs';
import path from 'node:path';
const THREE = await import(pathToFileURL(path.resolve(process.argv[2])).href),
  { track } = await import('../../game/fair-track.js'),
  T = track(THREE),
  f = (n, d = 1) => n.toFixed(d),
  at = p => p.toArray().map(n => f(n)).join(' '),
  names = Object.entries(T.PART).sort((a, b) => a[1] - b[1]),
  placeOf = s => T.P[Math.min(T.P.length - 1, Math.round(s / T.STEP))];
let v = 0.5, s = 0, t = 0, i = 0;
while (s < T.LEN && t < 120) {
  v = T.speed(s, v, 1 / 120);
  s += Math.max(v, 0.25) / 120;
  t += 1 / 120;
  for (; i < names.length && s >= names[i][1]; i++)
    console.log(f(t).padStart(5), names[i][0].padEnd(8), 'step', f(names[i][1], 0).padStart(4), 'speed', f(v).padStart(4), 'at', at(placeOf(names[i][1]).p));
}
console.log(f(t), 'seconds on the rails,', f(T.LEN), 'steps; lowest', f(Math.min(...T.P.map(q => q.p.y))), 'highest', f(Math.max(...T.P.map(q => q.p.y))));
const near = [];
for (let a = 0; a < T.P.length; a += 10)
  for (let b = a + 140; b < T.P.length; b += 10) {
    const d = T.P[a].p.distanceTo(T.P[b].p);
    if (d < 3.4) near.push([d, a * T.STEP, b * T.STEP]);
  }
near.sort((a, b) => a[0] - b[0]);
console.log('nearest to itself (less than 2.4 and they hit it):', near.slice(0, 4).map(([d, a, b]) => `${f(d)} between ${f(a, 0)} and ${f(b, 0)}`).join(', ') || 'nowhere near');
const F = T.frame();
let q = 0;
for (let k = 0; q < T.DOWN; k++) {
  T.fly(q, F);
  if (k % 60 === 0) console.log('  in the air', f(k / 60), 'at', at(F.p), 'bow up', f(F.t.y, 2));
  q += T.pace(q) / 60;
}
if (process.env.OUT)
  writeFileSync(process.env.OUT, JSON.stringify({ P: T.P.filter((_, i) => i % 6 === 0).map(q => [...q.p.toArray(), q.v]), N: names.map(([n, s]) => [n, ...placeOf(s).p.toArray()]) }));
