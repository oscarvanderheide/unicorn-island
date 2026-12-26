// Round things rolling in one upright plane: the fruit in the village's two crates (fruitcrates.js). Oscar, 2026-12-22, of the
// apple run that was here then: "its buggy sometimes when the apples make their way from the water wheel and sort of slide down on
// the wooden structure. Make sure it looks tight." There each apple was led along a line and put onto the next one; tilted
// another way they went through each other's planks. Now they are real balls: they fall, lie against wood and against one
// another, and nothing is led anywhere. Only numbers, no drawing, so it can be tried without the game.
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

/** the village's fruit: r, how big it is as a ball; its two crates, their middle across and how wide and high, how far
 *  south they stand (the set's measure), how far each is turned (a), and how much goes in one */
export const RUN = {
  r: 0.115,
  crates: [
    { x: -5.35, z: 10.15, a: 0.1, w: 1.2, h: 0.4 },
    { x: -4.0, z: 10.85, a: -0.24, w: 1.2, h: 0.4 }
  ],
  full: 8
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
