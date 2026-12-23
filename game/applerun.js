// The apple run of the village's orchard: from the grass, by hand, over the big water wheel, into the crates. Oscar,
// 2026-12-22: "So the water wheel could be used to fill the crates. Once they're full, ... when you click on it, that by
// accident they open up or something and the apples are all everywhere. And then we should be able to put the apples back
// into the crates, not directly, but by using the water wheel. So it should not fill automatically from the apples in the
// trees, but by us manually putting apples in there".
//   the crates   two, one of apples and one of pears (Oscar, 2026-12-23); five
//                fill one. The apples' has four to begin with: the one that lies ready on the trough is its fifth. A tap on one, however much is in it: it
//                creaks, its front drops open and all of it rolls out over the lawn. The front swings shut again by itself
//   the trough   low, by the lane. Fruit goes in from her hands (a tap on it) or from under a finger (loosefruit.js); it rolls
//                down to the wheel and waits there in a row
//                Oscar, 2026-12-23: "its not clear for my kids they can put the apple on this thing", and of the signs that
//                stood there first: "instead of the signs. put on apple on the right gutter. and when we click it it glides
//                to the wheel". So one lies ready near its top, behind a little peg; the next one lies there once nobody
//                is looking. As long as she carries fruit (or a finger does) the trough hops. A tap on the wheel or a crate
//                with fruit in her hands: she takes it to the trough
//   the wheel    the brook turns it. Eight little buckets hang on it; one comes up past the trough, takes an apple along
//                over the top and tips it out on the far side. A tap: it spins fast for a while, throwing water about
//   the gutters  two, one under the other, each on a pin in one post. A finger on one tilts it, and it stays so; a tap tips
//                it the other way. The upper one tilted back holds the fruit in a row; the lower one says which crate it
//                goes to. It tips by itself towards the crate of whatever comes down next, unless she has just had it in hand; a little
//                gate on the upper one keeps the other kind back until it is empty
// From the trough's end on all fruit is a real ball in one upright plane (rolling.js): it lies on the wood and against the
// next one, however things are tilted, and heaps up in the crates by itself. Fruit that falls beside it all rolls away in
// the grass (loosefruit.js).
import { THREE, paper } from './kit.js';
import { rolling, RUN, gutterBoards, gateBoard, crateBoards, sorter } from './rolling.js';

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
  for (const s of [-1, 1]) {
    // (drawn lower than the fruit feels it, or it would cut through fruit that hops over it)
    const stop = box(0.044, 0.09, 0.36, wood);
    stop.position.set((s * TL) / 2, 0.045, 0);
    trough.add(stop);
  }
  for (const u of [0.1, 0.5, 0.92]) {
    const h = T1[1] + TH * u - 0.03;
    add(box(0.07, h, 0.2, wood2), T1[0] + TX * u, y + h / 2, Z);
  }
  // (the peg that keeps the one that lies ready)
  const PEG = 0.09,
    READY = T0[0] - 0.5,
    pegU = (READY - R - 0.03 - (T0[0] + T1[0]) / 2) / Math.cos(TA),
    peg = box(0.035, PEG, 0.12, wood2);
  peg.position.set(pegU, PEG / 2, 0);
  trough.add(peg);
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
    BACK = 0.2, // (the buckets hang this far on this side of the wheel's middle)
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
  const reach = Z + 0.2 - o.wheelZ,
    axle = box(0.07, 0.07, reach + 0.1, wood2);
  axle.position.set(0, 0, reach / 2);
  wheelG.add(axle);
  for (const s of [-1, 1]) {
    const leg = box(0.09, W.h + 0.1, 0.08, wood);
    leg.position.set(s * 0.16, -W.h / 2 + 0.03, reach);
    leg.rotation.z = s * 0.24;
    wheelG.add(leg);
  }
  S.wall(W.x, Z + 0.15, 0.4, 0.14);
  const COL = ['#f4a6c4', '#f2c65c', '#9ed9cf', '#e98f8f'];
  const buckets = Array.from({ length: N }, (_, i) => {
    const g = new THREE.Group(),
      m = paper(COL[i % 4]),
      base = box(0.27, 0.03, 0.24, m);
    base.position.y = -0.2;
    g.add(base);
    for (const s of [-1, 1]) {
      const side = box(0.025, 0.17, 0.24, m);
      side.position.set(s * 0.135, -0.13, 0);
      side.rotation.z = -s * 0.16;
      g.add(side);
      const arm = box(0.02, 0.2, 0.02, wood2);
      arm.position.set(s * 0.07, -0.05, -0.1);
      arm.rotation.z = -s * 0.75;
      g.add(arm);
    }
    // (a low lip: the fruit in it is to be seen whole)
    const front = box(0.27, 0.05, 0.02, m);
    front.position.set(0, -0.19, 0.12);
    g.add(front);
    g.userData.live = true;
    wheelG.add(g);
    return { g, i, b: null, t: 0, from: null, tip: 0, x: 0, h: 0 };
  });
  const [wx, wz] = S.at([W.x, o.wheelZ]),
    TAU = Math.PI * 2,
    wrap = a => ((a % TAU) + TAU) % TAU,
    LOAD = wrap(W.load);
  let v = 1,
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
    PX = -9.98,
    PZ = Z - 0.24,
    POST = 2.2,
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
      const s = box(RUN.th * 2, 0.09, 0.3, wood);
      s.position.set(q.L, 0.045, 0);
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

  // the gate on the upper one, near its low end (rolling.js sorter)
  const GATE = RUN.gate.h,
    gate = box(0.02, GATE, 0.28, paper('#e98f8f'));
  gate.position.set(-RUN.gate.at, -GATE / 2, 0);
  gutters[0].g.add(gate);
  let lift = 0;
  const sort = dt => {
    const low = gutters[1],
      to = sorting.step(sim.balls, gutters[0].a);
    low.hers = Math.max(0, low.hers - dt);
    lift += ((sorting.shut ? 1 : 0) - lift) * Math.min(1, dt * 14);
    if (sorting.shut) gate.position.x = sorting.at;
    gate.position.y = -GATE / 2 + GATE * lift;
    if (to !== null && !low.hers && low.to !== to) {
      low.to = to;
      sfx.click();
    }
  };

  /* ---------------- the crates ---------------- */
  const CD = 0.36, // (how deep)
    slat = paper('#e2c98a'),
    slat2 = paper('#c9a960');
  const KINDS = ['appel', 'peer'];
  let bursts = 0,
    filled = 0;
  const crates = RUN.crates.map((q, i) => {
    const g = new THREE.Group();
    g.position.set(q.x, y, Z);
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
  S.wall((crates[0].q.x + crates[1].q.x) / 2, Z - 0.02, (crates[0].q.x - crates[1].q.x) / 2 + 0.55, CD / 2 + 0.02);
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
    sorting = sorter(p => (KINDS.indexOf(p.b.kind) === 0 ? 0 : 1)),
    COUNT = { lifted: 0, spilt: 0, entered: 0, reach: 0 };
  let wave = 0,
    ask = 0,
    ready = null;
  const near = d => Math.hypot(S.girl.x - wx + 1, S.girl.z - wz - 2) < d;
  const ballOf = (b, x, h, vx = 0, vh = 0) => {
    b.state = 'run';
    b.where = 'balls';
    return sim.add({ b, x, h, vx, vh, turn: b.roll || 0 });
  };
  /** the trough's bed under x */
  const bedAt = x => T1[1] + (TH * (x - T1[0])) / TX;
  /** fruit into the trough at x (the set's measure); false: no room */
  const enter = (b, x) => {
    const on = sim.balls.filter(p => p.x > T1[0] - 0.1 && p.x < T0[0] + 0.1);
    if (on.length >= 9) return false;
    x = Math.max(T1[0] + 0.3, Math.min(ready ? READY - R * 2.6 : T0[0] - 0.25, x));
    // (never into one that lies there: over it)
    let h = Math.max(bedAt(x) + R + 0.06, (b.lift || 0) + R);
    for (const p of on) if (Math.abs(p.x - x) < R * 2) h = Math.max(h, p.h + R * 2.05);
    ballOf(b, x, h);
    COUNT.entered++;
    sfx.hop();
    return true;
  };
  const leave = p => {
    sim.remove(p);
    p.b.where = null;
    COUNT.spilt++;
    fruit.fly(p.b, p.vx * 0.8, 1.8, 1.5 + Math.random() * 0.6, ZW + 0.75);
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
    const x = Math.max(T1[0] + 0.7, Math.min(T0[0] - 0.4, S.girl.x - ox));
    S.walkThen(
      x + ox,
      ZW + 0.55,
      () => {
        const b = fruit.takeHeld();
        if (b && !enter(b, x)) fruit.fly(b, 0.3, 1.5, 1.2, ZW + 0.75);
      },
      0.7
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
  lay();
  // full to begin with (the apples but for the one that lies ready)
  for (const C of crates)
    for (let k = 0; k < RUN.full - (C.kind === 'appel' ? 1 : 0); k++) {
      const x = C.q.x + (k < 3 ? (k - 1) * R * 2.1 : (k - 3.5) * R * 2.1),
        h = 0.05 + R + (k < 3 ? 0 : R * 1.8);
      ballOf(fruit.spare(C.kind, x + ox, ZW, h - R), x, h).turn = [0.2, -0.3, 0.1, -0.15, 0.35][k];
    }

  return {
    trough,
    feed,
    letGo,
    spin: spinUp,
    flip: i => {
      gutters[i].hers = 6;
      flip(gutters[i]);
    },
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
      open: crates.map(C => +C.open.toFixed(2)),
      balls: sim.balls.map(p => [+p.x.toFixed(2), +p.h.toFixed(2)]),
      wheel: buckets.filter(q => q.b).length,
      tilt: gutters.map(G => +G.a.toFixed(2)),
      speed: +v.toFixed(2)
    }),
    step({ dt }) {
      dt = Math.min(dt, 0.05);
      const seen = S.root.visible && near(19);
      peg.position.y += ((ready ? PEG / 2 : -PEG / 2) - peg.position.y) * Math.min(1, dt * 14);
      // (the next one lies there once nobody sees it come)
      if (!ready && fruit.all.filter(b => b.state !== 'gone').length < 22) {
        const [sx, sy] = S.onScreen(READY + ox, y + T0[1], ZW),
          far = Math.hypot(S.girl.x - READY - ox, S.girl.z - ZW) > 11,
          out = far || sx < -60 || sy < -60 || sx > innerWidth + 60 || sy > innerHeight + 60;
        if ((!seen || out) && !sim.balls.some(p => p.x > T1[0] - 0.1)) lay();
      }
      v += (1 - v) * Math.min(1, dt * 0.45);
      const w = v * 0.6;
      turn += dt * w;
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
      wave = Math.max(0, wave - dt * 0.9);
      trough.position.y = y + (T0[1] + T1[1]) / 2 + Math.abs(Math.sin(wave * 14)) * 0.05 * wave;
      // the one that waits at the trough's end, for the next bucket that passes
      let first = sim.balls.find(p => p.x < T1[0] + 0.24 && p.x > T1[0] - 0.05 && Math.abs(p.vx) < 0.5);
      for (const q of buckets) {
        const a = wrap(turn + (q.i / N) * TAU),
          px = Math.cos(a) * W.at,
          ph = Math.sin(a) * W.at,
          tx = W.x + px,
          th = W.h + ph,
          // (it tips out only where there is room for one)
          // (and, while they roll on down the upper gutter, not on top of one that is kept waiting there: it would fall
          // over the end, into the crate below)
          room =
            !q.b ||
            (!(
              gutters[0].a > 0.02 && sim.balls.some(p => p.h > RUN.gutters[0].h - 0.1 && p.x > RUN.gutters[0].x + 0.25)
            ) &&
              !sim.balls.some(p => Math.hypot(p.x - (W.x + Math.cos(W.tip + 0.25) * W.at - 0.12), p.h - th) < R * 2.2)),
          // (past the gutter's height it keeps what it still has, and brings it round again: let go there, it fell past the
          // gutter into whichever crate stands below)
          tipping = a > W.tip && a < W.tip + (q.b ? 0.5 : 0.9) && room;
        q.tip += ((tipping ? 1.25 : 0) - q.tip) * Math.min(1, dt * (tipping ? 9 : 5) * Math.max(1, v * 0.6));
        q.g.position.set(px, ph, BACK);
        q.g.rotation.z = q.tip + Math.sin(a * 2 + turn * 3) * 0.05 * Math.min(3, v);
        q.x = tx;
        q.h = th;
        // (only as a bucket comes by: one that has gone past is missed, and the fruit waits for the next. Oscar, 2026-12-23:
        // "it still sort of floats to it, thats weird")
        const by = a >= LOAD && a < LOAD + 0.5 && (q.was < LOAD || a < LOAD + 0.06);
        q.was = a;
        if (!q.b && first && by) {
          COUNT.reach = Math.max(COUNT.reach, Math.hypot(tx - first.x, th - 0.185 + R - first.h));
          q.b = first.b;
          sim.remove(first);
          q.b.where = q;
          q.t = 0;
          q.from = [first.x, first.h, q.b.z];
          q.b.roll = first.turn;
          first = null;
          COUNT.lifted++;
          sfx.pop();
        }
        if (q.b) {
          const b = q.b;
          q.t += dt;
          const k = Math.min(1, q.t / 0.2),
            [fx, fh, fz] = q.from,
            s = q.g.rotation.z,
            // (it lies on the bucket's floor, and goes round with it as it tips)
            bx = tx + Math.sin(s) * 0.035,
            bh = th - 0.185 + R + (1 - Math.cos(s)) * 0.03;
          b.x = fx + (bx - fx) * k + ox;
          b.lift = fh + (bh - fh) * k + Math.sin(k * Math.PI) * 0.14 - R; // (a hop, over the trough's end)
          b.z = fz + (o.wheelZ + BACK + oz - fz) * k * k;
          b.roll += dt * 0.1;
          if (tipping && q.tip > 0.7 && a > W.tip + 0.14) {
            q.b = null;
            ballOf(b, Math.min(bx, W.x + Math.cos(W.tip + 0.25) * W.at - 0.06), bh, -0.6, -0.2);
          }
        }
      }
      if (!seen) return;
      // the gutters under a finger, and everything that rolls
      sort(dt);
      const a0 = gutters.map(G => G.a);
      for (const G of gutters) {
        G.a += (G.to - G.a) * Math.min(1, dt * 9);
        G.g.rotation.z = G.a;
      }
      const still = [...troughWood, ...(ready ? [pegBoard] : []), ...crates.flatMap(C => C.boards)];
      sim.step(dt, k => {
        const wood = [...still, ...gutters.flatMap((G, i) => gutterBoards(G.q, a0[i] + (G.a - a0[i]) * k))];
        if (sorting.shut) wood.push(gateBoard(a0[0] + (gutters[0].a - a0[0]) * k, sorting.at));
        return wood;
      });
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
        if (p.h < R + 0.02) leave(p);
      }
      // the crates: what lies in each, one that bursts, one that has just come full
      for (const C of crates) {
        const { q } = C;
        C.has = sim.balls.filter(p => Math.abs(p.x - q.x) < q.w / 2 && p.h < q.h + 0.3);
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
            S.confetti(q.x + ox, y + 0.3, ZW + 0.4, ['#e2c98a', '#c9a960', '#f6efe2'], 9, undefined, 1.8);
          }
          while (C.t > 0.5 && C.out.length && C.t > 0.56 + (RUN.full + 2 - C.out.length) * 0.05) {
            const p = C.out.shift();
            if (!sim.balls.includes(p)) continue;
            sim.remove(p);
            p.b.where = null;
            const off = (p.x - q.x) / (q.w / 2);
            fruit.fly(
              p.b,
              off * 1.6 + (Math.random() - 0.5) * 1.6,
              1.4 + p.h * 1.5 + Math.random() * 0.8,
              2.2 + Math.random() * 2.2,
              ZW + 0.8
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
          S.confetti(q.x + ox, y + 0.8, ZW + 0.2, ['#e98f8f', '#f2c65c', '#9ed9a0'], 16, S.starGeo, 2.2);
          S.coins.reward('oogstmand', q.x + ox, y + 1, ZW);
        }
      }
    }
  };
}
