// What makes the farm's big barn more than a red box: upright boards in three reds, dark shakes on the bent roof, a cream
// edge along the gable, hay bulging out of the loft with a bale on the hoist, a patchwork star beside the doors as real
// barns wear one, and on the other side the farmer's hat, fork and rope on their pegs. All flat to the wall: the doors
// swing open over it.
import { THREE, paper, card, slab, edgeMat, rng } from './kit.js';
import { E, C, U, P as CUT, S as SM, piece, ink, line } from './cut.js';
import { partCard } from './cardfield.js';

/** the loft's opening: a cream frame, dark behind, and the hay in three layers, more of it than fits */
const LOFT = {
  w: 300,
  h: 270,
  draw(g) {
    const R = rng(19);
    piece(g, '#FCF3E0', CUT([[24, 14], [276, 14], [276, 232], [24, 232]]));
    ink(g, '#4A2F28', CUT([[44, 34], [256, 34], [256, 220], [44, 220]]));
    [
      ['#B98A3C', [[70, 130, 40, 44], [130, 108, 48, 50], [200, 118, 48, 48], [234, 150, 24, 44], [150, 180, 104, 44]]],
      ['#D9A94E', [[72, 172, 38, 40], [128, 152, 44, 44], [190, 160, 46, 44], [236, 186, 28, 36], [150, 206, 112, 32]]],
      ['#EBC568', [[54, 218, 34, 26], [104, 204, 42, 34], [164, 212, 44, 32], [222, 208, 40, 32], [256, 226, 26, 20]]]
    ].forEach(([col, lumps], k) => {
      piece(g, col, U(...lumps.map(l => E(...l))), 0.7);
      for (let i = 0; i < 16; i++) {
        const l = lumps[i % lumps.length],
          x = l[0] + (R() - 0.5) * l[2] * 1.3,
          y = l[1] - l[3] * 0.4 + R() * l[3] * 0.7,
          a = (R() - 0.5) * 2;
        line(g, ['#D9A94E', '#F0D084', '#FBE7AE'][k], 4, [[x, y], [x + Math.sin(a) * 22, y - Math.cos(a) * 22]]);
      }
    });
  }
};
/** a square bale hanging in a sling from the hoist's rope (a tied bundle on one rope looks like a broom) */
const BALE = {
  w: 260,
  h: 440,
  draw(g) {
    piece(g, '#8A6A48', U(C(130, 24, 130, 206, 5), C(130, 206, 50, 300, 5), C(130, 206, 210, 300, 5)), 0.5);
    piece(g, '#6E5A4A', E(130, 24, 18, 18), 0.5);
    ink(g, '#D8C7A6', E(130, 24, 6, 6));
    piece(g, '#6E5A4A', E(130, 206, 10, 10), 0.4);
    piece(g, '#D3A046', CUT([[20, 294], [240, 290], [244, 424], [16, 428]]), 0.8);
    piece(g, '#EBC568', CUT([[20, 294], [240, 290], [242, 322], [18, 326]]), 0.3);
    const R = rng(23);
    for (let i = 0; i < 22; i++) {
      const x = 30 + R() * 176,
        y = 338 + R() * 76;
      line(g, i % 2 ? '#F0D084' : '#B98A3C', 4, [[x, y], [x + 22, y + (R() - 0.5) * 8]]);
    }
    for (const x of [68, 178]) piece(g, '#C4574F', CUT([[x, 291], [x + 14, 291], [x + 14, 427], [x, 427]]), 0.4);
  }
};
/** a patchwork star painted on a square board */
const QUILT = {
  w: 300,
  h: 300,
  draw(g) {
    piece(g, '#FCF3E0', CUT([[10, 10], [290, 10], [290, 290], [10, 290]]));
    const O = 30,
      Q = 60,
      at = (i, j) => [O + i * Q, O + j * Q],
      tri = (col, ...p) => piece(g, col, CUT(p.map(q => at(...q))), 0.25);
    piece(g, '#5F8F9B', CUT([at(0, 0), at(4, 0), at(4, 4), at(0, 4)]), 0.3);
    // the four corners, the eight points in two colours, the middle in four with a small sun on it
    for (const [i, j] of [[0, 0], [3, 0], [0, 3], [3, 3]]) tri('#F6E3BC', [i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]);
    tri('#E9B64F', [1, 0], [2, 1], [1, 1]);
    tri('#D98A3D', [3, 0], [3, 1], [2, 1]);
    tri('#E9B64F', [4, 1], [3, 2], [3, 1]);
    tri('#D98A3D', [4, 3], [3, 3], [3, 2]);
    tri('#E9B64F', [3, 4], [2, 3], [3, 3]);
    tri('#D98A3D', [1, 4], [1, 3], [2, 3]);
    tri('#E9B64F', [0, 3], [1, 2], [1, 3]);
    tri('#D98A3D', [0, 1], [1, 1], [1, 2]);
    tri('#FCF3E0', [1, 1], [3, 1], [3, 3], [1, 3]);
    tri('#C4574F', [2, 1], [3, 2], [2, 3], [1, 2]);
    piece(g, '#F2C65C', E(150, 150, 20, 20), 0.4);
  }
};
/** the farmer's things on a board with pegs: a straw hat, a hay fork, a coil of rope */
const PEGS = {
  w: 330,
  h: 420,
  draw(g) {
    piece(g, '#A97A4E', CUT([[14, 40], [316, 40], [316, 72], [14, 72]]), 0.7);
    // the fork: its three tines up, the handle down
    piece(g, '#B98A56', C(246, 130, 246, 400, 8), 0.6);
    piece(g, '#6E6A6C', U(C(212, 34, 212, 96, 5), C(246, 24, 246, 130, 5), C(280, 34, 280, 96, 5), C(212, 96, 226, 118, 5), C(226, 118, 266, 118, 5), C(266, 118, 280, 96, 5)), 0.6);
    // the rope
    line(g, '#8A6A48', 5, [[92, 62], [92, 214]]);
    for (const [r, c] of [[52, '#D9BE8C'], [38, '#C9AA74'], [25, '#D9BE8C']]) piece(g, c, E(92, 262, r, r * 1.2), 0.5);
    ink(g, '#A9483A', E(92, 262, 13, 17));
    // the hat hangs over it
    piece(g, '#E9C46A', E(92, 120, 78, 74), 0.8);
    piece(g, '#D9A94E', E(92, 120, 46, 43), 0.5);
    piece(g, '#F2D58A', E(92, 114, 38, 35), 0.4);
    line(g, 'rgba(160,110,40,.4)', 3, [[24, 128], [40, 158], [66, 180]]);
    line(g, 'rgba(160,110,40,.4)', 3, [[160, 128], [146, 158], [118, 180]]);
  }
};

