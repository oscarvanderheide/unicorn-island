// The swan gardens (docs/islands/kasteel-plan.md, 2 · The swan gardens). A lake with a wooden swan boat she steers herself,
// a moon bridge to sail under, an island for a picnic and a dark little tunnel under the north path.
//   the boat      a tap: she steps in. The stick, the arrows, a tap or a finger on the water: there it goes, slow to start and
//                 slow to stop; it glides on, turns its bow, bumps softly. A tap on the land by a jetty, and it goes there and
//                 lets her out; a tap on her while it lies by one does too. A tap on her out on the water: the wooden wings
//                 beat, and wide rings run over the lake
//   three cygnets who are lost (nobody has to look for them: the way on is always open)
//     the dreamer    behind the reeds in the west: it thinks its reflection is a friend and will not leave it. Rings on the
//                    water break the mirror
//     the castaway   on a lily leaf in the middle, and it dares not jump: the leaf can be pushed to any bank
//     the scared one in the dark tunnel. A paper lantern floats in the east of the lake; bump it and its line
//                    catches on the swan's tail, so it comes along: with its light in the mouth of the
//                    tunnel it dares to come out
//   Each follows the boat, and by the two big swans it is home. With all three the parents make their heart.
import { THREE, rng, paper, slab, card, circlePts, inPoly, edgeDist, blob, whiteEdge } from './kit.js';
import { E, S as SM, P, piece, ink, line } from './cut.js';
import { swans } from './critters2.js';
import { bubbleOver } from './bubble.js';
import { KK, kasteelLand } from './lands.js';
import { STONE } from './castleland.js';

const { L, LAKE: Y } = KK,
  clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  smooth = k => k * k * (3 - 2 * k),
  turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

/** a cygnet: grey down, a little dark beak. Frames: floats, looks down, happy (wings up), eyes shut tight */
function kuiken(g, f = 0) {
  const dn = f === 1;
  if (f === 2)
    piece(
      g,
      '#a9a3a8',
      SM([
        [40, 62],
        [22, 36],
        [38, 32],
        [58, 54]
      ])
    );
  piece(g, '#bdb6b9', E(50, 74, 34, 21));
  piece(g, '#d9d2d0', E(54, 80, 20, 11), 0.4);
  piece(g, '#bdb6b9', dn ? E(80, 58, 19, 17) : E(74, 42, 20, 19));
  piece(
    g,
    '#6b6468',
    dn
      ? P([
          [84, 68],
          [96, 68],
          [92, 82]
        ])
      : P([
          [90, 38],
          [107, 44],
          [90, 50]
        ]),
    0.5
  );
  const [x, y] = dn ? [83, 57] : [80, 40];
  if (f === 3)
    line(g, '#4a4247', 2.6, [
      [x - 5, y + 1],
      [x, y - 1],
      [x + 5, y + 1]
    ]);
  else ink(g, '#4a4247', E(x, y, 3.2, 3.8));
  piece(
    g,
    '#a9a3a8',
    f === 2
      ? SM([
          [34, 70],
          [18, 44],
          [36, 42],
          [58, 66]
        ])
      : SM([
          [26, 70],
          [44, 62],
          [62, 72],
          [46, 84]
        ])
  );
}
// (what it can come home with: a rose petal or a feather in its beak, a paper crown on its head: frames 4 to 15)
const VONDST = [
  null,
  g =>
    piece(
      g,
      '#f08fb4',
      SM([
        [97, 38],
        [109, 48],
        [108, 68],
        [97, 78],
        [86, 68],
        [87, 50]
      ]),
      0.7
    ),
  g => {
    piece(
      g,
      '#FCF8F1',
      SM([
        [82, 66],
        [84, 48],
        [98, 28],
        [109, 16],
        [108, 34],
        [98, 54]
      ]),
      0.7
    );
    line(g, '#d9cdb8', 2, [
      [84, 62],
      [105, 24]
    ]);
  },
  g => {
    piece(
      g,
      '#f2c65c',
      P([
        [57, 30],
        [54, 8],
        [65, 18],
        [73, 5],
        [81, 18],
        [92, 8],
        [90, 30]
      ]),
      0.8
    );
    for (const x of [64, 74, 84]) ink(g, '#e8505b', E(x, 24, 2.6, 2.6));
  }
];
const KUIKEN = {
  w: 114,
  h: 100,
  draw(g, f = 0) {
    kuiken(g, f % 4);
    const v = VONDST[Math.floor(f / 4)];
    if (v) v(g);
  },
  frames: 16,
  size: 0.42,
  does: ['float', 'look down', 'happy', 'scared']
};
/** what the big swans think of: their three little ones */
const DRIE = {
  w: 260,
  h: 130,
  frames: 1,
  draw(g) {
    piece(g, '#a9d3d6', E(130, 104, 122, 18), 0.4);
    for (const [x, y, s] of [
      [2, 26, 0.72],
      [92, 36, 0.72],
      [178, 26, 0.72]
    ]) {
      g.save();
      g.translate(x, y);
      g.scale(s, s);
      kuiken(g, 0);
      g.restore();
    }
  }
};

/* ---------------- plants of the water's edge (cards of the island's cardField) ---------------- */
export const RIET = {
  w: 130,
  h: 220,
  size: 1.35,
  n: 3,
  draw(g, v) {
    const R = rng(900 + v),
      cols = ['#8fae6b', '#7f9f62', '#a3bd7a'];
    for (let i = 0; i < 9; i++) {
      const x = 18 + i * 11.5 + R() * 5,
        top = 30 + R() * 60 + Math.abs(i - 4) * 9,
        lean = (R() - 0.5) * 34;
      piece(
        g,
        cols[(i + v) % 3],
        SM([
          [x - 5, 214],
          [x - 3 + lean * 0.4, (214 + top) / 2],
          [x + lean, top],
          [x + 4 + lean * 0.4, (214 + top) / 2],
          [x + 6, 214]
        ]),
        0.7
      );
    }
    for (let i = 0; i < 2 + (v % 2); i++) {
      const x = 34 + i * 30 + R() * 8,
        y = 22 + R() * 26;
      line(g, '#7f9f62', 3, [
        [x, y + 30],
        [x + 2, 206]
      ]);
      piece(g, '#9a6f4e', E(x, y + 18, 6, 18), 0.6);
    }
  }
};
export const WILG = {
  w: 300,
  h: 330,
  size: 3.5,
  draw(g) {
    piece(
      g,
      '#8f7460',
      SM([
        [132, 322],
        [142, 220],
        [124, 140],
        [150, 90],
        [172, 140],
        [162, 220],
        [176, 322]
      ])
    );
    piece(
      g,
      '#8db072',
      SM([
        [20, 150],
        [44, 62],
        [120, 14],
        [204, 20],
        [268, 74],
        [286, 160],
        [220, 130],
        [150, 118],
        [86, 128]
      ])
    );
    // its long hair, hanging to the water
    const R = rng(77);
    for (let i = 0; i < 15; i++) {
      const x = 22 + i * 18.4,
        y0 = 84 + Math.abs(i - 7) * 7,
        y1 = 214 + R() * 74 - Math.abs(i - 7) * 5;
      if (Math.abs(i - 7) < 2) continue;
      piece(
        g,
        ['#a3c281', '#97b876', '#84a869'][i % 3],
        SM([
          [x - 8, y0],
          [x + 8, y0],
          [x + 9, (y0 + y1) / 2],
          [x + 1, y1],
          [x - 8, (y0 + y1) / 2]
        ]),
        0.7
      );
    }
  }
};

