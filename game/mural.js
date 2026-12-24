// The old drawing on the wall of the egg's cave (set-hol.js; Oscar, 2026-12-24: "mural drawings with like a very rough sketch
// of the forest and starting island and the bridges between them, and also the meadow ... drawn in red, maybe like striped, a
// path to the mountain"; "It really needs to feel like prehistoric, not too much detail"). Of three he chose the charcoal
// lines: no hands, a little unicorn, "the islands need to be a bit more like the actual islands ... the mountain area is
// really only the east side of the meadow", "properly drawn on the wall", the red line "animated subtly". So the shores are
// the real ones (lands.js, from above, north up) drawn roughly, all in one measure: a place (x, z) of the world is at
// ((x + 35) * 8.1 + 20, (z + 57) * 8.1 + 15). The cave, her house, the bridges and the way stand where they really are.
// Only the mountain is seen from the side. Lines are many uneven dabs, then worn away in grains; there is no paper under
// them: they are cut into the cave's own wall (carve). The dashes of the way are pieces of their own, so a glow can run along.
import { THREE } from './kit.js';

// the painting, in its own measure
const W = 1200,
  H = 720;

const dice = seed => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const canvas = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};
/** points every 3 or so along a line: smooth through `p`, or (straight) from corner to corner */
function along(p, closed = false, straight = false) {
  const out = [],
    n = p.length,
    at = i => (closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)],
      m = Math.max(2, Math.floor(Math.hypot(c[0] - b[0], c[1] - b[1]) / 3));
    for (let k = 0; k < m; k++) {
      const t = k / m;
      out.push(
        [0, 1].map(j =>
          straight
            ? b[j] + (c[j] - b[j]) * t
            : 0.5 *
              (2 * b[j] +
                (c[j] - a[j]) * t +
                (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
                (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)
        )
      );
    }
  }
  out.push(closed ? out[0] : p[n - 1]);
  return out;
}

/** one layer of earth paint */
function pigment(seed) {
  const c = canvas(W, H),
    g = c.getContext('2d'),
    r = dice(seed);
  const line = (p, w, col, { closed = false, straight = false } = {}) => {
    const q = along(p, closed, straight),
      ph = r() * 9;
    g.fillStyle = col;
    q.forEach(([x, y], i) => {
      const end = closed ? 1 : Math.min(1, 0.55 + Math.min(i, q.length - 1 - i) * 0.12),
        k = w * end * (0.8 + 0.22 * Math.sin(i * 0.13 + ph) + 0.18 * r());
      g.globalAlpha = 0.75 + 0.25 * r();
      g.beginPath();
      g.ellipse(
        x + (r() - 0.5) * w * 0.22,
        y + (r() - 0.5) * w * 0.22,
        k / 2,
        (k / 2) * (0.8 + 0.3 * r()),
        r() * 3,
        0,
        7
      );
      g.fill();
    });
    g.globalAlpha = 1;
  };
  const fill = (p, col) => {
    g.fillStyle = col;
    g.beginPath();
    along(p, true).forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x + (r() - 0.5) * 5, y + (r() - 0.5) * 5));
    g.fill();
    line(p, 9, col, { closed: true });
  };
  /** the years: grains of it gone, and here and there a patch */
  const wear = (k, patches) => {
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < (W * H * k) / 6; i++) {
      g.globalAlpha = 0.25 + r() * 0.6;
      g.beginPath();
      g.arc(r() * W, r() * H, 0.5 + r() * 1.5, 0, 7);
      g.fill();
    }
    g.globalAlpha = 0.3;
    for (let i = 0; i < patches; i++) {
      const x = r() * W,
        y = r() * H;
      for (let j = 0; j < 50; j++) {
        g.beginPath();
        g.arc(x + (r() - 0.5) * 70, y + (r() - 0.5) * 50, 1 + r() * 4, 0, 7);
        g.fill();
      }
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
  };
  return { c, g, line, fill, wear };
}

