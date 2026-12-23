// Round things rolling in one upright plane: the fruit of the village's juice press (applerun.js). Oscar, 2026-12-22, of the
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

/** the juice press's wood, wheel and glass as numbers, the set's measure across (x) and the height over the grass (h).
 *  Everything the drawing in applerun.js needs to stand where the balls feel it */
export const RUN = (() => {
  const WX = -8.0,
    RIM = 1.7;
  return {
    r: 0.115,
    // (the baskets hang from pins `at` from its middle, `drop` down to their floor and `half` a basket wide. It stands
    // still with one at angle `load`, its floor level with the trough's end, and so another right across, its floor just
    // over the funnel's lip. Trough and funnel stay just clear of the baskets' round)
    wheel: { x: WX, h: RIM - 0.2, rim: RIM, at: 1.65, n: 4, load: -0.36, drop: 0.32, half: 0.14 },
    trough: { top: [-3.6, 1.02], end: [-6.18, 0.62], th: 0.022 },
    th: 0.022,
    // (the funnel at x: `lip` its half width on top, at height `top`; the glass tube, `tube` its half width, goes down
    // from `neck`, bends round `bend` and enters the jar through its side at height `mouth`; `gate` slides down in it)
    press: {
      x: -10.08,
      lip: 0.35,
      top: 1.725,
      neck: 1.42,
      tube: 0.16,
      bend: 0.22,
      mouth: 0.95,
      gate: -10.47,
      // (the jar: its middle, half as wide, its floor and its rim; the plate's under side, all the way up and all the way down)
      jar: { x: -11.04, half: 0.48, floor: 0.45, rim: 1.28 },
      plate: { up: 1.15, down: 0.51 },
      holds: 3
    },
    crates: [
      { x: -5.75, w: 0.84, h: 0.32 },
      { x: -4.55, w: 0.84, h: 0.32 }
    ],
    crateZ: 10.1,
    full: 5
  };
})();
/** the middle of the tube, from the funnel's neck to the jar's side; off: beside it (+ is the outer, lower side) */
export const tubeLine = (off = 0) => {
  const q = RUN.press,
    c = [q.x - q.bend, q.mouth + q.bend],
    pts = [[q.x + off, q.neck]];
  for (let i = 0; i <= 8; i++) {
    const a = -(i / 8) * (Math.PI / 2);
    pts.push([c[0] + Math.cos(a) * (q.bend + off), c[1] + Math.sin(a) * (q.bend + off)]);
  }
  pts.push([q.jar.x + q.jar.half, q.mouth - off - 0.02]);
  return pts;
};
/** funnel, tube and jar as the balls feel them; shut: the gate is down */
export const pressBoards = (() => {
  const q = RUN.press,
    j = q.jar,
    th = 0.012,
    line = pts => pts.slice(1).map((b, i) => ({ ax: pts[i][0], ah: pts[i][1], bx: b[0], bh: b[1], th, slick: 0.6 })),
    outer = tubeLine(q.tube + th),
    inner = tubeLine(-q.tube - th),
    x0 = j.x - j.half,
    x1 = j.x + j.half,
    fixed = [
      ...line([[q.x + q.lip, q.top], ...outer, [x1, j.floor]]),
      ...line([[q.x - q.lip, q.top], ...inner, [x1, j.rim]]),
      ...line([
        [x0, j.rim],
        [x0, j.floor]
      ]),
      { ax: x0, ah: j.floor - th, bx: x1, bh: j.floor - th, th, still: true }
    ],
    gate = { ax: q.gate, ah: q.mouth - q.tube, bx: q.gate, bh: q.mouth + q.tube, th: 0.015 };
  return shut => (shut ? [...fixed, gate] : fixed);
})();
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
