// The teacups in the middle of the fair's square (docs/islands/regenboog-fair-plan.md). A big round saucer that turns, four cups
// on it that each spin by themselves, and a teapot in the middle that blows bubbles: the harder the cups go, the more.
//   white      a tap: half a turn, three slow notes, and the cup she touched goes round once. Somebody in there giggles
//   a tap      the saucer brings her the cup she tapped, and stops for her. Her sister and her unicorn get into the ones beside it,
//              and one of the guests comes along for the last one, another each time
//   riding     a tap on any cup spins that one harder; a finger drawn over it turns it that way; left and right turn her own.
//              Past the middle they have their arms up. When she is giddy, or for a tap beside the saucer, she gets out at the front,
//              and whoever has gone round too often walks in curls for a moment
//   the pot    a tap rattles its lid. All the cups flat out at once: off goes the lid, on a fountain of bubbles
// Nothing is saved. `teacups(S, fair, guests)`: guests as fair-square.js made them, [{ f, joy }], in the order of GUESTS.
import { THREE, card, slab, circlePts, paper, whiteEdge } from './kit.js';
import { standCard } from './cardfield.js';
import { BITS } from './fair-folk.js';
import { SPOTS } from './fair.js';
import { GUESTS, leap } from './fair-guests.js';
import { run } from './sister.js';

const TAU = Math.PI * 2,
  CREAM = '#fff4e2',
  ROSE = '#e8798f',
  GOLD = '#f0c04e',
  MINT = '#7fcabb',
  SKY = '#86bfe2',
  LILAC = '#b79be3',
  COLS = [ROSE, MINT, GOLD, SKY],
  // the saucer: how far round, how high; the cups: how far from its middle, their rim, and the tea in them
  EDGE = 2.7,
  FLOOR = 0.24,
  R = 1.74,
  RIM = 1.06,
  FRONT = Math.PI / 2,
  WEST = Math.PI,
  EAST = 0,
  // spinning: as fast as it goes; from here on they have their arms up; so much of it and she is giddy
  MAX = 11,
  WILD = 4,
  GIDDY = 36;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  smooth = k => k * k * (3 - 2 * k),
  // an angle, 0 .. TAU
  round = a => ((a % TAU) + TAU) % TAU,
  // (a card turned round, but never quite edge on: a line of paper is nobody)
  flat = a => {
    const n = Math.round(a / Math.PI);
    return n * Math.PI + (a - n * Math.PI) * 0.72;
  };

