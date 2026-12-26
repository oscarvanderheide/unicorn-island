// How the fair's roller coaster moves (game/fair-track.js), tried without the game: how long the round takes, how many swings and
// seconds the last hill takes for each way of tapping, how fast the drop is.
//   node tests/tools/ride-feel.mjs <three.module.mjs>       (three 0.160, a copy anywhere outside the repository)
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const THREE = await import(pathToFileURL(path.resolve(process.argv[2])).href),
  { track } = await import('../../game/fair-track.js');
const T = track(THREE, [-36.54, 20]),
  f = (n, d = 1) => n.toFixed(d);
console.log('loop', f(T.LEN), 'hill', f(T.sHill), 'dip', f(T.sDip), 'top', f(T.sTop), 'side', f(T.SLEN));
for (const [name, last] of [['first ride, to the dip', true], ['again, all round', false]]) {
  let s = 0, t = 0, out = '', next = 0, vmax = 0, amax = 0, was = 0;
  const end = last ? T.sDip : T.LEN - 0.2;
  while (s < end && t < 90) {
    let v = T.speed(s, last) * Math.min(1, 0.1 + t / 2.5);
    if (!last) v = Math.min(v, 0.4 + (T.LEN - s) * 0.8);
    if (t > 3) amax = Math.max(amax, Math.abs(v - was) * 60);
    was = v;
    s += v / 60; t += 1 / 60; vmax = Math.max(vmax, v);
    if (t >= next) { const p = T.loop.getPointAt(Math.min(1, s / T.LEN)); out += `\n   ${f(t, 0)}s v ${f(v)} at ${f(p.x, 0)},${f(p.y)},${f(p.z, 0)}`; next += 2; }
  }
  console.log(name, f(t), 's, fastest', f(vmax), 'hardest', f(amax), out);
}
const WAYS = {
  'nobody taps': () => false,
  'once in 2 s': (t, w) => Math.floor(t / 2) > Math.floor(w / 2),
  'once a second': (t, w) => Math.floor(t) > Math.floor(w),
  'four a second': (t, w) => Math.floor(t * 4) > Math.floor(w * 4),
  'only as it rolls back': (t, w, m) => m.v < -1 && Math.floor(t) > Math.floor(w),
  'just at the right time': (t, w, m) => m.v > 1 && m.s > T.sDip && Math.floor(t) > Math.floor(w),
  'three taps and no more': (t, w) => t < 3 && Math.floor(t) > Math.floor(w)
};
for (const [name, tap] of Object.entries(WAYS))
  for (const fps of [60, 14]) {
    const m = T.swing();
    let t = 0, taps = 0, helps = 0, peaks = [], amax = 0;
    while (!m.over && t < 60) {
      const w = t, v = m.v;
      t += 1 / fps;
      if (tap(t, w, m)) (m.push(), taps++);
      const say = m.step(1 / fps);
      if (say === 'help') helps++;
      if (say === 'turn') peaks.push(`${f(T.high(m.s))}@${f(t)}`);
      amax = Math.max(amax, Math.abs(m.v - v) * fps);
    }
    console.log(`${name} (${fps} fps): over ${m.over} after ${f(t)} s, ${taps} taps, ${helps} helps, at the top v ${f(m.v)}, hardest ${f(amax)}, turned at ${peaks.join(' ')}`);
  }
{
  let s = 0, v = 0.5, t = 0, out = '', next = 0, wet = 0;
  while (T.SLEN - s > 0.15 && t < 30) {
    [s, v] = T.drop(s, v, 1 / 60);
    t += 1 / 60;
    const p = T.side.getPointAt(Math.min(1, s / T.SLEN));
    if (!wet && p.y < -0.2) wet = t;
    if (t >= next) { out += `\n   ${f(t)}s v ${f(v)} at ${f(p.x)},${f(p.y)},${f(p.z)}`; next += 0.5; }
  }
  console.log('the drop: in the water after', f(wet), 's, at the jetty after', f(t), out);
}
let steep = 0;
for (let s = 0; s < T.LEN; s += 0.1) steep = Math.max(steep, Math.abs(T.high(s + 0.1) - T.high(s)) / 0.1);
console.log('steepest', f((Math.asin(Math.min(1, steep)) * 180) / Math.PI), 'degrees');