const COAL = '#33231d',
  RED = '#e2341c',
  // the shores (the world's own, a little rounder)
  FOREST = [
    [50, 205],
    [36, 145],
    [100, 74],
    [210, 34],
    [330, 30],
    [460, 66],
    [552, 106],
    [582, 165],
    [548, 232],
    [490, 226],
    [466, 284],
    [372, 306],
    [306, 294],
    [266, 244],
    [228, 302],
    [140, 300],
    [78, 248]
  ],
  START = [
    [62, 365],
    [110, 352],
    [160, 336],
    [250, 326],
    [304, 340],
    [332, 382],
    [388, 390],
    [428, 435],
    [437, 492],
    [402, 560],
    [370, 600],
    [352, 662],
    [295, 690],
    [230, 681],
    [188, 630],
    [178, 562],
    [105, 556],
    [84, 500],
    [30, 455],
    [20, 405]
  ],
  // (open where the mountain stands on it)
  MEADOW = [
    [946, 408],
    [916, 325],
    [850, 278],
    [762, 280],
    [708, 325],
    [706, 385],
    [732, 426],
    [700, 436],
    [660, 408],
    [592, 400],
    [542, 452],
    [546, 520],
    [592, 562],
    [660, 558],
    [712, 538],
    [748, 575],
    [830, 584],
    [903, 572],
    [932, 536],
    [1018, 522],
    [1062, 562],
    [1126, 562],
    [1168, 490],
    [1182, 412]
  ],
  // the way: out of the cave, over both bridges, past the farm and through the valley, up to the nest
  WAY = [
    [356, 122],
    [372, 172],
    [392, 230],
    [386, 300],
    [386, 390],
    [398, 458],
    [440, 502],
    [540, 508],
    [640, 496],
    [740, 482],
    [840, 484],
    [940, 474],
    [1030, 468],
    [1092, 440],
    [1136, 396],
    [1076, 348],
    [1140, 296],
    [1092, 248],
    [1122, 196],
    [1112, 150]
  ];

