// The valley's story (docs/islands/kasteel-plan.md, 1 · The dragon and the mill). The baby dragon has lost his golden ball:
// it fell in the stream and sits wedged between two paddles of the mill's wheel. What she can touch is a small real machine:
//   the water    comes down a wooden gutter from the rocks. The blue gate in it stands up: the water runs on, over the
//                wheel. Down: the water pours out of the side spout into the stream, and the wheel's gutter runs dry
//   the brake    a tall lever with a red knob; leaning on the wheel it stops it
//   the ball     comes loose, at a tap or a pull, only from a wheel that is held AND dry. Held with the water still on it: the water presses it
//                back between the paddles. Dry but not held: the wheel turns along with her hand and keeps it
//   the wheel    can be turned by hand; part of its round is behind a wooden guard, where the ball cannot be reached
//   the mouse    behind its falls; a tap: the flour sack, the window, clean again (castle-jokes.js). It touches none of the above
// Everything stays as she leaves it. Nothing is timed, and nothing shows the answer: after a long while the ball glints,
// and later the two handles creak in the wind.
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
import { millMouse } from './castle-jokes.js';

const WOOD = '#b08a62',
  WOOD2 = '#9b7650',
  PLANK = '#c7a37a',
  WET = '#8fc4cc',
  FOAM = '#eef6f4',
  // the wheel's middle, its reach, its width
  WX = -14.9,
  WY = 0.86,
  WZ = 6.9,
  R = 1.22,
  WW = 0.62,
  // where the ball sits in it, from its middle
  BR = 1.0,
  // the round the guard covers (radians, counted from the right, turning left)
  HID0 = 2.75,
  HID1 = 4.85,
  STREAM_Y = KK.STREAM,
  smooth = k => k * k * (3 - 2 * k),
  clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  norm = a => ((a % 6.2832) + 6.2832) % 6.2832;

/** what he thinks of: his ball, a kick too hard, over the bank it goes, plop (four pictures, bubbleOver plays them) */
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
        [178, 143],
        [188, 156],
        [180, 172],
        [8, 172]
      ]),
      0.5
    );
    piece(g, '#7fbcc0', E(214, 162, 38, 12), 0.4);
    g.save();
    g.translate(-6, 6);
    g.scale(0.83, 0.83);
    ANIMALS2.draakje.draw(g, 0);
    g.restore();
    const [x, y] = [
      [190, 122],
      [186, 40],
      [222, 62],
      [214, 154]
    ][f];
    if (f === 1 || f === 2)
      line(
        g,
        '#c9b99a',
        3,
        f === 1
          ? [
              [182, 100],
              [184, 72]
            ]
          : [
              [190, 30],
              [206, 36]
            ]
      );
    if (f === 3) {
      for (const [dx, dy] of [
        [-30, -26],
        [-12, -42],
        [12, -42],
        [30, -26]
      ])
        piece(g, '#8fc4cc', E(x + dx, y + dy, 5, 8), 0.3);
    }
    piece(g, '#f2c65c', E(x, y, 19, f === 3 ? 13 : 19));
    ink(g, '#e2a94a', E(x + 6, y + 3, 7, f === 3 ? 7 : 13));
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
        extra: { flatShading: true, emissive: '#f2b84a', emissiveIntensity: 0.12 }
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

