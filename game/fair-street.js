// The street of the fair (docs/islands/regenboog-street.md): ten tall, leaning houses, five down each side and turned a little
// towards her, two gates between them, the paving, lanterns and strings of lights, and the town hall at the far end (fair-townhall.js).
//   houses   a shop below, floors above that grow a little wider, no two roofs alike. What a shop sells is on the round sign over
//            its awning; its mat and its wares lie out on the street
//   gates    west to the bridge: blue bars, and the garden has grown out through the arch and up the house, with a hedge in lamplight
//            behind it; east to the workshop: two barn doors with a footprint on
//            each; between them a sheet with prints hangs in the light. Behind the garden's a short alley, behind the workshop's one wall. They read fair.gate() every frame
//   white    the same street as blank card: dark windows, no wares, no lights, and struts with tape behind it
// One half is the mirror of the other, about the middle of the street (x = -3).
import { FLAVOURS } from './icetable.js';
import { THREE, card, slab, blob, circlePts, paper, whiteEdge, rng } from './kit.js';
import { ARCH, LINES, SPOTS, BARNDOOR, LANE } from './fair.js';
import { sweep } from './fair-dark.js';
import { townhall } from './fair-townhall.js';
import { partyHouse } from './fairshop.js';

const TAU = Math.PI * 2,
  ROSE = '#e8798f',
  CREAM = '#fff4e2',
  GOLD = '#f0c04e',
  MINT = '#7fcabb',
  SKY = '#86bfe2',
  LILAC = '#b79be3',
  ORANGE = '#ee9a5c',
  LEAF = '#9ccb7c',
  PLUM = '#4a3550',
  RED = '#d9546a',
  // blank card, a little on the blue side: the light here is yellow
  BLANK = '#f4f5fb',
  DARK = '#8f97b0',
  WOOD = '#cbb38f',
  TAPE = '#8fc4d8',
  BALLS = [ROSE, SKY, GOLD, MINT, LILAC, ORANGE];
const box = (x0, y0, x1, y1) => [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1]
  ],
  mirror = x => -6 - x,
  lit = (c, e, k) => paper(c, { extra: { emissive: e, emissiveIntensity: k } }),
  WINDOW = lit('#ffd98a', '#ffb552', 0.6),
  DEEP = 1.4,
  WIDE = 2.7,
  // (a floor above the ground floor)
  FLOOR = 1.45;
/** how high the ground floor is */
export const SHOP = 1.95;

/* ---- what each shop sells, for its round sign: [colour, outline, how far in front] ---- */
const spike = (n, a, b) =>
    Array.from({ length: n * 2 }, (_, i) => [
      Math.sin((i / n) * Math.PI) * (i % 2 ? b : a),
      Math.cos((i / n) * Math.PI) * (i % 2 ? b : a)
    ]),
  disc = (r, x = 0, y = 0) => circlePts(r, 11, 20).map(([a, b]) => [a + x, b + y]),
  heart = Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * TAU;
    return [
      0.018 * 16 * Math.sin(a) ** 3,
      0.018 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))
    ];
  });
const SELLS = {
  ice: [
    [
      '#d9a05c',
      [
        [-0.17, -0.02],
        [0.17, -0.02],
        [0, -0.32]
      ],
      0
    ],
    ['#f7a8bd', disc(0.17, 0, 0.08), 0.02],
    ['#fff4e2', disc(0.11, 0.03, 0.2), 0.04]
  ],
  balloon: [
    [SKY, disc(0.14, -0.13, 0.08), 0],
    [GOLD, disc(0.14, 0.13, 0.1), 0.02],
    [ROSE, disc(0.15, 0, 0.16), 0.04],
    [PLUM, box(-0.015, -0.3, 0.015, 0.03), 0.01]
  ],
  star: [[GOLD, spike(5, 0.31, 0.14), 0]],
  cake: [
    ['#c98a5a', box(-0.23, -0.24, 0.23, -0.02), 0],
    [
      '#f7a8bd',
      [
        [-0.26, -0.06],
        [0.26, -0.06],
        [0.21, 0.1],
        [-0.21, 0.1]
      ],
      0.02
    ],
    [RED, disc(0.06, 0, 0.17), 0.04]
  ],
  flower: [
    [LILAC, spike(8, 0.3, 0.17), 0],
    [GOLD, disc(0.1), 0.03]
  ],
  fish: [
    [
      ORANGE,
      [
        [-0.29, 0.02],
        [-0.1, 0.17],
        [0.1, 0.12],
        [0.27, 0.2],
        [0.21, 0],
        [0.27, -0.19],
        [0.1, -0.1],
        [-0.1, -0.15]
      ],
      0
    ],
    [PLUM, disc(0.03, -0.15, 0.04), 0.03]
  ],
  lolly: [
    ['#d9a05c', box(-0.025, -0.33, 0.025, 0), 0],
    [ROSE, disc(0.2, 0, 0.09), 0.02],
    ['#fff4e2', disc(0.13, 0.01, 0.09), 0.04],
    [ROSE, disc(0.06, 0, 0.09), 0.06]
  ],
  heart: [[RED, heart, 0]],
  ball: [
    [MINT, disc(0.27), 0],
    ['#fff4e2', box(-0.26, -0.06, 0.26, 0.06), 0.02],
    [ROSE, disc(0.1), 0.04]
  ],
  moon: [
    [GOLD, disc(0.27), 0],
    [CREAM, disc(0.23, 0.12, 0.05), 0.02]
  ]
};

/** every house: the middle of its front, turn, floors, wall, roof, trim, the roof's shape, what it sells, how it leans */
export const HOUSES = [
  [-10.0, 24.1, 1.05, 2, '#b5d2ee', '#4a7cb8', GOLD, 'gable', 'fish', 0.03],
  [-9.75, 21.2, 1.05, 3, '#f7b99a', '#cc4f55', SKY, 'mansard', 'balloon', -0.025],
  [-9.0, 13.6, 0.98, 3, '#cdb7ee', '#7b62c4', ROSE, 'step', 'star', 0.03],
  [-8.75, 10.7, 0.9, 2, '#f8d68a', '#dd7d3e', MINT, 'gable', 'cake', -0.03],
  [-7.5, 7.9, 0.55, 3, '#a9dccb', '#3f9c8b', ORANGE, 'mansard', 'ball', 0.025],
  [4.0, 24.1, -1.05, 3, '#a9dccb', '#3f9c8b', ORANGE, 'step', 'ice', -0.025],
  [3.75, 21.2, -1.05, 2, '#cdb7ee', '#7b62c4', ROSE, 'gable', 'flower', 0.03],
  [3.0, 13.6, -0.98, 3, '#f8d68a', '#dd7d3e', MINT, 'mansard', 'heart', -0.03],
  [2.75, 10.7, -0.9, 2, '#b5d2ee', '#4a7cb8', GOLD, 'step', 'lolly', 0.03],
  [1.5, 7.9, -0.55, 3, '#f7b99a', '#cc4f55', SKY, 'gable', 'moon', -0.025]
];
const ease = u => ((u = Math.max(0, Math.min(1, u))), u * u * (3 - 2 * u));
export const LANTERNS = [
  [-7.3, 19.9],
  // (out of the way: the picture looks in through the workshop's gate from there)
  [2.35, 20.9],
  [-7.5, 14.9],
  [1.5, 14.9]
];