/** the islands and what stands on them, in charcoal */
function paint() {
  const p = pigment(3),
    line = (pts, w, o) => p.line(pts, w, COAL, o),
    sharp = { straight: true };
  line(FOREST, 12, { closed: true });
  line(START, 12, { closed: true });
  line(MEADOW, 12);
  // the two bridges
  const bridge = ([ax, ay], [bx, by], half, n) => {
    const l = Math.hypot(bx - ax, by - ay),
      nx = (-(by - ay) / l) * half,
      ny = ((bx - ax) / l) * half;
    for (const s of [-1, 1])
      line(
        [
          [ax + nx * s, ay + ny * s],
          [bx + nx * s, by + ny * s]
        ],
        9
      );
    for (let i = 0; i <= n; i++) {
      const k = (i + 0.5) / (n + 1),
        x = ax + (bx - ax) * k,
        y = ay + (by - ay) * k;
      line(
        [
          [x - nx * 1.25, y - ny * 1.25],
          [x + nx * 1.25, y + ny * 1.25]
        ],
        6
      );
    }
  };
  bridge([386, 300], [386, 396], 21, 4);
  bridge([432, 506], [546, 508], 21, 4);
  // firs
  for (const [x, y, h] of [
    [92, 200, 78],
    [150, 145, 80],
    [168, 252, 84],
    [232, 118, 72],
    [262, 208, 80],
    [450, 160, 78],
    [518, 200, 84]
  ]) {
    line(
      [
        [x, y],
        [x, y - h]
      ],
      8
    );
    for (const [k, w] of [
      [0.22, 0.3],
      [0.48, 0.23],
      [0.73, 0.15]
    ])
      line(
        [
          [x - h * w, y - h * k + h * 0.08],
          [x, y - h * (k + 0.16)],
          [x + h * w, y - h * k + h * 0.08]
        ],
        6.5,
        sharp
      );
  }
  // this cave
  p.fill(
    [
      [318, 118],
      [324, 86],
      [352, 68],
      [382, 86],
      [390, 118]
    ],
    COAL
  );
  // her house, and the two of them
  line(
    [
      [176, 426],
      [226, 372],
      [276, 426]
    ],
    9,
    sharp
  );
  line(
    [
      [190, 420],
      [190, 462]
    ],
    8
  );
  line(
    [
      [262, 420],
      [262, 462]
    ],
    8
  );
  line(
    [
      [215, 462],
      [216, 440],
      [226, 432],
      [236, 440],
      [237, 462]
    ],
    6
  );
  for (const [x, h] of [
    [268, 72],
    [318, 60]
  ]) {
    const y = 580;
    line(
      [
        [x, y - h * 0.32],
        [x, y - h * 0.72]
      ],
      9
    );
    line(
      [
        [x - h * 0.17, y],
        [x, y - h * 0.34],
        [x + h * 0.17, y]
      ],
      7,
      sharp
    );
    line(
      [
        [x - h * 0.27, y - h * 0.74],
        [x, y - h * 0.6],
        [x + h * 0.27, y - h * 0.76]
      ],
      6,
      sharp
    );
    p.g.fillStyle = COAL;
    p.g.beginPath();
    p.g.arc(x, y - h * 0.88, h * 0.14, 0, 7);
    p.g.fill();
  }
  // the corn, in the meadow's west
  for (const [x, y] of [
    [588, 470],
    [636, 460],
    [610, 546],
    [664, 542]
  ])
    for (const d of [-1, 0, 1])
      line(
        [
          [x + d * 5, y],
          [x + d * 14, y - 30 + 7 * Math.abs(d)]
        ],
        5.5
      );
  // the high mountain on the meadow's east end and a smaller one before it, the nest on its top
  line(
    [
      [1004, 408],
      [1046, 306],
      [1068, 292],
      [1112, 134],
      [1148, 226],
      [1164, 240],
      [1190, 412]
    ],
    13,
    sharp
  );
  line(
    [
      [946, 412],
      [990, 300],
      [1022, 352]
    ],
    11,
    sharp
  );
  line(
    [
      [1084, 106],
      [1096, 124],
      [1128, 124],
      [1140, 106]
    ],
    8
  );
  p.wear(0.14, 26);
  // the baby unicorn, on the bare rock between the islands, looking to the mountain (Oscar, 2026-12-24: "the unicorn should
  // not be on the island... and its a grown unicorn not a baby unicorn"): a big round head, a small body, short legs, a stub of
  // a horn (not worn: it must read at once)
  {
    const X = 775,
      Y = 246,
      k = 1.3,
      at = pts => pts.map(([x, y]) => [X + x * k, Y + y * k]);
    p.fill(
      at([
        [-32, -52],
        [-14, -60],
        [10, -58],
        [24, -50],
        [24, -36],
        [6, -29],
        [-16, -29],
        [-33, -36]
      ]),
      COAL
    );
    line(
      at([
        [16, -52],
        [26, -68],
        [32, -80]
      ]),
      21
    );
    p.fill(
      at([
        [14, -92],
        [22, -112],
        [42, -118],
        [58, -106],
        [74, -93],
        [76, -81],
        [62, -75],
        [42, -74],
        [22, -78]
      ]),
      COAL
    );
    for (const [a, b, c] of [
      [-27, -32, -28],
      [-15, -14, -17],
      [8, 7, 9],
      [19, 23, 21]
    ])
      line(
        at([
          [a, -34],
          [b, -16],
          [c, 0]
        ]),
        9
      );
    // (an ear, a tuft of mane, a short curly tail)
    line(
      at([
        [24, -110],
        [17, -130]
      ]),
      9
    );
    for (const [x, y] of [
      [16, -104],
      [11, -90],
      [13, -76]
    ])
      line(
        at([
          [x, y],
          [x - 9, y - 1],
          [x - 14, y + 7]
        ]),
        6
      );
    line(
      at([
        [-32, -48],
        [-46, -56],
        [-56, -48],
        [-54, -36],
        [-61, -29]
      ]),
      9
    );
    line(
      at([
        [-40, -50],
        [-48, -42],
        [-47, -33]
      ]),
      6
    );
    p.line(
      at([
        [42, -117],
        [47, -131],
        [52, -145]
      ]),
      9,
      RED
    );
    // (its eye: bare rock)
    p.g.globalCompositeOperation = 'destination-out';
    p.g.beginPath();
    p.g.arc(...at([[48, -95]])[0], 7, 0, 7);
    p.g.fill();
    p.g.globalCompositeOperation = 'source-over';
  }
  // the egg in its nest
  p.g.fillStyle = RED;
  p.g.beginPath();
  p.g.ellipse(1112, 100, 13, 18, 0, 0, 7);
  p.g.fill();
  return p.c;
}

/** what is painted, cut into the rock (Oscar, 2026-12-24: "its like a map glued to the wall rather than a carving in the
 *  wall"): a groove under every line, a little wider and rougher than its colour. The light comes from the upper left, so the
 *  groove's upper left side lies in shadow and its lower right lip catches the light; the colour is left deep in it */
