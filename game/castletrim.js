// What makes the castle a castle and not a box of cream card (castle.js calls it, all in the castle's own measure). Everything
// is a flat piece of cut paper laid on the wall in two or three tones, and nothing of it moves:
//   stone     a foot of big blocks, cornerstones up every edge, a course along the wall under its battlements, a few loose
//             stones where the plaster has gone, a round of stones over the door and over each window
//   roofs     rows of paper shingles with a scalloped edge, a gold ball on each point
//   cloth     a long pennant down each round tower, in the colour of its roof, with a gold rose
//   roses     one climbing rose up the wall's right end: the garden's own, gone up while everybody slept
// The shutters swing, the squirrel's nut falls past the door to its bell: the wall stays bare there.
import { THREE, rng, paper, card, circlePts } from './kit.js';

const TONES = ['#d9c6ae', '#cbb69d', '#e3d2bd'],
  FOOT = ['#bfab94', '#cebba5', '#b39e87'],
  GOLD = '#f2c65c';

/** a block of stone, its corners cut a little askew */
const block = (w, h, R) => {
  const c = Math.min(w, h) * 0.16,
    j = () => (R() - 0.5) * 0.02;
  return [
    [-w / 2 + c, -h / 2 + j()],
    [w / 2 - c, -h / 2 + j()],
    [w / 2, -h / 2 + c],
    [w / 2 + j(), h / 2 - c],
    [w / 2 - c, h / 2],
    [-w / 2 + c, h / 2 + j()],
    [-w / 2, h / 2 - c],
    [-w / 2 + j(), -h / 2 + c]
  ];
};
/** one stone of a round: between the angles a0 and a1, from r0 to r1 */
const wedge = (a0, a1, r0, r1) => {
  const p = (r, a) => [Math.cos(a) * r, Math.sin(a) * r],
    m = (a0 + a1) / 2;
  return [p(r0, a0), p(r1, a0), p(r1 * 1.01, m), p(r1, a1), p(r0, a1), p(r0, m)];
};

