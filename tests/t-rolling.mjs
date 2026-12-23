// The juice press's balls without the game (game/rolling.js): tipped over the funnel's lip as from a basket, down the glass
// tube and into the jar; then the same with the gate shut, and opened. None in the glass or in another ball.
//   node tests/t-rolling.mjs
import { rolling, RUN, pressBoards } from '../game/rolling.js';
let bad = 0;
const Q = RUN.press,
  r = RUN.r;
const say = (ok, ...a) => {
  if (!ok) bad++;
  console.log(ok ? 'ok  ' : 'FAIL', ...a);
};
for (const fps of [60, 30, 20])
  for (const gap of [0.9, 2.6]) {
    const W = rolling(r);
    let n = 0,
      deep = 0,
      over = 0,
      out = 0;
    const run = (secs, shut, feed) => {
      for (let f = 0; f < fps * secs; f++) {
        if (n < feed && f % Math.round(fps * gap) === 0) {
          n++;
          W.add({ x: Q.x + Q.lip - 0.12, h: Q.top + 0.02 + r, vx: -1.1, vh: -0.2 });
        }
        const wood = pressBoards(shut());
        W.step(1 / fps, () => wood);
        for (const p of W.balls) {
          for (const s of wood) {
            const ex = s.bx - s.ax,
              eh = s.bh - s.ah,
              u = Math.max(0, Math.min(1, ((p.x - s.ax) * ex + (p.h - s.ah) * eh) / (ex * ex + eh * eh)));
            deep = Math.max(deep, r + s.th - Math.hypot(p.x - s.ax - ex * u, p.h - s.ah - eh * u));
          }
          for (const q of W.balls) if (q !== p) over = Math.max(over, 2 * r - Math.hypot(p.x - q.x, p.h - q.h));
          if (p.h < Q.jar.floor || p.x < Q.jar.x - Q.jar.half || p.x > Q.x + Q.lip) out++;
        }
      }
    };
    const inside = () => W.balls.filter(p => p.x < Q.gate).length,
      flat = () => W.balls.filter(p => p.x < Q.gate).every(p => p.h < Q.jar.floor + r + 0.05);
    // three in, and the gate shuts behind the third
    const gate = () => inside() >= Q.holds && !W.balls.some(p => Math.abs(p.x - Q.gate) < r + 0.03);
    run(gap * 3 + 4, gate, 3);
    say(
      inside() === 3 && flat(),
      fps,
      gap,
      'three side by side on its floor',
      W.balls.map(p => p.x.toFixed(2) + ',' + p.h.toFixed(2)).join(' ')
    );
    // two more wait behind it
    run(gap * 2 + 3, () => true, 5);
    say(
      inside() === 3 && W.balls.length === 5,
      fps,
      gap,
      'two wait',
      W.balls
        .slice(3)
        .map(p => p.x.toFixed(2) + ',' + p.h.toFixed(2))
        .join(' ')
    );
    // the jar empty, the gate up: in they come
    for (const p of W.balls.filter(q => q.x < Q.gate)) W.remove(p);
    run(3, () => false, 0);
    say(inside() === 2, fps, gap, 'and then come in');
    say(
      deep < 0.03 && over < 0.03 && !out,
      fps,
      gap,
      'nothing through anything',
      deep.toFixed(3),
      over.toFixed(3),
      out
    );
  }
console.log(bad ? bad + ' wrong' : 'all fine');
