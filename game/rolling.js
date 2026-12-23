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
    RIM = 1.6;
  return {
    r: 0.115,
    wheel: { x: WX, h: RIM - 0.3, rim: RIM, at: 1.48, n: 8, load: -0.4, tip: Math.PI * 0.64 },
    trough: { top: [-3.7, 0.86], end: [-6.88, 0.34], th: 0.022 },
    // (tilt: + is its left end down. `stop`: a little board across its right end, so that what the wheel tips in does not
    // roll back out under the wheel: tilted that way the apples wait there in a row)
    max: 0.16,
    gutters: [
      { x: -9.6, h: 1.88, L: 0.95, to: 0.16, stop: 0.2 },
      { x: -10.35, h: 1.16, L: 1.05, to: -0.16 }
    ],
    th: 0.022,
    // (the gate on the upper one: about so far left of its pin, so high)
    gate: { at: 0.6, h: 0.16 },
    crates: [
      { x: -9.0, w: 0.84, h: 0.32 },
      { x: -11.74, w: 0.84, h: 0.32 }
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
  if (q.stop) list.push({ ax: q.x + c, ah: q.h + s, bx: q.x + c - sn * q.stop, bh: q.h + s + cx * q.stop, th: RUN.th });
  return list;
};
/** the gate on the upper gutter, tilted by a, when it is up, `at` along it from the pin */
export const gateBoard = (a, at) => {
  const q = RUN.gutters[0],
    c = Math.cos(a),
    s = Math.sin(a),
    ax = q.x + c * at,
    ah = q.h + s * at;
  return { ax, ah, bx: ax - s * RUN.gate.h, bh: ah + c * RUN.gate.h, th: 0 };
};
/** each fruit to its own crate: step(balls, a), a the upper gutter's tilt, says how the lower gutter should tilt for what is on it or comes down next
 *  (null: nothing does). `shut`: the gate is up, to keep fruit for the other crate back until the lower gutter is empty;
 *  it comes up at `at`, just between the two, so that it throws neither. crateOf(ball): the number of its crate */
export const sorter = crateOf => {
  const [up, low] = RUN.gutters,
    gx = up.x - RUN.gate.at,
    me = {
      shut: false,
      at: -RUN.gate.at,
      step(balls, a) {
        // (how far along the upper one, not across: it stands aslant)
        const along = p => (p.x - up.x) * Math.cos(a) + (p.h - up.h) * Math.sin(a);
        const above = p => p.h > up.h - 0.1 && p.x >= (me.shut ? up.x + me.at : gx) && p.x < up.x + up.L + 0.3,
          on = balls.filter(p => !above(p) && p.h > 0.95 && Math.abs(p.x - low.x) < low.L + 0.3),
          next = balls.filter(above).sort((a, b) => a.x - b.x)[0],
          wait = !!next && on.some(p => crateOf(p) !== crateOf(next));
        if (!wait) me.shut = false;
        else if (!me.shut && next.x < gx + 0.25) {
          const ahead = Math.max(...on.filter(p => p.h > up.h - 0.1).map(along), -99);
          me.at = Math.max((along(next) + ahead) / 2, along(next) - RUN.r - 0.03);
          me.shut = true;
        }
        const now = on[0] || (next && next.x < gx + 0.6 ? next : null);
        return now ? (RUN.crates[crateOf(now)].x > low.x ? -RUN.max : RUN.max) : null;
      }
    };
  return me;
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