export function castleTrim(g, { roofs }) {
  const R = rng(4711);
  const put = (pts, col, x, y, z, { t = 0.035, ry = 0, rz = 0, to = g } = {}) => {
    const m = card(pts, t, paper(col));
    m.position.set(x, y, z);
    m.rotation.set(0, ry, rz, 'YXZ');
    to.add(m);
    return m;
  };
  const tone = (list, i) => list[(i * 7 + ((i / 3) | 0)) % list.length];

  /* ---------------- the wall ---------------- */
  const Z = 0.55 + 0.02;
  // the foot: one row of big blocks, open where the door is
  for (const s of [-1, 1])
    for (let i = 0, x = 0.86; x < 3.05; i++) {
      const w = 0.4 + R() * 0.22;
      put(block(w - 0.03, 0.26 + (i % 2) * 0.05, R), tone(FOOT, i + (s > 0 ? 1 : 0)), s * (x + w / 2), 0.15, Z, {
        t: 0.05
      });
      x += w;
    }
  // a course under the battlements
  for (let i = 0; i < 9; i++) put(block(0.71, 0.12, R), tone(TONES, i), -2.9 + i * 0.725, 1.98, Z + 0.004, { t: 0.05 });
  // where the plaster has gone: a handful of stones together, two or three in a row, never one by itself
  for (const [x, y, n] of [
    [-2.86, 0.72, 5],
    [-1.02, 0.86, 4],
    [2.72, 1.42, 3]
  ])
    for (let i = 0; i < n; i++)
      put(
        block(0.26 + R() * 0.08, 0.125, R),
        tone(TONES, i + 1),
        x + ((i % 2) - 0.5) * 0.31 + (((i / 2) | 0) % 2) * 0.13,
        y + ((i / 2) | 0) * 0.145,
        Z - 0.004
      );
  // the round of stones over the door: seven, the middle one the tallest; and a straight pair of posts under it
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (i / 7),
      key = i === 3;
    put(
      wedge(a + 0.02, a + Math.PI / 7 - 0.02, 0.63, key ? 0.93 : 0.83),
      key ? FOOT[2] : tone(TONES, i),
      0,
      0.86,
      Z + 0.012,
      {
        t: 0.06
      }
    );
  }
  for (const s of [-1, 1])
    for (let i = 0; i < 4; i++)
      put(
        block(i % 2 ? 0.17 : 0.23, 0.2, R),
        tone(FOOT, i),
        s * (0.725 + (i % 2 ? 0 : 0.025)),
        0.11 + i * 0.212,
        Z + 0.012,
        {
          t: 0.06
        }
      );
  // round the windows: five short stones over the arch
  for (const [x, y, z] of [
    [-1.95, 1.2, Z],
    [1.95, 1.2, Z],
    [0, 2.5, 0.52]
  ])
    for (let i = 0; i < 5; i++) {
      const a = 0.32 + ((Math.PI - 0.64) * i) / 5;
      put(
        wedge(a + 0.025, a + (Math.PI - 0.64) / 5 - 0.025, 0.42, i === 2 ? 0.58 : 0.52),
        tone(TONES, i + 1),
        x,
        y + 0.3,
        z,
        {
          t: 0.04
        }
      );
    }

  /* ---------------- the keep: cornerstones, long and short by turns ---------------- */
  for (const s of [-1, 1])
    for (let i = 0; i < 6; i++) {
      const w = i % 2 ? 0.2 : 0.32;
      put(block(w, 0.17, R), tone(TONES, i + (s > 0 ? 2 : 0)), s * (1.3 - w / 2 + 0.015), 2.42 + i * 0.185, 0.52);
    }

  /* ---------------- the round towers (six flat sides, the front one 0.9 wide) ---------------- */
  for (const s of [-1, 1]) {
    const x = s * 3.9,
      // (the sides lean in a little on their way up)
      out = y => 0.1 + 0.86 - (0.06 * y) / 3.2 + 0.022,
      cloth = s < 0 ? '#e98f8f' : '#bba6ea',
      dark = s < 0 ? '#cf6f74' : '#9a83cf';
    // the foot goes round the three sides one sees
    for (const [k, n] of [
      [-1, 2],
      [0, 2],
      [1, 2]
    ]) {
      const a = (k * Math.PI) / 3,
        r = 0.86 + 0.025;
      for (let i = 0; i < n; i++) {
        const u = (i - 0.5) * 0.47;
        put(
          block(0.45, 0.27, R),
          tone(FOOT, i + k + 3 + (s > 0 ? 1 : 0)),
          x + Math.sin(a) * r + Math.cos(a) * u,
          0.15,
          0.1 + Math.cos(a) * r - Math.sin(a) * u,
          { ry: a, t: 0.05 }
        );
      }
    }
    // cornerstones up both edges of the front
    for (const q of [-1, 1])
      for (let i = 0; i < 9; i++) {
        const y = 0.46 + i * 0.29,
          w = (i + (q > 0 ? 1 : 0)) % 2 ? 0.13 : 0.21;
        put(block(w, 0.17, R), tone(TONES, i + q + 1), x + q * (0.485 - w / 2 - y * 0.008), y, out(y));
      }
    // the pennant: a rod, the cloth with a darker hem, a gold rose of three rounds
    put(block(0.6, 0.05, R), '#8d6a48', x, 2.84, out(2.84) + 0.05, { t: 0.05 });
    const flag = (w, h, tip) => [
      [-w, 0],
      [w, 0],
      [w, -h],
      [0, -h - tip],
      [-w, -h]
    ];
    put(flag(0.24, 1.3, 0.2), dark, x, 2.83, out(2.1) + 0.03, { t: 0.02 });
    put(flag(0.19, 1.24, 0.16), cloth, x, 2.83, out(2.1) + 0.048, { t: 0.02 });
    for (const [r, c, d] of [
      [0.135, GOLD, 0],
      [0.09, '#fbe3a4', 0.014],
      [0.045, '#d99f3c', 0.028]
    ])
      put(circlePts(r, 90 + r * 99, 9), c, x, 2.2, out(2.1) + 0.066 + d, { t: 0.014 });
  }

  /* ---------------- the tall tower behind the keep (eight flat sides): a course, and cornerstones by turns ---------------- */
  for (let k = -2; k <= 2; k++) {
    const a = (k * Math.PI) / 4,
      side = new THREE.Group();
    side.position.set(1.55, 0, -1.35);
    side.rotation.y = a;
    g.add(side);
    const out = y => 0.88 * (1.08 - (0.08 * y) / 5.3) + 0.02;
    for (const u of [-0.18, 0.18]) put(block(0.34, 0.13, R), tone(TONES, k + 4 + (u > 0 ? 1 : 0)), u, 4.94, out(4.94) + 0.01, { to: side, t: 0.05 });
    for (let i = 0; i < 9; i++) {
      const w = (i + k + 2) % 2 ? 0.12 : 0.2,
        y = 3.0 + i * 0.205;
      put(block(w, 0.15, R), tone(TONES, i + k + 2), 0.35 - w / 2, y, out(y), { to: side });
    }
  }

  /* ---------------- the roofs: rows of shingles, each row hanging over the one below ---------------- */
  for (const { x, y0, h, r, n, z, turn, cols } of roofs) {
    // (the side of a pointed roof: `r` is how far out the middle of a side stands at the foot)
    const slope = Math.atan2(r, h),
      rows = Math.round(Math.hypot(r, h) / 0.235);
    for (let k = 0; k < n; k++) {
      const side = new THREE.Group();
      side.position.set(x, y0, z);
      side.rotation.y = turn + (k / n) * Math.PI * 2;
      // (only the sides that can be seen from the garden)
      if (Math.cos(side.rotation.y) < -0.1) continue;
      g.add(side);
      for (let j = 0; j < rows; j++) {
        const f0 = j / rows,
          f1 = Math.min(1, (j + 1.12) / rows),
          half = f => r * (1 - f) * Math.tan(Math.PI / n),
          L = Math.hypot(r, h),
          w0 = half(f0) + 0.012,
          w1 = half(f1),
          m = Math.max(1, Math.round((w0 * 2) / 0.2)),
          len = (f1 - f0) * L,
          pts = [[w1, len]];
        pts.push([-w1, len]);
        // the scalloped edge, from left to right
        for (let i = 0; i < m; i++)
          for (let q = 0; q <= 4; q++)
            pts.push([-w0 + ((i + q / 4) / m) * 2 * w0, 0.05 - Math.sin((q / 4) * Math.PI) * 0.055]);
        const row = card(pts, 0.022, paper(cols[j % cols.length]));
        row.position.set(0, f0 * h, r * (1 - f0) + 0.022);
        // (laid against the slope, its lower edge lifted a little)
        row.rotation.x = -slope + 0.035;
        side.add(row);
      }
    }
    for (const q of [0, 1])
      put(circlePts(0.085, 7 + q, 8), GOLD, x, y0 + h + 0.03, z, { ry: (q * Math.PI) / 2, t: 0.03 });
  }

  /* ---------------- the climbing rose at the wall's right end ---------------- */
  {
    const stem = [
      [2.98, 0],
      [2.9, 0.34],
      [2.99, 0.66],
      [2.84, 0.98],
      [2.92, 1.3],
[2.8, 1.62],
      [2.88, 1.94],
      [2.72, 2.2],
      [2.5, 2.38]
    ];
    stem.slice(1).forEach(([x, y], i) => {
      const [x0, y0] = stem[i],
        l = Math.hypot(x - x0, y - y0);
      put(block(0.05, l + 0.05, R), '#8d6a48', (x + x0) / 2, (y + y0) / 2, Z + 0.05, {
        rz: Math.atan2(x0 - x, y - y0),
        t: 0.03
      });
    });
    const leaf = (l, w) => [
      [0, 0],
      [w, l * 0.35],
      [w * 0.75, l * 0.7],
      [0, l],
      [-w * 0.75, l * 0.7],
      [-w, l * 0.35]
    ];
    stem.forEach(([x, y], i) => {
      if (!i) return;
      for (let q = 0; q < 5; q++)
        put(
          leaf(0.2, 0.065),
          ['#6f9a5b', '#87b06c', '#5f8a50'][(i + q) % 3],
          x + (R() - 0.5) * 0.12,
          y + (R() - 0.5) * 0.16,
          Z + 0.075 + q * 0.012,
          {
            rz: q * 1.32 + i,
            t: 0.012
          }
        );
      if (i % 2 || i === 6)
        for (const [r, c, d] of [
          [0.1, '#e79a94', 0],
          [0.066, '#f6c9c2', 0.014],
          [0.032, '#cf5f62', 0.028]
        ])
          put(circlePts(r, i * 5 + r * 90, 9), c, x + (i % 4 ? 0.05 : -0.05), y + 0.03, Z + 0.16 + d, { t: 0.014 });
    });
  }
}