/** three bells on their straps, big, middle and small: cow, sheep and goat */
const BELLS = {
  w: 110,
  h: 420,
  draw(g) {
    piece(g, '#A97A4E', CUT([[8, 22], [102, 22], [102, 48], [8, 48]]), 0.6);
    for (const [x, y, k, strap, c, c2] of [
      [34, 190, 1.25, '#5F8F9B', '#E9B64F', '#C98F35'],
      [78, 128, 0.85, '#C4574F', '#D9A94E', '#B9823A'],
      [76, 292, 0.95, '#7FA676', '#EBC568', '#C98F35']
    ]) {
      piece(g, strap, U(C(x - 7 * k, 36, x - 7 * k, y, 5), C(x + 7 * k, 36, x + 7 * k, y, 5)), 0.5);
      piece(g, '#6E5A4A', E(x, y + 58 * k, 7 * k, 8 * k), 0.4);
      piece(g, c, CUT([[x - 13 * k, y], [x + 13 * k, y], [x + 23 * k, y + 54 * k], [x - 23 * k, y + 54 * k]]), 0.7);
      piece(g, c2, CUT([[x - 21 * k, y + 42 * k], [x + 21 * k, y + 42 * k], [x + 24 * k, y + 55 * k], [x - 24 * k, y + 55 * k]]), 0.3);
    }
  }
};
/** the brush on its peg, and under it a pail with apples and a carrot in it */
const CARE = {
  w: 110,
  h: 420,
  draw(g) {
    piece(g, '#A97A4E', CUT([[8, 22], [102, 22], [102, 48], [8, 48]]), 0.6);
    line(g, '#8A6A48', 5, [[55, 40], [55, 92]]);
    piece(g, '#E9D3A4', CUT([[24, 104], [36, 104], [36, 196], [24, 196]]), 0.4);
    piece(g, '#B98A56', E(60, 150, 27, 60), 0.7);
    piece(g, '#C4574F', E(62, 150, 10, 40), 0.4);
    piece(g, '#7FA676', U(C(76, 286, 90, 262, 5), C(76, 286, 74, 256, 5)), 0.4);
    piece(g, '#E2803E', C(76, 292, 66, 330, 10), 0.5);
    piece(g, '#C9483F', U(E(34, 312, 17, 17), E(56, 304, 16, 16)), 0.6);
    piece(g, '#5F8F9B', CUT([[8, 322], [102, 322], [92, 410], [18, 410]]), 0.8);
    piece(g, '#FCF3E0', CUT([[10, 340], [100, 340], [98, 354], [12, 354]]), 0.3);
  }
};

