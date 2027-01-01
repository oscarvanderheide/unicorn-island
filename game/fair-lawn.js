// The garden's ground (docs/islands/regenboog-garden.md): the print on every path, the lawn, the pond's bed and bank, what grows in
// patches, and the small life that belongs to it.
//   the paths    paper with a print of its own on each side way, and it says where that way goes: blossoms to the swing ride, dots to the
//                teacups, waves to the wheel, balls to the ball bath, sleepers to the station
//   the lawn     short round every ride and along the paths; a tapir with a push mower is never done
//   the pond     deeper in the middle, small waves that drift, stones along its bank, koi
//   the grass    to their knees over most of it, and it keeps the footprints of whoever walks through (tallgrass.js); short round every ride and along the paths
//   the edges    flowers, one kind to a stretch; small stones along the paths, three white fences
import { THREE, card, slab, blob, paper, whiteEdge, rng, circlePts, inPoly, edgeDist, grassMap, grassBump } from './kit.js';
import { clipTo } from './polyclip.js';
import { cardField, standCard } from './cardfield.js';
import { E, S as Soft, C, U, P as Poly, piece, ink, line, eye } from './cut.js';
import { tallGrass } from './tallgrass.js';
import { SPOTS } from './fair.js';
import { WAYS } from './fair-ways.js';
import { POND } from './fair-garden.js';
import { pitOutline } from './fair-bath.js';

const TAU = Math.PI * 2,
  FLAT = 0.004;

/** a point every `step` along a bending line: [x, z, the way it runs (a unit)] */
export const steps = (pts, step, from = 0, to = 0) => {
  const c = new THREE.CatmullRomCurve3(
      pts.map(([x, z]) => new THREE.Vector3(x, 0, z)),
      false,
      'centripetal'
    ),
    L = c.getLength(),
    out = [];
  for (let s = from; s <= L - to; s += step) {
    const p = c.getPointAt(s / L),
      t = c.getTangentAt(s / L);
    out.push([p.x, p.z, t.x, t.z]);
  }
  return out;
};

