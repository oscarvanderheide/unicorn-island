// The living rose maze (docs/islands/kasteel-plan.md, 3). A terrace between the lake and the court, full of hedges.
//   the planters   three round ones, each with a piece of hedge across its middle, from corner to corner: it always joins its
//                  four ways two by two, so one passage opens as another closes
//   the handles    a wooden post with four arms and a big rose on it. She leans on an arm and walks a quarter round with it,
//                  and the planter with roses of the same colour turns along, wherever it is; the picture goes over to it.
//                  A tap: a quarter. A finger that holds an arm: as far as she likes, and it falls into its notch
//   the way        two quarters: the red one at the fork, and the white one on the peacock's lawn, with its planter beside it and
//                  the stairs in sight. The yellow one, by the stone unicorn, and the white garden are there to find. Every
//                  arrangement she can make has a way out (tests/t-paper-kasteel-doolhof.mjs, ONLY=rules, tries them all)
//   to meet        the peacock's lawn, the gardener asleep in the wheelbarrow, the rose-grown stone unicorn, a rabbit
//                  with two tiny doors, and white roses that glow at night
import { THREE, rng, paper, slab, card, circlePts, whiteEdge } from './kit.js';
import { E, S as SM, P, U, C, piece, ink, line, eye } from './cut.js';
import { peacock, rabbit } from './critters2.js';
import { KK } from './lands.js';

const { M } = KK,
  TAU = Math.PI * 2,
  Q = Math.PI / 2,
  smooth = k => k * k * (3 - 2 * k);

/* ---------------- the plan of it (the set's measure) ---------------- */
// the planters, each with its rose and what lies on its four sides
export const CELLS = [
  { x: 8.8, z: -3.1, rose: '#cf5f62', rose2: '#e79a94', N: 'N', E: 'E', S: 'S', W: 'N' },
  { x: 2, z: -3.1, rose: '#fbf3e4', rose2: '#f1dcc0', N: 'X', E: 'N', S: 'Z', W: 'M' },
  { x: -3, z: -3.1, rose: '#ecb94c', rose2: '#f6d88c', N: 'C', E: 'M', S: 'Z', W: 'W' }
];
/** the handles: [x, z] of each planter's post */
export const POSTS = [
  [7.85, -0.42],
  [4.35, -4.75],
  [-1.15, -5.8]
];
// at first she can only come to the gardener; with the way through to the court open, the straight one
const START = [1, 1, 0],
  OPEN = [0, 0, 0];
/** the rooms between: S the fork, E the gardener, N the peacock's lawn and the way behind it, Z the long way by the wall, M a
 *  nook, C the stone unicorn, W the secret garden, X the foot of the stairs */
const ROOMS = [
  ['S', 6.9, -1.5, 10.35, 2],
  ['E', 10.35, -4.65, 13.4, 1],
  ['N', 3.7, -6.8, 13.4, -4.65],
  ['N', 3.55, -4.7, 7.25, -1.5],
  ['Z', -4.5, -1.55, 6.75, 1],
  ['M', -1.45, -4.65, 0.45, -1.55],
  ['C', -4.5, -6.8, 0.2, -4.65],
  ['X', 0.2, -8, 3.65, -4.65],
  ['W', -7.4, -6.8, -4.55, 1]
];
/** which ways planter i joins when it stands so (0: its hedge from the north-west to the south-east) */
const joins = (i, b) => {
  const c = CELLS[i];
  return b
    ? [
        [c.N, c.W],
        [c.S, c.E]
      ]
    : [
        [c.N, c.E],
        [c.S, c.W]
      ];
};
/** all the rooms she can walk to from `room` with the planters as `bits` */
export const rooms = (room, bits) => {
  const got = new Set([room]);
  for (let more = true; more;) {
    more = false;
    bits.forEach((b, i) =>
      joins(i, b).forEach(([a, c]) => {
        if (got.has(a) !== got.has(c)) {
          got.add(a).add(c);
          more = true;
        }
      })
    );
  }
  return got;
};
export const HANDLE_ROOM = ['S', 'N', 'C'];
export { START };

/* ---------------- drawings ---------------- */
const cheek = (g, x, y, a, b) => ink(g, 'rgba(226,120,110,.4)', E(x, y, a, b));
const BARK = '#b98a5c',
  BARK2 = '#9b7048';
