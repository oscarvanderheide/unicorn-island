// The old drawing on the wall of the egg's cave (set-hol.js; Oscar, 2026-12-24: "mural drawings with like a very rough sketch
// of the forest and starting island and the bridges between them, and also the meadow ... drawn in red, maybe like striped, a
// path to the mountain"; "It really needs to feel like prehistoric, not too much detail"). The map as the world lies: the
// forest above the starting island, the meadow with its high mountain to the east, a bridge between each, and in red dashes
// the way from this cave to the nest on the mountain's top. Drawn as if dabbed on the rock with earth colours: every line
// and field is made of many uneven dabs, then worn away in grains, so the rock shows through.
import { THREE, card, paper } from './kit.js';

// the painting, in its own measure; the piece of rock it is on is a little bigger all round
const W = 1200,
  H = 640,
  MX = 70,
  MT = 70,
  FW = W + 2 * MX,
  FH = 875;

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
  /** a hand held against the rock, and paint blown round it */
  const hand = (x, y, s, turn, col) => {
    const t = canvas(W, H),
      h = t.getContext('2d');
    h.fillStyle = col;
    for (let i = 0; i < 2600; i++) {
      const a = r() * 6.283,
        d = Math.pow(r(), 0.7) * 78 * s;
      h.globalAlpha = 0.35 * (1 - d / (84 * s)) + 0.12;
      h.beginPath();
      h.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 1 + r() * 3.6 * s, 0, 7);
      h.fill();
    }
    h.globalAlpha = 1;
    h.globalCompositeOperation = 'destination-out';
    h.translate(x, y);
    h.rotate(turn);
    h.scale(s, s);
    h.lineCap = 'round';
    h.lineWidth = 12;
    h.beginPath();
    h.ellipse(0, 12, 20, 23, 0, 0, 7);
    h.fill();
    for (const [x0, y0, x1, y1] of [
      [-14, 0, -23, -34],
      [-5, -4, -8, -47],
      [5, -4, 8, -46],
      [14, 0, 22, -34],
      [16, 18, 38, 2]
    ]) {
      h.beginPath();
      h.moveTo(x0, y0);
      h.lineTo(x1, y1);
      h.stroke();
    }
    g.drawImage(t, 0, 0);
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
  return { c, g, line, fill, hand, wear };
}

function rock(g, base, dark, light) {
  const r = dice(31);
  g.fillStyle = base;
  g.fillRect(0, 0, FW, FH);
  for (let i = 0; i < 110; i++) {
    const x = r() * FW,
      y = r() * FH,
      R = 60 + r() * 190,
      q = g.createRadialGradient(x, y, 0, x, y, R),
      c = r() < 0.5 ? dark : light;
    q.addColorStop(0, c + '2e');
    q.addColorStop(1, c + '00');
    g.fillStyle = q;
    g.fillRect(x - R, y - R, 2 * R, 2 * R);
  }
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = (r() < 0.5 ? dark : light) + (r() < 0.5 ? '30' : '55');
    g.beginPath();
    g.arc(r() * FW, r() * FH, r() * 1.9, 0, 7);
    g.fill();
  }
  // a few old cracks
  g.strokeStyle = dark + '88';
  for (let i = 0; i < 6; i++) {
    let x = r() * FW,
      a = i % 2 ? -1.57 : 1.57,
      y = i % 2 ? FH : 0;
    g.lineWidth = 1 + r() * 2;
    g.beginPath();
    g.moveTo(x, y);
    for (let k = 0; k < 14 + r() * 12; k++) {
      a += (r() - 0.5) * 0.9;
      x += Math.cos(a) * 14;
      y += Math.sin(a) * 14;
      g.lineTo(x, y);
    }
    g.stroke();
  }
}
const pebble = (x, y, a, b, seed) => {
  const r = dice(seed);
  return [...Array(13)].map((_, i) => {
    const t = (i / 13) * 6.283,
      k = 0.9 + r() * 0.2;
    return [x + Math.cos(t) * a * k, y + Math.sin(t) * b * k];
  });
};

