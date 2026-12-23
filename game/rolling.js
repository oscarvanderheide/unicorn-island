// Round things rolling in one upright plane: the apples of the village's apple run (applerun.js). Oscar, 2026-12-22, of the
// run before this one: "its buggy sometimes when the apples make their way from the water wheel and sort of slide down on
// the wooden structure. Make sure it looks tight." There each apple was led along a line and put onto the next one; tilted
// another way they went through each other's planks. Now they are real balls: they fall, lie against wood and against one
// another, and nothing is led anywhere. Only numbers, no drawing, so it can be tried without the game
// (tests/t-rolling.mjs).
//   balls    { x, h, vx, vh, turn }: the middle, across and up
//   boards   { ax, ah, bx, bh, th }: straight pieces of wood, `th` half as thick; they may move from step to step
const G = 9.8,
  STEP = 1 / 240;

export function rolling(r) {
  const balls = [];
  let left = 0;
  const once = (boards, dt) => {
    for (const b of balls) {
      b.px = b.x;
      b.ph = b.h;
      b.vh -= G * dt;
      b.x += b.vx * dt;
      b.h += b.vh * dt;
      b.nx = b.nh = 0;
      b.on = null;
      b.hit = 0;
    }
    for (let k = 0; k < 6; k++) {
      for (let i = 0; i < balls.length; i++)
        for (let j = i + 1; j < balls.length; j++) {
          const a = balls[i],
            b = balls[j],
            dx = b.x - a.x,
            dh = b.h - a.h,
            d = Math.hypot(dx, dh);
          if (d >= r * 2 || d < 1e-6) continue;
          const p = (r * 2 - d) / 2 / d;
          a.x -= dx * p;
          a.h -= dh * p;
          b.x += dx * p;
          b.h += dh * p;
          a.near = b.near = true;
        }
      for (const b of balls)
        for (const s of boards) {
          const ex = s.bx - s.ax,
            eh = s.bh - s.ah,
            l2 = ex * ex + eh * eh,
            u = Math.max(0, Math.min(1, ((b.x - s.ax) * ex + (b.h - s.ah) * eh) / l2)),
            dx = b.x - s.ax - ex * u,
            dh = b.h - s.ah - eh * u,
            d = Math.hypot(dx, dh),
            R = r + s.th;
          if (d >= R || d < 1e-6) continue;
          b.x += (dx / d) * (R - d);
          b.h += (dh / d) * (R - d);
          b.nx = dx / d;
          b.nh = dh / d;
          b.on = s;
        }
    }
    for (const b of balls) {
      const vx = (b.x - b.px) / dt,
        vh = (b.h - b.ph) / dt;
      // (how hard it came down on the wood: a little of that comes back, and it is to be heard)
      const into = b.on ? -(b.vx * b.nx + b.vh * b.nh) : 0;
      b.vx = vx;
      b.vh = vh;
      if (b.on) {
        if (into > 0.6) {
          b.vx += b.nx * into * 0.22;
          b.vh += b.nh * into * 0.22;
          b.knock = Math.max(b.knock || 0, into);
        }
        // (rolling wood on apple: it slows a little; on a level board it comes to lie still)
        const flat = Math.abs(b.nx) < 0.04 || b.on.still,
          k = Math.exp(-(flat ? 3.2 : b.on.slick || 1.2) * dt);
        b.vx *= k;
        if (b.vh < 0) b.vh *= k;
        b.turn -= (b.vx * dt) / r;
      } else if (b.near) {
        b.vx *= Math.exp(-2.5 * dt);
        b.turn -= ((b.vx * dt) / r) * 0.5;
      } else b.turn -= ((b.vx * dt) / r) * 0.6;
      b.near = false;
      const v = Math.hypot(b.vx, b.vh);
      if (v > 5) {
        b.vx *= 5 / v;
        b.vh *= 5 / v;
      }
    }
  };
  return {
    balls,
    add(b) {
      Object.assign(b, { vx: b.vx || 0, vh: b.vh || 0, turn: b.turn || 0, knock: 0, px: b.x, ph: b.h });
      balls.push(b);
      return b;
    },
    remove(b) {
      const i = balls.indexOf(b);
      if (i >= 0) balls.splice(i, 1);
    },
    /** boards(k): the wood as it stands a share k (0 to 1) of the way through this step */
    step(dt, boards) {
      left = Math.min(left + dt, 0.06);
      const n = Math.floor(left / STEP);
      for (let i = 0; i < n; i++) once(boards((i + 1) / n), STEP);
      left -= n * STEP;
    }
  };
}

/** the apple run's wood and wheel as numbers, the set's measure across (x) and the height over the grass (h). Everything
 *  the drawing in applerun.js needs to stand where the balls feel it */
export const RUN = (() => {
  const WX = -8.0,
    RIM = 1.7;
  return {
    r: 0.115,
    // (the baskets hang from pins `at` from its middle, `drop` down to their floor and `half` a basket wide. It stands
    // still with one at angle `load`, its floor level with the trough's end, and so another right across, level with the
    // upper gutter's. The ends of all gutters, the south one's head too, stay just clear of the baskets' round)
    wheel: { x: WX, h: RIM - 0.2, rim: RIM, at: 1.65, n: 8, load: -0.36, drop: 0.32, half: 0.14 },
    trough: { top: [-3.6, 1.02], end: [-6.18, 0.62], th: 0.022 },
    // (tilt: + is its left end down. `stop`: a board across its left end, high enough that a row builds up behind it. To the wheel's side all are open)
    max: 0.16,
    gutters: [
      { x: -10.61, h: 1.6, L: 0.8, to: 0.16 },
      { x: -11.13, h: 1.08, L: 0.9, to: -0.16, stop: 0.38 }
    ],
    post: -10.95,
    th: 0.022,
    // (the one going south: its head at x under the lower one's end, from `top` high down to `end`, L long)
    south: { x: -10.02, top: 0.82, end: 0.48, L: 1.93, crateZ: 10.42 },
    crates: [
      { x: -9.3, w: 0.84, h: 0.32 },
      { x: -10.74, w: 0.84, h: 0.32 }
    ],
    full: 5
  };
})();
/** the boards of gutter q tilted by a */
export const gutterBoards = (q, a) => {
  const cx = Math.cos(a),
    sn = Math.sin(a),
    c = cx * q.L,
    s = sn * q.L,
    list = [{ ax: q.x - c, ah: q.h - s, bx: q.x + c, bh: q.h + s, th: RUN.th, gutter: q }];
  if (q.stop) list.push({ ax: q.x - c, ah: q.h - s, bx: q.x - c - sn * q.stop, bh: q.h - s + cx * q.stop, th: RUN.th });
  return list;
};
/** the three sides of a crate (felt a little higher than drawn, or the fifth would roll out over the low side) */
export const crateBoards = q => {
  const x0 = q.x - q.w / 2,
    x1 = q.x + q.w / 2,
    th = 0.02;
  return [
    { ax: x0, ah: 0.03, bx: x1, bh: 0.03, th, still: true, crate: q },
    { ax: x0, ah: 0.03, bx: x0, bh: q.h + 0.14, th, crate: q },
    { ax: x1, ah: 0.03, bx: x1, bh: q.h + 0.14, th, crate: q }
  ];
};