/** falling water: a pale sheet with strips running down it. `set(k)`: 0 dry to 1 full */
function falls(S, x, z, top, foot, w, seed) {
  const g = new THREE.Group(),
    H = top - foot,
    R0 = rng(seed);
  g.userData.live = true;
  g.position.set(x, top, z);
  S.root.add(g);
  const back = card(
    [
      [-w / 2, -H],
      [w / 2, -H],
      [w / 2, 0],
      [-w / 2, 0]
    ],
    0.03,
    paper(WET, { extra: { emissive: WET, emissiveIntensity: 0.16 } }),
    whiteEdge
  );
  back.castShadow = false;
  g.add(back);
  const strips = [];
  for (let i = 0; i < 6; i++) {
    const l = H * (0.16 + R0() * 0.14),
      m = card(
        [
          [-0.022, -l],
          [0.022, -l],
          [0.03, 0],
          [-0.03, 0]
        ],
        0.012,
        paper(i % 3 ? FOAM : '#b9dfe2'),
        whiteEdge
      );
    m.castShadow = false;
    m.position.set(((i + 0.5) / 6 - 0.5) * w * 0.86, 0, 0.03);
    g.add(m);
    strips.push({ m, l, at: R0(), v: 0.75 + R0() * 0.4 });
  }
  // the foam where it lands
  const foam = card(
    circlePts(w * 0.62, seed, 14).map(([a, b]) => [a, b * 0.3]),
    0.03,
    paper(FOAM),
    whiteEdge
  );
  foam.position.set(0, -H + 0.04, 0.05);
  foam.castShadow = false;
  g.add(foam);
  let k = -1,
    goal = 1,
    t = 0;
  return {
    g,
    back,
    set: v => (goal = v),
    get k() {
      return Math.max(0, k);
    },
    step(dt) {
      if (k < 0) k = goal;
      t += dt;
      k += clamp(goal - k, -dt * 2.2, dt * 2.2);
      g.visible = k > 0.02;
      if (!g.visible) return;
      // (it comes down from the top, and thins to a thread when it stops)
      const down = Math.min(1, k * 1.6);
      g.scale.x = 0.25 + 0.75 * k;
      back.scale.y = down;
      foam.visible = down > 0.95;
      foam.scale.setScalar(0.9 + Math.sin(t * 7 + seed) * 0.12);
      for (const s of strips) {
        s.at = (s.at + (dt * s.v * 1.7) / H) % 1;
        s.m.position.y = -s.at * (H - s.l) * down;
        s.m.visible = s.at * down < 0.97;
      }
    }
  };
}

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

  /* ---------------- the gutter from the rocks ---------------- */
  const beam = (a, b, w, h, c) => {
    const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
      m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d.length()), typeof c === 'string' ? P(c) : c);
    m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
    m.lookAt(b[0], b[1], b[2]);
    m.castShadow = m.receiveShadow = true;
    root.add(m);
    return m;
  };
  const A = [-19.1, 3.3, 0.4],
    B = [-16.35, 2.52, 6.9],
    C2 = [-14.72, 2.36, 6.9],
    wetMat = paper(WET, { extra: { emissive: WET, emissiveIntensity: 0.14 } });
  const trough = (a, b, wet) => {
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]),
      nx = ((b[2] - a[2]) / l) * 0.21,
      nz = (-(b[0] - a[0]) / l) * 0.21,
      off = (p, s, dy) => [p[0] + nx * s, p[1] + dy, p[2] + nz * s];
    beam(a, b, 0.42, 0.06, WOOD);
    for (const s of [-1, 1]) beam(off(a, s, 0.1), off(b, s, 0.1), 0.05, 0.22, s > 0 ? PLANK : WOOD2);
    const m = beam(off(a, 0, 0.09), off(b, 0, 0.09), 0.35, 0.03, wetMat);
    m.castShadow = false;
    if (!wet) m.userData.live = true;
    return m;
  };
  trough(A, [B[0], B[1], B[2] + 0.2], true);
  const lastWet = trough([B[0] + 0.2, B[1], B[2]], C2, false);
  // the box at the corner, where the water can go two ways; the side spout is on its near side
  box(0.5, 0.06, 0.5, WOOD, B[0], B[1] - 0.05, B[2]);
  beam([B[0], B[1] - 0.02, B[2] + 0.2], [B[0], B[1] - 0.1, B[2] + 0.55], 0.36, 0.05, WOOD);
  // its trestles
  for (const [t, f] of [
    [0.42, 0],
    [0.8, 0],
    [1, STREAM_Y - 0.4]
  ]) {
    const x = A[0] + (B[0] - A[0]) * t,
      y = A[1] + (B[1] - A[1]) * t - 0.05,
      z = A[2] + (B[2] - A[2]) * t;
    for (const s of [-1, 1]) beam([x + s * 0.3, f, z], [x + s * 0.14, y, z], 0.09, 0.09, WOOD2);
    beam([x - 0.24, y * 0.5, z], [x + 0.24, y * 0.5, z], 0.06, 0.06, WOOD);
    if (!f) S.solid({ x, z, r: 0.34 });
  }
  beam([C2[0] - 0.35, STREAM_Y - 0.4, 6.42], [C2[0] - 0.35, C2[1] - 0.03, 6.42], 0.09, 0.09, WOOD2);
  beam([C2[0] - 0.35, C2[1] - 0.06, 6.38], [C2[0] - 0.35, C2[1] - 0.06, 7.1], 0.08, 0.06, WOOD2);

  // the water: over the wheel, out of the side spout, and over the wheel's face when it is held under the water
  const onWheel = falls(S, C2[0] + 0.07, WZ, C2[1] + 0.06, WY + R * 0.86, 0.34, 21),
    aside = falls(S, B[0], B[2] + 0.6, B[1] - 0.06, STREAM_Y, 0.36, 22),
    spill = falls(S, WX + 0.72, WZ + 0.42, WY + R * 0.74, STREAM_Y, 0.4, 23);
  onWheel.g.rotation.z = 0.12;

  /* ---------------- the sluice's gate ---------------- */
  const gate = new THREE.Group(),
    GX = B[0] + 0.52;
  gate.userData.live = true;
  root.add(gate);
  box(0.06, 0.36, 0.44, '#6f93b8', 0, 0, 0, 0, gate);
  box(0.07, 0.5, 0.08, '#5f82a8', 0, 0.3, 0, 0, gate);
  const knobB = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 8, 6),
    paper('#6f93b8', { extra: { flatShading: true } })
  );
  knobB.position.set(0, 0.86, 0.02);
  knobB.castShadow = true;
  gate.add(knobB);
  S.glue(gate);
  const gateHit = touch(new THREE.BoxGeometry(0.62, 1.15, 0.6), gate);
  gateHit.position.y = 0.5;
  // (the frame it slides in)
  for (const s of [-1, 1]) box(0.1, 0.85, 0.06, WOOD2, GX, B[1] - 0.02, WZ + s * 0.27);
  box(0.1, 0.07, 0.62, WOOD2, GX, B[1] + 0.8, WZ);

  /* ---------------- the wheel ---------------- */
  const wheel = new THREE.Group();
  wheel.userData.live = true;
  wheel.position.set(WX, WY, WZ);
  root.add(wheel);
  for (const z of [-WW / 2, WW / 2]) {
    const ring = card(circlePts(0.86, 51, 32), 0.05, P(PLANK), P(WOOD2), [circlePts(0.72, 52, 32).reverse()]);
    ring.position.z = z;
    wheel.add(ring);
    for (let i = 0; i < 3; i++)
      box(1.5, 0.09, 0.05, i % 2 ? WOOD : PLANK, 0, -0.045, z, 0, wheel).rotation.z = (i * Math.PI) / 3 + 0.26;
  }
  for (const m of wheel.children) if (m.geometry.type === 'BoxGeometry') m.position.y = 0;
  const N = 12;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2,
      m = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.05, WW + 0.02), P(i % 2 ? PLANK : WOOD));
    m.position.set(Math.cos(a) * (R - 0.22), Math.sin(a) * (R - 0.22), 0);
    m.rotation.z = a;
    m.castShadow = m.receiveShadow = true;
    wheel.add(m);
  }
  {
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, WW + 0.2, 8), P(WOOD2));
    hub.rotation.x = Math.PI / 2;
    wheel.add(hub);
  }
  S.glue(wheel);
  const wheelHit = touch(new THREE.CircleGeometry(R + 0.05, 20), wheel);
  wheelHit.position.z = WW / 2 + 0.05;
  // its axle, to the house and to a post on the near side
  {
    const ax = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.2, 7), P(STONE.dark));
    ax.rotation.x = Math.PI / 2;
    ax.position.set(WX, WY, 6.35);
    root.add(ax);
  }
  // the guard: a rounded board of planks over the wheel's far side, so the spray stays off the gutter's legs
  {
    const pts = [],
      n = 12;
    for (let i = 0; i <= n; i++) {
      const a = HID0 + ((HID1 - HID0) * i) / n;
      pts.push([Math.cos(a) * (R + 0.12), Math.sin(a) * (R + 0.12)]);
    }
    for (let i = n; i >= 0; i--) {
      const a = HID0 + ((HID1 - HID0) * i) / n;
      pts.push([Math.cos(a) * 0.74, Math.sin(a) * 0.74]);
    }
    const m = card(pts, 0.06, P('#a98660'), whiteEdge);
    m.position.set(WX, WY, WZ + WW / 2 + 0.2);
    root.add(m);
    for (let i = 1; i < 6; i++) {
      const a = HID0 + ((HID1 - HID0) * i) / 6,
        q = box(0.6, 0.03, 0.02, '#8a6a48', 0, 0, 0);
      q.position.set(WX + Math.cos(a) * 1.04, WY + Math.sin(a) * 1.04, WZ + WW / 2 + 0.24);
      q.rotation.z = a;
    }
    beam([WX - 0.95, STREAM_Y - 0.4, WZ + WW / 2 + 0.16], [WX - 0.95, WY + 0.5, WZ + WW / 2 + 0.16], 0.1, 0.06, WOOD2);
  }

  /* ---------------- the brake ---------------- */
  const LX = -13.12,
    LY = -0.15,
    LZ = WZ + 0.12,
    brake = new THREE.Group();
  brake.userData.live = true;
  brake.position.set(LX, LY, LZ);
  root.add(brake);
  box(0.13, 1.95, 0.13, WOOD, 0, 0, 0, 0, brake);
  box(0.34, 0.42, 0.4, '#8d6a48', -0.2, 0.84, 0, 0, brake);
  const knobR = new THREE.Mesh(
    new THREE.SphereGeometry(0.17, 8, 6),
    paper('#d9776b', { extra: { flatShading: true } })
  );
  knobR.position.y = 2.06;
  knobR.castShadow = true;
  brake.add(knobR);
  S.glue(brake);
  const brakeHit = touch(new THREE.BoxGeometry(0.62, 1.9, 0.5), brake);
  brakeHit.position.y = 1.35;
  // (the rack that holds it where it is put)
  for (const s of [-1, 1]) box(0.95, 0.08, 0.06, WOOD2, LX + 0.28, 0.42, LZ + s * 0.13);
  for (const dx of [-0.16, 0.72]) box(0.09, 0.9, 0.34, WOOD2, LX + dx, STREAM_Y - 0.4, LZ);

  /* ---------------- what it does ---------------- */
  // b: how far the brake is on; q: how far the gate is open; a, w: the wheel; the ball sits at BA from the wheel's mark
  let b = 0,
    q = 1,
    a = 0.6,
    w = -1.2,
    flow = 1,
    changed = 0,
    idle = 0,
    glint = 0,
    creak = 0,
    knock = 0,
    tick0 = 0,
    lonely = 0;
  const BA = Math.PI / N,
    ball = paperBall(0.21),
    ballHit = touch(new THREE.SphereGeometry(0.42, 8, 6), ball),
    stuck = () => !had('kk-bal') && !stage.is.boog();
  root.add(ball);
  const angle = () => norm(a + BA),
    shown = () => {
      const p = angle();
      return !(p > HID0 - 0.1 && p < HID1 + 0.1);
    },
    held = () => b > 0.86,
    dry = () => flow < 0.12,
    inValley = () => S.where() === 'kasteel' && !S.flying(),
    atMill = () => inValley() && !S.playing() && near(-14, 8.6, 5.2);
  // where the pulled ball is, away from its place between the paddles
  const pull = { x: 0, y: 0, on: false, got: false, sprung: 0 };
  // where it is once it is out: 'arms' (she carries it), 'rest' (on the stump), 'fly', 'dragon'
  let place = stuck() ? 'wheel' : stage.is.boog() ? 'dragon' : 'rest',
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
  const reach = () => {
    // (her hand goes to it, for as long as a finger holds something)
    if (!girl.walking && girl.poseName !== 'up') girl.poseName = 'up';
    girl.face = OX + WX > girl.x ? 1 : -1;
  };
  const done = () => {
    if (girl.poseName === 'up') girl.poseName = null;
  };
  const STAND = [-12.2, 9.2],
    come = then => S.walkThen(STAND[0] + OX, STAND[1] + OZ, then || (() => {}), 0.7);
  /** a handle under the finger: `to(x, y)` moves it with the finger (the world's measure), a short tap throws it over */
  const handle = (obj, at, to, over) => {
    let from = null,
      t0 = 0,
      far = 0;
    S.drag(obj, {
      start(cx, cy) {
        if (!atMill()) return false;
        from = [cx, cy];
        t0 = performance.now();
        far = 0;
        reach();
        const p = S.fingerAt(cx, cy, at());
        if (p) to(p.x - OX, p.y, true);
      },
      move(cx, cy) {
        far = Math.max(far, Math.hypot(cx - from[0], cy - from[1]));
        const p = S.fingerAt(cx, cy, at());
        if (p && far > 6) to(p.x - OX, p.y, false);
        changed = 1;
        reach();
      },
      end() {
        done();
        if (far <= 6 && performance.now() - t0 < 450) over();
        idle = 0;
      },
      cancel: done
    });
    S.tap(obj, () => {
      if (!atMill()) come();
    });
  };
  const V3 = (x, y, z) => new THREE.Vector3(x + OX, y, z + OZ);
  // the brake: the finger leads its knob from right (free) to left (on the wheel). Free it leans out over the bank
  const FREE = -0.44;
  let grab = 0,
    bGoal = null,
    qGoal = null;
  handle(
    brakeHit,
    () => V3(LX, 1.7, LZ),
    (x, y, first) => {
      const th = Math.atan2(-(x - LX), Math.max(0.3, y - LY)),
        k = clamp(1 - th / FREE, -0.4, 1.4);
      if (first) grab = b - k;
      else {
        const was = b;
        b = clamp(k + grab, 0, 1);
        bGoal = null;
        if (Math.floor(was * 5) !== Math.floor(b * 5)) sfx.tick ? sfx.tick() : sfx.click();
      }
    },
    () => {
      bGoal = b > 0.5 ? 0 : 1;
      sfx.squeak();
    }
  );
  handle(
    gateHit,
    () => V3(GX, B[1] + 0.5, WZ),
    (x, y, first) => {
      const k = y / 0.42;
      if (first) grab = q - k;
      else {
        const was = q;
        q = clamp(k + grab, 0, 1);
        qGoal = null;
        if (Math.floor(was * 4) !== Math.floor(q * 4)) sfx.knock ? sfx.knock() : sfx.click();
      }
    },
    () => {
      qGoal = q > 0.5 ? 0 : 1;
      sfx.squeak();
    }
  );
  // the wheel by hand: it follows the finger round its middle, unless it is held
  {
    let last = null,
      t0 = 0,
      turned = 0,
      since = 0;
    const ang = (cx, cy) => {
      const p = S.fingerAt(cx, cy, V3(WX, WY, WZ + 0.3));
      return p ? Math.atan2(p.y - WY, p.x - OX - WX) : null;
    };
    S.drag(wheelHit, {
      start(cx, cy) {
        if (!atMill()) return false;
        last = ang(cx, cy);
        t0 = since = time;
        turned = 0;
        reach();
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
        reach();
        if (held()) {
          knock = 1;
          return;
        }
        a += d * (1 - b * 0.7);
        w = clamp(d / Math.max(0.016, time - t0), -3.4, 3.4);
        t0 = time;
      },
      end() {
        done();
        idle = 0;
        // (a short tap: from further off she comes to it, close by she gives it a push)
        if (turned < 0.08 && time - since < 0.5) {
          if (!near(...STAND, 1.9)) return come();
          if (held()) knock = 1;
          else w = clamp(w - 1.1, -3.4, 3.4);
        }
        if (held()) sfx.knock ? sfx.knock() : sfx.thud();
      },
      cancel: done
    });
    S.tap(wheelHit, () => {
      if (!atMill()) come();
    });
  }
  // the ball
  const seat = (out = 0) => {
    const p = a + BA;
    return [WX + Math.cos(p) * (BR + out), WY + Math.sin(p) * (BR + out), WZ + 0.12];
  };
  {
    let last = null,
      since = 0,
      far = 0;
    S.drag(ballHit, {
      start(cx, cy) {
        if (place !== 'wheel' || !atMill() || !shown()) return false;
        const p = S.fingerAt(cx, cy, V3(...seat()));
        if (!p) return false;
        last = [p.x - OX, p.y];
        since = time;
        far = 0;
        pull.on = true;
        idle = 0;
        reach();
        // (whirling past, it only slaps her finger away)
        if (Math.abs(w) > 0.5) {
          sfx.pop();
          drops(...seat(0.1), 5);
          pull.on = false;
          return;
        }
        sfx.squeeze ? sfx.squeeze() : sfx.squeak();
      },
      move(cx, cy) {
        if (place !== 'wheel' || !pull.on) return;
        const p = S.fingerAt(cx, cy, V3(...seat()));
        if (!p) return;
        reach();
        changed = 1;
        const x = p.x - OX,
          y = p.y,
          s = seat();
        far += Math.hypot(x - last[0], y - last[1]);
        if (!held()) {
          // the wheel gives: it goes round with her hand, the ball stays between its paddles
          let d = Math.atan2(y - WY, x - WX) - Math.atan2(last[1] - WY, last[0] - WX);
          if (d > Math.PI) d -= 6.2832;
          if (d < -Math.PI) d += 6.2832;
          a += d * (1 - b * 0.7) * (dry() ? 1 : 0.35);
          w = dry() ? d * 6 : w;
          pull.x = pull.y = 0;
        } else {
          const dx = x - s[0],
            dy = y - s[1],
            l = Math.hypot(dx, dy) || 1,
            // out from between the paddles is away from the wheel's middle; the rest is wriggling
            c = Math.cos(a + BA),
            sn = Math.sin(a + BA),
            out = dx * c + dy * sn;
          // (under the water it gives a hand's width and no more: the harder she pulls, the harder it sprays)
          const max = dry() ? 0.62 : 0.17,
            r = Math.min(l, dry() ? 1 : max);
          pull.x = (dx / l) * r;
          pull.y = (dy / l) * r;
          if (!dry()) {
            if (time - tick0 > 0.14) {
              tick0 = time;
              drops(s[0] + c * 0.2, s[1] + sn * 0.2, s[2] + 0.2, 3 + Math.round(Math.min(l, 1) * 5), 2);
              if (l > 0.4) knock = 0.7;
            }
          } else if (out > 0.36 || l > 0.62) free();
        }
        last = [x, y];
      },
      end() {
        // a short tap is a pull too, and goes by the same rules as the finger that drags it: loose from a wheel that is
        // held and dry; under the water it comes a hand's width and is pressed back; a free wheel only rolls with it
        if (place === 'wheel' && pull.on && far < 0.12 && time - since < 0.5) {
          const c = Math.cos(a + BA),
            sn = Math.sin(a + BA);
          if (held() && dry()) {
            pull.on = false;
            done();
            return free();
          }
          if (held()) {
            pull.x = c * 0.24;
            pull.y = sn * 0.24;
            knock = 0.7;
          } else if (dry()) w = (c > 0 ? -1 : 1) * 1.3;
        }
        if (place === 'wheel' && pull.on && !dry() && held()) {
          sfx.splash(0.4);
          drops(...seat(0.15), 9, 2.2);
        }
        pull.on = false;
        done();
      },
      cancel() {
        pull.on = false;
        done();
      }
    });
    S.tap(ballHit, () => {
      if (place === 'arms') return offer();
      if (place === 'rest') {
        if (!S.playing()) S.walkThen(REST[0] + OX, REST[2] + OZ + 0.5, take, 0.5);
      } else if (place === 'dragon') (claim && claim()) || toss();
      else if (place === 'wheel' && !atMill()) come();
    });
  }
  const from3 = new THREE.Vector3();
  const flyTo = (to, secs, then, high = 0.8) => {
    from3.copy(ball.position);
    fly = { t: 0, secs, to, then, high, from: [ball.position.x, ball.position.y, ball.position.z] };
    place = 'fly';
  };
  const hands = () => {
    const h = S.hand();
    return [h.x - OX + girl.face * 0.08, h.y + 0.08, h.z - OZ + 0.1];
  };
  /** out it comes, with a pop, and into her arms */
  function free() {
    pull.on = false;
    pull.x = pull.y = 0;
    done();
    had('kk-bal', true);
    sfx.boing();
    drops(...seat(0.2), 10, 2.4);
    w = 0;
    flyTo(hands, 1.05, () => {
      sfx.chime();
      girl.hopV = 2.4;
      place = 'arms';
      carried = 0;
    });
  }
  function take() {
    if (place !== 'rest') return;
    sfx.hop();
    flyTo(hands, 0.45, () => {
      place = 'arms';
      carried = 0;
    });
  }

  /* ---------------- the dragon ---------------- */
  const d0 = dragon(S, -19.5, 6.3),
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
  };
  const draak = befriend(S, d0, {
    speed: 2.3,
    hop: 1.3,
    gap: 1.5,
    // (with his ball back he goes along with her wherever she goes on the island, after a reload too)
    isFriend: () => place === 'dragon' && !film,
    flies: true,
    hello: () => {
      sfx.chime();
      if (place !== 'dragon') sneeze();
    }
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
        if (at(T3 + 5.6)) {
          f.hopV = 3;
          girl.hopV = 2.4;
          sfx.song('fanfare', 'harp');
        }
        if (t > T3 + 7.4) {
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
      falls(S, FX - 0.24, 5.52, KK.LAKE + 0.06, STREAM_Y, 0.52, 31),
      falls(S, FX + 0.24, 5.52, KK.LAKE + 0.06, STREAM_Y, 0.52, 32)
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
    splash: () => drops(FX, 0.3, 5.7, 12, 2.2),
    braked: () => b > 0.5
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
      bank: [-13.1, 0.03, 8.75],
      path: WAY,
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
        shown: place === 'wheel' && shown(),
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
        brake: +b.toFixed(2),
        gate: +q.toFixed(2),
        flow: +flow.toFixed(2),
        w: +w.toFixed(2),
        a: +norm(a).toFixed(2),
        place,
        shown: shown(),
        film: film ? +film.t.toFixed(2) : null,
        muis: wandel.state(),
        droom: droom.on(),
        idle: +idle.toFixed(1),
        // (for the tests: where a finger finds things, in the world)
        spots: {
          brake: [LX + OX + Math.sin(-brake.rotation.z) * 1.9, LY + Math.cos(brake.rotation.z) * 1.9, LZ + OZ],
          gate: [GX + OX, gate.position.y + 0.8, WZ + OZ],
          ball: [ball.position.x + OX, ball.position.y, ball.position.z + OZ],
          wheel: [WX + OX, WY, WZ + OZ + 0.4]
        }
      }),
      /** (for tests) set the machine by hand */
      set(o) {
        if (o.brake !== undefined) b = o.brake;
        if (o.gate !== undefined) q = o.gate;
        if (o.a !== undefined) a = o.a;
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
      if (place === 'wheel' && !stuck()) place = stage.is.boog() ? 'dragon' : 'rest';
      /* the machine */
      if (bGoal !== null) {
        b += clamp(bGoal - b, -dt * 2.6, dt * 2.6);
        if (b === bGoal) {
          bGoal = null;
          sfx.thud();
        }
      }
      if (qGoal !== null) {
        q += clamp(qGoal - q, -dt * 2, dt * 2);
        if (q === qGoal) {
          qGoal = null;
          sfx.thud();
        }
      }
      // (the gutter runs dry, or fills, in a moment)
      flow += clamp(q - flow, -dt * 0.9, dt * 1.3);
      const pushed = flow > 0.12;
      if (held()) w = Math.abs(w) < 0.05 ? 0 : w * Math.exp(-dt * 14);
      else {
        w += (-1.25 * flow - w) * Math.min(1, dt * (pushed ? 0.9 * flow : 0));
        w *= Math.exp(-dt * (0.32 + b * b * 5));
        if (Math.abs(w) < 0.03 && !pushed) w = 0;
      }
      a += w * dt;
      knock *= Math.exp(-dt * 5);
      // (held under the water it strains against the brake)
      const strain = held() && pushed ? Math.sin(time * 21) * 0.008 * flow : 0,
        rock = Math.sin(time * 34) * 0.02 * knock;
      wheel.rotation.z = a + strain + rock;
      brake.rotation.z = FREE * (1 - b) + strain * 0.8 + rock * 0.4 + Math.sin(time * 9) * 0.05 * creak;
      gate.position.set(GX, B[1] - 0.02 + q * 0.42 + Math.abs(Math.sin(time * 8)) * 0.05 * creak, WZ);
      onWheel.set(flow);
      aside.set(1 - q);
      spill.set(held() && pushed ? flow : 0);
      lastWet.visible = flow > 0.06;
      for (const s of [onWheel, aside, spill]) s.step(dt);
      // drops: thrown off the turning wheel, or up from where the water beats on a held one
      if (inValley() && near(-14, 8.6, 9) && time - tick0 > (held() ? 0.16 : 0.3) && pushed) {
        tick0 = time;
        if (held()) drops(WX + 0.55, WY + R * 0.8, WZ + 0.3, 3, 1.9);
        else if (Math.abs(w) > 0.4) drops(WX + R * 0.8, WY - 0.6, WZ + 0.3, 2, 1);
      }

      /* the ball */
      if (place === 'wheel') {
        if (!pull.on) {
          pull.x *= Math.exp(-dt * 12);
          pull.y *= Math.exp(-dt * 12);
        }
        const s = seat();
        ball.position.set(s[0] + pull.x, s[1] + pull.y, s[2] + Math.hypot(pull.x, pull.y) * 0.4);
        ball.rotation.set(0.3, 0.4, a);
        // he sees it too, every time it comes by
        const v = shown() && Math.sin(angle()) > -0.2;
        if (
          v &&
          !lastSeen &&
          draak.state().friend &&
          time - seenAt > 3.4 &&
          atMill() &&
          Math.hypot(f.x - OX + 14, f.z - OZ - 8.6) < 5
        ) {
          seenAt = time;
          f.hopV = 2;
          sfx.peep();
        }
        lastSeen = v;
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
        } else if (!film && carried > 1.3 && !girl.walking && Math.hypot(f.x - girl.x, f.z - girl.z) < 2.3) home();
        else if (!film && carried > 0.4 && girl.walking && Math.hypot(f.x - girl.x, f.z - girl.z) < 1.3) home();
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

      /* the long wait: first the ball glints, much later the two handles creak in the wind. No more than that */
      if (atMill() && place === 'wheel') {
        idle = changed ? 0 : idle + dt;
        if (idle > 55 && time - glint > 9 && shown() && Math.sin(angle()) > 0) {
          glint = time;
          S.confetti(
            ball.position.x + OX,
            ball.position.y,
            ball.position.z + OZ + 0.3,
            ['#fbe9b0', '#f2c65c'],
            4,
            S.starGeo,
            1.1
          );
        }
        const wind = idle > 110 && idle % 14 < 1.1;
        if (wind && creak < 0.02) sfx.squeak();
        creak += ((wind ? 1 : 0) - creak) * Math.min(1, dt * 4);
      } else creak *= Math.exp(-dt * 4);
      changed = 0;

      /* the dragon */
      if (!film) draak.step(e);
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
        if (was < 1.7 && sneezing >= 1.7) droom.show(9.5, f, null, f.x - OX < -17.6 ? 1 : -1);
        if (sneezing > 1.7) {
          f.lean = 0;
          sneezing = -1;
          sneezed = false;
        }
      }
      // (he does not wait to be asked: every so often he sneezes in his roses and dreams of his ball, till she has met him)
      if (place === 'wheel' && !film && inValley() && !S.playing() && !draak.state().friend) {
        lonely += dt;
        if (lonely > 22 && sneezing < 0 && !droom.on() && Math.hypot(girl.x - f.x, girl.z - f.z) < 9.2) {
          lonely = -24;
          sneeze();
        }
      }
      if (droom.on() && Math.hypot(girl.x - f.x, girl.z - f.z) > 9.6) droom.hide();
      droom.step(dt);
      // a ring now and then, out of the roses where he lies
      nextRing -= dt;
      if (nextRing < 0 && !film) {
        nextRing = 4.5 + ((time * 7.3) % 3);
        if (inValley() && Math.hypot(girl.x - f.x, girl.z - f.z) < 12) puff();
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
        l.g.scale.x *= 1 - smooth(part) * 0.35;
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