/* ---------------- the prints: flat chips of paper, no edge to be seen; only the border's stones stand up ---------------- */
export function prints(S, fair, { WAYS, ENDS, TOP }) {
  const g = new THREE.Group(),
    chip = (pts, x, z, turn, col, k = 1) => {
      const c = Math.cos(turn),
        s = Math.sin(turn),
        m = slab(
          pts.map(([a, b]) => [x + a * c - b * s, z + a * s + b * c]),
          TOP + FLAT * k,
          FLAT,
          paper(col),
          paper(col)
        );
      m.castShadow = false;
      g.add(m);
    },
    dot = (x, z, r, col, k = 1) => chip(circlePts(r, 5, 14), x, z, 0, col, k),
    flower = (r, n = 5) => Array.from({ length: n * 8 }, (_, i) => {
      const a = (i / (n * 8)) * TAU,
        q = r * (0.55 + 0.45 * Math.abs(Math.sin((a * n) / 2)));
      return [Math.cos(a) * q, Math.sin(a) * q];
    }),
    bloom = (x, z, r, a, col, heart) => {
      chip(flower(r), x, z, a, col, 2);
      dot(x, z, r * 0.24, heart, 3);
    },
    half = r => Array.from({ length: 9 }, (_, i) => [Math.cos((i / 8) * Math.PI) * r, Math.sin((i / 8) * Math.PI) * r]),
    star = (r, n = 5) => Array.from({ length: n * 2 }, (_, i) => {
      const a = (i / (n * 2)) * TAU,
        q = i % 2 ? r * 0.48 : r;
      return [Math.cos(a) * q, Math.sin(a) * q];
    }),
    inside = (x, z, not) =>
      WAYS.some(([l, w], i) => i !== not && steps(l, 0.3).some(([a, b]) => Math.hypot(a - x, b - z) < w / 2 + 0.05)) || ENDS.some(([a, b, r]) => Math.hypot(a - x, b - z) < r + 0.05);
  /** a border stone: a half round of thick card, no two quite as high, and it throws a shadow on the path */
  let nth = 0;
  const stone = (x, z, turn, col) => {
    const c = Math.cos(turn),
      s = Math.sin(turn),
      high = 0.075 + ((nth++ * 7) % 5) * 0.009;
    g.add(slab(half(0.15).map(([a, b]) => [x + a * c - b * s, z + a * s + b * c]), TOP + high, high, paper(col), whiteEdge));
  };
  // A border of stones with gaps, only round the outside of the paths' one shape: none where another way begins, none inside the
  // round before a ride, and none across the side of that round where one steps on to the ride (north of it, at all four)
  const tone = () => (nth % 2 ? '#e9a48f' : '#fff3df'),
    APART = 0.68;
  WAYS.forEach(([l, w], i) => {
    steps(l, APART, 0.2).forEach(([x, z, tx, tz]) => {
      for (const s of [-1, 1]) {
        const a = x - tz * s * (w / 2 - 0.02),
          b = z + tx * s * (w / 2 - 0.02);
        if (inside(a, b, i)) continue;
        stone(a, b, Math.atan2(tz, tx) + (s > 0 ? Math.PI : 0), tone());
      }
    });
  });
  ENDS.forEach(([x, z, r]) => {
    const n = Math.round((TAU * r) / APART);
    for (let j = 0; j < n; j++) {
      const a = (j / n) * TAU,
        p = [x + Math.cos(a) * (r - 0.02), z + Math.sin(a) * (r * 0.94 - 0.02)];
      // (the planks, boards and entrances are as wide as the path, 1.6)
      if (p[1] < z && Math.abs(p[0] - x) < 0.95) continue;
      if (WAYS.some(([l, w]) => steps(l, 0.3).some(([u, v]) => Math.hypot(u - p[0], v - p[1]) < w / 2 + 0.05))) continue;
      stone(...p, a + Math.PI / 2, tone());
    }
  });
  const R = rng(77);
  // the wide way: stars, large and small, all in the paper's own warm colours
  steps(WAYS[0][0], 0.62, 0.4, 0.5).forEach(([x, z, tx, tz], j) => {
    const d = [0.42, -0.5, 0.05, 0.62, -0.2][j % 5] + (R() - 0.5) * 0.12;
    chip(star(j % 3 ? 0.1 : 0.19), x - tz * d, z + tx * d, R() * 6, ['#f2b89c', '#fbe6c4', '#eec07f'][j % 3]);
  });
  const [, wheel, swing, cups, station, bath] = WAYS.map(q => q[0]);
  // waves to the wheel
  steps(wheel, 0.44, 1.15, 1.0).forEach(([x, z, tx, tz], j) => {
    const w = 0.6,
      up = Array.from({ length: 25 }, (_, i) => [-w + (i / 24) * 2 * w, Math.sin((i / 24) * TAU * 2) * 0.075]);
    chip([...up.map(([a, b]) => [a, b - 0.06]), ...up.reverse().map(([a, b]) => [a, b + 0.06])], x, z, Math.atan2(tz, tx) + Math.PI / 2, j % 2 ? '#a9dbe2' : '#7fc3d2');
  });
  for (let r = 0.35, k = 0; r < 1.2; r += 0.3, k++) {
    const [x, z] = ENDS[0];
    for (let i = 0; i < Math.round(r * 9); i++) {
      const a = (i / Math.round(r * 9)) * TAU + k;
      chip([[-0.13, -0.03], [0, 0.03], [0.13, -0.03], [0.13, 0.03], [0, 0.09], [-0.13, 0.03]], x + Math.cos(a) * r, z + Math.sin(a) * r * 0.94, a + Math.PI / 2, k % 2 ? '#7fc3d2' : '#a9dbe2');
    }
  }
  // blossoms to the swing ride, thicker towards it, and one large one before it
  steps(swing, 0.4, 1.1, 0.6).forEach(([x, z, tx, tz], j) => {
    const d = (j % 2 ? 1 : -1) * (0.18 + R() * 0.28);
    bloom(x - tz * d, z + tx * d, 0.13 + R() * 0.09, R() * 6, j % 3 ? '#f4a9bd' : '#fbd3dc', '#fff3df');
  });
  {
    const [x, z] = ENDS[1];
    chip(flower(1.15), x, z, 0.3, '#f8c3d0', 1);
    chip(flower(0.72), x, z, 0.95, '#f4a9bd', 2);
    dot(x, z, 0.24, '#ffe3a1', 3);
  }
  // dots to the teacups, and before them a cup's saucer
  steps(cups, 0.36, 1.1, 0.4).forEach(([x, z, tx, tz], j) => {
    for (const d of j % 2 ? [-0.42, 0.02, 0.44] : [-0.2, 0.24]) dot(x - tz * d, z + tx * d, 0.085, j % 2 ? '#8fd0c4' : '#fff3df');
  });
  {
    const [x, z] = ENDS[2];
    dot(x, z, 1.25, '#8fd0c4', 1);
    dot(x, z, 1.02, '#fff3df', 2);
    dot(x, z, 0.52, '#8fd0c4', 3);
    dot(x, z, 0.42, '#c98a5c', 4);
    for (let i = 0; i < 12; i++) dot(x + Math.cos((i / 12) * TAU) * 0.78, z + Math.sin((i / 12) * TAU) * 0.78, 0.07, '#ee8a9a', 3);
  }
  // sleepers to the station, balls to the bath
  steps(station, 0.26, 0.5).forEach(([x, z, tx, tz]) => chip([[-0.06, -0.55], [0.06, -0.55], [0.06, 0.55], [-0.06, 0.55]], x, z, Math.atan2(tz, tx), '#d9a86c'));
  steps(bath, 0.33, 1.1).forEach(([x, z, tx, tz], j) => {
    const d = (R() - 0.5) * 1;
    dot(x - tz * d, z + tx * d, 0.1 + R() * 0.05, ['#f8dd98', '#f3b1be', '#a8cfe8', '#b4d9ac', '#f8c8a4', '#cbbcec'][j % 6]);
  });
  return g;
}