/** the gardener on a heap of leaves in the wheelbarrow. Frames: asleep under the hat, a deep breath, awake and waving */
function tuinman(g, f) {
  // the far handle, the wheel, the legs
  piece(g, BARK2, C(214, 150, 306, 128, 5, 5), 0.6);
  piece(g, '#8f7460', E(66, 186, 27, 27));
  ink(g, '#cdb79a', E(66, 186, 15, 15));
  ink(g, '#8f7460', E(66, 186, 5, 5));
  piece(g, BARK2, C(210, 160, 214, 210, 6, 6), 0.6);
  // leaves it lies on
  piece(
    g,
    '#8fb06c',
    SM([
      [58, 128],
      [92, 100],
      [150, 106],
      [214, 88],
      [256, 116],
      [244, 146],
      [70, 146]
    ])
  );
  // boots over the edge, green trousers, a cream shirt
  piece(g, '#7a5a3e', E(58, 98, 14, 20, 0.2));
  piece(g, '#8a6848', E(76, 94, 14, 20, 0.3));
  piece(
    g,
    '#6f8f63',
    SM([
      [66, 108],
      [92, 92],
      [146, 96],
      [170, 118],
      [150, 136],
      [80, 128]
    ])
  );
  piece(
    g,
    '#f1e4cb',
    SM([
      [142, 98],
      [196, 78],
      [222, 100],
      [214, 132],
      [150, 136]
    ])
  );
  const up = f === 1 ? -5 : 0;
  // the head on the edge
  piece(g, '#c97c48', E(238, 78, 29, 27));
  piece(g, '#f0c39c', E(234, 78, 25, 24));
  if (f === 2) {
    eye(g, 226, 74, 3.6);
    eye(g, 241, 72, 3.6);
    cheek(g, 222, 83, 5, 3.5, 0.4);
    line(g, '#8d4f3a', 2.6, [
      [228, 86],
      [235, 90],
      [243, 85]
    ]);
    piece(g, '#e9c77c', E(250, 58, 40, 12, 0.5));
    piece(g, '#e9c77c', E(255, 47, 22, 17, 0.5));
    // an arm up
    piece(g, '#f1e4cb', C(184, 96, 168, 52, 9, 7));
    piece(g, '#f0c39c', E(166, 44, 10, 10));
  } else {
    // the hat over the eyes; it goes up and down with every breath
    line(g, '#8d4f3a', 2.4, [
      [228, 93],
      [235, 95],
      [241, 92]
    ]);
    piece(g, '#e9c77c', E(236, 66 + up, 42, 13, -0.08));
    piece(g, '#e9c77c', E(238, 52 + up, 24, 18, -0.08));
    line(g, '#d98f86', 5, [
      [215, 60 + up],
      [238, 62 + up],
      [260, 57 + up]
    ]);
    // the hands together on the belly
    piece(g, '#f1e4cb', C(200, 100, 164, 108 + up * 0.4, 9, 7));
    piece(g, '#f0c39c', E(160, 107 + up * 0.4, 10, 8));
  }
  // the barrow's tray before it all, a rose in its side
  piece(
    g,
    BARK,
    P([
      [48, 122],
      [270, 122],
      [236, 176],
      [92, 176]
    ])
  );
  line(g, BARK2, 2.2, [
    [64, 140],
    [256, 140]
  ]);
  line(g, BARK2, 2.2, [
    [78, 158],
    [246, 158]
  ]);
  piece(g, BARK, C(206, 172, 318, 142, 5, 5), 0.6);
}
const TUINMAN = { w: 330, h: 222, draw: tuinman, frames: 3, size: 0.98, does: ['sleep', 'breathe', 'wave'] };

/** a stone unicorn on its foot, grown over with roses */
function steenhoorn(g) {
  const st = '#c9c2c4',
    s2 = '#aea7ad',
    s3 = '#dbd5d3';
  piece(
    g,
    s2,
    P([
      [40, 262],
      [220, 262],
      [228, 300],
      [32, 300]
    ])
  );
  piece(
    g,
    st,
    P([
      [52, 246],
      [208, 246],
      [208, 264],
      [52, 264]
    ])
  );
  for (const [x, y, x2, y2] of [
    [92, 180, 88, 246],
    [168, 184, 172, 246]
  ])
    piece(g, s2, C(x, y, x2, y2, 11, 9));
  piece(
    g,
    s2,
    SM([
      [62, 150],
      [34, 176],
      [36, 226],
      [54, 214],
      [58, 184],
      [78, 170]
    ])
  );
  piece(
    g,
    st,
    U(
      E(128, 164, 66, 38),
      SM([
        [150, 160],
        [158, 112],
        [172, 76],
        [204, 84],
        [204, 132],
        [186, 176]
      ])
    )
  );
  for (const [x, y, x2, y2] of [
    [108, 190, 110, 246],
    [152, 192, 142, 246]
  ])
    piece(g, st, C(x, y, x2, y2, 12, 10));
  piece(
    g,
    st,
    SM([
      [166, 84],
      [184, 62],
      [214, 72],
      [236, 100],
      [226, 116],
      [196, 112]
    ])
  );
  piece(
    g,
    s3,
    P([
      [190, 64],
      [204, 62],
      [216, 14]
    ]),
    0.7
  );
  piece(
    g,
    s2,
    SM([
      [176, 60],
      [156, 74],
      [144, 112],
      [146, 146],
      [160, 120],
      [172, 88]
    ])
  );
  ink(g, '#8f8890', E(204, 86, 4, 4.6));
  // the roses have climbed up it
  const R = rng(63);
  line(g, '#7f9f62', 5, [
    [52, 296],
    [74, 230],
    [96, 176],
    [140, 150],
    [168, 116]
  ]);
  for (const [x, y] of [
    [56, 284],
    [66, 252],
    [82, 214],
    [94, 178],
    [120, 150],
    [150, 144],
    [170, 112],
    [186, 268],
    [206, 284],
    [170, 290]
  ]) {
    piece(g, '#7f9f62', E(x + 12, y + 6, 13, 7, 0.5), 0.5);
    piece(g, R() > 0.5 ? '#ecb94c' : '#f3cd77', E(x, y, 13, 12), 0.7);
    ink(g, '#d99d34', E(x + 1, y + 1, 5, 5));
  }
}
const STEENHOORN = { w: 262, h: 310, draw: steenhoorn, frames: 1, size: 1.85, thing: true, does: ['stand'] };