export function street(S, fair) {
  const { sfx, root } = S;
  // everything that stands still, in two halves: what is in her way, and what hangs above her or lies at her feet
  const town = new THREE.Group(),
    solid = new THREE.Group(),
    airy = new THREE.Group();
  airy.userData.walkIn = true;
  town.add(solid, airy);
  const put = (g, pts, col, z = 0, y = 0, x = 0, t = 0.06, mat = null, edge = whiteEdge) => {
    const m = card(pts, t, mat || paper(col), edge);
    m.position.set(x, y, z);
    g.add(m);
    return m;
  };
  /** `kind`: 'win' is dark while it is white, 'ware' is not there yet */
  const as = (kind, m) => {
    m.userData.kind = kind;
    return m;
  };
  const strut = (g, x, h, z = 0) => {
    put(
      g,
      [
        [-0.16, 0],
        [0.16, 0],
        [0.1, h],
        [-0.1, h]
      ],
      WOOD,
      z,
      0,
      x
    );
    put(g, box(-0.36, 0, 0.36, 0.24), TAPE, z - 0.05, h - 0.2, x);
  };
  const place = (parent, x, z, turn = 0) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = turn;
    parent.add(g);
    return g;
  };
  const flat = (g, pts, y, col, d = 0.008) => {
    const m = slab(pts, y, d, paper(col), whiteEdge);
    g.add(m);
    return m;
  };

  /* ---------------- the ground: one paving from wall to wall and under the houses ---------------- */
  const paving = (base, stones) => {
    const g = new THREE.Group(),
      R = rng(3),
      F = LINES.fronts;
    g.userData.live = g.userData.walkIn = true;
    g.add(slab(box(F.west + 0.1, 4.8, 6.45, LINES.wall.z - 0.5), 0.026, 0.006, paper(base), whiteEdge));
    for (let r = 0; r < 24; r++)
      for (let i = 0; i < 21; i++) {
        const z = 26 - r * 0.86,
          x = -11.9 + i * 0.94 + (r % 2) * 0.47,
          c = stones[Math.floor(R() * stones.length)];
        if (x > 6.1 || z < 6.2) continue;
        g.add(slab(blob(x, z, 0.42, 0.35, r * 9 + i, 9, 0.05), 0.036, 0.009, paper(c), paper(c)));
      }
    root.add(g);
    S.glue(g);
    return g;
  };
  const floorWhite = paving('#c9cddb', ['#d6dae6', '#dde0ea', '#d0d4e1']),
    floorGay = paving('#eab49f', ['#f7d3bf', '#e9ab9b', '#f3c4ae', '#f0bda6']);

  /* ---------------- a house ---------------- */
  const win = (g, x, y, z, w = 0.46, h = 0.66) => {
    put(g, box(-w / 2 - 0.07, -0.07, w / 2 + 0.07, h + 0.07), CREAM, z, y, x, 0.05);
    as('win', put(g, box(-w / 2, 0, w / 2, h), '', z + 0.03, y, x, 0.04, WINDOW));
    put(g, box(-0.025, 0, 0.025, h), CREAM, z + 0.055, y, x, 0.03);
  };
  const crate = (q, x, z, c, seed) => {
    const [a, b] = q;
    put(a, box(-0.4, 0, 0.4, 0.42), '#c98f5f', z, 0, x, 0.5);
    put(b, box(-0.4, 0.17, 0.4, 0.22), '#a8734a', z + 0.27, 0, x, 0.03);
    for (let i = 0; i < 8; i++)
      as(
        'ware',
        put(
          b,
          circlePts(0.12 + (i % 3) * 0.015, i + seed, 12),
          c || BALLS[i % 5],
          z - 0.15 + (i % 3) * 0.17,
          0.46 + (i % 2) * 0.09,
          x - 0.3 + (i % 4) * 0.2,
          0.05
        )
      );
  };
  const tub = (q, x, z, c) => {
    const [a, b] = q;
    put(
      a,
      [
        [-0.26, 0],
        [0.26, 0],
        [0.34, 0.45],
        [-0.34, 0.45]
      ],
      '#d98a63',
      z,
      0,
      x,
      0.3
    );
    for (let i = 0; i < 5; i++)
      put(
        b,
        blob(0, 0, 0.22, 0.19, i + 5, 12, 0.12),
        i % 2 ? '#6fae72' : '#5a9a64',
        z + 0.02 * i,
        0.6 + (i % 2) * 0.16,
        x - 0.26 + i * 0.13,
        0.05
      );
    for (let i = 0; i < 4; i++)
      as(
        'ware',
        put(b, circlePts(0.09, i + 2, 9), i % 2 ? CREAM : c, z + 0.14, 0.62 + (i % 2) * 0.18, x - 0.22 + i * 0.15, 0.04)
      );
  };
  const board = (q, x, z, c, sells) => {
    const g = place(q[0], x, z);
    g.rotation.x = -0.16;
    put(
      g,
      [
        [-0.3, 0],
        [0.3, 0],
        [0.26, 0.9],
        [-0.26, 0.9]
      ],
      CREAM,
      0,
      0,
      0,
      0.05
    );
    put(
      g,
      [
        [-0.24, 0.12],
        [0.24, 0.12],
        [0.21, 0.82],
        [-0.21, 0.82]
      ],
      c,
      0.05,
      0,
      0,
      0.03
    );
    for (const [col, pts, dz] of SELLS[sells])
      as(
        'ware',
        put(
          g,
          pts.map(([a, b]) => [a * 0.7, b * 0.7]),
          col,
          0.08 + dz,
          0.48,
          0,
          0.02
        )
      );
  };
  // what stands fast whatever is drawn or not: posts in a row, for houses, gates and walls (what is drawn counts too, but only
  // once it has been seen to stand still near her)
  const posts = [],
    /** from (u0, v) to (u1, v), beside and before a place turned by `r` */
    post = (x, z, r, u0, u1, v = 0) => {
      const n = Math.max(1, Math.ceil(Math.abs(u1 - u0) / 0.4));
      for (let i = 0; i <= n; i++) {
        const u = u0 + ((u1 - u0) * i) / n;
        posts.push([x + u * Math.cos(r) + v * Math.sin(r), z - u * Math.sin(r) + v * Math.cos(r)]);
      }
    };
  const house = ([x, z, r, floors, wall, roof, trim, shape, sells, lean], i) => {
    const west = r > 0,
      a = place(solid, x, z, r),
      b = place(airy, x, z, r),
      cw = WIDE * 0.72,
      WALL = paper(wall),
      // (its side that we see, and what is behind it: coloured towards the garden, bare towards the workshop)
      s = west ? -1 : 1;
    post(x, z, r, -1.2, 1.2, 0);
    for (const v of [-0.4, -0.8, -1.2]) for (const u of [-1.2, 1.2]) post(x, z, r, u, u, v);
    put(a, box(-WIDE / 2, 0, WIDE / 2, SHOP), wall, -DEEP / 2, 0, 0, DEEP, null, WALL);
    // the shop: a counter under a striped awning, shelves behind it
    as('win', put(b, box(-cw / 2, 0.72, cw / 2, 1.62), '', 0.03, 0, 0, 0.05, lit('#e6a55c', '#d9883e', 0.5)));
    // (in the ice cream house the machine: a red head with a dot for every flavour, low enough to show under the awning, and its spout. What hangs under it, and what
    // happens there: fair-ice.js)
    if (sells === 'ice') {
      const part = (...a) => as('ware', put(b, ...a));
      part(box(-0.95, 0.74, 0.95, 1.62), '#cfe9e2', 0.12, 0, 0, 0.04);
      part(box(-0.95, 1.17, 0.95, 1.62), RED, 0.24, 0, 0, 0.18);
      FLAVOURS.forEach((c, k) => part(circlePts(0.07, 3 + k, 12), c, 0.35, 1.245, -0.65 + k * 0.26, 0.03));
      part(
        [
          [-0.12, 0],
          [-0.07, -0.1],
          [0.07, -0.1],
          [0.12, 0]
        ],
        CREAM,
        0.26,
        1.18,
        0,
        0.12
      );
    } else
      for (let k = 0; k < 6; k++)
        as(
          'ware',
          put(
            b,
            circlePts(0.1 + (k % 3) * 0.02, 3 + k, 12),
            BALLS[(k + i) % 6],
            0.07,
            1.4,
            -cw / 2 + (cw * (k + 0.5)) / 6,
            0.03
          )
        );
    put(a, box(-cw / 2 - 0.02, 0, cw / 2 + 0.02, 0.56), trim, 0.1, 0, 0, 0.2, null, paper(trim));
    put(a, box(-cw / 2 - 0.12, 0.55, cw / 2 + 0.12, 0.74), CREAM, 0.18, 0, 0, 0.36);
    for (let n = 7, S1 = (cw + 0.34) / n, k = 0; k < n; k++) {
      const m = put(
        b,
        [
          [-S1 / 2, 0],
          [-S1 * 0.3, -0.1],
          [S1 * 0.3, -0.1],
          [S1 / 2, 0],
          [S1 / 2, 0.66],
          [-S1 / 2, 0.66]
        ],
        k % 2 ? CREAM : roof,
        0.42,
        1.52,
        -(cw + 0.34) / 2 + S1 * (k + 0.5),
        0.05
      );
      m.rotation.x = -0.6;
    }
    // the floors: each a little wider than the one below, all of it leaning a little
    const up = new THREE.Group();
    up.position.y = SHOP;
    up.rotation.z = lean;
    b.add(up);
    let h = 0,
      ww = WIDE;
    for (let f = 1; f < floors; f++) {
      ww += 0.16;
      put(up, box(-ww / 2 - 0.06, 0, ww / 2 + 0.06, 0.13), CREAM, 0.0, h, 0, 0.2);
      put(up, box(-ww / 2, 0, ww / 2, FLOOR), wall, -DEEP / 2, h, 0, DEEP, null, WALL);
      for (const u of f === 1 ? [-0.34, 0.34] : [-0.33, 0, 0.33]) win(up, ww * u, h + 0.42, 0.04);
      put(up, box(-ww / 2 + 0.16, 0, ww / 2 - 0.16, 0.16), f % 2 ? LEAF : trim, 0.12, h + 0.2, 0, 0.14);
      // (the side towards us, and the back towards the garden)
      const side = new THREE.Group();
      side.position.set((s * ww) / 2, 0, -DEEP / 2);
      side.rotation.y = (s * Math.PI) / 2;
      up.add(side);
      win(side, 0, h + 0.42, 0.03);
      if (west) {
        const back = new THREE.Group();
        back.position.z = -DEEP;
        back.rotation.y = Math.PI;
        up.add(back);
        for (const u of (f + i) % 2 ? [-0.28] : [-0.28, 0.3]) win(back, ww * u, h + 0.42, 0.03);
      }
      h += FLOOR;
    }
    // the sign over the awning
    put(up, circlePts(0.42, 17, 26), trim, 0.24, 0.72, 0, 0.05);
    put(up, circlePts(0.35, 18, 26), CREAM, 0.28, 0.72, 0, 0.04);
    for (const [col, pts, dz] of SELLS[sells]) as('ware', put(up, pts, col, 0.31 + dz, 0.72, 0, 0.03));
    // the roof
    const e = ww / 2 + 0.2,
      q = ww / 6,
      R = {
        gable: [
          [-e, 0],
          [e, 0],
          [0, ww * 0.66]
        ],
        mansard: [
          [-e, 0],
          [e, 0],
          [e * 0.68, 1.15],
          [-e * 0.68, 1.15]
        ],
        step: [
          [-ww / 2, 0],
          [ww / 2, 0],
          [ww / 2, 0.45],
          [ww / 2 - q, 0.45],
          [ww / 2 - q, 0.95],
          [ww / 2 - 2 * q, 0.95],
          [ww / 2 - 2 * q, 1.45],
          [-ww / 2 + 2 * q, 1.45],
          [-ww / 2 + 2 * q, 0.95],
          [-ww / 2 + q, 0.95],
          [-ww / 2 + q, 0.45],
          [-ww / 2, 0.45]
        ]
      }[shape],
      top = { gable: ww * 0.66, mansard: 1.15, step: 1.45 }[shape];
    put(up, R, roof, -DEEP / 2 - 0.02, h, 0, DEEP + 0.04, null, paper(roof));
    put(up, R, roof, 0.08, h, 0, 0.1);
    if (shape === 'mansard') {
      const n = Math.round((2 * e) / 0.34);
      for (let k = 0; k < n; k++)
        put(up, circlePts(0.19, k + 3, 12), CREAM, 0.16, h, -e + (2 * e * (k + 0.5)) / n, 0.05);
      win(up, 0, h + 0.42, 0.16, 0.44, 0.42);
    } else win(up, 0, h + 0.34, 0.15, 0.4, 0.46);
    put(up, box(-0.025, 0, 0.025, 0.85), WOOD, 0, h + top - 0.05, 0, 0.04);
    put(
      up,
      [
        [0, 0.42],
        [0.6, 0.6],
        [0, 0.82]
      ],
      trim,
      0.02,
      h + top - 0.05,
      0,
      0.03
    );
    // behind: bare card, held up (the houses towards the garden only while it is white)
    const bare = west ? bareOnly : airy,
      g = place(bare, x, z, r),
      tilt = new THREE.Group();
    tilt.position.set(0, SHOP, -DEEP - 0.12);
    tilt.rotation.z = lean;
    g.add(tilt);
    put(tilt, box(-ww / 2 - 0.02, -SHOP, ww / 2 + 0.02, h), BLANK, 0, 0, 0, 0.05);
    put(tilt, R, BLANK, 0, h, 0, 0.05);
    for (const u of [-0.7, 0.7]) strut(g, u, SHOP + h * 0.7, -DEEP - 0.24);
    // on the street before it: a mat in the awning's stripes, and wares
    const p = [place(solid, x, z, r), place(airy, x, z, r)];
    for (let n = 5, W0 = cw, k = 0; k < n; k++) {
      const l = -W0 / 2 + (W0 * k) / n,
        t = l + W0 / n,
        end = u => 1.15 + 0.42 * Math.sqrt(Math.max(0, 1 - ((2 * u) / W0) ** 2));
      flat(
        p[1],
        [
          [l, 0.2],
          [t, 0.2],
          [t, end(t)],
          [(l + t) / 2, end((l + t) / 2)],
          [l, end(l)]
        ],
        0.046,
        k % 2 ? CREAM : roof
      );
    }
    const o = west ? 1 : -1;
    [
      () => crate(p, o * 1.15, 0.7, null, 3),
      () => (tub(p, -o * 1.05, 0.66, ROSE), tub(p, o * 1.1, 0.66, GOLD)),
      () => (crate(p, o * 1.05, 0.66, ORANGE, 5), board(p, -o * 1.1, 0.8, trim, sells)),
      // (at the sweet shop the gumball machine stands there)
      () => sells !== 'lolly' && tub(p, o * 1.05, 0.66, LILAC),
      () => board(p, o * 1.0, 0.85, trim, sells)
    ][i % 5]();
  };
  // (only while it is white)
  const bareOnly = new THREE.Group();
  // (the first on the left is the outfit shop, dressed up itself: fairshop.js. It keeps its place in the list, for whoever counts the rows)
  HOUSES.forEach((h, i) => i && house(h, i));
  partyHouse({ solid, airy, as, post: (x, z) => posts.push([x, z]), lamp: WINDOW });

  /* ---------------- the gates: a house with an arch in it, and an alley behind ---------------- */
  const HOLE = [
    [0.85, 0],
    [0.85, 1.5],
    [0.6, 2.0],
    [0, 2.25],
    [-0.6, 2.0],
    [-0.85, 1.5],
    [-0.85, 0]
  ];
  const gateHouse = ([x, z, r], wall, roof, garden) => {
    const a = place(solid, x, z, r),
      b = place(airy, x, z, r);
    for (const u of [-1, 1]) post(x, z, r, u * 1.2, u * 1.45);
    put(
      a,
      [[-1.5, 0], ...HOLE.slice().reverse(), [1.5, 0], [1.5, 3.9], [-1.5, 3.9]],
      wall,
      0,
      0,
      0,
      0.5,
      null,
      paper(wall)
    );
    put(b, [[-1.5, 0], ...HOLE.slice().reverse(), [1.5, 0], [1.5, 3.9], [-1.5, 3.9]], wall, 0.27, 0, 0, 0.03);
    for (const u of [-0.85, 0, 0.85]) win(b, u, 2.8, 0.3, 0.46, 0.66);
    put(b, box(-1.65, 0, 1.65, 0.16), CREAM, 0.05, 3.85, 0, 0.62);
    put(
      b,
      [
        [-1.8, 0],
        [1.8, 0],
        [0, 2.0]
      ],
      roof,
      -0.02,
      3.98,
      0,
      0.5,
      null,
      paper(roof)
    );
    put(
      b,
      [
        [-1.8, 0],
        [1.8, 0],
        [0, 2.0]
      ],
      roof,
      0.28,
      3.98,
      0,
      0.08
    );
    // a clock
    put(b, circlePts(0.38, 9, 22), CREAM, 0.35, 4.6, 0, 0.05);
    as('ware', put(b, box(-0.03, -0.02, 0.03, 0.26), PLUM, 0.4, 4.6, 0, 0.03));
    as('ware', put(b, box(-0.02, -0.03, 0.2, 0.03), PLUM, 0.4, 4.6, 0, 0.03));
    if (garden) {
      // the garden has come out through the arch and climbed up the house round the opening
      const R = rng(5),
        GREEN = ['#63ab69', '#82c17a', '#a3d28c'],
        bush = (x, y, r, i, z = 0.36) =>
          put(b, blob(0, 0, r, r * 0.78, i + 3, 13, 0.1), GREEN[i % 3], z + R() * 0.1, y, x, 0.04);
      for (let i = 0; i < 24; i++) {
        const t = (i / 23) * Math.PI;
        bush(Math.cos(t) * 1.3, 1.45 + Math.sin(t) * 1.02, 0.36, i);
      }
      for (let i = 0; i < 12; i++)
        bush((i % 2 ? 1 : -1) * (1.22 + R() * 0.16), 0.16 + Math.floor(i / 2) * 0.25, 0.33, i + 30);
      // roses all over it
      for (let i = 0; i < 15; i++) {
        const t = ((i + 0.5) / 15) * Math.PI,
          far = i % 2 ? 0.16 : -0.14,
          low = i < 2 || i > 12;
        as(
          'ware',
          put(
            b,
            blob(0, 0, 0.17, 0.16, i + 9, 14, 0.16),
            [ROSE, CREAM, '#f7a8bd', GOLD][i % 4],
            0.52,
            (low ? 0.9 : 1.45) + Math.sin(t) * (1.0 + far),
            Math.cos(t) * (1.28 + far),
            0.04
          )
        );
        as(
          'ware',
          put(
            b,
            circlePts(0.065, i + 2, 10),
            [CREAM, GOLD][i % 2],
            0.56,
            (low ? 0.9 : 1.45) + Math.sin(t) * (1.0 + far),
            Math.cos(t) * (1.28 + far),
            0.03
          )
        );
      }
    }
  };
  gateHouse(ARCH.garden, '#f3b9c6', '#b84d7c', true);
  gateHouse(ARCH.work, '#f8d68a', '#dd7d3e', false);
  // the garden's lawn and its path (fair-ways.js) run out through the arch onto the paving
  {
    const g = place(airy, ...ARCH.garden);
    flat(
      g,
      [
        [-0.8, -1.3],
        [0.8, -1.3],
        [0.85, 0.2],
        [1.3, 0.75],
        [1.15, 1.3],
        [0.55, 1.65],
        [-0.1, 1.5],
        [-0.75, 1.72],
        [-1.25, 1.2],
        [-1.3, 0.7],
        [-0.85, 0.2]
      ],
      0.048,
      '#86b878'
    );
    flat(
      g,
      [
        [-0.46, -1.3],
        [0.46, -1.3],
        [0.44, 0.1],
        [0.55, 0.7],
        [0.42, 1.28],
        [-0.05, 1.18],
        [-0.42, 1.32],
        [-0.52, 0.7],
        [-0.44, 0.1]
      ],
      0.051,
      '#f3cdb4',
      0.003
    );
    for (const [i, [x, z]] of [
      [-1.05, 0.95],
      [1.02, 1.05],
      [-0.8, 1.42],
      [0.72, 1.4]
    ].entries()) {
      put(g, blob(0, 0, 0.2, 0.14, i + 40, 12, 0.12), '#5fa56a', z, 0.14, x, 0.03);
      for (const u of [-0.1, 0.09])
        as(
          'ware',
          put(g, circlePts(0.075, i + 6, 9), [ROSE, CREAM, GOLD, LILAC][i], z + 0.04, 0.24 + u * 0.4, x + u, 0.03)
        );
    }
  }
  /** a wall along these places, `h` high */
  const wall = (h, col, ...ps) => {
    for (let i = 0; i + 1 < ps.length; i++) {
      const [[x0, z0], [x1, z1]] = [ps[i], ps[i + 1]],
        long = Math.hypot(x1 - x0, z1 - z0),
        turn = -Math.atan2(z1 - z0, x1 - x0),
        a = place(solid, x0, z0, turn);
      post(x0, z0, turn, 0, long);
      put(a, box(0, 0, long, h), col, 0, 0, 0, 0.12);
      put(place(airy, x0, z0, turn), box(-0.05, h - 0.02, long + 0.05, h + 0.09), CREAM, 0, 0, 0, 0.22);
    }
  };
  for (const [m, col, low] of [
    [x => x, '#e2a9bb', '#cf8fa8'],
    [mirror, '#eec07c', '#dba35f']
  ]) {
    // the alley: high along the north, low along the south, or it hides her
    // (behind the workshop's gate runs another one, long and thin, on to the north: fair-barn.js)
    if (!m(0)) wall(2.6, '#5c9f66', [m(-9.1), 15.7], [-12.6, 15.7]);
    // (it narrows towards the bridge, so that a push that way ends up in the middle)
    if (!m(0)) wall(0.55, low, [m(-10.75), 18.5], [m(-11.7), 18.5], [m(-12.45), 17.95]);
    // on the garden's side it is a hedge: that is what one sees through the arch (its flowers and its lamps: `shine`, below)
    if (!m(0)) {
      const g = place(airy, -9.1, 15.79);
      for (let i = 0; i < 21; i++)
        put(
          g,
          blob(0, 0, 0.5, 0.4, i + 70, 13, 0.1),
          ['#5c9f66', '#74b272', '#8abf7e'][(i * 5) % 3],
          0.01 + (i % 3) * 0.02,
          0.3 + Math.floor(i / 7) * 1.05,
          -0.05 - (i % 7) * 0.56,
          0.02
        );
    }
    // no gaps between gate, houses and the big wall
    // (on the workshop's side high ones: from the alley one looked over them at the square)
    if (m(0)) wall(4.6, col, [2.6, 16.05], [3.9, 14.75]);
    else wall(2.3, col, [-8.35, 16.2], [-9.7, 14.8]);
    // (clear of the open gate's rail)
    if (m(0)) wall(4.6, col, [4.85, 18.2], [4.65, 19.3]);
    else wall(1.5, col, [-10.6, 18.2], [-10.4, 19.2]);
    // (on the left from the shop's back corner)
    if (m(0)) wall(1.5, col, [m(-10.7), 25.3], [m(-10.95), 26.4]);
    else wall(1.5, col, [-12.15, 24.9], [-12.55, 26.3]);
    // a fence along the sea either side of the town hall
    const x0 = Math.min(m(-7.1), m(-5.8)),
      g = place(solid, x0, 5.6);
    for (let i = 0; i < 2; i++)
      put(
        g,
        [
          [0, 0],
          [0.66, 0],
          [0.66, 0.85],
          [0.33, 1.05],
          [0, 0.85]
        ],
        i % 2 ? CREAM : ROSE,
        0,
        0,
        i * 0.66
      );
  }

  /* ---------------- the gumball machine, by the sweet shop's wall: as tall as the girls ---------------- */
  const GUMS = [1.62, 10.3],
    gums = new THREE.Group(),
    crank = new THREE.Group();
  {
    const a = new THREE.Group(),
      b = new THREE.Group();
    b.userData.walkIn = true;
    gums.add(a, b);
    for (const g of [gums, crank]) {
      g.position.set(GUMS[0], 0, GUMS[1]);
      g.rotation.y = -0.4;
    }
    put(a, box(-0.3, 0, 0.3, 0.1), GOLD, 0, 0, 0, 0.4, null, paper(GOLD));
    put(
      a,
      [
        [-0.28, 0],
        [0.28, 0],
        [0.2, 0.62],
        [-0.2, 0.62]
      ],
      RED,
      0,
      0.1,
      0,
      0.3,
      null,
      paper('#b8425a')
    );
    put(
      b,
      [
        [-0.28, 0],
        [0.28, 0],
        [0.2, 0.62],
        [-0.2, 0.62]
      ],
      RED,
      0.16,
      0.1,
      0,
      0.03
    );
    // the hatch they roll out of
    put(b, box(-0.13, 0, 0.13, 0.15), GOLD, 0.19, 0.14, 0, 0.03);
    as('win', put(b, box(-0.09, 0, 0.09, 0.11), PLUM, 0.21, 0.14, 0, 0.02));
    put(b, box(-0.27, 0, 0.27, 0.09), GOLD, 0.04, 0.7, 0, 0.36);
    // the glass, and everything in it
    put(b, circlePts(0.37, 9, 30), '', 0.03, 1.12, 0, 0.1, lit('#fff0c4', '#ffd778', 0.5));
    for (let i = 0; i < 26; i++) {
      const r = Math.sqrt((i + 0.5) / 26) * 0.31,
        t = i * 2.4,
        y = Math.sin(t) * r;
      if (y < 0.16)
        as(
          'ware',
          put(
            b,
            circlePts(0.065, 20 + (i % 5), 12),
            BALLS[i % 6],
            0.09 + (i % 3) * 0.012,
            1.12 + y,
            Math.cos(t) * r,
            0.02
          )
        );
    }
    put(
      b,
      [
        [-0.2, 0],
        [0.2, 0],
        [0.12, 0.12],
        [-0.12, 0.12]
      ],
      GOLD,
      0.05,
      1.44,
      0,
      0.1
    );
    put(b, circlePts(0.06, 4, 14), ROSE, 0.06, 1.6, 0, 0.05);
  }
  // its crank, which goes round (gumball.js)
  crank.userData.live = crank.userData.walkIn = true;
  {
    const g = new THREE.Group();
    g.position.set(0, 0.5, 0.2);
    put(g, circlePts(0.12, 31, 18), GOLD, 0, 0, 0, 0.03);
    put(g, box(-0.11, -0.025, 0.11, 0.025), CREAM, 0.03, 0, 0, 0.03);
    put(g, circlePts(0.035, 5, 10), ROSE, 0.06, 0, 0.1, 0.03);
    crank.add(g, fair.twin(g));
  }

  /* ---------------- lanterns, and two strings from roof to roof ---------------- */
  for (const [x, z] of LANTERNS) {
    put(place(solid, x, z), box(-0.05, 0, 0.05, 2.3), PLUM, 0, 0, 0, 0.1);
    const b = place(airy, x, z);
    as(
      'win',
      put(
        b,
        [
          [-0.17, 0],
          [0.17, 0],
          [0.22, 0.42],
          [-0.22, 0.42]
        ],
        '',
        0,
        2.25,
        0,
        0.3,
        lit('#ffe3a0', '#ffc050', 0.95)
      )
    );
    put(
      b,
      [
        [-0.3, 0],
        [0.3, 0],
        [0, 0.26]
      ],
      PLUM,
      0,
      2.67,
      0,
      0.32
    );
    put(b, box(-0.16, 0, 0.16, 0.08), PLUM, 0, 0.02, 0, 0.3);
  }
  const GLOW = [
    ['#ffe49a', '#ffc040'],
    ['#ffc2cf', '#ff7f9c'],
    ['#c9ecff', '#62bdf0'],
    ['#d9f5c0', '#95d662']
  ].map(([c, e]) => lit(c, e, 0.9));
  const swag = ([x0, y0, z0], [x1, y1, z1], n, sag, flags) => {
    const g = place(airy, x0, z0, -Math.atan2(z1 - z0, x1 - x0)),
      long = Math.hypot(x1 - x0, z1 - z0),
      at = u => [long * u, y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * sag];
    for (let i = 0; i < 24; i++) {
      const [a, b] = at(i / 24),
        [c, d] = at((i + 1) / 24);
      put(g, box(0, -0.014, Math.hypot(c - a, d - b), 0.014), PLUM, 0, b, a, 0.02, null, paper(PLUM)).rotation.z =
        Math.atan2(d - b, c - a);
    }
    for (let i = 0; i < n; i++) {
      const [a, b] = at((i + 0.5) / n);
      if (flags)
        put(
          g,
          [
            [-0.19, 0],
            [0.19, 0],
            [0, -0.46]
          ],
          BALLS[i % 5],
          0.02,
          b,
          a,
          0.03
        );
      else put(g, circlePts(0.15, 3 + i, 14), '', 0.02, b - 0.16, a, 0.06, GLOW[i % 4]);
    }
  };
  // (none further on: they would hang across the town hall's clock)
  // (not nearer to it either: seen from the steps its flags would hang before whoever stands or sits there)
  swag([-8.6, 6.0, 21.4], [2.6, 6.2, 20.9], 13, 0.95, true);

  /* the nearest string is a loose one: the sloth lives on it (fair-keepers.js), it sags where he hangs, and its lamps go on and off */
  const rope = (() => {
    // (tied to the tip of the shop's party hat)
    const A = [-10.0, 6.1, 23.8],
      B = [2.4, 6.1, 22.8],
      N = 13,
      M = 26,
      long = Math.hypot(B[0] - A[0], B[2] - A[2]),
      g = new THREE.Group(),
      line = [],
      lamps = [],
      pale = paper(BLANK),
      cord = paper(PLUM),
      out = paper('#cdd2dd');
    g.userData.live = g.userData.walkIn = true;
    g.position.set(A[0], 0, A[2]);
    g.rotation.y = -Math.atan2(B[2] - A[2], B[0] - A[0]);
    let deep = 0,
      where = 0.5;
    /** how high it hangs, `u` of the way along: lower where he hangs */
    const high = u =>
      A[1] +
      (B[1] - A[1]) * u -
      Math.sin(u * Math.PI) * 0.8 -
      deep * Math.exp(-(((u - where) / 0.16) ** 2)) * Math.min(1, Math.min(u, 1 - u) * 8);
    for (let i = 0; i < M; i++)
      line.push(put(g, box(0, -0.014, long / M, 0.014), PLUM, 0, 0, 0, 0.02, null, paper(PLUM)));
    for (let i = 0; i < N; i++) {
      const m = put(g, circlePts(0.15, 3 + i, 14), '', 0.02, 0, 0, 0.06, GLOW[i % 4]);
      lamps.push({ m, on: true, u: (i + 0.5) / N, jig: 0 });
    }
    root.add(g);
    const lay = t => {
      line.forEach((m, i) => {
        const y0 = high(i / M),
          y1 = high((i + 1) / M);
        m.position.set((long * i) / M, y0, 0);
        m.rotation.z = Math.atan2(y1 - y0, long / M);
        m.scale.x = Math.hypot(1, ((y1 - y0) * M) / long);
      });
      for (const q of lamps) {
        q.m.position.set(long * q.u, high(q.u) - 0.16, 0.02);
        q.m.rotation.z = Math.sin(t * 11 + q.u * 20) * q.jig * 0.5;
      }
    };
    let clock = 0,
      was = null;
    return {
      lamps,
      long,
      /** the place `u` of the way along: [x, y, z] in the set's measure */
      at: u => [A[0] + (B[0] - A[0]) * u, high(u), A[2] + (B[2] - A[2]) * u],
      sag(u, d) {
        where = u;
        deep = d;
      },
      step(dt, white) {
        clock += dt;
        let moves = false;
        for (const q of lamps) {
          q.jig = Math.max(0, q.jig - dt * 0.7);
          moves ||= q.jig > 0;
          const mat = white && !q.early ? pale : q.on || q.early ? GLOW[lamps.indexOf(q) % 4] : out;
          if (q.m.material[0] !== mat) q.m.material = [mat, whiteEdge];
        }
        if (was !== white) for (const m of line) m.material = [white ? pale : cord, white ? pale : cord];
        const now = white + '|' + where.toFixed(3) + '|' + deep.toFixed(3);
        if (moves || now !== lay.last) lay(clock);
        lay.last = moves ? null : now;
        was = white;
      }
    };
  })();

  /* ---------------- and all of that once more in blank card ---------------- */
  const bareTwin = g => {
    const w = fair.twin(g),
      gone = [],
      dark = paper(DARK);
    w.traverse(o => {
      if (o.userData.kind === 'ware') gone.push(o);
      else if (o.userData.kind === 'win') o.material = [dark, dark];
    });
    for (const o of gone) o.removeFromParent();
    return w;
  };
  const blank = bareTwin(town),
    gumsBare = bareTwin(gums),
    hall = townhall(S, fair, { put, as, tub, strut, lit, bareTwin });
  bareOnly.userData.walkIn = true;
  blank.add(bareOnly);
  // (in a group that always shows: footing.js passes by whatever is hidden when it looks round for the first time, and one of
  //  each two always is)
  const stands = new THREE.Group();
  stands.userData.live = true;
  stands.add(town, blank, gums, gumsBare, ...hall.groups);
  root.add(stands, crank);
  for (const g of [town, blank, gums, gumsBare, ...hall.groups.slice(0, 2)]) S.glue(g);

  /* ---------------- light on the ground: under the lanterns, before the shops ---------------- */
  const light = (list, y = 0.052) => {
    const g = new THREE.Group();
    g.userData.live = g.userData.walkIn = true;
    for (const [pts, col, opacity] of list) {
      const m = new THREE.Mesh(
        slab(pts, y, 0.002, paper(GOLD), whiteEdge).geometry,
        new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity, depthWrite: false })
      );
      m.userData.slab = y;
      g.add(m);
    }
    root.add(g);
    return g;
  };
  const lights = light([
    ...LANTERNS.map(([x, z], i) => [blob(x, z + 0.2, 1.5, 1.2, 50 + i, 28, 0.06), '#ffcf6b', 0.34]),
    ...LANTERNS.map(([x, z], i) => [blob(x, z + 0.2, 0.85, 0.68, 60 + i, 24, 0.06), '#ffe19a', 0.4])
  ]);

  /** on which side of a gate she is: more than 0 on the street */
  const side = ([x, z, r]) => {
    const [a, b] = S.at([x, z]);
    return (S.girl.x - a) * Math.sin(r) + (S.girl.z - b) * Math.cos(r);
  };
  // (along the town hall's front: her card stays clear of door and windows)
  post(SPOTS.hall[0], SPOTS.hall[1], 0, -2.6, 2.6, -0.02);
  S.feet(posts, 0.13);
  // and a shut gate
  const shut = [ARCH.garden, ARCH.work].map(([x, z, r]) =>
    [-0.55, 0, 0.55].map(u => {
      const o = { x: x + u * Math.cos(r), z: z - u * Math.sin(r), r: 0.16 };
      S.solid(o);
      return o;
    })
  );
  const bolt = (list, on) => {
    if (list.on === on) return;
    list.on = on;
    for (const o of list) o.move(o.x, o.z, on ? 0.16 : -1);
  };
  // the stick: the gates stand aslant, so a push that way leads her to the middle of the arch and through
  S.guide((ix, iz, own) => {
    if (!own || !(ix || iz) || S.where() !== 'regenboog') return null;
    for (const [i, gate] of [ARCH.garden, ARCH.work].entries()) {
      if (shut[i].on) continue;
      const [gx, gz] = S.at(gate),
        nx = Math.sin(gate[2]),
        nz = Math.cos(gate[2]),
        a = (S.girl.x - gx) * nx + (S.girl.z - gz) * nz,
        b = (S.girl.x - gx) * nz - (S.girl.z - gz) * nx,
        l = Math.hypot(ix, iz),
        p = (ix * nx + iz * nz) / l;
      if (
        Math.abs(p) < 0.35 ||
        (p > 0 ? a < -1.9 || a > 0.5 || Math.abs(b) > 1.7 : a > 1.3 || a < -0.5 || Math.abs(b) > 0.95)
      )
        continue;
      const on = Math.sign(p) * (Math.abs(b) > 0.4 && Math.abs(a) < 0.9 ? 0.15 : 0.8),
        to = Math.max(-1, Math.min(1, -b * 2)),
        k = l / Math.hypot(on, to);
      return [(nx * on + nz * to) * k, (nz * on - nx * to) * k];
    }
    return fair.parts.steerDoor?.(ix, iz) ?? null;
  });
  /* ---------------- the garden's gate: two leaves of blue bars that swing in ---------------- */
  const [gx, gz, gr] = ARCH.garden,
    leaves = [-1, 1].map(s => {
      const hinge = new THREE.Group();
      hinge.position.set(gx + s * 0.85 * Math.cos(gr), 0, gz - s * 0.85 * Math.sin(gr));
      hinge.userData.live = true;
      const g = new THREE.Group();
      for (let i = 0; i < 4; i++) {
        const u = 0.1 + i * 0.21,
          h = i > 2 ? 2.0 : i > 1 ? 1.95 : i ? 1.75 : 1.5;
        put(g, box(-0.045, 0.06, 0.045, h), i % 2 ? '#4a90c4' : '#5aa6d6', 0, 0, -s * u, 0.09);
      }
      for (const y of [0.3, 1.25])
        put(g, box(Math.min(0, -s * 0.8), 0, Math.max(0, -s * 0.8), 0.1), '#3f7fb2', 0.02, y, 0, 0.11);
      const w = fair.twin(g);
      hinge.add(g, w);
      root.add(hinge);
      S.glue(g);
      S.glue(w);
      return { hinge, s, g, w };
    });
  /** right through a gate, whichever side she is on: to the alley's far end, or out onto the street. `way`: 'in' or 'out', from the middle of the alley */
  const through = (gate, far, to) => {
    if (gate === ARCH.work) {
      // all the way through the thin alley, from wherever in it she is
      const [x, z, r] = gate,
        out = d => [x + Math.sin(r) * d, z + Math.cos(r) * d],
        // (out as far as the open square, where the picture is wide again)
        all = [out(2.6), out(0.95), out(-0.9), ...LANE, [BARNDOOR.x, BARNDOOR.z], far],
        [ox, oz] = S.at([0, 0]),
        gx = S.girl.x - ox,
        gz = S.girl.z - oz,
        inside = gx > LINES.barn.x0 && gz > LINES.barn.z,
        away = all.map(([a, b]) => Math.hypot(a - gx, b - gz)),
        // (the first place on her way that is not behind her)
        near = inside ? all.length - 1 : side(gate) > 0 ? 1 : away.indexOf(Math.min(...away.slice(2))),
        way = inside || to === 'out' ? all.slice(0, near).reverse() : all.slice(near);
      const next = () => {
        const p = way.shift();
        if (p) S.walkThen(...S.at(p), next, way.length ? 0.3 : 0.5);
      };
      next();
      return true;
    }
    const [x, z, r] = gate,
      at = d => [x + Math.sin(r) * d, z + Math.cos(r) * d],
      a = side(gate),
      // (the gates stand aslant: right beside the arch, along the houses, she is past its line and still on the street)
      street = a > 0 || (S.girl.x - S.at([x, z])[0]) * (x < -3 ? -1 : 1) < -0.5;
    // down the middle of the arch, from before it to behind it: a straight line past the post kept her shuffling against it
    const way = street
      ? [...(a > 1.1 || a < 0.5 ? [at(0.95)] : []), at(-0.9), far]
      : [...(a < -1.1 ? [at(-0.95)] : []), at(0.95), at(2.1)];
    const next = () => {
      const p = way.shift();
      if (p) S.walkThen(...S.at(p), next, way.length ? 0.3 : 0.5);
    };
    next();
    return true;
  };
  /** the finger's line, from the camera to where it lands, goes through the opening of this arch */
  const threaded = ([x, z, r], p) => {
    const [gx, gz] = S.at([x, z]),
      c = S.camera.position,
      nx = Math.sin(r),
      nz = Math.cos(r),
      a = (c.x - gx) * nx + (c.z - gz) * nz,
      b = (p.x - gx) * nx + (p.z - gz) * nz;
    if (a <= 0 || b >= 0) return false;
    const k = a / (a - b),
      qx = c.x + (p.x - c.x) * k - gx,
      qz = c.z + (p.z - c.z) * k - gz,
      y = c.y + (p.y - c.y) * k;
    return Math.abs(qx * nz - qz * nx) < 1 && y < 2.5;
  };
  const GATE = {
    garden: [ARCH.garden, [-12.1, 17], 'bridge'],
    work: [ARCH.work, [BARNDOOR.x + 0.4, BARNDOOR.z + 1.5], 'stage']
  };
  // (the workshop's door has it: fair-barn.js)
  fair.parts.gateway = to => through(ARCH.work, GATE.work[1], to);
  for (const { hinge } of leaves) {
    hinge.userData.tapWhenVisible = true;
    S.tap(hinge, () => (fair.gate('bridge') ? through(...GATE.garden) && undefined : sfx.knock()), 'tuinhek');
  }
  // a tap in a gate, or on the house it stands in, is for what lies behind it. And so is one on the backs of the houses, from the
  // garden or the workshop: back to the street
  S.screenTap((cx, cy, hit, onHer) => {
    // (beside the boardwalk the sea is drawn in: fair-sealight.js)
    const sea = !onHer && fair.parts.sealight?.finger(cx, cy);
    if (sea) return sea;
    if (onHer || !hit || S.where() !== 'regenboog' || S.playing()) return false;
    const [ox, oz] = S.at([0, 0]),
      x = hit.point.x - ox,
      z = hit.point.z - oz,
      hx = S.girl.x - ox,
      hz = S.girl.z - oz;
    if (hz > LINES.wall.z - 1 || z > LINES.wall.z - 1 || z < 5) return false;
    // in the thin alley: the door at its end leads in, what lies towards us leads back to the street, and between them is ground to walk on
    if (side(ARCH.work) < 0 && hx > ARCH.work[0] && hx < LINES.fronts.x) {
      const to = z < LINES.stage.z + 0.4 && x > ARCH.work[0] + 1.2 ? 'in' : z > hz + 0.35 ? 'out' : null;
      return !!to && through(ARCH.work, GATE.work[1], to);
    }
    for (const [k, [gate, far, name]] of Object.entries(GATE)) {
      // (inside the workshop its own door does it)
      if (!fair.gate(name) || (k === 'work' && hx > LINES.fronts.x)) continue;
      const s = k === 'garden' ? -1 : 1,
        out = s * (x - gate[0]),
        her = s * (hx - gate[0]);
      if (her > 14) continue;
      const near =
          (Math.hypot(x - gate[0], z - gate[1]) < 1.55 || threaded(gate, hit.point)) &&
          !(her > 0 && her < 4 && out > 0.9),
        // (from the alley or from over there: whatever lies towards the street, or stands before it, and the ground behind the houses)
        behind = side(gate) < 0 && her > 0 && z > 15.2 && (out < 1.2 || (out < 3 && z > gate[1] + 1.6)),
        // (the alley's high wall, from over the bridge: the gate itself may be out of the picture there)
        wall = her > 3.4 && out > 0 && out < 3.4 && hit.point.y > 0.3 && Math.abs(z - gate[1] + 0.7) < 1.6;
      if (near || behind || wall) return through(gate, far);
    }
    return false;
  });
  /* ---------------- the workshop's: two barn doors that slide apart along a rail, a big footprint in paint on each, and behind them one wall in
     lamplight. In the white street all of that is blank too, shut and open. Only the round handle of the left door keeps its colour: the one
     coloured thing there is, small, to be found by looking ---------------- */
  const [wx, wz, wr] = ARCH.work,
    barn = new THREE.Group(),
    // a shoe's print, toes up, `s` -1 the left foot, 1 the right: the sole, and the heel
    sole = (g, s, k, col, x, y, z, turn = 0, d = 0.02) => {
      const f = place(g, x, 0, 0),
        // (bright, as paint is: in the shade under the arch it would be mud)
        wet = lit(col, col, 0.45);
      f.position.set(x, y, z);
      f.rotation.z = turn;
      const oval = (a, b, x0, y0, lean) =>
        circlePts(1, 7, 26).map(([u, v]) => {
          const q = 1 + 0.16 * v;
          return [k * (x0 + a * u * q + lean * v), k * (y0 + b * v)];
        });
      put(f, oval(0.19, 0.3, 0, 0.2, -0.04 * s), '', 0, 0, 0, d, wet, wet);
      put(f, oval(0.14, 0.14, 0.03 * s, -0.33, 0), '', 0, 0, 0, d, wet, wet);
      return f;
    };
  barn.position.set(wx, 0, wz);
  barn.rotation.y = wr;
  barn.userData.live = barn.userData.tapWhenVisible = true;
  const rail = { g: new THREE.Group() };
  put(rail.g, box(-1.78, 2.4, 1.78, 2.5), PLUM, 0.4, 0, 0, 0.05);
  // what turns white with the row it stands in: [coloured, blank] (the garden's gate too, see step)
  const twins = leaves.map(({ g, w }) => [g, w]),
    both = (home, g) => {
      const w = fair.twin(g);
      home.add(g, w);
      S.glue(g);
      S.glue(w);
      twins.push([g, w]);
    };
  both(barn, rail.g);
  const doors = [-1, 1].map(s => {
    const slide = new THREE.Group(),
      g = new THREE.Group();
    for (let i = 0; i < 3; i++)
      put(g, box(-0.445 + i * 0.297, 0.06, -0.15 + i * 0.297, 2.3), i % 2 ? '#3f8076' : '#4a8f84', 0, 0, 0, 0.05);
    for (const y of [0.22, 1.98]) put(g, box(-0.42, 0, 0.42, 0.14), CREAM, 0.05, y, 0, 0.03);
    for (const x of [-0.28, 0.28]) put(g, box(-0.035, 2.2, 0.035, 2.52), PLUM, 0.06, 0, x, 0.03);
    put(
      g,
      circlePts(0.4, 13, 28).map(([a, b]) => [a, b * 1.15 + 1.17]),
      CREAM,
      0.05,
      0,
      0,
      0.03
    );
    sole(g, s, 0.62, s < 0 ? ROSE : SKY, 0, 1.18, 0.09, -0.12 * s);
    both(slide, g);
    if (s < 0) {
      const knob = new THREE.Group(),
        bright = lit(ROSE, ROSE, 0.35);
      put(
        knob,
        circlePts(0.1, 5, 18).map(([a, b]) => [a + 0.28, b + 0.56]),
        '',
        0.09,
        0,
        0,
        0.07,
        bright,
        bright
      );
      slide.add(knob);
    }
    slide.position.z = 0.36;
    barn.add(slide);
    return { slide, s };
  });
  root.add(barn);
  const spill = light(
    [
      [
        [
          [wx - 0.75, wz - 0.4],
          [wx + 0.6, wz + 0.55],
          [wx - 0.7, wz + 2.7],
          [wx - 2.5, wz + 1.3]
        ],
        '#ffe08c',
        0.75
      ]
    ],
    0.06
  );
  const glow = spill.children[0];
  // and out of the garden's, once its bars stand open
  const shine = light(
    [
      [
        [
          [gx + 0.6, gz - 0.4],
          [gx - 0.65, gz + 0.5],
          [gx + 0.6, gz + 2.9],
          [gx + 2.6, gz + 1.3]
        ],
        '#fff0a8',
        0.2
      ]
    ],
    0.062
  );
  // the hedge behind it lights up with it: leaves in lamplight, flowers, a string of lamps; and lamps among the roses round the arch
  {
    const R = rng(12),
      g = new THREE.Group(),
      a = new THREE.Group(),
      LEAVES = [lit('#6aa86c', '#4a8a50', 0.22), lit('#86bd7a', '#5f9a58', 0.22), lit('#a0cc8c', '#7aa862', 0.2)];
    for (let i = 0; i < 40; i++) {
      const r = 0.32 + R() * 0.1;
      put(
        g,
        blob(0, 0, r, r * 0.8, i + 70, 13, 0.1),
        '',
        0.08 + (i % 4) * 0.02,
        0.3 + Math.floor(i / 10) * 0.68 + R() * 0.2,
        -0.1 - (i % 10) * 0.37,
        0.015,
        LEAVES[(i * 7) % 3]
      );
    }
    for (let i = 0; i < 22; i++) {
      const c = [ROSE, CREAM, GOLD, '#f7a8bd', LILAC][(i * 3) % 5];
      put(
        g,
        blob(0, 0, 0.13, 0.12, i + 20, 12, 0.16),
        '',
        0.18,
        (i < 11 ? 0.5 : 1.4) + R() * 0.6,
        -0.15 - (i % 11) * 0.33,
        0.02,
        lit(c, c, 0.25)
      );
    }
    for (let i = 0; i < 7; i++)
      put(
        g,
        circlePts(0.09, i + 4, 14),
        '',
        0.22,
        2.2 - Math.sin(((i + 0.5) / 7) * Math.PI) * 0.18,
        -0.2 - i * 0.48,
        0.03,
        WINDOW
      );
    g.position.set(-9.1, 0, 15.79);
    for (let i = 0; i < 12; i++) {
      const t = ((i + 0.5) / 12) * Math.PI;
      put(a, circlePts(0.085, i + 8, 14), '', 0.6, 1.42 + Math.sin(t) * 1.0, Math.cos(t) * 1.3, 0.03, WINDOW);
    }
    a.position.set(gx, 0, gz);
    a.rotation.y = gr;
    shine.add(g, a);
    S.glue(g);
    S.glue(a);
  }
  S.tap(
    barn,
    () => {
      if (!fair.gate('stage')) {
        shake = 1;
        sfx.knock();
        return;
      }
      through(...GATE.work);
    },
    'schuurdeur'
  );

  /* ---------------- behind the white houses there is nothing yet but white card: sheets cut like clouds and hills, one before the other, so that no
     green, no sea and no blossom of the garden shows over the roofs or between them ---------------- */
  const behind = new THREE.Group();
  behind.userData.live = behind.userData.walkIn = true;
  {
    const sheet = (x0, x1, h, bump, seed, col, home, z) => {
      const r = rng(seed),
        pts = [
          [x1, 0],
          [x0, 0]
        ];
      // (scallops of uneven width, each a half round)
      for (let x = x0; x < x1 - 0.01;) {
        const w = Math.min(x1 - x, bump * (1.5 + r() * 1.3)),
          y = h - bump * 0.5 * r();
        for (let i = 0; i <= 10; i++) pts.push([x + (w * i) / 10, y + Math.sin((i / 10) * Math.PI) * w * 0.3]);
        x += w;
      }
      const m = card(pts.reverse(), 0.08, paper(col), whiteEdge);
      m.castShadow = false;
      m.position.z = z;
      home.add(m);
    };
    const north = new THREE.Group(),
      west = new THREE.Group();
    sheet(-24, 24, 13, 2.6, 5, '#dfe2ea', north, 0);
    sheet(-24, 24, 7.6, 1.9, 9, '#e8e7e6', north, 0.7);
    sheet(-24, 24, 4.4, 1.3, 14, '#efece4', north, 1.4);
    north.position.set(-3, 0, 2.2);
    sheet(-12, 12, 9.5, 2.2, 21, '#dfe2ea', west, 0);
    sheet(-12, 12, 5.4, 1.5, 27, '#e8e7e6', west, 0.4);
    west.position.set(-12.6, 0, 14.6);
    west.rotation.y = Math.PI / 2;
    behind.add(north, west);
  }
  root.add(behind);

  /* ---------------- the surprise: lights come on in the white street, and then the colour walks down it from the town hall ---------------- */
  // the houses and the two gates, by how far down the street they stand: 0 is nearest to us
  const FRONTS = [...HOUSES.map(([x, z]) => [x, z]), [ARCH.garden[0], ARCH.garden[1]], [ARCH.work[0], ARCH.work[1]]],
    ROWS = [24.1, 21.2, 17.2, 13.6, 10.7, 7.9],
    whose = (x, z) => {
      let best = null,
        d = 3.2;
      for (const q of FRONTS) {
        const e = Math.hypot(q[0] - x, q[1] - z);
        if (e < d) [best, d] = [q, e];
      }
      return best;
    },
    // (a lantern by its number, a window by the row its house stands in, from 10; colour by how far up the street, a house all at once)
    key = (x, z, lit) => {
      const post = LANTERNS.findIndex(([a, b]) => Math.hypot(a - x, b - z) < 0.5),
        front = post < 0 ? whose(x, z) : null;
      if (lit) return post >= 0 ? post : front ? 10 + ROWS.indexOf(front[1]) : 10;
      return -(front ? front[1] : post >= 0 ? LANTERNS[post][1] : z);
    },
    halves = [
      sweep(town, key),
      sweep(blank, (x, z) => key(x, z, false)),
      sweep(floorGay, (x, z) => -z),
      sweep(floorWhite, (x, z) => -z)
    ];
  WINDOW.polygonOffset = true;
  WINDOW.polygonOffsetFactor = WINDOW.polygonOffsetUnits = -2;
  for (const o of town.children)
    if (o.name === 'baked')
      for (const m of o.children)
        if (m.material.emissive?.getHex())
          Object.assign(m.material, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  let windows = null;
  let show = null; // { lamps, string, colour }: how far it is
  const reveal = {
    LANTERNS,
    ROWS,
    /** every window with light in it, [x, y, z] in the set's measure: up the street, left and right by turns */
    windows() {
      if (windows) return windows;
      const all = [];
      for (const o of town.children)
        if (o.name === 'baked')
          for (const m of o.children) {
            if (!m.material.emissive?.getHex()) continue;
            const p = m.geometry.attributes.position;
            for (let i = 0; i < p.count; i += 3) {
              const at = [0, 1, 2].map(
                c => (p.getComponent(i, c) + p.getComponent(i + 1, c) + p.getComponent(i + 2, c)) / 3
              );
              if (LANTERNS.some(([a, b]) => Math.hypot(a - at[0], b - at[2]) < 0.5)) continue;
              const w = all.find(q => Math.hypot(q[0] - at[0], q[1] - at[1], q[2] - at[2]) < 0.6);
              if (w) w[3]++;
              else all.push([...at, 1]);
            }
          }
      const row = w => ROWS.indexOf(whose(w[0], w[2])?.[1]),
        sides = [-1, 1].map(s =>
          all.filter(w => Math.sign(w[0] + 3) === s).sort((a, b) => row(a) - row(b) || a[1] - b[1] || b[2] - a[2])
        );
      windows = [];
      for (let i = 0; i < Math.max(...sides.map(q => q.length)); i++)
        for (const q of sides) if (q[i]) windows.push(q[i].slice(0, 3));
      return windows;
    },
    /** `lamps`: up to which lantern (0 .. 3) or row of windows (10 .. 15) there is light; `string`: how many lamps of the string;
     *  `colour`: how far up the street there is colour, from us to this z. Null: all as it always is */
    set(now) {
      if (now) {
        const c = -now.colour;
        halves[0].show(now.lamps, c);
        halves[1].hide(c);
        halves[2].show(c, c);
        halves[3].hide(c);
        fair.both = new Set([town, ...twins.map(q => q[0])]);
      } else if (show) {
        for (const h of halves) h.whole();
        fair.both = null;
      }
      for (const [i, q] of rope.lamps.entries()) q.early = !!now && i < now.string;
      show = now;
      // (who works on the street turns round with it: fair-keepers.js)
      fair.coloured = now ? now.colour : null;
    }
  };

  let part = 0,
    swing = 0,
    shake = 0;
  return {
    reveal,
    step(dt) {
      const white = fair.white();
      rope.step(dt, white);
      hall.step(dt);
      floorWhite.visible = white || !!show;
      floorGay.visible = !white || !!show;
      lights.visible = !white || !!show;
      lights.children.forEach((m, i) => (m.visible = !show || i % LANTERNS.length <= show.lamps));
      swing += ((fair.gate('bridge') ? 1 : 0) - swing) * Math.min(1, dt * 2.4);
      bolt(shut[0], !fair.gate('bridge'));
      bolt(shut[1], !fair.gate('stage'));
      // (the left one right back against the wall: half open it stood in the middle of the way, and she stuck to its edge)
      for (const { hinge, s } of leaves) hinge.rotation.y = gr - s * (s < 0 ? 2.5 : 1.85) * swing;
      part += ((fair.gate('stage') ? 1 : 0) - part) * Math.min(1, dt * 3.2);
      shake = Math.max(0, shake - dt);
      for (const { slide, s } of doors)
        slide.position.x = s * (0.45 + 0.88 * part) + Math.sin(shake * 40) * 0.02 * shake;
      // (at the surprise the gates change with the row they stand in)
      const past = !show || show.colour <= ARCH.work[1];
      for (const [g, w] of twins) {
        for (const o of g.children) o.visible = past;
        for (const o of w.children) o.visible = !show || !past;
      }
      spill.visible = part > 0.3;
      glow.visible = show ? past : !white;
      // (not to be seen from the jungle; and it sinks away as the colour comes to the last houses)
      const down = show ? ease((13 - show.colour) / 7) : 0;
      behind.visible = (white || !!show) && fair.gate('doors') && down < 1;
      behind.position.y = -13 * down;
      shine.visible = swing > 0.3 && !white;
    },
    /** the loose string of lights */
    rope,
    /** windows with somebody behind them, in the dark: [x, y, z] in the set's measure */
    eyes: HOUSES.filter((_, i) => i % 5 === 1 || i % 5 === 2 || i % 5 === 4).map(([x, z], i) => [
      x,
      i % 2 ? 1.25 : 3.0,
      z + 0.3
    ]),
    /** the town hall at the end */
    hall,
    /** the gumball machine, for fair-play.js */
    gums: {
      at: GUMS,
      hatch: 0.3,
      faces: [gums, gumsBare, crank],
      turn: k => (crank.children[0].rotation.z = crank.children[1].rotation.z = -k * TAU)
    },
    state: () => ({ doors: +part.toFixed(2), bars: +swing.toFixed(2) })
  };
}