/** `g` the barn's group; `profile` its gable, `d` how deep it is, the way in `wide` and `high` */
export function dressBarn(g, profile, d, wide, high) {
  const { F, put, box } = cladding(g, profile, d, wide, high, [[2.76, 2.18], [1.86, 3.56], [0, 4.26]], [[0, 3.92], [1.67, 3.3], [2.49, 2.02]]);
  put(LOFT, 1.0, 0, 2.34, F + 0.085);
  // the hoist: a beam out of the gable, the bale in its sling
  box(0.13, 0.13, 0.72, paper('#8a6242'), 0, 3.7, F + 0.3);
  put(BALE, 1.3, 0, 2.34, F + 0.68);
  put(QUILT, 1.02, 1.73, 0.62, F + 0.09);
  put(PEGS, 1.35, -1.73, 0.42, F + 0.09);
}
/** the animals' shed in the pasture (shed.js): the barn's boards and shakes, and beside its doors what the animals need: their
 *  bells on the left, brush and pail on the right */
export function dressShed(g, profile, d, wide, high) {
  const { F, put } = cladding(g, profile, d, wide, high, [[2.12, 2.1], [0, 3.4]], [[0, 3.07], [1.87, 1.93]], true);
  const x = (wide / 2 + 0.12 + profile[profile.length - 1][0] - 0.09) / 2;
  put(BELLS, 1.3, -x, 0.42, F + 0.09);
  put(CARE, 1.3, x, 0.42, F + 0.09);
}
/** what both have: boards, corners, a band, rows of shakes and a cream edge along the gable (`edge` its outside, `under` its
 *  inside, both on the right half). `fit`: boards cut to end where the way in begins */
