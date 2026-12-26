// The jungle in front of the fair (docs/islands/regenboog-fair-plan.md, steps 2 to 4): the clearing she falls into, the parrot who
// flies ahead, the winding path to the doors. Beside it a small snake on his stone: a tap, and he ties himself in a bow.
// Everything with a colour of its own is the parrot's: the plants stay green and quiet, so the eye goes to him.
//   fair.parts.parrot = { to(i), peck(), at() }   for the doors: where he sits (PERCH), and a peck at what he sits on
import { THREE, slab, blob, paper, whiteEdge, ribbon, lazyTex, paperBump, PAPER } from './kit.js';
import { cutout, piece, ink, line, E, S as SM, C, P } from './cut.js';
import { FIGS } from './figures.js';
import { drawKid } from './kids.js';
import { bubbleOver } from './bubble.js';
import { SNAKE, PARROT } from './fair-jungle-cast.js';
import { SPOTS } from './fair.js';

/* ---------------- flat drawings ---------------- */
const pics = new Map();
/** a drawing D ({ w, h, draw(g) }) as a flat card `high` steps high, its foot in the middle at 0; cut once per `key` */
export function picture(key, D, high, border = 4, res = 1) {
  let m = pics.get(key);
  if (!m) {
    const map = lazyTex(() => cutout(D.w, D.h, D.draw, PAPER, res, border));
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    m = new THREE.MeshStandardMaterial({
      map,
      alphaTest: 0.5,
      side: THREE.DoubleSide,
      roughness: 0.92,
      bumpMap: paperBump,
      bumpScale: 0.6
    });
    pics.set(key, m);
  }
  const g = new THREE.PlaneGeometry((high * D.w) / D.h, high);
  g.translate(0, high / 2, 0);
  const mesh = new THREE.Mesh(g, m);
  mesh.castShadow = true;
  return mesh;
}
// a shape turned by `a` and `k` times as big, its own (0, 0) at (x, y)
const put = (x, y, a, k, build) => g => {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(k, k);
  build(g);
  g.restore();
};
const far = ([x, y], a, l) => [x + Math.sin(a) * l, y - Math.cos(a) * l];
// one long leaf from its stalk (0, 0) upwards, 100 long
const LEAF = SM([
    [0, 4],
    [-20, -24],
    [-25, -58],
    [-9, -92],
    [0, -108],
    [9, -92],
    [25, -58],
    [20, -24]
  ]),
  // the big round leaf with bites out of it, 104 long
  HALF = [
    [22, 12],
    [46, -4],
    [54, -26],
    [30, -30],
    [54, -40],
    [50, -58],
    [26, -52],
    [42, -72],
    [28, -86],
    [14, -70],
    [12, -96]
  ],
  BITTEN = P([[0, 4], ...HALF, [0, -104], ...HALF.map(([x, y]) => [-x, y]).reverse()]);
