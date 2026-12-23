// The apple run's balls without the game (game/rolling.js): from the wheel's tip over the gutters into the crates, for every
// way the two gutters can stand. No ball in wood or in another ball, none through a plank, all of them in a crate or at rest.
//   node tests/t-rolling.mjs
import { rolling, RUN, gutterBoards, crateBoards } from '../game/rolling.js';
let bad = 0;
const M = RUN.max;
for (const a of [M, -M, 0])
  for (const b of [M, -M, 0]) {
    const W = rolling(RUN.r),
      tilt = [a, b],
      wood = () => [
        ...RUN.gutters.flatMap((q, i) => gutterBoards(q, tilt[i])),
        ...RUN.crates.flatMap(crateBoards),
        { ax: -14, ah: -0.02, bx: -3, bh: -0.02, th: 0.02, still: true, grass: true }
      ];
    let deep = 0,
      over = 0,
      hops = 0;
    for (let f = 0; f < 60 * 22; f++) {
      if (f % 78 === 0 && W.balls.length < 6) {
        const q = RUN.gutters[0],
          u = q.L - 0.16,
          d = RUN.r + RUN.th;
        // (onto the upper gutter as from a basket; tilted the other way none comes, so those start halfway)
        const v = a > 0 ? u : 0;
        W.add({
          x: q.x + Math.cos(a) * v - Math.sin(a) * d,
          h: q.h + Math.sin(a) * v + Math.cos(a) * d + W.balls.length * 0.001,
          vx: a > 0 ? -1.2 : 0,
          vh: 0
        });
      }
      W.step(1 / 60, wood);
      for (const p of W.balls) {
        for (const s of wood()) {
          const ex = s.bx - s.ax,
            eh = s.bh - s.ah,
            u = Math.max(0, Math.min(1, ((p.x - s.ax) * ex + (p.h - s.ah) * eh) / (ex * ex + eh * eh)));
          deep = Math.max(deep, RUN.r + s.th - Math.hypot(p.x - s.ax - ex * u, p.h - s.ah - eh * u));
        }
        for (const q of W.balls) if (q !== p) over = Math.max(over, 2 * RUN.r - Math.hypot(p.x - q.x, p.h - q.h));
      }
    }
    const where = W.balls.map(p => {
        const c = RUN.crates.findIndex(q => Math.abs(p.x - q.x) < q.w / 2 && p.h < q.h + 0.3);
        return c >= 0 ? 'c' + c : p.h < 0.2 ? 'grass' : p.h > 1.6 ? 'g0' : 'g1';
      }),
      fast = Math.max(...W.balls.map(p => Math.hypot(p.vx, p.vh)));
    const fine = deep < 0.02 && over < 0.03 && fast < 0.15;
    if (!fine) bad++;
    console.log(
      fine ? 'ok  ' : 'FAIL',
      a,
      b,
      where.join(' '),
      'deep',
      deep.toFixed(3),
      'over',
      over.toFixed(3),
      'v',
      fast.toFixed(2),
      W.balls.map(p => p.x.toFixed(2) + ',' + p.h.toFixed(2)).join(' ')
    );
  }
// from a basket onto the upper gutter and down both, at a fast and at a slow picture rate: every one comes over the head of
// the gutter going south, one after another
for (const fps of [60, 30, 20]) {
  const W = rolling(RUN.r),
    [up, low] = RUN.gutters,
    got = [];
  let n = 0;
  for (let f = 0; f < fps * 24; f++) {
    if (f % Math.round(fps * 1.6) === 0 && n < 10) {
      n++;
      const u = up.L - 0.16,
        a = RUN.max,
        d = RUN.r + RUN.th;
      W.add({
        x: up.x + Math.cos(a) * u - Math.sin(a) * d,
        h: up.h + Math.sin(a) * u + Math.cos(a) * d,
        vx: -1.2,
        vh: -0.2
      });
    }
    W.step(1 / fps, () => [...gutterBoards(up, RUN.max), ...gutterBoards(low, -RUN.max)]);
    for (const p of [...W.balls])
      if (p.x > low.x + low.L && Math.abs(p.x - RUN.south.x) < 0.22 && p.h < RUN.south.top + 0.4) {
        W.remove(p);
        got.push(+p.h.toFixed(2));
      }
  }
  const no = got.length < 10 || Math.min(...got) < RUN.south.top + 0.1;
  if (no) bad++;
  console.log(
    no ? 'FAIL' : 'ok  ',
    'onto the south gutter',
    fps,
    got.join(' '),
    W.balls.map(p => [p.x.toFixed(2), p.h.toFixed(2)]).join(' | ')
  );
}
console.log(bad ? bad + ' wrong' : 'all fine');