function cladding(g, profile, d, wide, high, edge, under, fit = false) {
  const F = d / 2,
    HALF = profile[profile.length - 1][0],
    EAVE = profile[1][1],
    R = rng(41),
    REDS = ['#c4634c', '#bb5a44', '#cc6d55'].map(c => paper(c)),
    CREAM = paper('#fcf3e0'),
    add = (m, x, y, z, to = g) => {
      m.position.set(x, y, z);
      m.castShadow = m.receiveShadow = true;
      to.add(m);
      return m;
    },
    box = (w, h, t, mat, ...at) => add(new THREE.Mesh(new THREE.BoxGeometry(w, h, t), mat), ...at),
    // how high the wall is at x
    tall = x => {
      const a = Math.abs(x),
        i = [...profile.keys()].find(k => k >= profile.length >> 1 && profile[k][0] <= a + 1e-6 && profile[k + 1][0] >= a - 1e-6);
      const [x0, y0] = profile[i],
        [x1, y1] = profile[i + 1];
      return x1 === x0 ? y0 : y0 + ((y1 - y0) * (a - x0)) / (x1 - x0);
    };

  // upright boards, every other one a little forward; above the way in they are short
  const W = 0.25,
    cut = (from, to) => {
      const n = Math.round((to - from) / W);
      return Array.from({ length: n }, (_, i) => [from + ((to - from) * i) / n, from + ((to - from) * (i + 1)) / n]);
    },
    boards = fit ? [...cut(-HALF, -wide / 2), ...cut(-wide / 2, wide / 2), ...cut(wide / 2, HALF)] : cut(-HALF, HALF);
  for (const [i, [a, b]] of boards.entries()) {
    const mid = (a + b) / 2,
      foot = (fit ? Math.abs(mid) < wide / 2 : b > -wide / 2 - 0.02 && a < wide / 2 + 0.02) ? high + 0.02 : 0;
    add(card([[a, foot], [b, foot], [b, tall(b) - 0.03], [a, tall(a) - 0.03]], 0.02, REDS[Math.floor(R() * 3)], edgeMat), 0, 0, F + (i % 2 ? 0.045 : 0.06));
  }
  const m = Math.round(d / W);
  for (const s of [-1, 1])
    for (let i = 0; i < m; i++) box(0.02, EAVE - 0.02, d / m - 0.012, REDS[Math.floor(R() * 3)], s * (HALF + (i % 2 ? 0.045 : 0.06)), EAVE / 2, -F + ((i + 0.5) * d) / m);
  // cream: the corners, and a band where the gable begins
  for (const s of [-1, 1]) box(0.13, EAVE, 0.03, CREAM, s * (HALF - 0.03), EAVE / 2, F + 0.085);
  box(HALF * 2, 0.09, 0.03, CREAM, 0, EAVE + 0.02, F + 0.087);

  // the roof: rows of shakes cut uneven, on each of its four slopes, the upper over the lower
  const OUT = F + 0.24,
    BROWN = ['#8d4636', '#9b5242', '#80402f', '#944c3b'].map(c => paper(c)),
    slopes = profile.slice(1, (profile.length >> 1) + 1).map(([x, y]) => [-x, y]), // (from the eave up to the ridge)
    t = slopes[slopes.length - 1],
    falls = slopes.slice(1).map((from, i) => [from, slopes[i], 0.1 + i * 0.045]);
  for (const s of [0, 1])
    for (const [from, to, base] of falls) {
      const slope = Math.atan2(from[1] - to[1], to[0] - from[0]),
        L = Math.hypot(from[1] - to[1], to[0] - from[0]) + 0.1,
        rows = Math.round(L / 0.36),
        side = new THREE.Group(),
        fall = new THREE.Group();
      side.rotation.y = s * Math.PI;
      fall.position.set(from[0], from[1], 0);
      fall.rotation.z = -slope;
      side.add(fall);
      g.add(side);
      for (let i = 0; i < rows; i++) {
        const top = base + 0.022 * (rows - 1 - i),
          up = i ? (i * L) / rows - 0.05 : from === t ? -top * Math.tan(slope) : 0,
          low = ((i + 1) * L) / rows,
          pts = [[up, -OUT]],
          N = 12;
        for (let q = 0; q < N; q++) {
          const cut = low - R() * 0.07;
          pts.push([cut, -OUT + (2 * OUT * q) / N], [cut, -OUT + (2 * OUT * (q + 1)) / N - 0.001]);
        }
        pts.push([up, OUT]);
        add(slab(pts, top, 0.022, BROWN[(i + (from === t ? 0 : 2)) % 4], edgeMat), 0, 0, 0, fall);
      }
      if (from === t) {
        const h = base + 0.022 * rows + 0.02,
          up = -h * Math.tan(slope);
        add(slab([[up, -OUT - 0.03], [up + 0.24, -OUT - 0.03], [up + 0.24, OUT + 0.03], [up, OUT + 0.03]], h, 0.035, CREAM, edgeMat), 0, 0, 0, fall);
      }
    }
  // the cream edge along the bent gable
  const left = p => p.map(([x, y]) => [-x, y]).reverse();
  add(card([...edge, ...left(edge).slice(1), ...left(under), ...under.slice(1)], 0.035, CREAM, edgeMat), 0, 0, F + 0.225);

  const put = (D, height, x, y, z) => {
    const c = partCard(D, height);
    c.position.set(x, y, z);
    g.add(c);
  };
  return { F, put, box };
}
