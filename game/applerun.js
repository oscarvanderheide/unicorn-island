// The apple run of the village's orchard: from the grass, by hand, over the big water wheel, into the crates. Oscar,
// 2026-12-22: "So the water wheel could be used to fill the crates. Once they're full, ... when you click on it, that by
// accident they open up or something and the apples are all everywhere. And then we should be able to put the apples back
// into the crates, not directly, but by using the water wheel. So it should not fill automatically from the apples in the
// trees, but by us manually putting apples in there".
//   the crates   two, one of apples and one of pears (Oscar, 2026-12-23), on the lawn two steps south of the water ("the
//                crate is also very close to the water"); five fill one. The apples' has four to begin with: the one that
//                lies ready on the trough is its fifth. A tap on one, however much is in it: it creaks, its front drops
//                open and all of it rolls out over the lawn. The front swings shut again by itself
//   the trough   low, by the lane. Fruit goes in from her hands (a tap on it) or from under a finger (loosefruit.js), rolls
//                off from where it was put, and waits in a row at the wheel's side, behind a little peg. Oscar,
//                2026-12-23: "its not clear for my kids they can put the apple on this thing", and of the signs that stood
//                there first: "instead of the signs. put on apple on the right gutter. and when we click it it glides to
//                the wheel". So one lies ready near its top; the next one lies there once nobody is looking. As long as she
//                carries fruit (or a finger does) the trough hops. A tap on the wheel or a crate with fruit in her hands:
//                she takes it to the trough
//   the wheel    the brook turns it. Eight baskets hang level from its rim on two cords, in the same upright plane as the
//                gutters. All gutters are open towards the wheel ("the gutters should have opening on the waterside. then
//                the apples can roll off into basket and also roll out of basket again"). With fruit to take or to give the
//                wheel stands still a moment, as a big wheel at a fair does; a basket is at the trough then and another at
//                the upper gutter: a flap goes down as a little bridge, and the fruit rolls over it. A basket that has gone
//                past is missed: the fruit waits for the next. A tap: it spins fast for a while, throwing water about
//   the gutters  two, one under the other, each on a pin in one post. A finger on one tilts it, and it stays so; a tap tips
//                it the other way: the upper one then lets fruit roll back out over the water, the lower one holds a row
//   the south    one ("maybe we can have another guther that is oriented north-south and then the fruit falls in the crate
//   gutter       which is further south"), from the lower one's end away from the water, on a caster: it swings to the crate
//                of the fruit that is on it. A finger swings it too, a tap sends it to the other crate, and for six seconds
//                it stays hers
// On the trough and the two gutters fruit is a real ball in one upright plane (rolling.js), and in each crate in another:
// it lies on the wood and against the next one, and heaps up by itself. Fruit that falls beside it all rolls away in the
// grass (loosefruit.js).
import { THREE, paper } from './kit.js';
import { rolling, RUN, gutterBoards, crateBoards } from './rolling.js';

const box = (w, h, d, m) => {
  const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  q.castShadow = q.receiveShadow = true;
  return q;
};
const R = RUN.r;

/** o: { y: the ground, z: how far south its plane lies (the set's measure), wheelZ: the wheel's own middle, in the water,
 *  fruit (loosefruit.js) } */
