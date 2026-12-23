// The juice press of the village's orchard: fruit from two crates, by hand, over the big water wheel into a glass jar, and a
// screw to squash it with. Oscar, 2026-12-23, of the apple run that stood here (tilting gutters that filled the crates):
// "it feels kinda random. i think we can make something much more fun out of it", "my kids like making potions in real life
// by mixing all kinds of stuff together", "i liked objects like apples and pears going into some sort of machine", and of
// how: "object drops into a tunnel thingy that enters the glass jar on the side, then we can click on it to screw to lower
// the squasher". And calm: the first idea was "way too busy, almost like im watching cocomelon". (docs/islands/dorp-market-garden-plan.md)
//   the crates   one of apples and one of pears, beside the trough: "they are our source of fruit". A finger takes one out; a
//                tap and the front drops open and all of it rolls out over the lawn. Full again once nobody is looking
//   the trough   low, by the lane. Fruit goes in from her hands (a tap on it) or from under a finger (loosefruit.js), rolls
//                off from where it was put, and waits in a row at the wheel's side, behind a little peg. One apple lies ready
//                near its top: a tap, and it rolls. As long as she carries fruit (or a finger does) the trough hops
//   the wheel    the brook turns it. Four baskets hang level from its rim on two cords. It stands still for a moment when
//                one is at the trough and another right across is over the funnel's lip ("in the drawing the basket of the
//                waterwheel dont get close to the tunnel"): flaps down, and the fruit rolls in here and out there. A basket
//                just missed: wait for the next. A tap on it spins it
//   the tube     from the funnel down through the glass jar's side. A gate slides down in it while the plate is low or the
//                jar holds three; what comes then waits behind it, in sight
//   the screw    a tap on it is a quarter of the way down, a finger drags it down or up. The plate squashes what lies under
//                it and the juice rises, in the colour of what went in. Down in an empty jar it comes up again by itself
//   the tap      pours the glass full; then the plate goes up. A tap on the full glass: she drinks it
// On the trough, in the tube and in the jar fruit is a real ball in one upright plane (rolling.js), and in each crate in
// another. Fruit that falls beside it all rolls away in the grass (loosefruit.js).
import { THREE, paper } from './kit.js';
import { rolling, RUN, tubeLine, pressBoards, crateBoards } from './rolling.js';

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
    BACK = Z - o.wheelZ, // (the baskets hang on long pins, in the plane of trough and funnel)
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
  const pail = paper('#7fb8ae');
  const DROP = W.drop, // (from the pin down to the basket's floor)
    HALF = W.half,
    FLAP = 0.1,
    buckets = Array.from({ length: N }, (_, i) => {
      const g = new THREE.Group(),
        m = pail,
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

  /* ---------------- the press: funnel, tube, jar, screw, tap and glass ---------------- */
  const Q = RUN.press,
    J = Q.jar,
    FLAT = 0.45, // (the jar is flat, front to back: a round one's plate would hide what it squashes)
    glassy = (color, opacity) =>
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide }),
    clear = glassy('#cfe6e4', 0.06),
    edge = paper('#b9d3cf'),
    red = paper('#e98f7f'),
    brass = paper('#d9a53c'),
    turned = (r0, r1, h, m, n = 28) => {
      const q = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, n), m);
      q.castShadow = q.receiveShadow = true;
      return q;
    },
    pressG = new THREE.Group();
  pressG.position.set(J.x, y, Z);
  pressG.userData.live = true;
  S.root.add(pressG);
  const inPress = (m, x, h, z = 0, flat = false) => {
    m.position.set(x - J.x, h, z);
    if (flat) m.scale.z = FLAT;
    pressG.add(m);
    return m;
  };
  // the block it stands on, and the jar: a pale back, a clear front, an edge above and below
  inPress(box(J.half * 2 + 0.16, J.floor - 0.03, 0.56, wood2), J.x, (J.floor - 0.03) / 2);
  const wallH = J.rim - J.floor,
    half = (from, m) =>
      new THREE.Mesh(new THREE.CylinderGeometry(J.half, J.half, wallH, 36, 1, true, from, Math.PI), m),
    backM = paper('#cfe3df', { side: THREE.BackSide });
  inPress(half(Math.PI / 2, backM), J.x, J.floor + wallH / 2, 0, true);
  inPress(half(-Math.PI / 2, clear), J.x, J.floor + wallH / 2, 0, true).renderOrder = 4;
  inPress(turned(J.half, J.half, 0.03, edge), J.x, J.floor - 0.015, 0, true);
  const LID = J.rim + 0.035;
  inPress(turned(J.half + 0.03, J.half + 0.03, 0.07, wood), J.x, LID, 0, true);
  inPress(turned(0.09, 0.11, 0.06, wood2, 16), J.x, LID + 0.06);
  // (a streak of light on the glass)
  const shine = box(0.03, 0.45, 0.004, glassy('#ffffff', 0.75));
  shine.castShadow = false;
  inPress(shine, J.x - J.half * 0.78, J.floor + 0.45, J.half * FLAT * 0.7).renderOrder = 5;
  // the funnel and the tube
  const cone = new THREE.Mesh(
    new THREE.CylinderGeometry(Q.lip, Q.tube + 0.01, Q.top - Q.neck, 32, 1, true),
    paper('#b98a5a', { side: THREE.DoubleSide })
  );
  cone.castShadow = true;
  inPress(cone, Q.x, (Q.top + Q.neck) / 2);
  const ringOf = (r, t, m) => new THREE.Mesh(new THREE.TorusGeometry(r, t, 8, 36), m);
  const lipRing = inPress(ringOf(Q.lip - 0.005, 0.014, wood2), Q.x, Q.top - 0.01);
  lipRing.rotation.x = Math.PI / 2;
  const path = new THREE.CurvePath(),
    line = tubeLine().map(([x, h]) => new THREE.Vector3(x - J.x, h, 0));
  line.slice(1).forEach((b, i) => path.add(new THREE.LineCurve3(line[i], b)));
  const tube = new THREE.Mesh(new THREE.TubeGeometry(path, 40, Q.tube + 0.01, 20), clear);
  tube.renderOrder = 4;
  // (its far side is solid: without anything at its own depth the lens blurred the tube and the fruit in it)
  pressG.add(tube, new THREE.Mesh(tube.geometry, backM));
  // (its two edges as the camera sees them, or a clear tube is nothing at all)
  for (const off of [-1, 1]) {
    const side = new THREE.CurvePath(),
      pts = tubeLine(off * (Q.tube + 0.012)).map(([x, h]) => new THREE.Vector3(x - J.x, h, 0));
    pts.slice(1).forEach((b, i) => side.add(new THREE.LineCurve3(pts[i], b)));
    pressG.add(new THREE.Mesh(new THREE.TubeGeometry(side, 40, 0.013, 6), edge));
  }
  const collar = inPress(ringOf(Q.tube + 0.012, 0.022, wood2), J.x + J.half + 0.01, Q.mouth - 0.01);
  collar.rotation.y = Math.PI / 2;
  // (a post behind it carries the funnel)
  inPress(box(0.09, Q.neck + 0.1, 0.08, wood2), Q.x, (Q.neck + 0.1) / 2, -Q.tube - 0.1);
  const gate = inPress(box(0.03, Q.tube * 2, 0.27, red), Q.gate, Q.mouth);
  // the screw: handle, rod and plate go up and down as one
  const TRAVEL = Q.plate.up - Q.plate.down,
    HANDLE = LID + 0.14 + TRAVEL,
    PLATE = 0.06,
    screw = new THREE.Group(),
    spinG = new THREE.Group();
  pressG.add(screw);
  const plate = turned(J.half - 0.04, J.half - 0.04, PLATE, wood);
  plate.scale.z = 0.3;
  plate.position.set(0, Q.plate.up + PLATE / 2, -0.03);
  screw.add(plate, spinG);
  const rodH = HANDLE - Q.plate.up - PLATE,
    rod = turned(0.036, 0.036, rodH, brass, 12);
  rod.position.y = HANDLE - rodH / 2;
  const thread = new THREE.CatmullRomCurve3(
    Array.from({ length: 81 }, (_, i) => {
      const a = (i / 80) * TAU * 8;
      return new THREE.Vector3(Math.cos(a) * 0.04, HANDLE - rodH + (i / 80) * rodH, Math.sin(a) * 0.04);
    })
  );
  const bar = box(0.96, 0.075, 0.075, red);
  bar.position.y = HANDLE;
  spinG.add(rod, new THREE.Mesh(new THREE.TubeGeometry(thread, 200, 0.012, 5), paper('#a87b1f')), bar);
  for (const s of [-1, 1]) {
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), red);
    knob.castShadow = true;
    knob.position.set(s * 0.48, HANDLE, 0);
    spinG.add(knob);
  }
  // the juice, the tap and the glass
  const juiceM = glassy('#ee9a3a', 0.72),
    juice = inPress(
      new THREE.Mesh(new THREE.CylinderGeometry(J.half - 0.02, J.half - 0.02, 1, 36), juiceM),
      J.x,
      J.floor,
      0,
      true
    );
  juice.renderOrder = 3;
  juice.visible = false;
  const TAPX = J.x - J.half - 0.33,
    tapG = new THREE.Group(),
    pipe = turned(0.032, 0.032, 0.3, brass, 12),
    spout = turned(0.034, 0.03, 0.1, brass, 12),
    lever = box(0.15, 0.03, 0.04, brass);
  pipe.rotation.z = Math.PI / 2;
  pipe.position.set(0.13, 0, 0);
  spout.position.set(0, -0.04, 0);
  lever.position.set(0, 0.06, 0);
  tapG.add(pipe, spout, lever);
  inPress(tapG, TAPX, 0.39, 0.12);
  const glass = new THREE.Group(),
    GH = 0.28,
    cup = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.1, GH, 24, 1, true), glassy('#cfe6e4', 0.15)),
    drink = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.092, 1, 24), paper('#ee9a3a')),
    glassAt = [TAPX + ox, y + 0.02, ZW + 0.12];
  cup.position.y = GH / 2;
  cup.renderOrder = 4;
  glass.add(new THREE.Mesh(cup.geometry, backM).translateY(GH / 2));
  drink.visible = false;
  const bottom = turned(0.102, 0.1, 0.015, edge, 24),
    brim = ringOf(0.124, 0.008, edge);
  brim.rotation.x = Math.PI / 2;
  brim.position.y = GH;
  glass.add(cup, bottom, brim, drink);
  glass.userData.live = true;
  S.root.add(glass);
  glass.position.set(glassAt[0] - ox, glassAt[1], glassAt[2] - oz);
  const stream = turned(0.014, 0.014, 1, paper('#ee9a3a'), 8);
  stream.visible = false;
  inPress(stream, TAPX, 0.2, 0.12);
  S.wall((J.x + Q.x) / 2, Z, (Q.x - J.x) / 2 + J.half + 0.05, 0.3);

  // P: how it stands. down: how far the plate is (0 up, 1 down) and `to` where it goes; mash: what was squashed, each as
  // high as it is now; level: the juice in the jar, in pieces of fruit
  const TINT = { appel: new THREE.Color('#e4574a'), peer: new THREE.Color('#d9cf45') },
    mash = [],
    P = {
      down: 0,
      to: 0,
      spin: 0,
      shut: 0,
      level: 0,
      took: 0,
      left: 0,
      pour: 0,
      cup: 0,
      fill: 0,
      idle: 0,
      nudge: 0,
      hop: 0,
      sip: null,
      turns: 0,
      squashed: 0,
      poured: 0,
      drunk: 0
    },
    mix = new THREE.Color('#ee9a3a');
  const squashOf = m => (R * 2 - m.high) / (R * 2 - (Q.plate.down - J.floor));
  const inJar = () => sim.balls.filter(p => p.x < Q.gate);
  /** the screw a quarter further (or as far as asked) */
  const turnScrew = (by = 0.25) => {
    if (P.pour) return;
    if (by > 0 && P.to >= 1) {
      // (it is down: the handle will not go on, and the tap stirs)
      P.nudge = 0.5;
      return void sfx.click();
    }
    P.to = Math.max(0, Math.min(1, P.to + by));
    if (P.to > 0.98) P.to = 1;
    P.turns++;
    sfx.creak ? sfx.creak() : sfx.click();
  };
  const tapTap = () => {
    if (S.playing() || P.pour || P.sip) return;
    if (P.fill > 0.02) return void sip();
    P.nudge = 0.4;
    if (P.level < 0.05) return void sfx.click();
    P.pour = 1;
    P.took = P.level;
    sfx.splash(0.4);
  };
  /** she walks to the full glass and drinks it */
  const sip = () => {
    if (fruit.holding()) return void (P.hop = 0.5);
    S.walkThen(
      glassAt[0] + 0.35,
      glassAt[2] + 0.45,
      () => {
        if (P.sip || P.fill < 0.02 || S.playing() || fruit.holding()) return;
        S.girl.face = -1;
        if (S.girl.views.front) S.girl.view = 'front';
        P.sip = { t: 0, full: P.fill, from: glass.position.clone() };
        sfx.hop();
      },
      0.35
    );
  };
  {
    // a finger on the jar or the screw: down or up with it, a tap is a quarter
    const grip = unseen(1.15, 2.15 - J.floor, 0.1),
      mid = new THREE.Vector3(J.x + ox, y + 1.2, ZW);
    inPress(grip, J.x, (2.15 + J.floor) / 2, 0.24);
    // (the tap is no part of the screw: a touch on it is for the glass)
    pressG.remove(tapG);
    let from = null;
    S.drag(pressG, {
      start(cx, cy) {
        if (S.playing()) return false;
        const p = S.fingerAt(cx, cy, mid);
        if (!p) return false;
        from = { x: p.x, y: p.y, to: P.to, cx, cy, moved: false };
        return true;
      },
      move(cx, cy) {
        if (!from || (!from.moved && Math.hypot(cx - from.cx, cy - from.cy) < 7)) return;
        if (P.pour) return;
        if (!from.moved) sfx.creak ? sfx.creak() : sfx.click();
        from.moved = true;
        const p = S.fingerAt(cx, cy, mid);
        // (pushed down, or turned to the right)
        if (p) P.to = Math.max(0, Math.min(1, from.to + (from.y - p.y) / TRAVEL + (p.x - from.x) * 0.5));
      },
      end() {
        if (from && !from.moved) fruit.holding() ? feed() : turnScrew();
        else if (from) P.turns++;
        from = null;
      },
      cancel() {
        from = null;
      }
    });
    // (the tap and the glass, big enough for a small finger, in front of the rest)
    const pad = unseen(0.5, 0.62, 0.08),
      padG = new THREE.Group();
    padG.add(pad);
    padG.position.set(TAPX, y + 0.3, Z + 0.32);
    S.root.add(padG);
    S.tap(padG, tapTap);
    pressG.add(tapG);
    S.tap(tapG, tapTap);
    S.tap(glass, tapTap);
  }

  /* ---------------- the crates ---------------- */
  const CD = 0.36, // (how deep)
    CZ = RUN.crateZ,
    slat = paper('#e2c98a'),
    slat2 = paper('#c9a960');
  const KINDS = ['appel', 'peer'];
  let bursts = 0,
    picked = 0;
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
    const pad = unseen(q.w + 0.16, 0.66, 0.1);
    put(pad, 0, 0.3, CD / 2 + 0.03);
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
      shake: 0,
      open: 0,
      t: -1,
      out: []
    };
    // (a finger takes the nearest one out: from there on it is held as any loose fruit is, loosefruit.js)
    let from = null;
    S.drag(g, {
      start(cx, cy) {
        if (S.playing() || C.t >= 0) return false;
        from = { cx, cy, hand: null };
        return true;
      },
      move(cx, cy) {
        if (!from) return;
        if (from.hand) return from.hand.move(cx, cy);
        if (Math.hypot(cx - from.cx, cy - from.cy) < 9 || fruit.holding()) return;
        const far = p => {
            const [sx, sy] = S.onScreen(p.x + ox, y + p.h, CZ + oz);
            return Math.hypot(sx - from.cx, sy - from.cy);
          },
          p = [...C.sim.balls].sort((a, b) => far(a) - far(b))[0];
        if (!p) return;
        C.sim.remove(p);
        picked++;
        p.b.where = null;
        p.b.state = 'loose';
        p.b.z = CZ + oz + 0.45;
        from.hand = fruit.finger(p.b);
        from.hand.start(from.cx, from.cy);
        from.hand.move(cx, cy);
      },
      end(cx, cy) {
        const q = from;
        from = null;
        if (q && q.hand) q.hand.end(cx, cy);
        else if (q && Math.hypot(cx - q.cx, cy - q.cy) < 14) tapCrate(C);
      },
      cancel() {
        const q = from;
        from = null;
        if (q && q.hand) q.hand.cancel();
      }
    });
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
    COUNT = { lifted: 0, tipped: 0, spilt: 0, entered: 0 };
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
      if (b.where === 'mash') return void turnScrew();
      const p = sim.balls.find(q => q.b === b);
      if (!p) return tapWheel();
      if (p === ready) return void letGo();
      if (p.x < W.x) return void turnScrew();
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
  /** where fruit from a basket goes over the funnel's lip; null: the funnel is full, it stays in its basket */
  const landing = () =>
    sim.balls.some(p => p.x < Q.x + Q.lip + 0.1 && p.h > Q.neck - 0.12)
      ? null
      : [
          [Q.x + Q.lip, Q.top + 0.04 + R],
          [Q.x + Q.lip - 0.12, Q.top + 0.02 + R]
        ];
  const LT = 0.65,
    OPEN = 0.14;
  const turnWheel = (dt, first) => {
    if (!dock) {
      speed += (v * 0.6 - speed) * Math.min(1, dt * 5);
      // the next basket to come to the trough, and the one that is at the funnel then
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
        ballOf(b, x, h, (-2 * L) / LT, -0.2);
        COUNT.tipped++;
      } else {
        COUNT.lifted++;
        sfx.pop();
      }
    }
    // (on again once the flaps are up; for fruit that was only just coming it waits a little)
    if (!at.job && !over.job && dock.t > (at.b || dock.t > 1.2 ? 0.22 : 0.9)) dock = null;
  };

  /* ---------------- the plate comes down, the juice rises, the glass fills ---------------- */
  const stepPress = dt => {
    const inside = inJar(),
      plateAt = d => Q.plate.up - TRAVEL * d,
      hold = [];
    // what is still coming in through the side, or falling, goes first: the plate waits for it
    // (not for what lies behind the shut gate)
    for (const p of sim.balls)
      if (p.x < Q.gate + (P.shut ? 0 : R + 0.02) && p.h > J.floor + R + 0.06)
        hold.push(p.x > J.x + J.half - R ? 0 : (Q.plate.up - p.h - R - 0.02) / TRAVEL);
    let most = Math.min(1, ...hold.map(q => Math.max(0, q)));
    const was = P.down,
      want = Math.min(P.to, Math.max(most, 0));
    // (slower where there is fruit under it; up by itself in a steady turn)
    const pressing = [...inside.map(p => p.h + R), ...mash.map(m => J.floor + m.high)].some(
        h => plateAt(P.down) < h + 0.02
      ),
      rate = want > P.down ? (pressing ? 0.55 : 1.3) : 0.8;
    P.down += Math.max(-rate * dt, Math.min(rate * dt, want - P.down));
    P.spin += (P.down - was) * Math.PI * 4;
    screw.position.y = -TRAVEL * P.down;
    P.nudge = Math.max(0, P.nudge - dt);
    spinG.rotation.y = -P.spin + Math.sin(P.nudge * 40) * 0.12 * P.nudge;
    tapG.rotation.z = P.down > 0.98 || P.pour ? Math.sin(P.nudge * 45) * 0.25 * P.nudge : 0;
    lever.rotation.y += ((P.pour ? 1.3 : 0) - lever.rotation.y) * Math.min(1, dt * 12);
    const under = plateAt(P.down);
    for (const p of inside)
      if (p.h < J.floor + R + 0.06 && under < p.h + R) {
        // (from here on it is squashed, not rolled)
        sim.remove(p);
        p.b.where = 'mash';
        mash.push({ b: p.b, x: p.x, high: R * 2, roll: ((p.turn + Math.PI) % TAU) - Math.PI });
        P.squashed++;
        sfx.splash(0.35);
      }
    let units = 0;
    for (const m of mash) {
      const before = squashOf(m);
      m.high = Math.min(m.high, Math.max(Q.plate.down - J.floor, under - J.floor));
      const now = squashOf(m);
      if (now > before) {
        // (its juice, in with what there is)
        const add = now - before;
        mix.lerp(TINT[m.b.kind], P.level + add > 0 ? add / (P.level + add) : 1);
        P.level += add;
      }
      units += now;
      m.roll *= Math.exp(-dt * 14);
      const b = m.b,
        k = m.high / (R * 2);
      b.x = m.x + ox;
      b.z = ZW + 0.01;
      b.roll = m.roll;
      b.f.g.scale.set(1 + (1 - k) * 0.55, k, 1);
      b.lift = J.floor + 0.004 - R * (1 - k);
    }
    // (down in an empty jar: up again by itself)
    P.idle = P.down > 0.98 && !mash.length && P.level < 0.05 ? P.idle + dt : 0;
    if (P.idle > 0.8) P.to = 0;
    if (P.pour) {
      const out = Math.min(P.level, (dt * P.took) / 1.7);
      P.level -= out;
      P.fill = Math.min(1, P.fill + (out / P.took) * (0.3 + 0.2 * P.took));
      if (P.level < 0.004) {
        P.level = 0;
        P.pour = 0;
        P.poured++;
        P.to = 0;
        for (const m of mash.splice(0)) {
          m.b.f.g.scale.setScalar(1);
          m.b.where = null;
          fruit.gone(m.b);
        }
        P.hop = 0.6;
        sfx.chime();
        S.coins.reward('oogstmand', glassAt[0], y + 0.9, glassAt[2]);
      }
    }
    juice.visible = P.level > 0.01;
    juice.scale.y = Math.max(0.001, P.level * 0.13);
    juice.position.y = J.floor + juice.scale.y / 2;
    juiceM.color.copy(mix);
    if (P.pour) {
      drink.material.color.copy(mix);
      stream.material.color.copy(mix);
    }
    stream.visible = !!P.pour;
    const low = 0.03 + P.fill * GH;
    stream.scale.y = 0.31 - low;
    stream.position.y = (0.31 + low) / 2;
    drink.visible = P.fill > 0.01;
    drink.scale.y = Math.max(0.001, P.fill * (GH - 0.02));
    drink.position.y = 0.01 + drink.scale.y / 2;
    // the gate: open while the plate is up and there is room; never down onto fruit
    const room = inside.length + mash.length < Q.holds,
      inWay = sim.balls.some(p => Math.abs(p.x - Q.gate) < R + 0.03 && p.h < Q.mouth + Q.tube),
      shut = P.to > 0.02 || P.down > 0.03 || P.pour || !room;
    P.shut = shut ? (inWay && !P.shut ? 0 : 1) : 0;
    gate.position.y += (Q.mouth + (P.shut ? 0 : Q.tube * 2 + 0.03) - gate.position.y) * Math.min(1, dt * 14);
    // the glass: on its spot, or in her hands and up to her mouth
    P.hop = Math.max(0, P.hop - dt);
    const D = P.sip;
    if (!D) {
      glass.position.set(glassAt[0] - ox, glassAt[1] + Math.abs(Math.sin(P.hop * 12)) * 0.07 * P.hop, glassAt[2] - oz);
      return;
    }
    if (S.playing()) D.t = Math.max(D.t, 2.6);
    D.t += dt;
    const g = S.girl,
      h = S.hand(),
      up = Math.max(0, Math.min(1, (D.t - 0.35) / 0.35)) * Math.max(0, Math.min(1, (2.4 - D.t) / 0.3)),
      take = Math.min(1, D.t / 0.3),
      back = Math.max(0, Math.min(1, (D.t - 2.5) / 0.45)),
      hand = [h.x + g.face * 0.06 * (1 - up) - ox, h.y - 0.1 + up * (g.H || 1) * 0.17, h.z + 0.09 - oz],
      home = [glassAt[0] - ox, glassAt[1], glassAt[2] - oz],
      k = take * (1 - back);
    if (D.t < 2.5) g.poseName = 'hold';
    else if (!D.done) {
      D.done = true;
      g.poseName = null;
      g.hopV = 2.4;
      P.drunk++;
      sfx.pop();
    }
    if (D.t > 0.75 && D.t < 2.1) {
      if (Math.floor(D.t / 0.4) !== Math.floor((D.t - dt) / 0.4)) sfx.click();
      P.fill = D.full * Math.max(0, 1 - (D.t - 0.75) / 1.3);
    }
    if (D.t > 2.1) P.fill = 0;
    glass.position.set(...home.map((q, i) => q + (hand[i] - q) * k + (i === 1 ? Math.sin(back * Math.PI) * 0.15 : 0)));
    glass.rotation.z = -g.face * -0.5 * up;
    if (back >= 1) {
      glass.rotation.z = 0;
      P.sip = null;
    }
  };
  // for the dog: how long since anything rolled here or she had fruit in her hands
  let quiet = 9;
  S.calm = {
    busy: () => quiet < 3,
    keep: [-12.4 + ox, 7.5 + oz, -3.1 + ox, CZ + 0.75 + oz],
    seats: [-7.6, -9.4, -3.6].map(x => [x + ox, CZ + 1.1 + oz]),
    look: W.x + ox
  };
  lay();
  const fill = C => {
    for (let k = C.sim.balls.length; k < RUN.full; k++) {
      const x = C.q.x + (k < 3 ? (k - 1) * R * 2.1 : (k - 3.5) * R * 2.1),
        h = 0.05 + R + (k < 3 ? 0 : R * 1.8);
      ballOf(fruit.spare(C.kind, x + ox, CZ + oz, h - R), x, h, 0, 0, C.sim).turn = [0.2, -0.3, 0.1, -0.15, 0.35][k];
    }
  };
  for (const C of crates) fill(C);

  return {
    trough,
    feed,
    letGo,
    spin: spinUp,
    screw: turnScrew,
    tap: tapTap,
    tapCrate: i => tapCrate(crates[i]),
    /** (for tests) a loose piece of fruit into the trough, as a finger would */
    drop(i, u = 0.5) {
      const b = fruit.all.filter(q => q.state === 'loose')[i || 0];
      return b ? enter(b, T1[0] + TX * u) : false;
    },
    state: () => ({
      ...COUNT,
      bursts,
      picked,
      down: +P.down.toFixed(2),
      to: +P.to.toFixed(2),
      shut: P.shut,
      jar: inJar().map(p => p.b.kind),
      mash: mash.map(m => m.b.kind),
      level: +P.level.toFixed(2),
      juice: '#' + mix.getHexString(),
      fill: +P.fill.toFixed(2),
      squashed: P.squashed,
      poured: P.poured,
      drunk: P.drunk,
      waiting: sim.balls.filter(p => p.x > Q.gate && p.x < Q.x + Q.lip + 0.1).length,
      crates: crates.map(C => C.has.length),
      kinds: crates.map(C => C.has.map(p => p.b.kind)),
      asks: +ask.toFixed(2),
      ready: ready ? ready.b.f.name : null,
      went,
      open: crates.map(C => +C.open.toFixed(2)),
      balls: sim.balls.map(p => [+p.x.toFixed(2), +p.h.toFixed(2)]),
      docked: !!dock,
      wheel: buckets.filter(q => q.b).length,
      speed: +v.toFixed(2)
    }),
    step({ dt }) {
      dt = Math.min(dt, 0.05);
      const seen = S.root.visible && near(19);
      endPeg.position.y +=
        ((buckets.some(q => q.job && !q.job.out) ? -0.05 : 0.04) - endPeg.position.y) * Math.min(1, dt * 18);
      peg.position.y += ((ready ? PEG / 2 : -PEG / 2) - peg.position.y) * Math.min(1, dt * 14);
      // (the next one lies there once nobody sees it come, and so are the crates full again)
      const unseenAt = (x, h, z) => {
        const [sx, sy] = S.onScreen(x, h, z);
        return (
          !seen ||
          Math.hypot(S.girl.x - x, S.girl.z - z) > 11 ||
          sx < -60 ||
          sy < -60 ||
          sx > innerWidth + 60 ||
          sy > innerHeight + 60
        );
      };
      for (const C of crates)
        if (
          C.t < 0 &&
          C.sim.balls.length < RUN.full &&
          fruit.all.filter(b => b.state !== 'gone').length + RUN.full < 24 &&
          unseenAt(C.q.x + ox, y, CZ + oz)
        )
          fill(C);
      if (!ready && fruit.all.filter(b => b.state !== 'gone').length < 22) {
        if (unseenAt(READY + ox, y + T0[1], ZW) && !sim.balls.some(p => p.x > T1[0] - 0.1)) lay();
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
        P.pour ||
        P.sip ||
        P.to !== P.down ||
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
      // everything that rolls
      const still = [...troughWood, ...(ready ? [pegBoard] : []), ...pressBoards(P.shut)];
      sim.step(dt, () => still);
      for (const C of crates) C.sim.step(dt, () => C.boards);
      for (const p of [...sim.balls]) {
        const b = p.b;
        b.x = p.x + ox;
        b.lift = p.h - R;
        b.roll = p.turn;
        b.z += (ZW + 0.01 - b.z) * Math.min(1, dt * 9);
        if (p.knock > 0.9) {
          sfx.thud();
        }
        p.knock = 0;
        if (p.off) {
          // (out of her hands and onto the wood)
          p.off = p.off.map(q => q * Math.exp(-dt * 16));
          b.x += p.off[0];
          b.lift += p.off[1];
          if (Math.hypot(...p.off) < 0.01) p.off = null;
        }
        if (p.h < R + 0.02) leave(p);
      }
      stepPress(dt);
      // the crates: what lies in each, one that bursts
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
      }
    }
  };
}