/** the islands as fields of earth colour, what stands on them in dark brown, the way in red */
function paint(g) {
  const DARK = '#4a2c20',
    islands = pigment(15),
    things = pigment(13),
    hands = pigment(20),
    way = pigment(18);
  rock(g, '#e6cfb0', '#b38d68', '#f6e8d0');
  // the forest, the starting island, the meadow
  islands.fill(pebble(300, 178, 240, 138, 4), '#8a6a3c');
  islands.fill(pebble(300, 512, 200, 90, 6), '#d08a3a');
  islands.fill(
    [
      [600, 470],
      [582, 525],
      [640, 588],
      [800, 612],
      [980, 606],
      [1130, 562],
      [1172, 480],
      [1130, 430],
      [950, 420],
      [735, 436]
    ],
    '#c9a03c'
  );
  islands.wear(0.22, 40);
  // the two bridges
  const bridge = ([ax, ay], [bx, by], half, n) => {
    const l = Math.hypot(bx - ax, by - ay),
      nx = (-(by - ay) / l) * half,
      ny = ((bx - ax) / l) * half;
    for (const s of [-1, 1])
      things.line(
        [
          [ax + nx * s, ay + ny * s],
          [bx + nx * s, by + ny * s]
        ],
        10,
        DARK
      );
    for (let i = 0; i <= n; i++) {
      const k = (i + 0.5) / (n + 1),
        x = ax + (bx - ax) * k,
        y = ay + (by - ay) * k;
      things.line(
        [
          [x - nx * 1.25, y - ny * 1.25],
          [x + nx * 1.25, y + ny * 1.25]
        ],
        8,
        DARK
      );
    }
  };
  bridge([312, 312], [312, 430], 22, 4);
  bridge([496, 512], [592, 508], 22, 3);
  // firs, and this cave
  for (const [x, y, h] of [
    [110, 225, 105],
    [165, 140, 88],
    [400, 165, 110],
    [465, 220, 92],
    [330, 125, 78],
    [265, 122, 80]
  ])
    things.fill(
      [
        [x - h * 0.32, y - h * 0.12],
        [x - h * 0.1, y - h * 0.6],
        [x, y - h],
        [x + h * 0.1, y - h * 0.6],
        [x + h * 0.32, y - h * 0.12]
      ],
      DARK
    );
  things.fill(
    [
      [187, 215],
      [193, 190],
      [215, 177],
      [237, 190],
      [243, 215]
    ],
    '#1f1512'
  );
  // a hut with its door, and two girls
  {
    const q = things.g;
    q.fillStyle = DARK;
    q.beginPath();
    for (const [x, y] of [
      [169, 552],
      [169, 508],
      [143, 514],
      [215, 448],
      [287, 514],
      [261, 508],
      [261, 552]
    ])
      q.lineTo(x, y);
    q.fill();
    things.line(
      [
        [143, 514],
        [215, 448],
        [287, 514]
      ],
      10,
      DARK,
      { straight: true }
    );
    q.globalCompositeOperation = 'destination-out';
    q.beginPath();
    q.ellipse(215, 538, 13, 27, 0, 0, 7);
    q.fill();
    q.globalCompositeOperation = 'source-over';
  }
  for (const [x, h] of [
    [395, 64],
    [440, 54]
  ]) {
    const y = 575;
    things.line(
      [
        [x, y - h * 0.32],
        [x, y - h * 0.72]
      ],
      12,
      DARK
    );
    things.line(
      [
        [x - h * 0.17, y],
        [x, y - h * 0.34],
        [x + h * 0.17, y]
      ],
      9,
      DARK,
      { straight: true }
    );
    things.line(
      [
        [x - h * 0.26, y - h * 0.72],
        [x, y - h * 0.6],
        [x + h * 0.26, y - h * 0.74]
      ],
      8,
      DARK,
      { straight: true }
    );
    things.g.beginPath();
    things.g.arc(x, y - h * 0.88, h * 0.13, 0, 7);
    things.g.fill();
  }
  // the high mountain and its smaller ones, a deer and grass at its foot, the nest with an egg on its top
  things.fill(
    [
      [735, 440],
      [790, 330],
      [822, 325],
      [880, 215],
      [950, 100],
      [1005, 210],
      [1035, 265],
      [1085, 205],
      [1168, 430],
      [950, 445]
    ],
    '#7a4a34'
  );
  {
    const x = 820,
      y = 592,
      s = 30;
    things.fill(
      [
        [x - s, y - s * 0.95],
        [x - s * 0.3, y - s * 1.12],
        [x + s * 0.6, y - s * 1.05],
        [x + s * 0.75, y - s * 0.7],
        [x, y - s * 0.6],
        [x - s * 0.95, y - s * 0.62]
      ],
      DARK
    );
    for (const d of [-0.85, -0.6, 0.4, 0.64])
      things.line(
        [
          [x + s * d, y - s * 0.7],
          [x + s * (d + 0.05), y]
        ],
        6,
        DARK
      );
    things.line(
      [
        [x + s * 0.62, y - s],
        [x + s * 0.95, y - s * 1.5],
        [x + s * 1.25, y - s * 1.42]
      ],
      12,
      DARK,
      { straight: true }
    );
    for (const p of [
      [
        [0.95, 1.5],
        [0.85, 2.05],
        [1.1, 2.3]
      ],
      [
        [0.98, 1.5],
        [1.25, 1.9],
        [1.5, 2.1]
      ]
    ])
      things.line(
        p.map(([u, v]) => [x + s * u, y - s * v]),
        4.5,
        DARK
      );
  }
  for (const [x, y] of [
    [665, 575],
    [1075, 560]
  ])
    for (const d of [-0.45, 0, 0.45])
      things.line(
        [
          [x + d * 14, y],
          [x + d * 44, y - 34 * (1 - Math.abs(d) * 0.4)]
        ],
        8,
        DARK
      );
  things.g.fillStyle = '#f3e3c4';
  things.g.beginPath();
  things.g.ellipse(950, 80, 12, 17, 0, 0, 7);
  things.g.fill();
  things.line(
    [
      [922, 84],
      [935, 98],
      [965, 98],
      [978, 84]
    ],
    10,
    DARK
  );
  things.wear(0.13, 26);
  hands.hand(600, 130, 1.05, -0.2, '#9a3a22');
  hands.hand(700, 215, 0.8, 0.15, '#9a3a22');
  hands.hand(545, 340, 0.6, 0.3, '#9a3a22');
  hands.wear(0.05, 0);
  // the way: a dash of red, a gap, from the cave over both bridges and up to the nest
  {
    const q = along([
      [215, 205],
      [275, 235],
      [318, 300],
      [312, 400],
      [335, 470],
      [420, 512],
      [500, 512],
      [590, 505],
      [690, 520],
      [800, 500],
      [905, 470],
      [1010, 435],
      [925, 380],
      [985, 325],
      [930, 265],
      [955, 210],
      [950, 160]
    ]);
    let d = 0,
      cur = [];
    const dash = () => {
      if (cur.length > 3) way.line([cur[0], cur[cur.length >> 1], cur[cur.length - 1]], 18, '#c22a17');
      cur = [];
    };
    for (let i = 1; i < q.length; i++) {
      d += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]);
      if (d % 50 < 30) cur.push(q[i]);
      else dash();
    }
    dash();
    way.wear(0.05, 6);
  }
  g.globalCompositeOperation = 'multiply';
  g.drawImage(hands.c, MX, MT);
  g.drawImage(islands.c, MX, MT);
  g.globalCompositeOperation = 'source-over';
  g.drawImage(things.c, MX, MT);
  g.drawImage(way.c, MX, MT);
}

