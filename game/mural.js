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
const W = 1500,
  H = 720;

const FIT = 0.96,
  FIT0 = [48, 26],
  /** a place of the drawing on the painting */
  fit = ([x, y]) => [x * FIT + FIT0[0], y * FIT + FIT0[1]];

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
  // (a little smaller than it was laid out, for the forest's west and north to fit on the wall)
  g.setTransform(FIT, 0, 0, FIT, ...FIT0);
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

// how clearly the drawing is seen: while nobody looks at it, while they look, and the red then
const FAINT = 0.3,
  CLEAR = 0.62,
  REDDEST = 0.78;
const COAL = '#664a30',
  RED = '#e2341c',
  // the shores (the world's own, a little rounder)
  FOREST = [
    [13, 205],
    [-4, 145],
    [60, 48],
    [210, 8],
    [330, 25],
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
    [75, 248]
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

/** the baby unicorn, right of the mountains (Oscar, 2026-12-24: "the baby unicorn should be to the right of the mountains"; a
 *  dark one with a pale eye was "creepy"): the girls' own baby as she stands in figures.js (its measure, 220 by 200), in the
 *  same carved line as the islands: only her outline, with a dot for an eye, a smile, and her mane and hooves filled in */
function baby(g, x, y, k, col) {
  const HALF = 4.6,
    dab = build => {
      g.fillStyle = col;
      g.beginPath();
      build();
      g.fill();
    },
    oval = (cx, cy, a, b, turn = 0) => [cx, cy, a, b, turn],
    ovals = (list, grow) => {
      for (const [cx, cy, a, b, turn] of list) {
        g.beginPath();
        g.ellipse(cx, cy, a + grow, b + grow, turn, 0, 7);
        g.fill();
      }
    },
    // (a shape as a line round it: what lies under it goes)
    round = list => {
      g.fillStyle = col;
      ovals(list, HALF);
      g.globalCompositeOperation = 'destination-out';
      ovals(list, -HALF);
      g.globalCompositeOperation = 'source-over';
    };
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  // her curly tail
  round([oval(38, 120, 17, 13, -0.7), oval(29, 138, 16, 12, -0.2), oval(36, 155, 13, 10, 0.5)]);
  // the far legs, the near legs, her body with her head
  const legs = [
    [80, 160, 10, 22],
    [136, 160, 10, 22],
    [64, 164, 12, 24],
    [120, 164, 12, 24]
  ];
  round(legs.map(q => oval(...q)));
  round([
    oval(97, 134, 57, 40),
    oval(134, 114, 22, 26),
    oval(160, 92, 40, 38),
    oval(184, 108, 26, 22),
    ...legs.slice(2).map(q => oval(...q))
  ]);
  g.fillStyle = col;
  ovals([oval(64, 185, 13, 7), oval(120, 185, 13, 7), oval(82, 180, 10, 6), oval(138, 180, 10, 6)], 0);
  // ear, mane, horn
  dab(() => {
    g.moveTo(136, 66);
    g.quadraticCurveTo(138, 40, 145, 30);
    g.quadraticCurveTo(158, 42, 160, 60);
  });
  ovals(
    [oval(126, 82, 16, 12, -1.1), oval(122, 104, 13, 10, -1.4), oval(140, 64, 19, 12, -0.5), oval(166, 57, 13, 8, 0.3)],
    0
  );
  dab(() => {
    g.moveTo(161, 53);
    g.lineTo(180, 14);
    g.lineTo(178, 55);
  });
  // eye and smile
  g.fillStyle = col;
  ovals([oval(173, 90, 6.5, 8)], 0);
  g.strokeStyle = col;
  g.lineWidth = 5;
  g.lineCap = 'round';
  g.beginPath();
  g.arc(187, 106, 11, 0.5, 1.9);
  g.stroke();
  g.restore();
}

/** what turns red under their eyes: the way, and the egg in its nest */
function wayAndEgg(p, col) {
  for (const { a, b, m } of dashes) p.line([a, m, b], 15, col);
  p.g.fillStyle = col;
  p.g.beginPath();
  p.g.ellipse(1112, 100, 13, 18, 0, 0, 7);
  p.g.fill();
}

/** the islands and what stands on them, in earth brown */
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
  // the baby, always brown; the way and the egg too, until somebody looks (paintRed)
  baby(p.g, 1206, 244, 1.27, COAL);
  wayAndEgg(p, COAL);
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
    dark = tinted(groove, '#4f3622'),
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
function paintRed() {
  const p = pigment(5);
  wayAndEgg(p, RED);
  return p.c;
}
// the red pieces: each dash, then the egg, by when they light up; four corners each, in the painting's measure
const PIECES = [
  ...dashes.map(({ k, m, d }) => ({
    k: k * 0.97,
    c: [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1]
    ].map(([s, t]) => [m[0] + d[0] * s * 25 - d[1] * t * 18, m[1] + d[1] * s * 25 + d[0] * t * 18])
  })),
  ...[[1.06, 1088, 72, 1136, 128]].map(([k, x, y, u, v]) => ({
    k,
    c: [
      [x, y],
      [u, y],
      [u, v],
      [x, v]
    ]
  }))
];