const leaf = (g, x, y, a, k, col, rib) => {
  piece(g, col, put(x, y, a, k, LEAF), 0.8);
  line(g, rib, 2.4, [[x, y], far([x, y], a, 92 * k)]);
};
const bitten = (g, x, y, a, k, col, rib) => {
  piece(g, col, put(x, y, a, k, BITTEN), 0.9);
  line(g, rib, 2.4, [[x, y], far([x, y], a, 88 * k)]);
  for (const s of [-1, 1])
    for (const u of [22, 46])
      line(g, rib, 1.6, [far([x, y], a, u * k), far(far([x, y], a, (u + 14) * k), a + (s * Math.PI) / 2, 24 * k)]);
};
const bush = (c1, c2, rib, bloom) => ({
  w: 260,
  h: 170,
  draw(g) {
    bitten(g, 118, 164, -1.12, 1.02, c2, rib);
    bitten(g, 142, 164, 1.12, 1.02, c2, rib);
    bitten(g, 122, 166, -0.5, 1.2, c1, rib);
    bitten(g, 140, 166, 0.52, 1.16, c2, rib);
    bitten(g, 130, 168, 0.02, 1.3, c1, rib);
    if (bloom) {
      for (let i = 0; i < 5; i++)
        piece(g, bloom, E(186 + Math.cos(i * 1.257) * 10, 132 + Math.sin(i * 1.257) * 10, 9, 9), 0.4);
      ink(g, '#f2e3b0', E(186, 132, 6, 6));
    }
  }
});
const fan = (c1, c2, rib) => ({
  w: 250,
  h: 260,
  draw(g) {
    for (const [a, k, c] of [
      [-1.0, 1.3, c2],
      [1.0, 1.34, c2],
      [-0.55, 1.85, c1],
      [0.56, 1.8, c2],
      [-0.12, 2.2, c1],
      [0.24, 2.05, c1]
    ])
      leaf(g, 125, 254, a, k, c, rib);
  }
});
const tuft = (c1, c2, rib) => ({
  w: 200,
  h: 100,
  draw(g) {
    for (const [a, k, c] of [
      [-1.2, 0.8, c2],
      [1.2, 0.82, c2],
      [-0.7, 0.8, c1],
      [0.72, 0.84, c1],
      [-0.2, 0.82, c2],
      [0.25, 0.78, c1]
    ])
      leaf(g, 100, 96, a, k, c, rib);
  }
});
// far off, before the wall: big pale leaves shoulder to shoulder
const curtain = {
  w: 520,
  h: 440,
  draw(g) {
    piece(
      g,
      '#7da98a',
      P([
        [30, 436],
        [30, 200],
        [490, 200],
        [490, 436]
      ]),
      0
    );
    for (const [x, a, k, c] of [
      [70, -0.1, 3.9, '#8ab495'],
      [170, 0.06, 3.7, '#84ae8f'],
      [262, -0.04, 3.95, '#8ab495'],
      [356, 0.08, 3.6, '#84ae8f'],
      [448, 0.02, 3.85, '#8ab495'],
      [36, -0.05, 2.4, '#74a283'],
      [120, 0.1, 2.7, '#7aa888'],
      [216, -0.12, 2.5, '#74a283'],
      [308, 0.05, 2.8, '#7aa888'],
      [402, -0.06, 2.5, '#74a283'],
      [484, 0.04, 2.6, '#7aa888']
    ])
      leaf(g, x, 436, a, k, c, '#6b9879');
  }
};
const trunkPic = {
  w: 90,
  h: 640,
  draw(g) {
    piece(
      g,
      '#7d5f48',
      SM([
        [6, 640],
        [22, 560],
        [24, 320],
        [20, 0],
        [68, 0],
        [66, 320],
        [68, 560],
        [86, 640],
        [46, 650]
      ])
    );
    for (const [x, a, b] of [
      [36, 60, 210],
      [54, 250, 420],
      [34, 430, 560]
    ])
      line(g, '#6b4f3b', 3, [
        [x, a],
        [x + 3, b]
      ]);
  }
};
// what hangs down out of the tree tops, over the top of the picture
const canopy = (c1, c2, rib) => ({
  w: 520,
  h: 190,
  draw(g) {
    for (const [x, a, k, c] of [
      [60, 0.3, 1.5, c2],
      [190, -0.2, 1.6, c2],
      [330, 0.16, 1.55, c2],
      [460, -0.3, 1.45, c2],
      [30, -0.12, 1.2, c1],
      [120, 0.08, 1.62, c1],
      [255, -0.05, 1.35, c1],
      [395, 0.1, 1.66, c1],
      [490, 0.04, 1.2, c1]
    ])
      leaf(g, x, 4, Math.PI + a, k, c, rib);
  }
});
const lianaPic = {
  w: 80,
  h: 420,
  draw(g) {
    let a = [40, 4];
    for (let i = 1; i <= 26; i++) {
      const b = [40 + Math.sin(i * 0.5) * 9, 4 + i * 15];
      piece(g, '#5f8a55', C(...a, ...b, 3), 0.4);
      if (i % 3 === 1 && i > 2)
        leaf(g, ...b, Math.PI - (i % 2 ? 0.95 : -0.95), 0.3, i % 2 ? '#6fa76b' : '#5f9c68', '#4b8456');
      a = b;
    }
    leaf(g, ...a, Math.PI, 0.3, '#7bb277', '#4b8456');
  }
};
/** the branch he sits on, out of its trunk to the right */
const branchPic = {
  w: 170,
  h: 60,
  draw(g) {
    piece(g, '#7d5f48', C(10, 36, 154, 28, 11, 7));
    leaf(g, 118, 34, 2.3, 0.26, '#6fa76b', '#578a58');
    leaf(g, 134, 26, 0.9, 0.22, '#7bb277', '#578a58');
  }
};
const stumpPic = {
  w: 120,
  h: 100,
  draw(g) {
    piece(
      g,
      '#7d5f48',
      SM([
        [4, 100],
        [22, 74],
        [24, 14],
        [60, 10],
        [96, 14],
        [98, 74],
        [116, 100],
        [60, 104]
      ])
    );
    piece(g, '#c79a66', E(60, 18, 37, 10), 0.5);
    ink(g, '#b98a56', E(60, 18, 22, 5.5));
    ink(g, '#c79a66', E(60, 18, 17, 4));
  }
};
const notePic = {
  w: 60,
  h: 80,
  draw(g) {
    piece(g, '#d8456e', C(38, 58, 38, 14, 4));
    piece(
      g,
      '#d8456e',
      SM([
        [36, 8],
        [56, 24],
        [52, 42],
        [48, 30],
        [38, 26]
      ])
    );
    piece(g, '#d8456e', E(26, 60, 15, 11, -0.35));
  }
};
const SISTERS = ['anna', 'fenna'];
// whom she misses: her sister and their unicorn. Frame n: what sister n of SISTERS sees
const MISSED = {
  w: 330,
  h: 260,
  frames: 2,
  coat: true,
  draw(g, f = 0) {
    g.save();
    g.translate(0, 6);
    drawKid(g, SISTERS[1 - f], { view: 'front' });
    g.restore();
    g.save();
    g.translate(104, 40);
    g.scale(1.05, 1.05);
    FIGS.baby.draw(g, 0);
    g.restore();
  }
};