/** the smooth piece of the cave's wall it is on, `wide` steps wide, its foot at its bottom. draw(): paint it (once, when
 *  somebody comes into the cave: it is a lot of dabs). `at(u, v)`: a place in the painting (0 to 1, from its top left) in
 *  the wall's own measure */
export function mural(wide = 3.4) {
  const k = wide / FW,
    tall = FH * k,
    // (its edge uneven, like the rows of rock behind it)
    edge = [[-wide / 2, 0]];
  for (let i = 0; i <= 5; i++) edge.push([-wide / 2 + 0.05 * Math.sin(i * 2.1), (tall - 0.2) * ((i + 0.3) / 5.6)]);
  for (let i = 0; i <= 20; i++)
    edge.push([-wide / 2 + 0.08 + (i / 20) * (wide - 0.16), tall - 0.1 + 0.05 * Math.sin(i * 0.9) + 0.03 * Math.sin(i * 2.3)]);
  for (let i = 5; i >= 0; i--) edge.push([wide / 2 - 0.05 * Math.sin(i * 1.7), (tall - 0.2) * ((i + 0.3) / 5.6)]);
  edge.push([wide / 2, 0]);
  const g = new THREE.Group(),
    back = card(edge.map(p => [...p]).reverse(), 0.08, paper('#e6cfb0'), paper('#c4a27e'));
  g.add(back);
  const cv = canvas(FW, FH),
    tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const geo = new THREE.ShapeGeometry(new THREE.Shape(edge.map(([x, y]) => new THREE.Vector2(x, y)))),
    pos = geo.attributes.position,
    uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / wide + 0.5, pos.getY(i) / tall);
  const face = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, side: THREE.DoubleSide }));
  face.position.z = 0.045;
  face.receiveShadow = true;
  g.add(face);
  let drawn = false;
  return {
    g,
    tall,
    at: (u, v) => [-wide / 2 + (MX + u * W) * k, tall - (MT + v * H) * k],
    draw() {
      if (drawn) return;
      drawn = true;
      paint(cv.getContext('2d'));
      tex.needsUpdate = true;
    }
  };
}
