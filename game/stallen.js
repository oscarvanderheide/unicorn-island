// The royal stables, on the inner bank before the castle's door (docs/islands/kasteel-plan.md, 7: "give the stables a quiet
// chance to visit the horses"). No task, nothing to finish: three horses, each with their own way of being visited.
//   the old one     big, grey and kind: his back is higher than she is, no more. He stands in the tall bay in the middle, and
//                   his head comes down to her. Rub him behind his ear and he leans into the finger
//   the shy foal    lives behind his legs, though it has a door of its own. It only comes to who stands still. Walk, and it is
//                   gone again. Once it has smelled her hand it dares more, and it meets the unicorn nose to nose
//   the vain one    hangs over his half door in front of his mirror. His mane is ten locks and a forelock, each a strip of
//                   paper of its own: it lies the way she combs it. Upwards ruffles it, and he does not care for that
//   the hay         from the rack on the wall: into her arms, or by the finger. A horse takes it from a hand; what falls on
//                   the ground is for who can reach it
// At night the lantern burns and they sleep: he on his feet, the foal between them in the straw, the vain one in a nightcap.
// Their drawings: stalpaarden.js. Everything is laid out from (x, z), the middle of the stable's front, on ground y.
import { THREE, rng, paper, slab, card, blob, circlePts, whiteEdge } from './kit.js';
import { E, S as SM, U, C, P, piece, ink, line } from './cut.js';
import { OUD, VEULEN, IJDEL, CREST, LOK, puppet } from './stalpaarden.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  smooth = k => k * k * (3 - 2 * k),
  WOOD = '#9b7650',
  WOOD2 = '#b08a62',
  PLASTER = '#e9dcc8',
  STONE = '#cfc4b8',
  DARK = '#8b7068',
  MINT = '#9cc4b6',
  MINT2 = '#8bb5a6',
  ROOF = ['#a99cc4', '#9d8fbb'],
  STRAW = '#e8c97e';

/* ---------------- small drawings ---------------- */
/** an armful of hay */
const HOOI = {
  w: 92,
  h: 60,
  at: [46, 32],
  draw(g) {
    // (a loose bundle: long stalks across each other, their ends sticking out)
    const blade = (x, y, a, l, w) => {
      const c = Math.cos(a) * l,
        q = Math.sin(a) * l;
      return P([
        [x - c, y - q],
        [x - c * 0.3 + q * w, y - q * 0.3 - c * w],
        [x + c * 0.4 + q * w, y + q * 0.4 - c * w],
        [x + c, y + q],
        [x + c * 0.3 - q * w, y + q * 0.3 + c * w],
        [x - c * 0.4 - q * w, y - q * 0.4 + c * w]
      ]);
    };
    piece(
      g,
      '#C79F4C',
      U(
        E(46, 33, 29, 14),
        blade(45, 38, 0.16, 41, 0.12),
        blade(46, 38, -0.2, 40, 0.12),
        blade(47, 27, 0.3, 40, 0.12),
        blade(45, 27, -0.34, 40, 0.12),
        blade(46, 33, 0.02, 43, 0.12),
        blade(42, 32, 0.62, 31, 0.13),
        blade(50, 32, -0.66, 31, 0.13)
      )
    );
    piece(
      g,
      '#E3C274',
      U(
        E(46, 31, 24, 9),
        blade(46, 33, 0.1, 35, 0.1),
        blade(46, 32, -0.14, 34, 0.1),
        blade(46, 27, 0.26, 31, 0.1),
        blade(47, 27, -0.3, 30, 0.1)
      ),
      0.7
    );
    for (const [a, b, c, d, e, f] of [
      [16, 31, 34, 27, 56, 31],
      [28, 36, 46, 33, 74, 35],
      [34, 24, 48, 27, 66, 25],
      [36, 41, 46, 38, 60, 41]
    ])
      line(g, '#F6E3AC', 2, [
        [a, b],
        [c, d],
        [e, f]
      ]);
    for (const [a, b, c, d] of [
      [38, 28, 28, 40],
      [58, 27, 66, 39]
    ])
      line(g, '#B98F43', 1.8, [
        [a, b],
        [c, d]
      ]);
  }
};
const KAM = {
  w: 44,
  h: 56,
  at: [22, 30],
  draw(g) {
    piece(
      g,
      '#D9776B',
      U(
        C(12, 14, 32, 14, 8),
        P([
          [6, 14],
          [38, 14],
          [38, 28],
          [6, 28]
        ])
      )
    );
    for (let i = 0; i < 5; i++) piece(g, '#C4655A', C(9.4 + i * 6.3, 28, 9.4 + i * 6.3, 46, 2.3, 1.6), 0.4);
    ink(
      g,
      '#F8DDE4',
      U(
        E(19, 13, 4, 4),
        E(25, 13, 4, 4),
        P([
          [15.6, 15],
          [28.4, 15],
          [22, 22]
        ])
      )
    );
  }
};
/** his mirror: himself in it, 0 ruffled, 1 combed and pleased, 2 ruffled and asleep */
const SPIEGEL = {
  w: 84,
  h: 104,
  at: [42, 52],
  frames: 3,
  draw(g, f = 0) {
    piece(g, '#E6B748', U(E(42, 52, 34, 42), E(42, 9, 9, 7)));
    piece(g, '#CFE4E6', E(42, 52, 27, 35), 0.4);
    if (!g.colour) return;
    g.save();
    g.beginPath();
    E(42, 52, 27, 35)(g);
    g.clip();
    // (his own head, looking back at him: the same drawing the other way round. A face from the front looked like a mask)
    const m = '#FBEFD6';
    g.translate(101, 23);
    g.scale(-0.4, 0.4);
    g.save();
    g.translate(101, -17);
    IJDEL.ear.draw(g);
    g.restore();
    IJDEL.neck.draw(g, f ? 1 : 0);
    if (f === 1)
      piece(
        g,
        m,
        SM([
          [126, 30],
          [138, 40],
          [126, 78],
          [116, 128],
          [98, 176],
          [58, 196],
          [40, 160],
          [62, 104],
          [84, 60],
          [106, 34]
        ]),
        0.4
      );
    else
      piece(
        g,
        m,
        P([
          [130, 22],
          [150, 44],
          [132, 48],
          [134, 70],
          [116, 70],
          [120, 98],
          [98, 94],
          [100, 126],
          [80, 118],
          [78, 150],
          [58, 134],
          [44, 152],
          [44, 120],
          [26, 112],
          [50, 96],
          [44, 74],
          [68, 72],
          [68, 48],
          [90, 54],
          [98, 28],
          [112, 38]
        ]),
        0.4
      );
    g.restore();
  }
};
const MUTS = {
  w: 96,
  h: 70,
  at: [30, 54],
  draw(g) {
    piece(
      g,
      '#BBA6EA',
      SM([
        [10, 56],
        [14, 26],
        [40, 6],
        [70, 14],
        [86, 40],
        [70, 34],
        [54, 34],
        [52, 58]
      ])
    );
    ink(g, '#F4ECDC', C(16, 36, 52, 28, 3));
    ink(g, '#F4ECDC', C(30, 15, 62, 24, 3));
    piece(g, '#F4ECDC', C(12, 57, 52, 57, 6), 0.6);
    piece(g, '#F8DDE4', E(84, 46, 9, 9), 0.8);
  }
};
const VORK = {
  w: 60,
  h: 170,
  at: [30, 160],
  draw(g) {
    piece(g, '#B08A62', C(30, 154, 30, 52, 4));
    piece(g, '#8C8894', U(C(14, 46, 46, 46, 3.4), C(30, 56, 30, 46, 4)));
    for (const x of [14, 24.6, 35.4, 46]) piece(g, '#8C8894', C(x, 46, x, 14, 2.6, 1.6), 0.5);
  }
};