/* ---------------- the lawns ---------------- */
// Flowers of one kind to a stretch, along the edges: the wall, the canal's bank, before the teacups.
// [from x, z, to x, z, half as deep, kind, how many]
const EDGES = [
    [-39.4, 26.0, -36.8, 26.0, 0.36, 'pompon', 14],
    [-26.2, 26.0, -22.6, 26.0, 0.36, 'klokje', 18],
    [-15.4, 10.8, -15.3, 14.8, 0.32, 'pompon', 15],
    [-39.0, 14.9, -36.2, 14.6, 0.24, 'klokje', 12]
  ];
const FENCES = [
  // the alpaca's little meadow: from the bridge round to the pond
  [[-15.2, 15.6], [-16.5, 15.45], [-17.2, 14.2], [-17.9, 12.4]],
  // beside the path to the swing ride, on the outside of its bend
  [[-31.4, 15.1], [-32.7, 13.4], [-33.2, 11.6], [-32.8, 10.0]],
  // before the bellflowers, beside the way to the teacups
  [[-39.3, 15.7], [-37.6, 15.35], [-35.6, 15.25]]
];
// (one fan of leaves cut from a single sheet, a darker one behind it: thin loose blades came out as brown sticks)
const fan = (g, w, h, k, col, top, n = 7) => {
    const R = rng(k * 31 + 7),
      pts = [[w * 0.12, h - 2]];
    for (let i = 0; i < n; i++) {
      const u = w * (0.1 + (0.8 * (i + 0.5)) / n),
        lean = (i + 0.5) / n - 0.5;
      pts.push([u + lean * w * 0.22, h * (1 - top * (0.72 + R() * 0.4))], [u + (w * 0.4) / n, h * (1 - top * 0.3)]);
    }
    pts.push([w * 0.88, h - 2]);
    piece(g, col, Poly(pts), 0.7);
  },
  KINDS = {
    // a ball of petals on a stalk
    pompon: {
      w: 130, h: 150, size: 0.95, n: 3, res: 1.4,
      draw(g, v) {
        fan(g, 130, 150, v + 1, '#74ad6c', 0.52);
        const c = [['#ef7f9a', '#f9b9c8'], ['#f4a9bd', '#fbd3dc'], ['#e76d8b', '#f4a0b4']][v];
        const at = [[34, 46, 19], [70, 26, 21], [102, 54, 17]];
        for (const [x, y] of at) piece(g, '#6fa56b', C(x, y, 65 + (x - 65) * 0.5, 140, 3.4), 0.4);
        fan(g, 130, 150, v + 5, '#a3d07f', 0.36, 6);
        for (const [x, y, r] of at) {
          piece(g, c[0], U(E(x, y, r * 0.8, r * 0.8), ...Array.from({ length: 9 }, (_, i) => E(x + Math.cos((i / 9) * TAU) * r * 0.68, y + Math.sin((i / 9) * TAU) * r * 0.68, r * 0.42, r * 0.42))), 0.8);
          piece(g, c[1], U(E(x, y, r * 0.4, r * 0.4), ...Array.from({ length: 6 }, (_, i) => E(x + Math.cos((i / 6) * TAU) * r * 0.36, y + Math.sin((i / 6) * TAU) * r * 0.36, r * 0.27, r * 0.27))), 0.5);
        }
      }
    },
    // small bells down a bent stalk
    klokje: {
      w: 130, h: 150, size: 0.95, n: 2, res: 1.4,
      draw(g, v) {
        fan(g, 130, 150, v + 11, '#6fae83', 0.5);
        for (const [x, f, y0] of [[42, -1, 24], [84, 1, 10]]) piece(g, '#5f9e6b', U(C(65 + (x - 65) * 0.6, 140, x, y0 + 26, 3.4), C(x, y0 + 26, x + 20 * f, y0 + 8, 3)), 0.4);
        fan(g, 130, 150, v + 15, '#93cc8f', 0.34, 6);
        for (const [x, f, y0] of [[42, -1, 24], [84, 1, 10]])
          for (const [dx, y] of [[2, 56], [9, 34], [22, 14]]) {
            const X = x + dx * f,
              Y = y0 + y - 4;
            piece(g, v ? '#8f9fe8' : '#a98ae6', Soft([[X - 8, Y], [X + 8, Y], [X + 13, Y + 21], [X + 5, Y + 17], [X, Y + 23], [X - 5, Y + 17], [X - 13, Y + 21]]), 0.7);
          }
      }
    }
  };