/** the drawing, `wide` steps wide, its bottom left and right at the group's own (-wide/2, 0) and (wide/2, 0); it has
 *  nothing behind it, so put it just before a flat wall. draw(): paint it (once, when somebody comes into the cave: it is
 *  a lot of dabs). at(u, v): a place in it (0 to 1, from its top left) in the group's measure; onWay(k): the same for a
 *  place on the way. light(show, k): `show` 0 to 1 how clearly the drawing is seen (FAINT when nobody looks: the egg is what
 *  matters in that room), k how far the red has come along the way (0 none, 1 the nest, 1.06 the egg) */
export function mural(wide = 3.875) {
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
    lines = new THREE.Mesh(new THREE.PlaneGeometry(wide, tall), skin(coal));
  lines.position.y = tall / 2;
  lines.renderOrder = 1;
  const pos = [],
    uv = [],
    tint = [],
    index = [];
  PIECES.forEach(({ c }, i) => {
    for (const [x, y] of c.map(fit)) {
      pos.push(...at(x / W, y / H), 0.004);
      uv.push(x / W, 1 - y / H);
      tint.push(1, 1, 1, 0);
    }
    const j = i * 4;
    index.push(j, j + 2, j + 1, j, j + 3, j + 2);
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(tint, 4));
  geo.setIndex(index);
  geo.computeVertexNormals();
  const dots = new THREE.Mesh(geo, skin(red, { vertexColors: true }));
  dots.renderOrder = 2;
  for (const m of [lines, dots]) {
    m.receiveShadow = true;
    m.castShadow = false;
    m.userData.live = true;
    g.add(m);
  }
  g.userData.live = true;
  let drawn = false;
  const light = (show, head) => {
    lines.material.opacity = FAINT + (CLEAR - FAINT) * show;
    const c = geo.attributes.color;
    PIECES.forEach((q, i) => {
      const on = Math.max(0, Math.min(1, (head - q.k) / 0.035)) * show * REDDEST,
        // (the newest piece shines a moment)
        w = Math.exp(-(((q.k + 0.05 - head) / 0.06) ** 2));
      for (let j = 0; j < 4; j++) c.setXYZW(i * 4 + j, 0.8 + 0.35 * w, 0.8 + 0.5 * w, 0.8 + 0.35 * w, on);
    });
    c.needsUpdate = true;
  };
  light(0, 0);
  return {
    g,
    tall,
    at,
    onWay: q => {
      const [x, y] = fit(onWay(q));
      return at(x / W, y / H);
    },
    light,
    draw() {
      if (drawn) return;
      drawn = true;
      coal.image = carve(paint(), 41, 0.9);
      red.image = carve(paintRed(), 42, 0.95);
      for (const t of [coal, red]) {
        t.dispose();
        t.needsUpdate = true;
      }
    }
  };
}