/** a white rose to pick (a card of the island's cardField) */
export const WITROOS = {
  w: 80,
  h: 116,
  size: 0.42,
  n: 2,
  pick: true,
  border: 3,
  draw(g, v) {
    const x = v ? 44 : 36;
    line(g, '#7f9f62', 4, [
      [40, 112],
      [x, 70],
      [x, 40]
    ]);
    piece(g, '#8fae6b', E(x + 14, 78, 13, 6, -0.5), 0.5);
    piece(g, '#8fae6b', E(x - 13, 90, 13, 6, 0.5), 0.5);
    piece(g, '#f3e6d2', E(x, 34, 23, 21), 0.8);
    piece(g, '#fcf6ea', E(x + 1, 30, 16, 14), 0.5);
    ink(g, '#e6cfae', E(x + 2, 29, 6, 5));
  }
};

/** what grows in the maze (before the island's cardField is built) */
export function mazePlants(flora) {
  // the secret garden: two beds of white roses, thick, one kind; and none anywhere else
  for (const [x0, x1, z, n] of [
    [-7.15, -5.0, -6.45, 9],
    [-7.15, -6.2, -1.7, 4],
    [-7.2, -6.3, -0.9, 4],
    [-7.15, -5.1, 0.2, 8]
  ])
    for (let i = 0; i < n; i++)
      flora.add('witroos', x0 + ((x1 - x0) * i) / (n - 1), M, z + (i % 2) * 0.24, {
        v: i,
        scale: 0.92 + (i % 3) * 0.1
      });
}