/* ---------------- the tapir who mows ---------------- */
export const TAPIR = {
  w: 260, h: 170, size: 1.05,
  draw(g, f = 0) {
    const s = f ? 7 : 0,
      dark = '#4b4658',
      pale = '#efe9e2';
    // the mower: a red box on two wheels, a long handle
    piece(g, '#8b8f9c', C(168, 74, 226, 140, 3.4), 0.4);
    piece(g, '#e2525c', Soft([[196, 124], [244, 120], [250, 146], [196, 150]]), 0.8);
    piece(g, '#f3c65c', E(224, 148, 15, 15), 0.8);
    ink(g, '#b98534', E(224, 148, 5, 5));
    // legs, body, saddle
    for (const [x, d] of [[52, s], [82, -s], [126, -s], [150, s]]) piece(g, dark, C(x, 112, x + d, 152, 11, 9), 0.5);
    piece(g, dark, Soft([[24, 96], [38, 58], [86, 44], [138, 48], [168, 72], [162, 116], [110, 130], [44, 126]]), 1);
    piece(g, pale, Soft([[36, 66], [84, 44], [118, 48], [116, 100], [100, 128], [46, 124], [26, 96]]), 0.5);
    // his arm on the handle, his head with its long nose, the hat
    piece(g, dark, C(146, 84, 174, 78, 9, 8), 0.7);
    piece(g, dark, Soft([[138, 34], [168, 26], [190, 40], [206, 58], [212, 74], [202, 78], [190, 66], [166, 72], [142, 64]]), 1);
    piece(g, dark, E(146, 30, 7, 10, -0.4), 0.6);
    ink(g, pale, E(144, 29, 3.2, 5, -0.4));
    piece(g, '#f0cf8a', E(164, 26, 30, 7, 0.12), 0.8);
    piece(g, '#f0cf8a', Soft([[146, 26], [150, 6], [178, 6], [184, 30]]), 0.6);
    ink(g, '#e2525c', Poly([[147, 20], [182, 24], [183, 29], [146, 25]]));
    eye(g, 180, 48, 5);
    line(g, '#8a8398', 2.4, [[196, 72], [188, 74], [182, 70]]);
  }
};
const WAGTAIL = {
  w: 110, h: 76, size: 0.36,
  draw(g) {
    piece(g, '#4f5a70', C(16, 30, 52, 42, 4, 7), 0.5);
    piece(g, '#f7e27a', Soft([[40, 40], [58, 26], [84, 28], [88, 46], [68, 58], [48, 54]]), 0.8);
    piece(g, '#8d9bb0', Soft([[36, 36], [58, 24], [76, 32], [62, 46], [44, 46]]), 0.6);
    piece(g, '#8d9bb0', E(84, 24, 12, 11), 0.7);
    piece(g, '#4f5a70', Poly([[95, 22], [108, 25], [95, 28]]), 0.4);
    eye(g, 87, 22, 3.2);
    for (const x of [62, 70]) piece(g, '#4f5a70', C(x, 54, x + 2, 72, 1.8), 0.2);
  }
};

