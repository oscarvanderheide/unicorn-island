// The impossible staircase's own small physics (set-kasteelpuzzel3.js, the tower's third room). No drawing in here, and no
// three.js, so it can be played through by itself in node (tests/t-stairphysics.mjs).
//
// Everything happens in one upright plane: x along the room, y up. Pieces are kinematic: each frame every one of them asks
// what it stands on and goes there calmly. Nothing bounces, nothing jitters, and the same arrangement always does the same:
//   a box      stands on the highest thing under its middle; hanging too far over an edge it slides off and drops
//   the plank  rests on two corners, one on each side of where its weight is; with more weight on one end it tips over
//   the seesaw goes down on its heavier side, as far as the floor or whatever lies under its end
//   the chest  is too heavy to slide or lift; the low cart pushed in under it lifts it onto wheels, and then it rolls
//   the lift   a platform and a basket on one rope. The heavier the basket is than what stands on the platform, the higher
//              the platform hangs (a chain under it makes it heavier the higher it goes, so a little too light is a
//              little way up, and not nothing). Pulling the rope brings the platform down onto its hook; her step on the
//              platform frees the hook
// She is in it too, by her weight, her feet and how high she can step.

export const ROOM = { x0: -5.5, x1: 5.5, z0: -0.62, front: 0.13 };
export const BALC = { x0: 0.7, x1: 3.3, y: 1.55, t: 0.1, half: 0.53 };
export const LIFT = { x: 1.9, hw: 0.5, t: 0.06, half: 0.4, travel: 1.2 };
export const BASK = { x: 3.92, hw: 0.5, inner: 0.46, y: 1.23, wall: 0.3, half: 0.42 };
export const PLANK = { L: 1.88, t: 0.06, half: 0.36, wt: 1 };
export const SEE = { L: 2.5, t: 0.07, half: 0.5, hp: 0.74 };
export const HER = { wt: 2.5, step: 0.34, tall: 0.95, drop: 1.65, side: 0.16, reach: 0.1 };
// (steeper than this and her shoes slip: a ramp she can walk rises at most this much a step)
export const STEEP = 0.85;
// how much heavier the basket must be to pull the platform all the way up
const CHAIN = 1.5;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  smooth = u => u * u * (3 - 2 * u);

/** w wide, h high, wt its weight, half: half its depth; lifts: a finger can pick it up (else it only slides) */
const BOXES = [
  { id: 'kist', w: 1.0, h: 0.93, wt: 6, half: 0.36, x: -4.7 },
  { id: 'kar', w: 0.9, h: 0.31, wt: 1, half: 0.36, x: -3.4, lifts: true },
  { id: 'geel', w: 0.46, h: 0.31, wt: 1, half: 0.24, x: -4.7, y: 0.93, lifts: true },
  { id: 'krukje', w: 0.62, h: 0.31, wt: 1, half: 0.28, x: -2.45, lifts: true },
  { id: 'wip', w: 0.4, h: SEE.hp, wt: 2, half: 0.5, x: -0.75, lifts: true },
  { id: 'blok', w: 0.62, h: 0.62, wt: 3, half: 0.28, x: 3.92, lifts: true },
  { id: 'ijzer', w: 0.46, h: 0.46, wt: 4, half: 0.24, x: 2.85, y: 1.55 }
];