export function rozendoolhof(S, { box, root, stage, HEDGE, HEDGE2, lawn }) {
  const { girl, sfx } = S,
    [OX, OZ] = S.at([0, 0]),
    P0 = c => paper(c),
    H = 0.76; // (inside they are lower than she is tall: she comes out above them, and the ways between stay in sight)
  let time = 0;

  /* ---------------- hedges ---------------- */
  const bush = (x0, z0, x1, z1, h = H) => {
    box(x1 - x0, h, z1 - z0, HEDGE, (x0 + x1) / 2, M, (z0 + z1) / 2);
    box(x1 - x0 - 0.1, 0.07, z1 - z0 - 0.1, HEDGE2, (x0 + x1) / 2, M + h, (z0 + z1) / 2);
    S.wall((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2);
  };
  const W = 0.25, // half as thick as a hedge
    G = 0.66, // half as wide as a gap
    [A, B, D] = CELLS;
  // the two long rows, north and south of the planters
  for (const [z, list] of [
    [
      -4.65,
      [
        [D.x - 1.8, D.x - G],
        [D.x + G, B.x - G],
        [B.x + G, 3.9],
        [6.75, A.x - G],
        [A.x + G, 13.35]
      ]
    ],
    [
      -1.55,
      [
        [D.x - 1.8, D.x - G],
        [D.x + G, B.x - G],
        [B.x + G, A.x - G],
        [A.x + G, 10.6]
      ]
    ]
  ])
    for (const [a, b] of list) bush(a, z - W, b, z + W);
  // the planters' sides, each with its gap
  for (const c of CELLS)
    for (const s of [-1, 1]) {
      const x = c.x + s * 1.55;
      bush(x - W, -4.4, x + W, c.z - G);
      bush(x - W, c.z + G, x + W, -1.8);
    }
  for (const [x, z0, z1] of [
    [-4.55, -6.7, -4.9],
    [-4.55, -1.3, 0.56],
    [0.2, -6.7, -4.9],
    [3.65, -6.7, -4.9],
    [6.75, -1.3, 0.56],
    [10.35, -1.3, 0.56]
  ])
    bush(x - W, z0, x + W, z1);
  // the four corners round each planter, hollowed out by its turning
  const R0 = 1.46;
  for (const c of CELLS)
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        const a0 = Math.asin(G / R0),
          pts = [[1.32, 1.32]];
        for (let k = 0; k <= 6; k++) {
          const a = a0 + (Q - 2 * a0) * (k / 6);
          pts.push([Math.cos(a) * R0, Math.sin(a) * R0]);
        }
        const p = pts.map(([x, z]) => [c.x + sx * x, c.z + sz * z]);
        if (sx * sz < 0) p.reverse();
        const corner = slab(p, M + H, H, HEDGE, HEDGE);
        corner.userData.through = true;
        root.add(corner);
        S.solid({ x: c.x + sx * 1.36, z: c.z + sz * 1.36, r: 0.36 });
      }

  /* ---------------- roses ---------------- */
  const petalMat = new Map(),
    roseMat = c => {
      if (!petalMat.has(c)) {
        const m = paper(c).clone();
        m.emissive = new THREE.Color(c);
        m.emissiveIntensity = 0.26;
        petalMat.set(c, m);
      }
      return petalMat.get(c);
    };
  /** a rose of paper rings on a face: s its size, `ry` which way it looks */
  const rosette = (to, x, y, z, s, c1, c2, ry = 0, rx = 0) => {
    const g = new THREE.Group();
    for (const [r, c, d] of [
      [1, c1, 0],
      [0.66, c2, 0.02],
      [0.32, c1, 0.04]
    ]) {
      const m = card(circlePts(r * s, Math.round(x * 31 + z * 17 + r * 9), 9), 0.03, roseMat(c), whiteEdge);
      m.position.z = d;
      m.castShadow = false;
      m.userData.through = true;
      g.add(m);
    }
    g.position.set(x, y, z);
    g.rotation.set(rx, ry, 0, 'YXZ');
    to.add(g);
    return g;
  };
  // an arch of roses over the south gap of each planter, in its own colour: so she knows it again from afar
  const half = (r1, r0, n = 14) => [
    ...Array.from({ length: n + 1 }, (_, i) => [Math.cos((Math.PI * i) / n) * r1, Math.sin((Math.PI * i) / n) * r1]),
    ...Array.from({ length: n + 1 }, (_, i) => [
      Math.cos(Math.PI - (Math.PI * i) / n) * r0,
      Math.sin(Math.PI - (Math.PI * i) / n) * r0
    ])
  ];
  const deco = new THREE.Group();
  root.add(deco);
  const archway = (x, z, cols, r = 0.94) => {
    const m = card(half(r, r - 0.16), 0.36, HEDGE2, HEDGE);
    m.position.set(x, M + H + 0.06, z);
    m.userData.through = true;
    deco.add(m);
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * ((i + 0.5) / 7),
        [c1, c2] = cols[i % cols.length];
      rosette(
        deco,
        x + Math.cos(a) * (r - 0.1),
        M + H + Math.sin(a) * (r - 0.1),
        z + 0.23,
        i % 2 ? 0.13 : 0.17,
        c1,
        c2
      );
    }
  };
  for (const c of CELLS) archway(c.x, -1.55, [[c.rose, c.rose2]]);
  // (the way out has no arch, it would hide her: roses of all three colours on both its corners)
  for (const u of [-1, 1])
    for (let k = 0; k < 5; k++) {
      const c = CELLS[k % 3];
      rosette(
        deco,
        B.x + u * (0.84 + (k % 3) * 0.24),
        M + 0.3 + Math.floor(k / 3) * 0.3 + (k % 2) * 0.08,
        -4.38,
        0.13,
        c.rose,
        c.rose2
      );
      if (k < 3) rosette(deco, B.x + u * (0.84 + k * 0.24), M + H + 0.08, -4.6, 0.15, c.rose, c.rose2, 0, -1.1);
    }
  S.glue(deco);

  /* ---------------- the planters ---------------- */
  const L2 = 1.34,
    cells = CELLS.map((c, i) => {
      const g = new THREE.Group();
      g.userData.live = true;
      g.position.set(c.x, M, c.z);
      root.add(g);
      g.add(slab(circlePts(1.42, 500 + i, 28), 0.06, 0.08, P0('#cbb08a'), P0('#a98a62')));
      g.add(slab(circlePts(1.24, 510 + i, 28), 0.075, 0.02, lawn, lawn));
      box(L2 * 2, 0.16, 0.5, '#b98a5c', 0, 0.06, 0, 0, g);
      box(L2 * 2 - 0.08, H - 0.16, 0.4, HEDGE, 0, 0.2, 0, 0, g);
      box(L2 * 2 - 0.18, 0.07, 0.3, HEDGE2, 0, H + 0.04, 0, 0, g);
      for (const s of [-1, 1])
        for (let k = 0; k < 6; k++)
          rosette(
            g,
            -1.08 + k * 0.43,
            0.36 + ((k * 5 + (s > 0 ? 0 : 2)) % 3) * 0.15,
            s * 0.215,
            k % 2 ? 0.13 : 0.17,
            c.rose,
            c.rose2,
            s > 0 ? 0 : Math.PI
          );
      S.glue(g);
      const pegs = [-1.12, -0.67, -0.22, 0.22, 0.67, 1.12].map(u => {
        const o = { x: c.x, z: c.z, r: 0.2 };
        S.solid(o);
        return { o, u };
      });
      return { ...c, g, pegs, a: 0, to: 0, bit: 0, shake: 0 };
    });
  /** the hedge across the middle stands at angle a (0: from the north-west to the south-east) */
  const put = c => {
    c.g.rotation.y = -Math.PI / 4 - c.a;
    const dx = Math.cos(Math.PI / 4 + c.a),
      dz = Math.sin(Math.PI / 4 + c.a);
    for (const { o, u } of c.pegs) o.move(c.x + dx * u, c.z + dz * u);
  };

  /* ---------------- the handles ---------------- */
  const posts = POSTS.map(([x, z], i) => {
    const g = new THREE.Group(),
      c = CELLS[i];
    g.userData.live = true;
    g.position.set(x, M, z);
    root.add(g);
    g.add(slab(circlePts(0.34, 520 + i, 16), 0.07, 0.08, P0('#cbb08a'), P0('#a98a62')));
    box(0.16, 0.62, 0.16, BARK, 0, 0.05, 0, 0, g);
    for (let k = 0; k < 4; k++) {
      const arm = box(0.5, 0.09, 0.09, k % 2 ? BARK : '#c79a6b', 0, 0, 0, 0, g);
      arm.position.set(Math.cos(k * Q) * 0.33, 0.52, Math.sin(k * Q) * 0.33);
      arm.rotation.y = -k * Q;
    }
    // the big rose on top, leaning to the camera (on a pin of its own: it does not go round with the arms)
    rosette(root, x, M + 0.84, z + 0.02, 0.27, c.rose, c.rose2, 0, -0.55);
    S.glue(g);
    const hit = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.62, 1.2, 10),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hit.position.y = 0.6;
    g.add(hit);
    S.solid({ x, z, r: 0.12 });
    return { g, hit, x, z, i, c: cells[i], pushes: 0 };
  });

  /* ---------------- pushing ---------------- */
  // (she stands behind one of the arms, a little out from the post, and walks round with it)
  const ARM = 0.52;
  let now = null, // the post she is at
    mode = null,
    t = 0,
    a0 = 0,
    her0 = 0,
    from = null,
    turned = 0,
    want = 0,
    held = null,
    lead = 0,
    idle = 0,
    hints = 0,
    notch = 0,
    keeps = false;
  const near = p => Math.hypot(girl.x - OX - p.x, girl.z - OZ - p.z);
  const stand = (p, a) => [OX + p.x + Math.cos(a) * ARM, OZ + p.z + Math.sin(a) * ARM];
  // (the picture from high up, over the turning hedges and the stairs; how long after the turn it stays there)
  const HIGH = { span: 17, tall: 14, rise: 1.15, riseTall: 1.3, ly: 0, fx: 1, fz: 1, lag: 1, dof: 0, range: 60 },
    DOWN = 1.7;
  let aside = null;
  /** the nearest open spot round post p for whoever stands in a hedge there */
  const clearOf = p => {
    let best = null,
      far = 9;
    for (let i = 0; i < 24; i++)
      for (const r of [ARM, ARM + 0.25]) {
        const a = (i / 24) * TAU,
          q = [OX + p.x + Math.cos(a) * r, OZ + p.z + Math.sin(a) * r],
          d = Math.hypot(q[0] - girl.x, q[1] - girl.z);
        if (d < far && S.free(...q, M)) {
          far = d;
          best = q;
        }
      }
    return best;
  };
  const toy = {
    look: [0, 0],
    rate: 1.9,
    step(dt, inp) {
      const p = now,
        c = p.c;
      t += dt;
      girl.view = 'side';
      if (mode === 'pak') {
        // she takes hold of an arm
        const k = Math.min(1, t / 0.3),
          [x, z] = stand(p, her0);
        girl.x = from[0] + (x - from[0]) * k;
        girl.z = from[1] + (z - from[1]) * k;
        if (k >= 1) {
          mode = 'duw';
          t = 0;
        }
      } else if (mode === 'duw') {
        // whoever stands on the planter gets out of the way first
        const u = S.uni,
          inWay = Math.hypot(u.x - OX - c.x, u.z - OZ - c.z) < 1.3;
        if (inWay && t < 6) {
          const [ux, uz] = out(c, u);
          S.leap(ux, uz);
        } else if (!(u.lift > 0) && (held || turned || t > 0.8)) {
          // (first the picture goes up, then the hedge turns)
          // (and there it waits: it must not come running back onto what is turning)
          if (!u.busy) {
            u.busy = true;
            keeps = true;
          }
          const was = turned,
            d = want - turned;
          turned += Math.sign(d) * Math.min(Math.abs(d), dt * (held ? 2.4 : 1.05));
          c.a = a0 + turned;
          put(c);
          p.g.rotation.y = -turned - p.base;
          const [x, z] = stand(p, her0 + turned);
          girl.x = x;
          girl.z = z;
          girl.face = -Math.sin(her0 + turned) * Math.sign(d || 1) >= 0 ? 1 : -1;
          if (Math.abs(turned - was) > 1e-4) {
            girl.walking = true;
            c.shake = 1;
            if (Math.floor(turned * 5) !== Math.floor(was * 5)) sfx.knock();
            if (Math.floor(turned * 1.3) !== Math.floor(was * 1.3)) sfx.swish(1);
          }
          if (!held && Math.abs(d) < 1e-3) {
            // it falls into its notch
            sfx.thud();
            c.shake = 1.6;
            petals(c, 9);
            const n = Math.round(turned / Q);
            if (n % 2) {
              c.bit ^= 1;
              p.pushes++;
            }
            c.a = c.bit * Q;
            p.base += n * Q;
            put(c);
            mode = 'na';
            // (where the arm ends in a hedge she steps to the open side of it, while the picture is still up high)
            aside = S.free(girl.x, girl.z, M) ? null : clearOf(p);
            t = 0;
            idle = 0;
            hints = 0;
          }
        }
      } else if (mode === 'na' && aside && t < DOWN) {
        const k = Math.min(1, dt * 5);
        girl.x += (aside[0] - girl.x) * k;
        girl.z += (aside[1] - girl.z) * k;
      } else if (mode === 'na' && t > DOWN + 0.9) {
        mode = null;
        now = null;
        if (keeps) S.uni.busy = keeps = false;
        S.stopPlay();
      }
      // between the hedges she sees little: while one turns the picture goes up high, so that she sees which way opened, and
      // comes down to her again. (Under a finger only once it lets go: the hedge must not slip away from under it)
      if (mode === 'na' && t > 0.5 && t < DOWN && (inp.act || inp.move)) t = DOWN;
      const goes = (mode === 'duw' && !held) || (mode === 'na' && t < DOWN) ? 1 : 0;
      toy.shot = goes ? HIGH : undefined;
      lead += (goes - lead) * Math.min(1, dt * 2.6);
      const mx = (c.x + p.x) / 2,
        cx = OX + mx + (2 - mx) * 0.3;
      toy.look = [girl.x + (cx - girl.x) * lead, girl.z + (OZ - 3.7 - girl.z) * lead];
    }
  };
  /** the way off planter c for `u`: out by the gap closest to it, on its own side of the hedge */
  function out(c, u) {
    const lx = u.x - OX - c.x,
      lz = u.z - OZ - c.z,
      best = [
        [0, -1],
        [1, 0],
        [0, 1],
        [-1, 0]
      ].sort((a, b) => b[0] * lx + b[1] * lz - (a[0] * lx + a[1] * lz))[0];
    return [OX + c.x + best[0] * 1.95, OZ + c.z + best[1] * 1.95];
  }
  const petals = (c, n) =>
    S.confetti(OX + c.x, M + 1, OZ + c.z, [c.rose, c.rose2, c.rose2], n, S.petalGeo || S.circleGeo, 1.3);
  const take = (p, finger) => {
    if (S.playing() || now) return;
    now = p;
    mode = 'pak';
    t = 0;
    from = [girl.x, girl.z];
    // (behind the arm closest to her)
    const a = Math.atan2(girl.z - OZ - p.z, girl.x - OX - p.x);
    her0 = Math.round(a / Q) * Q;
    a0 = p.c.a;
    turned = 0;
    lead = 0;
    held = finger || null;
    want = finger ? 0 : Q;
    toy.look = [girl.x, girl.z];
    sfx.squeak();
    S.play(toy);
  };
  const angle = (p, cx, cy) => {
    const q = S.groundAt(cx, cy);
    return q ? Math.atan2(q[1] - OZ - p.z, q[0] - OX - p.x) : null;
  };
  for (const p of posts) {
    p.base = 0;
    const come = () => {
      if (S.playing()) return;
      const a = Math.atan2(girl.z - OZ - p.z, girl.x - OX - p.x),
        [x, z] = stand(p, Math.round(a / Q) * Q);
      S.walkThen(x, z, () => near(p) < 1.3 && take(p, null), 0.35);
    };
    S.tap(p.hit, come);
    let t0 = 0,
      last = 0,
      sum = 0,
      moved = 0,
      p0 = null;
    S.drag(p.hit, {
      start(cx, cy) {
        if (S.playing() || near(p) > 1.25) return false;
        const a = angle(p, cx, cy);
        if (a === null) return false;
        t0 = performance.now();
        last = a;
        sum = moved = 0;
        p0 = [cx, cy];
        return true;
      },
      move(cx, cy) {
        moved = Math.max(moved, Math.hypot(cx - p0[0], cy - p0[1]));
        const a = angle(p, cx, cy);
        if (a === null || moved < 7) return;
        sum += Math.atan2(Math.sin(a - last), Math.cos(a - last));
        last = a;
        if (!now) take(p, true);
        if (now === p && held) want = Math.max(-TAU, Math.min(TAU, sum));
      },
      end() {
        if (now === p && held) {
          held = null;
          // (let go: on to the notch it is closest to, a small push counts for one)
          const n = Math.abs(want) < 0.3 ? 0 : Math.sign(want) * Math.max(1, Math.round(Math.abs(want) / Q));
          want = n * Q;
        } else if (!now && performance.now() - t0 < 500) come();
      },
      cancel() {
        if (now === p && held) {
          held = null;
          want = Math.round(want / Q) * Q;
        }
      }
    });
  }
  const setBits = bits => {
    cells.forEach((c, i) => {
      c.bit = bits[i];
      c.a = c.bit * Q;
      put(c);
    });
  };
  setBits(stage.is.hof() ? OPEN : START);

  /* ---------------- where everybody is ---------------- */
  /** the room at (x, z): in a planter the one its hedge joins that side to. null: not in the maze */
  const roomAt = (x, z) => {
    for (const c of cells) {
      const lx = x - c.x,
        lz = z - c.z;
      if (Math.abs(lx) > 1.6 || Math.abs(lz) > 1.6) continue;
      // (which side of the hedge, and so which of its ways)
      const a = Math.PI / 4 + c.a,
        side = lx * Math.sin(a) - lz * Math.cos(a);
      return c.bit ? (side > 0 ? c.E : c.W) : side > 0 ? c.E : c.W;
    }
    const r = ROOMS.find(([, x0, z0, x1, z1]) => x >= x0 && x <= x1 && z >= z0 && z <= z1);
    return r ? r[0] : null;
  };
  let cut = 0;
  const together = dt => {
    // the hedge has closed between her and the unicorn: it flutters over
    const a = roomAt(girl.x - OX, girl.z - OZ),
      b = roomAt(S.uni.x - OX, S.uni.z - OZ);
    const apart =
      a &&
      b &&
      !now &&
      !rooms(
        a,
        cells.map(c => c.bit)
      ).has(b) &&
      Math.hypot(girl.x - S.uni.x, girl.z - S.uni.z) > 1;
    cut = apart ? cut + dt : 0;
    if (cut > 0.9) {
      cut = 0;
      S.leap(girl.x - girl.face * 0.6, girl.z + 0.25);
    }
  };

  /* ---------------- who lives here ---------------- */
  const pauw = peacock(S, 5.3, -3.3),
    haas = rabbit(S, [
      [4.6, -1.12],
      [-2.2, -1.12]
    ]);
  for (const [x, z] of [
    [4.6, -1.3],
    [-2.2, -1.3]
  ]) {
    // its two tiny doors in the hedge
    const d = card(
      [
        [-0.17, 0],
        [0.17, 0],
        [0.17, 0.2],
        ...Array.from({ length: 7 }, (_, i) => [
          Math.cos((Math.PI * i) / 6) * 0.17,
          0.2 + Math.sin((Math.PI * i) / 6) * 0.17
        ]),
        [-0.17, 0.2]
      ],
      0.05,
      P0('#7d5a40'),
      whiteEdge
    );
    d.position.set(x, M, z + 0.03);
    d.scale.setScalar(1.35);
    root.add(d);
    const f = card(half(0.24, 0.17, 8), 0.06, P0('#d9b98a'), whiteEdge);
    f.position.set(x, M + 0.27, z + 0.04);
    f.scale.setScalar(1.35);
    root.add(f);
  }
  const man = S.figure('kruiwagen', TUINMAN);
  man.x = OX + 12.2;
  man.z = OZ - 3.3;
  man.y = M;
  S.solid({ x: 12.0, z: -3.3, r: 0.4, of: ['kruiwagen'] });
  S.solid({ x: 12.6, z: -3.3, r: 0.4, of: ['kruiwagen'] });
  let awake = 0,
    wakes = 0,
    drowsy = 0;
  man.onTap = () => {
    // a light sleeper: the first tap is only a snort; the second wakes
    if (awake > 0) {
      man.hopV = 1.2;
      sfx.hello();
      return;
    }
    if (drowsy > 0) {
      awake = 5;
      wakes++;
      sfx.hello();
      S.confetti(man.x, M + 1, man.z, [A.rose, A.rose2, '#f8dde4'], 12, S.petalGeo || S.circleGeo, 1.8);
      S.coins.reward('kk-tuinman', man.x, M + 1.5, man.z);
    } else {
      drowsy = 4;
      man.hopV = 0.9;
      sfx.sniff();
    }
  };
  man.act = () => man.setFrame(awake > 0 ? 2 : Math.sin(time * 1.5) > 0.1 ? 1 : 0);
  const stone = S.figure('steenhoorn', STEENHOORN);
  stone.x = OX - 3.35;
  stone.z = OZ - 6.35;
  stone.y = M;
  S.solid({ x: -3.6, z: -6.4, r: 0.3, of: ['steenhoorn'] });
  S.solid({ x: -3.0, z: -6.4, r: 0.3, of: ['steenhoorn'] });
  stone.onTap = () => {
    sfx.chime();
    S.confetti(stone.x, M + 1.3, stone.z + 0.1, ['#ecb94c', '#f6d88c'], 9, S.petalGeo || S.circleGeo, 1.2);
  };
  // the white roses at night
  const moon = S.lamp(3, '#dfe6ff', 6, 1.5),
    shine = Array.from({ length: 7 }, (_, i) => {
      const m = new THREE.Mesh(
        new THREE.CircleGeometry(0.05, 8),
        new THREE.MeshBasicMaterial({ color: '#fff6dd', transparent: true, opacity: 0, depthWrite: false })
      );
      m.userData.live = true;
      root.add(m);
      return { m, i };
    });

  let hintT = 0;
  return {
    pauw,
    haas,
    man,
    toys: {
      doolhof: {
        toy,
        state: () => ({
          bits: cells.map(c => c.bit),
          pushes: posts.map(p => p.pushes),
          mode,
          turned: +turned.toFixed(2),
          room: roomAt(girl.x - OX, girl.z - OZ),
          uniRoom: roomAt(S.uni.x - OX, S.uni.z - OZ),
          idle: +idle.toFixed(0),
          hints
        }),
        set: o => {
          if (o.bits) setBits(o.bits);
          if (o.idle !== undefined) idle = o.idle;
        }
      },
      slaper: { f: man, state: () => ({ awake: awake > 0, wakes, frame: man.frame }) },
      steenhoorn: { f: stone, state: () => ({}) }
    },
    places: {
      maze: [8.9, 0.3],
      barrow: [11.5, -1.0],
      peacock: [5.4, -2.2],
      rabbit: [3.6, -0.4],
      white: [-5.9, -3.4],
      stoneuni: [-2.4, -5.5],
      foot: [2, -6.2]
    },
    rooms: ROOMS,
    /** the way through to the court is known: from now on it stands open when she comes back to the game */
    step(e) {
      const { dt } = e;
      time += dt;
      awake = Math.max(0, awake - dt);
      drowsy = Math.max(0, drowsy - dt);
      pauw.step(e);
      haas.step(e);
      together(dt);
      for (const c of cells) {
        c.shake *= Math.exp(-dt * 3);
        c.g.rotation.x = Math.sin(time * 26) * 0.006 * c.shake;
        c.g.rotation.z = Math.cos(time * 23) * 0.006 * c.shake;
      }
      const here = roomAt(girl.x - OX, girl.z - OZ),
        eve = S.eve();
      /* the long wait: first a handle and its planter stir together in the breeze, later petals blow from the arch at the
         stairs. No more than that */
      if (here && here !== 'X' && !stage.is.hof()) {
        idle += dt;
        hintT -= dt;
        if (hintT <= 0 && idle > 60) {
          hintT = 9;
          hints++;
          const got = rooms(
              here,
              cells.map(c => c.bit)
            ),
            q = posts.filter(p => got.has(HANDLE_ROOM[p.i]));
          const p = q[notch++ % (q.length || 1)];
          if (p) {
            p.c.shake = 3;
            p.wig = 1.4;
            petals(p.c, 4);
            sfx.squeak();
          }
          if (idle > 130)
            S.confetti(OX + B.x, M + 2.2, OZ - 4.4, [A.rose2, '#f6d88c', '#fbf3e4'], 8, S.petalGeo || S.circleGeo, 1.6);
        }
      } else idle = 0;
      for (const p of posts) {
        p.wig = Math.max(0, (p.wig || 0) - dt);
        if (now !== p) p.g.rotation.y = -p.base + Math.sin(time * 9) * 0.07 * Math.min(1, p.wig);
      }
      petalMat.get(B.rose).emissiveIntensity = 0.26 + eve * 0.45;
      moon.position.set(OX - 6.1, M + 1.3, OZ - 3.4);
      moon.intensity = eve * 2.2;
      for (const { m, i } of shine) {
        m.visible = eve > 0.2;
        if (!m.visible) continue;
        const a = time * 0.3 + i * 1.7;
        m.position.set(
          -6.1 + Math.sin(a) * 0.9,
          M + 0.75 + Math.sin(a * 1.7) * 0.3,
          (i % 2 ? -5.6 : -0.6) + Math.cos(a * 0.8) * 0.6
        );
        m.material.opacity = eve * (0.45 + 0.4 * Math.sin(time * 1.3 + i * 2));
      }
    }
  };
}