export function appleRun(S, o) {
  const { sfx } = S,
    { y, fruit } = o,
    Z = o.z,
    wood = paper('#b98a5a'),
    wood2 = paper('#8d6a48'),
    pale = paper('#d9a066'),
    [ox, oz] = S.at([0, 0]),
    ZW = Z + oz;
  const add = (m, x, h, z, live) => {
    m.position.set(x, h, z);
    if (live) m.userData.live = true;
    S.root.add(m);
    return m;
  };

  /* ---------------- a channel: a plank with two low sides, along its own x, its middle at the pin ---------------- */
  const channel = (L, deep = 0.3) => {
    const g = new THREE.Group(),
      bed = box(L * 2, RUN.th * 2, deep, pale);
    g.add(bed);
    for (const [pz, h] of [
      [-deep / 2, 0.17],
      [deep / 2, 0.085]
    ]) {
      const s = box(L * 2 + 0.03, h, 0.03, wood);
      s.position.set(0, h / 2 - 0.03, pz);
      g.add(s);
    }
    return g;
  };

  /* ---------------- the trough ---------------- */
  const [T0, T1] = [RUN.trough.top, RUN.trough.end],
    TX = T0[0] - T1[0],
    TH = T0[1] - T1[1],
    TL = Math.hypot(TX, TH),
    TA = Math.atan2(TH, TX),
    STOP = 0.17,
    trough = channel(TL / 2, 0.36);
  trough.position.set((T0[0] + T1[0]) / 2, y + (T0[1] + T1[1]) / 2, Z);
  trough.rotation.z = TA;
  trough.userData.live = true;
  S.root.add(trough);
  for (const s of [1]) {
    // (closed at the lane's end only; drawn lower than the fruit feels it, or it would cut through fruit that hops over it)
    const stop = box(0.044, 0.09, 0.36, wood);
    stop.position.set((s * TL) / 2, 0.045, 0);
    trough.add(stop);
  }
  for (const u of [0.1, 0.5, 0.92]) {
    const h = T1[1] + TH * u - 0.03;
    // (down through the water of the pool)
    add(box(0.07, h + 0.24, 0.2, wood2), T1[0] + TX * u, y + h / 2 - 0.12, Z);
  }
  // (the peg that keeps the one that lies ready)
  const PEG = 0.09,
    READY = T0[0] - 0.5,
    pegU = (READY - R - 0.03 - (T0[0] + T1[0]) / 2) / Math.cos(TA),
    peg = box(0.035, PEG, 0.12, wood2);
  peg.position.set(pegU, PEG / 2, 0);
  trough.add(peg);
  // (and the one at the wheel's side, that keeps the row until a basket is there)
  const endPeg = box(0.035, 0.08, 0.12, wood2);
  endPeg.position.set(-TL / 2 + 0.03, 0.04, 0);
  trough.add(endPeg);
  const pegBoard = (() => {
    const c = Math.cos(TA),
      n = Math.sin(TA),
      ax = (T0[0] + T1[0]) / 2 + pegU * c,
      ah = (T0[1] + T1[1]) / 2 + pegU * n;
    return { ax, ah, bx: ax - n * 0.17, bh: ah + c * 0.17, th: 0.018 };
  })();
  // (a small finger need not hit it exactly)
  const unseen = (w, h, d) =>
    new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })
    );
  const pad = unseen(TL, 0.6, 0.3);
  pad.position.y = 0.05;
  trough.add(pad);
  const troughWood = (() => {
    const n = [-Math.sin(TA) * STOP, Math.cos(TA) * STOP];
    return [
      { ax: T1[0], ah: T1[1], bx: T0[0], bh: T0[1], th: RUN.trough.th, slick: 0.5 },
      { ax: T1[0], ah: T1[1], bx: T1[0] + n[0], bh: T1[1] + n[1], th: RUN.trough.th },
      { ax: T0[0], ah: T0[1], bx: T0[0] + n[0], bh: T0[1] + n[1], th: RUN.trough.th }
    ];
  })();
  S.wall((T0[0] + T1[0]) / 2, Z, TX / 2 + 0.05, 0.22);

  /* ---------------- the wheel and its buckets ---------------- */
  const W = RUN.wheel,
    RR = W.rim,
    N = W.n,
    BACK = Z - o.wheelZ, // (the baskets hang on long pins, in the plane of the gutters)
    wheelG = new THREE.Group(),
    wheel = new THREE.Group();
  wheelG.position.set(W.x, y + W.h, o.wheelZ);
  wheel.userData.live = true;
  wheelG.add(wheel);
  S.root.add(wheelG);
  for (const s of [-0.13, 0.05]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(RR - 0.05, 0.035, 6, 36), wood2);
    ring.position.z = s;
    ring.castShadow = true;
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(RR * 0.42, 0.022, 6, 24), wood2);
    ring2.position.z = s;
    wheel.add(ring, ring2);
    for (let i = 0; i < 4; i++) {
      const sp = box(RR * 2 - 0.1, 0.05, 0.025, wood);
      sp.position.z = s;
      sp.rotation.z = (i / 4) * Math.PI + Math.PI / 8;
      wheel.add(sp);
    }
  }
  for (let i = 0; i < N; i++) {
    const a = ((i + 0.5) / N) * Math.PI * 2,
      p = box(0.2, 0.04, 0.24, pale);
    p.position.set(Math.cos(a) * (RR - 0.05), Math.sin(a) * (RR - 0.05), -0.04);
    p.rotation.z = a;
    wheel.add(p);
  }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.34, 12), wood);
  hub.rotation.x = Math.PI / 2;
  hub.castShadow = true;
  wheel.add(hub);
  // (the axle rests on a trestle on the near bank)
  const reach = Z + 0.34 - o.wheelZ,
    axle = box(0.07, 0.07, reach + 0.1, wood2);
  axle.position.set(0, 0, reach / 2);
  wheelG.add(axle);
  for (const s of [-1, 1]) {
    const leg = box(0.09, W.h + 0.1, 0.08, wood);
    leg.position.set(s * 0.16, -W.h / 2 + 0.03, reach);
    leg.rotation.z = s * 0.24;
    wheelG.add(leg);
  }
  S.wall(W.x, Z + 0.28, 0.4, 0.14);
  const COL = ['#f4a6c4', '#f2c65c', '#9ed9cf', '#e98f8f'];
  const DROP = W.drop, // (from the pin down to the basket's floor)
    HALF = W.half,
    FLAP = 0.1,
    buckets = Array.from({ length: N }, (_, i) => {
      const g = new THREE.Group(),
        m = paper(COL[i % 4]),
        part = (w, h, d, x, q, z, mat = m) => {
          const b = box(w, h, d, mat);
          b.position.set(x, q, z);
          g.add(b);
          return b;
        };
      part(HALF * 2, 0.03, 0.24, 0, -DROP - 0.015, 0);
      part(HALF * 2, FLAP, 0.02, 0, -DROP + FLAP / 2, -0.11);
      // (a low lip: the fruit in it is to be seen whole)
      part(HALF * 2, 0.03, 0.02, 0, -DROP + 0.01, 0.11);
      // (two cords, from the pin to the basket's two rims, behind the fruit)
      const down = DROP - FLAP + 0.02,
        lean = Math.atan2(HALF - 0.01, down);
      for (const s of [-1, 1]) {
        const cord = part(
          0.018,
          Math.hypot(HALF - 0.01, down),
          0.018,
          (s * (HALF - 0.01)) / 2,
          -down / 2,
          -0.09,
          wood2
        );
        cord.rotation.z = s * lean;
        // (a post at each back corner, for the cord to be tied to)
        part(0.024, FLAP + 0.03, 0.024, s * (HALF - 0.012), -DROP + FLAP / 2 + 0.01, -0.1);
      }
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, BACK + 0.02, 8), wood2);
      pin.rotation.x = Math.PI / 2;
      pin.position.z = -BACK / 2 - 0.05;
      g.add(pin);
      // (its two sides are flaps, hinged on the floor)
      const flaps = [-1, 1].map(s => {
        const f = new THREE.Group(),
          b = box(0.018, FLAP, 0.22, m);
        b.position.y = FLAP / 2;
        f.add(b);
        f.position.set(s * HALF, -DROP, 0);
        g.add(f);
        return { f, s, open: 0, to: 0 };
      });
      g.userData.live = true;
      wheelG.add(g);
      return { g, i, b: null, flaps, x: 0, h: 0 };
    });
  const [wx, wz] = S.at([W.x, o.wheelZ]),
    TAU = Math.PI * 2,
    wrap = a => ((a % TAU) + TAU) % TAU,
    LOAD = wrap(W.load);
  let v = 1,
    speed = 0.6, // (how fast it really goes: it brakes for fruit)
    dock = null,
    turn = 0,
    drip = 0;
  const spinUp = () => {
    v = Math.min(7, v + 4);
    sfx.splash(0.8);
    S.confetti(wx, y + 0.3, wz, ['#bfe3ec', '#e6f6f9', '#9fd0dc'], 14, S.circleGeo, 2.4);
  };
  const tapWheel = () => (fruit.holding() ? !S.playing() && feed() : spinUp());
  S.tap(wheelG, tapWheel);

  /* ---------------- the two gutters on their post ---------------- */
  const MAX = RUN.max,
    PX = RUN.post,
    PZ = Z - 0.24,
    POST = 1.95,
    NOTE = [783.99, 587.33];
  add(box(0.13, POST, 0.1, wood2), PX, y + POST / 2, PZ);
  const foot = box(0.62, 0.08, 0.12, wood2);
  add(foot, PX, y + 0.04, PZ);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), paper('#e98f8f'));
  cap.castShadow = true;
  add(cap, PX, y + POST + 0.06, PZ);
  const gutters = RUN.gutters.map((q, i) => {
    const g = channel(q.L),
      h = y + q.h;
    g.userData.live = true;
    g.position.set(q.x, h, Z);
    S.root.add(g);
    if (q.stop) {
      const s = box(RUN.th * 2, q.stop - 0.04, 0.3, wood);
      s.position.set(-q.L, q.stop / 2 - 0.02, 0);
      g.add(s);
    }
    // (an unseen board round it takes the touch of a small finger)
    const grip = unseen(q.L * 2 + 0.2, 0.46, 0.1);
    grip.position.set(0, 0.06, 0.1);
    g.add(grip);
    // (an arm from the post to its pin, and the round head of the pin under the plank, to take it by)
    add(box(Math.abs(q.x - PX) + 0.12, 0.07, 0.06, wood2), (PX + q.x) / 2, h - 0.07, Z - 0.17);
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.05, 16), paper(COL[i]));
    pin.rotation.x = Math.PI / 2;
    pin.position.set(0, -0.06, 0.18);
    pin.castShadow = true;
    g.add(pin);
    const G = { q, i, g, a: q.to, was: q.to, to: q.to, turns: 0, hers: 0 };
    let from = null;
    const mid = new THREE.Vector3(q.x + ox, h, ZW);
    S.drag(g, {
      start(cx, cy) {
        if (S.playing()) return false;
        const p = S.fingerAt(cx, cy, mid);
        if (!p) return false;
        from = { at: p.x - mid.x, y: p.y, a: G.to, cx, cy, moved: false };
        return true;
      },
      move(cx, cy) {
        if (!from || (!from.moved && Math.hypot(cx - from.cx, cy - from.cy) < 7)) return;
        from.moved = true;
        G.hers = 6;
        const p = S.fingerAt(cx, cy, mid);
        if (!p) return;
        // (near the pin a small move would turn it far: never nearer than a hand)
        const out = Math.max(0.4, Math.abs(from.at));
        G.to = Math.max(-MAX, Math.min(MAX, from.a + ((p.y - from.y) / out) * Math.sign(from.at || 1)));
        if (Math.abs(G.to) < 0.03) G.to = 0;
      },
      end() {
        if (from && !from.moved) flip(G);
        else if (from) G.turns++;
        G.hers = 6;
        from = null;
      },
      cancel() {
        from = null;
      }
    });
    return G;
  });
  function flip(G) {
    G.to = G.to > 0.02 ? -MAX : MAX;
    G.turns++;
    sfx.creak ? sfx.creak() : sfx.click();
  }

  /* ---------------- the gutter going south ----------------
     fruit on it: { b, s: how far along, v, l: beside its middle, vl, h, vh }, the first one first */
  const SO = RUN.south,
    CZ = SO.crateZ,
    SX = SO.x,
    SLOPE = (SO.top - SO.end) / SO.L,
    HEAD = 0.17,
    south = new THREE.Group(),
    onIt = [],
    aimAt = q => Math.atan2(q.x - SX, CZ - Z),
    So = { a: aimAt(RUN.crates[0]), to: aimAt(RUN.crates[0]), hers: 0, turns: 0, peg: 0 };
  south.userData.live = true;
  add(south, SX, y, Z, true);
  add(box(0.1, SO.top + 0.2, 0.1, wood2), SX, y + SO.top / 2 - 0.13, Z);
  const lie = channel((SO.L + HEAD) / 2, 0.32),
    tilted = new THREE.Group();
  // (its own x goes south)
  tilted.rotation.y = -Math.PI / 2;
  lie.position.set((SO.L - HEAD) / 2, (SO.top + SO.end + SLOPE * HEAD) / 2 - RUN.th, 0);
  lie.rotation.z = -Math.atan(SLOPE);
  tilted.add(lie);
  south.add(tilted);
  const back = box(0.044, 0.09, 0.32, wood),
    lastPeg = box(0.035, 0.08, 0.12, wood2),
    southGrip = unseen(SO.L + 0.2, 0.36, 0.44);
  back.position.set(-(SO.L + HEAD) / 2, 0.045, 0);
  lastPeg.position.set((SO.L + HEAD) / 2 - 0.03, -0.05, 0);
  lie.add(back, lastPeg, southGrip);
  // (it goes round on two casters)
  const legS = SO.L * 0.74,
    legH = SO.top - SLOPE * legS - 0.05;
  for (const s of [-1, 1]) {
    const leg = box(0.05, legH - 0.06, 0.05, wood2),
      wheelie = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 14), paper(COL[1]));
    leg.position.set(s * 0.11, legH / 2 + 0.03, legS);
    wheelie.position.set(s * 0.11, 0.06, legS);
    // (it rolls sideways)
    wheelie.rotation.x = Math.PI / 2;
    leg.castShadow = wheelie.castShadow = true;
    south.add(leg, wheelie);
  }
  S.wall(SX, Z + 1.05, 0.28, 0.85);
  const swing = () => {
    const [a, b] = RUN.crates.map(aimAt);
    So.to = Math.abs(So.to - a) < Math.abs(So.to - b) ? b : a;
    So.hers = 6;
    So.turns++;
    sfx.creak ? sfx.creak() : sfx.click();
  };
  {
    let from = null;
    const mid = new THREE.Vector3(SX + ox, y + SO.end, ZW + SO.L * 0.8),
      most = Math.max(...RUN.crates.map(q => Math.abs(aimAt(q)))) + 0.12;
    S.drag(south, {
      start(cx, cy) {
        if (S.playing()) return false;
        const p = S.fingerAt(cx, cy, mid);
        if (!p) return false;
        from = { x: p.x, a: So.to, cx, cy, moved: false };
        return true;
      },
      move(cx, cy) {
        if (!from || (!from.moved && Math.hypot(cx - from.cx, cy - from.cy) < 7)) return;
        from.moved = true;
        So.hers = 6;
        const p = S.fingerAt(cx, cy, mid);
        if (p) So.to = Math.max(-most, Math.min(most, from.a + (p.x - from.x) / (SO.L * 0.8)));
      },
      end() {
        if (from && !from.moved) swing();
        else if (from) So.turns++;
        from = null;
      },
      cancel() {
        from = null;
      }
    });
  }

  /* ---------------- the crates ---------------- */
  const CD = 0.36, // (how deep)
    slat = paper('#e2c98a'),
    slat2 = paper('#c9a960');
  const KINDS = ['appel', 'peer'];
  let bursts = 0,
    filled = 0;
  const crates = RUN.crates.map((q, i) => {
    const g = new THREE.Group();
    g.position.set(q.x, y, CZ);
    g.userData.live = true;
    S.root.add(g);
    const put = (m, x, h, z, to = g) => {
      m.position.set(x, h, z);
      to.add(m);
      return m;
    };
    put(box(q.w, 0.04, CD, slat2), 0, 0.03, 0);
    for (const s of [-1, 1]) put(box(0.04, q.h, CD, slat2), (s * q.w) / 2, q.h / 2, 0);
    put(box(q.w, q.h, 0.03, slat2), 0, q.h / 2, -CD / 2);
    // (its front hangs on a hinge along the ground: two slats with a gap between, low enough to see whose crate it is, and a post at each end)
    const front = new THREE.Group();
    front.position.set(0, 0.03, CD / 2);
    g.add(front);
    for (let k = 0; k < 2; k++) put(box(q.w + 0.04, 0.11, 0.03, slat), 0, 0.07 + k * 0.135, 0, front);
    for (const s of [-1, 1]) put(box(0.07, 0.28, 0.02, slat2), s * (q.w / 2 - 0.05), 0.14, 0.022, front);
    const kind = KINDS[i];
    const pad = unseen(q.w + 0.2, 0.9, 0.1);
    put(pad, 0, 0.42, CD / 2 + 0.03);
    const C = {
      q,
      i,
      kind,
      g,
      front,
      // (what is in it: balls in an upright plane of its own)
      sim: rolling(R),
      boards: crateBoards(q),
      has: [],
      full: kind !== 'appel',
      shake: 0,
      open: 0,
      t: -1,
      out: []
    };
    S.tap(g, () => tapCrate(C));
    return C;
  });
  for (const q of RUN.crates) S.wall(q.x, CZ, q.w / 2 + 0.05, CD / 2 + 0.03);
  function tapCrate(C) {
    if (S.playing() || C.t >= 0) return;
    if (fruit.holding()) {
      // (not in by hand: she takes it to the trough)
      return void feed();
    }
    C.shake = Math.max(C.shake, 0.5);
    // (however much is in it. Oscar, 2026-12-23: "we should be able to open the apple crate always")
    C.t = 0;
    sfx.creak ? sfx.creak() : sfx.click();
  }

  /* ---------------- the fruit on its way ----------------
     a ball p of rolling.js has p.b, the fruit it is; b.where: 'balls' or the bucket it lies in */
  const sim = rolling(R),
    COUNT = { lifted: 0, spilt: 0, entered: 0 };
  let wave = 0,
    ask = 0,
    went = null, // (the name of the last one that lay ready)
    ready = null;
  const near = d => Math.hypot(S.girl.x - wx + 1, S.girl.z - wz - 2) < d;
  const ballOf = (b, x, h, vx = 0, vh = 0, to = sim) => {
    b.state = 'run';
    b.where = 'balls';
    return to.add({ b, x, h, vx, vh, turn: b.roll || 0 });
  };
  /** the trough's bed under x */
  const bedAt = x => T1[1] + (TH * (x - T1[0])) / TX;
  /** fruit into the trough at x (the set's measure): there it starts to roll. from: [x, h] where it was seen last, in her
   *  hands. false: no room */
  const enter = (b, x, from) => {
    const on = sim.balls.filter(p => p.x > T1[0] - 0.1 && p.x < T0[0] + 0.1);
    if (on.length >= 9) return false;
    x = Math.max(T1[0] + 0.3, Math.min(T0[0] - 0.2, x));
    // (put down beside or above the one that lies ready: that one goes along)
    if (ready && x > READY - R * 2.6) letGo();
    // (never into one that lies there: over it)
    let h = Math.max(bedAt(x) + R + 0.03, from ? 0 : (b.lift || 0) + R);
    for (const p of on) if (Math.abs(p.x - x) < R * 2) h = Math.max(h, p.h + R * 2.05);
    const p = ballOf(b, x, h);
    if (from) p.off = [from[0] - x, from[1] - h];
    COUNT.entered++;
    COUNT.put = [+x.toFixed(2), +(from ? from[0] : x).toFixed(2)];
    sfx.hop();
    return true;
  };
  const leave = p => {
    sim.remove(p);
    p.b.where = null;
    COUNT.spilt++;
    fruit.fly(p.b, p.vx * 0.8, 1.8, 1.5 + Math.random() * 0.6, ZW + 0.75);
    if (Math.abs(p.x - W.x) < 1.8) sfx.splash(0.5);
  };
  /** one lies ready on the trough, behind its peg */
  const lay = () => {
    const h = bedAt(READY) + R + 0.03;
    ready = ballOf(fruit.spare('appel', READY + ox, ZW, h - R), READY, h);
    peg.position.y = PEG / 2;
  };
  /** the peg goes down, and off it rolls */
  const letGo = () => {
    if (!ready) return false;
    ready.vx = -0.5;
    went = ready.b.f.name;
    ready = null;
    sfx.pop();
    return true;
  };
  const feed = () => {
    if (!fruit.holding()) {
      if (letGo()) return true;
      wave = Math.max(wave, 0.6);
      sfx.click();
      return false;
    }
    // (clear of the one that lies ready: hers goes in where she stands)
    const x = Math.max(T1[0] + 0.7, Math.min(READY - 0.8, S.girl.x - ox));
    S.walkThen(
      x + ox,
      ZW + 0.55,
      () => {
        const at = S.hand(),
          b = fruit.takeHeld(),
          hx = at.x + S.girl.face * 0.05 - ox;
        if (b && !enter(b, hx, [hx, at.y - y + R * 0.4])) fruit.fly(b, 0.3, 1.5, 1.2, ZW + 0.75);
      },
      0.25
    );
    return true;
  };
  S.tap(trough, () => !S.playing() && feed());
  // what a finger carries: is it over the trough? (on the screen, a good finger's width round it)
  Object.assign(fruit.run, {
    at: [(T0[0] + T1[0]) / 2 + ox, y + 0.6, ZW],
    over(cx, cy) {
      const a = S.onScreen(T1[0] + ox, y + T1[1] + 0.15, ZW),
        b = S.onScreen(T0[0] + ox, y + T0[1] + 0.15, ZW),
        dx = b[0] - a[0],
        dy = b[1] - a[1],
        l2 = dx * dx + dy * dy || 1,
        u = Math.max(0, Math.min(1, ((cx - a[0]) * dx + (cy - a[1]) * dy) / l2)),
        wide = (Math.sqrt(l2) / TL) * 0.55;
      return Math.hypot(cx - a[0] - dx * u, cy - a[1] - dy * u) < Math.max(26, wide);
    },
    bed: x => bedAt(Math.max(T1[0], Math.min(T0[0], x - ox))) + 0.05,
    enter: b => enter(b, b.x - ox),
    tap(b) {
      const C = crates.find(q => q.has.some(p => p.b === b));
      if (C) return tapCrate(C);
      const p = sim.balls.find(q => q.b === b);
      if (!p) return tapWheel();
      if (p === ready) return void letGo();
      if (p.x > T1[0]) return void feed();
      p.vh = 1.4;
      sfx.pop();
    }
  });
  /* ---------------- the wheel and what it takes along ---------------- */
  /** along a line of points, u of its whole length */
  const along = (pts, u) => {
    const l = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
    let d = u * l.reduce((a, b) => a + b, 0),
      i = 0;
    while (i < l.length - 1 && d > l[i]) d -= l[i++];
    const k = l[i] ? Math.min(1, d / l[i]) : 1;
    return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k];
  };
  const lengthOf = pts => pts.slice(1).reduce((n, q, i) => n + Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]), 0);
  /** where fruit from a basket comes onto the upper gutter: its open end and a bit further down it; null: it slopes the
   *  other way, or there is no room */
  const landing = () => {
    const { q, a } = gutters[0];
    if (a < 0.05) return null;
    const at = u => [
        q.x + Math.cos(a) * u - Math.sin(a) * (R + RUN.th),
        q.h + Math.sin(a) * u + Math.cos(a) * (R + RUN.th)
      ],
      to = at(q.L - 0.16);
    return sim.balls.some(p => Math.hypot(p.x - to[0], p.h - to[1]) < R * 3) ? null : [at(q.L), to];
  };
  const LT = 0.65,
    OPEN = 0.14;
  const turnWheel = (dt, first) => {
    if (!dock) {
      speed += (v * 0.6 - speed) * Math.min(1, dt * 5);
      // the next basket to come to the trough, and the one that is at the upper gutter then
      let d = 9,
        at = null;
      for (const q of buckets) {
        const e = wrap(LOAD - turn - (q.i / N) * TAU);
        if (e > 0.0005 && e < d) [d, at] = [e, q];
      }
      const over = buckets[(at.i + N / 2) % N],
        coming = first || sim.balls.some(p => p !== ready && p.x < T1[0] + 0.7 && p.x > T1[0] && p.vx < -0.4);
      if ((!at.b && coming) || (over.b && landing())) {
        speed = Math.min(speed, Math.max(0.15, d * 5));
        if (speed * dt >= d - 0.012) {
          turn += d;
          speed = 0;
          dock = { at, over, t: 0 };
          return;
        }
      }
      turn += speed * dt;
      return;
    }
    const { at, over } = dock;
    dock.t += dt;
    if (!at.b && first) {
      // off the trough's open end, over the flap, into the basket
      sim.remove(first);
      at.b = first.b;
      at.b.where = at;
      const f = at.h - DROP + R;
      at.job = {
        t: 0,
        pts: [
          [first.x, first.h],
          [T1[0], T1[1] + RUN.trough.th + R],
          [at.x + HALF, f],
          [at.x, f]
        ]
      };
      at.b.roll = first.turn;
      at.flaps[1].to = 1;
    }
    const land = over.b && !over.job && landing();
    if (land) {
      const f = over.h - DROP + R;
      over.job = { t: 0, out: true, pts: [[over.x, f], [over.x - HALF, f], ...land] };
      over.flaps[0].to = 1;
    }
    for (const q of [at, over]) {
      const J = q.job;
      if (!J) continue;
      J.t += dt;
      const k = Math.max(0, Math.min(1, (J.t - OPEN) / LT)),
        // (out of it slowly at first and on at the speed it has then; into it, rolling to a stop)
        u = J.out ? k * k : k * k * (3 - 2 * k),
        [x, h] = along(J.pts, u),
        L = lengthOf(J.pts),
        b = q.b;
      b.roll += ((u - (J.u || 0)) * L) / R;
      J.u = u;
      b.x = x + ox;
      b.lift = h - R;
      b.z = ZW + 0.01;
      if (k < 1) continue;
      q.job = null;
      for (const f of q.flaps) f.to = 0;
      dock.t = 0;
      if (J.out) {
        q.b = null;
        const a = gutters[0].a,
          w = (2 * L) / LT;
        ballOf(b, x, h, -w * Math.cos(a), -w * Math.sin(a));
      } else {
        COUNT.lifted++;
        sfx.pop();
      }
    }
    // (on again once the flaps are up; for fruit that was only just coming it waits a little)
    if (!at.job && !over.job && dock.t > (at.b || dock.t > 1.2 ? 0.22 : 0.9)) dock = null;
  };

  /* ---------------- down the gutter going south ---------------- */
  const bedS = s => SO.top - SLOPE * s,
    rollSouth = dt => {
      So.hers = Math.max(0, So.hers - dt);
      // (what is nearest its end says where to; with nothing on it, what comes down next)
      const low = gutters[1].q,
        next = onIt[0] || sim.balls.filter(p => p.h < low.h + 0.4 && p.x < low.x + low.L).sort((a, b) => b.x - a.x)[0];
      if (next && !So.hers) {
        const to = aimAt(crates.find(C => C.kind === next.b.kind).q);
        if (to !== So.to) sfx.click();
        So.to = to;
      }
      So.a += (So.to - So.a) * Math.min(1, dt * 7);
      south.rotation.y = So.a;
      const there = Math.abs(So.a - So.to) < 0.04,
        sn = Math.sin(So.a),
        cs = Math.cos(So.a);
      So.peg += ((onIt.length && !there ? 1 : 0) - So.peg) * Math.min(1, dt * 14);
      lastPeg.position.y = -0.05 + 0.09 * So.peg;
      onIt.forEach((p, i) => {
        const lies = bedS(p.s) + R;
        p.vh -= 9.8 * dt;
        p.h += p.vh * dt;
        if (p.h <= lies) {
          if (p.vh < -1.2) sfx.thud();
          p.h = lies;
          p.vh = 0;
          p.v += (9.8 * SLOPE * 0.85 - p.v * 0.35) * dt;
        }
        // (against the far side and back to the middle)
        p.l += p.vl * dt;
        if (p.l > 0.035) {
          p.l = 0.035;
          p.vl *= -0.25;
        }
        p.vl *= Math.exp(-dt * 3);
        if (p.h === lies) p.l += (0 - p.l) * Math.min(1, dt * 8);
        p.s += p.v * dt;
        const most = i ? onIt[i - 1].s - R * 2 : there ? 99 : SO.L - R - 0.04;
        if (p.s > most) {
          p.s = Math.max(0, most);
          p.v = i ? Math.min(p.v, onIt[i - 1].v) : 0;
        }
        p.turn -= (p.v * dt) / R / 2;
        const b = p.b;
        b.x = SX + sn * p.s + cs * p.l + ox;
        b.z = ZW + cs * p.s - sn * p.l + 0.01;
        b.lift = p.h - R;
        b.roll = p.turn;
      });
      while (onIt.length && onIt[0].s > SO.L) {
        const p = onIt.shift(),
          b = p.b,
          x = b.x - ox,
          C = crates.find(q => q.t < 0 && Math.abs(q.q.x - x) < q.q.w / 2 - 0.06);
        if (C) {
          const q = ballOf(b, x, p.h, p.v * sn * 0.6 + (Math.random() - 0.5) * 0.3, -p.v * SLOPE, C.sim);
          q.z = b.z - oz;
          q.vz = p.v * cs;
        } else {
          b.where = null;
          COUNT.spilt++;
          fruit.fly(b, p.v * sn, 0.4, p.v * cs, CZ + oz + 0.5);
        }
      }
    };
  // for the dog: how long since anything rolled here or she had fruit in her hands
  let quiet = 9;
  S.calm = {
    busy: () => quiet < 3,
    keep: [-12.4 + ox, 7.5 + oz, -3.1 + ox, CZ + 0.75 + oz],
    seats: [-6.6, -8.4, -4.8].map(x => [x + ox, CZ + 1.1 + oz]),
    look: W.x + ox
  };
  lay();
  // full to begin with (the apples but for the one that lies ready)
  for (const C of crates)
    for (let k = 0; k < RUN.full - (C.kind === 'appel' ? 1 : 0); k++) {
      const x = C.q.x + (k < 3 ? (k - 1) * R * 2.1 : (k - 3.5) * R * 2.1),
        h = 0.05 + R + (k < 3 ? 0 : R * 1.8);
      ballOf(fruit.spare(C.kind, x + ox, CZ + oz, h - R), x, h, 0, 0, C.sim).turn = [0.2, -0.3, 0.1, -0.15, 0.35][k];
    }

  return {
    trough,
    feed,
    letGo,
    spin: spinUp,
    flip: i => flip(gutters[i]),
    swing,
    tilt: (i, a) => (gutters[i].to = a),
    tapCrate: i => tapCrate(crates[i]),
    /** (for tests) a loose piece of fruit into the trough, as a finger would */
    drop(i, u = 0.5) {
      const b = fruit.all.filter(q => q.state === 'loose')[i || 0];
      return b ? enter(b, T1[0] + TX * u) : false;
    },
    state: () => ({
      ...COUNT,
      bursts,
      filled,
      crates: crates.map(C => C.has.length),
      kinds: crates.map(C => C.has.map(p => p.b.kind)),
      asks: +ask.toFixed(2),
      ready: ready ? ready.b.f.name : null,
      went,
      open: crates.map(C => +C.open.toFixed(2)),
      balls: sim.balls.map(p => [+p.x.toFixed(2), +p.h.toFixed(2)]),
      south: onIt.map(p => +p.s.toFixed(2)),
      swung: +So.a.toFixed(2),
      docked: !!dock,
      wheel: buckets.filter(q => q.b).length,
      tilt: gutters.map(G => +G.a.toFixed(2)),
      speed: +v.toFixed(2)
    }),
    step({ dt }) {
      dt = Math.min(dt, 0.05);
      const seen = S.root.visible && near(19);
      endPeg.position.y +=
        ((buckets.some(q => q.job && !q.job.out) ? -0.05 : 0.04) - endPeg.position.y) * Math.min(1, dt * 18);
      peg.position.y += ((ready ? PEG / 2 : -PEG / 2) - peg.position.y) * Math.min(1, dt * 14);
      // (the next one lies there once nobody sees it come)
      if (!ready && fruit.all.filter(b => b.state !== 'gone').length < 22) {
        const [sx, sy] = S.onScreen(READY + ox, y + T0[1], ZW),
          far = Math.hypot(S.girl.x - READY - ox, S.girl.z - ZW) > 11,
          out = far || sx < -60 || sy < -60 || sx > innerWidth + 60 || sy > innerHeight + 60;
        if ((!seen || out) && !sim.balls.some(p => p.x > T1[0] - 0.1)) lay();
      }
      v += (1 - v) * Math.min(1, dt * 0.45);
      const first = sim.balls.find(
        p => p !== ready && !p.off && p.x > T1[0] - 0.05 && p.x < T1[0] + 0.3 && Math.abs(p.vx) < 0.25
      );
      turnWheel(dt, first);
      wheel.rotation.z = turn;
      drip -= dt * v;
      if (drip <= 0) {
        drip = 0.9;
        if (seen) S.confetti(wx + RR * 0.9, y + 0.1, wz + 0.1, ['#cfeaf0', '#e6f6f9'], v > 2 ? 5 : 2, S.circleGeo, 0.7);
      }
      // (she has fruit in her hands, or a finger has: here it goes)
      const has = seen && !S.playing() ? fruit.carrying() : null;
      ask = has ? ask + dt : 0;
      if (has && ask % 1.8 < dt) wave = Math.max(wave, 1);
      const goes =
        has ||
        onIt.length ||
        buckets.some(q => q.b) ||
        crates.some(C => C.t >= 0) ||
        sim.balls.some(p => p !== ready && (p.x > T1[0] - 0.1 || Math.hypot(p.vx, p.vh) > 0.1));
      quiet = goes && Math.hypot(S.girl.x - wx, S.girl.z - wz - 2) < 8.5 ? 0 : quiet + dt;
      wave = Math.max(0, wave - dt * 0.9);
      trough.position.y = y + (T0[1] + T1[1]) / 2 + Math.abs(Math.sin(wave * 14)) * 0.05 * wave;
      for (const q of buckets) {
        const a = turn + (q.i / N) * TAU;
        q.x = W.x + Math.cos(a) * W.at;
        q.h = W.h + Math.sin(a) * W.at;
        q.g.position.set(q.x - W.x, q.h - W.h, BACK);
        for (const f of q.flaps) {
          f.open += (f.to - f.open) * Math.min(1, dt * 16);
          f.f.rotation.z = -f.s * f.open * 1.75;
        }
        if (q.b && !q.job) {
          q.b.x = q.x + ox;
          q.b.lift = q.h - DROP;
          q.b.z = ZW + 0.01;
        }
      }
      if (!seen) return;
      // the gutters under a finger, and everything that rolls
      const a0 = gutters.map(G => G.a);
      for (const G of gutters) {
        G.a += (G.to - G.a) * Math.min(1, dt * 9);
        G.g.rotation.z = G.a;
      }
      const still = [...troughWood, ...(ready ? [pegBoard] : [])];
      sim.step(dt, k => [...still, ...gutters.flatMap((G, i) => gutterBoards(G.q, a0[i] + (G.a - a0[i]) * k))]);
      for (const C of crates) C.sim.step(dt, () => C.boards);
      for (const p of [...sim.balls]) {
        const b = p.b;
        b.x = p.x + ox;
        b.lift = p.h - R;
        b.roll = p.turn;
        b.z += (ZW + 0.01 - b.z) * Math.min(1, dt * 9);
        if (p.knock > 0.9) {
          sfx.thud();
          const G = gutters.find(q => p.on && p.on.gutter === q.q);
          if (G) sfx.note(NOTE[G.i]);
        }
        p.knock = 0;
        if (p.off) {
          // (out of her hands and onto the wood)
          p.off = p.off.map(q => q * Math.exp(-dt * 16));
          b.x += p.off[0];
          b.lift += p.off[1];
          if (Math.hypot(...p.off) < 0.01) p.off = null;
        }
        if (p.x > RUN.gutters[1].x + RUN.gutters[1].L && Math.abs(p.x - SX) < 0.22 && p.h < SO.top + 0.4) {
          // over the head of the gutter going south
          sim.remove(p);
          b.where = 'south';
          onIt.push({ b, s: 0, v: 0, l: p.x - SX, vl: p.vx, h: p.h, vh: p.vh, turn: p.turn });
        } else if (p.h < R + 0.02) leave(p);
      }
      rollSouth(dt);
      // the crates: what lies in each, one that bursts, one that has just come full
      for (const C of crates) {
        const { q } = C;
        C.has = [...C.sim.balls];
        for (const p of C.has) {
          const b = p.b;
          // (still on its way from the gutter's end to over the crate)
          p.z = Math.min(CZ, (p.z ?? CZ) + (p.vz || 0) * dt);
          b.x = p.x + ox;
          b.z = p.z + oz + 0.01;
          b.lift = p.h - R;
          b.roll = p.turn;
          if (p.knock > 0.9) sfx.thud();
          p.knock = 0;
          if (p.h < R + 0.02 && Math.abs(p.x - q.x) > q.w / 2) {
            C.sim.remove(p);
            b.where = null;
            COUNT.spilt++;
            fruit.fly(b, p.vx, 0.8, 1.2, CZ + oz + 0.55);
          }
        }
        C.has = [...C.sim.balls];
        C.shake = Math.max(0, C.shake - dt * 0.9);
        const creak = C.t >= 0 && C.t < 0.5 ? 1 : 0;
        C.g.rotation.z = Math.sin(C.shake * 60) * 0.05 * C.shake + creak * Math.sin(C.t * 55) * 0.025;
        if (C.t >= 0) {
          const was = C.t;
          C.t += dt;
          if (was < 0.5 && C.t >= 0.5) {
            // open it goes, and out they roll
            bursts++;
            C.full = false;
            C.out = [...C.has].sort((a, b) => a.h - b.h);
            sfx.thud();
            sfx.boing();
            S.confetti(q.x + ox, y + 0.3, CZ + oz + 0.4, ['#e2c98a', '#c9a960', '#f6efe2'], 9, undefined, 1.8);
          }
          while (C.t > 0.5 && C.out.length && C.t > 0.56 + (RUN.full + 2 - C.out.length) * 0.05) {
            const p = C.out.shift();
            if (!C.sim.balls.includes(p)) continue;
            C.sim.remove(p);
            p.b.where = null;
            const off = (p.x - q.x) / (q.w / 2);
            fruit.fly(
              p.b,
              off * 1.6 + (Math.random() - 0.5) * 1.6,
              1.4 + p.h * 1.5 + Math.random() * 0.8,
              2.2 + Math.random() * 2.2,
              CZ + oz + 0.6
            );
          }
          if (C.t > 3) {
            C.t = -1;
            sfx.click();
          }
        }
        const to = C.t > 0.5 ? 1.5 : 0;
        C.open += (to - C.open) * Math.min(1, dt * (to ? 11 : 7));
        C.front.rotation.x = C.open + (to ? Math.exp(-(C.t - 0.5) * 5) * Math.sin((C.t - 0.5) * 22) * 0.18 : 0);
        if (!C.full && C.t < 0 && C.has.length >= RUN.full && C.has.every(p => Math.hypot(p.vx, p.vh) < 0.2)) {
          C.full = true;
          filled++;
          C.shake = 0.6;
          sfx.chime();
          S.confetti(q.x + ox, y + 0.8, CZ + oz + 0.2, ['#e98f8f', '#f2c65c', '#9ed9a0'], 16, S.starGeo, 2.2);
          S.coins.reward('oogstmand', q.x + ox, y + 1, CZ + oz);
        }
      }
    }
  };
}