/** plants them (before the island's cardField is built) */
export function lakePlants(flora) {
  const row = (x0, z0, x1, z1, n, s = 1) => {
    for (let i = 0; i < n; i++) {
      const u = n > 1 ? i / (n - 1) : 0;
      flora.add('riet', x0 + (x1 - x0) * u, Y - 0.05, z0 + (z1 - z0) * u + (i % 2) * 0.16, {
        scale: s * (0.9 + (i % 3) * 0.08)
      });
    }
  };
  // the screen the dreamer hides behind; a bed in the south-east round the lantern's bay; a tuft by the bridge's foot
  row(-3.55, 9.55, -1.5, 10.5, 6);
  row(9.9, 11.3, 11.9, 10.9, 5, 0.92);
  row(15.0, 6.5, 15.2, 7.6, 3, 0.9);
  row(4.7, 11.9, 5.7, 12.0, 3, 0.8);
  // (behind the way, against the wall: before it, it hid her as the lake opened up)
  // (no higher than the garden wall: from the valley its crown stood over it)
  flora.add('wilg', -6.7, L, 1.62, { scale: 0.76 });
  flora.add('wilg', 17.0, L, 7.4, { flip: true });
}

export function zwanenmeer(S, { box, root, land }) {
  const { girl, sfx } = S,
    [OX, OZ] = S.at([0, 0]),
    A = kasteelLand().LAKE,
    ISLE = blob(6.9, 9.4, 2.35, 1.4, 811, 30, 0.04),
    P0 = c => paper(c),
    // (the boat's paint keeps some light on the side turned from the sun)
    paint = c => {
      const m = paper(c).clone();
      m.emissive = new THREE.Color(c);
      m.emissiveIntensity = 0.22;
      return m;
    },
    had = (k, v) => S.coins.had(k, v),
    drops = (x, z, n, up = 1.3) =>
      S.confetti(x + OX, Y + 0.08, z + OZ, ['#8fc4cc', '#cfe8ea', '#f4f8f4'], n, S.circleGeo, up);
  let time = 0;

  /* ---------------- rings on the water ---------------- */
  const rings = Array.from({ length: 12 }, () => {
    const m = new THREE.Mesh(
      new THREE.RingGeometry(0.88, 1, 26),
      new THREE.MeshBasicMaterial({ color: '#eef6f4', transparent: true, opacity: 0.6, depthWrite: false })
    );
    m.rotation.x = -Math.PI / 2;
    m.userData.live = true;
    m.visible = false;
    root.add(m);
    return { m, t: -1, to: 1, x: 0, z: 0 };
  });
  let ringN = 0;
  const ring = (x, z, to) => {
    const o = rings[ringN++ % rings.length];
    o.t = 0;
    o.to = to;
    o.x = x;
    o.z = z;
    o.m.visible = true;
  };

  /* ---------------- the jetties ---------------- */
  // x, z: where the boat lies; out: where she stands; head: how it lies
  const DOCKS = [
    { x: -2.4, z: 5.3, out: [-2.4, 3.75], face: 0 },
    { x: 3.75, z: 9.2, out: [5.35, 9.35], face: 0.3 }
  ];
  const jetty = (x, z, w, d) => {
    const n = Math.round((w > d ? w : d) / 0.24);
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n - 0.5;
      box(
        w > d ? w / n - 0.03 : w,
        0.07,
        w > d ? d : d / n - 0.03,
        i % 2 ? '#c9a878' : '#bd9a6a',
        x + (w > d ? u * w : 0),
        L - 0.02,
        z + (w > d ? 0 : u * d)
      );
    }
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        box(0.09, 0.62, 0.09, '#9b7650', x + a * (w / 2 - 0.06), L - 0.55, z + b * (d / 2 - 0.06));
  };
  jetty(-2.4, 4.3, 1.1, 0.72);
  jetty(4.62, 9.3, 0.62, 0.9);

  /* ---------------- the swan boat ---------------- */
  const boat = new THREE.Group(),
    hull = new THREE.Group();
  boat.userData.live = true;
  root.add(boat);
  boat.add(hull);
  // (its neck turns on a pin in the bow: under the bridge the swan bows)
  const neckG = new THREE.Group();
  neckG.userData.live = true;
  {
    const CREAM = paint('#f3ead9'),
      ROSE = paint('#dc9a98'),
      plan = [
        [-0.92, 0],
        [-0.72, 0.34],
        [-0.2, 0.46],
        [0.4, 0.4],
        [0.88, 0.1],
        [0.88, -0.1],
        [0.4, -0.4],
        [-0.2, -0.46],
        [-0.72, -0.34]
      ],
      inner = plan.map(([x, z]) => [x * 0.84, z * 0.76]);
    hull.add(slab(plan, 0.1, 0.24, paint('#c9a878'), CREAM));
    hull.add(slab(plan, 0.3, 0.2, ROSE, CREAM, [inner.slice().reverse()]));
    // two thwarts
    for (const x of [-0.42, 0.18]) box(0.24, 0.05, 0.66, '#bd9a6a', x, 0.2, 0, 0, hull);
    // the neck and head: one flat piece on the bow, the tail a fan at the stern
    const neck = card(
      [
        [0.52, 0.12],
        [0.94, 0.12],
        [1.02, 0.4],
        [0.92, 0.72],
        [0.78, 0.98],
        [0.8, 1.14],
        [0.93, 1.2],
        [1.06, 1.12],
        [1.12, 1.18],
        [1.06, 1.36],
        [0.86, 1.43],
        [0.66, 1.34],
        [0.58, 1.1],
        [0.66, 0.82],
        [0.72, 0.55],
        [0.6, 0.36]
      ].reverse(),
      0.13,
      CREAM,
      whiteEdge
    );
    neckG.add(neck);
    const beak = card(
      [
        [1.04, 1.13],
        [1.3, 1.1],
        [1.28, 1.18],
        [1.09, 1.27]
      ],
      0.15,
      paint('#e8a05a'),
      whiteEdge
    );
    neckG.add(beak);
    for (const s of [-1, 1]) {
      const eye = card(circlePts(0.035, 5, 10), 0.01, paint('#4a4247'), paint('#4a4247'));
      eye.position.set(0.95, 1.3, s * 0.075);
      neckG.add(eye);
    }
    for (const s of [-1, 0, 1]) {
      const t = card(
        [
          [-0.72, 0.18],
          [-1.02, 0.5],
          [-1.16, 0.78],
          [-0.86, 0.66],
          [-0.6, 0.3]
        ].reverse(),
        0.05,
        s ? CREAM : ROSE,
        whiteEdge
      );
      t.rotation.y = s * 0.28;
      hull.add(t);
    }
  }
  const wings = [-1, 1].map(s => {
    const g = new THREE.Group();
    g.position.set(-0.05, 0.24, s * 0.42);
    g.userData.live = true;
    const m = card(
      [
        [0.42, -0.06],
        [0.46, 0.14],
        [0.2, 0.34],
        [-0.3, 0.46],
        [-0.68, 0.36],
        [-0.5, 0.24],
        [-0.62, 0.12],
        [-0.36, 0.06],
        [-0.42, -0.08]
      ],
      0.05,
      paint('#fbf4e6'),
      whiteEdge
    );
    g.add(m);
    boat.add(g);
    return { g, s };
  });
  for (const m of neckG.children) m.position.x -= 0.72;
  for (const m of neckG.children) m.position.y -= 0.28;
  neckG.position.set(0.72, 0.28, 0);
  S.glue(neckG);
  S.glue(hull);
  hull.add(neckG);
  const boatHit = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.2, 1.1), new THREE.MeshBasicMaterial({ visible: false }));
  boatHit.position.y = 0.55;
  boatHit.userData.live = true;
  boat.add(boatHit);

  /* ---------------- what floats: a round thing the bow can push ---------------- */
  const PIERS = [
      [6.9, 4.2, 0.62],
      [6.9, 8.25, 0.62]
    ],
    /** how much room there is at (x, z), to the nearest bank */
    room = (x, z) => {
      const out = inPoly(A, x, z) ? edgeDist(A, x, z) : -edgeDist(A, x, z),
        isle = inPoly(ISLE, x, z) ? -edgeDist(ISLE, x, z) : edgeDist(ISLE, x, z);
      return Math.min(out, isle);
    },
    /** the way off the nearest bank */
    away = (x, z) => {
      const h = 0.06,
        gx = room(x + h, z) - room(x - h, z),
        gz = room(x, z + h) - room(x, z - h),
        l = Math.hypot(gx, gz) || 1;
      return [gx / l, gz / l];
    };
  const floater = (g, x, z, r) => {
    g.userData.live = true;
    root.add(g);
    return { g, x, z, r, vx: 0, vz: 0, spin: 0, turn: 0, home: [x, z], still: 0, pinned: false };
  };
  // the lily leaf, with a flower on its rim
  const padG = new THREE.Group();
  {
    const pts = circlePts(0.52, 401, 26).filter(([x, z]) => !(x > 0.1 && Math.abs(z) < 0.1));
    pts.splice(
      pts.findIndex(([x, z]) => x > 0 && z > 0),
      0
    );
    padG.add(slab(circlePts(0.52, 401, 26), 0.05, 0.05, P0('#7fae6a'), whiteEdge));
    padG.add(slab(circlePts(0.43, 402, 22), 0.056, 0.01, P0('#8fbd78'), P0('#8fbd78')));
    for (let i = 0; i < 6; i++) {
      const m = card(
        [
          [-0.05, 0],
          [0.05, 0],
          [0.07, 0.12],
          [0, 0.2],
          [-0.07, 0.12]
        ],
        0.015,
        P0(i % 2 ? '#f3c3d0' : '#f8dde4'),
        whiteEdge
      );
      m.position.set(-0.36 + Math.cos(i * 1.047) * 0.05, 0.06, 0.14 + Math.sin(i * 1.047) * 0.05);
      m.rotation.set(-0.5, -i * 1.047 + 1.57, 0, 'YXZ');
      padG.add(m);
    }
  }
  const pad = floater(padG, 2.7, 6.7, 0.52);
  // the paper lantern on its little raft
  const lampG = new THREE.Group(),
    glow = new THREE.MeshStandardMaterial({
      color: '#f6dc9a',
      roughness: 0.9,
      flatShading: true,
      emissive: '#f2b34a',
      emissiveIntensity: 0.55
    });
  {
    lampG.add(slab(circlePts(0.3, 411, 8), 0.05, 0.06, P0('#bd9a6a'), P0('#9b7650')));
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.21, 0.4, 6), glow);
    m.position.y = 0.26;
    m.castShadow = true;
    lampG.add(m);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.16, 6), P0('#d9776b'));
    cap.position.y = 0.54;
    cap.castShadow = true;
    lampG.add(cap);
  }
  const lantern = floater(lampG, 13.1, 9.3, 0.32),
    lampLight = S.lamp(2, '#ffc06a', 4.5, 1.6);
  const floats = [pad, lantern];
  // (and two leaves nobody sits on, to bump about)
  for (const [x, z, r] of [
    [9.2, 6.4, 0.36],
    [10.1, 7.3, 0.28],
    [0.4, 5.6, 0.3]
  ]) {
    const g = new THREE.Group();
    g.add(slab(circlePts(r, 420 + x * 3, 20), 0.045, 0.05, P0('#86b571'), whiteEdge));
    floats.push(floater(g, x, z, r));
  }

  const rope = new THREE.Mesh(new THREE.BoxGeometry(1, 0.025, 0.025), P0('#a8835a'));
  rope.userData.live = true;
  rope.visible = false;
  root.add(rope);
  /** the swan's tail has a hook for the lantern's line: bump it once and it comes along. A tap on it lets it go */
  function hook() {
    if (towed || lantern.pinned) return;
    towed = true;
    sfx.clink ? sfx.clink() : sfx.chime();
    lantern.turn = 1.2;
  }
  function unhook() {
    towed = false;
    sfx.pop();
  }

  /* ---------------- the tunnel under the north path ---------------- */
  const TX = 12.6,
    MOUTH = 4.1;

  /* ---------------- the family ---------------- */
  const big = swans(S, -1.7, 3.0, 9.35, Y),
    bigs = () => big.state().at.map((x, i) => [x, 9.35 + (i ? 0.12 : -0.12)]),
    parents = big.birds,
    think = bubbleOver(S, 'zwanendroom', DRIE, 0, 1.1),
    heart = parents[0].onTap;
  // (what each is doing: 'weg' lost, 'volgt' behind the boat, 'thuis')
  const START = [
    [-2.55, 8.95],
    [2.7, 6.7],
    [TX, 3.0]
  ];
  const kids = START.map(([x, z], i) => {
    const f = S.figure('zwaankuiken' + i, KUIKEN),
      k = {
        f,
        i,
        x,
        z,
        mode: had('kk-zwaan-' + (i + 1)) ? 'thuis' : 'weg',
        trip: null,
        has: 0,
        frame: 0,
        joy: 0,
        t: 0,
        face: 1,
        hop: 0
      };
    if (k.mode === 'thuis') [k.x, k.z] = [i * 0.6 - 0.4, 8.7];
    f.floatY = f.y = Y;
    f.x = OX + k.x;
    f.z = OZ + k.z;
    f.act = () => f.setFrame(k.frame + (k.mode === 'thuis' ? k.has * 4 : 0));
    f.onTap = () => {
      sfx.cygnet();
      if (k.mode === 'thuis') return stray(k);
      f.hopV = 1.6;
      if (k.mode !== 'weg') k.joy = 0.8;
    };
    return k;
  });
  const [dreamer, castaway, scared] = kids;
  const homeN = () => kids.filter(k => k.mode === 'thuis').length;
  for (const p of parents) {
    const tap = p.onTap;
    p.onTap = () => {
      if (homeN() === 3) tap();
      else {
        p.hopV = 1.2;
        sfx.swan();
        think.show(4.5, p, null, p.x - OX > 1.5 ? -1 : 1);
      }
    };
  }
  // the dreamer's mirror: its own picture lying on the water before it
  const mirror = (() => {
    const cv = document.createElement('canvas');
    cv.width = 228;
    cv.height = 200;
    const g = cv.getContext('2d');
    g.scale(2, 2);
    kuiken(g, 1);
    const map = new THREE.CanvasTexture(cv);
    map.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(0.5, 1.0),
      new THREE.MeshBasicMaterial({ map, transparent: true, opacity: 0.55, depthWrite: false })
    );
    // (upside down, its feet to the cygnet's)
    m.rotation.x = -Math.PI / 2;
    m.scale.y = -1;
    m.material.side = THREE.DoubleSide;
    m.userData.live = true;
    root.add(m);
    return m;
  })();
  let shaken = 0;

  /* ---------------- sailing ---------------- */
  let mode = null,
    t = 0,
    x = DOCKS[0].x,
    z = DOCKS[0].z,
    h = 0,
    vx = 0,
    vz = 0,
    tilt = 0,
    roll = 0,
    flap = 0,
    bumps = 0,
    gone = 0,
    goal = null,
    duck = 0,
    famK = 0,
    towed = false,
    from = null,
    lastRing = [x, z],
    dockAt = DOCKS[0];
  const trail = [];
  const SPEED = 2.1,
    R = 0.62;
  /** how much room the boat has there (under 0: none): the banks, the island, the feet of the bridge, the shallow mouth of
   *  the tunnel, the two big swans */
  const spare = (px, pz) => {
    let k = room(px, pz) - R;
    if (px > 11) k = Math.min(k, pz - 5.0);
    for (const [qx, qz, r] of PIERS) k = Math.min(k, Math.hypot(px - qx, pz - qz) - r - 0.5);
    for (const [qx, qz] of bigs()) k = Math.min(k, Math.hypot((px - qx) * 0.62, pz - qz) - 0.85);
    return k;
  };
  const seat = () => {
    const c = Math.cos(h),
      s = Math.sin(h);
    girl.x = OX + x - c * 0.12;
    girl.z = OZ + z + s * 0.12 + 0.06;
    girl.floatY = girl.y = Y + 0.2 + Math.sin(time * 1.6) * 0.02;
    girl.lift = 0;
    girl.poseName = 'sit';
    girl.view = 'side';
    girl.face = c >= 0 ? 1 : -1;
    girl.lean = -roll * 0.5;
  };
  const near = () => DOCKS.find(d => Math.hypot(d.x - x, d.z - z) < 0.85);
  const beat = () => {
    flap = 1;
    sfx.flutter();
    ring(x, z, 3.4);
    ring(x, z, 2.4);
    drops(x, z + 0.4, 8, 1.8);
  };
  const toy = {
    steer: true,
    // (a tap this close to her is on her, in points: small, for what she pushes lies right behind her head)
    herself: 20,
    mine: true,
    /** to the jetty that is nearest, and out */
    get off() {
      return mode === 'sail'
        ? () => {
            const d = DOCKS.reduce((a, b) => (Math.hypot(a.x - x, a.z - z) < Math.hypot(b.x - x, b.z - z) ? a : b));
            goal = { x: d.x, z: d.z, dock: d, t: 0 };
          }
        : null;
    },
    tip: {},
    look: [0, 0],
    // down at the water, close by: the bridge goes over her head and the reeds stand taller than she does
    shot: {
      yaw: 0,
      span: 8.4,
      tall: 6.6,
      rise: 0.09,
      riseTall: 0.2,
      ly: 0.95,
      fx: 1,
      fz: 1,
      lag: 1,
      dof: 0.5,
      range: 3.5
    },
    rate: 1.1,
    at: () => [OX + x, OZ + z],
    /** a finger on the water: there. On the land: to the jetty closest to it */
    aim(cx, cy) {
      if (mode !== 'sail') return null;
      let p = S.groundAt(cx, cy);
      // (from so low the picture is half maze and sky: a finger up there is no place to get out, it says which way to sail)
      if (!p || p[1] - OZ < 1.3) p = [OX + x + (cx / innerWidth - 0.5) * 9, OZ + Math.max(5.6, z - 1.4)];
      const lx = p[0] - OX,
        lz = p[1] - OZ,
        far = q => Math.hypot(q.out[0] - lx, q.out[1] - lz),
        under = lx > 6.0 && lx < 7.8 && lz > 4.6 && lz < 7.9,
        // (the dark under the stone arch, its stones and the chick in it: as close before it as the boat can lie)
        dark = lx > 11.1 && lx < 14.1 && lz > 0.6 && lz < 4.7,
        dock = !under && !dark && room(lx, lz) < -0.35 ? DOCKS.reduce((a, b) => (far(a) < far(b) ? a : b)) : null;
      let gx = lx,
        gz = lz;
      if (dark) [gx, gz] = [12.6, 5.0];
      else if (!under && !dock)
        // (a finger on the very edge: along the bank, not out of the boat)
        for (let i = 0; i < 12 && room(gx, gz) < 0.4; i++) {
          const [ax, az] = away(gx, gz);
          gx += ax * 0.08;
          gz += az * 0.08;
        }
      goal = { x: dock ? dock.x : gx, z: dock ? dock.z : gz, dock, t: 0 };
      return { x: p[0], z: p[1] };
    },
    lets: o => kids.some(k => k.f.mesh === o) || parents.some(p => p.mesh === o),
    step(dt, inp) {
      t += dt;
      const ahead = mode === 'sail' ? 0.9 : 0;
      // by the bridge the camera comes round to the side, so she is seen going through under it
      const nb = smooth(clamp(1.9 - Math.abs(x - 6.9) / 1.6, 0, 1)) * smooth(clamp((8.4 - z) / 0.9, 0, 1));
      toy.shot.yaw = -0.95 * nb;
      // (all three home: a while the picture is the family's, till the heart has been made)
      family = Math.max(0, family - dt);
      famK += ((family > 0 ? 1 : 0) - famK) * Math.min(1, dt * 1.5);
      const [[ax, az], [bx, bz]] = bigs(),
        lx = x + vx * 0.45 * ahead,
        lz = z + vz * 0.35 * ahead - 0.3;
      toy.look = [OX + lx + ((ax + bx) / 2 - lx) * famK, OZ + lz + ((az + bz) / 2 - 0.4 - lz) * famK];
      if (mode === 'in') {
        const k = Math.min(1, t / 0.7),
          e = smooth(k);
        girl.x = from[0] + (OX + x - 0.12 - from[0]) * e;
        girl.z = from[1] + (OZ + z + 0.06 - from[1]) * e;
        girl.floatY = girl.y = L + (Y + 0.2 - L) * e + Math.sin(k * Math.PI) * 0.5;
        girl.view = 'side';
        girl.poseName = k > 0.6 ? 'sit' : 'up';
        if (k >= 1) {
          mode = 'sail';
          t = 0;
          roll = 0.16;
          sfx.splash(0.4);
          ring(x, z, 1.8);
        }
        return;
      }
      if (mode === 'out') {
        const k = Math.min(1, t / 0.7),
          e = smooth(k);
        girl.x = from[0] + (OX + dockAt.out[0] - from[0]) * e;
        girl.z = from[1] + (OZ + dockAt.out[1] - from[1]) * e;
        girl.floatY = girl.y = Y + 0.2 + (L - Y - 0.2) * e + Math.sin(k * Math.PI) * 0.5;
        girl.poseName = k > 0.4 ? null : 'sit';
        girl.lean = 0;
        if (k >= 1) {
          girl.floatY = undefined;
          girl.y = L;
          girl.poseName = null;
          mode = null;
          S.stopPlay();
        }
        return;
      }
      // where to: her own push, or the place she pointed at. On the land: to the jetty nearest to it, and out
      let m = null;
      if (inp.move && !inp.destination) {
        m = inp.move;
        goal = null;
      }
      if (goal) {
        const l = Math.hypot(goal.x - x, goal.z - z);
        goal.t += dt;
        if (l < (goal.dock ? 0.5 : 0.35)) {
          const d = goal.dock;
          goal = null;
          if (d) {
            dockAt = d;
            getOut();
            return;
          }
        } else if (goal.t > 16) goal = null;
        else {
          // (the island lies between the two halves: under the bridge first)
          const [wx, wz] = way(goal.x, goal.z),
            k = Math.hypot(wx - x, wz - z) || 1,
            // (close by it slows down, so it lies still where she pointed)
            ease = goal.dock || l > 1.3 ? 1 : 0.35 + (l / 1.3) * 0.65;
          m = [((wx - x) / k) * ease, ((wz - z) / k) * ease];
        }
      }
      if (inp.act) {
        // a tap on her: the wings beat
        beat();
      }
      const sp = Math.hypot(vx, vz);
      if (m) {
        // it turns its bow first, and pulls where its bow points
        const want = Math.atan2(-m[1], m[0]),
          dh = turnTo(h, want);
        h += clamp(dh, -dt * 2.6, dt * 2.6);
        const v = SPEED * Math.min(1, Math.hypot(m[0], m[1])) * Math.max(0.15, Math.cos(dh)),
          k = Math.min(1, dt * 1.35);
        vx += (Math.cos(h) * v - vx) * k;
        vz += (-Math.sin(h) * v - vz) * k;
        roll += (clamp(dh, -1, 1) * 0.09 - roll) * Math.min(1, dt * 3);
      } else {
        // nobody pushes: it glides on
        const k = Math.exp(-dt * 0.55);
        vx *= k;
        vz *= k;
        roll *= Math.exp(-dt * 2);
      }
      const nx = x + vx * dt,
        nz = z + vz * dt,
        s0 = spare(x, z),
        // (a way that leads out of a tight spot is always open)
        free = (a, b) => {
          const k = spare(a, b);
          return k > 0 || k > s0 + 1e-5;
        };
      if (free(nx, nz)) {
        x = nx;
        z = nz;
      } else {
        const hard = sp > 0.8;
        if (free(nx, z)) {
          x = nx;
          vz *= hard ? -0.3 : 0;
        } else if (free(x, nz)) {
          z = nz;
          vx *= hard ? -0.3 : 0;
        } else {
          vx *= -0.35;
          vz *= -0.35;
        }
        if (hard) {
          bumps++;
          tilt = 0.13;
          sfx.thud();
          drops(x + Math.cos(h) * 0.9, z - Math.sin(h) * 0.9, 6, 1.4);
          ring(x, z, 1.5);
          for (const [i, [qx, qz]] of bigs().entries())
            if (Math.hypot(nx - qx, nz - qz) < 1.1) {
              parents[i].hopV = 1.4;
              sfx.flutter();
            }
        }
      }
      gone += sp * dt;
      if (Math.hypot(x - lastRing[0], z - lastRing[1]) > 0.85) {
        lastRing = [x, z];
        ring(x - Math.cos(h) * 0.5, z + Math.sin(h) * 0.5, 0.7 + sp * 0.55);
        if (sp > 0.6) sfx.swish(0.6);
      }
      const last = trail[trail.length - 1];
      if (!last || Math.hypot(last[0] - x, last[1] - z) > 0.16) {
        trail.push([x, z]);
        if (trail.length > 40) trail.shift();
      }
      seat();
    }
  };
  /** the point to make for on the way to (gx, gz): the island and the bridge's narrow passage lie in the middle */
  function way(gx, gz) {
    const east = q => q > 6.9,
      BR0 = [5.6, 6.2],
      BR1 = [8.3, 6.2];
    if (east(x) === east(gx)) return [gx, gz];
    const [a, b] = east(gx) ? [BR0, BR1] : [BR1, BR0];
    const before = east(gx) ? x < a[0] - 0.1 : x > a[0] + 0.1;
    if (before || Math.abs(z - 6.2) > 0.45) return Math.hypot(x - a[0], z - a[1]) < 0.35 ? b : a;
    return b;
  }
  function getOut() {
    mode = 'out';
    t = 0;
    from = [girl.x, girl.z];
    vx = vz = 0;
    goal = null;
    sfx.hop();
  }
  const board = () => {
    if (S.playing() || mode) return;
    const d = DOCKS.slice().sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0];
    S.walkThen(
      d.out[0] + OX,
      d.out[1] + OZ,
      () => {
        if (S.playing() || mode) return;
        dockAt = d;
        mode = 'in';
        t = 0;
        from = [girl.x, girl.z];
        goal = null;
        girl.face = 1;
        sfx.hop();
        toy.look = [OX + x, OZ + z - 0.3];
        S.play(toy);
      },
      0.7
    );
  };
  S.tap(boatHit, board, 'zwaanboot');

  /* ---------------- each of the three ---------------- */
  const follow = k => {
    if (k.mode !== 'weg') return;
    k.mode = 'volgt';
    k.t = 0;
    k.joy = 1.4;
    k.f.hopV = 2;
    sfx.cygnet();
    S.confetti(OX + k.x, Y + 0.6, OZ + k.z, ['#f4a6c4', '#f8dde4', '#e98f8f'], 7, S.heartGeo, 1.6);
  };
  const swim = (k, tx, tz, v, dt) => {
    const dx = tx - k.x,
      dz = tz - k.z,
      d = Math.hypot(dx, dz);
    if (d < 0.05) return d;
    const s = Math.min(d, v * Math.min(1, d * 1.6) * dt);
    k.x += (dx / d) * s;
    k.z += (dz / d) * s;
    if (Math.abs(dx) > 0.08) k.face = Math.sign(dx);
    return d;
  };
  /* one that is home, tapped: it leaves the row, swims off, sticks its head under, and comes back very proudly with something: a
     petal, a feather, a paper crown, by turns. It keeps it until the next time (castle: docs/characters-plan.md, section 4) */
  let finds = 0;
  /** somewhere off in open water, clear of the boat, of what floats and of the others */
  const waters = k => {
    const [ax, az] = bigs()[0],
      [bx] = bigs()[1],
      mx = (ax + bx) / 2;
    let best = null,
      top = -1e9;
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2,
        r = 1.9 + (i % 4) * 0.35,
        px = mx + Math.cos(a) * r * 1.25,
        pz = az - 0.7 + Math.sin(a) * r;
      if (room(px, pz) < 0.45 || px > 5.6 || (mode && Math.hypot(px - x, pz - z) < 1.5)) continue;
      if (floats.some(o => Math.hypot(px - o.x, pz - o.z) < o.r + 0.4)) continue;
      if (bigs().some(q => Math.hypot(px - q[0], pz - q[1]) < 1.25)) continue;
      if (kids.some(q => q !== k && Math.hypot(px - (q.trip ? q.trip.x : q.x), pz - (q.trip ? q.trip.z : q.z)) < 0.9))
        continue;
      // (towards her rather than away: she wants to see it)
      const v = -Math.hypot(px + OX - girl.x, pz + OZ - girl.z) * 0.25 - Math.abs(r - 2.2);
      if (v > top) [best, top] = [[px, pz], v];
    }
    return best;
  };
  const stray = k => {
    if (k.trip) {
      // (it is on its way: quicker)
      k.trip.haste = 1;
      return;
    }
    const to = big.state().mode || party > 0 || family > 0 ? null : waters(k);
    if (!to) {
      k.joy = 0.8;
      return;
    }
    k.trip = { x: to[0], z: to[1], step: 'off', t: 0, haste: 0, what: [3, 1, 2][finds++ % 3] };
  };
  const stepTrip = (k, dt) => {
    const q = k.trip,
      was = q.t,
      at = s => was < s && q.t >= s,
      go = s => {
        q.step = s;
        q.t = 0;
      };
    q.t += dt;
    k.frame = 0;
    if (q.step === 'off') {
      if (swim(k, q.x, q.z, 1.25 + q.haste, dt) < 0.12 || q.t > 6) {
        go('dip');
        k.has = 0;
        sfx.splash(0.3);
        ring(k.x, k.z, 1.4);
        drops(k.x, k.z + 0.1, 5, 1.2);
      }
    } else if (q.step === 'dip') {
      // head down, its tail in the air, a wiggle; and up with it
      k.frame = 1;
      k.dive = Math.min(1, q.t * 4) * (q.t > 1.25 ? Math.max(0, 1 - (q.t - 1.25) * 6) : 1);
      if (at(0.6)) ring(k.x, k.z, 1);
      if (q.t > 1.4) {
        k.dive = 0;
        k.has = q.what;
        go('up');
        sfx.chime();
        drops(k.x, k.z + 0.1, 8, 1.8);
        k.f.hopV = 1.2;
      }
    } else if (q.step === 'up') {
      k.frame = 2;
      if (q.t > 1) go('home');
    } else if (q.step === 'home') {
      // slowly, chest out, swaying: everybody has to see it
      const [ax, az] = bigs()[k.i % 2];
      k.sway = Math.sin(q.t * 5) * 0.09;
      // (before its parent's beak, on the near side: there it is seen)
      // (never in the west: the reeds stand before it there. The parent turns to it)
      const face = ax - 0.85 < -0.8 ? 1 : parents[k.i % 2].face,
        d = swim(k, ax + face * 0.85, az + 0.3, 0.95 + q.haste, dt);
      if (d < 1) parents[k.i % 2].look = face;
      if (d < 0.3 || q.t > 9) {
        k.sway = 0;
        parents[k.i % 2].look = face;
        go('show');
        for (const p of parents) p.hopV = 1;
        sfx.swan();
      }
    } else {
      k.frame = 2;
      k.face = -parents[k.i % 2].face;
      if (at(0.5)) sfx.cygnet();
      if (at(0.9)) parents[k.i % 2].hopV = 1;
      if (q.t > 2.2) {
        k.trip = null;
        parents[k.i % 2].look = 0;
      }
    }
  };
  /** as her save says (it is read after the lake is made: the ones she had brought home were lost again whenever the game opened),
   *  and lost again once the story has started over; never before her eyes */
  let first = true;
  const asSaved = () => {
    if (!first && S.where() === 'kasteel') return;
    first = false;
    for (const k of kids) {
      const home = !!had('kk-zwaan-' + (k.i + 1));
      if (home === (k.mode === 'thuis') || (!home && k.mode === 'volgt')) continue;
      k.mode = home ? 'thuis' : 'weg';
      k.trip = null;
      for (const p of parents) p.look = 0;
      k.has = 0;
      k.t = 0;
      [k.x, k.z] = home ? [k.i * 0.6 - 0.4, 8.7] : START[k.i];
    }
  };
  const stepKids = dt => {
    asSaved();
    const inBoat = mode === 'sail',
      line = kids.filter(k => k.mode === 'volgt');
    // the dreamer looks at itself, until the water moves
    if (dreamer.mode === 'weg') {
      dreamer.frame = shaken > 0.25 ? 0 : 1;
      dreamer.face = 1;
      if (shaken > 0.6) {
        dreamer.t += dt;
        dreamer.face = x > dreamer.x ? 1 : -1;
        if (dreamer.t > 1.1) follow(dreamer);
      } else dreamer.t = 0;
    }
    mirror.visible = dreamer.mode === 'weg';
    mirror.position.set(dreamer.x + 0.02, Y + 0.03, dreamer.z + 0.56);
    mirror.scale.x = dreamer.face * (1 + Math.sin(time * 19) * 0.35 * shaken);
    mirror.material.opacity = 0.55 * (1 - Math.min(1, shaken * 1.3));
    // the castaway rides its leaf; at a bank it dares
    if (castaway.mode === 'weg') {
      castaway.x = pad.x;
      castaway.z = pad.z + 0.05;
      castaway.frame = Math.hypot(pad.vx, pad.vz) > 0.25 ? 2 : Math.floor(time * 0.7) % 4 === 3 ? 3 : 0;
      castaway.face = Math.sin(time * 0.5) > 0 ? 1 : -1;
      if (room(pad.x, pad.z) < pad.r + 0.2) {
        castaway.t += dt;
        if (castaway.t > 0.5) follow(castaway);
      } else castaway.t = 0;
    }
    // the scared one, back in the dark; the light draws it out
    if (scared.mode === 'weg') {
      const lit = lantern.pinned;
      scared.frame = lit ? 0 : 3;
      scared.face = -1;
      if (lit) {
        scared.t += dt;
        if (scared.t > 1.2) swim(scared, TX + 0.55, 4.9, 0.8, dt);
        if (scared.z > 4.5) follow(scared);
      } else {
        // (it peeps when somebody sails by the mouth)
        scared.x = TX + Math.sin(time * 9) * 0.008;
        if (inBoat && Math.hypot(x - TX, z - 5) < 3 && Math.floor(time / 4) !== Math.floor((time - dt) / 4)) sfx.peep();
      }
    }
    // in a row behind the boat, or by the jetty when she is ashore; close to the big ones: home
    line.forEach((k, n) => {
      const [ax, az] = bigs()[0],
        [bx, bz] = bigs()[1],
        mx = (ax + bx) / 2,
        mz = (az + bz) / 2;
      // (with no trail yet each still has its own place in the row)
      const lag = 1.35 + n * 0.62,
        back = trail[trail.length - 1 - Math.round(lag / 0.16)] || [x - Math.cos(h) * lag, z + Math.sin(h) * lag];
      swim(k, back[0], back[1] + 0.12, 2.4, dt);
      k.frame = k.joy > 0 ? 2 : 0;
      if (Math.hypot(k.x - mx, k.z - mz) < 3.1) {
        k.mode = 'thuis';
        k.joy = 1.6;
        had('kk-zwaan-' + (k.i + 1), true);
        sfx.chime();
        for (const p of parents) p.hopV = 1.6;
        S.confetti(OX + mx, Y + 1, OZ + mz, ['#f4a6c4', '#f8dde4', '#e98f8f'], 9, S.heartGeo, 1.8);
        // (all three: the two big ones bow their heads together)
        if (homeN() === 3) {
          party = 2.2;
          family = 8;
        }
      }
    });
    for (const k of kids) {
      if (k.trip) stepTrip(k, dt);
      else if (k.mode === 'thuis') {
        const [ax, az] = bigs()[k.i % 2];
        swim(
          k,
          ax + (k.i - 1) * 0.55 + Math.sin(time * 0.4 + k.i * 2) * 0.2,
          az - 0.72 - (k.i === 1 ? 0.25 : 0),
          1.3,
          dt
        );
        k.frame = k.joy > 0 ? 2 : 0;
      }
      // (never through the boat: it paddles out of the way)
      const bx = k.x - x,
        bz = k.z - z,
        bd = Math.hypot(bx, bz) || 1;
      if (mode && bd < 1.05 && !(k === castaway && k.mode === 'weg')) {
        const p = Math.min(1.05 - bd, dt * 3);
        k.x += (bx / bd) * p;
        k.z += (bz / bd) * p;
      }
      // (nor through one another)
      for (const q of kids) {
        const ex = k.x - q.x,
          ez = k.z - q.z,
          ed = Math.hypot(ex, ez);
        if (q === k || ed > 0.5 || (k === castaway && k.mode === 'weg')) continue;
        const p = Math.min(0.5 - ed, dt * 0.9);
        k.x += (ed > 0.01 ? ex / ed : k.i - q.i) * p;
        k.z += (ed > 0.01 ? ez / ed : 0) * p;
      }
      k.joy = Math.max(0, k.joy - dt);
      const f = k.f;
      f.x = OX + k.x;
      f.z = OZ + k.z;
      f.face = k.face;
      f.lean = (k.dive || 0) * 0.9 + (k.sway || 0);
      f.floatY = f.y = Y + (k === castaway && k.mode === 'weg' ? 0.05 : -0.03) + Math.sin(time * 1.8 + k.i * 2) * 0.015;
    }
  };
  let party = 0,
    family = 0;

  return {
    toy,
    big,
    boot: {
      toy,
      state: () => ({
        mode,
        x: +x.toFixed(2),
        z: +z.toFixed(2),
        h: +h.toFixed(2),
        v: +Math.hypot(vx, vz).toFixed(2),
        bumps,
        gone: +gone.toFixed(1),
        pad: [+pad.x.toFixed(2), +pad.z.toFixed(2)],
        lantern: [+lantern.x.toFixed(2), +lantern.z.toFixed(2), lantern.pinned],
        kids: kids.map(k => k.mode),
        trips: kids.map(k => (k.trip ? k.trip.step : '') + k.has),
        shaken: +shaken.toFixed(2),
        goal: goal && [goal.x, goal.z, !!goal.dock],
        towed,
        duck: +duck.toFixed(2)
      }),
      /** (for tests) put the boat, or something that floats, somewhere */
      set(o) {
        if (o.x !== undefined) [x, z, h] = [o.x, o.z, o.h ?? h];
        if (o.pad) [pad.x, pad.z] = o.pad;
        if (o.lantern) [lantern.x, lantern.z] = o.lantern;
        for (const i of o.found || []) kids[i].mode = 'volgt';
        if (o.x !== undefined) trail.length = 0;
        vx = vz = 0;
      }
    },
    step(e) {
      const { dt } = e;
      time += dt;
      if (party > 0 && (party -= dt) <= 0) heart();
      think.step(dt);
      /* what floats, and the bow against it */
      const sp = Math.hypot(vx, vz);
      for (const o of floats) {
        o.vx *= Math.exp(-dt * 0.8);
        o.vz *= Math.exp(-dt * 0.8);
        if (mode === 'sail' && !o.pinned && !(o === lantern && towed)) {
          // (the boat is long: its bow and its middle both push)
          for (const a of [0.72, 0]) {
            const bx = x + Math.cos(h) * a,
              bz = z - Math.sin(h) * a,
              dx = o.x - bx,
              dz = o.z - bz,
              d = Math.hypot(dx, dz) || 1,
              gap = d - o.r - (a ? 0.34 : 0.46);
            if (gap < 0) {
              // (half straight away from the bow, half where the boat goes: so it stays before the bow and does not slip off)
              const nx = (dx / d) * 0.45 + (sp > 0.2 ? (vx / sp) * 0.55 : 0),
                nz = (dz / d) * 0.45 + (sp > 0.2 ? (vz / sp) * 0.55 : 0);
              o.x -= (dx / d) * gap;
              o.z -= (dz / d) * gap;
              if (o === lantern) hook();
              if (Math.hypot(o.vx, o.vz) < sp * 0.5) {
                sfx.pop();
                ring(o.x, o.z, 1.0);
                o.turn = (Math.sin(time * 9) > 0 ? 1 : -1) * 0.8;
              }
              o.vx = nx * Math.max(sp, 0.35) * 1.12;
              o.vz = nz * Math.max(sp, 0.35) * 1.12;
              vx *= 1 - dt * 0.8;
              vz *= 1 - dt * 0.8;
            }
          }
        }
        o.x += o.vx * dt;
        o.z += o.vz * dt;
        // the banks turn it back softly; and nothing stays in a corner for ever: a slow drift brings it home
        const r = room(o.x, o.z);
        if (r < o.r && !o.pinned) {
          const [ax, az] = away(o.x, o.z),
            into = o.vx * ax + o.vz * az;
          o.x += ax * (o.r - r);
          o.z += az * (o.r - r);
          if (into < 0) {
            o.vx -= ax * into * 1.3;
            o.vz -= az * into * 1.3;
          }
        }
        const quiet = Math.hypot(o.vx, o.vz) < 0.05 && Math.hypot(o.x - x, o.z - z) > 2.4;
        o.still = quiet ? o.still + dt : 0;
        if (o.still > 14 && !o.pinned && !(o === pad && castaway.mode !== 'weg')) {
          const hx = o.home[0] - o.x,
            hz = o.home[1] - o.z,
            l = Math.hypot(hx, hz);
          if (l > 0.3) {
            o.x += (hx / l) * 0.16 * dt;
            o.z += (hz / l) * 0.16 * dt;
          }
        }
        o.turn *= Math.exp(-dt * 0.7);
        o.spin += o.turn * dt;
        o.g.position.set(o.x, Y + Math.sin(time * 1.5 + o.home[0]) * 0.012, o.z);
        o.g.rotation.y = o.spin;
      }
      // the lantern on its line: it comes along behind
      if (towed) {
        const sx = x - Math.cos(h) * 0.95,
          sz = z + Math.sin(h) * 0.95,
          dx = sx - lantern.x,
          dz = sz - lantern.z,
          d = Math.hypot(dx, dz) || 1,
          LEN = 0.8;
        if (d > LEN) {
          const k = (d - LEN) * 7;
          lantern.vx += ((dx / d) * k - lantern.vx * 1.2) * dt * 2.2;
          lantern.vz += ((dz / d) * k - lantern.vz * 1.2) * dt * 2.2;
        }
        rope.visible = true;
        rope.position.set((sx + lantern.x) / 2, Y + 0.16, (sz + lantern.z) / 2);
        rope.rotation.y = -Math.atan2(dz, dx);
        rope.scale.x = d;
        // near the dark the water draws it: the line slips off, and in it goes
        if (Math.hypot(lantern.x - TX, lantern.z - 4.6) < 1.35) unhook();
      } else {
        rope.visible = false;
        const dx = TX - lantern.x,
          dz = 4.2 - lantern.z,
          d = Math.hypot(dx, dz) || 1;
        if (!lantern.pinned && d < 1.9) {
          lantern.vx += (dx / d) * dt * 1.1;
          lantern.vz += (dz / d) * dt * 1.1;
        }
      }
      if (!lantern.pinned && !towed && Math.abs(lantern.x - TX) < 0.75 && lantern.z < 4.75) {
        lantern.pinned = true;
        sfx.chime();
      }
      if (lantern.pinned) {
        lantern.x += (TX - 0.35 - lantern.x) * Math.min(1, dt * 1.4);
        lantern.z += (3.5 - lantern.z) * Math.min(1, dt * 1.1);
      }
      glow.emissiveIntensity = (lantern.pinned ? 0.95 : 0.5) + Math.sin(time * 6.1) * 0.05 + S.eve() * 0.2;
      lampLight.position.set(OX + lantern.x, Y + 0.7, OZ + lantern.z + 0.3);
      lampLight.intensity = lantern.pinned ? 1.6 : S.eve() * 1.3;

      /* rings, and the mirror they break */
      shaken = Math.max(0, shaken - dt * 0.28);
      for (const o of rings) {
        if (o.t < 0) continue;
        o.t += dt;
        const r = o.to * smooth(Math.min(1, o.t / 1.9));
        o.m.scale.setScalar(Math.max(0.05, r));
        o.m.position.set(o.x, Y + 0.015, o.z);
        o.m.material.opacity = 0.6 * (1 - Math.min(1, o.t / 1.9));
        if (dreamer.mode === 'weg' && o.to > 1.45 && Math.hypot(o.x - dreamer.x, o.z - dreamer.z) < r + 0.35)
          shaken = 1;
        if (o.t > 1.9) {
          o.t = -1;
          o.m.visible = false;
        }
      }
      stepKids(dt);
      big.step(e);

      /* the boat itself */
      if (mode !== 'sail') {
        // (lying at its jetty it straightens out)
        const d = dockAt;
        if (mode !== 'in') {
          x += (d.x - x) * Math.min(1, dt * 1.6);
          z += (d.z - z) * Math.min(1, dt * 1.6);
          h += turnTo(h, d.face) * Math.min(1, dt * 1.6);
        }
        roll *= Math.exp(-dt * 2);
      }
      const bow = x + Math.cos(h) * 0.85,
        low = mode === 'sail' && Math.abs(bow - 6.9) < 1.35 && z < 8;
      duck += ((low ? 1 : 0) - duck) * Math.min(1, dt * 3.4);
      neckG.rotation.z = -1.02 * duck;
      tilt *= Math.exp(-dt * 2.2);
      flap = Math.max(0, flap - dt * 0.8);
      boat.position.set(x, Y + Math.sin(time * 1.6) * 0.02, z);
      boat.rotation.set(0, h, 0);
      hull.rotation.set(roll + Math.sin(time * 1.1) * 0.015, 0, Math.sin(time * 7) * tilt);
      for (const w of wings) {
        const u = flap > 0 ? Math.abs(Math.sin(flap * 11)) * 1.1 : clamp(sp * 0.09, 0, 0.18);
        w.g.rotation.x = w.s * (0.22 + u);
      }
    }
  };
}