export function stallen(S, { x: X, y: Y, z: Z, lamp: lampNo = 1 }) {
  const { girl, uni, sfx } = S,
    [OX, OZ] = S.at([0, 0]),
    // The stable was drawn for giants. Everything of it, the horses too, stands in one group this much smaller, about (X, Y, Z);
    // below "the stable's own measure" is the drawn one. She is not smaller: what goes by her size is divided by K
    K = 0.6,
    root = new THREE.Group(),
    P0 = c => paper(c),
    R = rng(881),
    /** a point of the stable's own measure, in the world */
    V3 = (x, y, z) => new THREE.Vector3(OX + X + x * K, Y + y * K, OZ + Z + z * K),
    /** where she is in the stable's own measure */
    her = () => [(girl.x - OX - X) / K, (girl.z - OZ - Z) / K],
    /** the same in steps, from the middle of the stable's front (the foal and the yard go by that) */
    herW = () => [girl.x - OX - X, girl.z - OZ - Z],
    /** a point under a finger, in the stable's own measure */
    own = p => [(p.x - OX - X) / K, (p.y - Y) / K],
    box = (w, h, d, c, x, y, z, to = root, ry = 0) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), P0(c));
      m.position.set(to === root ? X + x : x, (to === root ? Y : 0) + y + h / 2, to === root ? Z + z : z);
      m.rotation.y = ry;
      m.castShadow = m.receiveShadow = true;
      to.add(m);
      return m;
    },
    live = (g = new THREE.Group()) => {
      g.userData.live = true;
      return g;
    };

  root.scale.setScalar(K);
  root.position.set(X * (1 - K), Y * (1 - K), Z * (1 - K));
  S.root.add(root);

  /* ---------------- the building ---------------- */
  // from the left (the side of the castle's door): the vain one's bay, the tall one, a pier with the hay rack, the foal's
  // (each bay is a good bit longer and higher than who stands in it, ears up: big horses want a big stable)
  const A0 = -6.05,
    A1 = -2.05,
    A2 = 2.45,
    A3 = 3.02,
    A4 = 3.66,
    A5 = 3.92,
    BACK = -1.95,
    // how high the walls are: the vain one's bay, the tall one, and the low end with the hay
    LOW = 3.8,
    TALL = 4.9,
    END = 2.75;
  // the yard: cobbles, worn where hooves go; straw in the bays, spilling over the tall one's sill
  root.add(slab(blob(X - 0.3, Z + 0.85, 6.7, 1.35, 882, 44, 0.03), Y + 0.02, 0.02, P0('#cbc2ba'), whiteEdge));
  for (let i = 0; i < 56; i++) {
    const a = R() * 6.28,
      r = Math.sqrt(R()) * 0.93,
      px = -0.3 + Math.cos(a) * r * 6.4,
      pz = 0.85 + Math.sin(a) * r * 1.15;
    if (pz < 0.12) continue;
    root.add(
      slab(
        circlePts(0.1 + R() * 0.07, 890 + i, 8).map(([p, q]) => [X + px + p * 1.3, Z + pz + q * 0.8]),
        Y + 0.027,
        0.007,
        P0(['#d8d0c8', '#bfb5b0', '#d3c6c6'][i % 3]),
        P0('#bfb5b0')
      )
    );
  }
  box(A5 - A0, 0.03, -BACK, '#a98d72', (A0 + A5) / 2, 0, BACK / 2);
  root.add(slab(blob(X + 0.55, Z - 0.75, 1.95, 1.12, 883, 30, 0.09), Y + 0.05, 0.03, P0(STRAW), P0('#d3b064')));
  root.add(slab(blob(X + 3.32, Z - 0.8, 0.36, 0.7, 884, 18, 0.08), Y + 0.05, 0.03, P0(STRAW), P0('#d3b064')));
  // walls: the back, dark and warm; the two ends; the pier; over the foal's door
  box(A5 - A2, END, 0.12, DARK, (A2 + A5) / 2, 0, BACK);
  box(A1 - A0, LOW, 0.12, DARK, (A0 + A1) / 2, 0, BACK);
  box(A2 - A1 + 0.2, TALL, 0.12, DARK, (A1 + A2) / 2, 0, BACK + 0.03);
  for (let i = 0; i < 9; i++) box(0.035, TALL - 0.1, 0.03, '#7c625b', A1 + 0.3 + i * 0.49, 0, BACK + 0.1);
  for (let i = 0; i < 7; i++) box(0.035, LOW - 0.1, 0.03, '#7c625b', A0 + 0.4 + i * 0.53, 0, BACK + 0.08);
  box(0.14, LOW, -BACK, PLASTER, A0 - 0.05, 0, BACK / 2);
  box(0.14, 2.75, -BACK, PLASTER, A5, 0, BACK / 2);
  for (const a of [A1, A2]) box(0.12, TALL, -BACK, '#a58a7c', a, 0, BACK / 2 - 0.05);
  box(A3 - A2, 2.75, 0.2, PLASTER, (A2 + A3) / 2, 0, -0.02);
  box(A4 - A3, 1.5, 0.2, PLASTER, (A3 + A4) / 2, 1.25, -0.02);
  box(A5 - A4 + 0.08, 2.75, 0.2, PLASTER, (A4 + A5) / 2, 0, -0.02);
  box(A4 - A3 + 0.16, 0.12, 0.28, WOOD, (A3 + A4) / 2, 1.2, 0);
  // their stone feet
  box(A3 - A2 + 0.04, 0.42, 0.28, STONE, (A2 + A3) / 2, 0, 0);
  box(A5 - A4 + 0.14, 0.42, 0.28, STONE, (A4 + A5) / 2, 0, 0);
  // posts and beams
  for (const [a, h] of [
    [A0, LOW],
    [A1, TALL],
    [A2, TALL]
  ]) {
    box(0.2, h, 0.2, WOOD, a, 0, 0);
    box(0.3, 0.3, 0.3, STONE, a, 0, 0);
  }
  box(A1 - A0 + 0.2, 0.2, 0.24, WOOD2, (A0 + A1) / 2, LOW - 0.13, 0);
  box(A2 - A1 + 0.7, 0.26, 0.28, WOOD2, (A1 + A2) / 2, TALL - 0.08, 0.02);
  box(A5 - A2 + 0.1, 0.16, 0.24, WOOD2, (A2 + A5) / 2, 2.66, 0);
  // (a brace in each corner of the tall bay)
  for (const s of [-1, 1]) {
    const m = box(0.13, 0.95, 0.14, WOOD2, (A1 + A2) / 2 + s * ((A2 - A1) / 2 - 0.36), TALL - 0.85, 0);
    m.rotation.z = s * -0.78;
  }
  // the gable over the tall bay, with a gold horseshoe on it
  const GX = (A1 + A2) / 2,
    GW = (A2 - A1) / 2 + 0.3,
    EAVE = TALL + 0.15,
    TOP = EAVE + 1.5;
  {
    const m = card(
      [
        [-GW, 0],
        [GW, 0],
        [0, TOP - EAVE]
      ],
      0.12,
      P0(PLASTER),
      whiteEdge
    );
    m.position.set(X + GX, Y + EAVE, Z);
    root.add(m);
    const b = m.clone();
    b.position.z = Z + BACK;
    root.add(b);
    const shoe = (r, x, y, z) => {
      const out = [],
        inn = [];
      for (let i = 0; i <= 16; i++) {
        const a = -0.95 + (i / 16) * (Math.PI + 1.9);
        out.push([Math.cos(a) * r, Math.sin(a) * r * 1.1]);
        inn.push([Math.cos(a) * r * 0.56, Math.sin(a) * r * 0.66]);
      }
      const q = card([...out, ...inn.reverse()], 0.05, P0('#e6b748'), P0('#cf9c35'));
      q.position.set(X + x, Y + y, Z + z);
      root.add(q);
    };
    const disc = card(circlePts(0.46, 885, 26), 0.05, P0('#dba6a4'), whiteEdge);
    disc.position.set(X + GX, Y + EAVE + 0.52, Z + 0.09);
    root.add(disc);
    shoe(0.28, GX, EAVE + 0.52, 0.14);
    shoe(0.12, (A3 + A4) / 2, 1.62, 0.11);
    // its roof: rows of shingles down either side
    const L = Math.hypot(GW + 0.2, TOP - EAVE + 0.1),
      a = Math.atan2(TOP - EAVE + 0.1, GW + 0.2);
    for (const s of [-1, 1])
      for (let i = 0; i < 5; i++) {
        const k = (i + 0.5) / 5,
          q = new THREE.Mesh(new THREE.BoxGeometry(L / 5 + 0.1, 0.09, 2.75), P0(ROOF[i % 2]));
        q.position.set(X + GX + s * (GW + 0.2) * k, Y + TOP + 0.12 - (TOP - EAVE + 0.1) * k, Z - 0.92);
        q.rotation.z = -s * (a - 0.06);
        q.castShadow = q.receiveShadow = true;
        root.add(q);
      }
    box(0.3, 0.14, 2.8, '#c3b8d8', GX, TOP + 0.12, -0.92);
  }
  // the low roofs on either side, scalloped along the eaves
  for (const [x0, x1, high] of [
    [A0 - 0.28, A1 - 0.08, LOW],
    [A2 + 0.08, A5 + 0.28, END]
  ]) {
    const w = x1 - x0,
      n = Math.round(w / 0.32);
    for (let i = 0; i < 4; i++) {
      const pts = [[-w / 2, 0.68]];
      for (let j = 0; j < n; j++)
        for (let q = 0; q <= 5; q++)
          pts.push([-w / 2 + ((j + q / 5) * w) / n, 0.1 - Math.sin((q / 5) * Math.PI) * 0.1]);
      pts.push([w / 2, 0.68]);
      const m = card(pts, 0.06, P0(ROOF[i % 2]), whiteEdge);
      m.position.set(X + (x0 + x1) / 2, Y + high - 0.03 + i * 0.25, Z + 0.4 - i * 0.62);
      m.rotation.x = -1.16;
      root.add(m);
    }
  }
  // the half door of the vain one, the small door of the foal: ajar, nobody ever sleeps there
  const leaf = (w, h, to, x, y, z, d = 0.08) => {
    const n = Math.max(3, Math.round(w / 0.26));
    for (let i = 0; i < n; i++)
      box(w / n - 0.012, h, d, i % 2 ? MINT : MINT2, x - w / 2 + ((i + 0.5) * w) / n, y, z, to);
    for (const q of [0.12, h - 0.22]) box(w, 0.1, d + 0.05, '#e3efe8', x, y + q, z, to);
  };
  leaf(A1 - A0 - 0.22, 0.95, root, (A0 + A1) / 2, 0.04, 0);
  box(A1 - A0 - 0.16, 0.08, 0.2, '#e3efe8', (A0 + A1) / 2, 0.98, 0);
  {
    const g = new THREE.Group();
    leaf(A4 - A3 - 0.04, 0.6, g, -(A4 - A3) / 2, 0.05, 0, 0.06);
    g.position.set(X + A4, Y, Z + 0.1);
    g.rotation.y = 0.75;
    root.add(g);
  }
  // his fork and a bucket at the end wall, the trough beyond them
  {
    const f = puppet(VORK, 1.4);
    f.position.set(X + A5 + 0.34, Y + 0.06, Z + 0.12);
    f.rotation.z = 0.14;
    root.add(f);
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.26, 10), P0('#c9a878'));
    b.position.set(X + A5 + 0.72, Y + 0.13, Z + 0.1);
    b.castShadow = true;
    root.add(b);
    S.solid({ x: X + (A5 + 0.55) * K, z: Z + 0.02, r: 0.34 * K });
  }
  const TX = 5.75,
    TZ = 0.55;
  for (const [w, d, dx, dz] of [
    [1.7, 0.12, 0, 0.3],
    [1.7, 0.12, 0, -0.3],
    [0.12, 0.72, 0.8, 0],
    [0.12, 0.72, -0.8, 0]
  ])
    box(w, 0.44, d, STONE, TX + dx, 0, TZ + dz);
  box(1.8, 0.07, 0.14, '#ddd4ca', TX, 0.42, TZ + 0.31);
  box(1.8, 0.07, 0.14, '#ddd4ca', TX, 0.42, TZ - 0.31);
  const troughTop = box(1.56, 0.05, 0.54, '#8fc4cc', TX, 0.32, TZ);
  troughTop.userData.live = true;
  // (its water is a thin line from here: a finger takes the whole of it)
  const troughHit = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 0.75, 0.85),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  troughHit.position.set(X + TX, Y + 0.35, Z + TZ);
  troughHit.userData.live = true;
  root.add(troughHit);
  S.wall(X + TX * K, Z + TZ * K, 0.9 * K, 0.38 * K);

  // nobody walks into the stable but who lives there
  S.wall(X + ((A0 + A5) / 2) * K, Z - 1.6 * K, ((A5 - A0) / 2 + 0.14) * K, 0.42 * K);
  for (let i = 0; i < 15; i++) S.solid({ x: X + (-5.8 + i * 0.68) * K, z: Z - 0.62 * K, r: 0.85 * K, of: ['stalveulen'] });

  /* ---------------- the lantern ---------------- */
  const LX = A2 + 0.02,
    LY = 2.35,
    glow = new THREE.MeshStandardMaterial({
      color: '#f3dcae',
      roughness: 0.9,
      flatShading: true,
      emissive: '#f2a04a',
      emissiveIntensity: 0
    }),
    lampG = live(),
    lamp = S.lamp(lampNo, '#ffb765', 7, 1.5);
  lampG.position.set(X + LX, Y + LY + 0.62, Z + 0.62);
  root.add(lampG);
  box(0.1, 0.1, 0.62, WOOD, LX, LY + 0.62, 0.36);
  {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.3, 6), glow);
    m.position.y = -0.34;
    m.castShadow = true;
    lampG.add(m);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.13, 6), P0('#b98a5a'));
    cap.position.y = -0.13;
    lampG.add(cap);
    box(0.02, 0.1, 0.02, '#6d5a50', 0, -0.08, 0, lampG);
  }

  /* ---------------- the old one ---------------- */
  // his card faces right as it is drawn; he looks to the left
  const OUDX = 0.8,
    OUDZ = -0.45,
    oud = live(),
    body = puppet(OUD.body),
    tail = puppet(OUD.tail),
    front = live(),
    neck = puppet(OUD.neck),
    head = puppet(OUD.head),
    ear = puppet(OUD.ear),
    ear2 = puppet(OUD.ear),
    BASE = [0.84, 2.25],
    LN = OUD.neck.len,
    LH = Math.hypot(...OUD.head.nose),
    HA = Math.atan2(OUD.head.nose[1], OUD.head.nose[0]),
    OUTW = 0.3,
    // (his neck stands this far before his body, so that its back edge does not go through him)
    FRONT = 0.2;
  oud.scale.x = -1;
  oud.position.set(X + OUDX, Y, Z + OUDZ);
  root.add(oud);
  tail.position.set(-1.5, 2.3, -0.03);
  oud.add(tail, body, front);
  front.position.set(BASE[0], BASE[1], FRONT);
  front.rotation.y = -OUTW;
  ear2.position.z = -0.03;
  front.add(neck, ear2, head, ear);
  head.position.z = 0.05;
  ear.position.z = 0.08;
  /** the neck and the head for a nose at (x, y) from the neck's foot: [the neck's angle, the head's] */
  const bend = (x, y) => {
    const d = clamp(Math.hypot(x, y), 0.55, LN + LH - 0.03),
      a = Math.atan2(y, x) + Math.acos(clamp((LN * LN + d * d - LH * LH) / (2 * LN * d), -1, 1)),
      px = Math.cos(a) * LN,
      py = Math.sin(a) * LN,
      k = d / (Math.hypot(x, y) || 1);
    return [a, Math.atan2(y * k - py, x * k - px)];
  };
  const REST = [1.18, 0.28],
    o = {
      x: REST[0],
      y: REST[1],
      bliss: 0,
      rub: 0,
      after: 0,
      nudge: 0,
      chew: 0,
      flick: 0,
      wake: 0,
      seen: 0,
      swish: 0,
      ear: 0,
      blink: 3
    };
  /** a spot of the stable's own measure, as his nose has to reach for it */
  const toNose = (wx, wy) => [(OUDX - wx - BASE[0]) / Math.cos(OUTW), wy - BASE[1]],
    noseAt = () => {
      const c = Math.cos(OUTW),
        s = Math.sin(OUTW);
      return [OUDX - BASE[0] - o.x * c, BASE[1] + o.y, OUDZ + FRONT + o.x * s];
    },
    pollAt = () => {
      const [a] = bend(o.x, o.y),
        px = Math.cos(a) * LN;
      return [OUDX - BASE[0] - px * Math.cos(OUTW), BASE[1] + Math.sin(a) * LN, OUDZ + FRONT + px * Math.sin(OUTW)];
    };

  /* ---------------- the vain one ---------------- */
  const IX = -4.17,
    NECKZ = -0.38,
    ij = live(),
    ijBody = puppet(IJDEL.body),
    ijNeck = live(),
    ijHead = puppet(IJDEL.neck),
    ijEar = puppet(IJDEL.ear),
    ijEar2 = puppet(IJDEL.ear),
    N0 = IJDEL.neck.at,
    toNeck = ([px, py]) => [(px - N0[0]) / 100, (N0[1] - py) / 100];
  ij.scale.x = -1;
  ij.position.set(X + IX, Y, Z);
  root.add(ij);
  ijBody.position.set(-0.62, 0.05, -0.62);
  // (behind his half door, all of him: before it his chest hung over the boards like a flap)
  ijNeck.position.set(0.06, 1.2, NECKZ);
  ij.add(ijBody, ijNeck);
  const earAt = toNeck([124, 32]);
  ijEar2.position.set(earAt[0] - 0.09, earAt[1] - 0.02, -0.02);
  ijEar.position.set(earAt[0], earAt[1] - 0.03, 0.145);
  ijNeck.add(ijEar2, ijHead, ijEar);
  const v = { a: 0, want: 0, bliss: 0, cross: 0, chew: 0, proud: 0, was: false, ear: 0, shake: 0, blink: 2, look: 0 };

  // his mane: every lock a chain of strips that hangs from the crest. set: which way each bit has been combed; knot: how
  // tangled it is (it curls up short and wide); sw: how it swings just now
  const SEG = 6,
    RR = rng(77),
    locks = [...CREST.map(p => [p, 0.96, 0.18]), ...LOK.map(p => [p, 0.44, 0.13])].map(([p, len, w], i) => ({
      root: toNeck(p),
      len: len * (0.92 + RR() * 0.14),
      w,
      fore: i >= CREST.length,
      set: Array.from({ length: SEG }, () => (RR() - 0.62) * 0.7 + (i >= CREST.length ? 0.55 : 0)),
      knot: Array.from({ length: SEG }, (_, k) => 0.55 + RR() * 0.45 - (k ? 0 : 0.35)),
      turn: Array.from({ length: SEG }, (_, k) => ((k + i) % 2 ? 1 : -1) * (0.7 + RR() * 0.5)),
      sw: 0,
      vs: 0,
      pts: []
    }));
  const COLS = ['#FCF1DA', '#F3E0BC', '#F8E7CB'].map(c => new THREE.Color(c)),
    EDGE = new THREE.Color('#d8b988'),
    // (drawn as a smooth bent strip: three pieces to each link of the chain)
    FN = SEG * 3,
    NV = locks.length * (FN + 1) * 2 * 2,
    mPos = new Float32Array(NV * 3),
    mCol = new Float32Array(NV * 3),
    mNor = new Float32Array(NV * 3),
    mIdx = [];
  locks.forEach((q, i) => {
    for (const back of [1, 0]) {
      const b = (i * 2 + (back ? 0 : 1)) * (FN + 1) * 2,
        c = back ? EDGE : COLS[i % 3];
      for (let j = 0; j <= FN; j++) {
        for (let s = 0; s < 2; s++) {
          const n = b + j * 2 + s;
          mCol.set([c.r, c.g, c.b], n * 3);
          mNor[n * 3 + 2] = 1;
        }
        if (j < FN) mIdx.push(b + j * 2, b + j * 2 + 1, b + j * 2 + 2, b + j * 2 + 1, b + j * 2 + 3, b + j * 2 + 2);
      }
    }
  });
  const mGeo = new THREE.BufferGeometry();
  mGeo.setAttribute('position', new THREE.BufferAttribute(mPos, 3));
  mGeo.setAttribute('color', new THREE.BufferAttribute(mCol, 3));
  mGeo.setAttribute('normal', new THREE.BufferAttribute(mNor, 3));
  mGeo.setIndex(mIdx);
  const mane = new THREE.Mesh(
    mGeo,
    new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.92 })
  );
  mane.castShadow = true;
  mane.frustumCulled = false;
  mane.userData.live = true;
  // (a finger takes hold of the mane by the plate behind it, not by the thin strips)
  mane.raycast = () => {};
  ijNeck.add(mane);
  function layMane() {
    locks.forEach((q, i) => {
      let [px, py] = q.root;
      const seg = q.len / SEG,
        pts = [[px, py]];
      for (let j = 0; j < SEG; j++) {
        const k = q.knot[j],
          a = -v.a + q.set[j] + q.sw * (0.35 + j * 0.16) + q.turn[j] * k * 1.15,
          l = seg * (1 - k * 0.16);
        px += Math.sin(a) * l;
        py -= Math.cos(a) * l;
        pts.push([px, py]);
      }
      q.pts = pts;
      const line = [];
      for (let j = 0; j < SEG; j++) {
        const [p0, p1, p2, p3] = [pts[Math.max(0, j - 1)], pts[j], pts[j + 1], pts[Math.min(SEG, j + 2)]];
        for (let m = 0; m < 3; m++) {
          const t = m / 3;
          line.push(
            [0, 1].map(
              c =>
                0.5 *
                (2 * p1[c] +
                  (p2[c] - p0[c]) * t +
                  (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t * t +
                  (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * t * t * t)
            )
          );
        }
      }
      line.push(pts[SEG]);
      for (const back of [1, 0]) {
        const b = (i * 2 + (back ? 0 : 1)) * (FN + 1) * 2,
          // (the locks nearest his ears lie on top)
          z = 0.03 + (q.fore ? 0.12 : (CREST.length - i) * 0.011) + (back ? 0 : 0.0055);
        for (let j = 0; j <= FN; j++) {
          const [ax, ay] = line[Math.max(0, j - 1)],
            [bx, by] = line[Math.min(FN, j + 1)],
            l = Math.hypot(bx - ax, by - ay) || 1,
            t = j / FN,
            // (broadest a third of the way down, cut to a point)
            w =
              (q.w / 2) * (t < 0.35 ? 0.75 + t * 1.1 : 1.135 * Math.pow(1 - (t - 0.35) / 0.65, 0.55)) +
              (back ? 0.014 : 0);
          for (let s = 0; s < 2; s++) {
            const n = (b + j * 2 + s) * 3,
              d = s ? -1 : 1;
            mPos[n] = line[j][0] - ((by - ay) / l) * w * d;
            mPos[n + 1] = line[j][1] + ((bx - ax) / l) * w * d - (back && j === FN ? 0.02 : 0);
            mPos[n + 2] = z;
          }
        }
      }
    });
    mGeo.attributes.position.needsUpdate = true;
  }
  // straws caught in it, until a comb brings them out
  const straws = [
    [1, 3],
    [4, 2],
    [6, 4],
    [8, 3]
  ].map(([l, j], i) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.022, 0.01), P0('#dcb558'));
    m.rotation.z = 0.5 - i * 0.7;
    m.userData.live = true;
    ijNeck.add(m);
    return { m, l, j, out: false };
  });
  const tidy = () => 1 - locks.reduce((a, q) => a + q.knot.reduce((b, k) => b + k, 0) / SEG, 0) / locks.length;
  const manePlate = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 2.6), new THREE.MeshBasicMaterial({ visible: false }));
  manePlate.position.set(0.12, 0.72, 0.12);
  manePlate.userData.live = true;
  ijNeck.add(manePlate);
  // his comb on its nail, his mirror on its arm, his nightcap
  const NAIL = [A1 - 0.34, 0.82, 0.12],
    comb = puppet(KAM),
    cm = { hand: false, x: NAIL[0], y: NAIL[1], z: NAIL[2] };
  root.add(comb);
  comb.position.set(X + NAIL[0], Y + NAIL[1], Z + NAIL[2]);
  const mirror = puppet(SPIEGEL);
  mirror.position.set(X + A0 - 0.9, Y + 2.72, Z + 0.2);
  root.add(mirror);
  box(1.0, 0.06, 0.06, WOOD, A0 - 0.44, 3.22, 0.14);
  const cap = puppet(MUTS),
    PEG = [A1 - 0.42, 1.26, 0.06];
  root.add(cap);

  /* ---------------- the hay ---------------- */
  const RX = (A2 + A3) / 2 - 0.02,
    RY = 0.78;
  box(0.98, 0.08, 0.1, WOOD, RX, RY - 0.12, 0.2);
  box(1.06, 0.08, 0.1, WOOD, RX, RY + 0.52, 0.5);
  for (const s of [-1, 1]) box(0.08, 0.08, 0.46, WOOD, RX + s * 0.5, RY + 0.52, 0.3);
  for (let i = 0; i < 6; i++) {
    const m = box(0.05, 0.72, 0.05, WOOD2, RX - 0.42 + i * 0.168, RY - 0.12, 0.35);
    m.rotation.x = 0.44;
  }
  const rackHay = live();
  rackHay.position.set(X + RX, Y + RY + 0.42, Z + 0.32);
  root.add(rackHay);
  for (const [dx, dy, dz, s, r] of [
    [-0.18, -0.12, -0.03, 1.0, 0.2],
    [0.2, -0.1, -0.02, 1.0, -0.3],
    [0, 0.14, 0.01, 1.25, 0.05],
    [0.02, -0.3, -0.05, 1, 0]
  ]) {
    const m = puppet(HOOI);
    m.position.set(dx, dy, dz);
    m.scale.setScalar(s);
    m.rotation.z = r;
    rackHay.add(m);
  }
  const rackHit = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 1.05, 0.5),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  rackHit.position.set(X + RX, Y + RY + 0.25, Z + 0.34);
  rackHit.userData.live = true;
  root.add(rackHit);
  // an armful: 'weg' (in the rack), 'vinger', 'arm', 'val', 'ligt', 'bek' (who: whose)
  const wads = Array.from({ length: 6 }, () => {
    const m = puppet(HOOI);
    m.visible = false;
    root.add(m);
    return { m, mode: 'weg', x: 0, y: 0, z: 0, vy: 0, size: 1, t: 0, a: 0 };
  });
  let inArm = null;
  const handsAt = () => {
    const h = S.hand();
    return [(h.x - OX - X + girl.face * 0.1) / K, (h.y - Y + 0.02) / K, (h.z - OZ - Z + 0.06) / K];
  };
  const fresh = () => {
    const w = wads.find(q => q.mode === 'weg') || wads.filter(q => q.mode === 'ligt').sort((a, b) => b.t - a.t)[0];
    if (!w) return null;
    Object.assign(w, { mode: 'weg', taken: false, size: 1, t: 0, vy: 0, a: 0, x: RX, y: RY + 0.45, z: 0.6 });
    return w;
  };
  const wadKey = {};
  const letGo = () => {
    if (!inArm) return;
    inArm.mode = 'val';
    inArm.vy = 0.5;
    inArm = null;
    girl.poseName = null;
  };
  const intoArms = w => {
    if (inArm && inArm !== w) letGo();
    S.hands.take(wadKey, letGo);
    inArm = w;
    w.mode = 'arm';
    sfx.rustle();
  };
  const outOfArms = () => {
    if (!inArm) return;
    inArm = null;
    S.hands.free(wadKey);
    if (girl.poseName === 'hold') girl.poseName = null;
  };

  /* ---------------- walking up to them ---------------- */
  const SPOT = {
      oud: [-1.95, 0.9],
      ijdel: [-6.3, 0.9],
      hooi: [2.0, 1.1],
      trog: [4.6, 1.35]
    },
    walk = (n, then = () => {}, near = 0.3) => S.walkThen(OX + X + SPOT[n][0] * K, OZ + Z + SPOT[n][1] * K, then, near),
    awayFrom = (px, pz) => {
      const [hx, hz] = her();
      return Math.hypot(hx - px, hz - pz);
    },
    inYard = () => {
      const [hx, hz] = herW();
      return S.where() === 'kasteel' && !S.flying() && hx > -5.2 && hx < 8 && hz > 0 && hz < 3.6;
    },
    free = () => !S.playing() && !S.flying(),
    byOud = () => inYard() && awayFrom(-1.6, 0.9) < 1.9,
    byIjdel = () => inYard() && awayFrom(-5.55, 0.9) < 1.75,
    byRack = () => inYard() && awayFrom(RX, 1) < 1.9,
    reach = to => {
      if (!girl.walking && !inArm) girl.poseName = 'up';
      girl.face = to < her()[0] ? -1 : 1;
      girl.view = 'side';
    },
    unreach = () => {
      if (girl.poseName === 'up') girl.poseName = null;
    };
  let time = 0,
    // how long she has stood still (and left the horses alone)
    still = 0,
    lastAt = [0, 0],
    touching = null,
    touchAt = null,
    snoreT = 3;

  /** a horse's head under her finger. at(): the plane it is in; rub(point, how far, how): while it moves; tap: a short touch */
  const stroke = (name, obj, near, at, rub, tap, done = () => {}) => {
    let last = null,
      from = null,
      t0 = 0,
      far = 0;
    const stop = () => {
      unreach();
      touching = touchAt = null;
      done();
    };
    S.drag(obj, {
      start(cx, cy) {
        if (!free() || !near() || (inArm && name !== 'ijdel')) return false;
        const p = S.fingerAt(cx, cy, at());
        if (!p) return false;
        last = own(p);
        from = [cx, cy];
        far = 0;
        t0 = performance.now();
        touching = name;
        touchAt = last;
        reach(last[0]);
        rub(last, 0, [0, 0], true);
      },
      move(cx, cy) {
        const p = S.fingerAt(cx, cy, at());
        if (!p) return;
        const q = own(p),
          d = [q[0] - last[0], q[1] - last[1]];
        far = Math.max(far, Math.hypot(cx - from[0], cy - from[1]));
        touchAt = q;
        rub(q, Math.hypot(...d), d, false);
        last = q;
        reach(q[0]);
      },
      end() {
        if (far < 8 && performance.now() - t0 < 450) tap(last);
        stop();
      },
      cancel: stop
    });
  };

  /* the old one: behind his ear is the best spot there is; his nose, his neck will do too */
  for (const m of [head, ear, neck])
    stroke(
      'oud',
      m,
      byOud,
      () => V3(...noseAt()),
      (p, d) => {
        const [px, py] = pollAt(),
          [nx, ny] = noseAt(),
          atEar = Math.hypot(p[0] - px, p[1] - py) < 0.55,
          atNose = Math.hypot(p[0] - nx, p[1] - ny) < 0.4;
        o.wake = 6;
        o.rub += d;
        o.bliss = clamp(o.bliss + d * (atEar ? 0.34 : 0.13), 0, 1);
        if (atEar) o.ear = clamp((px - p[0]) * 2.4, -0.9, 0.9);
        if (o.rub > 1.1) {
          o.rub = 0;
          if (atNose) breath(0.8);
          else sfx.swish(1);
          if (atEar && o.bliss > 0.55) sfx.hum(0.5);
        }
      },
      () => {
        o.flick = 1;
        o.wake = 6;
        o.nudge = 0.9;
        breath(1);
      },
      () => {
        // (he would like a little more of that)
        if (o.bliss > 0.35) o.after = 1.1;
      }
    );
  const goOud = () => {
    if (!free()) return;
    if (byOud()) {
      o.swish = 1;
      o.flick = 1;
      sfx.thud();
    } else walk('oud', () => S.faceTo(OX + X, OZ + Z));
  };
  for (const m of [head, ear, neck, body, tail]) S.tap(m, goOud, m === body ? 'stalgroot' : undefined);
  /** a warm breath out of his nose: a few soft paper puffs */
  function breath(v = 1) {
    const [nx, ny, nz] = noseAt(),
      p = V3(nx - 0.12, ny - 0.02, nz + 0.05);
    S.confetti(p.x, p.y, p.z, ['#f4efe8', '#ece5e0'], 3, undefined, 0.5 * v, true);
    sfx.puff();
  }

  /* the vain one: down with the comb, or up */
  const inNeck = new THREE.Vector3(),
    asNeck = (wx, wy) => {
      inNeck.copy(V3(wx, wy, NECKZ + 0.1));
      ijNeck.worldToLocal(inNeck);
      return [inNeck.x, inNeck.y];
    };
  let combed = 0,
    strokes = { down: 0, up: 0 };
  function rake(p, d) {
    const [cx, cy] = asNeck(...p),
      // (his card is turned round: right in the world is left in his drawing)
      dx = -d[0],
      dy = d[1],
      l = Math.hypot(dx, dy);
    if (l < 1e-4) return;
    if (dy < 0) strokes.down -= dy;
    else strokes.up += dy;
    const dir = Math.atan2(dx, -dy);
    let got = 0;
    for (const q of locks) {
      let hit = false;
      for (let j = 0; j < SEG; j++) {
        const [px, py] = q.pts[j + 1] || q.root,
          f = 1 - Math.hypot(px - cx, py - cy) / 0.24;
        if (f <= 0) continue;
        hit = true;
        if (dy < -Math.abs(dx) * 0.25) {
          q.knot[j] = Math.max(0, q.knot[j] + dy * 2.6 * (0.4 + f));
          // (the way the comb goes is the way the hair stays)
          q.set[j] = clamp(q.set[j] + (clamp(dir, -0.95, 0.95) - q.set[j]) * Math.min(0.6, l * 3 * f), -1, 1);
        } else if (dy > Math.abs(dx) * 0.25) {
          q.knot[j] = Math.min(1, q.knot[j] + dy * 1.1 * (0.4 + f));
          v.cross = clamp(v.cross + dy * 0.16, 0, 1.4);
        } else q.set[j] = clamp(q.set[j] + dx * 1.5 * f, -1, 1);
        got++;
      }
      if (hit) q.vs += dx * 5;
    }
    if (got && dy < 0) v.bliss = clamp(v.bliss - dy * 0.35, 0, 1);
    combed += l;
    if (got && combed > 0.55) {
      combed = 0;
      sfx.swish(dy < 0 ? 1.6 : 0.8);
    }
    for (const s of straws)
      if (!s.out && locks[s.l].knot[s.j] < 0.35) {
        s.out = true;
        s.m.visible = false;
        const w = new THREE.Vector3();
        s.m.getWorldPosition(w);
        S.confetti(w.x, w.y, w.z + 0.1, ['#dcb558', '#e8c97e'], 2, undefined, 0.7);
        sfx.pop();
      }
  }
  const ijTap = p => {
    // (a touch on the nose: he draws it back)
    v.ear = 1;
    v.want = 0.16;
    v.look = 1.2;
    if (p) sfx.horse(1.25);
  };
  // (on his nose she strokes, anywhere else on him she combs)
  let onNose = false;
  for (const m of [manePlate, ijHead, ijBody])
    stroke(
      'ijdel',
      m,
      () => byIjdel() && !inArm,
      () => V3(IX, 1.8, NECKZ + 0.1),
      (p, d, dd, first) => {
        if (first) {
          const [nx, ny] = asNeck(...p);
          onNose = nx > 0.78 && ny > 0.3;
          if (onNose) return;
          cm.hand = true;
          cm.x = comb.position.x - X;
          cm.y = comb.position.y - Y;
        } else if (onNose) {
          v.bliss = clamp(v.bliss + d * 0.16, 0, 1);
          v.want = -0.06;
        } else rake(p, dd);
      },
      p => ijTap(onNose && p),
      () => (cm.hand = false)
    );
  const goIjdel = () => {
    if (!free()) return;
    if (byIjdel()) ijTap(true);
    else
      walk(
        'ijdel',
        () => {
          girl.face = 1;
          girl.view = 'side';
        },
        0.3
      );
  };
  for (const m of [manePlate, ijHead, ijBody, comb, mirror]) S.tap(m, goIjdel, m === mirror ? 'stalijdel' : undefined);

  /* the hay, out of the rack or up from the ground */
  const wadDrag = pick => {
    let w = null,
      from = null,
      t0 = 0,
      far = 0,
      home = 'weg';
    const drop = () => {
      if (!w || w.mode !== 'vinger') return;
      const [hx, hy] = handsAt();
      // (let go over her: into her arms)
      if (Math.hypot(w.x - hx, w.y - hy) < 0.8) intoArms(w);
      else {
        w.mode = 'val';
        w.vy = 0;
      }
    };
    return {
      start(cx, cy) {
        if (!free()) return false;
        const q = pick();
        if (!q) return false;
        w = q;
        home = w.mode;
        from = [cx, cy];
        far = 0;
        t0 = performance.now();
        if (w === inArm) outOfArms();
        w.mode = 'vinger';
        w.z = Math.max(0.75, w.z);
        const p = S.fingerAt(cx, cy, V3(w.x, w.y, w.z));
        if (p) [w.x, w.y] = [own(p)[0], Math.max(0.15, own(p)[1])];
        sfx.rustle();
      },
      move(cx, cy) {
        if (!w || w.mode !== 'vinger') return;
        far = Math.max(far, Math.hypot(cx - from[0], cy - from[1]));
        const p = S.fingerAt(cx, cy, V3(w.x, w.y, w.z));
        if (!p) return;
        const nx = clamp(own(p)[0], -8, 8),
          ny = clamp(own(p)[1], 0.15, 3.6);
        w.a = clamp(w.a + (w.x - nx) * 0.6, -0.6, 0.6);
        [w.x, w.y] = [nx, ny];
      },
      end() {
        if (far < 8 && performance.now() - t0 < 450 && w && w.mode === 'vinger') {
          // (only touched: from the rack or the ground it goes into her arms, out of her arms it falls)
          if (home === 'arm') w.mode = 'val';
          else intoArms(w);
        } else drop();
        w = null;
      },
      cancel() {
        drop();
        w = null;
      }
    };
  };
  S.drag(
    rackHit,
    wadDrag(() => (byRack() ? fresh() : null))
  );
  S.tap(
    rackHit,
    () => {
      if (free())
        walk('hooi', () => {
          S.faceTo(OX + X + RX * K, OZ + Z);
          const w = fresh();
          if (w) intoArms(w);
        });
    },
    'stalhooi'
  );
  for (const w of wads) {
    S.drag(
      w.m,
      wadDrag(() =>
        (w.mode === 'arm' && !girl.walking) || (w.mode === 'ligt' && inYard() && awayFrom(w.x, w.z) < 1.9) ? w : null
      )
    );
    S.tap(w.m, () => {
      if (w.mode === 'ligt' && free())
        S.walkBeside(OX + X + w.x * K, OZ + Z + w.z * K, () => w.mode === 'ligt' && intoArms(w), 0.55, 0.6);
    });
  }

  /* the trough: a finger draws rings in it */
  const rings = Array.from({ length: 5 }, (_, i) => {
    const m = slab(circlePts(0.2, 940 + i, 18), 0, 0.01, P0('#d3ebec'), P0('#d3ebec'), [
      circlePts(0.155, 940 + i, 18).reverse()
    ]);
    m.castShadow = false;
    m.userData.live = true;
    m.visible = false;
    root.add(m);
    return { m, t: 9 };
  });
  let ringN = 0;
  const ripple = (rx, rz) => {
    const q = rings[ringN++ % rings.length];
    q.t = 0;
    q.m.position.set(X + clamp(rx, TX - 0.6, TX + 0.6), Y + 0.375, Z + clamp(rz, TZ - 0.12, TZ + 0.12));
    sfx.blub();
  };
  {
    let last = null;
    const at = (cx, cy) => {
      const p = S.fingerAt(cx, cy, V3(TX, 0.37, TZ));
      return p ? own(p)[0] : TX;
    };
    S.drag(troughHit, {
      start(cx, cy) {
        if (!free() || !inYard() || awayFrom(TX, TZ) > 2.4) return false;
        last = at(cx, cy);
        ripple(last, TZ);
      },
      move(cx, cy) {
        const q = at(cx, cy);
        if (Math.abs(q - last) > 0.24) ripple((last = q), TZ + (ringN % 2 ? 0.07 : -0.07));
      },
      end() {}
    });
    S.tap(troughHit, () => free() && walk('trog', () => ripple(TX, TZ)), 'staltrog');
  }

  /* ---------------- the foal: all in steps, from the middle of the stable's front ---------------- */
  const foal = S.figure('stalveulen', VEULEN),
    HIDE = [0.62 * K, -1.02 * K],
    PEEK = [0.97 * K, -1.02 * K],
    OUT = [0.95 * K, 0.42],
    /** where an armful of hay is */
    hayAt = w => [w.x * K, w.z * K],
    fo = {
      mode: 'weg',
      x: HIDE[0],
      z: HIDE[1],
      way: [],
      speed: 1,
      t: 0,
      frame: 0,
      step: 0,
      side: 1,
      tame: false,
      love: 0,
      busy: false,
      tries: 0,
      met: 0
    };
  foal.x = OX + X + fo.x;
  foal.z = OZ + Z + fo.z;
  foal.y = Y;
  foal.face = -1;
  foal.act = () => foal.setFrame(fo.frame);
  const set = m => {
      fo.mode = m;
      fo.t = 0;
    },
    go = (pts, speed, m) => {
      fo.way = pts.map(p => p.slice());
      fo.speed = speed;
      set(m);
    },
    inside = () => fo.z < -0.28,
    /** who it goes to: her, or the unicorn she sits on */
    host = () => (S.riding() ? [uni.x - OX - X, uni.z - OZ - Z] : herW()),
    /** its place beside her */
    beside = () => {
      const [hx, hz] = host(),
        s = (fo.side = hx > OUT[0] ? -1 : 1);
      return [hx + s * (S.riding() ? 0.95 : 0.8), clamp(hz + 0.02, 0.42, 2.4)];
    },
    /** can it come out from under him, or does she stand right before the way out */
    doorFree = () => {
      const [hx, hz] = host();
      return Math.abs(hx - OUT[0]) > 0.95 || hz > OUT[1] + 0.8;
    },
    toSide = () => {
      const [bx, bz] = beside(),
        [hx, hz] = host();
      // (round behind her, along the old one's hooves, when its place is on her other side: in front is the unicorn's way)
      const back = Math.max(hz - 0.85, -0.05);
      return (hx - fo.x) * (hx - bx) < 0 && Math.abs(hz - fo.z) < 1
        ? [
            [fo.x, Math.min(fo.z, back)],
            [bx, back],
            [bx, bz]
          ]
        : [[bx, bz]];
    },
    letUni = () => {
      if (fo.busy) {
        // (she sits on it by now, or something else has it: then it is theirs)
        if (!S.riding() && !S.flying()) uni.busy = uni.walking = false;
        uni.strolling = false;
        fo.busy = fo.aside = fo.past = false;
        uniWay = [];
      }
    },
    /** it leaves its hay where it lies */
    leaveHay = () => {
      if (fo.eat) fo.eat.taken = false;
      fo.eat = null;
    },
    home = (speed = 1.1, m = 'naarhuis') => {
      letUni();
      leaveHay();
      fo.greeted = false;
      foal.with = null;
      go(inside() ? [PEEK] : [OUT, PEEK], speed, m);
    },
    startle = () => {
      leaveHay();
      foal.hopV = 2;
      fo.tries++;
      sfx.stableFoal(1.7);
      go(inside() ? [HIDE] : [OUT, PEEK, HIDE], 2.5, 'vlucht');
    };
  /** a small bite of the foal's; true when that was the last of it */
  const nibble = (w, much) => {
    w.size -= much;
    sfx.nibble();
    if (w.size >= 0.3) return false;
    if (w === inArm) outOfArms();
    w.mode = 'weg';
    w.taken = false;
    return true;
  };
  let uniWay = [],
    uniHeld = 0;
  stroke(
    'veulen',
    foal.g,
    () => {
      const [hx, hz] = herW();
      return (
        inYard() && Math.hypot(hx - fo.x, hz - fo.z) < 1.9 && (fo.tame || ['bij', 'snuf', 'slaapt'].includes(fo.mode))
      );
    },
    () => new THREE.Vector3(OX + X + fo.x, Y + 0.55, OZ + Z + fo.z),
    (p, d) => {
      fo.love = clamp(fo.love + d * 0.6, 0, 1);
      o.rub += d;
      if (o.rub > 1.2) {
        o.rub = 0;
        sfx.swish(1);
      }
    },
    () => {
      foal.hopV = 1.4;
      sfx.stableFoal(1.6);
    }
  );
  foal.onTap = () => {
    if (!free()) return;
    if (fo.tame && !inside()) rear();
    else goOud();
  };
  // Tame, and tapped: up on its hind legs, to be as tall as the old one. Not very high; the next time higher, and the third time
  // nearly straight up. The old one hears it each time, and answers from up there.
  const HIND = 0.21; // from the middle of its card to its hind hooves
  const rear = () => {
    if (fo.rear) return;
    if (fo.mode !== 'bij' || fo.way.length || (fo.busy && !fo.aside)) {
      // (walking, or at its hay: in a moment, when it stands)
      fo.wish = 4;
      return;
    }
    fo.wish = 0;
    fo.rear = { t: 0, n: (fo.rears = ((fo.rears || 0) % 3) + 1) };
    fo.love = 0;
    sfx.stableFoal(1.6 + fo.rear.n * 0.1);
  };
  /** every frame it is at it: how far it leans back, about its hind hooves; true while it lasts */
  const stepRear = dt => {
    const r = fo.rear;
    if (!r) return false;
    const was = r.t,
      on = s => was < s && r.t >= s;
    r.t += dt;
    const top = [0.38, 0.62, 0.85][r.n - 1],
      long = 0.9 + r.n * 0.35,
      up = Math.min(1, r.t / 0.4),
      down = clamp((r.t - long) / 0.35, 0, 1);
    let a = top * (1 - (1 - up) * (1 - up)) * (1 - down * down);
    // (its front hooves paw the air)
    if (r.t > 0.4 && r.t < long) a += Math.sin((r.t - 0.4) * 11) * 0.05;
    foal.lean = a * foal.face;
    foal.lift = Math.sin(a) * HIND;
    r.dx = -foal.face * HIND * (1 - Math.cos(a));
    if (on(long + 0.35)) {
      sfx.thud(0.4);
      S.confetti(
        OX + X + fo.x + foal.face * 0.25,
        Y + 0.05,
        OZ + Z + fo.z + 0.05,
        ['#e8d9b0', '#d8c394'],
        2 + r.n,
        undefined,
        0.8
      );
    }
    // the old one: his ears, a breath, and a low neigh
    if (on(long + 0.7)) {
      o.wake = 5;
      o.flick = 1;
      breath(1);
      sfx.horse(0.6, 0.6);
    }
    if (r.t > long + 1.1) {
      fo.rear = null;
      foal.lean = foal.lift = 0;
    }
    return true;
  };
  const hearts = (x, y, z, n = 5) => {
    const p = new THREE.Vector3(OX + X + x, Y + y, OZ + Z + z);
    S.confetti(p.x, p.y, p.z, ['#f4a6c4', '#f8dde4', '#e98f8f'], n, S.heartGeo, 1.4);
  };
  /** the hay on the ground it could go and eat */
  const foalHay = () =>
    wads.find(
      w =>
        w.mode === 'ligt' &&
        w.z > 0.3 &&
        Math.hypot(hayAt(w)[0] - fo.x, hayAt(w)[1] - fo.z) < 5 &&
        Math.abs(herW()[0] - hayAt(w)[0]) > 0.2
    );
  function stepFoal(dt, night) {
    fo.t += dt;
    fo.love = Math.max(0, fo.love - dt * 0.1);
    const here = inYard() && !S.playing(),
      [hx, hz] = host(),
      d = Math.hypot(hx - fo.x, hz - fo.z),
      moving = still < 0.15;
    let walking = false;
    // (the unicorn trots by, after her: it lets it through, whatever it was doing)
    const passes =
      uni.walking &&
      !S.riding() &&
      fo.z > 0.2 &&
      ['bij', 'naarhuis', 'eet'].includes(fo.mode) &&
      Math.abs(uni.x - OX - X - fo.x) < 1.9 &&
      Math.abs(uni.z - OZ - Z - fo.z) < 0.5;
    if (passes && !fo.dodge) {
      const back = Math.max(fo.z - 0.8, -0.2);
      fo.dodge = true;
      fo.speed = 3.4;
      fo.way = [[fo.x, back], ...(fo.mode === 'naarhuis' ? [[OUT[0], back], PEEK] : [])];
    } else if (!passes && !fo.way.length) fo.dodge = false;
    // on its way
    if (fo.way.length) {
      const [tx, tz] = fo.way[0],
        dx = tx - fo.x,
        dz = tz - fo.z,
        l = Math.hypot(dx, dz),
        s = Math.min(l, fo.speed * dt);
      if (l > 0.02) {
        fo.x += (dx / l) * s;
        fo.z += (dz / l) * s;
        if (Math.abs(dx) > 0.12) foal.face = Math.sign(dx);
      }
      if (l - s < 0.03) fo.way.shift();
      walking = true;
      fo.step += dt * (3 + fo.speed * 3.2);
    }
    const there = !fo.way.length,
      look = () => (foal.face = hx < fo.x ? -1 : 1);
    let frame = walking ? 1 + (Math.floor(fo.step) % 2) : 0;
    if (night && !['naarhuis', 'slaapt', 'vlucht'].includes(fo.mode)) home(0.9);
    else if (!here && !['weg', 'naarhuis', 'slaapt', 'vlucht'].includes(fo.mode)) home();
    else
      switch (fo.mode) {
        case 'weg':
          // behind his legs; it only looks round them at somebody who stands still
          if (there) foal.face = -1;
          if (here && still > (fo.tame ? 0.4 : 1.1) && Math.abs(hx) < 3.4 && hz < 2.2) go([PEEK], 0.5, 'gluurt');
          break;
        case 'gluurt':
          if (there) look();
          if (moving && !fo.tame && d < 2.6) go([HIDE], 1.6, 'weg');
          else if (there && still > (fo.tame ? 0.5 : 2.6) && fo.t > 0.8 && doorFree() && d < 4) {
            go([OUT], 0.75, 'uit');
          }
          break;
        case 'uit':
        case 'dichter':
          if (moving && !fo.tame) startle();
          else if (there && fo.t > (fo.mode === 'uit' ? 2.4 : 1.6) * (fo.tame ? 0.6 : 1)) {
            const w = toSide(),
              [bx, bz] = w[w.length - 1];
            if (fo.mode === 'uit' && w.length === 1 && Math.hypot(bx - fo.x, bz - fo.z) > 1.2)
              go([[fo.x + (bx - fo.x) * 0.55, fo.z + (bz - fo.z) * 0.55]], 0.6, 'dichter');
            else go(w, 0.6, 'komt');
          } else if (there) {
            look();
            frame = fo.t % 1.6 > 1 ? 8 : 0;
          }
          break;
        case 'komt':
          if (moving && !fo.tame) startle();
          else if (there) set('snuf');
          break;
        case 'snuf':
          look();
          if (moving && !fo.tame) {
            startle();
            break;
          }
          frame = fo.t % 0.7 < 0.45 ? 3 : 0;
          if (!S.riding() && !inArm && !girl.walking && !girl.poseName) {
            girl.poseName = 'hold';
            girl.face = fo.x < hx ? -1 : 1;
            girl.view = 'side';
            fo.hand = true;
          }
          if (Math.floor(fo.t / 0.7) !== Math.floor((fo.t - dt) / 0.7)) sfx.sniff();
          if (fo.t > 2.1) {
            fo.tame = true;
            hearts(fo.x, 0.9, fo.z + 0.1, 3);
            set(S.riding() ? 'neus' : 'bij');
          }
          break;
        case 'bij':
          // it stays with her; a hand on its neck and its eyes fall shut
          if (fo.rear) break;
          if (there && moving && d < fo.near && d < 1.3 && Math.abs(hz - fo.z) < 0.6) {
            // (she comes right at it: a step back, towards the old one)
            go([[fo.x + Math.sign(fo.x - hx) * 0.15, Math.max(hz - 0.8, -0.15)]], 2.4, 'bij');
          } else if (inArm && there && d < 1.2) {
            // (hay in her arms: it has some of that)
            look();
            frame = fo.t % 0.9 < 0.5 ? 3 : 0;
            if (Math.floor(fo.t / 0.9) !== Math.floor((fo.t - dt) / 0.9)) nibble(inArm, 0.16);
          } else if (fo.love > 0.12) {
            frame = 5;
            look();
            if (fo.t > 5) fo.t = 5;
          } else if (there && d < 0.6) {
            // (she has come to stand right on it)
            go(toSide(), 2.4, 'bij');
          } else if (d > 1.12 && there && fo.t > 0.6 && !uniWay.length && (still > 0.5 || d > 4.2))
            go(toSide(), 1.25, 'bij');
          else if (there) {
            look();
            frame = fo.t % 4 < 0.5 ? 8 : 0;
            const w = foalHay();
            if (w && !w.taken) {
              w.taken = true;
              fo.eat = w;
              const [ax, az] = hayAt(w);
              go([[ax + (fo.x > ax ? 0.48 : -0.48), az - 0.03]], 1, 'eet');
            } else if (fo.t > 3.4 && still > 1 && !inArm && !fo.greeted && !S.riding() && !uni.away && hatched())
              meet();
          }
          break;
        case 'komuni':
          // the unicorn comes round to it
          look();
          if (still < 0.1 && d > 1.8) {
            letUni();
            set('bij');
          } else if (!uniWay.length) {
            uni.walking = uni.strolling = false;
            set('neus');
          } else if (fo.t > 9) {
            letUni();
            set('bij');
          }
          break;
        case 'neus': {
          // nose to nose
          const ux = uni.x - OX - X;
          foal.face = ux < fo.x ? -1 : 1;
          uni.face = -foal.face;
          uni.view = 'side';
          foal.with = uni;
          frame = fo.t < 1.1 ? 0 : fo.t < 2.8 ? 5 : 8;
          if (fo.t > 1.1 && fo.t - dt <= 1.1) sfx.sniff();
          if (fo.t > 2.8 && fo.t - dt <= 2.8) {
            hearts((ux + fo.x) / 2, 0.95, fo.z + 0.15, 6);
            sfx.stableFoal(1.6);
            foal.hopV = 2.2;
            uni.hopV = 2.4;
            fo.met++;
            fo.greeted = true;
          }
          if (fo.t > 4) {
            letUni();
            foal.with = null;
            // (and off, a round of the yard for joy)
            const s = hx > 0 ? -1 : 1;
            go(
              [
                [fo.x + s * 0.3, 1.55],
                [clamp(hx + s * 3.4, -3, 4), 1.9],
                [clamp(hx + s * 2.7, -3, 4), 1.55],
                [clamp(hx + s * 2.3, -3, 4), 1.85]
              ],
              2.1,
              'dolt'
            );
          }
          break;
        }
        case 'dolt':
          if (!(foal.hop > 0) && walking) foal.hopV = 1.3;
          if (there) set('bij');
          break;
        case 'eet': {
          const w = fo.eat;
          if (!w || w.mode !== 'ligt') {
            fo.eat = null;
            set('bij');
          } else if (there) {
            foal.face = hayAt(w)[0] < fo.x ? -1 : 1;
            frame = fo.t % 0.8 < 0.55 ? 7 : 3;
            if (Math.floor(fo.t / 0.8) !== Math.floor((fo.t - dt) / 0.8)) {
              if (nibble(w, 0.18)) {
                fo.eat = null;
                set('bij');
              }
            }
          }
          break;
        }
        case 'vlucht':
          foal.with = null;
          if (there) {
            foal.face = -1;
            frame = 6;
            if (fo.t > 1.6) {
              still = Math.min(still, 0);
              set('weg');
            }
          } else if (fo.t < 0.35) frame = 6;
          break;
        case 'naarhuis':
          if (there) set(night ? 'slaapt' : fo.tame ? 'gluurt' : 'weg');
          break;
        case 'slaapt':
          frame = 4;
          foal.face = -1;
          if (!night && fo.t > 1) set('weg');
          break;
      }
    if (fo.hand && (fo.mode !== 'snuf' || girl.walking)) {
      fo.hand = false;
      if (girl.poseName === 'hold' && !inArm) girl.poseName = null;
    }
    // (called to be ridden, halfway: it goes at once, and the foal has another look at who that is)
    if (fo.busy && (S.riding() || S.flying() || S.playing())) {
      letUni();
      if (fo.mode === 'komuni') set('bij');
    }
    // the unicorn does not stand between the two of them: it steps to her other side, and waits
    if (fo.aside && still < 0.1 && !['komuni', 'neus'].includes(fo.mode)) {
      const ux = uni.x - OX - X,
        s = Math.sign(hx - ux) || 1;
      // (off after her: round in front of the foal, when that stands in the way)
      if ((fo.x - ux) * s > 0 && Math.abs(uni.z - OZ - Z - fo.z) < 0.7) {
        fo.aside = false;
        fo.past = true;
        const lane = Math.max(fo.z, hz) + 0.95;
        uniWay = [
          [ux, lane],
          [fo.x + s * 0.9, lane]
        ];
      } else letUni();
    }
    if (
      !fo.busy &&
      here &&
      still > 0.35 &&
      !S.riding() &&
      !uni.away &&
      !uni.busy &&
      hatched() &&
      ['gluurt', 'uit', 'dichter', 'komt', 'snuf', 'bij'].includes(fo.mode) &&
      !fo.way.length &&
      Math.abs(hx - fo.x) > 0.6 &&
      Math.abs(hx - fo.x) < 4.4
    ) {
      const s = Math.sign(fo.x - hx) || 1,
        ux = uni.x - OX - X;
      if ((ux - hx) * s > -0.7) {
        fo.busy = fo.aside = uni.busy = true;
        const z = hz + 0.95;
        uniWay = [
          [ux, z],
          [hx - s * 0.98, hz + 0.86]
        ];
      }
    }
    if (fo.aside && !uniWay.length && fo.mode !== 'komuni') {
      uni.walking = uni.strolling = false;
      uni.face = Math.sign(fo.x - hx) || 1;
      uni.view = 'side';
    }
    // on its way there, or round to the foal
    if (fo.busy && uniWay.length) {
      const [tx, tz] = uniWay[0],
        dx = OX + X + tx - uni.x,
        dz = OZ + Z + tz - uni.z,
        l = Math.hypot(dx, dz),
        // (quick when it has somebody to get out from in front of)
        go = Math.min(l, (fo.past || uniWay.length > 1 ? 2.8 : 1.6) * dt),
        ux = uni.x,
        uz = uni.z;
      uni.strolling = uni.walking = true;
      uni.view = 'side';
      if (Math.abs(dx) > 0.1) uni.face = Math.sign(dx);
      if (l > 0.06) S.move(uni, (dx / l) * go, (dz / l) * go);
      // (there, or held up by something for a while: on to the next)
      uniHeld = Math.hypot(uni.x - ux, uni.z - uz) < go * 0.3 ? uniHeld + dt : 0;
      if (l < 0.06 || uniHeld > 0.4) {
        uniHeld = 0;
        uniWay.shift();
      }
    }
    if (fo.past && !uniWay.length) letUni();
    // (it goes somewhere, or she does: down on its four legs at once)
    if (fo.rear && (fo.mode !== 'bij' || walking || S.playing())) {
      fo.rear = null;
      foal.lean = foal.lift = 0;
    }
    if (fo.wish > 0 && (fo.wish -= dt) > 0 && here && fo.mode === 'bij' && !fo.way.length) rear();
    if (stepRear(dt)) frame = 0;
    foal.x = OX + X + fo.x + (fo.rear?.dx || 0);
    foal.z = OZ + Z + fo.z;
    foal.walking = walking;
    fo.near = d;
    fo.frame = frame;
  }
  const hatched = () => S.quest.stage === 'baby';
  function meet() {
    const s = Math.sign(fo.x - herW()[0]) || 1,
      ux = uni.x - OX - X,
      tx = fo.x + s * 0.98;
    fo.busy = true;
    fo.aside = false;
    uni.busy = true;
    uniWay = [];
    // (round in front of the two of them, unless it stands on that side already)
    if ((ux - fo.x) * s < 0.6) uniWay.push([ux, fo.z + 1.0], [tx + s * 0.25, fo.z + 1.0]);
    uniWay.push([tx, fo.z + 0.02]);
    set('komuni');
  }

  /* ---------------- every frame ---------------- */
  /** what his nose goes to just now: [x, y] from his neck's foot, and how fast */
  function oudWants(night) {
    const close = byOud() && !S.playing();
    if (o.meal && (o.meal.mode === 'ligt' || o.meal.mode === 'val')) return [...toNose(o.meal.x + 0.1, 0.24), 1.6];
    // hay in a hand: his nose goes after it, wherever she holds it
    const w = wads.find(q => q.mode === 'vinger' || (q.mode === 'arm' && close));
    if (w && inYard()) {
      const q = toNose(w.x + 0.12, w.y),
        l = Math.hypot(...q);
      if (l < 2.9 && q[0] > 0.2) return [...(l > 2.35 ? q.map(k => (k / l) * 2.35) : q), 2.2];
    }
    if (touching === 'oud' && touchAt) {
      const [hx] = her();
      return [...toNose(clamp(hx + 0.62 / K, -1.35, -0.6), (0.86 - o.bliss * 0.15) / K), 1.2];
    }
    if (o.nudge > 0 && close) {
      const [hx] = her();
      return [...toNose(clamp(hx + 0.36 / K, -1.7, -0.6), 0.9 / K), 2.4];
    }
    if (night && o.wake <= 0) return [1.42, -0.52, 0.5];
    if (close && o.seen > 0.7) {
      const [hx] = her(),
        // (with the foal beside her he holds his chin over the two of them)
        over = fo.z > 0 && fo.x < 0.4 * K && fo.x > -2.4 * K;
      return [...toNose(clamp(hx + 0.56 / K, -1.45, -0.55), (over ? 1.2 : 0.98) / K), 0.75];
    }
    return [REST[0], REST[1], 0.7];
  }
  function stepOud(dt, night) {
    o.seen = byOud() ? o.seen + dt : 0;
    o.wake = Math.max(0, o.wake - dt);
    o.nudge = Math.max(0, o.nudge - dt);
    o.chew = Math.max(0, o.chew - dt);
    o.flick = Math.max(0, o.flick - dt * 1.6);
    o.swish = Math.max(0, o.swish - dt * 0.7);
    if (touching !== 'oud') {
      o.bliss = Math.max(0, o.bliss - dt * 0.2);
      o.ear *= Math.max(0, 1 - dt * 4);
    }
    if (o.after > 0 && touching !== 'oud' && (o.after -= dt) <= 0 && byOud()) {
      o.nudge = 1.1;
      o.wake = 5;
      breath(1);
      girl.hopV = 1.1;
      sfx.giggle();
    }
    if ((o.blink -= dt) < -0.16) o.blink = 2.4 + Math.random() * 3.5;
    if (Math.random() < dt * 0.09) o.flick = 1;
    if (Math.random() < dt * 0.07) o.swish = 1;
    // hay on the ground before him: he has it
    if (!o.meal && !night)
      o.meal =
        wads.find(w => w.mode === 'ligt' && !w.taken && w.x > -2.0 && w.x < -0.4 && w.z < 1.0 && w.t > 0.8) || null;
    if (o.meal && o.meal.mode !== 'ligt') o.meal = null;
    if (o.meal) o.meal.taken = true;
    const [tx, ty, sp] = oudWants(night),
      l = Math.hypot(tx - o.x, ty - o.y),
      s = Math.min(l, l * dt * 2.1 * sp + dt * 0.05);
    if (l > 1e-3) {
      o.x += ((tx - o.x) / l) * s;
      o.y += ((ty - o.y) / l) * s;
    }
    // a mouthful
    const [nx, ny] = noseAt();
    for (const w of wads) {
      if (w.mode !== 'vinger' && w.mode !== 'arm' && w !== o.meal) continue;
      if (Math.hypot(w.x - nx, (w.y - ny) * 0.9) > 0.4) continue;
      w.t += w.mode === 'arm' ? dt : 0;
      if (o.chew <= 0) bite(w, 'oud');
    }
  }
  /** a mouthful out of an armful */
  function bite(w, who) {
    // (out of her arms once she has stopped)
    if (w === inArm && girl.walking) return;
    const h = who === 'oud' ? o : v;
    h.chew = who === 'oud' ? 1.5 : 1.2;
    w.size -= who === 'oud' ? 0.36 : 0.26;
    sfx.munch();
    const p = V3(w.x, w.y, w.z + 0.1);
    S.confetti(p.x, p.y, p.z, ['#e8c97e', '#cfa955'], 4, undefined, 0.8);
    if (w.size < 0.3) {
      if (w === inArm) outOfArms();
      w.mode = 'weg';
      w.taken = false;
      if (w === o.meal) o.meal = null;
      h.happy = 1.6;
      if (who === 'oud') o.nudge = 0.8;
    }
  }
  function poseOud(tick) {
    const br = Math.sin(time * 1.5),
      [a, b] = bend(o.x, o.y + br * 0.012);
    body.scale.y = 1 + br * 0.005;
    neck.rotation.z = a - Math.PI / 2;
    head.position.set(Math.cos(a) * LN, Math.sin(a) * LN, 0.05);
    const roll = touching === 'oud' ? Math.sin(time * 5) * 0.03 * o.bliss : 0;
    head.rotation.z = b - HA + roll;
    // (his ears: back of the head, turning after what he hears, the near one under her finger)
    const er = head.rotation.z + 0.95;
    const c = Math.cos(head.rotation.z),
      s = Math.sin(head.rotation.z),
      ep = (px, py) => [head.position.x + c * px - s * py, head.position.y + s * px + c * py];
    ear.position.set(...ep(-0.14, 0.24), 0.08);
    ear2.position.set(...ep(-0.02, 0.28), -0.03);
    const flick = o.flick > 0 ? Math.sin(o.flick * 18) * 0.35 * o.flick : 0,
      droop = o.bliss * 0.7;
    ear.rotation.z = er + 0.1 + flick + droop + o.ear * 0.5;
    ear2.rotation.z = er - 0.25 - flick * 0.4 + droop * 0.4;
    tail.rotation.z = -0.05 + Math.sin(time * 1.1) * 0.03 - Math.sin(o.swish * 9) * 0.35 * o.swish;
    const sleepy = S.eve() > 0.55 && o.wake <= 0,
      e =
        sleepy || o.bliss > 0.3 || o.blink < 0 || o.happy > 0
          ? 1
          : o.flick > 0.6 || (o.x > REST[0] + 0.5 && hasHay())
            ? 2
            : 0;
    head.frame(e + (o.chew > 0 && tick % 4 < 2 ? 3 : 0));
  }
  const hasHay = () => wads.some(w => w.mode === 'vinger' || w.mode === 'arm');
  function stepIjdel(dt, night) {
    v.chew = Math.max(0, v.chew - dt);
    v.ear = Math.max(0, v.ear - dt * 1.4);
    v.look = Math.max(0, v.look - dt);
    v.proud = Math.max(0, v.proud - dt);
    if ((v.blink -= dt) < -0.16) v.blink = 2 + Math.random() * 3;
    if (touching !== 'ijdel') v.bliss = Math.max(0, v.bliss - dt * 0.25);
    // ruffled the wrong way: he shakes his head, and it is worse
    if (v.cross > 0.9 && v.shake <= 0) {
      v.shake = 1;
      v.cross = 0;
      sfx.horse(0.8);
    }
    v.cross = Math.max(0, v.cross - dt * 0.12);
    const w = wads.find(
      q => (q.mode === 'vinger' || q.mode === 'arm') && Math.hypot(q.x - (IX - 1.05), q.y - 1.6) < 1.5
    );
    let goal = 0.02 + Math.sin(time * 0.9) * 0.012;
    if (night) goal = -0.48;
    else if (w) goal = clamp((w.y - 1.75) * 0.75, -0.6, 0.2);
    else if (v.look > 0) goal = v.want;
    else if (v.proud > 0) goal = 0.17;
    else if (touching === 'ijdel') goal = 0.05 + v.bliss * 0.08;
    else if (byIjdel()) goal = -0.1;
    const was = v.a;
    v.a += (goal - v.a) * Math.min(1, dt * 2.6);
    if (v.shake > 0) {
      v.shake = Math.max(0, v.shake - dt * 1.5);
      v.a += Math.sin(v.shake * 26) * 0.045 * v.shake;
    }
    const va = (v.a - was) / Math.max(dt, 1e-3);
    for (const q of locks) {
      q.vs += (-q.sw * 46 - q.vs * 5.5 - va * 5.5) * dt;
      q.sw = clamp(q.sw + q.vs * dt, -0.8, 0.8);
    }
    const n = tidy();
    if (!v.was && n > 0.82) {
      // combed: he has a look at himself
      v.was = true;
      v.proud = 3.4;
      sfx.chime();
      const p = V3(IX - 0.3, 2.5, 0.5);
      S.confetti(p.x, p.y, p.z, ['#fbf5ea', '#f2c65c'], 6, S.starGeo, 1.2);
    } else if (v.was && n < 0.6) v.was = false;
    // hay: out of a hand only
    if (w && !night) {
      const nx = IX - 0.06 - (Math.cos(v.a) * 1.2 - Math.sin(v.a) * 0.72) + 0.08,
        ny = 1.2 + Math.sin(v.a) * 1.2 + Math.cos(v.a) * 0.72;
      if (Math.hypot(w.x - nx, w.y - ny) < (w.mode === 'arm' ? 1 : 0.46) && v.chew <= 0) bite(w, 'ijdel');
    }
    if (v.happy > 0) v.happy -= dt;
    if (o.happy > 0) o.happy -= dt;
  }
  const headTop = new THREE.Vector3();
  function poseIjdel(tick) {
    ijNeck.rotation.z = v.a;
    const back = v.cross > 0.2 || v.shake > 0 ? 0.75 : 0,
      fl = v.ear > 0 ? Math.sin(v.ear * 16) * 0.3 * v.ear : 0;
    ijEar.rotation.z = -0.1 + back + fl;
    ijEar2.rotation.z = -0.3 + back * 0.8;
    const night = S.eve() > 0.55,
      e =
        night || v.bliss > 0.3 || v.proud > 0 || v.blink < 0 || v.happy > 0 ? 1 : v.cross > 0.2 || v.shake > 0 ? 2 : 0;
    ijHead.frame(e + (v.chew > 0 && tick % 4 < 2 ? 3 : 0));
    mirror.frame(tidy() > 0.72 ? 1 : night ? 2 : 0);
  }
  function stepComb(dt) {
    let [gx, gy, gz, ga] = [...NAIL, 0];
    if (cm.hand && touchAt) [gx, gy, gz, ga] = [touchAt[0], touchAt[1] + 0.02, 0.16, 0];
    const k = Math.min(1, dt * (cm.hand ? 26 : 7));
    cm.x += (gx - cm.x) * k;
    cm.y += (gy - cm.y) * k;
    cm.z += (gz - cm.z) * k;
    comb.position.set(X + cm.x, Y + cm.y, Z + cm.z);
    comb.rotation.z = ga;
  }
  function stepCap(eve) {
    const k = smooth(clamp((eve - 0.35) / 0.4, 0, 1));
    const [px, py] = toNeck([121, 46]);
    headTop.set(px, py, 0.22);
    ijNeck.localToWorld(headTop);
    const [hx, hy] = own(headTop),
      hz = (headTop.z - OZ - Z) / K;
    cap.position.set(
      X + PEG[0] + (hx - PEG[0]) * k,
      Y + PEG[1] + (hy - PEG[1]) * k + Math.sin(k * Math.PI) * 0.35,
      Z + PEG[2] + (hz - PEG[2]) * k + Math.sin(k * Math.PI) * 0.1
    );
    // (on his head it leans back; on the peg it hangs)
    cap.rotation.z = -0.05 - k * (0.1 + v.a);
    cap.scale.setScalar(0.8 + k * 0.35);
  }
  function stepWads(dt) {
    for (const w of wads) {
      w.m.visible = w.mode !== 'weg';
      if (w.mode === 'weg') continue;
      if (w.mode === 'arm') {
        if (S.playing() || S.riding() || S.where() !== 'kasteel') {
          outOfArms();
          w.mode = 'weg';
          continue;
        }
        if (!inYard()) {
          // (the stable's hay stays at the stable: she puts it down at the edge of the yard)
          outOfArms();
          w.mode = 'val';
          w.vy = 0.3;
          continue;
        }
        girl.poseName = 'hold';
        [w.x, w.y, w.z] = handsAt();
        w.a = 0;
      } else if (w.mode === 'val') {
        w.vy -= 6 * dt;
        w.y += w.vy * dt;
        w.a += dt * 0.6;
        if (w.y < 0.16) {
          w.y = 0.16;
          w.mode = 'ligt';
          w.t = 0;
          w.taken = false;
          // (never where nobody could come at it)
          w.z = clamp(w.z, 0.75, 5);
          sfx.rustle();
        }
      } else if (w.mode === 'ligt') w.t += dt;
      else if (w.mode === 'vinger') w.a *= 1 - Math.min(1, dt * 5);
      w.m.position.set(X + w.x, Y + w.y, Z + w.z);
      w.m.rotation.z = w.a;
      w.m.scale.set(w.size, w.size * (w.mode === 'ligt' ? 0.8 : 1), 1);
    }
  }

  layMane();
  stepCap(S.eve());
  const lampAt = V3(LX, LY + 0.1, 1.0);
  return {
    /** the ways of looking at it (before the bank's own shot in the set's list; their zones do not touch it) */
    shots: [
      [
        'stal-ijdel',
        [-5.2, -0.5, -3.9 * K, 1.12],
        { ax: -2.9, fx: 0.25, az: 0.5, fz: 0.4, span: 6.4, tall: 4.4, rise: 0.08, riseTall: 0.15, look: 1.15 }
      ],
      [
        'stal-groot',
        [-3.9 * K, -0.5, 1.9 * K, 1.12],
        { ax: -0.1, fx: 0.3, az: 0.5, fz: 0.4, span: 7.2, tall: 4.8, rise: 0.06, riseTall: 0.13, look: 1.3 }
      ],
      [
        'stal-hooi',
        [1.9 * K, -0.5, 8.3, 1.12],
        { ax: 1.1, fx: 0.4, az: 0.6, fz: 0.4, span: 8, tall: 5.4, rise: 0.1, look: 1.35 }
      ],
      [
        'stal',
        [-5.2, 1.12, 8.3, 4.4],
        // (from high enough to look over the hedge of the fair's wing)
        { yaw: -0.16, ax: -0.1, fx: 0.35, az: 1.2, fz: 0.5, span: 11, tall: 7.2, rise: 0.26, look: 1.6 }
      ]
    ].map(([name, q, { ax, az, look, ...r }]) => ({
      name,
      zone: [X + q[0], Z + q[1], X + q[2], Z + q[3]],
      ax: X + ax,
      az: Z + az,
      ly: Y * 0.5 - 0.5 + look,
      min: 4,
      dof: 0.35,
      range: 5,
      pad: 0.25,
      ...r
    })),
    places: {
      stables: [X + 0.2, Z + 1.7],
      oldhorse: [X + SPOT.oud[0] * K, Z + SPOT.oud[1] * K],
      vainhorse: [X + SPOT.ijdel[0] * K, Z + SPOT.ijdel[1] * K],
      hayrack: [X + SPOT.hooi[0] * K, Z + SPOT.hooi[1] * K]
    },
    state: () => {
      const w3 = p =>
        V3(...p)
          .toArray()
          .map(q => +q.toFixed(3));
      return {
        oud: {
          x: +o.x.toFixed(2),
          y: +o.y.toFixed(2),
          bliss: +o.bliss.toFixed(2),
          chew: o.chew > 0,
          nudge: o.nudge > 0
        },
        foal: {
          mode: fo.mode,
          x: +fo.x.toFixed(2),
          z: +fo.z.toFixed(2),
          tame: fo.tame,
          love: +fo.love.toFixed(2),
          met: fo.met,
          fled: fo.tries,
          still: +still.toFixed(1)
        },
        ijdel: {
          tidy: +tidy().toFixed(3),
          set: +(locks.slice(0, CREST.length).reduce((a, q) => a + q.set[3], 0) / CREST.length).toFixed(3),
          cross: +v.cross.toFixed(2),
          shake: +v.shake.toFixed(2),
          straws: straws.filter(s => !s.out).length,
          a: +v.a.toFixed(3),
          chew: v.chew > 0
        },
        hay: wads.map(w => ({ mode: w.mode, size: +w.size.toFixed(2), x: +w.x.toFixed(2), z: +w.z.toFixed(2) })),
        // (the air over their ears, under the beam: never below 0)
        air: [
          [ijEar, LOW - 0.13],
          [ear, TALL - 0.08]
        ].map(([m, beam]) => +(beam - (new THREE.Box3().setFromObject(m).max.y - Y) / K).toFixed(2)),
        touching,
        rings: ringN,
        spots: {
          oudOor: w3(pollAt()),
          oudNeus: w3(noseAt()),
          veulen: w3([fo.x / K, 0.55 / K, fo.z / K]),
          manen: w3([IX + 0.05, 1.95, NECKZ + 0.1]),
          ijdelNeus: w3([IX - 1.1, 1.85, NECKZ + 0.1]),
          bak: w3([TX - 0.3, 0.37, TZ]),
          rek: w3([RX, RY + 0.3, 0.4]),
          arm: inArm ? w3([inArm.x, inArm.y, inArm.z]) : null
        }
      };
    },
    step(e) {
      const { dt, tick, stepped } = e,
        eve = S.eve(),
        night = eve > 0.55;
      time += dt;
      // how long she has stood still
      const [hx, hz] = her();
      if (Math.hypot(hx - lastAt[0], hz - lastAt[1]) > 0.012 || girl.walking) still = 0;
      else still += dt;
      lastAt = [hx, hz];
      const close = S.where() === 'kasteel' && !S.flying() && hx > -14 && hx < 14 && hz > -3 && hz < 12;
      stepOud(dt, night);
      stepFoal(dt, night);
      stepIjdel(dt, night);
      stepComb(dt);
      stepWads(dt);
      if (stepped) {
        // (poses are held, like stop motion)
        poseOud(tick);
        poseIjdel(tick);
      }
      if (stepped || touching === 'ijdel') layMane();
      for (const s of straws) {
        if (s.out) continue;
        const p = locks[s.l].pts[s.j + 1];
        s.m.position.set(p[0], p[1], 0.16);
      }
      stepCap(eve);
      for (const q of rings) {
        if (q.t > 0.9) {
          q.m.visible = false;
          continue;
        }
        q.t += dt;
        q.m.visible = true;
        q.m.scale.set(0.4 + q.t * 1.4, 1, 0.3 + q.t * 0.7);
      }
      const flame = 0.94 + Math.sin(time * 7.3) * 0.04;
      glow.emissiveIntensity = smooth(clamp((eve - 0.2) / 0.5, 0, 1)) * 0.8 * flame;
      lampG.rotation.z = Math.sin(time * 0.8) * 0.03;
      lamp.position.copy ? lamp.position.copy(lampAt) : 0;
      lamp.position.x = X + LX * K;
      lamp.position.z = Z + 1;
      lamp.intensity = eve * 3 * flame;
      if (night && close && (snoreT -= dt) < 0) {
        snoreT = 4.5 + Math.random() * 3;
        if (inYard() && o.wake <= 0 && !S.playing()) sfx.snore();
      }
    }
  };
}