/* ---------------- where he sits: [x, z, height], where she comes to for it, and which way his branch grows ---------------- */
const [bx, bz] = SPOTS.bell;
const PERCH = [
    [5.5, 35.3, 1.62],
    [0.1, 35.2, 1.62],
    [-5.8, 33.8, 0.84],
    [bx, bz + 0.03, 2.5],
    [SPOTS.tiny[0] + 1.2, 28.5, 0]
  ],
  STAND = [
    [6.3, 37.1],
    [0.4, 37.1],
    [-5.9, 34.8]
  ];

export function jungle(S, fair) {
  const { girl, sfx, root } = S;
  // the path, from the landing in two bends to the doors
  const WAY = [
    [9.4, 37.0],
    [7.2, 37.2],
    [4.0, 37.9],
    [0.6, 37.5],
    [-2.4, 36.4],
    [-5.9, 35.5],
    [-7.8, 33.5],
    [-6.2, 31.2],
    [-4.2, 30.0],
    [-2.4, 28.4]
  ];
  const lie = (pts, top, col) => root.add(slab(pts, top, 0.02, paper(col), whiteEdge));
  lie(blob(8.1, 37.2, 2.5, 1.5, 823, 40, 0.05), 0.024, '#e6d6a6');
  lie(ribbon(WAY, 1.7, 821), 0.03, '#ecd9ac');
  lie(blob(-3.2, 29.2, 4.3, 1.5, 824, 44, 0.05), 0.027, '#e6d6a6');
  // broken leaves where she came down
  for (const [x, z, a, k, c] of [
    [6.9, 38.1, 1.3, 0.011, '#7bb277'],
    [9.2, 38.0, -1.0, 0.012, '#93c07c'],
    [9.6, 36.5, 0.5, 0.009, '#7bb277'],
    [7.2, 36.3, -0.7, 0.008, '#93c07c']
  ])
    lie(
      [
        [0, 0],
        [-20, -24],
        [-25, -58],
        [-9, -92],
        [0, -106],
        [9, -92],
        [25, -58],
        [20, -24]
      ].map(([px, pz]) => [
        x + (px * Math.cos(a) - pz * Math.sin(a)) * k,
        z + (px * Math.sin(a) + pz * Math.cos(a)) * k
      ]),
      0.05,
      c
    );
  // rock and thicket in the west, down to the sea: no way round
  root.add(
    slab(
      [
        [-20.4, 28.0],
        [-19.6, 31.4],
        [-20.6, 34.8],
        [-19.4, 38.4],
        [-20.2, 43.0],
        [-23.6, 43.2],
        [-28.6, 40.9],
        [-30.8, 36.0],
        [-31.2, 30.6],
        [-31.2, 28.0]
      ],
      1.7,
      1.7,
      paper('#6f8f6c'),
      paper('#7d8a80')
    )
  );
  // the snake's stone
  root.add(slab(blob(SPOTS.snake[0], SPOTS.snake[1], 0.66, 0.42, 822, 24), 0.28, 0.28, paper('#a9a49a'), whiteEdge));

  /* the plants: one group, which goes down with the wall when she is behind it (fair-doors.js) */
  const wood = new THREE.Group();
  wood.userData.live = true;
  root.add(wood);
  const KINDS = {
    curtain: [curtain, 1.5],
    trunk: [trunkPic, 3],
    bush: [bush('#5a9764', '#4b8456', '#3f7049'), 4],
    bloom: [bush('#649f69', '#548d5c', '#46774f', '#e8a7b4'), 4],
    fan: [fan('#5f9c68', '#4e8759', '#417350'), 4],
    dark: [fan('#4b8159', '#40714e', '#356143'), 3],
    stump: [stumpPic, 4],
    tuft: [tuft('#75ab70', '#639a63', '#528653'), 3],
    canopy: [canopy('#4b8159', '#3d6d4a', '#335c3f'), 3]
  };
  for (const [kind, x, z, h, flip, y = 0] of [
    // along the wall, on both sides of the doors
    ['curtain', 13.4, 28.5, 4.3],
    ['curtain', 8.9, 28.4, 4.5, 1],
    ['curtain', 6.2, 28.5, 4.2],
    ['curtain', 2.7, 29.5, 4.5, 1],
    ['curtain', -11.4, 28.4, 4.3, 1],
    ['curtain', -15.9, 28.5, 4.5],
    // trunks, out of the top of the picture
    ['trunk', 11.6, 31.2, 6.6],
    ['trunk', 7.8, 30.4, 6.4, 1],
    ['trunk', 3.9, 31.0, 6.6],
    ['trunk', 14.4, 34.0, 6.4],
    ['trunk', -10.2, 31.4, 6.4, 1],
    ['trunk', -13.0, 33.0, 6.6],
    ['trunk', -16.8, 31.6, 6.4],
    // the two he sits by (the third is a stump: nothing tall before the bell)
    ['trunk', 6.45, 35.1, 6.2],
    ['trunk', -0.85, 35.0, 6.2],
    ['stump', -5.85, 33.75, 0.94],
    ['dark', 13.0, 32.4, 2.7],
    ['dark', 9.8, 32.4, 2.5, 1],
    ['dark', 5.6, 32.6, 2.4],
    ['dark', 1.9, 31.2, 2.6, 1],
    ['dark', -10.3, 29.2, 2.3],
    ['dark', -11.6, 32.0, 2.6, 1],
    ['dark', -15.0, 34.0, 2.6],
    // the thicket's edge, shoulder to shoulder: nobody can go in behind it (THICK, below)
    ['fan', 2.9, 34.6, 1.5, 1],
    ['bloom', 4.3, 34.8, 1.15],
    ['bush', 8.1, 34.5, 1.1, 1],
    ['bush', 9.5, 34.8, 1.25],
    ['fan', 11.1, 34.7, 1.8],
    ['bush', 1.2, 33.6, 1.05],
    ['bush', -0.4, 34.3, 0.95, 1],
    ['fan', 0.5, 32.4, 1.15],
    ['fan', 12.6, 35.7, 1.9],
    ['dark', 14.0, 36.3, 2.4],
    ['bush', 12.9, 37.1, 1.35, 1],
    ['fan', 13.0, 38.5, 1.6],
    ['bush', 12.7, 39.9, 1.1],
    ['fan', -10.4, 34.2, 1.9],
    ['bloom', -10.3, 36.0, 1.2],
    ['bush', -11.8, 36.6, 1.4, 1],
    ['bush', -10.2, 31.0, 1.05],
    ['bush', -10.4, 38.0, 1.15, 1],
    ['bush', -10.2, 40.2, 1.0],
    ['tuft', 7.4, 35.1, 0.6],
    ['tuft', -1.9, 35.1, 0.5],
    ['tuft', 8.6, 40.4, 0.6, 1],
    ['tuft', 3.4, 40.4, 0.65],
    ['tuft', -1.4, 40.0, 0.6, 1],
    ['tuft', -5.8, 39.4, 0.65],
    // leaves out of the tree tops; open before the doors, where the bell is
    ['canopy', 14.2, 34.6, 1.5, 0, 2.9],
    ['canopy', 10.3, 35.3, 1.4, 1, 2.75],
    ['canopy', 6.4, 34.6, 1.5, 0, 3.0],
    ['canopy', 2.6, 35.2, 1.4, 1, 2.85],
    ['canopy', -11.0, 34.4, 1.5, 0, 2.85]
  ]) {
    const [D, border] = KINDS[kind],
      m = picture('fair-' + kind, D, h, border);
    m.position.set(x, y, z);
    if (flip) m.rotation.y = Math.PI;
    wood.add(m);
  }
  for (const [i, side] of [
    [0, -1],
    [1, 1]
  ]) {
    const [x, z, y] = PERCH[i],
      m = picture('fair-tak', branchPic, 0.44, 3, 2);
    m.position.set(x - side * 0.3, y - 0.27, z - 0.06);
    if (side < 0) m.rotation.y = Math.PI;
    wood.add(m);
  }
  S.glue(wood);
  fair.parts.jungle = { wood };
  // lianas, which sway a little: their foot in the air, nothing to bump into
  const lianas = [
    [3.1, 34.2, 2.7, 4.5],
    [9.0, 34.6, 2.9, 4.5],
    [12.6, 34.4, 2.4, 4.5],
    [-9.4, 33.4, 2.7, 4.7]
  ].map(([x, z, h, y], i) => {
    const g = new THREE.Group(),
      m = picture('fair-liaan', lianaPic, h, 3, 1.4);
    m.position.y = -h;
    g.position.set(x, y, z);
    g.userData.live = g.userData.walkIn = m.userData.walkIn = true;
    if (i % 2) m.rotation.y = Math.PI;
    g.add(m);
    wood.add(g);
    return g;
  });
  // where the light comes through the leaves: a pale beam, and a pool of it on the ground
  const light = new THREE.MeshBasicMaterial({
    color: '#fff0be',
    transparent: true,
    opacity: 0.2,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    vertexColors: true
  });
  for (const [x, z, w] of [
    [2.9, 34.9, 1.2],
    [-2.6, 34.4, 0.9],
    [9.0, 36.4, 1.5],
    [-7.6, 34.2, 1.1]
  ]) {
    const g = new THREE.BufferGeometry(),
      T = 5.4,
      s = 1.9;
    // (bright halfway, gone at the top and at the bottom)
    const rows = [
      [0, 0],
      [0.35, 0.8],
      [0.7, 1],
      [1, 0.4]
    ];
    g.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(
        rows.flatMap(([u]) => [
          x + s * u - (w / 2) * (1 - u * 0.4),
          u * T,
          z,
          x + s * u + (w / 2) * (1 - u * 0.4),
          u * T,
          z
        ]),
        3
      )
    );
    g.setAttribute(
      'color',
      new THREE.Float32BufferAttribute(
        rows.flatMap(([, c]) => [c, c, c, c, c, c]),
        3
      )
    );
    g.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4, 3, 5, 4, 4, 5, 6, 5, 7, 6]);
    const m = new THREE.Mesh(g, light);
    m.userData.live = m.userData.walkIn = true;
    wood.add(m);
    lie(blob(x - 0.1, z + 0.1, w * 0.62, w * 0.3, Math.round(x * 7) + 830, 26, 0.06), 0.034, '#cfe0a0');
  }
  // the thickets as [x0, z0, x1, z1]: behind plants as tall as she is nobody could see her, so nobody gets in
  const THICK = [
    [2.0, 27.5, 11.8, 34.7],
    [0.0, 27.5, 2.0, 31.2],
    [-1.4, 31.2, 2.0, 34.7],
    [11.8, 27.5, 25.0, 44.0],
    [-19.8, 27.5, -9.3, 44.0]
  ];
  for (const [x0, z0, x1, z1] of THICK) S.wall((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2);

  /* ---------------- the parrot ---------------- */
  const parrot = S.figure('kermispapegaai', PARROT),
    missing = bubbleOver(S, 'gedachte-alleen', MISSED, 0, 1.55, 'pick');
  parrot.thing = true;
  const notes = [0, 1, 2, 3].map(i => {
    const m = picture('fair-noot', notePic, 0.34, 4, 2);
    m.castShadow = false;
    m.userData.live = m.userData.walkIn = true;
    m.visible = false;
    root.add(m);
    return { m, t: -1, i };
  });
  let on = 0,
    from = null,
    t = 0,
    long = 1,
    met = false,
    talk = -1,
    meet = -1,
    still = 0,
    calls = 0,
    pecks = -1,
    push = false,
    mood = 0,
    clock = 0,
    step0 = null,
    landed = false;
  const place = ([x, z, y]) => {
    [parrot.x, parrot.z] = S.at([x, z]);
    parrot.floatY = parrot.y = y;
  };
  const look = () => (parrot.face = girl.x < parrot.x ? -1 : 1);
  place(PERCH[0]);
  const fly = to => {
    if (from || to === on) return;
    const [ax, az, ay] = PERCH[on],
      [cx, cz, cy] = PERCH[to];
    from = PERCH[on];
    on = to;
    t = 0;
    talk = -1;
    long = Math.max(0.9, Math.hypot(ax - cx, az - cz, ay - cy) / 4.6);
    still = calls = 0;
    sfx.flutter();
  };
  /** he calls: beak open, wings out, notes; each time in a row a little more */
  const call = () => {
    if (from) return;
    talk = 0;
    calls++;
    parrot.hopV = 1.6 + Math.min(calls, 4) * 0.35;
    sfx.parrot ? sfx.parrot() : sfx.peep();
    let n = Math.min(4, 1 + calls);
    for (const q of notes) if (q.t < 0 && n-- > 0) q.t = -0.18 * q.i;
  };
  const greet = () => {
    if (met || meet >= 0) return;
    met = true;
    // (she has run past him, far on already: he only comes after her)
    if (Math.hypot(girl.x - parrot.x, girl.z - parrot.z) > 4.5) return;
    meet = 0;
    parrot.hopV = 1.8;
    S.play(meeting);
  };
  parrot.act = () => {
    const f = from
      ? Math.floor(t / 0.14) % 2
        ? 0
        : 1
      : mood === 1
        ? 3
        : mood === 2
          ? 4 + (Math.floor(clock / 0.13) % 2)
          : pecks >= 0
            ? 2
            : talk < 0
              ? 0
              : talk < 0.45
                ? 1
                : Math.floor(talk / 0.16) % 2
                  ? 0
                  : 2;
    if (parrot.frame !== f) parrot.setFrame(f);
  };
  // a tap on him is always the way on: to him, and he flies ahead; at the bell it rings, at the little door she goes in
  parrot.onTap = () => {
    if (S.playing() || from) return;
    call();
    if (fair.at() !== 'jungle') return;
    if (on === 3) return void fair.parts.bell?.ring();
    if (on === 4) return void fair.parts.bell?.enter();
    const [x, z] = S.at(STAND[on]);
    S.walkThen(x, z, () => greet(), 0.6);
  };
  fair.parts.parrot = {
    to: fly,
    at: () => (from ? -1 : on),
    call,
    // (he bends down and pecks at the bell he sits on)
    show: is => {
      parrot.g.visible = snake.g.visible = is;
    },
    peck: () => {
      if (from || pecks >= 0) return false;
      pecks = 0;
      return true;
    },
    // (beside the little door: he listens, he laughs; a hop to her and one good peck)
    mood: m => (mood = m),
    push: () => {
      if (from) return;
      pecks = 0;
      push = true;
    }
  };
  /* whom she misses; then a giggle, just like her sister's: she looks round, hopeful, both ways. But it was him */
  const meeting = {
    cinema: true,
    step(dt) {
      const was = meet,
        at = s => was < s && meet >= s,
        way = parrot.x < girl.x ? -1 : 1;
      meet += dt;
      if (was <= 0) {
        girl.view = 'side';
        girl.face = way;
        call();
      }
      if (at(0.7)) missing.show(3.2, girl, null, 1, Math.max(0, SISTERS.indexOf(girl.kid)));
      if (at(1.5)) mood = 1;
      if (at(4.1)) {
        mood = 2;
        parrot.hopV = 1.6;
        sfx.giggle();
      }
      if (at(4.6)) {
        mood = 1;
        girl.face = -way;
        girl.hopV = 2.4;
      }
      if (at(5.5)) girl.face = way;
      if (at(6.2)) girl.face = -way;
      if (at(7.0)) {
        mood = 2;
        parrot.hopV = 2.2;
        sfx.giggle();
        // (now she sees whose it is)
        for (const q of notes) q.t = -0.18 * q.i;
      }
      if (at(7.4)) girl.face = way;
      if (at(8.0)) girl.hopV = 1.6;
      if (at(8.7)) {
        meet = -1;
        mood = 0;
        still = 0;
        look();
        S.stopPlay();
        fly(1);
      }
    }
  };

  /* ---------------- the snake: a tap, and he ties himself in a bow, has a look at it, and pulls himself loose ---------------- */
  const snake = S.figure('kermisslang', SNAKE),
    TIE = [
      // [from when, which drawing]
      [0, 1],
      [0.35, 2],
      [0.85, 3],
      [2.3, 4],
      [3.2, 3],
      [3.7, 5],
      [4.7, 6],
      [5.2, 1],
      [6.2, 7],
      [7.4, 0]
    ];
  let tie = -1,
    snakeAwake = 0;
  [snake.x, snake.z] = S.at([SPOTS.snake[0], SPOTS.snake[1] + 0.04]);
  snake.floatY = snake.y = 0.28;
  snake.onTap = () => {
    if (S.playing()) return;
    // (while he is busy: a hop, bow and all)
    if (tie >= 0 && tie < 5.2) return void (snake.hopV = 1.5);
    tie = 0;
    sfx.peep();
    // (she has a look)
    if (!girl.walking && Math.hypot(girl.x - snake.x, girl.z - snake.z) < 5) {
      girl.view = 'side';
      girl.face = snake.x < girl.x ? -1 : 1;
    }
  };
  const snakeStep = dt => {
    const was = tie,
      at = s => was < s && tie >= s;
    let f = 0;
    if (tie >= 0) {
      tie += dt;
      for (const [s, n] of TIE) if (tie >= s) f = n;
      if (at(0.35)) sfx.squeeze();
      if (at(0.85)) {
        snake.hopV = 1.7;
        sfx.pop();
      }
      if (at(2.3)) sfx.chime();
      if (at(3.7)) sfx.squeeze();
      if (at(4.7)) {
        snake.hopV = 2.2;
        sfx.boing();
      }
      // (he pulls, and pulls)
      snake.lean = f === 5 ? Math.sin(tie * 24) * 0.05 : 0;
      if (tie > TIE.at(-1)[0]) tie = -1;
    } else {
      // she comes near: up goes his head. Else he lies in the sun, and shuts his eyes now and then
      const near = Math.hypot(girl.x - snake.x, girl.z - snake.z) < 2.2;
      snakeAwake = near ? snakeAwake + dt : 0;
      f = near && snakeAwake < 2.6 ? 1 : clock % 7 > 5 ? 7 : 0;
    }
    if (snake.frame !== f) snake.setFrame(f);
  };

  fair.on('jungle', already => {
    if (!already) landed = true;
  });
  // how far along the path a spot is
  const along = ([x, z]) => {
    let best = 1e9,
      k = 0;
    for (let i = 1; i < WAY.length; i++) {
      const [ax, az] = WAY[i - 1],
        dx = WAY[i][0] - ax,
        dz = WAY[i][1] - az,
        u = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))),
        d = Math.hypot(ax + dx * u - x, az + dz * u - z);
      if (d < best) {
        best = d;
        k = i - 1 + u;
      }
    }
    return k;
  };
  const DONE = STAND.map(along),
    [ox, oz] = S.at([0, 0]),
    where = () => along([girl.x - ox, girl.z - oz]);

  /* she has come down, all alone: she sits, looks one way and the other, and gets up */
  const alone = () => {
    let at = 0;
    S.play({
      cinema: true,
      step(dt) {
        at += dt;
        girl.poseName = at < 3.6 ? 'sit' : null;
        const f = at < 1.2 ? -1 : at < 2.4 ? 1 : -1;
        if (girl.face !== f) girl.face = f;
        girl.view = 'side';
        if (at > 4.1) {
          S.stopPlay();
          still = 5;
        }
      }
    });
  };

  return {
    step({ dt }) {
      missing.step(dt);
      clock += dt;
      if (S.where() === 'regenboog' && snake.g.visible) snakeStep(dt);
      lianas.forEach((g, i) => (g.rotation.z = Math.sin(clock * 0.8 + i * 1.9) * 0.035));
      if (meet >= 0 && S.playing() !== meeting) meet = -1;
      // (no beams before the lens when it goes down low for the doors)
      light.opacity += ((girl.z - oz < 31.4 ? 0 : 0.2) - light.opacity) * Math.min(1, dt * 3);
      const now = fair.at(),
        here = S.where() === 'regenboog';
      if (now !== step0) {
        // (a save opened, a jump in the story book, a new round: he is ahead of wherever she is)
        const k = where(),
          next = now === 'jungle' ? DONE.findIndex(d => d > k + 0.15) : 3;
        if (step0 !== 'jungle' || now === null) {
          on = next < 0 ? 3 : next;
          from = null;
          met = on > 0;
          meet = talk = pecks = -1;
          mood = 0;
          place(PERCH[on]);
        }
        step0 = now;
      }
      if (landed && here && !S.playing()) {
        landed = false;
        alone();
      }
      if (from) {
        t += dt / long;
        const k = Math.min(1, t),
          e = k * k * (3 - 2 * k),
          to = PERCH[on];
        place([0, 1, 2].map(i => from[i] + (to[i] - from[i]) * e + (i === 2 ? Math.sin(k * Math.PI) * 0.7 : 0)));
        parrot.face = to[0] < from[0] ? -1 : 1;
        if (k >= 1) {
          from = null;
          look();
          // (there he is: he looks back and calls)
          if (here && now === 'jungle' && on < 3) call();
        }
      }
      if (talk >= 0 && (talk += dt) > 1.3) talk = -1;
      if (mood === 2) parrot.lean = Math.sin(clock * 21) * 0.11;
      else if (pecks < 0) parrot.lean = 0;
      if (pecks >= 0) {
        pecks += dt;
        // (a good push: one hop to her, one peck, and back)
        parrot.lean = Math.max(0, Math.sin(pecks * (push ? 7 : 14))) * -0.5 * parrot.face;
        if (push) parrot.x = PERCH[on][0] + ox + parrot.face * 0.5 * Math.sin(Math.min(1, pecks / 0.9) * Math.PI);
        if (pecks > 0.9) {
          pecks = -1;
          push = false;
          place(PERCH[on]);
          parrot.lean = 0;
        }
      }
      for (const q of notes) {
        if (q.t <= -0.9) continue;
        q.t += dt;
        const k = q.t / 1.5;
        q.m.visible = q.t > 0 && k < 1;
        if (k >= 1) q.t = -1;
        if (!q.m.visible) continue;
        q.m.position.set(
          parrot.x - ox + parrot.face * (0.42 + q.i * 0.26 + Math.sin(q.t * 5 + q.i) * 0.06),
          parrot.y + 0.45 + k * 0.75 + (q.i % 2) * 0.16,
          parrot.z - oz + 0.1
        );
        q.m.scale.setScalar(k < 0.15 ? k / 0.15 : k > 0.75 ? (1 - k) / 0.25 : 1);
      }
      if (now !== 'jungle' || !here || S.playing()) return;
      if (on < 3 && !from && meet < 0) {
        // she comes near: the first time they meet, after that he flies on, one bend ahead
        const [x, z] = S.at(STAND[on]),
          near = Math.hypot(girl.x - x, girl.z - z) < (met ? 2.3 : 1.2) || where() > DONE[on] + 0.1;
        if (near && !met) greet();
        else if (near) return fly(on + 1);
      }
      still = girl.walking || meet >= 0 || from ? 0 : still + dt;
      if (still > 5) {
        still = 0;
        // (she went back, or lost him: he comes to the branch nearest before her)
        const k = where();
        if (on > 0 && on < 3 && calls > 1 && k < DONE[on - 1] - 0.4) return fly(on - 1);
        if (on < 3) {
          look();
          call();
        }
      }
    },
    toys: {
      kermispapegaai: {
        state: () => ({
          perch: on,
          met,
          meet: +meet.toFixed(1),
          flying: !!from,
          at: [parrot.x, parrot.y + 0.35, parrot.z]
        })
      },
      kermisslang: { state: () => ({ tie: +tie.toFixed(1), at: [snake.x, snake.y + 0.15, snake.z] }) }
    },
    spots: { kermispapegaai: [PERCH[0][0], PERCH[0][2], PERCH[0][1]] }
  };
}