export function lawn(S, fair, SAND) {
  const { root, girl } = S,
    still = new THREE.Group(),
    flat = (pts, y, col, o) => {
      const m = slab(pts, y, FLAT, paper(col, o), paper(col, o));
      m.castShadow = false;
      still.add(m);
      return m;
    };
  // the whole garden in one sheet, from the canal to the boardwalk
  {
    const turf = paper('#93c38b', { map: grassMap, bump: grassBump }),
      m = slab(clipTo([[-56, -2], [-14.4, -2], [-14.4, 26.45], [-56, 26.45]], SAND), 0.009, 0.008, turf, turf, [pitOutline(0.05)]);
    m.castShadow = false;
    m.userData.walkIn = true;
    root.add(m);
  }
  // small stones along the paths, in twos and threes, never a row
  {
    const Q = rng(5);
    WAYS.forEach(([line, w], i) =>
      steps(line, 0.42, 0.7, 0.5).forEach(([x, z, tx, tz]) => {
        for (const e of [-1, 1]) {
          if (Q() < 0.72) continue;
          const d = w / 2 + 0.3 + Q() * 0.12,
            a = x - tz * e * d,
            c = z + tx * e * d;
          if (fair.onWay(a, c, 0.16) || inPoly(POND, a, c)) continue;
          const r = 0.07 + Q() * Q() * 0.13;
          still.add(slab(blob(a, c, r * 1.25, r, i * 50 + Math.floor(x * 7), 11, 0.09), 0.03 + r * 0.5, 0.1 + r * 0.5, paper(['#e9e2da', '#cfc8d6', '#d9cbbb', '#b9b0c4'][Math.floor(Q() * 4)]), whiteEdge));
        }
      })
    );
  }
  /* ---- the pond: a shade along its bank, a deeper middle, small waves, lights ---- */
  const cx = -19.4,
    cz = 6.7,
    IN = (k, dz = 0) => POND.map(([x, z]) => [cx + (x - cx) * k, cz + dz + (z - cz) * k]);
  flat(IN(0.965, 0.16), 0.026, '#a6dbe6');
  flat(IN(0.8, 0.1), 0.03, '#7cc4d8');
  flat(IN(0.56), 0.034, '#5fb0ca');
  // (the canal is one water with it: the same shades down its length)
  const long = (k, y, col) => flat([[-14.3, 2.6], [-13.5 + k, -1.5], [-13.5 + k, 26.3], [-13.5 - k, 26.3], [-13.5 - k, 9.2 + k], [-15.2, 8.3], [-15.2, 4.6], [-13.5 - k, 3.4], [-13.5 - k, -1.5]].slice(1), y, col);
  long(0.66, 0.0262, '#a6dbe6');
  long(0.46, 0.0302, '#7cc4d8');
  const R = rng(91),
    waves = new THREE.Group();
  waves.userData.live = waves.userData.walkIn = true;
  for (let i = 0; i < 90; i++) {
    const far = i >= 60,
      x = far ? -13.85 + R() * 0.7 : -23.4 + R() * 9,
      z = far ? -1 + R() * 27 : 3.5 + R() * 6.4;
    if (far ? Math.abs(z - 17) < 1.3 : !inPoly(POND, x, z) || edgeDist(POND, x, z) < 0.55 || (Math.abs(x + 19.4) < 1 && z > 7)) continue;
    const w = 0.2 + R() * 0.26,
      up = Array.from({ length: 9 }, (_, j) => [x - w + (j / 8) * 2 * w, z + Math.sin((j / 8) * Math.PI * 2) * 0.045]),
      m = slab([...up, ...up.map(([a, b]) => [a, b + 0.045]).reverse()], 0.04, FLAT, paper(i % 3 ? '#d5f1f3' : '#ffffff'), paper('#d5f1f3'));
    m.castShadow = false;
    waves.add(m);
  }
  root.add(waves);
  S.glue(waves);
  // stones along the bank, with gaps where one steps to the water
  POND.forEach((p, i) => {
    const q = POND[(i + 1) % POND.length],
      l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    for (let d = 0; d < l; d += 0.3 + R() * 0.16) {
      const x = p[0] + ((q[0] - p[0]) * d) / l,
        z = p[1] + ((q[1] - p[1]) * d) / l,
        o = Math.hypot(x - cx, z - cz) || 1;
      if (x > -14.6 || (Math.abs(x + 19.4) < 1.1 && z > 8) || R() < 0.12) continue;
      const m = slab(blob(x + ((x - cx) / o) * 0.12, z + ((z - cz) / o) * 0.12, 0.13 + R() * 0.09, 0.1 + R() * 0.05, i * 20 + d * 10, 12, 0.08), 0.07 + R() * 0.05, 0.08, paper(['#cfc8d6', '#e6dfd8', '#b9b0c4'][Math.floor(R() * 3)]), whiteEdge);
      still.add(m);
    }
  });
  /* ---- white wooden fences, low, on the far side of a path, each from something to something ---- */
  FENCES.forEach(line => {
    const at = steps(line, 0.25),
      wood = paper('#fffaf0');
    // (rails this thin are not to be left to what is drawn (footing.js): her sister and a walk that goes past drawings went
    //  through them. Posts all along it that nobody passes, whoever walks)
    at.forEach(([x, z]) => S.solid({ x, z, r: 0.08 }));
    at.forEach(([x, z, tx, tz], i) => {
      const post = i % 6 === 0 || i === at.length - 1,
        w = post ? 0.075 : 0.055,
        h = post ? 0.66 : 0.52,
        m = card([[-w, 0], [w, 0], [w, h - 0.09], [0, h], [-w, h - 0.09]], post ? 0.09 : 0.045, wood, whiteEdge);
      m.position.set(x, 0, z);
      m.rotation.y = -Math.atan2(tz, tx);
      still.add(m);
      if (!i) return;
      const [a, b] = at[i - 1],
        l = Math.hypot(x - a, z - b);
      for (const y of [0.17, 0.37]) {
        const r = card([[0, y - 0.035], [l, y - 0.035], [l, y + 0.035], [0, y + 0.035]], 0.03, wood, whiteEdge);
        r.position.set(a, 0, b - 0.03);
        r.rotation.y = -Math.atan2(z - b, x - a);
        still.add(r);
      }
    });
  });
  for (const q of [still, fair.twin(still)]) {
    root.add(q);
    S.glue(q);
  }

  /* ---- koi ---- */
  const koi = Array.from({ length: 5 }, (_, i) => {
    const q = new THREE.Group(),
      put = (pts, col, y) => q.add(slab(pts, y, FLAT, paper(col), paper(col)));
    q.userData.live = q.userData.walkIn = true;
    put([[0.36, 0], [0.26, 0.1], [0, 0.13], [-0.24, 0.05], [-0.46, 0.15], [-0.4, 0], [-0.46, -0.15], [-0.24, -0.05], [0, -0.13], [0.26, -0.1]], i % 2 ? '#fff6ea' : '#f58a4b', 0);
    put(circlePts(0.09, 3, 10).map(([a, b]) => [a + 0.08, b * 0.9]), i % 2 ? '#f0683f' : '#fff6ea', 0.004);
    put(circlePts(0.055, 4, 10).map(([a, b]) => [a - 0.14, b]), i % 2 ? '#f0683f' : '#fff6ea', 0.004);
    q.scale.setScalar(1.15);
    S.glue(q);
    root.add(q);
    return { q, a: i * 1.3, r: [2.9, 2.2, 3.1, 1.6, 2.5][i], v: (i % 2 ? 1 : -1) * (0.16 + i * 0.02) };
  });

  /* ---- high grass and flowers, in patches ---- */
  const field = cardField(S, KINDS, null, { sway: Object.keys(KINDS) });
  EDGES.forEach(([ax, az, bx, bz, half, kind, n], k) => {
    const Q = rng(k * 17 + 5),
      list = [],
      l = Math.hypot(bx - ax, bz - az);
    for (let t = 0; list.length < n && t < 500; t++) {
      const u = Q(),
        v = (Q() * 2 - 1) * half,
        p = [ax + (bx - ax) * u - ((bz - az) / l) * v, az + (bz - az) * u + ((bx - ax) / l) * v];
      if (fair.onWay(...p, 0.3) || list.some(o => Math.hypot(o[0] - p[0], (o[1] - p[1]) * 1.5) < 0.31)) continue;
      list.push(p);
      field.add(kind, p[0], 0, p[1], { scale: 1.05 - Q() * 0.3 });
    }
  });
  const before = new Set(root.children);
  field.build();
  const coloured = root.children.filter(o => !before.has(o));

  /* ---- who is about ---- */
  const stand = (D, x, z, face = 1, h = D.size, f = 0) => {
    const q = new THREE.Group(),
      m = standCard({ w: D.w, h: D.h, draw: g => D.draw(g, f) }, h, 2);
    m.scale.x = face;
    q.add(m);
    q.position.set(x, 0, z);
    q.userData.live = q.userData.walkIn = true;
    root.add(q);
    return { q, m, x, z };
  };
  const tapir = stand(TAPIR, -40, 23),
    birds = [stand(WAGTAIL, -22.4, 10.6), stand(WAGTAIL, -16.9, 10.5, -1)];
  /* ---- high grass over most of the lawn; open round every ride and along the paths ---- */
  const OPEN = [
      // [x, z, how far it stays short]
      [...SPOTS.swings, 4.1],
      [...SPOTS.carousel, 5.6],
      [...SPOTS.maypole, 3.1],
      [...SPOTS.organ, 1.6],
      [SPOTS.organ[0] - 1.7, SPOTS.organ[1] + 0.4, 1.3],
      [-27.1, 23.4, 1.1],
      // (the station, and the rails as far as they run low)
      [-52.6, 5.4, 3.8],
      [-48.6, 2.4, 2]
    ],
    LAND = clipTo([[-55.3, -1.6], [-14.9, -1.6], [-14.9, 26.0], [-55.3, 26.0]], SAND),
    ramp = (d, w) => Math.max(0, Math.min(1, d / w)),
    high = (x, z) => {
      if (!inPoly(LAND, x, z) || fair.onWay(x, z, 0.38) || inPoly(POND, x, z)) return 0;
      let h = ramp(edgeDist(LAND, x, z) - 0.15, 0.6) * ramp(edgeDist(POND, x, z) - 0.55, 0.8);
      for (let i = 0; i < OPEN.length; i++) {
        const q = OPEN[i],
          dx = x - q[0],
          dz = z - q[1];
        h *= ramp(Math.sqrt(dx * dx + dz * dz) - q[2], 1.1);
      }
      // (the ball bath with its hedge)
      h *= ramp((Math.hypot((x - SPOTS.bath[0]) / 4.6, (z - SPOTS.bath[1]) / 3.8) - 1) * 3.6, 1);
      h *= fair.onWay(x, z, 0.95) ? 0.72 : 1;
      return h ? 0.45 + h * 0.55 : 0;
    },
    tall = tallGrass(S, { box: [-55.3, -1.6, -14.9, 26.1], high, walkers: () => [[tapir.q.position.x, tapir.q.position.z, 0.5]] });
  let t = 0;
  // petals on the wind, from the blossom trees over the way
  const petals = Array.from({ length: 16 }, (_, i) => {
    const m = slab(circlePts(0.06, i, 6), 0, 0.008, paper(i % 2 ? '#f4a9bd' : '#fbd3dc'), paper('#fbd3dc'));
    m.userData.live = m.userData.walkIn = true;
    root.add(m);
    return m;
  });
  coloured.push(tapir.q, ...birds.map(b => b.q), ...koi.map(k => k.q), ...petals);
  return {
    step(e) {
      if (S.where() !== 'regenboog') return;
      const { dt } = e;
      // (white, before the surprise: what has a colour of its own is not there yet)
      const white = fair.white();
      for (const o of coloured) o.visible = !white;
      field.step(e);
      tall.step(e);
      t += dt;
      waves.position.x = Math.sin(t * 0.5) * 0.12;
      for (const k of koi) {
        k.a += k.v * dt;
        k.q.position.set(cx + Math.cos(k.a) * k.r, 0.037, 6.5 + Math.sin(k.a) * k.r * 0.72);
        k.q.rotation.y = -(k.a + (Math.PI / 2) * Math.sign(k.v)) + Math.sin(t * 5 + k.r) * 0.1;
      }
      petals.forEach((m, i) => {
        const u = (t * 0.07 + i / 16) % 1,
          from = i % 2 ? -26 : -36;
        m.position.set(from + ((i * 1.7) % 4) - 2 + u * 4, 3.4 * (1 - u) + 0.05, 2 + ((i * 2.3) % 7) + u * 5);
        m.rotation.set(t * 1.3 + i, i, t + i);
      });
      const u = (t * 0.05) % 2,
        go = u < 1 ? u : 2 - u;
      const tx = -46 + go * 8,
        tz = 22 + Math.sin(go * 3) * 0.8;
      tapir.q.position.set(tx, 0, tz);
      tapir.m.scale.x = u < 1 ? 1 : -1;
      for (const b of [tapir, ...birds]) b.m.userData.turn(S, b.q);
    }
  };
}