function carve(c, seed, deep = 0.8) {
  const r = dice(seed),
    tinted = (src, col) => {
      const t = canvas(W, H),
        h = t.getContext('2d');
      h.drawImage(src, 0, 0);
      h.globalCompositeOperation = 'source-in';
      h.fillStyle = col;
      h.fillRect(0, 0, W, H);
      return t;
    },
    // (the groove: the line thickened, its edge chipped)
    groove = canvas(W, H),
    q = groove.getContext('2d');
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * 6.283,
      d = 1.2 + r() * 1.6;
    q.drawImage(c, Math.cos(a) * d, Math.sin(a) * d);
  }
  q.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 9000; i++) {
    q.globalAlpha = 0.25 + r() * 0.5;
    q.beginPath();
    q.arc(r() * W, r() * H, 0.6 + r() * 1.6, 0, 7);
    q.fill();
  }
  const out = canvas(W, H),
    g = out.getContext('2d'),
    light = tinted(groove, '#fff3d6'),
    dark = tinted(groove, '#5d4029'),
    floor = tinted(groove, '#8a6644');
  g.globalAlpha = 0.85;
  g.drawImage(light, 2.6, 3.4);
  g.globalAlpha = 1;
  g.drawImage(dark, 0, 0);
  // (the bottom of the groove, away from its shaded side)
  const f = floor.getContext('2d');
  f.globalCompositeOperation = 'destination-in';
  f.drawImage(groove, 3, 4);
  g.drawImage(floor, 0, 0);
  g.globalAlpha = deep;
  g.drawImage(c, 0.8, 1);
  return out;
}

// the way as dashes: each its middle, its direction, and how far along the way it is (0 to 1)
const way = along(WAY),
  far = [0];
for (let i = 1; i < way.length; i++)
  far.push(far[i - 1] + Math.hypot(way[i][0] - way[i - 1][0], way[i][1] - way[i - 1][1]));
const LONG = far[far.length - 1],
  /** a place on the way, k from 0 (the cave) to 1 (the nest) */
  onWay = k => {
    const d = Math.max(0, Math.min(1, k)) * LONG;
    let i = far.findIndex(f => f >= d);
    if (i < 1) i = 1;
    const t = (d - far[i - 1]) / (far[i] - far[i - 1] || 1);
    return [0, 1].map(j => way[i - 1][j] + (way[i][j] - way[i - 1][j]) * t);
  },
  DASH = 27,
  COUNT = Math.round(LONG / 46),
  dashes = [...Array(COUNT)].map((_, i) => {
    const k = (i + 0.5) / COUNT,
      a = onWay(k - DASH / 2 / LONG),
      b = onWay(k + DASH / 2 / LONG),
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return { k, a, b, m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] };
  });
function paintWay() {
  const p = pigment(5);
  for (const { a, b, m } of dashes) p.line([a, m, b], 15, RED);
  p.wear(0.06, 8);
  return p.c;
}

const soft = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** a wall of real rock (Oscar, 2026-12-24: "the wall feels very bland. not like the wall of a rock cave"), from x0 to x1 and
 *  `high` steps high, in the measure of where it is put: broken faces, each leaning its own way, cracks between them, layers,
 *  damp and moss at its foot; it leans in over the floor and hangs over at its top. Within `calm` (x0, y0, x1, y1) it is
 *  smoother: there the old ones drew. `out(x, y)`: how far it stands out there; draw(): paint a strip of it, to be
 *  called every frame (all at once it would hold the game up for more than half a second) */