export function makeStairs() {
  const B = {},
    boxes = [],
    ev = [];
  for (const o of BOXES) {
    const b = { ...o, y: o.y || 0, vy: 0, sup: null, held: false, land: null, tilt: 0, x0: o.x, y0: o.y || 0 };
    B[o.id] = b;
    boxes.push(b);
  }
  const plank = { id: 'plank', x: 2.0, y: 0.06, a: 0, vy: 0, sup: ['vloer', 'vloer'], held: false, land: null },
    see = { a: 0.5 },
    lift = { h: 0, v: 0, hook: false, pull: null, tug: false },
    her = { x: 0, z: 1, feet: 0, sup: 'vloer', on: true };

  /* ---------------- what there is to stand on ---------------- */
  const liftTop = () => BALC.y + LIFT.t + LIFT.travel * lift.h,
    baskTop = () => BASK.y - LIFT.travel * lift.h;
  const plankAt = x => plank.y + Math.tan(plank.a) * (x - plank.x),
    plankEnds = () => {
      const r = (PLANK.L / 2) * Math.cos(plank.a);
      return [plank.x - r, plank.x + r];
    };
  const seeAt = x => B.wip.y + SEE.hp + SEE.t / 2 + Math.tan(see.a) * (x - B.wip.x),
    seeEnds = () => {
      const r = (SEE.L / 2) * Math.cos(see.a);
      return [B.wip.x - r, B.wip.x + r];
    };
  const flat = (id, x0, x1, top, half) => ({ id, x0, x1, at: () => top, half, slope: 0 });
  const boxTop = b => flat(b.id, b.x - b.w / 2, b.x + b.w / 2, b.y + b.h, b.half);
  /** every surface there is now: id, from x0 to x1, its height at x. forPlank: the basket counts by its rim */
  function tops(forPlank = false) {
    const out = [
      flat('vloer', ROOM.x0, ROOM.x1, 0, 99),
      flat('balkon', BALC.x0, BALC.x1, BALC.y, BALC.half),
      flat('lift', LIFT.x - LIFT.hw, LIFT.x + LIFT.hw, liftTop(), LIFT.half),
      forPlank
        ? flat('mand', BASK.x - BASK.hw, BASK.x + BASK.hw, baskTop() + BASK.wall, BASK.half)
        : flat('mand', BASK.x - BASK.inner, BASK.x + BASK.inner, baskTop(), BASK.half)
    ];
    for (const b of boxes) if (!b.held && b.id !== 'wip') out.push(boxTop(b));
    if (!plank.held && !forPlank) {
      const [x0, x1] = plankEnds();
      out.push({ id: 'plank', x0, x1, at: plankAt, half: PLANK.half, slope: Math.abs(Math.tan(plank.a)) });
    }
    if (!B.wip.held) {
      const [x0, x1] = seeEnds();
      out.push({ id: 'wipplank', x0, x1, at: seeAt, half: SEE.half, slope: Math.abs(Math.tan(see.a)) });
    }
    return out;
  }
  /** what is in the way: from x0 to x1, its underside and its top at x */
  function solids() {
    const out = [
      { id: 'balkon', x0: BALC.x0, x1: BALC.x1, lo: () => BALC.y - BALC.t, hi: () => BALC.y, half: BALC.half },
      {
        id: 'lift',
        x0: LIFT.x - LIFT.hw,
        x1: LIFT.x + LIFT.hw,
        lo: () => liftTop() - LIFT.t,
        hi: liftTop,
        half: LIFT.half
      },
      {
        id: 'mand',
        x0: BASK.x - BASK.hw,
        x1: BASK.x + BASK.hw,
        lo: () => baskTop() - 0.04,
        hi: baskTop,
        half: BASK.half
      }
    ];
    for (const b of boxes)
      if (!b.held)
        out.push({ id: b.id, x0: b.x - b.w / 2, x1: b.x + b.w / 2, lo: () => b.y, hi: () => b.y + b.h, half: b.half });
    if (!plank.held) {
      const [x0, x1] = plankEnds();
      out.push({ id: 'plank', x0, x1, lo: x => plankAt(x) - PLANK.t, hi: plankAt, half: PLANK.half, bar: true });
    }
    if (!B.wip.held) {
      const [x0, x1] = seeEnds();
      out.push({ id: 'wipplank', x0, x1, lo: x => seeAt(x) - SEE.t, hi: seeAt, half: SEE.half, bar: true });
    }
    return out;
  }

  /* ---------------- who stands on whom ---------------- */
  const owner = id => (id === 'wipplank' ? 'wip' : id);
  /** the ids that `id` carries, itself first (what moves along when it moves) */
  function carried(id) {
    const out = [id];
    for (let n = 0; n < out.length; n++) {
      for (const b of boxes) if (!b.held && !out.includes(b.id) && owner(b.sup) === out[n]) out.push(b.id);
      if (!plank.held && !out.includes('plank') && owner(plank.sup[0]) === out[n] && owner(plank.sup[1]) === out[n])
        out.push('plank');
    }
    return out;
  }
  const herOn = ids => her.on && ids.includes(owner(her.sup));

  /* ---------------- weights ---------------- */
  /** everything that presses on `id`, as [x, weight] */
  function loadsOn(id, seen = []) {
    const out = [];
    if (seen.includes(id)) return out;
    seen = [...seen, id];
    for (const b of boxes) if (!b.held && !b.land && b.sup === id) out.push([b.x, weightOf(b.id, seen)]);
    if (!plank.held && id !== 'plank') {
      const [p, q] = plank.sup;
      if (p === id || q === id) {
        const all = [[plank.x, PLANK.wt], ...loadsOn('plank', seen)],
          W = all.reduce((s, l) => s + l[1], 0),
          cx = all.reduce((s, l) => s + l[0] * l[1], 0) / W,
          [a, b] = plank.at || [plank.x - 0.5, plank.x + 0.5],
          k = clamp((cx - a) / Math.max(0.01, b - a), 0, 1);
        if (p === id) out.push([a, W * (1 - k)]);
        if (q === id) out.push([b, W * k]);
      }
    }
    if (her.on && her.sup === id) out.push([her.x, HER.wt]);
    return out;
  }
  const sum = l => l.reduce((s, q) => s + q[1], 0);
  function weightOf(id, seen) {
    let w = B[id].wt + sum(loadsOn(id, seen));
    if (id === 'wip') w += sum(loadsOn('wipplank', seen));
    return w;
  }

  /* ---------------- where a thing comes to rest ---------------- */
  /** the surfaces a box may stand on: not itself nor what it carries */
  const topsFor = b => {
    const mine = carried(b.id);
    return tops().filter(s => !mine.includes(owner(s.id)));
  };
  /** the chest over the cart: how far it is lifted (0 to 1), by how far the cart is in under it */
  function jack(d) {
    const u = clamp((0.95 - Math.abs(d)) / 0.62, 0, 1);
    return smooth(u);
  }
  const under = () =>
    !B.kar.held &&
    !B.kar.land &&
    !B.kist.held &&
    B.kar.y < 0.02 &&
    Math.abs(B.kar.x - B.kist.x) < 0.95 &&
    !B.kist.falling;

  /** a piece just let go, over her: it waits in the air till she has stepped aside */
  function overHer(p, half, deep) {
    return (
      her.on &&
      p.y < her.feet + HER.tall + 1.2 &&
      p.y + 0.1 > her.feet &&
      Math.abs(her.z - ROOM.z0) < deep + 0.1 &&
      Math.abs(her.x - (p.land ? p.land.x : p.x)) < half + HER.side &&
      !(her.sup && p.id !== 'plank' && p.id !== 'wip' && her.feet > 0.05 && her.sup !== 'balkon')
    );
  }
  function stepBox(b, dt) {
    if (b.held) return;
    b.waits = !!b.land && overHer(b, b.id === 'wip' ? SEE.L / 2 : b.w / 2, b.half);
    if (b.waits) return;
    if (b.land) {
      const d = b.land.x - b.x,
        m = Math.sign(d) * Math.min(Math.abs(d), dt * 5);
      shift(b.id, m);
      if (Math.abs(b.land.x - b.x) > 0.002) return;
      b.land = null;
      b.vy = 0;
    }
    if (b.id === 'kist' && under()) {
      const d = B.kar.x - b.x,
        k = jack(d);
      // (pushed in far enough, the cart rolls on under the middle by itself)
      b.y += clamp(B.kar.h * k - b.y, -dt * 1.4, dt * 1.4);
      b.tilt = Math.abs(d) < 0.02 ? 0 : -Math.sign(d) * -0.16 * Math.sin(Math.PI * k);
      b.sup = k > 0.5 ? 'kar' : 'vloer';
      b.vy = 0;
      return;
    }
    const S = topsFor(b).filter(s => !(b.id === 'kar' && s.id === 'kist' && s.at(0) > b.y + 0.13));
    let best = null;
    for (const s of S)
      if (b.x > s.x0 && b.x < s.x1) {
        const t = s.at(b.x);
        if (t <= b.y + (s.id === b.sup && !b.vy ? 0.4 : 0.13) && (!best || t > best.t)) best = { t, s };
      }
    if (!best) best = { t: 0, s: S[0] };
    if (best.t < b.y - 0.03) {
      // its middle is over nothing at this height: is it held by an edge on both sides, or on one?
      let L = null,
        R = null;
      for (const s of S) {
        const x0 = Math.max(s.x0, b.x - b.w / 2),
          x1 = Math.min(s.x1, b.x + b.w / 2);
        if (x1 - x0 < 0.03) continue;
        const t = s.at(clamp(b.x, x0, x1));
        if (Math.abs(t - b.y) > 0.045) continue;
        if (x1 < b.x) L = s;
        else if (x0 > b.x) R = s;
      }
      if (b.vy === 0 && L && R) {
        b.sup = L.id;
        b.tilt += (0 - b.tilt) * Math.min(1, dt * 8);
        return;
      }
      if (b.vy === 0 && (L || R)) {
        // too far over the edge: it slides on off it
        const dir = L ? 1 : -1,
          m = slide(b.id, dir * dt * 1.6, 9);
        b.tilt += (-dir * 0.35 - b.tilt) * Math.min(1, dt * 6);
        if (Math.abs(m) > 1e-4) return;
        b.sup = (L || R).id;
        return;
      }
      b.vy = Math.min(7, b.vy + 14 * dt);
      const y = b.y - b.vy * dt;
      if (y > best.t) {
        b.y = y;
        b.sup = null;
        b.tilt += (0 - b.tilt) * Math.min(1, dt * 7);
        return;
      }
      ev.push({ kind: 'thud', id: b.id, v: b.vy, on: best.s.id });
    } else if (b.vy > 1) ev.push({ kind: 'thud', id: b.id, v: b.vy, on: best.s.id });
    b.vy = 0;
    b.y = best.t;
    b.sup = best.s.id;
    const a = best.s.id === 'plank' ? plank.a : best.s.id === 'wipplank' ? see.a : 0;
    b.tilt += (a - b.tilt) * Math.min(1, dt * 12);
    // (in the basket everything goes to the middle, so the next one lands on top of it)
    if (best.s.id === 'mand' && Math.abs(b.x - BASK.x) > 0.005 && !b.grab)
      shift(b.id, clamp(BASK.x - b.x, -dt * 1.2, dt * 1.2));
  }

  /** how a plank with its middle at x comes to lie, falling from the line (y, a): over the two corners on either side of
   *  its weight. Gives { y, a, sup: [left, right], at: [x, x] } */
  function rest(x, y, a, loads = [], loose = 0.13, not = []) {
    const S = tops(true).filter(s => !not.includes(owner(s.id))),
      W = PLANK.wt + sum(loads),
      com = clamp((x * PLANK.wt + loads.reduce((q, l) => q + l[0] * l[1], 0)) / W, x - PLANK.L / 2, x + PLANK.L / 2);
    let ang = a,
      out = null;
    for (let n = 0; n < 24; n++) {
      const r = (PLANK.L / 2) * Math.cos(ang),
        xl = x - r,
        xr = x + r,
        pts = [];
      for (const s of S) {
        const x0 = Math.max(s.x0, xl),
          x1 = Math.min(s.x1, xr);
        if (x1 <= x0) continue;
        for (const px of [x0, x1]) {
          const t = s.at(px),
            line = y + Math.tan(a) * (px - x) - PLANK.t;
          if (t <= line + loose || (plank.sup.includes(s.id) && !plank.held && t <= line + 0.25))
            pts.push([px, t, s.id]);
        }
      }
      out = null;
      const c = clamp(com, xl + 1e-4, xr - 1e-4);
      for (const p of pts)
        if (p[0] <= c)
          for (const q of pts)
            if (q[0] > c) {
              const h = p[1] + ((q[1] - p[1]) * (c - p[0])) / (q[0] - p[0]);
              if (!out || h > out.h + 1e-9) out = { h, p, q };
            }
      if (!out) return { y: PLANK.t, a: 0, sup: ['vloer', 'vloer'], at: [xl, xr] };
      const na = Math.atan2(out.q[1] - out.p[1], out.q[0] - out.p[0]);
      if (Math.abs(na - ang) < 1e-4) {
        ang = na;
        break;
      }
      ang += (na - ang) * 0.6;
    }
    return {
      y: out.p[1] + Math.tan(ang) * (x - out.p[0]) + PLANK.t,
      a: ang,
      sup: [out.p[2], out.q[2]],
      at: [out.p[0], out.q[0]]
    };
  }
  function stepPlank(dt) {
    if (plank.held) return;
    plank.waits = !!plank.land && overHer(plank, PLANK.L / 2, PLANK.half);
    if (plank.waits) return;
    if (plank.land) {
      const d = plank.land.x - plank.x;
      plank.x += Math.sign(d) * Math.min(Math.abs(d), dt * 5);
      if (Math.abs(plank.land.x - plank.x) < 0.002) plank.land = null;
    }
    const mine = boxes.filter(b => b.sup === 'plank').map(b => b.id),
      r = rest(plank.x, plank.y, plank.a, loadsOn('plank'), 0.13, mine),
      da = r.a - plank.a,
      dy = r.y - plank.y;
    // down no faster than it falls, up at once (something under it rises)
    if (dy < -0.004) {
      plank.vy = Math.min(6, plank.vy + 13 * dt);
      plank.y = Math.max(r.y, plank.y - plank.vy * dt);
    } else {
      if (plank.vy > 1.2) ev.push({ kind: 'thud', id: 'plank', v: plank.vy, on: r.sup[0] });
      plank.vy = 0;
      plank.y = r.y;
    }
    plank.a += clamp(da, -dt * 2.4, dt * 2.4);
    plank.sup = plank.vy ? [null, null] : r.sup;
    plank.at = r.at;
  }

  /** between which two tilts the seesaw's board is free, standing at (x, y) */
  function seeRange(x, y, not = []) {
    let lo = -0.66,
      hi = 0.66;
    const py = y + SEE.hp,
      r = (SEE.L / 2) * Math.cos(0.5);
    const floorish = tops(true).filter(s => s.id !== 'wipplank' && !not.includes(owner(s.id)));
    for (const s of floorish) {
      // things that hang over its middle do not hold it up
      if (s.at(clamp(x, s.x0, s.x1)) > py + 0.45) continue;
      const x0 = Math.max(s.x0, x - r),
        x1 = Math.min(s.x1, x + r);
      if (x1 <= x0) continue;
      for (const px of [x0, x1]) {
        const d = px - x;
        if (Math.abs(d) < 0.12) continue;
        const t = Math.atan((s.at(px) + SEE.t / 2 - py) / d);
        if (d > 0) lo = Math.max(lo, t);
        else hi = Math.min(hi, t);
      }
    }
    for (const s of solids()) {
      if (['wip', 'wipplank', 'mand', 'plank'].includes(s.id) || not.includes(owner(s.id))) continue;
      const x0 = Math.max(s.x0, x - r),
        x1 = Math.min(s.x1, x + r);
      if (x1 <= x0) continue;
      for (const px of [x0, x1]) {
        const d = px - x;
        if (s.lo(px) < py + 0.3 || Math.abs(d) < 0.12) continue;
        const t = Math.atan((s.lo(px) - SEE.t / 2 - py) / d);
        if (d > 0) hi = Math.min(hi, t);
        else lo = Math.max(lo, t);
      }
    }
    return [lo, hi];
  }
  function stepSee(dt) {
    if (B.wip.held || B.wip.land) return;
    const loads = loadsOn('wipplank'),
      torque = loads.reduce((s, l) => s + (l[0] - B.wip.x) * l[1], 0),
      riders = carried('wip').filter(i => i !== 'wip'),
      [lo, hi] = seeRange(B.wip.x, B.wip.y, riders);
    see.torque = torque;
    let want = see.a;
    // (the board itself is a hair heavier on the side it lies on: it never hangs in between by itself)
    const t = torque + (Math.abs(torque) < 0.15 ? (see.a > 0 ? -0.2 : 0.2) : 0);
    // right side heavy: it goes down on the right, a negative tilt
    want = t > 0 ? lo : hi;
    if (lo > hi) want = (lo + hi) / 2;
    const v = clamp(Math.abs(t) * 0.7, 0.35, 1.0) * dt,
      was = see.a;
    see.a += clamp(want - see.a, -v, v);
    if (Math.abs(want - was) > 0.01 && Math.abs(want - see.a) <= 0.001) ev.push({ kind: 'thud', id: 'wip', v: 2 });
  }

  /* ---------------- the lift ---------------- */
  function stepLift(dt) {
    const Wp = sum(loadsOn('lift')),
      Wb = sum(loadsOn('mand'));
    let want = clamp((Wb - Wp) / CHAIN, 0, 1);
    lift.Wp = Wp;
    lift.Wb = Wb;
    lift.want = want;
    if (lift.hook) want = 0;
    if (lift.pull !== null) want = Math.min(want, lift.pull);
    // the basket stops on what lies under it, and over her head; the platform the same on its way down. What is in the way
    // stops it where it is: it never throws anything about
    let most = 1,
      least = 0;
    for (const s of tops()) {
      const who = owner(s.id);
      if (['mand', 'lift', 'balkon'].includes(s.id)) continue;
      const over = (x, hw) => s.x0 < x + hw - 0.02 && s.x1 > x - hw + 0.02,
        high = (x, hw) => Math.max(s.at(clamp(x - hw, s.x0, s.x1)), s.at(clamp(x + hw, s.x0, s.x1)));
      if (over(BASK.x, BASK.hw) && !carriedBy(who, 'mand')) {
        const t = high(BASK.x, BASK.hw);
        if (t < baskTop() + 0.05) most = Math.min(most, (BASK.y - 0.03 - t) / LIFT.travel);
      }
      if (over(LIFT.x, LIFT.hw) && !carriedBy(who, 'lift')) {
        const t = high(LIFT.x, LIFT.hw);
        if (t > BALC.y + 0.05 && t < liftTop()) least = Math.max(least, (t - BALC.y) / LIFT.travel);
      }
    }
    if (her.on && Math.abs(her.z - ROOM.z0) < 0.46) {
      const c = her.feet + HER.tall + 0.1,
        near = (x, hw) => Math.abs(her.x - x) < hw + HER.side;
      if (her.sup !== 'mand' && near(BASK.x, BASK.hw) && her.feet < baskTop() - 0.4)
        most = Math.min(most, (BASK.y - 0.04 - c) / LIFT.travel);
      if (her.sup !== 'lift' && near(LIFT.x, LIFT.hw) && her.feet > BALC.y - 0.05 && her.feet < liftTop() - 0.4)
        least = Math.max(least, (c - BALC.y) / LIFT.travel);
      lift.over = least > 0 && want < least;
    } else lift.over = false;
    most = Math.max(most, 0);
    const goal = want > lift.h ? Math.max(lift.h, Math.min(want, most)) : Math.min(lift.h, Math.max(want, least));
    lift.stuck = goal < want - 0.02;
    const v = clamp((goal - lift.h) * 3.2, -0.75, 0.75);
    lift.v += clamp(v - lift.v, -dt * 3.5, dt * 3.5);
    let h = lift.h + lift.v * dt;
    if ((goal - lift.h) * (goal - h) <= 0 || Math.abs(goal - h) < 0.0015) {
      h = goal;
      lift.v = 0;
    }
    const was = lift.h;
    lift.h = clamp(h, 0, 1);
    if (lift.pull !== null && lift.h <= 0.01 && !lift.hook) {
      lift.hook = true;
      ev.push({ kind: 'hook' });
    } else if (was > 0.01 && lift.h <= 0.01) ev.push({ kind: 'dock' });
    if (was < 0.985 && lift.h >= 0.985) ev.push({ kind: 'top' });
    lift.moving = Math.abs(lift.h - was) > 1e-5 ? 0.2 : Math.max(0, (lift.moving || 0) - dt);
  }
  function carriedBy(id, top) {
    for (let n = 0, s = id; n < 12 && s; n++) {
      if (s === top) return true;
      s = s === 'plank' ? owner(plank.sup[0]) : B[s] ? owner(B[s].sup) : null;
    }
    return false;
  }

  /* ---------------- pushing ---------------- */
  /** move `id` and all it carries over by dx, asking nobody */
  function shift(id, dx, not = []) {
    if (!dx) return;
    const ids = carried(id).filter(i => !not.includes(i));
    for (const i of ids) (i === 'plank' ? plank : B[i]).x += dx;
    if (herOn(ids)) her.x += dx;
  }
  const rolls = id => id === 'kar' || (id === 'kist' && under() && Math.abs(B.kar.x - B.kist.x) < 0.06);
  const drag = id => (rolls(id) ? 0.6 : id === 'plank' ? PLANK.wt : B[id].wt);
  /** slide `id` by dx along what it stands on, pushing light things ahead of it: how far it went. `force`: how much weight
   *  can be pushed. alone: the cart comes out from under the chest by itself */
  function slide(id, dx, force = 5.5, alone = false, deep = 0) {
    if (!dx || deep > 5) return 0;
    // (a plank with her on it, or something on it too heavy to lift, is held where it lies)
    if (id === 'plank') return 0;
    const dir = Math.sign(dx);
    let ids = carried(id);
    // the chest on its wheels: the two roll as one
    const pair = !alone && rolls('kist') && (ids.includes('kist') || ids.includes('kar'));
    if (alone && id === 'kar') ids = ids.filter(i => i === 'kar');
    if (pair) ids = [...new Set([...carried('kar'), ...carried('kist')])];
    const need = pair ? 1 : drag(id);
    if (need > force) return 0;
    let go = Math.abs(dx);
    const obs = solids().filter(s => !ids.includes(owner(s.id)));
    const members = ids.filter(i => i !== 'plank').map(i => B[i]);
    const parts = members.map(b => ({ x0: b.x - b.w / 2, x1: b.x + b.w / 2, lo: b.y, hi: b.y + b.h, id: b.id }));
    if (ids.includes('wip')) {
      const [x0, x1] = seeEnds();
      parts.push({ x0, x1, bar: true, y: x => seeAt(x), t: SEE.t, id: 'wipplank' });
    }
    if (herOn(ids))
      parts.push({ x0: her.x - 0.16, x1: her.x + 0.16, lo: her.feet, hi: her.feet + HER.tall, id: 'her' });
    for (const p of parts) {
      const e = dir > 0 ? p.x1 : p.x0;
      go = Math.min(go, Math.max(0, dir > 0 ? ROOM.x1 - 0.03 - e : e - ROOM.x0 - 0.03));
      const lo = p.bar ? p.y(e) - p.t : p.lo,
        hi = p.bar ? p.y(e) : p.hi;
      // (she stands in its way: it waits for her)
      if (her.on && p.id !== 'her' && !herOn(ids) && Math.abs(her.z - ROOM.z0) < 0.42) {
        const gap = dir > 0 ? her.x - 0.14 - e : e - her.x - 0.14;
        if (gap > -0.2 && gap < go && her.feet < hi - 0.05 && her.feet + HER.tall > lo) go = Math.max(0, gap);
      }
      for (const o of obs) {
        if (p.id === 'kar' && o.id === 'kist' && B.kist.y < B.kar.h + 0.02) continue;
        if (p.id === 'kist' && o.id === 'kar') continue;
        if (o.id === 'mand') continue;
        const near = dir > 0 ? o.x0 : o.x1,
          gap = dir > 0 ? near - e : e - near;
        let g = gap;
        if (o.bar) {
          // a leaning board: what counts is how high it is where the piece comes to
          const x = e + dir * go;
          if (x < o.x0 || x > o.x1) continue;
          const foot = o.hi(clamp(dir > 0 ? o.x0 : o.x1, o.x0, o.x1));
          if (foot <= lo + 0.14 && gap > -0.9 * (o.x1 - o.x0)) continue;
          if (o.hi(x) <= lo + 0.14 || o.lo(x) >= hi - 0.01) continue;
          g = Math.max(0, gap);
        } else {
          if (gap < -0.06 || gap >= go) continue;
          if (o.hi(near) <= lo + 0.1 || o.lo(near) >= hi - 0.01) continue;
          g = Math.max(0, gap);
        }
        const left = go - g,
          who = owner(o.id);
        let m = 0;
        if (left > 0 && (B[who] || who === 'plank') && who !== 'balkon' && who !== 'lift') {
          if (who === 'plank') m = need + PLANK.wt <= force ? slidePlank(dir * left) : 0;
          else m = Math.abs(slide(who, dir * left, force - need, false, deep + 1));
        }
        go = Math.min(go, g + m);
      }
    }
    if (go < 1e-5) return 0;
    for (const i of ids) (i === 'plank' ? plank : B[i]).x += dir * go;
    if (herOn(ids)) her.x += dir * go;
    return dir * go;
  }
  function slidePlank(dx) {
    const [x0, x1] = plankEnds(),
      go = dx > 0 ? Math.min(dx, ROOM.x1 - x1) : Math.max(dx, ROOM.x0 - x0);
    if (go * dx <= 0) return 0;
    if (her.on && her.sup === 'plank') return 0;
    plank.x += go;
    for (const b of boxes) if (b.sup === 'plank') b.x += go;
    return Math.abs(go);
  }

  /* ---------------- a finger ---------------- */
  /** may this one be picked up now (else it only slides)? Not while she stands on it */
  const canLift = id => {
    const ids = carried(id);
    return ids.every(i => i === 'plank' || B[i].lifts) && !herOn(ids);
  };
  const piece = id => (id === 'plank' ? plank : B[id]);
  function grab(id) {
    const p = piece(id);
    p.held = false;
    p.load = heldWith(id)
      .slice(1)
      .map(i => ({ id: i, dy: B[i].y - p.y }));
    p.held = canLift(id);
    p.land = null;
    p.grab = true;
    p.vy = 0;
    if (p.held && id !== 'plank') p.tilt = 0;
    return p.held;
  }
  /** the finger is at (x, y), the piece's middle and underside */
  function carry(id, x, y, dt) {
    const p = piece(id);
    if (!p.held) {
      const m = slide(id, clamp(x - p.x, -dt * 2.6, dt * 2.6), 5.5, id === 'kar');
      return Math.abs(m);
    }
    const half = id === 'plank' ? PLANK.L / 2 : id === 'wip' ? 1.15 : p.w / 2,
      more = p.load.map(l => [B[l.id].x - p.x, B[l.id].w / 2]),
      // (nor may what stands on it go through the wall)
      west = Math.max(half, ...more.map(([d, w]) => w - d)),
      east = Math.max(half, ...more.map(([d, w]) => w + d)),
      nx = clamp(x, ROOM.x0 + west + 0.03, ROOM.x1 - east - 0.03),
      k = Math.min(1, dt * 16);
    const dx = (nx - p.x) * k,
      ids = heldWith(id);
    for (const i of ids) piece(i).x += dx;
    p.y += (clamp(y, id === 'plank' ? PLANK.t : 0, 3.6) - p.y) * k;
    if (id === 'plank') {
      // near where it would lie it already leans the way it will
      const r = rest(p.x, Math.max(p.y, PLANK.t) + 0.12, 0, [], 0.2, []);
      const near = clamp(1 - (p.y - r.y) / 0.45, 0, 1);
      p.a += (r.a * near - p.a) * Math.min(1, dt * 9);
    }
    return 0;
  }
  // (what stood on it goes along in her hand)
  const heldWith = id => {
    const out = [id];
    for (let n = 0; n < out.length; n++)
      for (const b of boxes) if (!out.includes(b.id) && !b.held && owner(b.sup) === out[n]) out.push(b.id);
    return out;
  };
  /** let go: it goes to the nearest place where it can lie, under where it is held */
  function drop(id) {
    const p = piece(id);
    p.grab = false;
    if (!p.held) return;
    if (id === 'plank') {
      const spot = plankSpot(p.x, p.y);
      p.held = false;
      p.vy = 0;
      p.land = { x: spot };
      return;
    }
    const to = boxSpot(p, p.x, p.y);
    p.held = false;
    p.vy = 0;
    // (a little under the top it is meant for, it is lifted onto it)
    p.y = Math.max(p.y, to.t);
    p.land = { x: to.x };
  }
  /** the nearest x where box p, let go at height y, comes to lie without being inside anything */
  function boxSpot(p, x, y) {
    const mine = heldWith(p.id),
      S = tops().filter(s => !mine.includes(owner(s.id))),
      O = solids().filter(s => !mine.includes(owner(s.id)) && s.id !== 'mand'),
      half = p.id === 'wip' ? 1.13 : p.w / 2;
    // the cart let go low at the chest goes in under it
    if (p.id === 'kar' && y < 0.6 && Math.abs(x - B.kist.x) < 0.75 && B.kist.sup === 'vloer' && !herOn(['kist']))
      return { x: B.kist.x, t: 0 };
    const fits = q => {
      if (q - half < ROOM.x0 + 0.02 || q + half > ROOM.x1 - 0.02) return null;
      let best = null;
      for (const s of S)
        if (q > s.x0 && q < s.x1) {
          const t = s.at(q);
          if (t <= y + 0.3 && s.slope < 1 && (!best || t > best.t)) best = { t, s };
        }
      if (!best) return null;
      const inBasket = best.s.id === 'mand',
        px = inBasket ? BASK.x : q,
        lo = best.t,
        hi = best.t + p.h;
      if (inBasket && p.w > BASK.inner * 2 + 0.01) return null;
      // (it needs a good part of the thing under it)
      if (!inBasket && best.s.id !== 'vloer' && (q < best.s.x0 + 0.06 || q > best.s.x1 - 0.06)) return null;
      if (
        !inBasket &&
        Math.abs(px - BASK.x) < BASK.hw + p.w / 2 &&
        hi > baskTop() - 0.05 &&
        lo < baskTop() + BASK.wall - 0.04
      )
        return null;
      // (neither it nor what stands on it may come down inside something)
      for (const i of mine) {
        const m = B[i],
          mx = px + m.x - p.x,
          mlo = lo + m.y - p.y,
          mhi = mlo + m.h;
        if (mx - m.w / 2 < ROOM.x0 || mx + m.w / 2 > ROOM.x1) return null;
        for (const o of O) {
          if (o.id === best.s.id) continue;
          const x0 = Math.max(o.x0, mx - m.w / 2 + 0.01),
            x1 = Math.min(o.x1, mx + m.w / 2 - 0.01);
          if (x1 <= x0) continue;
          const top = Math.max(o.hi(x0), o.hi(x1)),
            bot = Math.min(o.lo(x0), o.lo(x1));
          if (top > mlo + 0.05 && bot < mhi - 0.01) return null;
        }
      }
      if (
        her.on &&
        !['vloer', 'balkon'].includes(her.sup) &&
        Math.abs(her.z - ROOM.z0) < 0.45 &&
        Math.abs(her.x - px) < p.w / 2 + 0.17 &&
        her.feet < hi - 0.05 &&
        her.feet + HER.tall > lo
      )
        return null;
      if (p.id === 'wip') {
        const [a, b] = seeRange(px, lo, mine);
        if (a > b) return null;
        const r = (SEE.L / 2) * Math.cos(see.a),
          ang = clamp(see.a, a, b);
        // (its board may not end inside the balcony's edge)
        for (const e of [px - r, px + r]) {
          const yy = lo + SEE.hp + Math.tan(ang) * (e - px);
          if (e > BALC.x0 && e < BALC.x1 && yy > BALC.y - BALC.t - 0.03 && yy < BALC.y + 0.1) return null;
        }
      }
      return { x: px, t: lo };
    };
    for (let d = 0; d < 11; d += 0.03)
      for (const s of d ? [Math.sign(p.x - x) || 1, -(Math.sign(p.x - x) || 1)] : [1]) {
        const r = fits(x + s * d);
        if (r) return r;
      }
    return { x, t: 0 };
  }
  /** the plank let go near two things it can bridge finds them; else it falls where it is */
  function plankSpot(x, y) {
    const lim = q => clamp(q, ROOM.x0 + 0.97, ROOM.x1 - 0.97);
    let best = lim(x);
    const T = tops(true),
      good = q => {
        const r = rest(q, y + 0.12, 0, [], 0.2),
          reach = (PLANK.L / 2) * Math.cos(r.a);
        if (r.sup[0] === r.sup[1] || Math.abs(Math.tan(r.a)) > STEEP || Math.abs(r.y - y) > 0.7 || r.y < 0.3)
          return null;
        // (well over the edge it leans on, or well on what its end lies on: not by a hair)
        for (const k of [0, 1]) {
          const e = q + (k ? reach : -reach),
            top = T.find(t => t.id === r.sup[k]);
          if (Math.abs(e - r.at[k]) > 0.01 ? Math.abs(e - r.at[k]) < 0.07 : e < top.x0 + 0.05 || e > top.x1 - 0.05)
            return null;
        }
        return r;
      };
    for (let d = 0; d <= 0.42; d += 0.03) {
      let hit = false;
      for (const s of d ? [1, -1] : [1]) {
        // (well onto both of them, not by a hair)
        if (good(lim(x + s * d)) && good(lim(x + s * d - 0.03)) && good(lim(x + s * d + 0.03))) {
          best = lim(x + s * d);
          hit = true;
          break;
        }
      }
      if (hit) break;
    }
    return best;
  }

  /* ---------------- her feet ---------------- */
  /** can she stand at (x, z) with her feet at t: nothing at her body or her head */
  function clearAt(x, z, t, own, sol) {
    const dz = Math.abs(z - ROOM.z0);
    for (const s of sol) {
      if (s.id === own || dz > s.half + 0.12 || (own === 'wipplank' && s.id === 'wip')) continue;
      if (x < s.x0 - HER.side || x > s.x1 + HER.side) continue;
      const px = clamp(x, s.x0, s.x1);
      // (nor inside a low thing: on top of it, or beside it)
      if (px === x && dz < s.half && s.hi(px) > t + 0.03 && s.lo(px) < t + 0.3 && !(s.id === 'mand' && t < 0.02))
        return false;
      if (s.hi(px) > t + HER.step + 0.005 && s.lo(px) < t + HER.tall) return false;
    }
    return true;
  }
  /** every height she could stand at, at (x, z): [{ t, id }], the highest first */
  function stands(x, z, S = tops(), sol = solids()) {
    const dz = Math.abs(z - ROOM.z0),
      out = [];
    if (x < ROOM.x0 + 0.2 || x > ROOM.x1 - 0.2) return out;
    for (const s of S) {
      if (dz > s.half + 0.03 || s.slope > STEEP) continue;
      const e = s.id === 'vloer' ? 0 : s.id === 'mand' ? 0 : HER.reach;
      if (x < s.x0 - e || x > s.x1 + e) continue;
      const t = s.at(clamp(x, s.x0, s.x1));
      if (clearAt(x, z, t, s.id, sol)) out.push({ t, id: s.id });
    }
    return out.sort((a, b) => b.t - a.t);
  }
  /** where a step from height `feet` to (x, z) puts her, or null: she cannot go there (or not without hopping down) */
  function stepTo(x, z, feet = her.feet, S, sol) {
    for (const s of stands(x, z, S, sol)) if (Math.abs(s.t - feet) <= HER.step + 0.004) return s;
    return null;
  }
  /** where a hop down from `feet` at (x, z) lands, or null */
  function dropTo(x, z, feet = her.feet, S, sol) {
    for (const s of stands(x, z, S, sol)) if (s.t < feet - HER.step && s.t > feet - HER.drop) return s;
    return null;
  }

  /** the nearest place she can step aside to when something comes down where she is, or has shut her in: { x, z, t, id } */
  function aside() {
    const S = tops(),
      sol = solids();
    let best = null,
      bc = Infinity;
    for (const z of [her.z, ROOM.z0 + 0.49, ROOM.front])
      for (let i = -20; i <= 20; i++) {
        const x = her.x + i * 0.05;
        for (const s of stands(x, z, S, sol)) {
          const dy = her.feet - s.t;
          if (dy > HER.drop || dy < -HER.step) continue;
          const c = Math.abs(i) * 0.05 * 1.4 + Math.abs(z - her.z) + Math.abs(dy) * 1.5,
            mid = [plank, ...boxes].some(
              p =>
                p.waits &&
                Math.abs(z - ROOM.z0) < (p.id === 'plank' ? PLANK.half : p.half) + 0.1 &&
                Math.abs(x - p.land.x) <
                  (p.id === 'plank' ? PLANK.L / 2 : p.id === 'wip' ? SEE.L / 2 : p.w / 2) + HER.side
            );
          if (!mid && c < bc) {
            bc = c;
            best = { x, z, t: s.t, id: s.id };
          }
        }
      }
    return best;
  }
  /** must she step aside now? */
  const squeezed = () => her.on && (plank.waits || boxes.some(b => b.waits) || lift.over || !stepTo(her.x, her.z));

  /* ---------------- her way ---------------- */
  // Three lanes: over the middle of the pieces, along their front (past a block on the seesaw or the balcony), and the open
  // floor before them. A step of 0.1 at a time, over whatever stands there now.
  const LANES = [ROOM.z0, ROOM.z0 + 0.49, ROOM.front],
    G = 0.1;
  /** the way from (x, z, feet) to the place nearest `goal` = { x, y, z (null: any) }: { pts: [{ x, z, t, id, hop }], end, left } */
  function way(from, goal) {
    const S = tops(),
      sol = solids(),
      memo = new Map(),
      at = (i, l) => {
        const k = i * 4 + l;
        if (!memo.has(k)) memo.set(k, stands(i * G, LANES[l], S, sol));
        return memo.get(k);
      };
    const i0 = Math.round(from.x / G),
      l0 = from.z > ROOM.front - 0.12 ? 2 : Math.abs(from.z - LANES[1]) < Math.abs(from.z - LANES[0]) ? 1 : 0;
    let start = null;
    for (const l of [l0, 1, 0, 2])
      for (const i of [i0, i0 + 1, i0 - 1, i0 + 2, i0 - 2])
        for (const s of at(i, l)) if (!start && Math.abs(s.t - from.feet) <= HER.step + 0.02) start = { i, l, s };
    if (!start) return null;
    const key = n => n.i * 4 + n.l + ':' + n.s.id,
      best = new Map(),
      open = [{ ...start, c: 0, from: null, hop: false }];
    best.set(key(start), 0);
    let end = null,
      eb = Infinity;
    const score = n => {
      if (goal.id === n.s.id) return Math.abs(n.i * G - goal.x) * 0.3;
      const dy = n.s.t - goal.y;
      const lane =
        goal.lane != null
          ? n.l === goal.lane
            ? 0
            : 0.6
          : goal.z == null
            ? 0
            : goal.z > ROOM.front - 0.12
              ? n.l === 2
                ? 0
                : 0.6
              : n.l === 2
                ? 0.25
                : 0;
      return Math.abs(n.i * G - goal.x) + 1.6 * Math.abs(dy) + lane;
    };
    // (a heap: the cheapest first)
    const push = q => {
        let k = open.push(q) - 1;
        while (k > 0) {
          const u = (k - 1) >> 1;
          if (open[u].c <= q.c) break;
          open[k] = open[u];
          k = u;
        }
        open[k] = q;
      },
      pop = () => {
        const top = open[0],
          q = open.pop();
        if (open.length) {
          let k = 0;
          for (;;) {
            let c = 2 * k + 1;
            if (c >= open.length) break;
            if (c + 1 < open.length && open[c + 1].c < open[c].c) c++;
            if (open[c].c >= q.c) break;
            open[k] = open[c];
            k = c;
          }
          open[k] = q;
        }
        return top;
      };
    while (open.length) {
      const n = pop();
      if (n.c > best.get(key(n))) continue;
      const sc = score(n) + n.c * 0.004;
      if (sc < eb) {
        eb = sc;
        end = n;
      }
      if (score(n) < 0.08) break;
      const go = (i, l, cost, by = n.s) => {
        const list = at(i, l),
          walk = list.find(s => Math.abs(s.t - by.t) <= HER.step - 0.003),
          down = list.find(s => s.t < n.s.t - HER.step - 0.004 && s.t > n.s.t - HER.drop);
        const put = (s, c, hop) => {
          const q = { i, l, s, c: n.c + c, from: n, hop },
            k = key(q);
          if (best.has(k) && best.get(k) <= q.c + 1e-9) return;
          best.set(k, q.c);
          push(q);
        };
        // (over the lift only when that is where she is going: past it along the front)
        if (walk)
          put(
            walk,
            cost + Math.abs(walk.t - n.s.t) * 0.3 + (walk.id === 'lift' || walk.id === 'mand' ? 1.5 : 0),
            false
          );
        if (down) put(down, cost + 1.5 + (n.s.t - down.t), true);
      };
      go(n.i + 1, n.l, G);
      go(n.i - 1, n.l, G);
      for (const l of [n.l - 1, n.l + 1])
        if (l >= 0 && l <= 2) {
          // (to another lane she has to get past what stands between)
          let f = n.s;
          for (const u of [0.25, 0.5, 0.75])
            f = f && stepTo(n.i * G, LANES[n.l] + (LANES[l] - LANES[n.l]) * u, f.t, S, sol);
          if (f) go(n.i, l, 0.35, f);
          else go(n.i, l, 0.35, { t: -9 });
        }
      // a hop out over an edge clears it by two steps
      for (const d of [-3, 3]) {
        const down = at(n.i + d, n.l).find(s => s.t < n.s.t - HER.step - 0.004 && s.t > n.s.t - HER.drop);
        if (down) {
          const q = { i: n.i + d, l: n.l, s: down, c: n.c + 2 + n.s.t - down.t, from: n, hop: true },
            k = key(q);
          if (!best.has(k) || best.get(k) > q.c) {
            best.set(k, q.c);
            push(q);
          }
        }
      }
    }
    const pts = [];
    for (let n = end; n && n.from; n = n.from)
      pts.push({ x: n.i * G, z: LANES[n.l], t: n.s.t, id: n.s.id, hop: n.hop, l: n.l });
    pts.reverse();
    return { pts, end: { x: end.i * G, z: LANES[end.l], t: end.s.t, id: end.s.id, l: end.l }, left: eb, start };
  }

  /* ---------------- one frame ---------------- */
  /** two pieces that ended up inside each other (one fell from a carried tower onto a full place): the lighter one hops out
   *  to the nearest place it fits */
  function untangle(dt) {
    for (const a of boxes)
      for (const b of boxes) {
        if (a.id >= b.id || a.held || b.held || a.land || b.land || a.grab || b.grab) continue;
        if ([a.id, b.id].sort().join() === 'kar,kist' && under()) continue;
        if ((a.id === 'wip' && b.sup === 'wipplank') || (b.id === 'wip' && a.sup === 'wipplank')) continue;
        const ox = Math.min(a.x + a.w / 2, b.x + b.w / 2) - Math.max(a.x - a.w / 2, b.x - b.w / 2),
          oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y),
          out = a.wt < b.wt ? a : b;
        if (ox < 0.05 || oy < 0.07 || a.vy || b.vy) continue;
        out.tangled = (out.tangled || 0) + dt;
        if (out.tangled < 0.25) continue;
        if (herOn(carried(out.id))) {
          // (with her on it: it draws clear, and she rides along)
          const other = out === a ? b : a;
          slide(out.id, (out.x < other.x ? -1 : 1) * dt * 0.8);
          continue;
        }
        out.tangled = 0;
        out.load = heldWith(out.id)
          .slice(1)
          .map(i => ({ id: i, dy: B[i].y - out.y }));
        const to = boxSpot(out, out.x, out.y + 0.4);
        out.y = Math.max(out.y, to.t);
        out.land = { x: to.x };
      }
  }
  function step(dt) {
    const onLift = her.on && her.sup === 'lift';
    if (onLift && !lift.rider && Math.abs(her.x - LIFT.x) < 0.3 && lift.hook && lift.pull === null) {
      lift.hook = false;
      ev.push({ kind: 'unhook' });
    }
    // (hooked again under her feet, it stays: she steps off it and on again)
    if (!onLift) lift.rider = false;
    else if (!lift.hook || Math.abs(her.x - LIFT.x) < 0.3) lift.rider = true;
    stepLift(dt);
    // from the ground up, so a tower follows its lowest block in the same frame
    // (what stands on a held piece goes along in her hand, as it stood)
    const up = [plank, ...boxes].filter(p => p.held && p.load).flatMap(p => p.load.map(l => ({ ...l, p })));
    for (const l of up) B[l.id].y = l.p.y + l.dy;
    for (const b of [...boxes].sort((p, q) => p.y - q.y)) if (!up.some(l => l.id === b.id)) stepBox(b, dt);
    stepSee(dt);
    stepPlank(dt);
    untangle(dt);
    // (nothing goes through a wall)
    for (const b of boxes) b.x = clamp(b.x, ROOM.x0 + b.w / 2, ROOM.x1 - b.w / 2);
    // the cart, let go nearly in under the chest, rolls on to its middle
    if (under() && !B.kar.grab && !B.kist.grab) {
      const d = B.kist.x - B.kar.x;
      if (Math.abs(d) < 0.5 && Math.abs(d) > 1e-4) {
        const m = clamp(d, -dt * 0.9, dt * 0.9);
        B.kar.x += m;
        if (Math.abs(d) <= dt * 0.9) ev.push({ kind: 'wheels' });
      } else if (Math.abs(d) >= 0.5) {
        // (with only its nose under it, it rolls out again; with no room for that, on in)
        if (!slide('kar', -Math.sign(d) * dt * 0.9, 5.5, true) && !herOn(['kar'])) B.kar.x += Math.sign(d) * dt * 0.9;
      }
    }
    // her feet go with what she stands on
    if (her.on) {
      const S = tops(),
        s = S.find(q => q.id === her.sup);
      if (
        s &&
        s.id !== 'vloer' &&
        Math.abs(her.z - ROOM.z0) <= s.half + 0.1 &&
        her.x >= s.x0 - 0.12 &&
        her.x <= s.x1 + 0.12
      )
        her.feet = s.at(clamp(her.x, s.x0, s.x1));
    }
  }
  /** after she has walked: what she stands on now */
  function feet() {
    const s = stepTo(her.x, her.z);
    if (s) {
      her.feet = s.t;
      her.sup = s.id;
    }
    return her.feet;
  }
  function reset() {
    for (const b of boxes)
      Object.assign(b, { x: b.x0, y: b.y0, vy: 0, sup: null, held: false, land: null, tilt: 0, grab: false });
    Object.assign(plank, { x: 2.0, y: 0.06, a: 0, vy: 0, sup: ['vloer', 'vloer'], held: false, land: null });
    see.a = 0.5;
    Object.assign(lift, { h: 0, v: 0, hook: false, pull: null });
    for (let i = 0; i < 90; i++) step(1 / 30);
    ev.length = 0;
  }
  return {
    B,
    boxes,
    plank,
    see,
    lift,
    her,
    ev,
    tops,
    solids,
    plankAt,
    plankEnds,
    seeAt,
    seeEnds,
    liftTop,
    baskTop,
    stands,
    stepTo,
    dropTo,
    aside,
    squeezed,
    way,
    slide,
    grab,
    carry,
    drop,
    canLift,
    carried,
    herOn,
    rolls,
    rest,
    step,
    feet,
    reset
  };
}
