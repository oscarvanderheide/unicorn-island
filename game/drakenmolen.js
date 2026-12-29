// The valley's story (docs/islands/kasteel.md, 1 · The dragon and the mill). The baby dragon has lost his golden ball: it lies at the
// bottom of the miller's tall tub, behind glass, and he sits with his nose against it. What she can touch is a small real machine:
//   the wheel    big, with red grips; it turns with her finger, both ways, and runs on. Its buckets scoop water out of the stream
//                and tip it, at the top, into the trough that runs to the tub. The water rises, and the ball with it
//   the hole     not quite halfway up the tub: what comes above it squirts out again. The faster she turns, the harder it squirts,
//                but the ball gets no higher
//   the cork     red, on a cord beside the hole. In it: the water stays, and rises to the brim. Out: it squirts, down to the hole
//   the ball     hops at a knock on the glass. Floating at the brim it is hers, at a tap
//   the mouse    behind its falls; a tap: the flour sack, the window, clean again (castle-jokes.js). It touches none of the above
// The cork may go in first or later. Everything stays as she leaves it. Nothing is timed, and nothing shows the answer: after a
// long while the ball glints, and later the wheel rocks and the cork swings on its cord.
// With the ball in her arms the dragon comes flying to her by himself.
// The ball goes back to the dragon, who can breathe fire again: it lights the lantern on the old arch, and the warm lantern
// rises and pulls the gate up.
import { THREE, rng, paper, card, circlePts, whiteEdge } from './kit.js';
import { E, S as SM, C, piece, ink, line } from './cut.js';
import { ANIMALS2 } from './animals2.js';
import { dragon } from './critters2.js';
import { befriend } from './companion.js';
import { bubbleOver } from './bubble.js';
import { paperBoat } from './brook.js';
import { STONE, mountainMaker } from './castleland.js';
import { KK } from './lands.js';
import { WATER, fallsDown, pool, ribbon } from './paperwater.js';
import { millMouse } from './castle-jokes.js';

const WOOD = '#b08a62',
  WOOD2 = '#9b7650',
  PLANK = '#c7a37a',
  // the wheel's middle, how far out its buckets hang, its width
  WX = -14.75,
  WY = 1.1,
  WZ = 6.9,
  R = 1.12,
  WW = 0.62,
  // where in its round a bucket tips (radians, counted from the right, turning left)
  TIP = 2.2,
  // the tub: its middle, how wide inside, its floor and how high it is; where its hole is (0 the floor, 1 the brim)
  TX = -17.35,
  TZ = 6.5,
  TW = 1.34,
  TF = 0.3,
  TH = 1.25,
  HOLE = 0.42,
  // how much of the tub one bucket fills
  SCOOP = 0.055,
  // the ball in the tub is this much bigger than in her arms
  BIG = 1.25,
  STREAM_Y = KK.STREAM,
  smooth = k => k * k * (3 - 2 * k),
  clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  norm = a => ((a % 6.2832) + 6.2832) % 6.2832;

/** the landing stage beside the wheel (set-kasteel.js makes its floor): x0, z0, x1, z1 */
export const MILL_STAGE = [-13.6, 6.95, -12.5, 8.62];

/** what he thinks of: his ball, a kick too hard, up it goes, plop, into the tub (four pictures, bubbleOver plays them) */
const DROOM = {
  w: 252,
  h: 176,
  frames: 4,
  draw(g, f = 0) {
    // the bank and the water
    piece(
      g,
      '#a2c87c',
      SM([
        [4, 146],
        [90, 140],
        [160, 143],
        [168, 156],
        [160, 172],
        [8, 172]
      ]),
      0.5
    );
    const plank = (x0, y0, x1, y1, c) =>
      piece(
        g,
        c,
        q => {
          q.moveTo(x0, y0);
          q.lineTo(x1, y0);
          q.lineTo(x1, y1);
          q.lineTo(x0, y1);
          q.closePath();
        },
        0.4
      );
    plank(184, 74, 244, 170, '#cfe6e6');
    g.save();
    g.translate(-6, 6);
    g.scale(0.83, 0.83);
    ANIMALS2.draakje.draw(g, 0);
    g.restore();
    const [x, y] = [
      [160, 126],
      [176, 40],
      [214, 44],
      [214, 146]
    ][f];
    if (f === 1 || f === 2)
      line(
        g,
        '#c9b99a',
        3,
        f === 1
          ? [
              [180, 100],
              [176, 72]
            ]
          : [
              [180, 24],
              [198, 28]
            ]
      );
    piece(g, '#f2c65c', E(x, y, 19, 19));
    ink(g, '#e2a94a', E(x + 6, y + 3, 7, 13));
    // (the tub's wood, before the ball)
    plank(178, 66, 190, 174, '#b08a62');
    plank(238, 66, 250, 174, '#b08a62');
    plank(178, 162, 250, 176, '#9b7650');
  }
};
/** the mouse who lives behind the little falls, in its nightcap */
const MUIS = {
  w: 120,
  h: 120,
  frames: 7,
  size: 0.36,
  does: [
    'peep',
    'eyes shut',
    'wobbling',
    'white with flour',
    'white, blinks',
    'white, from behind',
    'white, frightened'
  ],
  draw(g, f = 0) {
    const W = f > 2, // all flour: the same mouse in white, no nose, no cheeks, only its eyes
      fur = W ? '#fbf5e9' : '#b9a9a6',
      fur2 = W ? '#fffaf0' : '#c6b7b3',
      up = f === 2 || f === 6;
    // (its tail, seen from behind)
    if (f === 5) piece(g, fur, C(66, 104, 100, 112, 4, 2.5));
    // (its arms out, or thrown up)
    if (up)
      for (const s of [-1, 1]) piece(g, fur, C(60 + s * 24, 84, 60 + s * (f === 6 ? 46 : 50), f === 6 ? 62 : 80, 5, 4));
    piece(g, fur, E(60, 88, 30, 28));
    if (f !== 5) piece(g, W ? '#fffdf7' : '#f0dfd8', E(60, 96, 17, 18), 0.4);
    for (const s of [-1, 1]) {
      piece(g, fur, E(60 + s * 24, 44, 14, 14));
      if (f !== 5) ink(g, W ? '#f0e6d4' : '#eab9bd', E(60 + s * 24, 45, 8, 8));
    }
    piece(g, fur2, E(60, 60, 26, 22));
    piece(
      g,
      W ? '#f3ead9' : '#7f9fc0',
      SM([
        [38, 48],
        [60, 34],
        [84, 48],
        [98, 22],
        [66, 10],
        [46, 26]
      ])
    );
    piece(g, W ? '#fffdf7' : '#f6efe2', E(98, 24, 7, 7), 0.4);
    if (f === 5) return;
    for (const s of [-1, 1]) {
      if (f === 1 || f === 4)
        line(g, '#5a4a48', 2.4, [
          [60 + s * 11 - 4, 60],
          [60 + s * 11, 62],
          [60 + s * 11 + 4, 60]
        ]);
      else
        ink(
          g,
          '#5a4a48',
          f === 6 ? E(60 + s * 11, 59, 6, 7.5) : W ? E(60 + s * 11, 60, 4.4, 5.2) : E(60 + s * 11, 60, 3.4, 4)
        );
    }
    if (f === 6) ink(g, '#5a4a48', E(60, 74, 4.5, 6));
    else if (!W) ink(g, '#e08f96', E(60, 69, 4, 3));
    if (f === 2) ink(g, '#5a4a48', E(60, 75, 3, 3.6));
  }
};

/** a ball folded from gores of gold paper */
export function paperBall(r = 0.2) {
  const g = new THREE.Group();
  for (let i = 0; i < 8; i++) {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(r, 2, 7, (i * Math.PI) / 4, Math.PI / 4),
      paper(i % 2 ? '#e2a94a' : '#f2c65c', {
        extra: { flatShading: true, emissive: '#f2a93a', emissiveIntensity: 0.4 }
      })
    );
    m.castShadow = true;
    g.add(m);
  }
  g.userData.live = true;
  return g;
}
/** something for a finger bigger than what is seen */
const touch = (geo, to) => {
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ visible: false }));
  m.userData.live = true;
  to.add(m);
  return m;
};