export function rockFace(x0, x1, high, calm) {
  const CW = 1.25,
    CH = 0.66,
    hash = (i, j, n) => dice(i * 7919 + j * 104729 + n * 1301)(),
    warp = (x, y) => [
      x + 0.09 * Math.sin(y * 5.1 + x * 1.3) + 0.03 * Math.sin(y * 17 + x * 6),
      y + 0.22 * Math.sin(x * 0.8) + 0.05 * Math.sin(x * 4.3 + 1) + 0.02 * Math.sin(x * 15)
    ],
    cells = new Map(),
    cell = (i, j) => {
      const key = i * 1000 + j;
      let c = cells.get(key);
      if (!c)
        cells.set(
          key,
          (c = {
            x: (i + 0.15 + 0.7 * hash(i, j, 1)) * CW,
            y: (j + 0.15 + 0.7 * hash(i, j, 2)) * CH,
            b: hash(i, j, 3),
            gx: hash(i, j, 4) - 0.5,
            gy: hash(i, j, 5) - 0.62,
            tone: hash(i, j, 6)
          })
        );
      return c;
    },
    // the face a place is on, and how far it is from the crack round it
    near = (x, y) => {
      const [u, v] = warp(x, y),
        i = Math.floor(u / CW),
        j = Math.floor(v / CH);
      let d1 = 9,
        d2 = 9,
        c = null,
        n = null;
      for (let a = -1; a <= 1; a++)
        for (let b = -1; b <= 1; b++) {
          const q = cell(i + a, j + b),
            d = Math.hypot(u - q.x, (v - q.y) * 1.35);
          if (d < d1) {
            d2 = d1;
            n = c;
            d1 = d;
            c = q;
          } else if (d < d2) {
            d2 = d;
            n = q;
          }
        }
      return { c, n: n || c, gap: d2 - d1, u, v };
    },
    // 0 where they drew, 1 well outside it
    wild = (x, y) =>
      soft(0, 0.55, Math.hypot(Math.max(calm[0] - x, 0, x - calm[2]), Math.max(calm[1] - y, 0, y - calm[3]))),
    out = (x, y) => {
      const { c, n, gap, u, v } = near(x, y),
        lean = q => 0.26 * q.b + 0.36 * q.gx * (u - q.x) + 0.5 * q.gy * (v - q.y),
        // (one face goes over into the next in a short slope)
        own = 0.5 + 0.5 * soft(0, 0.13, gap),
        k = 0.16 + 0.84 * wild(x, y);
      return (
        k * (own * lean(c) + (1 - own) * lean(n)) +
        k * 0.035 * Math.sin(v * 13 + 1.5 * Math.sin(u * 2.3)) * Math.sin(u * 3.7 + v * 2) +
        0.035 * Math.sin(x * 1.9 + y) +
        0.03 * Math.sin(y * 3.1 - x) +
        0.1 +
        0.2 * (1 - soft(0, 0.4, y)) +
        0.3 * soft(calm[3] + 0.05, high, y)
      );
    },
    top = x => high - 0.12 + 0.13 * Math.sin(x * 2.3) + 0.07 * Math.sin(x * 6.1);
  const NX = Math.round((x1 - x0) / 0.045),
    NY = Math.round(high / 0.045),
    geo = new THREE.PlaneGeometry(x1 - x0, high, NX, NY),
    P = geo.attributes.position;
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i) + (x0 + x1) / 2,
      y = ((P.getY(i) + high / 2) / high) * top(x);
    P.setXYZ(i, x, y, out(x, y));
    geo.attributes.uv.setXY(i, (x - x0) / (x1 - x0), y / (high + 0.2));
  }
  geo.computeVertexNormals();
  const tex = new THREE.CanvasTexture(canvas(4, 4));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 }));
  // (it throws no shadow: on its own slopes that came out in steps)
  mesh.receiveShadow = true;
  mesh.userData.live = true;
  // (plain rock until it is painted)
  {
    const g = tex.image.getContext('2d');
    g.fillStyle = '#cfae88';
    g.fillRect(0, 0, 4, 4);
  }
  const K = 200,
    w = Math.round((x1 - x0) * K),
    h = Math.round((high + 0.2) * K),
    r = dice(77);
  let row = 0,
    cv = null,
    im = null;
  return {
    mesh,
    out,
    draw() {
      if (row >= h) return;
      if (!cv) {
        cv = canvas(w, h);
        im = cv.getContext('2d').createImageData(w, h);
      }
      const end = Math.min(h, row + 14);
      for (let py = row; py < end; py++)
        for (let px = 0; px < w; px++) {
          const x = x0 + px / K,
            y = (h - py) / K,
            { c, n, gap, v } = near(x, y),
            far = wild(x, y),
            // (light rock where they drew, more colour in it outside)
            layer = Math.sin(v * 21 + 2 * Math.sin(x * 1.7)) * 0.5 + Math.sin(v * 47 + x * 2) * 0.3,
            blot = Math.sin(x * 2.7 + 1.3 * Math.sin(y * 3)) * Math.sin(y * 3.9 + 1.1 * Math.sin(x * 2.1)),
            // (only here and there a crack between two faces, and it comes and goes)
            some = soft(0.15, 0.75, Math.abs(c.tone - n.tone) * 1.5 + 0.35 * Math.sin(x * 3.1 + y * 4.7)),
            crack = (1 - soft(0.004, 0.02 + 0.035 * some, gap)) * some * (0.22 + 0.7 * far),
            damp = soft(0.35, 0.9, Math.sin(x * 3.3 + 0.4 * Math.sin(y * 2)) * soft(0.6, high, y)) * far,
            moss = soft(0.25, 0.75, 1 - y / 0.55 + 0.45 * Math.sin(x * 5.3) * Math.sin(x * 2.1 + 1)) * far,
            l =
              1 +
              (0.05 + 0.2 * far) * (c.tone - 0.55) +
              (0.02 + 0.045 * far) * layer +
              0.045 * blot +
              (r() - 0.5) * 0.1 -
              0.2 * damp -
              0.62 * crack,
            o = (py * w + px) * 4,
            mix = (a, b) => a + (b - a) * moss * 0.6;
          im.data[o] = mix(214, 136) * l;
          im.data[o + 1] = mix(184 - 8 * far * c.b, 158) * l;
          im.data[o + 2] = mix(150 - 14 * far * (1 - c.b), 104) * l;
          im.data[o + 3] = 255;
        }
      row = end;
      if (row < h) return;
      cv.getContext('2d').putImageData(im, 0, 0);
      im = null;
      tex.image = cv;
      tex.dispose();
      tex.needsUpdate = true;
    }
  };
}

