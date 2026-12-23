// The apple run's balls without the game (game/rolling.js): from the wheel's tip over the gutters into the crates, for every
// way the two gutters can stand. No ball in wood or in another ball, none through a plank, all of them in a crate or at rest.
//   node tests/t-rolling.mjs
import { rolling, RUN, gutterBoards, gateBoard, crateBoards, sorter } from '../game/rolling.js';
let bad = 0,
  low = 0;
const crates = RUN.crates.flatMap(crateBoards);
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
// apples and pears in any order, from slow to as fast as the wheel can bring them, at a fast and at a slow picture rate:
// each in its own crate. (Fruit is tipped onto the upper gutter only where there is room, as in applerun.js)
for (const fps of [60, 30, 20])
  for (const every of [1.3, 0.7, 0.33])
    for (const order of ['0101010101', '0011001101', '1110001010', '0110100101']) {
      const W = rolling(RUN.r),
        sorting = sorter(p => p.k),
        tilt = [RUN.max, -RUN.max],
        t = RUN.wheel.tip + 0.25,
        x = RUN.wheel.x + Math.cos(t) * RUN.wheel.at - 0.12,
        h = RUN.wheel.h + Math.sin(t) * RUN.wheel.at,
        up = RUN.gutters[0];
      let n = 0,
        last = -9;
      low = -RUN.max;
      for (let f = 0; f < fps * 32; f++) {
        const room = !W.balls.some(
          p => (p.h > up.h - 0.1 && p.x > up.x + 0.25) || Math.hypot(p.x - x, p.h - h) < RUN.r * 2.2
        );
        if (f / fps - last >= every && n < order.length && room) {
          last = f / fps;
          W.add({ x, h, vx: -0.6, vh: -0.2, k: +order[n++] });
        }
        const to = sorting.step(W.balls, tilt[0]),
          was = tilt[1];
        if (to !== null) low = to;
        tilt[1] += (low - tilt[1]) * Math.min(1, 9 / fps);
        W.step(1 / fps, k => [
          ...RUN.gutters.flatMap((q, i) => gutterBoards(q, i ? was + (tilt[1] - was) * k : tilt[0])),
          ...(sorting.shut ? [gateBoard(tilt[0], sorting.at)] : []),
          ...crates,
          { ax: -14, ah: -0.02, bx: -3, bh: -0.02, th: 0.02, still: true, grass: true }
        ]);
      }
      const wrong = W.balls.filter(p => !(Math.abs(p.x - RUN.crates[p.k].x) < 0.5 && p.h < 0.8)),
        no = wrong.length || n < order.length;
      if (no) bad++;
      console.log(
        no ? 'FAIL' : 'ok  ',
        'sorted',
        fps,
        every,
        order,
        n,
        wrong.map(p => [p.k, +p.x.toFixed(2), +p.h.toFixed(2)]).join(' | ')
      );
    }
console.log(bad ? bad + ' wrong' : 'all fine');