export function drakenmolen(S, { box, stage, archGate }) {
  const { girl, sfx, root } = S,
    [OX, OZ] = S.at([0, 0]),
    P = c => paper(c),
    had = (k, v) => S.coins.had(k, v),
    near = (x, z, d) => Math.hypot(girl.x - OX - x, girl.z - OZ - z) < d,
    drops = (x, y, z, n, up = 1.6) =>
      S.confetti(x + OX, y, z + OZ, ['#8fc4cc', '#cfe8ea', '#f4f8f4'], n, S.circleGeo, up);
  let time = 0;

  /* ---------------- the mill's house: behind the wheel, its axle through the wall ---------------- */
  {
    const x = -14.7,
      z = 4.6;
    box(2.5, 0.5, 1.7, STONE.dark, x, 0, z);
    box(2.36, 1.5, 1.56, '#efe3cf', x, 0.5, z);
    for (const dx of [-1.12, -0.36, 0.36, 1.12]) box(0.1, 1.5, 0.05, WOOD2, x + dx, 0.5, z + 0.8);
    for (const y of [0.5, 1.22, 1.92]) box(2.38, 0.09, 0.06, WOOD2, x, y, z + 0.8);
    // the gable roof, its ridge along x, two rows of shingles in each slope
    for (const s of [-1, 1])
      for (let r = 0; r < 3; r++) {
        const m = box(2.86, 0.07, 0.52, r % 2 ? '#b9807a' : '#c58d84', x, 0, 0);
        m.position.set(x, 2.98 - r * 0.33 - 0.12, z + s * (0.2 + r * 0.36));
        m.rotation.x = s * 0.74;
      }
    for (const s of [-1, 1]) {
      const m = card(
        [
          [-0.78, 0],
          [0.78, 0],
          [0, 0.92]
        ],
        0.06,
        P('#efe3cf'),
        whiteEdge
      );
      m.position.set(x + s * 1.15, 2.0, z);
      m.rotation.y = Math.PI / 2;
      root.add(m);
    }
    // a round window with a light in it
    const pane = card(
      circlePts(0.2, 41, 16),
      0.03,
      // (dusky blue, with a cross in it: in yellow a fresh player took it for the place where the ball belongs)
      paper('#8ea6b8', { extra: { emissive: '#8ea6b8', emissiveIntensity: 0.12 } }),
      P(WOOD2)
    );
    pane.position.set(x + 0.74, 1.55, z + 0.83);
    root.add(pane);
    for (const [w0, h0] of [
      [0.42, 0.035],
      [0.035, 0.42]
    ])
      box(w0, h0, 0.03, '#efe3cf', x + 0.74, 1.55 - h0 / 2, z + 0.86);
    // the trestle the flour is loaded from, beside the house (the mouse: castle-jokes.js)
    box(0.52, 0.05, 0.36, WOOD2, -13.12, KK.LAKE + 0.35, 5.2);
    for (const dx of [-0.2, 0.2])
      for (const dz of [-0.12, 0.12]) box(0.05, 0.36, 0.05, WOOD, -13.12 + dx, KK.LAKE, 5.2 + dz);
    // a shelf under the window
    box(0.6, 0.05, 0.26, WOOD2, x + 0.74, 1.03, z + 0.95);
    S.wall(x, z, 1.3, 0.92);
    // (nobody goes behind the wheel, or round the back of the house, where the picture cannot follow her: rocks from the
    //  mountain's foot lie between the house and the cypresses)
    S.wall(WX, 5.95, 1.35, 0.5);
    const mountain = mountainMaker(root);
    for (const [rx, rz, r, h, c] of [
      [-16.85, 4.3, 0.72, 1.35, '#b7a7c4'],
      [-17.85, 4.0, 0.86, 1.9, '#a99fc6'],
      [-18.95, 4.25, 0.7, 1.4, '#b9a3bd']
    ]) {
      mountain(rx, rz, h, r, c, Math.round(rx * -40), -0.05);
      S.solid({ x: rx, z: rz, r: r * 0.95 });
    }
  }

  /* ---------------- the tub: a tall wooden one with a glass front, on a stone foot in the stream's bank ---------------- */
  const beam = (a, b, w, h, c) => {
    const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
      m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d.length()), P(c));
    m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
    m.lookAt(b[0], b[1], b[2]);
    m.castShadow = m.receiveShadow = true;
    root.add(m);
    return m;
  };
  const FRONT = TZ + 0.42;
  box(TW + 0.44, 0.7, 1.06, STONE.dark, TX, TF - 0.7, TZ);
  box(TW + 0.54, 0.09, 1.14, STONE.cope, TX, TF - 0.1, TZ);
  for (let i = 0; i < 7; i++)
    box(TW / 7 - 0.006, TH + 0.12 + (i % 2) * 0.05, 0.06, i % 2 ? '#93745a' : '#876950', TX + ((i + 0.5) / 7 - 0.5) * TW, TF, TZ - 0.4);
  for (const s of [-1, 1]) {
    box(0.09, TH + 0.04, 0.8, WOOD2, TX + s * (TW / 2 + 0.045), TF, TZ);
    box(0.15, TH + 0.14, 0.13, WOOD, TX + s * (TW / 2 + 0.05), TF, FRONT);
    box(0.21, 0.07, 0.19, PLANK, TX + s * (TW / 2 + 0.05), TF + TH + 0.14, FRONT);
  }
  box(TW, 0.13, 0.08, WOOD, TX, TF, FRONT);
  box(TW, 0.06, 0.07, PLANK, TX, TF + TH - 0.06, FRONT);
  {
    // (the glass: hardly there, with two slanting glints on it)
    const pane = new THREE.Mesh(
        new THREE.PlaneGeometry(TW, TH - 0.19),
        new THREE.MeshBasicMaterial({ color: '#eaf6f6', transparent: true, opacity: 0.05, depthWrite: false })
      ),
      shine = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.3, depthWrite: false });
    pane.position.set(TX, TF + 0.13 + (TH - 0.19) / 2, FRONT);
    pane.userData.live = true;
    root.add(pane);
    for (const [x, w] of [
      [-0.42, 0.1],
      [-0.27, 0.04]
    ]) {
      const m = new THREE.Mesh(
        new THREE.ShapeGeometry(
          new THREE.Shape(
            [
              [x, -0.12],
              [x + w, -0.12],
              [x + w + 0.2, 0.5],
              [x + 0.2, 0.5]
            ].map(([a, b]) => new THREE.Vector2(a, b))
          )
        ),
        shine
      );
      m.position.set(TX, TF + TH * 0.52, FRONT + 0.012);
      m.userData.live = true;
      root.add(m);
    }
  }
  const tub = pool(root, { x: TX, y: TF, w: TW, h: TH, zs: [TZ - 0.32, TZ - 0.12, TZ + 0.35] });

  // the hole in it, not quite halfway up, with a wooden spout; and the red cork on its cord
  const HX = TX + 0.4,
    HY = TF + HOLE * TH,
    HZ = FRONT + 0.05,
    MOUTH = [HX + 0.09, HY - 0.01, HZ + 0.12];
  {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.2, 10, 1, true), paper(PLANK, { side: THREE.DoubleSide }));
    m.rotation.set(Math.PI / 2, 0, -0.62);
    m.position.set(HX + 0.03, HY, HZ + 0.03);
    m.castShadow = true;
    root.add(m);
    const dark = card(circlePts(0.1, 61, 14), 0.02, P('#5a463a'));
    dark.position.set(HX, HY, HZ - 0.02);
    root.add(dark);
  }
  const NAIL = [TX + TW / 2 + 0.26, TF + TH - 0.12, FRONT + 0.1],
    CORD = 0.54,
    cork = new THREE.Group(),
    cord = new THREE.Mesh(new THREE.BoxGeometry(0.022, 1, 0.022), P('#e9dcc2'));
  cork.userData.live = cord.userData.live = true;
  cork.userData.walkIn = cord.userData.walkIn = true;
  {
    const m = new THREE.Mesh(
      new THREE.CylinderGeometry(0.165, 0.115, 0.24, 10),
      paper('#d9776b', { extra: { flatShading: true } })
    );
    m.rotation.x = Math.PI / 2;
    m.castShadow = true;
    cork.add(m);
    const face = card(circlePts(0.12, 63, 14), 0.02, P('#e79a8c'), whiteEdge);
    face.position.z = 0.125;
    cork.add(face);
    root.add(cork, cord);
    box(0.24, 0.06, 0.06, WOOD2, NAIL[0] - 0.08, NAIL[1] - 0.03, NAIL[2] - 0.03);
  }
  const corkHit = touch(new THREE.BoxGeometry(1.2, 0.9, 0.1), root);
  corkHit.position.set(HX + 0.3, HY + 0.02, HZ + 0.32);
  const tubHit = touch(new THREE.PlaneGeometry(TW + 0.3, TH + 0.6), root);
  tubHit.position.set(TX, TF + TH / 2 + 0.2, FRONT + 0.04);

  /* ---------------- the wheel: buckets hang in it, and red grips stand on its rim ---------------- */
  const wheel = new THREE.Group(),
    N = 8;
  wheel.userData.live = true;
  wheel.position.set(WX, WY, WZ);
  root.add(wheel);
  for (const z of [-WW / 2, WW / 2]) {
    const ring = card(circlePts(R + 0.1, 51, 40), 0.06, P(PLANK), P(WOOD2), [circlePts(R - 0.07, 52, 40).reverse()]);
    ring.position.z = z;
    wheel.add(ring);
    for (let i = 0; i < 4; i++) {
      const m = box(R * 2, 0.09, 0.05, i % 2 ? WOOD : WOOD2, 0, 0, z, 0, wheel);
      m.position.y = 0;
      m.rotation.z = ((i + 0.5) * Math.PI) / 4;
    }
  }
  {
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, WW + 0.16, 10), P(WOOD2));
    hub.rotation.x = Math.PI / 2;
    wheel.add(hub);
    const cap = card(circlePts(0.13, 53, 16), 0.03, P(PLANK), whiteEdge);
    cap.position.z = WW / 2 + 0.1;
    wheel.add(cap);
  }
  const RED = paper('#d9776b', { extra: { flatShading: true } });
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2,
      bar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, WW + 0.06, 6), P(WOOD2));
    bar.rotation.x = Math.PI / 2;
    bar.position.set(Math.cos(a) * R, Math.sin(a) * R, 0);
    wheel.add(bar);
    const b = a + Math.PI / N,
      grip = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 6), RED);
    grip.position.set(Math.cos(b) * (R + 0.02), Math.sin(b) * (R + 0.02), WW / 2 + 0.1);
    grip.castShadow = true;
    wheel.add(grip);
  }
  S.glue(wheel);
  const wheelHit = touch(new THREE.CircleGeometry(R + 0.16, 24), wheel);
  wheelHit.position.z = WW / 2 + 0.2;
  // its axle, into the house's wall
  {
    const ax = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.6, 7), P(STONE.dark));
    ax.rotation.x = Math.PI / 2;
    ax.position.set(WX, WY, 6.1);
    root.add(ax);
  }
  // the buckets: each hangs from its bar, whatever the wheel does
  const PAIL = paper('#d9b27f', { side: THREE.DoubleSide }),
    pails = Array.from({ length: N }, (_, i) => {
      const g = new THREE.Group(),
        body = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.3, 10, 1, true), PAIL),
        hoop = new THREE.Mesh(new THREE.CylinderGeometry(0.193, 0.18, 0.06, 10, 1, true), P('#8a6a48')),
        base = new THREE.Mesh(new THREE.CircleGeometry(0.15, 10), PAIL),
        water = new THREE.Group(),
        top = new THREE.Mesh(new THREE.CircleGeometry(0.185, 12), paper(WATER.mid)),
        hump = card(
          [
            [-0.18, -0.03],
            [0.18, -0.03],
            [0.15, 0.05],
            [0.07, 0.035],
            [0, 0.07],
            [-0.08, 0.035],
            [-0.14, 0.055]
          ],
          0.02,
          paper(WATER.light),
          whiteEdge
        );
      body.position.y = -0.27;
      hoop.position.y = -0.26;
      base.rotation.x = Math.PI / 2;
      base.position.y = -0.42;
      top.rotation.x = -Math.PI / 2;
      top.position.y = -0.13;
      hump.position.set(0, -0.12, 0.05);
      water.add(top, hump);
      for (const s of [-1, 1]) {
        const l = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.23, 0.022), P('#8a6a48'));
        l.position.set(s * 0.095, -0.06, 0);
        l.rotation.z = s * 1.0;
        g.add(l);
      }
      body.castShadow = true;
      g.add(body, hoop, base, water);
      g.userData.live = g.userData.walkIn = true;
      root.add(g);
      // (the ones on their way up are full from the start: the first push already brings water)
      return { g, water, full: Math.cos(0.2 + (i / N) * Math.PI * 2) > -0.35 ? 1 : 0, tilt: 0, sway: 0, i };
    });

  /* ---------------- the trough from the wheel's top to the tub ---------------- */
  const T0 = [WX - 0.72, 1.76, WZ - WW / 2 - 0.22],
    T1 = [TX + TW / 2 - 0.12, 1.64, TZ - 0.02];
  {
    const l = Math.hypot(T1[0] - T0[0], T1[2] - T0[2]),
      nx = ((T1[2] - T0[2]) / l) * 0.17,
      nz = (-(T1[0] - T0[0]) / l) * 0.17,
      off = (p, s, dy) => [p[0] + nx * s, p[1] + dy, p[2] + nz * s];
    beam(T0, T1, 0.34, 0.05, WOOD);
    // (its near side is low: the water in it is to be seen)
    for (const s of [-1, 1]) {
      const near = nz * s > 0;
      beam(off(T0, s, near ? 0.03 : 0.08), off(T1, s, near ? 0.03 : 0.08), 0.045, near ? 0.09 : 0.2, near ? PLANK : WOOD2);
    }
    // (a bracket out of the house's wall carries it by the wheel, the tub's side at the other end)
    beam([T0[0] - 0.1, T0[1] - 0.07, 5.35], [T0[0] - 0.1, T0[1] - 0.07, T0[2] + 0.14], 0.09, 0.08, WOOD2);
    beam([T0[0] - 0.1, 1.25, 5.35], [T0[0] - 0.1, T0[1] - 0.1, T0[2] - 0.1], 0.07, 0.07, WOOD2);
  }

  /* ---------------- a landing stage by the wheel, where she stands to turn it ---------------- */
  const STAGE = MILL_STAGE;
  for (let i = 0; i < 6; i++)
    box(STAGE[2] - STAGE[0], 0.07, 0.262, i % 2 ? '#c9a878' : '#bd9a6a', (STAGE[0] + STAGE[2]) / 2, 0.03, STAGE[1] + 0.14 + i * 0.275);
  for (const x of [STAGE[0] + 0.1, STAGE[2] - 0.1]) box(0.11, 0.5, 0.11, WOOD2, x, -0.47, STAGE[1] + 0.12);

  /* ---------------- the water on its way ---------------- */
  const tip = ribbon(root, { w: 0.2, seed: 3, speed: 3.4, slivers: 3 }),
    run = ribbon(root, { w: 0.25, seed: 4, speed: 1.5, slivers: 7, flat: true }),
    fall = ribbon(root, { w: 0.24, seed: 5, speed: 2.1, slivers: 6 }),
    jet = ribbon(root, { w: 0.17, seed: 6, speed: 2, slivers: 7, foam: true, splash: 1.7 }),
    over = ribbon(root, { w: 0.34, seed: 7, speed: 1.3, slivers: 7, foam: true });

  /* ---------------- what it does ---------------- */
  // a, w: the wheel; gut: what runs in the trough; c: how far the cork is in; squirt: how hard it spouts
  let a = 0.2,
    w = 0,
    gut = 0,
    c = 0,
    cGoal = 0,
    corkDrag = null,
    corkSway = 0,
    corkSwayV = 0,
    squirt = 0,
    brim = 0,
    tipping = null,
    lastTip = 0,
    changed = 0,
    idle = 0,
    glint = 0,
    nudge = 0,
    tick0 = 0,
    creakAt = 0,
    lonely = 14,
    told = 0,
    steps = 0;
  const ball = paperBall(0.21),
    ballHit = touch(new THREE.SphereGeometry(0.42, 8, 6), ball),
    BR = 0.21 * BIG,
    // where it floats: x, y and how fast
    b = { x: TX - 0.2, y: TF + BR, vx: 0, vy: 0, r: 0 },
    stuck = () => !had('kk-bal') && !stage.is.boog();
  root.add(ball);
  const inValley = () => S.where() === 'kasteel' && !S.flying(),
    atMill = () => inValley() && !S.playing() && near(-15.4, 8.2, 5.8),
    /** the water carries it up to the brim: there she can take it */
    ripe = () => place === 'tub' && tub.level > 0.88;
  // where it is: 'tub', 'arms' (she carries it), 'rest' (on the stump), 'fly', 'dragon'
  let place = stuck() ? 'tub' : stage.is.boog() ? 'dragon' : 'rest',
    fly = null,
    carried = 0;
  const REST = [-11.7, 0.36, 8.5];
  {
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.16, 9), P(WOOD));
    st.position.set(REST[0], 0.08, REST[2]);
    st.castShadow = st.receiveShadow = true;
    root.add(st);
    S.solid({ x: REST[0], z: REST[2], r: 0.24 });
  }
  const STAND = [STAGE[0] + 0.14, 7.5];
  const reach = x => {
    // (her hand goes to it, for as long as a finger holds something)
    if (girl.walking) return;
    if (girl.poseName !== 'up') girl.poseName = 'up';
    if (girl.views.side) girl.view = 'side';
    girl.face = OX + x > girl.x ? 1 : -1;
  };
  // (after a push her hand stays at the wheel for a moment, also when she has only just come to it)
  let armT = 0;
  const done = () => {
    if (girl.poseName === 'up') girl.poseName = null;
  };
  /** she goes and stands by the wheel, over the planks too. What the finger did has happened already: nothing waits for her */
  const come = () => {
    if (inValley() && !S.playing() && !near(...STAND, 0.7))
      S.walkThen(STAND[0] + OX, STAND[1] + OZ, () => (armT = Math.max(armT, 0.7)), 0.4);
  };
  /** and on the dragon's side of the stream: to the tub, for the cork and the ball in it */
  const toTub = () => {
    if (inValley() && !S.playing() && girl.x - OX < -17.2 && !near(-18.35, 8.05, 0.8))
      S.walkThen(-18.35 + OX, 8.05 + OZ, () => {}, 0.4);
  };
  const V3 = (x, y, z) => new THREE.Vector3(x + OX, y, z + OZ);

  // the wheel: it goes round with the finger, and runs on when let go; a tap is a good push
  {
    let last = null,
      t0 = 0,
      turned = 0,
      since = 0;
    const ang = (cx, cy) => {
      const p = S.fingerAt(cx, cy, V3(WX, WY, WZ + 0.4));
      return p ? Math.atan2(p.y - WY, p.x - OX - WX) : null;
    };
    const push = () => {
      w = clamp(w + 2.7, -3.4, 3.4);
      armT = 0.7;
      changed = 1;
      sfx.hinge();
    };
    S.drag(wheelHit, {
      start(cx, cy) {
        if (!atMill()) return false;
        last = ang(cx, cy);
        t0 = since = time;
        turned = 0;
        come();
        reach(WX);
      },
      move(cx, cy) {
        const n = ang(cx, cy);
        if (n === null || last === null) return;
        let d = n - last;
        if (d > Math.PI) d -= 6.2832;
        if (d < -Math.PI) d += 6.2832;
        last = n;
        turned += Math.abs(d);
        changed = 1;
        reach(WX);
        d = clamp(d, -0.5, 0.5);
        a += d;
        w = clamp(d / Math.max(0.016, time - t0), -3.4, 3.4);
        t0 = time;
      },
      end() {
        done();
        idle = 0;
        if (turned < 0.12 && time - since < 0.6) push();
      },
      cancel: done
    });
    // (from further off: she comes to it, and it has its push. Close by the finger above has done it already)
    S.tap(wheelHit, () => {
      if (!inValley() || S.playing() || atMill()) return;
      come();
      push();
    });
  }

  // the cork: a tap puts it in or pulls it out; or she drags it there herself
  const plug = [MOUTH[0] - 0.02, MOUTH[1], MOUTH[2] + 0.05],
    hang = () => [
      NAIL[0] + Math.sin(corkSway) * CORD,
      NAIL[1] - Math.cos(corkSway) * CORD,
      NAIL[2] + 0.06
    ];
  const setCork = v => {
    if (cGoal === v) return;
    cGoal = v;
    changed = 1;
    if (!v) {
      sfx.pop();
      if (tub.level > HOLE) {
        sfx.splash(0.5);
        drops(...MOUTH, 8, 1.8);
      }
    }
  };
  {
    let far = 0,
      from = null;
    S.drag(corkHit, {
      start(cx, cy) {
        if (!atMill()) return false;
        from = [cx, cy];
        far = 0;
        toTub();
        reach(HX);
      },
      move(cx, cy) {
        far = Math.max(far, Math.hypot(cx - from[0], cy - from[1]));
        if (far < 8) return;
        const p = S.fingerAt(cx, cy, V3(...plug));
        if (!p) return;
        reach(HX);
        changed = 1;
        // (as far as its cord reaches)
        const dx = p.x - OX - NAIL[0],
          dy = p.y - NAIL[1],
          l = Math.max(1, Math.hypot(dx, dy) / (CORD * 1.35));
        const to = [NAIL[0] + dx / l, NAIL[1] + dy / l, plug[2] + 0.05];
        // (in the hole it sticks, till she has pulled it well away)
        if (cGoal && Math.hypot(to[0] - plug[0], to[1] - plug[1]) < 0.34) return;
        setCork(0);
        c = 0;
        corkDrag = to;
      },
      end() {
        done();
        idle = 0;
        if (corkDrag) {
          const by = Math.hypot(corkDrag[0] - plug[0], corkDrag[1] - plug[1]);
          corkSway = Math.atan2(corkDrag[0] - NAIL[0], NAIL[1] - corkDrag[1]);
          corkSwayV = 0;
          corkDrag = null;
          if (by < 0.32) {
            setCork(1);
            c = 0.8;
          } else c = 0;
        } else if (far < 8) setCork(cGoal ? 0 : 1);
      },
      cancel() {
        corkDrag = null;
        done();
      }
    });
    S.tap(corkHit, () => {
      if (!inValley() || S.playing() || atMill()) return;
      toTub();
      setCork(cGoal ? 0 : 1);
    });
  }

  // the ball in the tub: a knock on the glass makes it hop; floating at the brim it is hers
  const knockGlass = () => {
    if (!inValley() || S.playing()) return;
    changed = 1;
    if (ripe()) return free();
    toTub();
    sfx.knock();
    b.vy += 1.1;
    b.vx += b.x > TX ? -0.5 : 0.5;
    if (tub.level > 0.05) {
      tub.push(b.x, -0.9);
      for (let i = 0; i < 3; i++) tub.bubble(b.x + (i - 1) * 0.12, 0.5);
    }
    if (place === 'tub') f.hopV = 1.5;
  };
  S.tap(tubHit, knockGlass);
  S.tap(ballHit, () => {
    if (place === 'arms') return offer();
    if (place === 'rest') {
      if (!S.playing()) S.walkThen(REST[0] + OX, REST[2] + OZ + 0.5, take, 0.5);
    } else if (place === 'dragon') (claim && claim()) || toss();
    else if (place === 'tub') knockGlass();
  });
  const flyTo = (to, secs, then, high = 0.8) => {
    fly = { t: 0, secs, to, then, high, from: [ball.position.x, ball.position.y, ball.position.z] };
    place = 'fly';
  };
  const hands = () => {
    const h = S.hand();
    return [h.x - OX + girl.face * 0.08, h.y + 0.08, h.z - OZ + 0.1];
  };
  /** out it comes, with a splash, and into her arms */
  function free() {
    done();
    had('kk-bal', true);
    sfx.boing();
    sfx.splash(0.6);
    drops(b.x, b.y + 0.1, TZ + 0.3, 14, 2.6);
    tub.push(b.x, -2.4, 0.2);
    girl.face = OX + b.x > girl.x ? 1 : -1;
    flyTo(hands, 1.15, () => {
      sfx.chime();
      girl.hopV = 2.4;
      place = 'arms';
      carried = 0;
      if (girl.views.front) girl.view = 'front';
      comeOver();
    }, 1.1);
  }
  function take() {
    if (place !== 'rest') return;
    sfx.hop();
    flyTo(hands, 0.45, () => {
      place = 'arms';
      carried = 0;
      if (girl.views.front) girl.view = 'front';
      comeOver();
    });
  }
  // the dragon sees it in her arms: over he comes, on his little wings
  let hither = null;
  function comeOver() {
    if (Math.hypot(f.x - girl.x, f.z - girl.z) < 1.9) return;
    const x = girl.x - OX;
    for (const [dx, z] of [
      [-1.25, 8.95],
      [1.25, 8.95],
      [-1.25, 9.7],
      [1.25, 9.7],
      [-1.25, girl.z - OZ + 0.3],
      [1.25, girl.z - OZ + 0.3]
    ]) {
      const h = S.heightAt(x + dx + OX, z + OZ);
      if (h === null || !S.land(x + dx + OX, z + OZ) || !S.free(x + dx + OX, z + OZ, h)) continue;
      hither = { t: -0.55, from: [f.x, f.y || 0, f.z], to: [x + dx + OX, h, z + OZ] };
      hither.secs = 0.7 + Math.hypot(hither.to[0] - f.x, hither.to[2] - f.z) / 3.6;
      f.hopV = 2.6;
      sfx.peep();
      return;
    }
  }

  /** the machine, a frame of it */
  const machine = dt => {
    if (armT > 0) {
      armT -= dt;
      if (armT <= 0 || S.playing() || (place !== 'tub' && place !== 'dragon')) {
        armT = 0;
        done();
      } else reach(WX);
    }
    /* the wheel, and what its buckets do */
    w *= Math.exp(-dt * (Math.abs(w) < 0.4 ? 1.7 : 0.75));
    if (Math.abs(w) < 0.02) w = 0;
    a += w * dt;
    nudge *= Math.exp(-dt * 1.4);
    wheel.rotation.z = a + Math.sin(time * 5) * 0.045 * nudge;
    if (Math.abs(w) > 0.8 && time - creakAt > 1.5) {
      creakAt = time;
      sfx.hinge();
    }
    let pours = null;
    for (const p of pails) {
      const an = norm(wheel.rotation.z + (p.i / N) * Math.PI * 2),
        x = WX + Math.cos(an) * R,
        y = WY + Math.sin(an) * R;
      // through the stream it fills
      if (y - 0.16 < STREAM_Y) {
        if (p.full < 0.5 && Math.abs(w) > 0.15 && inValley() && near(-15.4, 8.2, 9)) drops(x, STREAM_Y + 0.05, WZ + 0.25, 3, 1.1);
        p.full = 1;
      }
      // at the top a peg tips it over, towards the trough
      const d = Math.abs(an - TIP),
        want = d < 0.5 ? 1.75 * smooth(clamp((0.5 - d) / 0.26, 0, 1)) : 0;
      p.tilt += (want - p.tilt) * Math.min(1, dt * 13);
      p.sway += ((want ? 0 : -w * 0.1 + Math.sin(time * 1.6 + p.i) * 0.03) - p.sway) * Math.min(1, dt * 5);
      p.g.position.set(x, y, WZ);
      p.g.rotation.z = p.tilt + p.sway;
      if (p.tilt > 0.95 && p.full > 0) {
        const out = Math.min(p.full, dt * 3.6);
        p.full -= out;
        gut += out * SCOOP;
        pours = p;
      }
      p.water.visible = p.full > 0.12;
      p.water.position.y = -0.2 * (1 - p.full);
      p.water.scale.setScalar(0.8 + 0.2 * p.full);
    }
    if (pours) {
      tipping = [pours.g.position.x - 0.13, pours.g.position.y - 0.02];
      lastTip = time;
    }
    if (tipping)
      tip.step(dt, !!pours && time - lastTip < 0.05, u => [
        tipping[0] - 0.42 * u,
        tipping[1] + 0.1 * u + (T0[1] - 0.02 - tipping[1]) * u * u,
        WZ - 0.12 + (T0[2] - WZ + 0.12) * u
      ]);
    /* down the trough, into the tub */
    const sx = tipping ? clamp(tipping[0] - 0.42, T1[0] + 0.5, T0[0]) : T0[0],
      s0 = (sx - T0[0]) / (T1[0] - T0[0]),
      full = clamp(0.5 + gut * 9, 0.5, 1.1);
    run.step(
      dt,
      gut > 0.0015,
      u => {
        const k = s0 + (1 - s0) * u;
        return [T0[0] + (T1[0] - T0[0]) * k, T0[1] + (T1[1] - T0[1]) * k + 0.1, T0[2] + (T1[2] - T0[2]) * k];
      },
      full
    );
    const landX = TX + 0.22,
      was = fall.lands;
    fall.step(
      dt,
      run.lands,
      u => [
        T1[0] - 0.02 + (landX - T1[0]) * u,
        T1[1] + 0.05 + (tub.top() - T1[1] - 0.05) * u * (0.25 + 0.75 * u),
        T1[2] + 0.1 * u
      ],
      full
    );
    if (fall.lands) {
      if (!was && near(-15.4, 8.2, 8)) sfx.splash(0.35);
      const q = Math.min(gut, dt * Math.max(0.05, gut * 3.2));
      gut -= q;
      tub.level += q;
      tub.push(landX, -dt * 24 * (0.7 + 0.5 * Math.sin(time * 19)), 0.1);
      if (Math.random() < dt * 9) tub.bubble(landX + (Math.random() - 0.5) * 0.3, 0.25 + Math.random() * 0.4);
      if (Math.random() < dt * 7) drops(landX, tub.top() + 0.05, TZ + 0.2, 1, 1.1);
    }
    /* the cork */
    if (!corkDrag) {
      const c0 = c;
      c += clamp(cGoal - c, -dt * 5, dt * 3.4);
      if (c >= 1 && c0 < 1) {
        sfx.bonk(0.7, 1.4);
        if (tub.level > HOLE - 0.02) drops(...MOUTH, 6, 1.4);
      }
    }
    // (loose it hangs on its cord, and the squirting water makes it swing)
    corkSwayV += (-corkSway * 15 - corkSwayV * 0.9 + Math.sin(time * 9) * squirt * 5) * dt;
    corkSway += corkSwayV * dt;
    const h = hang(),
      e = smooth(c),
      cp = corkDrag || [0, 1, 2].map(i => h[i] + (plug[i] - h[i]) * e + (i === 2 ? Math.sin(e * Math.PI) * 0.16 : 0));
    // (in the hole it holds the water back, and trembles a little)
    const tremble = c >= 1 && tub.level > HOLE ? Math.sin(time * 31) * 0.004 : 0;
    cork.position.set(cp[0] + tremble, cp[1], cp[2]);
    cork.rotation.set(0, 0.62 * e, corkDrag ? 0 : corkSway * (1 - e));
    {
      const dx = cp[0] - NAIL[0],
        dy = cp[1] + 0.1 - NAIL[1],
        l = Math.hypot(dx, dy);
      cord.position.set(NAIL[0] + dx / 2, NAIL[1] + dy / 2, (NAIL[2] + cp[2]) / 2);
      cord.rotation.z = Math.atan2(-dx, dy);
      cord.scale.y = l;
    }
    /* out of the hole */
    const open = c < 0.9,
      head = tub.level - HOLE;
    if (open && head > 0) tub.level -= Math.min(head, head * 2.6 * dt);
    squirt +=
      ((open && head > 0.002 ? clamp(0.55 + head * 9, 0, 1.15) : 0) - squirt) * Math.min(1, dt * (open ? (head > 0.002 ? 6 : 0.9) : 14));
    const far = Math.pow(clamp(squirt, 0, 1.2), 0.8);
    jet.step(
      dt,
      squirt > 0.16,
      u => {
        const T = 0.58 * u;
        return [
          MOUTH[0] + 1.1 * far * T,
          Math.max(STREAM_Y, MOUTH[1] + 0.35 * far * T - ((MOUTH[1] - STREAM_Y + 0.35 * far * 0.58) / (0.58 * 0.58)) * T * T),
          MOUTH[2] + 0.75 * far * T
        ];
      },
      0.45 + 0.65 * far
    );
    /* and over the rim, when there is no more room */
    if (tub.level >= 0.995 && fall.lands) brim = 0.5;
    brim = Math.max(0, brim - dt);
    over.step(dt, brim > 0, u => [
      TX + 0.12,
      TF + TH + 0.02 + (STREAM_Y + 0.12 - TF - TH) * Math.max(0, (u - 0.06) / 0.94),
      FRONT - 0.06 + 0.17 * Math.min(1, u / 0.08)
    ]);
    tub.step(dt);
    sound(dt);
  };
  // the water is heard only close by, and never louder for being looked at longer
  let blubAt = 0;
  const sound = () => {
    if (!inValley() || !near(-15.4, 8.2, 7) || time - blubAt < 0.42) return;
    if (squirt > 0.3 || fall.lands || run.on) {
      blubAt = time;
      sfx.splash(squirt > 0.3 ? 0.13 : 0.08);
    }
  };
  /** the ball on the water: it floats, rocks on the waves and bumps against the sides */
  const floats = dt => {
    const n = Math.max(1, Math.ceil(dt / 0.012)),
      h = dt / n;
    for (let i = 0; i < n; i++) {
      const deep = clamp((tub.at(b.x) - (b.y - BR)) / (2 * BR), 0, 1);
      b.vy += (-7 + deep * 13 - b.vy * (0.6 + deep * 5)) * h;
      // (it keeps to the dragon's side, clear of the spout)
      b.vx += (-tub.slope(b.x) * 2.4 * deep + (TX - 0.3 - b.x) * 4 * deep - b.vx * (0.5 + deep * 0.8)) * h;
      b.y += b.vy * h;
      b.x += b.vx * h;
      if (b.y < TF + BR) {
        b.y = TF + BR;
        b.vy = Math.abs(b.vy) > 0.5 ? -b.vy * 0.35 : 0;
        b.vx *= 1 - 3 * h;
      }
      const side = TW / 2 - BR - 0.02;
      if (Math.abs(b.x - TX) > side) {
        b.x = TX + Math.sign(b.x - TX) * side;
        b.vx *= -0.5;
      }
      b.r -= (b.vx * h) / BR;
    }
    ball.position.set(b.x, b.y, TZ + 0.06);
    ball.rotation.set(0.3, 0.4, b.r);
  };

  /* ---------------- the dragon: beside the tub, his nose to the glass ---------------- */
  const HOME = [-18.72, 6.95];
  const d0 = dragon(S, HOME[0], HOME[1]),
    f = d0.f,
    act0 = f.act,
    fire = f.onTap,
    droom = bubbleOver(S, 'draakdroom', DROOM, 0, 1.75, 0.95);
  // smoke rings: they rise and widen, and pop at a touch
  const rings = Array.from({ length: 4 }, (_, i) => {
    const m = card(circlePts(0.2, 300 + i, 18), 0.03, P('#e3ddd6'), whiteEdge, [
        circlePts(0.115, 310 + i, 16).reverse()
      ]),
      g = new THREE.Group(),
      hit = touch(new THREE.CircleGeometry(0.34, 10), g);
    m.castShadow = false;
    hit.position.z = 0.05;
    g.add(m);
    g.userData.live = true;
    g.visible = false;
    root.add(g);
    const o = { g, t: -1, x: 0, y: 0, z: 0, dir: 1, ph: i };
    S.tap(g, () => {
      if (o.t < 0) return;
      o.t = -1;
      g.visible = false;
      popped++;
      sfx.pop();
      S.confetti(
        g.position.x + OX,
        g.position.y,
        g.position.z + OZ,
        ['#e3ddd6', '#f6efe2', '#d3cbd8'],
        10,
        S.circleGeo,
        1.2,
        true
      );
    });
    return o;
  });
  let popped = 0,
    nextRing = 2.5,
    sneezing = -1,
    sneezed = false,
    tossT = -1,
    lastSeen = false,
    seenAt = 0;
  const puff = () => {
    const o = rings.find(r => r.t < 0);
    if (!o) return;
    o.t = 0;
    o.x = f.x - OX + f.face * 0.42;
    o.y = f.y + 0.55;
    o.z = f.z - OZ + 0.06;
    o.dir = f.face;
    o.g.visible = true;
  };
  const sneeze = () => {
    if (sneezing >= 0) return;
    sneezing = 0;
    sneezed = false;
    sfx.sniff();
  };
  const toss = () => {
    if (tossT >= 0) return;
    tossT = 0;
    sfx.hop();
    f.hopV = 1.8;
  };
  let taps = 0;
  const offer = () => {
    if (film || S.playing()) return;
    if (Math.hypot(f.x - girl.x, f.z - girl.z) < 2.3) return home();
    S.walkThen(f.x + (girl.x < f.x ? -1.1 : 1.1), f.z + 0.35, () => place === 'arms' && !film && home(), 0.8);
  };
  // (`claim`: the court's lion may have a use for his ball, leeuw.js; it says whether it took the tap)
  let claim = null;
  f.onTap = () => {
    if (place === 'lent') return void (f.hopV = 2);
    // (she has it in her arms: a tap on him gives it to him)
    if (place === 'arms') return offer();
    if (place !== 'dragon') return sneeze();
    if (claim && claim()) return;
    // his ball, and his fire, turn and turn about
    if (taps++ % 2) toss();
    else {
      fire();
      puff();
    }
  };
  f.act = tick => {
    act0(tick);
    if (film) f.setFrame(film.frame ?? 0);
    else if (sneezing >= 0) f.setFrame(sneezed ? 1 : 0);
    // (he does not sleep as long as his ball is not his)
    else if (place !== 'dragon' && place !== 'lent') f.setFrame(0);
  };
  const draak = befriend(S, d0, {
    speed: 2.3,
    hop: 1.3,
    gap: 1.5,
    // (with his ball back he goes along with her wherever she goes on the island, after a reload too)
    isFriend: () => place === 'dragon' && !film,
    flies: true,
    // (till then he stays by the tub)
    byTap: false,
    hello: () => sfx.chime()
  });

  /* ---------------- the ball comes home, and the fire with it ---------------- */
  const flames = Array.from({ length: 15 }, (_, i) => {
    const s = 0.17 + i * 0.03,
      m = card(
        [
          [-s * 0.6, -s * 0.5],
          [0, -s * 0.85],
          [s * 0.6, -s * 0.5],
          [s * 0.62, s * 0.2],
          [s * 0.25, s * 0.55],
          [0, s * 1.25],
          [-s * 0.3, s * 0.5],
          [-s * 0.62, s * 0.2]
        ],
        0.03,
        paper(i % 3 === 1 ? '#f2cf5b' : i % 3 ? '#e2803e' : '#efa24c', {
          extra: { emissive: i % 3 === 1 ? '#f2cf5b' : '#e2803e', emissiveIntensity: 0.55 }
        }),
        whiteEdge
      );
    m.castShadow = false;
    m.visible = false;
    m.userData.live = true;
    root.add(m);
    return m;
  });
  const SPOT = [-10.7, 8.5],
    LANTERN = archGate.lantern; // () => [x, y, z] in the set's measure
  let film = null;
  const home = () => {
    if (film || S.playing()) return;
    const fx = f.x - OX,
      fz = f.z - OZ;
    hither = null;
    f.floatY = undefined;
    film = { t: 0, frame: 0, part: 0, from: null };
    droom.hide();
    sneezing = -1;
    girl.face = f.x > girl.x ? 1 : -1;
    f.face = -girl.face;
    f.walking = false;
    const scene = {
      rate: 1.1,
      look: [(girl.x + f.x) / 2, (girl.z + f.z) / 2],
      // (no black bars: the gate and the lantern over it need the whole height of the picture)
      shot: { span: 8.4, tall: 5.4, rise: 0.2, riseTall: 0.32, ly: 0.35, fx: 1, fz: 1, dof: 0.8, range: 1.6 },
      step(dt) {
        const q0 = film,
          t0 = q0.t,
          t = (q0.t += dt),
          at = s => t0 < s && t >= s;
        if (girl.poseName === 'hold' && t > 0.9) girl.poseName = null;
        // she holds it out, it goes to him, and he cannot believe it
        if (at(0.5))
          flyTo(
            () => [f.x - OX + f.face * 0.5, f.y + 0.2, f.z - OZ + 0.12],
            0.6,
            () => (place = 'dragon'),
            0.5
          );
        if (at(1.2) || at(1.75) || at(2.25)) {
          f.hopV = 2.6;
          sfx.peep();
        }
        if (at(1.3)) S.confetti(f.x, f.y + 0.7, f.z, ['#f4a6c4', '#f8dde4', '#e98f8f'], 10, S.heartGeo, 2);
        // on his little wings to the arch; the picture goes along
        const T1 = 2.9,
          D = Math.max(1.3, Math.hypot(SPOT[0] - fx, SPOT[1] - fz) / 3.4),
          T2 = T1 + D;
        if (t > T1 && t < T2 + 0.3) {
          const u = clamp((t - T1) / D, 0, 1),
            e = smooth(u);
          f.x = OX + fx + (SPOT[0] - fx) * e;
          f.z = OZ + fz + (SPOT[1] - fz) * e;
          f.floatY = f.y = 0.02 + Math.sin(u * Math.PI) * 0.95;
          if (Math.abs(SPOT[0] - fx) > 0.2) f.face = Math.sign(SPOT[0] - fx);
          if (Math.floor(t * 5) !== Math.floor(t0 * 5)) sfx.flutter ? sfx.flutter() : 0;
          if (u >= 1) {
            f.floatY = undefined;
            f.face = 1;
          }
        }
        if (t > T1) {
          // flame, rope and gate in one picture
          scene.rate = 0.9;
          scene.look = [OX - 10.9, OZ + 7.4];
          scene.shot = {
            span: 13.6,
            tall: 10.5,
            rise: 0.12,
            riseTall: 0.24,
            ly: 1.8,
            fx: 1,
            fz: 1,
            dof: 0.35,
            range: 5
          };
          girl.face = OX - 10.5 > girl.x ? 1 : -1;
        }
        // a deep breath
        const T3 = T2 + 1.3;
        if (at(T3 - 0.75)) sfx.sniff();
        f.lean = t > T3 - 0.8 && t < T3 ? -0.16 * smooth((t - T3 + 0.8) / 0.8) : t >= T3 && t < T3 + 1.9 ? 0.1 : 0;
        q0.frame = t >= T3 && t < T3 + 1.9 ? 2 : 0;
        if (at(T3)) {
          sfx.whoosh();
          sfx.rumble ? sfx.rumble() : 0;
        }
        const jet = t >= T3 && t < T3 + 1.9 ? Math.min(1, (t - T3) / 0.5) * Math.min(1, (T3 + 1.9 - t) / 0.35) : 0,
          L = LANTERN(),
          mx = f.x - OX + 0.3,
          my = f.y + 0.5,
          mz = f.z - OZ + 0.08;
        flames.forEach((m, i) => {
          const u = ((i + 1) / flames.length) * Math.min(1, jet * 1.15);
          m.visible = jet > 0.03 && (i + 1) / flames.length <= Math.max(0.1, jet);
          if (!m.visible) return;
          // (an arc: up out of his mouth, and over into the lantern's open foot)
          m.position.set(
            mx + (L[0] - mx) * u,
            my + (L[1] - 0.05 - my) * (u * 0.8 + u * u * 0.2) + Math.sin(u * 3.14) * 0.22,
            mz + (L[2] + 0.1 - mz) * u + 0.02 * (i % 2)
          );
          m.rotation.z = -0.5 + Math.sin(t * 22 + i * 1.7) * 0.22;
          m.scale.setScalar((0.8 + Math.sin(t * 27 + i * 2.3) * 0.18) * (0.6 + 0.4 * jet));
        });
        if (at(T3 + 0.75)) {
          archGate.light();
          sfx.chime();
          S.confetti(L[0] + OX, L[1] + 0.4, L[2] + OZ, ['#f2cf5b', '#efa24c', '#fbf5ea'], 14, S.starGeo, 1.8);
        }
        // the lantern warms, and up it goes with the gate
        if (at(T3 + 2.6)) {
          stage.earn('boog');
          sfx.door();
        }
        if (at(T3 + 4.2)) sfx.squeak();
        // the picture climbs with the lantern and on, over the wall: far off a castle stands on the clouds. A while to look,
        // and it comes down again
        const VIEW = T3 + 3.0;
        if (t > VIEW) {
          const k = smooth(clamp((t - VIEW) / 3.6, 0, 1)) * (1 - smooth(clamp((t - VIEW - 6.6) / 3, 0, 1))),
            mix = (a, b) => a + (b - a) * k;
          scene.rate = 4;
          scene.look = [OX + mix(-10.9, -4.6), OZ + 7.4];
          scene.shot = {
            span: mix(13.6, 16),
            tall: mix(10.5, 12.5),
            rise: mix(0.12, 0.05),
            riseTall: mix(0.24, 0.1),
            ly: mix(1.8, 5.3),
            fx: 1,
            fz: 1,
            dof: mix(0.35, 0.05),
            range: mix(5, 30)
          };
        }
        if (at(VIEW + 3.1)) sfx.song('fanfare', 'harp');
        if (at(VIEW + 9.4)) {
          f.hopV = 3;
          girl.hopV = 2.4;
          sfx.chime();
        }
        if (t > VIEW + 10.8) {
          film = null;
          f.lean = 0;
          for (const m of flames) m.visible = false;
          S.stopPlay();
        }
      }
    };
    S.play(scene);
  };

  /* ---------------- the little cave behind the lower falls ---------------- */
  const FX = -12.35,
    lower = [
      fallsDown(root, FX - 0.24, 5.56, KK.LAKE + 0.08, STREAM_Y, 0.5, 31),
      fallsDown(root, FX + 0.24, 5.56, KK.LAKE + 0.08, STREAM_Y, 0.5, 32)
    ],
    hole = card(
      [
        [-0.32, 0],
        [0.32, 0],
        [0.32, 0.26],
        [0.2, 0.46],
        [0, 0.54],
        [-0.2, 0.46],
        [-0.32, 0.26]
      ],
      0.03,
      paper('#5c4a50', { extra: { emissive: '#e8a65a', emissiveIntensity: 0.22 } }),
      P(STONE.cope)
    );
  hole.position.set(FX, STREAM_Y + 0.06, 5.44);
  root.add(hole);
  const muis = S.figure('molenmuis', MUIS);
  muis.x = OX + FX;
  muis.z = OZ + 5.47;
  muis.floatY = muis.y = STREAM_Y + 0.05;
  muis.g.visible = false;
  muis.with = f;
  let part = 0,
    partGoal = 0,
    partT = 0,
    visits = 0;
  const openFalls = () => {
    if (partGoal) return;
    partGoal = 1;
    partT = 0;
    visits++;
    sfx.splash(0.4);
    drops(FX, 0.3, 5.7, 8, 1.8);
  };
  for (const l of lower) S.tap(l.g, openFalls, 'watervalletje');
  S.tap(hole, openFalls);
  // (tapped it goes for a walk: castle-jokes.js. The falls stay aside as long as it is out)
  const wandel = millMouse(S, {
    f: muis,
    ox: OX,
    oz: OZ,
    cave: [FX, STREAM_Y + 0.05, 5.47],
    sack: [-13.12, KK.LAKE + 0.4, 5.2],
    sill: [-13.96, 1.08, 5.6],
    pane: [-13.96, 1.42, 5.5],
    splash: () => drops(FX, 0.3, 5.7, 12, 2.2)
  });
  muis.onTap = () => {
    if (!film) wandel.tap();
  };
  muis.act = () => wandel.busy() || muis.setFrame(partT > 1.2 && partT % 1.7 < 0.16 ? 1 : 0);

  /* ---------------- things that float by ---------------- */
  const WAY = [
      [-12.2, STREAM_Y, 6.6],
      [-12.9, STREAM_Y, 7.55],
      [-14.2, STREAM_Y, 7.78],
      [-15.5, STREAM_Y, 7.78],
      [-16.7, STREAM_Y, 7.9],
      [-17.3, STREAM_Y, 8.9],
      [-17.35, STREAM_Y, 10],
      [-17.2, STREAM_Y, 11.6],
      [-17.1, STREAM_Y, 13.6],
      [-17.1, STREAM_Y - 0.1, 14.4],
      [-17.1, -0.62, 15.2],
      [-17.4, -0.62, 20]
    ],
    boot = paperBoat(S, {
      bank: [-15.7, 0.03, 9.0],
      // (from the west side of the landing stage on)
      path: [[-16.1, STREAM_Y, 8.1], ...WAY.slice(4)],
      under: [
        [
          [-18.9, 9.4],
          [-15.9, 9.4],
          [-15.9, 10.6],
          [-18.9, 10.6]
        ]
      ],
      sea: -0.62
    });
  // (leaves on the water: they show which way it goes)
  const lens = [0];
  for (let i = 1; i < 9; i++) lens.push(lens[i - 1] + Math.hypot(WAY[i][0] - WAY[i - 1][0], WAY[i][2] - WAY[i - 1][2]));
  const along = d => {
    let i = 1;
    while (i < 8 && lens[i] < d) i++;
    const u = clamp((d - lens[i - 1]) / (lens[i] - lens[i - 1]), 0, 1);
    return [0, 1, 2].map(k => WAY[i - 1][k] + (WAY[i][k] - WAY[i - 1][k]) * u);
  };
  const leaves = [0, 1, 2, 3, 4].map(i => {
    const m = card(
      [
        [-0.15, 0],
        [-0.05, -0.06],
        [0.07, -0.05],
        [0.17, 0],
        [0.07, 0.06],
        [-0.05, 0.06]
      ],
      0.015,
      P(['#e8b96a', '#d98f6a', '#a9c178', '#efcf7a', '#dba6a0'][i]),
      whiteEdge
    );
    m.rotation.x = -Math.PI / 2;
    m.castShadow = false;
    const g = new THREE.Group();
    g.userData.live = true;
    g.add(m);
    root.add(g);
    const o = { g, d: (i / 5) * lens[8], ph: i * 2.1, side: ((i % 3) - 1) * 0.16, spin: 0 };
    S.tap(g, () => {
      o.spin = 1;
      sfx.pop();
      drops(g.position.x, STREAM_Y + 0.1, g.position.z, 4, 1.2);
    });
    return o;
  });

  return {
    draak,
    f,
    boot,
    ball: {
      state: () => ({
        place,
        at: ball.position.toArray(),
        popped,
        visits
      }),
      // for the lion: he hands it over ('lent': nobody here moves it), and gets it back
      mesh: ball,
      lend: () => (place = 'lent'),
      back: () => (place = 'dragon'),
      his: () => place === 'dragon',
      claim: fn => (claim = fn)
    },
    molen: {
      state: () => ({
        level: +tub.level.toFixed(3),
        cork: +c.toFixed(2),
        squirt: +squirt.toFixed(2),
        w: +w.toFixed(2),
        a: +norm(a).toFixed(2),
        place,
        ripe: ripe(),
        film: film ? +film.t.toFixed(2) : null,
        muis: wandel.state(),
        droom: droom.on(),
        idle: +idle.toFixed(1),
        // (for the tests: where a finger finds things, in the world)
        spots: {
          cork: [cork.position.x + OX, cork.position.y, cork.position.z + OZ],
          hole: [plug[0] + OX, plug[1], plug[2] + OZ],
          ball: [ball.position.x + OX, ball.position.y, ball.position.z + OZ],
          wheel: [WX + OX, WY, WZ + OZ + 0.4]
        }
      }),
      /** (for tests) set the machine by hand */
      set(o) {
        if (o.level !== undefined) tub.level = o.level;
        if (o.cork !== undefined) c = cGoal = o.cork;
        if (o.w !== undefined) w = o.w;
        if (o.ball) {
          place = o.ball;
          carried = 0;
        }
      }
    },
    step(e) {
      const { dt } = e;
      time += dt;
      // (the save is read after the island is built: a ball that was out already is not in the wheel)
      if (place === 'tub' && !stuck()) place = stage.is.boog() ? 'dragon' : 'rest';
      machine(dt);

      /* the ball */
      const size = place === 'tub' ? BIG : 1;
      ball.scale.setScalar(ball.scale.x + (size - ball.scale.x) * Math.min(1, dt * 5));
      if (place === 'tub') {
        floats(dt);
        // he watches it: every step it comes higher he hops, and at the brim he cannot sit still
        const now = Math.floor(clamp(tub.level / 0.9, 0, 1) * 5);
        if (now !== steps) {
          if (now > steps && !film && inValley()) {
            f.hopV = 1.2 + now * 0.25;
            if (now > 1) sfx.peep();
          }
          steps = now;
        }
        if (ripe() && time - told > 1.5 && inValley()) {
          told = time;
          f.hopV = 2.3;
          S.confetti(b.x + OX, b.y + 0.25, TZ + OZ + 0.3, ['#fbe9b0', '#f2c65c', '#fffaf0'], 5, S.starGeo, 1.2);
        }
      } else if (place === 'fly') {
        fly.t += dt;
        const u = Math.min(1, fly.t / fly.secs),
          e2 = smooth(u),
          to = fly.to();
        ball.position.set(
          fly.from[0] + (to[0] - fly.from[0]) * e2,
          fly.from[1] + (to[1] - fly.from[1]) * e2 + Math.sin(u * Math.PI) * fly.high,
          fly.from[2] + (to[2] - fly.from[2]) * e2 + Math.sin(u * Math.PI) * 0.3
        );
        ball.rotation.z -= dt * 6;
        if (u >= 1) fly.then();
      } else if (place === 'arms') {
        carried += dt;
        ball.position.set(...hands());
        const away = !inValley() || girl.x - OX > -6.4 || girl.z - OZ < 5.4;
        if (!S.playing()) girl.poseName = 'hold';
        else if (!film) carried = 0;
        if (away || (S.playing() && !film)) {
          // (she goes off with something else: it waits on the stump by the mill)
          if (girl.poseName === 'hold') girl.poseName = null;
          place = 'rest';
        } else if (!film && !hither && carried > 1.3 && !girl.walking && Math.hypot(f.x - girl.x, f.z - girl.z) < 3.4) home();
        // (she walked on with it meanwhile: he comes after her once more)
        else if (!film && !hither && carried > 2.6 && !girl.walking) {
          carried = 0.5;
          comeOver();
        } else if (!film && !hither && carried > 0.4 && girl.walking && Math.hypot(f.x - girl.x, f.z - girl.z) < 1.3) home();
      } else if (place === 'rest') {
        ball.position.set(...REST);
        ball.rotation.set(0.3, 0.4, 0);
        if (stage.is.boog()) place = 'dragon';
      } else if (place === 'dragon') {
        // it rolls along at his feet; now and then he throws it up
        const x = f.x - OX + f.face * 0.5,
          z = f.z - OZ + 0.12,
          k = 1 - Math.exp(-dt * 12),
          dx = (x - ball.position.x) * k;
        ball.position.x += dx;
        ball.position.z += (z - ball.position.z) * k;
        ball.rotation.z -= dx / 0.21;
        let up = 0;
        if (tossT >= 0) {
          tossT += dt;
          const u = tossT / 1.15;
          up = u < 1 ? Math.sin(u * Math.PI) * 1.5 : 0;
          if (u >= 1) {
            tossT = -1;
            sfx.boing();
            f.hopV = 1.2;
          }
        }
        ball.position.y = f.y + 0.21 + up;
        if (Math.hypot(x - ball.position.x, z - ball.position.z) > 4) ball.position.set(x, f.y + 0.21, z);
      }

      /* the long wait: first the ball glints, much later the wheel rocks and the cork swings. No more than that */
      if (atMill() && place === 'tub') {
        idle = changed ? 0 : idle + dt;
        if (idle > 40 && time - glint > 8) {
          glint = time;
          S.confetti(
            ball.position.x + OX,
            ball.position.y + 0.1,
            ball.position.z + OZ + 0.5,
            ['#fbe9b0', '#f2c65c'],
            4,
            S.starGeo,
            1.1
          );
        }
        if (idle > 80 && idle % 13 < dt) {
          sfx.hinge();
          nudge = 1;
          corkSwayV += 2.2;
        }
      }
      changed = 0;

      /* the dragon */
      if (hither && !film) {
        // (over the stream to her, who has his ball)
        hither.t += dt;
        const u = clamp(hither.t / hither.secs, 0, 1),
          k = smooth(u);
        f.x = hither.from[0] + (hither.to[0] - hither.from[0]) * k;
        f.z = hither.from[2] + (hither.to[2] - hither.from[2]) * k;
        f.floatY = f.y = hither.from[1] + (hither.to[1] - hither.from[1]) * k + Math.sin(u * Math.PI) * 1.15;
        f.face = u > 0.97 ? (girl.x > f.x ? 1 : -1) : hither.to[0] > hither.from[0] ? 1 : -1;
        if (hither.t > 0 && Math.floor(hither.t * 5) !== Math.floor((hither.t - dt) * 5)) sfx.flutter();
        if (u >= 1) {
          hither = null;
          f.floatY = undefined;
          f.hopV = 2;
        }
      } else if (!film) draak.step(e);
      // (his eyes are on his ball, whoever comes by)
      if (place === 'tub' && !film) {
        f.face = 1;
        if (sneezing < 0) f.lean = Math.max(0, Math.sin(time * 0.9)) ** 3 * 0.09;
      }
      if (sneezing >= 0) {
        const was = sneezing;
        sneezing += dt;
        f.lean = sneezing < 0.7 ? -0.14 * smooth(sneezing / 0.7) * f.face * f.face : 0;
        if (was < 0.7 && sneezing >= 0.7) {
          sneezed = true;
          sfx.sneeze();
          f.hopV = 1.1;
          S.confetti(f.x + f.face * 0.5, f.y + 0.45, f.z + 0.05, ['#d8d2c8', '#e9e4dc'], 5, S.circleGeo, 0.7, true);
        }
        if (was < 1.7 && sneezing >= 1.7) droom.show(9.5, f, null, f.x - OX < -17.6 ? -1 : 1);
        if (sneezing > 1.7) {
          f.lean = 0;
          sneezing = -1;
          sneezed = false;
        }
      }
      // (he does not wait to be asked: every so often he sneezes and dreams of his ball, till the water runs)
      if (place === 'tub' && tub.level < 0.1 && !film && inValley() && !S.playing()) {
        lonely += dt;
        if (lonely > 17 && sneezing < 0 && !droom.on() && Math.hypot(girl.x - f.x, girl.z - f.z) < 9.2) {
          lonely = -30;
          sneeze();
        }
      }
      if (droom.on() && Math.hypot(girl.x - f.x, girl.z - f.z) > 9.6) droom.hide();
      droom.step(dt);
      // a ring now and then
      nextRing -= dt;
      if (nextRing < 0 && !film) {
        nextRing = 4.5 + ((time * 7.3) % 3);
        // (none before the glass: there is only his ball to look at)
        if (place === 'dragon' && inValley() && Math.hypot(girl.x - f.x, girl.z - f.z) < 12) puff();
      }
      for (const o of rings) {
        if (o.t < 0) continue;
        o.t += dt;
        const u = o.t / 5.5;
        o.g.position.set(o.x + o.dir * (0.25 + u * 1.1) + Math.sin(o.t * 1.3 + o.ph) * 0.12, o.y + u * 1.9, o.z);
        o.g.scale.setScalar(0.55 + u * 1.1);
        o.g.children[1].rotation.z = o.t * 0.5;
        if (u > 0.86) o.g.scale.multiplyScalar(Math.max(0.01, (1 - u) / 0.14));
        if (u >= 1) {
          o.t = -1;
          o.g.visible = false;
        }
      }

      /* the mouse behind the falls */
      partT = wandel.busy() ? 2 : partT + dt;
      if (partGoal && partT > 5.5) partGoal = 0;
      part += clamp(partGoal - part, -dt * 1.6, dt * 1.6);
      lower.forEach((l, i) => {
        l.g.position.x = FX + (i ? 1 : -1) * (0.24 + smooth(part) * 0.34);
        l.step(dt);
        l.g.scale.x = 1 - smooth(part) * 0.35;
      });
      const outK = clamp(part * 2 - 1, 0, 1);
      if (!wandel.step(dt)) {
        muis.g.visible = outK > 0.02;
        muis.x = OX + FX;
        muis.z = OZ + 5.47;
        muis.floatY = muis.y = STREAM_Y + 0.05 - (1 - outK) * 0.3;
      }

      /* what floats by */
      boot.step(e);
      for (const o of leaves) {
        o.d = (o.d + dt * 0.42) % lens[8];
        const [x, y, z] = along(o.d);
        o.spin *= Math.exp(-dt * 1.4);
        o.g.position.set(x + o.side, y + 0.03 + Math.sin(time * 1.7 + o.ph) * 0.012, z + o.side * 0.5);
        o.g.rotation.y = Math.sin(time * 0.6 + o.ph) * 0.6 + o.ph + o.spin * 7;
        const k = Math.min(1, o.d * 2, (lens[8] - o.d) * 2);
        o.g.scale.setScalar(Math.max(0.01, k));
      }
    }
  };
}