/** the drawing, `wide` steps wide, its bottom left and right at the group's own (-wide/2, 0) and (wide/2, 0); it has
 *  nothing behind it; `out(x, y)`, in the group's measure, is how far the rock it lies on stands out. draw(): paint it (once, when somebody comes into the cave: it is
 *  a lot of dabs). at(u, v): a place in it (0 to 1, from its top left) in the group's measure; onWay(k): the same for a
 *  place on the red way. glow(k, by): the red way lit softly round k, `by` 0 to 1 */
export function mural(wide = 3.1, out = () => 0) {
  const k = wide / W,
    tall = H * k,
    at = (u, v) => [-wide / 2 + u * wide, tall - v * tall],
    g = new THREE.Group(),
    sheet = () => {
      const t = new THREE.CanvasTexture(canvas(4, 4));
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      return t;
    },
    skin = (map, more = {}) =>
      new THREE.MeshStandardMaterial({ map, roughness: 0.95, transparent: true, depthWrite: false, ...more }),
    coal = sheet(),
    red = sheet(),
    lines = new THREE.Mesh(
      new THREE.PlaneGeometry(wide, tall, 110, 66),
      skin(coal, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })
    );
  {
    const P = lines.geometry.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i),
        y = P.getY(i) + tall / 2;
      P.setXYZ(i, x, y, out(x, y) + 0.012);
    }
    lines.geometry.computeVertexNormals();
  }
  lines.renderOrder = 1;
  const pos = [],
    uv = [],
    tint = [],
    index = [];
  dashes.forEach(({ m, d }, i) => {
    for (const [s, t] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1]
    ]) {
      const x = m[0] + d[0] * s * 25 - d[1] * t * 18,
        y = m[1] + d[1] * s * 25 + d[0] * t * 18;
      const q = at(x / W, y / H);
      pos.push(...q, out(...q) + 0.02);
      uv.push(x / W, 1 - y / H);
      tint.push(1, 1, 1);
    }
    const j = i * 4;
    index.push(j, j + 2, j + 1, j, j + 3, j + 2);
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(tint, 3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  const dots = new THREE.Mesh(
    geo,
    skin(red, { vertexColors: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })
  );
  dots.renderOrder = 2;
  for (const m of [lines, dots]) {
    m.receiveShadow = true;
    m.castShadow = false;
    m.userData.live = true;
    g.add(m);
  }
  g.userData.live = true;
  let drawn = false;
  const glow = (head, by = 1) => {
    const c = geo.attributes.color;
    dashes.forEach((q, i) => {
      const w = by * Math.exp(-(((q.k - head) / 0.075) ** 2));
      for (let j = 0; j < 4; j++) c.setXYZ(i * 4 + j, 0.72 + 0.95 * w, 0.72 + 1.5 * w, 0.72 + 1.1 * w);
    });
    c.needsUpdate = true;
  };
  glow(-1, 0);
  return {
    g,
    tall,
    at,
    onWay: q => {
      const [x, y] = onWay(q);
      return at(x / W, y / H);
    },
    glow,
    draw() {
      if (drawn) return;
      drawn = true;
      coal.image = carve(paint(), 41, 0.9);
      red.image = carve(paintWay(), 42, 0.95);
      for (const t of [coal, red]) {
        t.dispose();
        t.needsUpdate = true;
      }
    }
  };
}
