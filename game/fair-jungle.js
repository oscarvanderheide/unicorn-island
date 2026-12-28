// The jungle in front of the fair (docs/islands/regenboog-fair-plan.md, steps 2 to 4). First she is lost and alone: the clearing
// she comes into from the shore (fair-ashore.js), far off in the west, and one winding path through a dim wood in which nothing shows of a wall or of doors. Something red
// flies by. Halfway she hears her sister giggle: it is the parrot, who flies ahead from there. A small snake on his stone: a tap, and he
// ties himself in a bow. The path goes in under a curtain of huge leaves: she pushes them apart, and there are the doors (`opening`).
// Everything with a colour of its own is the parrot's: the plants stay green and quiet, so the eye goes to him.
//   fair.parts.parrot = { to(i), peck(), at() }   for the doors: where he sits (PERCH), and a peck at what he sits on
import { THREE, slab, blob, paper, whiteEdge, ribbon, lazyTex, paperBump, PAPER } from './kit.js';
import { cutout, footOf, piece, ink, line, rng, E, S as SM, C, P } from './cut.js';
import { SNAKE, PARROT } from './fair-jungle-cast.js';
import { SPOTS } from './fair.js';
import { tallGrass } from './tallgrass.js';

/* ---------------- flat drawings ---------------- */
const pics = new Map();
/** a drawing D ({ w, h, draw(g) }) as a flat card `high` steps high, its foot in the middle at 0; cut once per `key` */
// `stands`: it stands on the ground with its lowest paper (footOf in cut.js); else the bottom of its drawing is at 0
export function picture(key, D, high0, border = 4, res = 1, stands = false) {
  const { low, pad } = stands ? footOf(D, 0, border) : { low: 0, pad: 0 },
    unit = high0 / D.h,
    high = high0 + pad * unit;
  if (stands) key += '|stands';
  let m = pics.get(key);
  if (!m) {
    const map = lazyTex(() => cutout(D.w, D.h + pad, D.draw, PAPER, res, border));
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
  const g = new THREE.PlaneGeometry(D.w * unit, high);
  g.translate(0, high / 2 - (pad + low) * unit, 0);
  const mesh = new THREE.Mesh(g, m);
  if (stands) mesh.userData.stands = true;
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
// the same drawing with `by` more card left and right: whatever reaches past the edge of its card is sliced off there, straight down
export const wider = (D, by) => ({
  ...D,
  w: D.w + 2 * by,
  draw(g, f) {
    g.save();
    g.translate(by, 0);
    D.draw(g, f);
    g.restore();
  }
});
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
      SM([
        [70, 446],
        [34, 330],
        [80, 214],
        [260, 190],
        [440, 214],
        [486, 330],
        [450, 446]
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
// the crown of a high tree: leaves all the way round, so it is whole from below and from the air too
const treetop = (c1, c2, rib) => ({
  w: 420,
  h: 330,
  draw(g) {
    piece(g, c2, E(210, 170, 120, 88), 0);
    for (let i = 0; i < 13; i++) {
      const a = (i / 13) * Math.PI * 2 + 0.2;
      bitten(g, 210 + Math.sin(a) * 74, 170 - Math.cos(a) * 44, a, 1 + 0.08 * (i % 2), i % 3 ? c2 : c1, rib);
    }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 - 0.25;
      bitten(g, 210 + Math.sin(a) * 18, 168 - Math.cos(a) * 10, a, 0.98 + 0.06 * (i % 2), i % 2 ? c1 : c2, rib);
    }
  }
});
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
// one leaf out of the curtain at the end of the path, far higher than she is
const GREENS = [
  ['#5a9764', '#47804f'],
  ['#4b8456', '#3b6e47'],
  ['#3f7049', '#32603c']
];
const bigLeaf = (col, rib) => ({
  w: 150,
  h: 300,
  draw(g) {
    piece(g, col, put(75, 288, 0, 2.62, LEAF), 0.9);
    line(g, rib, 4, [
      [75, 296],
      [75, 34]
    ]);
    for (const s of [-1, 1])
      for (let i = 0; i < 6; i++) {
        const y = 236 - i * 33,
          l = [34, 46, 50, 44, 32, 18][i];
        line(g, rib, 2.2, [
          [75, y],
          [75 + s * l * 0.55, y - 17],
          [75 + s * l, y - 40]
        ]);
      }
  }
});
const glowMap = lazyTex(() => {
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 128;
  const g = c.getContext('2d'),
    q = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  q.addColorStop(0, 'rgba(255,255,255,1)');
  q.addColorStop(1, 'rgba(255,255,255,0)');
  g.scale(1, 4);
  g.fillStyle = q;
  g.fillRect(0, 0, 32, 32);
  return c;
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
/* ---------------- where he sits: [x, z, height], where she comes to for it, and which way his branch grows ---------------- */
const [bx, bz] = SPOTS.bell;
const PERCH = [
    [-13.9, 33.5, 1.62],
    [-10.9, 32.8, 1.35],
    [1.15, 33.0, 1.7],
    [bx, bz + 0.03, 2.5]
  ],
  STAND = [
    [-14.4, 35.5],
    [-9.4, 35.2],
    [-3.0, 33.3]
  ];

export function jungle(S, fair) {
  const { girl, sfx, root } = S,
    PERCHES = [...PERCH];
  // the path, from the landing in slow bends to the leaves, and on under them to the doors
  const WAY = [
    [-24.6, 36.2],
    [-22.6, 37.5],
    [-20.0, 38.4],
    [-16.8, 37.2],
    [-14.2, 35.5],
    [-11.0, 35.0],
    [-7.6, 35.5],
    [-4.6, 35.2],
    [-3.1, 33.7],
    [-3.0, 31.2],
    [-2.8, 28.6]
  ];
  // from the shore up into the glade
  const FROM = [
    [-27.3, 42.6],
    [-26.9, 40.8],
    [-25.9, 39.0],
    [-24.9, 37.3]
  ];
  const lie = (pts, top, col) => root.add(slab(pts, top, 0.02, paper(col), whiteEdge));
  // (the wood's floor goes on to the west shore)
  lie(blob(-20.4, 35.9, 9.8, 6.3, 829, 60, 0.03), 0.014, '#5f8f5a');
  lie(blob(-12.6, 38.0, 8.5, 5.2, 830, 60, 0.03), 0.013, '#5f8f5a');
  lie(blob(SPOTS.landing[0] + 0.1, SPOTS.landing[1] + 0.2, 2.5, 1.5, 823, 40, 0.05), 0.024, '#e6d6a6');
  lie(ribbon(WAY, 1.7, 821), 0.03, '#ecd9ac');
  lie(ribbon(FROM, 1.9, 825), 0.028, '#ecd9ac');
  lie(blob(-3.2, 29.2, 4.3, 1.5, 824, 44, 0.05), 0.027, '#e6d6a6');
  // the snake's stone
  root.add(slab(blob(SPOTS.snake[0], SPOTS.snake[1], 0.66, 0.42, 822, 24), 0.28, 0.28, paper('#a9a49a'), whiteEdge));

  /* the plants: one group, which goes down with the wall when she is behind it (fair-doors.js) */
  const wood = new THREE.Group();
  wood.userData.live = true;
  root.add(wood);
  const KINDS = {
    curtain: [wider(curtain, 48), 1.5],
    trunk: [trunkPic, 3],
    bush: [bush('#5a9764', '#4b8456', '#3f7049'), 4],
    bloom: [bush('#649f69', '#548d5c', '#46774f', '#e8a7b4'), 4],
    fan: [wider(fan('#5f9c68', '#4e8759', '#417350'), 24), 4],
    dark: [wider(fan('#4b8159', '#40714e', '#356143'), 24), 3],
    treetop: [treetop('#5a9764', '#4b8456', '#3f7049'), 4],
    stump: [stumpPic, 4],
    tuft: [tuft('#75ab70', '#639a63', '#528653'), 3],
    canopy: [wider(canopy('#4b8159', '#3d6d4a', '#335c3f'), 46), 3]
  };
  /* `tall`: the trunks and the tree tops, and before the wall and the doors a wood as high as the picture: nothing shows of them from the
     path. While somebody rides over the wall all this is down, or it stands before that camera (fair-doors.js) */
  const tall = new THREE.Group();
  tall.userData.live = true;
  // `hang`: what hangs down out of the tree tops. When the wood sinks this goes up and out of the picture instead, or its cut-off upper end came by
  const hang = new THREE.Group();
  hang.userData.live = true;
  tall.add(hang);
  // `hedge`: what grows against the wall
  const hedge = new THREE.Group();
  hedge.userData.live = true;
  // Two cards at the same depth that overlap in the picture flicker: which of them is in front changes from frame to frame. So whatever is
  // planted over another at (almost) its own depth comes a little forward, until it is clear of all of them
  const GAP = 0.03,
    stood = [],
    clear = (m, x, y, z) => {
      const { width: w, height: h } = m.geometry.parameters,
        over = q => Math.abs(q.x - x) < (q.w + w) / 2 && q.y < y + h && y < q.y + q.h && Math.abs(q.z - z) < GAP - 1e-6;
      while (stood.some(over)) z += GAP;
      stood.push({ x, y, z, w, h });
      return z;
    };
  const plant = ([kind, x, z, h, flip, y = 0], into = { trunk: tall, canopy: hang, curtain: hedge }[kind] || wood) => {
    const [D, border] = KINDS[kind],
      m = picture('fair-' + kind, D, h, border, 1, !y && !['canopy', 'curtain'].includes(kind));
    m.position.set(x, y, clear(m, x, y, z));
    if (flip) m.rotation.y = Math.PI;
    into.add(m);
    // (a trunk ends in a crown of leaves, far above the picture; it is seen from the air, and as the wood sinks)
    if (kind === 'trunk') {
      const [L, edge] = KINDS.treetop,
        c = picture('fair-boomkroon', L, 3.3, edge);
      c.position.set(x, h - 1.5, clear(c, x, h - 1.5, z + 0.05));
      if (flip) c.rotation.y = Math.PI;
      c.castShadow = false;
      c.userData.walkIn = true;
      into.add(c);
    }
  };
  // a thicket's edge, shoulder to shoulder from x0 to x1 (nobody can go in behind it: THICK, below)
  const R = rng(8231),
    edge = (x0, x1, z, kinds, low, high) => {
      let i = Math.floor(R() * 3);
      for (let x = x0; x < x1;) {
        const h = low + R() * (high - low),
          kind = kinds[i++ % kinds.length];
        plant([kind, x, z + (R() - 0.5) * 0.35, h, R() < 0.5]);
        x += h * (kind === 'bush' || kind === 'bloom' ? 1.05 : 0.8);
      }
    };
  // north of the path; behind it darker and higher
  edge(-30.6, -21.2, 34.3, ['fan', 'bush', 'fan', 'bush'], 1.2, 1.9);
  edge(-30.4, -21.0, 32.9, ['dark'], 2.4, 3.2);
  edge(-21.4, -15.6, 35.8, ['bush', 'fan', 'fan'], 1.2, 1.9);
  edge(-21.8, -15.2, 34.3, ['dark'], 2.6, 3.4);
  edge(-15.4, -12.8, 32.7, ['fan', 'bush'], 1.0, 1.4);
  edge(-15.0, -7.4, 31.8, ['dark'], 2.0, 2.6);
  // south of it, before her: a few low bushes out of the high grass, so that she is always seen over them
  for (const p of [['bush', -14.9, 38.2, 0.6]]) plant(p);
  // the wood's south side, along the shore (fair-ashore.js): shut from the rocks to the opening. Low, for it stands between the path's camera and her
  edge(-23.7, 5.4, 42.85, ['bush', 'fan', 'bush', 'fan', 'bloom'], 1.0, 1.35);
  for (const p of [
    ['fan', -24.0, 42.2, 1.3],
    ['bush', -24.3, 41.2, 0.8, 1],
    ['fan', -29.1, 41.2, 1.4, 1],
    ['bush', -28.7, 41.9, 0.85],
    ['bush', -30.2, 41.6, 1.0]
  ])
    plant(p);
  /* `front`: seen from the shore the wood is shut and dark (or the lion and the doors' leaves showed over the low green). From the path it would stand
     before her: so it is there only while she is on the shore, and it begins so far from the opening that nobody sees it come or go */
  const front = new THREE.Group();
  front.userData.live = true;
  wood.add(front);
  for (let x = -16.2, i = 0; x < 6; x += 1.15, i++)
    plant(
      [
        ['dark', 'fan', 'dark', 'dark', 'fan'][i % 5],
        x,
        42.5 - (i % 3) * 0.12,
        2.1 + ((i * 7) % 5) * 0.22 - (i < 2 ? 0.7 : 0),
        i % 2
      ],
      front
    );
  for (const [x, h] of [
    [-14.4, 7.4],
    [-10.9, 7.0],
    [-6.6, 7.6],
    [-2.2, 7.2],
    [1.9, 7.5],
    [5.2, 7.0]
  ])
    plant(['trunk', x, 42.05, h, x > -5], front);
  for (let x = -14.2, i = 0; x < 6; x += 2.4, i++) plant(['curtain', x, 41.8, 4.9 + (i % 3) * 0.3, i % 2], front);
  // (upright the picture is higher: the top of the great doors looked out between the trees)
  for (const [x, h] of [
    [-8.6, 8.6],
    [-4.3, 9.1],
    [-0.2, 8.7]
  ])
    plant(['trunk', x, 41.5, h, x > -5], front);
  // (and past the rocks, along the shore in the east)
  for (const [x, z, h, i] of [
    [7.6, 41.9, 4.6, 0],
    [10.6, 41.8, 4.9, 1],
    [13.4, 41.0, 4.5, 0],
    [15.6, 39.2, 4.8, 1],
    [17.6, 36.6, 4.6, 0],
    [19.8, 33.6, 4.8, 1],
    [21.8, 30.8, 4.6, 0]
  ]) {
    plant(['curtain', x, z, h, i], front);
    plant(['dark', x + 1.2, z + 0.3, h * 0.55, i], front);
    plant(['trunk', x - 0.9, z - 0.1, 7.2, i], front);
  }
  // the west side of the clearing, down to the sea: nothing but wood there either
  for (const p of [
    ['dark', -30.1, 34.4, 3.0],
    ['dark', -29.0, 34.9, 3.2, 1],
    ['dark', -30.2, 36.4, 2.7, 1],
    ['fan', -28.4, 36.3, 1.8],
    ['fan', -29.4, 37.8, 2.0, 1],
    ['bush', -28.2, 38.0, 1.15],
    ['bush', -28.9, 39.3, 1.0, 1],
    ['trunk', -28.9, 35.9, 7.8, 1]
  ])
    plant(p);
  for (const p of [
    // along the wall, on both sides of the doors
    ['curtain', 13.4, 28.5, 4.3],
    ['curtain', 8.9, 28.4, 4.5, 1],
    ['curtain', 6.2, 28.5, 4.2],
    ['curtain', -11.4, 28.4, 4.3, 1],
    // trunks, out of the top of the picture; thickest and closest where she is most alone
    ['trunk', -29.4, 34.0, 7.4],
    ['trunk', -27.9, 32.6, 6.6, 1],
    ['trunk', -24.6, 33.4, 7.6],
    ['trunk', -22.0, 34.9, 8.6, 1],
    ['trunk', -19.7, 33.6, 7.0],
    ['trunk', -18.2, 35.4, 9.2],
    ['trunk', -16.1, 34.4, 7.2, 1],
    ['trunk', -12.3, 31.6, 6.6],
    ['trunk', -8.7, 31.3, 6.8, 1],
    // the ones he sits by
    ['trunk', -14.85, 33.3, 6.4],
    ['trunk', -10.0, 32.6, 6.4, 1],
    // (at the foot of the high wood beside the doors)
    ['fan', 2.7, 31.0, 1.5],
    ['bush', 1.6, 30.3, 0.9, 1],
    // round the last bend: the west side of the leaves, and the east of the path, which is all wood
    ['bush', -11.7, 32.8, 0.95],
    ['tuft', -7.1, 32.6, 0.5],
    ['bloom', 1.6, 35.5, 1.0],
    ['fan', 1.9, 36.9, 1.05],
    ['bush', 3.2, 37.6, 1.1, 1],
    ['bush', 2.2, 39.2, 0.85],
    ['tuft', 1.7, 40.8, 0.6],
    ['tuft', -8.4, 40.6, 0.55],
    // leaves out of the tree tops
    ['canopy', -29.2, 35.0, 1.6, 0, 2.7],
    // (behind the three round leaves: she bounces up before it)
    ['canopy', -25.2, 34.5, 1.5, 1, 2.85],
    ['canopy', -20.3, 36.4, 1.7, 0, 2.6],
    ['canopy', -17.2, 36.4, 1.6, 1, 2.6],
    ['canopy', -13.0, 34.4, 1.5, 0, 2.85],
    ['canopy', -9.2, 34.0, 1.4, 1, 3.0]
  ])
    plant(p);
  for (const p of [
    // (as wide as it is high and more: none of it past the west shore, x -31.5)
    ['curtain', -29.1, 33.1, 4.0, 1],
    ['curtain', -31.7, 32.2, 6.6],
    ['curtain', -26.4, 30.9, 8.4],
    ['curtain', -23.4, 30.5, 8.8, 1],
    ['curtain', -17.8, 30.9, 8.4],
    ['curtain', -12.1, 30.6, 8.8, 1],
    ['curtain', 8.6, 30.7, 8.6],
    ['curtain', 12.0, 30.9, 8.6, 1]
  ])
    plant(p, tall);
  /* the east of it stands two ways: until the surprise it is all wood; after it a path goes through it from the doors to the theatre
     (fair-theatre.js), and the wood stands round that */
  const stage = () => fair.past('ribbon') && !fair.white(),
    ways = [false, true].map(is => {
      const [t, w] = [tall, wood].map(parent => {
        const g = new THREE.Group();
        g.userData.live = true;
        parent.add(g);
        return g;
      });
      const h = new THREE.Group();
      h.userData.live = true;
      hang.add(h);
      return { is, t, w, h };
    });
  const EAST = [
    [
      ['trunk', 2.1, 32.8, 6.6],
      ['trunk', 6.4, 33.0, 6.8, 1],
      ['trunk', 10.4, 34.6, 6.6],
      ['canopy', 4.4, 34.6, 1.5, 0, 2.9],
      ['fan', 2.4, 34.2, 1.5, 1],
      ['bush', 3.6, 35.2, 1.25],
      ['dark', 4.4, 33.4, 2.5],
      ['dark', 5.6, 36.0, 2.3, 1],
      ['dark', 8.2, 34.4, 2.8],
      ['fan', 6.6, 38.0, 1.5]
    ],
    [
      // north of the path, up to the stage
      ['dark', 4.3, 31.5, 2.5],
      ['dark', 6.2, 31.9, 2.7, 1],
      ['fan', 3.2, 32.0, 1.1],
      ['bush', 6.0, 32.9, 0.95],
      ['fan', 6.9, 33.0, 1.35, 1],
      // south of it, low
      ['bush', 2.9, 35.6, 0.75, 1],
      ['bloom', 4.0, 36.4, 0.8],
      ['tuft', 4.3, 38.0, 0.6],
      ['bush', 3.6, 39.0, 0.7],
      ['bush', 2.1, 42.2, 0.8, 1],
      // the clearing's rim towards the sea, low, or it would stand before her
      ['bush', 4.9, 40.3, 0.7],
      ['tuft', 5.9, 40.6, 0.55],
      ['bush', 6.8, 40.7, 0.75, 1],
      ['bloom', 7.9, 40.6, 0.7],
      ['bush', 9.0, 40.8, 0.8],
      ['tuft', 10.0, 40.7, 0.6, 1],
      ['bush', 11.0, 40.7, 0.75],
      ['bush', 12.1, 40.6, 0.7, 1],
      ['bloom', 13.1, 40.5, 0.7, 1],
      ['bush', 14.0, 40.4, 0.65],
      // the wood's edge on the other side of the stage, high behind and low before
      ['curtain', 17.2, 31.0, 7.4],
      ['trunk', 16.6, 32.4, 6.8, 1],
      ['dark', 15.6, 31.8, 2.9],
      ['dark', 17.3, 32.3, 2.6, 1],
      ['dark', 19.0, 31.9, 2.3],
      ['fan', 15.3, 33.2, 1.5],
      ['bush', 16.4, 33.6, 1.0, 1],
      ['fan', 17.7, 33.4, 1.35, 1],
      ['bloom', 18.9, 33.3, 0.95],
      ['bush', 20.1, 32.6, 1.05]
    ]
  ];
  EAST.forEach((list, i) => {
    for (const p of list)
      plant(p, p[0] === 'canopy' ? ways[i].h : ['trunk', 'curtain'].includes(p[0]) ? ways[i].t : ways[i].w);
  });
  for (const [i, side] of [
    [0, 1],
    [1, -1],
    [2, -1]
  ]) {
    const [x, z, y] = PERCH[i],
      m = picture('fair-tak', branchPic, 0.44, 3, 2);
    m.position.set(x - side * 0.3, y - 0.27, clear(m, x - side * 0.3, y - 0.27, z - 0.06));
    if (side < 0) m.rotation.y = Math.PI;
    (i === 2 ? ways[0].t : tall).add(m);
  }
  for (const q of ways) {
    S.glue(q.t);
    S.glue(q.w);
    S.glue(q.h);
  }
  S.glue(front);
  S.glue(hang);
  S.glue(tall);
  S.glue(hedge);
  wood.add(tall, hedge);
  S.glue(wood);
  // `stage()`: is the theatre there
  fair.parts.jungle = { wood, tall, hang, hedge, stage };
  // lianas, which sway a little: their foot in the air, nothing to bump into
  const lianas = [
    [-26.9, 34.6, 2.6, 4.6],
    [-23.2, 34.8, 3.0, 4.6],
    [-19.2, 36.0, 2.9, 4.6],
    [-16.9, 35.8, 3.1, 4.6],
    [-8.0, 32.4, 2.4, 4.6],
    [3.2, 34.0, 2.7, 4.6]
  ].map(([x, z, h, y], i) => {
    const g = new THREE.Group(),
      m = picture('fair-liaan', lianaPic, h, 3, 1.4);
    m.position.y = -h;
    g.position.set(x, y, clear(m, x, y - h, z));
    g.userData.live = g.userData.walkIn = m.userData.walkIn = true;
    if (i % 2) m.rotation.y = Math.PI;
    g.add(m);
    (x > 1 ? ways[0].h : hang).add(g);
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
  let beam = null;
  for (const [x, z, w] of [
    [-25.4, 36.0, 1.6],
    [-13.6, 35.4, 1.2],
    [-10.6, 34.2, 0.9],
    [-6.6, 34.2, 1.4]
  ]) {
    const g = new THREE.BufferGeometry(),
      T = 5.4,
      s = 1.9;
    // (bright halfway, gone at the top and at the bottom)
    const rows = [
      [0, 0],
      [0.35, 0.8],
      [0.7, 1],
      [1, 0]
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
    if (x > -7) beam = m;
    lie(blob(x - 0.1, z + 0.1, w * 0.62, w * 0.3, Math.round(x * 7) + 830, 26, 0.06), 0.034, '#cfe0a0');
  }
  // the thickets as [x0, z0, x1, z1]: behind plants as tall as she is nobody could see her, so nobody gets in
  const THICK = [
    // (the sea's side in the west, and north of the path)
    [-32.0, 27.5, -27.7, 39.6],
    [-27.7, 27.5, -21.4, 34.6],
    // (between the round leaves and the first tree)
    [-23.3, 34.6, -21.4, 35.9],
    [-21.4, 27.5, -15.7, 36.1],
    [-15.7, 27.5, -8.4, 32.9],
    [-15.7, 32.9, -14.7, 35.1],
    [-14.7, 32.9, -14.0, 34.0],
    // (behind the leaves that stand aside: who flies comes down there, and nobody sees her)
    [-8.4, 27.5, -7.0, 31.3],
    // (the end of the leaves in the west, and all of the east)
    [-8.4, 31.3, -6.9, 32.6],
    // (its south side, along the shore, and west of the opening)
    [-24.2, 42.0, 5.6, 43.4],
    [-32.0, 39.6, -28.4, 42.1]
  ];
  const stop = ([x0, z0, x1, z1]) => S.wall((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2);
  THICK.forEach(stop);
  // [while the theatre is there?, ...]: all of the east; or what stands round the path and the stage
  const EDGES = [
    [false, 1.1, 27.5, 25.0, 44.0],
    [true, 2.0, 27.5, 7.6, 31.4],
    [true, 2.7, 31.4, 7.6, 32.3],
    [true, 5.5, 32.3, 7.6, 33.2],
    [true, 14.4, 27.5, 25.0, 33.7],
    [true, 1.2, 35.2, 4.6, 44.0],
    [true, 4.6, 40.3, 25.0, 44.0]
  ].map(([is, ...box]) => {
    const w = stop(box);
    return { is, w, hx: w[2], hz: w[3] };
  });

  /* ---------------- high grass under the trees, darker and longer than the garden's (tallgrass.js): on both sides of the path, open where
     something lies or is played with. None in the east, which changes (EDGES), and none between the leaves and the doors ---------------- */
  const OPEN = [
      // [x, z, half its width, half its depth]
      [SPOTS.landing[0] + 0.1, SPOTS.landing[1] + 0.2, 2.5, 1.5],
      [-25.0, 35.0, 2.3, 0.7],
      [SPOTS.snake[0], SPOTS.snake[1] + 0.2, 0.9, 0.7],
      [-10.4, 33.6, 1.7, 0.8]
    ],
    fromWay = (x, z) =>
      Math.min(
        ...[...WAY.map((p, i) => [p, WAY[i + 1]]), ...FROM.map((p, i) => [p, FROM[i + 1]])]
          .filter(q => q[1])
          .map(([[ax, az], [bx, bz]]) => {
            const [dx, dz] = [bx - ax, bz - az],
              u = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
            return Math.hypot(ax + dx * u - x, az + dz * u - z);
          })
      ),
    ramp = (d, w) => Math.max(0, Math.min(1, d / w)),
    high = (x, z) => {
      let h = ramp(fromWay(x, z) - 1.2, 0.7) * ramp(1.0 - x, 0.8) * ramp(x + 29.4, 1) * ramp(42.4 - z, 1.2);
      // (the leaves come down here, and behind them is the way to the bell)
      if (x > -7.4) h *= ramp(z - 33.2, 0.7);
      for (const [a, b, w, d] of OPEN)
        h *= ramp((Math.hypot((x - a) / w, (z - b) / d) - 1) * Math.min(w, d) - 0.3, 0.7);
      return h ? 0.5 + h * 0.8 : 0;
    },
    grass = tallGrass(S, {
      box: [-29.4, 32.6, 1.1, 42.4],
      high,
      hues: ['#3f7550', '#5a9163', '#528a5b', '#79ad74'],
      daisies: false,
      walkers: () => {
        const f = fair.parts.lion?.f,
          [ox, oz] = S.at([0, 0]);
        return f?.g.visible ? [[f.x - ox, f.z - oz, 0.7]] : [];
      }
    });

  /* ---------------- the curtain of leaves over the end of the path: she pushes it apart, and there stand the doors ---------------- */
  const shut = stop([-6.9, 31.4, 1.1, 32.5]),
    [shutX, shutZ] = [shut[2], shut[3]],
    curtainOf = new THREE.Group();
  curtainOf.userData.live = true;
  tall.add(curtainOf);
  // each [x, z, height, which green, how it leans]: from the middle outwards, those in front last
  // (each a little before the one it was listed after: two at one depth would flicker where they overlap)
  const leaves = [
    [-3.9, 31.45, 6.0, 2, 0.05],
    [-2.0, 31.45, 6.0, 2, -0.04],
    [-5.6, 31.5, 5.9, 2, 0.08],
    [-0.3, 31.5, 5.9, 2, -0.07],
    [-3.05, 31.7, 6.4, 1, 0.02],
    [-4.8, 31.75, 5.7, 1, 0.07],
    [-1.3, 31.75, 5.7, 1, -0.06],
    [-6.5, 31.75, 5.6, 1, 0.1],
    [0.5, 31.75, 5.6, 1, -0.1],
    [-3.9, 31.95, 4.9, 0, 0.1],
    [-2.2, 31.95, 5.4, 0, -0.03],
    [-5.9, 32.0, 5.5, 0, 0.16],
    [-0.2, 32.0, 4.7, 0, -0.17]
  ]
    .map(([x, z, h, c, lean], i) => ({
      x,
      z: z + i * 0.012,
      lean,
      m: picture('fair-reuzenblad' + c, bigLeaf(...GREENS[c]), h, 2)
    }))
    .concat(
      [
        [-4.9, 32.2, 1.25],
        [-3.5, 32.3, 0.95],
        [-2.2, 32.25, 1.1],
        [-0.8, 32.2, 1.3],
        [-6.2, 32.25, 1.15],
        [0.4, 32.3, 1.1]
      ].map(([x, z, h], i) => ({
        x,
        z: z + i * 0.012,
        lean: 0,
        m: picture(i % 2 ? 'fair-bush' : 'fair-bloom', KINDS[i % 2 ? 'bush' : 'bloom'][0], h, 4)
      }))
    )
    .map((q, i, all) => {
      const g = new THREE.Group(),
        s = q.x < -2.95 ? -1 : 1;
      g.userData.live = g.userData.walkIn = q.m.userData.walkIn = true;
      g.add(q.m);
      curtainOf.add(g);
      const off = Math.abs(q.x + 2.95);
      return {
        ...q,
        g,
        s,
        wait: off * 0.12 + (i / all.length) * 0.15,
        toX: s < 0 ? -8.3 - off * 0.42 : 2.4 + off * 0.42,
        nudge: i * 1.7
      };
    });
  // the light that falls through between them
  const slit = new THREE.Mesh(
    new THREE.PlaneGeometry(0.34, 3.6),
    new THREE.MeshBasicMaterial({
      map: glowMap,
      color: '#ffe9a6',
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
  slit.position.set(-3.0, 1.75, 32.4);
  slit.userData.live = slit.userData.walkIn = true;
  curtainOf.add(slit);
  let apart = 0,
    shake = 0,
    clock = 0;
  /** `k` 0 to 1: how far they are apart */
  const part = k => {
    for (const q of leaves) {
      const u = Math.max(0, Math.min(1, (k * 1.7 - q.wait) / 0.9)),
        // (first they bend, then they go; a little too far, and back)
        e = u * u * (3 - 2 * u),
        over = Math.sin(u * Math.PI) * 0.16;
      // (and off the path to the theatre, once that is there)
      q.g.position.set(q.x + (q.toX - q.x) * e, 0, q.z - (q.s > 0 && stage() ? 1.35 : 0));
      q.g.rotation.z =
        q.lean * (1 - e) -
        q.s * (0.13 * e + over) +
        Math.sin(clock * 1.1 + q.nudge) * 0.012 +
        Math.sin(clock * 23 + q.nudge) * 0.035 * shake;
    }
  };

  /* ---------------- the parrot ---------------- */
  const parrot = S.figure('kermispapegaai', PARROT);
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
    mood = 0,
    leo = 0,
    step0 = null,
    // (until they meet he is not there; once, or when she does not know where to go, he flies by behind the trunks)
    hid = true,
    by = -1,
    byWay = 1,
    passed = false,
    dim = 0;
  const place = ([x, z, y]) => {
    [parrot.x, parrot.z] = S.at([x, z]);
    parrot.floatY = parrot.y = y;
  };
  let lent = false;
  const look = () => (parrot.face = girl.x < parrot.x ? -1 : 1);
  place(PERCHES[0]);
  const fly = to => {
    if (from || to === on) return;
    const [ax, az, ay] = PERCHES[on],
      [cx, cz, cy] = PERCHES[to];
    from = PERCHES[on];
    on = to;
    t = 0;
    // (up from the middle of a peck too)
    talk = pecks = -1;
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
    // (she has run past, far on already or over the grass: no film, he only comes after her, and from here on he is seen)
    if (Math.hypot(girl.x - parrot.x, girl.z - parrot.z) > 4.5) {
      hid = false;
      by = -1;
      place(PERCHES[on]);
      return;
    }
    meet = 0;
    by = -1;
    S.play(meeting);
  };
  parrot.act = () => {
    if (lent) return;
    const f =
      from || by >= 0
        ? Math.floor(t / 0.14) % 2
          ? 0
          : 1
        : leo
          ? 5 + leo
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
  // (more places to sit: by each thing she can dress up in, fair-disguise.js)
  const EXTRA = {};
  // a tap on him is always the way on: to him, and he flies ahead; at the bell it rings
  parrot.onTap = () => {
    if (S.playing() || from || hid) return;
    call();
    if (fair.at() !== 'jungle') return;
    if (on > 3) return void fair.parts.disguise?.go();
    if (on === 3) return void fair.parts.bell?.ring();
    if (on === 2) return void openUp();
    const [x, z] = S.at(STAND[on]);
    S.walkThen(x, z, () => greet(), 0.6);
  };
  fair.parts.parrot = {
    f: parrot,
    /** he is somewhere else for a while, at the party (fair-keepers.js); false: back where he sat */
    lend: is => {
      lent = is;
      if (!is) place(PERCHES[on]);
    },
    to: fly,
    /** one more place for him, `side` 1: on a branch of the tree to the left of it, -1: to the right, 0: he sits on what is there */
    spot: (name, [x, z, y], side = 0) => {
      EXTRA[name] = PERCHES.push([x, z, y]) - 1;
      if (!side) return;
      const m = picture('fair-tak', branchPic, 0.44, 3, 2);
      m.position.set(x - side * 0.3, y - 0.27, z - 0.06);
      if (side < 0) m.rotation.y = Math.PI;
      tall.add(m);
    },
    index: name => EXTRA[name],
    at: () => (from ? -1 : on),
    call,
    /** he plays the lion: 1 petals round his head, 2 and he roars, 0 himself again */
    lion: k => (leo = k),
    // (he bends down and pecks at the bell he sits on)
    show: is => {
      parrot.g.visible = is && !hid;
      snake.g.visible = is;
    },
    peck: () => {
      if (from || pecks >= 0) return false;
      pecks = 0;
      return true;
    }
  };
  /* all alone, and then a giggle just like her sister's: up she jumps and looks round, hopeful, both ways. There is nobody. Then he comes
     down out of the trees and does it again: it was him */
  const meeting = {
    cinema: true,
    step(dt) {
      const was = meet,
        at = s => was < s && meet >= s,
        way = parrot.x < girl.x ? -1 : 1;
      meet += dt;
      if (at(0.6)) sfx.giggle();
      if (at(1.2)) {
        girl.view = 'side';
        girl.face = -1;
        girl.hopV = 2.6;
      }
      if (at(2.5)) girl.face = 1;
      if (at(3.8)) girl.face = -1;
      // (nobody. Only then he comes)
      if (at(5.0)) {
        hid = false;
        from = [PERCH[0][0] + 4.6, PERCH[0][1] - 0.6, 4.7];
        t = 0;
        long = 1.5;
        sfx.flutter();
      }
      if (at(5.9)) girl.face = way;
      if (at(7.3)) mood = 1;
      if (at(8.3)) {
        mood = 2;
        parrot.hopV = 2.2;
        sfx.giggle();
        // (now she sees whose it is)
        for (const q of notes) q.t = -0.18 * q.i;
      }
      if (at(9.7)) mood = 1;
      if (at(10.2)) girl.hopV = 1.8;
      if (at(11.4)) {
        meet = -1;
        mood = 0;
        still = 0;
        look();
        S.stopPlay();
        fly(1);
      }
    }
  };

  /* the end of the path: both hands into the leaves, they shake, light comes through, and they go apart. There stand the doors, whole, for
     the only time: from far behind her. She takes a few steps towards them and stands still */
  const [wx, wz] = S.at([-3, 29.6]),
    WONDER = {
      ax: wx,
      az: wz,
      fx: 0,
      fz: 0,
      // (the doors whole, up to their point)
      span: 20,
      tall: 10,
      rise: 0.12,
      riseTall: 0.16,
      ly: 3.2,
      fy: 0,
      dof: 0.35,
      range: 5
    },
    leavesOpen = () => fair.past('square') || !!S.gear.fair?.leaves;
  let film = -1;
  const opening = {
    cinema: true,
    shot: undefined,
    rate: 1.5,
    step(dt) {
      const was = film,
        at = s => was < s && film >= s,
        [x, z] = S.at(STAND[2]);
      film += dt;
      girl.view = 'back';
      girl.x += (x - girl.x) * Math.min(1, dt * 6);
      if (film < 1) girl.z += (z - girl.z) * Math.min(1, dt * 6);
      girl.poseName = film > 0.4 && film < 5 ? 'up' : null;
      if (at(0.5)) sfx.rustle();
      if (at(1.1)) sfx.rustle();
      shake = film > 0.5 && film < 2.2 ? 1 : Math.max(0, shake - dt * 2);
      opening.shot = film > 0.9 ? WONDER : undefined;
      if (at(2.2)) {
        S.gear.fair.leaves = true;
        S.save();
        sfx.rustle(1.4);
        sfx.whoosh();
      }
      apart = Math.max(0, Math.min(1, (film - 2.2) / 4.2));
      if (at(4.6)) sfx.tune('C4 G4 C5 E5 G5:3', 'harp', 0.3, 0.8);
      // (they are apart. She only stands there and looks; then slowly nearer; and only then the parrot flies on)
      girl.walking = film > 7.8 && film < 9.6;
      if (girl.walking) girl.z += (S.at([0, 31.0])[1] - z) * (dt / 1.8);
      // (and somebody comes: fair-disguise.js)
      const next = !S.gear.fair.suit?.lion && fair.parts.disguise;
      if (at(10.2) && !next) fly(3);
      if (at(next ? 10.6 : 12.2)) {
        film = -1;
        S.stopPlay();
        if (next) next.watch();
      }
    }
  };
  const openUp = () => {
    if (leavesOpen()) return 'on';
    if (S.playing()) return;
    const [x, z] = S.at(STAND[2]);
    S.walkThen(
      x,
      z,
      () => {
        film = 0;
        S.play(opening);
      },
      0.4
    );
  };
  S.tap(curtainOf, openUp, 'reuzenbladeren');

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

  let flyBy = [0, 0];
  // (on the shore the way on is to the left)
  const passBy = () => {
    if (by >= 0) return;
    const shore = girl.z - oz > 41.4;
    byWay = shore ? -1 : 1;
    if (!shore) passed = true;
    by = 0;
    hid = false;
    flyBy = [girl.x, girl.z];
    sfx.flutter();
  };

  return {
    step({ dt }) {
      clock += dt;
      if (S.where() === 'regenboog') grass.step({ dt });
      if (S.where() === 'regenboog' && snake.g.visible) snakeStep(dt);
      lianas.forEach((g, i) => (g.rotation.z = Math.sin(clock * 0.8 + i * 1.9) * 0.035));
      if (meet >= 0 && S.playing() !== meeting) meet = -1;
      if (film >= 0 && S.playing() !== opening) film = -1;
      // the leaves: apart for good once she has pushed them, and for whoever is behind them already
      const open = leavesOpen(),
        there = stage();
      // (not yet while the sea throws her through the air: the picture comes over these trees, fair-ashore.js)
      front.visible = girl.z - oz > 41.4 && girl.y + (girl.lift || 0) < 4.2;
      for (const q of ways) q.t.visible = q.w.visible = q.h.visible = q.is === there;
      for (const { is, w, hx, hz } of EDGES) {
        w[2] = is === there ? hx : -9;
        w[3] = is === there ? hz : -9;
      }
      shut[2] = open || film >= 0 ? -9 : shutX;
      shut[3] = open || film >= 0 ? -9 : shutZ;
      if (film < 0) {
        apart = open ? 1 : 0;
        shake = Math.max(0, shake - dt * 1.2);
      }
      part(apart);
      {
        const k = where(),
          near = k > DONE[1] && !open;
        slit.material.opacity = film > 0.5 ? 0.75 * (1 - apart) : near ? 0.3 + 0.1 * Math.sin(clock * 2.2) : 0;
        slit.scale.x = 1 + apart * 5 + shake * 0.6;
        slit.visible = slit.material.opacity > 0.02;
      }
      // (no beams before the lens when it goes down low for the doors)
      light.opacity +=
        ((girl.z - oz < 31.4 || film >= 0 || S.flying() ? 0 : 0.2) - light.opacity) * Math.min(1, dt * 3);
      // (the last one falls before the bell and whoever sits on it, once the leaves are apart: gone while there are no beams anyway)
      if (light.opacity < 0.02) beam.visible = !open;
      const now = fair.at(),
        here = S.where() === 'regenboog';
      if (now !== step0) {
        // (a save opened, a jump in the story book, a new round: he is ahead of wherever she is)
        const k = where(),
          next = now === 'jungle' ? DONE.findIndex(d => d > k + 0.15) : 3;
        if (step0 !== 'jungle' || now === null) {
          on = next < 0 || (next === 2 && leavesOpen()) ? 3 : next;
          if (now === 'jungle' && girl.z - oz < 31.2 && girl.z - oz > 27.6 && Math.abs(girl.x - ox + 3) < 5.5)
            S.gear.fair.leaves = true;
          from = null;
          by = film = -1;
          passed = on > 0;
          met = on > 0;
          hid = !met;
          meet = talk = pecks = -1;
          mood = 0;
          place(PERCHES[on]);
        }
        step0 = now;
      }
      // dim under the trees as long as she is alone; lighter once he is there, and full day where the leaves are apart
      dim +=
        ((!here || now !== 'jungle' || leavesOpen() || girl.z - oz > 41.4 ? 0 : met ? 0.14 : 0.33) - dim) *
        Math.min(1, dt * 0.9);
      if (here && dim > 0.01) S.gloom(dim);
      // (something red, behind the trunks, on ahead)
      if (by >= 0) {
        by += dt / 1.7;
        const k = Math.min(1, by);
        parrot.x = flyBy[0] - byWay * (7 - 15 * k);
        parrot.z = byWay < 0 ? oz + 42.6 : flyBy[1] - 3.3;
        parrot.floatY = parrot.y = 1.95 + Math.sin(k * Math.PI) * 0.25;
        parrot.face = byWay;
        t = by * 1.7;
        hid = k >= 1;
        if (k >= 1) {
          by = -1;
          place(PERCHES[on]);
        }
      }
      if (from) {
        t += dt / long;
        const k = Math.min(1, t),
          e = k * k * (3 - 2 * k),
          to = PERCHES[on];
        place([0, 1, 2].map(i => from[i] + (to[i] - from[i]) * e + (i === 2 ? Math.sin(k * Math.PI) * 0.7 : 0)));
        parrot.face = to[0] < from[0] ? -1 : 1;
        if (k >= 1) {
          from = null;
          look();
          // (there he is: he looks back and calls)
          if (here && now === 'jungle' && on !== 3) call();
        }
      }
      if (talk >= 0 && (talk += dt) > 1.3) talk = -1;
      if (mood === 2) parrot.lean = Math.sin(clock * 21) * 0.11;
      else if (pecks < 0) parrot.lean = 0;
      if (pecks >= 0) {
        pecks += dt;
        parrot.lean = Math.max(0, Math.sin(pecks * 14)) * -0.5 * parrot.face;
        if (pecks > 0.9) {
          pecks = -1;
          place(PERCHES[on]);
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
      // up to the leaves, anywhere along them: they open, wherever he is by then
      if (met && !leavesOpen() && girl.z - oz < 33.75 && girl.x - ox > -6.9) return void openUp();
      if (on < 2 && !from && meet < 0) {
        // she comes near: the first time they meet, after that he flies on, one bend ahead
        const [x, z] = S.at(STAND[on]),
          k = where(),
          d = Math.hypot(girl.x - x, girl.z - z);
        if (!met) {
          if (d < 1.2 || k > DONE[0] + 0.1) greet();
          else if (!passed && k > 1.3) passBy();
        } else if (d < 2.3 || k > DONE[on] + 0.1) return fly(on + 1);
      }
      still = girl.walking || meet >= 0 || from ? 0 : still + dt;
      if (still > (girl.z - oz > 41.4 ? 9 : 5)) {
        still = 0;
        // (she went back, or lost him: he comes to the branch nearest before her)
        const k = where();
        if (on > 0 && on < 3 && calls > 1 && k < DONE[on - 1] - 0.4) return fly(on - 1);
        if (!met) {
          // (only a call from far, and there he goes: that way)
          sfx.parrot ? sfx.parrot() : sfx.peep();
          passBy();
        } else if (on !== 3) {
          look();
          call();
          if (on === 2) {
            shake = 1;
            sfx.rustle();
          }
        }
      }
    },
    toys: {
      kermispapegaai: {
        state: () => ({
          perch: on,
          met,
          hid,
          by: +by.toFixed(2),
          meet: +meet.toFixed(1),
          flying: !!from,
          at: [parrot.x, parrot.y + 0.35, parrot.z]
        })
      },
      reuzenbladeren: {
        state: () => ({
          open: leavesOpen(),
          apart: +apart.toFixed(2),
          film: +film.toFixed(1),
          at: [S.at([-3, 0])[0], 1.6, S.at([0, 32])[1]]
        })
      },
      kermisslang: { state: () => ({ tie: +tie.toFixed(1), at: [snake.x, snake.y + 0.15, snake.z] }) }
    },
    // where she comes down she stands left in the picture: the wood goes on to the right, and there is no sea beside her
    shots: [
      {
        name: 'verdwaald',
        zone: [-32, 27, -19, 41.4],
        ax: -20.6,
        az: 34.8,
        fx: 0.45,
        fz: 0.5,
        lag: 0.7,
        span: 11,
        tall: 7.5,
        rise: 0.24,
        riseTall: 0.36,
        ly: 0.55,
        fy: 1,
        near: -0.5,
        side: 3.2,
        dof: 0.5,
        range: 3.4
      }
    ],
    spots: { kermispapegaai: [PERCH[0][0], PERCH[0][2], PERCH[0][1]] }
  };
}