export function teacups(S, fair, guests) {
  const { girl, sfx, root } = S,
    [cx, cz] = SPOTS.carousel,
    [wx, wz] = S.at([cx, cz]);

  /* ---------------- folded card: a ring of flat sides, from radius r0 at y0 to r1 at y1 ---------------- */
  const band = (g, n, [r0, y0], [r1, y1], col, dot = null, edge = null) => {
    const k = Math.tan(Math.PI / n),
      leg = Math.hypot(r1 - r0, y1 - y0),
      tilt = Math.atan2(r1 - r0, y1 - y0);
    for (let i = 0; i < n; i++) {
      const side = new THREE.Group(),
        a = r0 * k + 0.004,
        b = r1 * k + 0.004,
        mat = paper(col),
        m = card([[-a, 0], [a, 0], [b, leg], [-b, leg]], 0.035, mat, edge || mat);
      m.position.set(0, y0, r0);
      m.rotation.x = tilt;
      side.add(m);
      if (dot && i % 2 === dot[2]) {
        const d = card(circlePts(dot[1], 3 + i, 12), 0.02, paper(dot[0]), whiteEdge);
        d.position.set(0, y0 + (y1 - y0) * 0.5, r0 + (r1 - r0) * 0.5 + 0.035);
        d.rotation.x = tilt;
        side.add(d);
      }
      side.rotation.y = (i / n) * TAU;
      g.add(side);
    }
  };
  /** an ear or a spout: a flat strip along `pts`, `w` wide, standing out from the middle */
  const strip = (g, pts, w, col) => {
    const left = [],
      right = [];
    pts.forEach(([x, y], i) => {
      const [ax, ay] = pts[Math.max(0, i - 1)],
        [bx, by] = pts[Math.min(pts.length - 1, i + 1)],
        d = Math.hypot(bx - ax, by - ay) || 1,
        h = (Array.isArray(w) ? w[0] + ((w[1] - w[0]) * i) / (pts.length - 1) : w) / 2;
      left.push([x - ((by - ay) / d) * h, y + ((bx - ax) / d) * h]);
      right.unshift([x + ((by - ay) / d) * h, y - ((bx - ax) / d) * h]);
    });
    const m = card([...right.reverse(), ...left.reverse()], 0.07, paper(col), whiteEdge);
    m.position.z = -0.035;
    g.add(m);
  };
  const arc = (x, y, rx, ry, from, to, n = 12) => Array.from({ length: n + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / n;
    return [x + Math.cos(a) * rx, y + Math.sin(a) * ry];
  });
  /** the coloured one and its blank one, turned and moved together */
  const both = g => {
    const w = fair.twin(g);
    root.add(g, w);
    S.glue(g);
    S.glue(w);
    return [g, w];
  };

  /* ---------------- the saucer, with a scalloped edge and little lamps ---------------- */
  const dish = new THREE.Group();
  dish.add(slab(circlePts(EDGE, 841, 40), FLOOR, 0.05, paper(CREAM), whiteEdge));
  dish.add(slab(circlePts(2.42, 843, 40), FLOOR + 0.012, 0.012, paper(MINT), whiteEdge));
  dish.add(slab(circlePts(1.12, 844, 32), FLOOR + 0.024, 0.012, paper(CREAM), whiteEdge));
  for (let i = 0, n = 20; i < n; i++) {
    const s = new THREE.Group(),
      h = EDGE * Math.tan(Math.PI / n),
      hem = card([[-h, 0], [-h, -0.09], [-h * 0.6, -0.19], [0, -0.225], [h * 0.6, -0.19], [h, -0.09], [h, 0]], 0.04, paper(i % 2 ? ROSE : CREAM), whiteEdge),
      lamp = card(circlePts(0.075, 5 + i, 10), 0.03, paper('#ffeeb0', { extra: { emissive: '#ffd36a', emissiveIntensity: 0.8 } }), whiteEdge);
    hem.position.set(0, FLOOR, EDGE - 0.02);
    lamp.position.set(h, FLOOR - 0.05, EDGE + 0.03);
    s.add(hem, lamp);
    s.rotation.y = (i / n) * TAU;
    dish.add(s);
  }
  /* ---------------- the pot: it stands on the middle and turns with it, its spout between two cups ---------------- */
  const pot = new THREE.Group();
  {
    const P = [[0.46, 0.02], [0.78, 0.42], [0.84, 0.86], [0.56, 1.3], [0.42, 1.4]].map(([r, y]) => [r, y + FLOOR]);
    band(pot, 10, P[0], P[1], LILAC);
    band(pot, 10, P[1], P[2], LILAC, ['#f6e3a8', 0.13, 0]);
    band(pot, 10, P[2], P[3], LILAC, ['#f6e3a8', 0.1, 1]);
    band(pot, 10, P[3], P[4], CREAM, null, whiteEdge);
    strip(pot, [[0.7, 0.75], [0.98, 0.9], [1.14, 1.2], [1.22, 1.52], [1.36, 1.66]].map(([x, y]) => [x, y + FLOOR]), [0.34, 0.17], LILAC);
    strip(pot, arc(-0.76, 0.84 + FLOOR, 0.44, 0.42, Math.PI * 0.52, Math.PI * 1.48), 0.15, LILAC);
  }
  const SPOUT = [1.4, 1.74 + FLOOR],
    TOP = 1.4 + FLOOR;
  const lid = new THREE.Group();
  band(lid, 10, [0.45, 0], [0.3, 0.14], GOLD);
  band(lid, 10, [0.3, 0.14], [0.03, 0.22], GOLD);
  for (const a of [0, Math.PI / 2]) {
    const k = card(circlePts(0.12, 9, 14), 0.05, paper(ROSE), whiteEdge);
    k.position.y = 0.31;
    k.rotation.y = a;
    lid.add(k);
  }

  /* ---------------- the cups: ten flat sides, a rim, an ear, and tea up to there ---------------- */
  const cups = COLS.map((col, i) => {
    const g = new THREE.Group(),
      B = [[0.36, 0.06], [0.62, 0.34], [0.7, 0.74]].map(([r, y]) => [r, y + FLOOR]);
    g.add(slab(circlePts(0.6, 851 + i, 26), FLOOR + 0.06, 0.035, paper(CREAM), whiteEdge));
    band(g, 10, B[0], B[1], col);
    band(g, 10, B[1], B[2], col, [CREAM, 0.1, 0]);
    band(g, 10, [0.72, RIM - 0.1], [0.74, RIM], CREAM, null, whiteEdge);
    g.add(slab(circlePts(0.64, 861 + i, 24), FLOOR + 0.5, 0.01, paper('#d99a6c'), paper('#d99a6c')));
    strip(g, arc(0.62, 0.42 + FLOOR, 0.36, 0.25, -Math.PI * 0.5, Math.PI * 0.5), 0.12, col);
    // (`th` its place on the saucer, `ang` how far it has gone round by itself, `w` how fast, `who` sits in it)
    return { g, a: (i / 4) * TAU + 0.4, ang: i * 1.3, w: 0, who: null };
  });
  const dishes = both(dish),
    pots = both(pot),
    lids = both(lid);
  for (const c of cups) c.both = both(c.g);
  for (const d of dishes) d.position.set(cx, 0, cz);
  for (const p of pots) p.position.set(cx, 0, cz);
  S.solid({ x: cx, z: cz, r: EDGE - 0.05 });

  /* ---------------- bubbles out of the spout: they drift up; a tap, or time, and one bursts ---------------- */
  const [ox, oz] = S.at([0, 0]);
  const bubbles = Array.from({ length: 14 }, () => {
    const m = standCard(BITS.bel, 1);
    m.visible = false;
    m.userData.walkIn = true;
    root.add(m);
    return { m, on: false };
  });
  const burst = b => {
    if (!b.on) return;
    b.on = b.m.visible = false;
    if (S.audible(b.x, b.z, 9)) sfx.pop();
  };
  const blow = (x, y, z, up = 0.5, out = 0.4) => {
    const b = bubbles.find(q => !q.on);
    if (!b) return;
    const a = Math.random() * TAU;
    Object.assign(b, { on: true, t: 0, x, y, z, up, r: 0.13 + Math.random() * 0.2, dx: Math.cos(a) * out, dz: Math.sin(a) * out * 0.5, life: 2 + Math.random() * 2.4 });
    b.m.visible = true;
  };
  for (const b of bubbles) S.tap(b.m, () => burst(b));

  /* ---------------- how it goes round ---------------- */
  let turn = 0,
    speed = 0,
    push = 0,
    notes = 0,
    rides = 0,
    owed = 0,
    lidY = 0,
    lidV = 0,
    rattle = 0,
    popped = 0,
    // the cup on its way to the front, for her
    want = null,
    on = null;
  const place = c => c.a - turn,
    /** how far cup `c` still has to go to `th` */
    togo = (c, th) => round(place(c) - th),
    /** and whether it is there, give or take `d` */
    there = (c, th, d) => Math.abs(round(place(c) - th + Math.PI) - Math.PI) < d,
    spot = (th, r) => S.at([cx + Math.cos(th) * r, cz + Math.sin(th) * r]);
  const whirl = (c, by) => {
    c.w = clamp(c.w + (c.w < 0 ? -by : by), -MAX, MAX);
  };
  const lidUp = v => {
    if (lidY > 0.02) return;
    lidV = v;
    sfx.boing();
  };
  const tapPot = () => {
    if (fair.white()) return tapWhite(cups[0]);
    rattle = 0.7;
    sfx.knock();
    owed += 4;
    if (Math.random() < 0.4) lidUp(3.2);
  };

  /* ---------------- somebody gets in, sits in it, and gets out. Each of them has a place beside the saucer, `th` ---------------- */
  const sit = (c, q, dt) => {
    const f = q.f,
      [x, z] = spot(place(c), R),
      fast = Math.abs(c.w);
    q.k = Math.min(1, q.k + dt / 0.55);
    const e = smooth(q.k);
    f.x = q.from[0] + (x - q.from[0]) * e;
    f.z = q.from[1] + (z - q.from[1]) * e;
    f.lift = q.deep * e + Math.sin(q.k * Math.PI) * 0.65;
    f.walking = false;
    q.giddy = (q.giddy || 0) + Math.max(0, fast - 3) * dt;
    if (q.k < 0.6) return;
    f.lean = Math.sin(q.t * 9) * Math.min(0.14, fast * 0.014);
    if (q.kind === 'kid') {
      // (four drawings of her, one after the other: that is how somebody of paper goes round)
      const s = Math.sin(c.ang),
        k = Math.cos(c.ang);
      f.view = k > 0.7 ? 'front' : k < -0.7 ? 'back' : 'side';
      if (f.view === 'side') f.face = Math.sign(s) || 1;
      f.poseName = fast > WILD ? 'up' : null;
    } else if (q.kind === 'uni') {
      f.view = 'side';
      f.yaw = flat(c.ang);
    } else {
      f.lean = 0;
      q.guest.spin = flat(c.ang);
      if (fast > WILD) q.guest.joy = Math.max(q.guest.joy, 0.4);
    }
  };
  /** out again to its place beside the saucer; true once there, and steady on its feet */
  const out = (q, dt) => {
    const f = q.f,
      [x, z] = spot(q.th, EDGE + 0.5);
    f.yaw = null;
    f.poseName = null;
    if (q.guest) q.guest.spin = 0;
    if (q.off < 1) {
      if (!q.off) {
        q.from = [f.x, f.z];
        q.high = f.lift;
        sfx.hop();
      }
      q.off = Math.min(1, q.off + dt / 0.5);
      f.x = q.from[0] + (x - q.from[0]) * q.off;
      f.z = q.from[1] + (z - q.from[1]) * q.off;
      f.lift = q.high * (1 - q.off) + Math.sin(q.off * Math.PI) * 0.45;
      if (q.kind !== 'guest') f.view = q.kind === 'kid' ? 'front' : 'side';
      f.lean = 0;
      q.reel = 0;
      return false;
    }
    f.lift = 0;
    // (too often round: in curls, and the head goes on turning for a while)
    const long = q.giddy > GIDDY * 0.5 ? 2.4 : 0;
    q.reel += dt;
    const u = Math.min(1, long ? q.reel / long : 1),
      s = Math.sin(u * Math.PI);
    f.x = x + Math.sin(q.reel * 4.2) * 0.42 * s;
    f.z = z + (1 - Math.cos(q.reel * 4.2)) * 0.16 * s;
    f.lean = Math.sin(q.reel * 5.3) * 0.3 * s;
    if (long && q.kind === 'kid') {
      const v = Math.floor(q.reel / 0.22) % 4;
      f.view = u >= 1 || !(v % 2) ? 'front' : 'side';
      f.face = v === 1 ? 1 : -1;
    }
    f.walking = u < 1 && q.kind !== 'guest';
    if (u < 1) return false;
    f.lean = 0;
    f.walking = false;
    return true;
  };
  const into = (c, q) => {
    c.who = q;
    q.cup = c;
    q.k = 0;
    q.off = 0;
    q.giddy = 0;
    q.from = [q.f.x, q.f.z];
    q.f.yaw = null;
    sfx.hop();
  };

  /* ---------------- one of the guests comes along: it leaves its place by itself, and goes back to it ---------------- */
  const COME = ['kangoeroe', 'zebra'];
  let guest = null;
  const invite = () => {
    if (guest) return;
    const i = GUESTS.findIndex(([n]) => n === COME[(rides - 1) % COME.length]),
      g = guests[i];
    if (!g) return;
    guest = { kind: 'guest', guest: g, f: g.f, home: S.at(GUESTS[i][2]), face: g.f.face, th: WEST + 0.8, deep: 0.5, t: 0, does: 'come' };
  };
  const stepGuest = dt => {
    const q = guest;
    if (!q) return;
    q.t += dt;
    if (q.does === 'come') {
      if (!on) q.does = 'home';
      else if (leap(S, q.guest, ...spot(q.th, EDGE + 0.6), dt)) {
        const c = cups.find(c => !c.who && c !== want && there(c, q.th, 0.2));
        if (c && on.go) {
          into(c, q);
          q.does = 'in';
        }
      }
    } else if (q.does === 'in') {
      sit(q.cup, q, dt);
      if (!on && there(q.cup, q.th, 0.2)) q.does = 'out';
    } else if (q.does === 'out') {
      if (q.off > 0) q.cup.who = null;
      if (out(q, dt)) q.does = 'home';
    } else if (leap(S, q.guest, ...q.home, dt)) {
      q.f.face = q.face;
      q.guest.spin = 0;
      guest = null;
    }
  };

  /* ---------------- she rides ---------------- */
  const ride = c => {
    if (S.playing()) return;
    rides++;
    const z = S.zus(),
      u = S.uni,
      her = { kind: 'kid', f: girl, th: FRONT, deep: 0.42, t: 0 },
      them = [her];
    if (z && z.out && Math.hypot(z.x - girl.x, z.z - girl.z) < 9) them.push({ kind: 'kid', f: z, th: WEST, deep: 0.34, t: 0 });
    if (u && !u.away && u.g.visible && Math.hypot(u.x - girl.x, u.z - girl.z) < 9)
      them.push({ kind: 'uni', f: u, th: EAST, deep: clamp(RIM + 0.62 - (u.H || 1.1), 0.3, 0.75), t: 0 });
    let t = 0;
    want = c && !c.who ? c : cups.filter(c => !c.who).sort((a, b) => togo(a, FRONT) - togo(b, FRONT))[0];
    on = { go: false, leave: false };
    invite();
    /** the cup under a finger; the pot; or null, beside the saucer */
    const under = (px, py) => {
      const near = cups.map(c => {
        const [x, z] = spot(place(c), R),
          [sx, sy] = S.onScreen(x, 0.8, z);
        return [Math.hypot(px - sx, (py - sy) * 1.1), c];
      });
      near.sort((a, b) => a[0] - b[0]);
      const [mx, my] = S.onScreen(wx, FLOOR, wz),
        [ex] = S.onScreen(wx + EDGE, FLOOR, wz),
        [px0, py0] = S.onScreen(wx, 1.5, wz),
        unit = Math.abs(ex - mx);
      if (Math.hypot(px - px0, py - py0) < unit * 0.24 && near[0][0] > unit * 0.2) return 'pot';
      if (near[0][0] < unit * 0.4 || Math.hypot((px - mx) / (unit * 1.02), (py - my) / (unit * 0.62)) < 1) return near[0][1];
      return null;
    };
    S.play({
      name: 'theekopjes',
      rate: 1.6,
      look: S.at([cx, cz + 1.4]),
      shot: { fx: 1, fz: 1, lag: 0.9, min: 5, rise: 0.4, ly: 0.75, span: 9.2 },
      touch(d, px, py) {
        const c = under(px, py);
        if (c === 'pot') tapPot();
        else if (!c) {
          if (t > 1.2) on.leave = true;
        } else {
          // (a push at once, the way it goes; and the finger may take it further, or turn it back)
          let x = px,
            far = 0;
          whirl(c, 2.6);
          sfx.chime();
          if (Math.random() < 0.4) sfx.giggle();
          const [mx] = S.onScreen(wx, 1, wz),
            [ex] = S.onScreen(wx + 1, 1, wz),
            unit = Math.abs(ex - mx) || 60;
          return {
            move(nx) {
              const by = (nx - x) / (unit * 0.7);
              if (far < 0.25 && far + Math.abs(by) >= 0.25 && Math.sign(by) !== Math.sign(c.w)) c.w *= -0.2;
              far += Math.abs(by);
              x = nx;
              c.w = clamp(c.w + by * 2.6, -MAX, MAX);
            },
            end() {}
          };
        }
        return true;
      },
      step(dt, inp) {
        t += dt;
        const mine = her.cup;
        if (inp && mine && her.k >= 1 && !on.leave) {
          if (inp.act) whirl(mine, 2.6);
          if (inp.x) mine.w = clamp(mine.w + inp.x * 7 * dt, -MAX, MAX);
          if (inp.y > 0.5 && t > 1.5) on.leave = true;
        }
        if (t > 40 || her.giddy > GIDDY) on.leave = true;
        for (const q of them) {
          const f = q.f;
          if (q.done) continue;
          q.t += dt;
          if (q.kind === 'uni') f.busy = true;
          if (!q.cup) {
            const [x, z] = spot(q.th, EDGE + 0.5);
            if (on.leave && q !== her) {
              q.done = true;
              f.walking = false;
              continue;
            }
            if (!run(f, x, z, dt, 3.8)) continue;
            if (q.kind === 'kid') f.view = q.th === FRONT ? 'back' : 'side';
            f.face = q.th === WEST ? 1 : -1;
            const c = q === her ? want : cups.find(c => !c.who && c !== want && there(c, q.th, 0.2));
            if (c && !c.who && (q !== her || there(c, q.th, 0.06))) {
              into(c, q);
              if (q === her) {
                want = null;
                her.at = t;
              }
            }
            continue;
          }
          if (q.off || (on.leave && q.k >= 1 && there(q.cup, q.th, 0.1))) {
            q.cup.who = null;
            if (out(q, dt)) {
              q.done = true;
              if (q.kind === 'uni') f.busy = false;
              if (q === her && q.giddy > GIDDY * 0.5) sfx.giggle();
            }
          } else sit(q.cup, q, dt);
        }
        // (the saucer waits till they are in: the others are given a moment to get there)
        if (!on.go && her.cup && her.k >= 1 && (them.every(q => q.k >= 1) || t - her.at > 2.6)) {
          on.go = true;
          sfx.chime();
        }
        if (on.leave && !her.cup) her.done = true;
        if (!them.every(q => q.done)) return;
        on = null;
        want = null;
        S.stopPlay();
        for (const { f } of them) [f.yaw, f.poseName, f.lift, f.lean, f.walking] = [null, null, 0, 0, false];
      }
    });
    on.her = her;
  };
  const tapWhite = c => {
    if (push > 0.05) return;
    push = 1;
    notes = 3;
    c.w = 5;
    sfx.boing();
    setTimeout(() => sfx.giggle(), 1100);
  };
  const tapCup = c => {
    if (fair.white()) return tapWhite(c);
    // (at once under her finger; and it comes to the front while she walks there)
    whirl(c, 3);
    sfx.chime();
    want = c.who ? null : c;
    const [x, z] = spot(FRONT, EDGE + 0.5);
    S.walkThen(x, z, () => ride(c), 0.7);
  };
  for (const c of cups) for (const g of c.both) S.tap(g, () => tapCup(c), g === c.g ? 'theekopje' : undefined);
  for (const g of dishes) S.tap(g, () => tapCup(want || cups.filter(c => !c.who).sort((a, b) => togo(a, FRONT) - togo(b, FRONT))[0] || cups[0]), g === dish ? 'theekopjes' : undefined);
  for (const g of [...pots, ...lids]) S.tap(g, tapPot, g === pot ? 'theepot' : undefined);

  let waited = 0;
  return {
    ride,
    /** a party: all of them go round by themselves, and off goes the lid */
    party() {
      for (const c of cups) whirl(c, 5.5);
    },
    step(dt) {
      const white = fair.white();
      // the saucer: slowly by itself; to the front for her, and still while they get in; and round
      const was = push;
      push = Math.max(0, push - dt * 0.42);
      if (white && notes && Math.floor(was * 3) !== Math.floor(push * 3)) sfx.note([523, 440, 349][3 - notes--]);
      // (she tapped a cup and then went somewhere else)
      waited = want && !on && !girl.walking ? waited + dt : 0;
      if (waited > 1.5) want = null;
      const to = on?.leave && on.her.cup && !on.her.off ? on.her.cup : want,
        far = to ? togo(to, FRONT) : 0;
      // (a guest who is still in it is brought to where it gets out)
      let goal = white ? push * 2.6 : guest?.does === 'in' ? 0.8 : 0.22;
      if (to) goal = far < 0.02 || far > TAU - 0.1 ? 0 : Math.min(2.4, 0.25 + far * 1.5);
      else if (on) goal = on.leave ? 1.1 : on.go ? 0.75 : 0;
      speed += (goal - speed) * Math.min(1, dt * (to ? 9 : 3));
      const by = speed * dt;
      turn += to && far < TAU - 0.1 ? Math.min(by, far) : by;
      for (const g of [...dishes, ...pots]) g.rotation.y = turn;
      let sum = 0;
      for (const c of cups) {
        const th = place(c),
          rest = white ? 0 : on ? 0.9 : 0.35,
          slow = on?.leave ? 1.6 : white ? 1.4 : 0.32;
        c.w += ((c.w < 0 ? -rest : rest) - c.w) * (1 - Math.exp(-dt * slow));
        c.ang += c.w * dt;
        sum += Math.abs(c.w);
        for (const g of c.both) {
          g.position.set(cx + Math.cos(th) * R, 0, cz + Math.sin(th) * R);
          g.rotation.y = c.ang;
        }
      }
      stepGuest(dt);
      // the pot: bubbles as hard as the cups go; and its lid
      const [px, pz] = [Math.cos(-turn), Math.sin(-turn)],
        there = S.where() === 'regenboog';
      if (!white && there) {
        owed += Math.max(0, sum - 5) * 0.09 * dt;
        if (owed >= 1) {
          owed = Math.min(6, owed) - Math.min(1, dt * 8);
          if (Math.random() < dt * 8) blow(wx + px * SPOUT[0], SPOUT[1], wz + pz * SPOUT[0]);
        }
        if (sum > WILD * 5 && !popped) {
          popped = 7;
          lidUp(6.2);
          for (let i = 0; i < 9; i++) blow(wx, TOP + 0.2 + Math.random() * 0.5, wz, 0.9 + Math.random(), 1.3);
          sfx.giggle();
        }
      }
      popped = Math.max(0, popped - dt);
      rattle = Math.max(rattle - dt, !white && sum > 18 ? 0.2 : 0, 0);
      if (lidV || lidY) {
        lidV -= 9 * dt;
        lidY += lidV * dt;
        if (lidY <= 0) {
          lidY = lidV = 0;
          sfx.knock();
        }
      }
      for (const g of lids) {
        g.position.set(cx, TOP + lidY + (rattle ? Math.abs(Math.sin(rattle * 38)) * 0.05 : 0), cz);
        g.rotation.set(rattle ? Math.sin(rattle * 30) * 0.08 : 0, turn, lidY * 0.35);
      }
      for (const b of bubbles) {
        if (!b.on) continue;
        b.t += dt;
        b.x += (b.dx + Math.sin(b.t * 1.7) * 0.2) * dt;
        b.y += b.up * dt;
        b.up += (0.42 - b.up) * dt;
        b.z += b.dz * dt;
        b.m.scale.setScalar(Math.max(0.01, b.r * 2 * Math.min(1, b.t * 4)));
        b.m.position.set(b.x - ox, b.y, b.z - oz);
        if (b.t > b.life) burst(b);
      }
    },
    toy: {
      state: () => ({
        rides,
        going: S.playing()?.name === 'theekopjes',
        leave: !!on?.leave,
        turn: +turn.toFixed(2),
        cups: cups.map(c => ({ w: +c.w.toFixed(1), who: c.who?.kind ?? null, at: S.onScreen(...(([x, z]) => [x, 0.8, z])(spot(place(c), R))).map(Math.round) })),
        giddy: +(on?.her?.giddy ?? 0).toFixed(1),
        guest: guest?.does ?? null,
        lid: +lidY.toFixed(2),
        bubbles: bubbles.filter(b => b.on).length
      }),
      ride: () => ride(null)
    }
  };
}
