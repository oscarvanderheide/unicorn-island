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
        const t = RUN.wheel.tip + 0.25;
        W.add({
          x: RUN.wheel.x + Math.cos(t) * RUN.wheel.at - 0.12,
          h: RUN.wheel.h + Math.sin(t) * RUN.wheel.at + 0.0,
          vx: -0.6,
          vh: -0.2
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
console.log(bad ? bad + ' wrong' : 'all fine');
