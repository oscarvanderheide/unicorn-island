// What grows on the meadow's rocks: the gorge's walls and the mountain's ledges (Oscar, 2026-12-22: "the mountains look
// kinda bland. Could have some flowers or grassy things or other decorations"; which plants, and where, is Claude's).
//   turf       the grass on top of a rock hangs over its rim in uneven tongues, so a ledge is green from below too
//   strata     thin layers of other rock running round a face, one sheet of card on another
//   rockGarden what roots in the rock itself: bellflowers hanging down from a rim, cushions of small flowers on a little
//              shelf, ferns at the water. Cut-paper cards that lie against the face, all on one sheet: one draw
//   ALPENROSE, GENTIAN   two flowers of the ledges, for cardfield.js: she can pick them
// All think in the set's measure. `pts` is always a rock's outline, `h` how high its top is.
import { THREE, PAPER, paper, paperBump, lazyTex, inPoly, rng } from './kit.js';
import { E, S as SM, C, piece, ink, cutout } from './cut.js';

/* ---------------- the drawings ---------------- */
const GREENS = ['#7f9d5e', '#8fb06c', '#6f9057'];
const BELLS = [
  ['#a58ed8', '#bba6ea', '#d8ccf4'],
  ['#e08aa4', '#f0a9bb', '#fbd9df'],
  ['#f3ead8', '#fbf6ea', '#f2c65c']
];
/** a plant hanging down: a clump at the rim, strings of leaves of uneven length, and bells on them */
const TRAIL = {
  w: 150,
  h: 230,
  size: 1.25,
  n: 6,
  draw(g, v) {
    const R = rng(811 + v * 31),
      col = BELLS[v % 3],
      lens = v < 3 ? [0.62, 1, 0.45, 0.8] : [0.9, 0.5, 0.75, 0.4];
    for (let i = 0; i < 4; i++) {
      const x0 = 30 + i * 30,
        L = 180 * lens[i],
        sway = (R() - 0.5) * 18,
        n = Math.round(L / 20);
      piece(g, '#6f9057', C(x0, 22, x0 + sway, 22 + L, 3.4, 2), 0.4);
      for (let k = 1; k <= n; k++) {
        const t = k / n,
          x = x0 + sway * t,
          y = 24 + L * t,
          s = k % 2 ? 1 : -1,
          q = 1.1 - t * 0.3;
        piece(g, GREENS[(k + i) % 3], E(x + s * 8 * q, y - 5, 10.5 * q, 6.6 * q, s * 0.6), 0.5);
        // (a bell at every second leaf, and one at the string's end)
        if (k % 2 === i % 2 || k === n) {
          const bx = k === n ? x : x - s * 9,
            by = y + 3;
          piece(
            g,
            col[k % 2],
            SM([
              [bx - 6, by - 9],
              [bx + 6, by - 9],
              [bx + 13, by + 10],
              [bx + 5, by + 8],
              [bx, by + 13],
              [bx - 5, by + 8],
              [bx - 13, by + 10]
            ]),
            0.6
          );
          ink(g, col[2], E(bx, by + 6, 3.6, 2.4));
        }
      }
    }
    for (let i = 0; i < 9; i++)
      piece(g, GREENS[i % 3], E(20 + i * 13.8, 21 + (i % 2) * 7, 12.5, 9.5, (R() - 0.5) * 0.8), 0.6);
  }
};
/** a cushion: a low green dome thick with one kind of small round flower, a few of them spilling over its edge */
const CUSHION = {
  w: 170,
  h: 110,
  size: 0.62,
  n: 6,
  draw(g, v) {
    const R = rng(907 + v * 19),
      col = BELLS[(v + 1) % 3];
    for (const [x, y, rx, ry, c] of [
      [48, 78, 36, 20, 2],
      [122, 78, 36, 20, 0],
      [85, 66, 46, 30, 1],
      [30, 92, 15, 9, 0],
      [138, 93, 17, 9, 2]
    ])
      piece(g, GREENS[c], E(x, y, rx, ry), 0.6);
    for (let i = 0; i < 15; i++) {
      const a = i * 2.4,
        r = Math.sqrt((i + 0.6) / 15),
        x = 85 + Math.cos(a) * 60 * r + (R() - 0.5) * 6,
        y = 68 + Math.sin(a) * 25 * r + Math.abs(x - 85) * 0.14,
        s = 10.5 + R() * 2.5;
      piece(g, col[i % 2], E(x, y, s, s * 0.92), 0.5);
      ink(g, col[2] === '#f2c65c' ? col[2] : '#f2c65c', E(x, y, s * 0.34, s * 0.3));
    }
  }
};
/** a fern in a crack: fronds arching out and down */
const FERN = {
  w: 190,
  h: 130,
  size: 0.62,
  n: 3,
  draw(g, v) {
    const R = rng(977 + v * 11);
    for (const [a, l, c] of [
      [-1.25, 78, 2],
      [1.25, 80, 2],
      [-0.75, 88, 0],
      [0.8, 84, 0],
      [-0.2, 86, 1],
      [0.35, 80, 1]
    ]) {
      const n = 9,
        col = ['#6f9670', '#7fa676', '#5f8665'][c],
        bend = a * (0.75 + R() * 0.25);
      for (let k = 1; k <= n; k++) {
        const t = k / n,
          b = a + bend * t,
          x = 95 + Math.sin(b) * l * t,
          y = 118 - Math.cos(b) * l * t,
          q = (1 - t) * 14 + 4;
        for (const s of [-1, 1])
          piece(
            g,
            col,
            E(x + Math.cos(b) * s * q * 0.55, y + Math.sin(b) * s * q * 0.55, q * 0.75, 3.8, b + s * 0.35),
            0.4
          );
      }
    }
  }
};

/** alpine roses: a low dark bush with clusters of pink bells */
export const ALPENROSE = {
  w: 130,
  h: 110,
  size: 0.42,
  n: 3,
  pick: true,
  border: 3,
  draw(g, v) {
    const R = rng(1013 + v * 7);
    for (let i = 0; i < 12; i++) {
      const a = -1.35 + (i / 11) * 2.7;
      piece(g, i % 2 ? '#6f9057' : '#5f8052', E(65 + Math.sin(a) * 34, 84 - Math.cos(a) * 26, 6.5, 15, a), 0.5);
    }
    piece(g, '#6f9057', E(65, 86, 30, 16), 0.5);
    for (const [cx, cy, r] of [
      [40, 50 + v * 3, 1],
      [90, 54 - v * 3, 0.95],
      [65, 34, 1.15],
      [66, 66, 0.9]
    ])
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * 6.283 + R();
        piece(
          g,
          i % 2 ? '#d9708f' : '#e78fa6',
          E(cx + Math.cos(a) * 9 * r, cy + Math.sin(a) * 7 * r, 7.6 * r, 7 * r),
          0.5
        );
        if (i === 4) {
          piece(g, '#f0a9bb', E(cx, cy - 1, 6.5 * r, 6 * r), 0.5);
          ink(g, '#fbe3e4', E(cx, cy, 2.4, 2.2));
        }
      }
  }
};
/** gentians: deep blue trumpets with a pale throat, close to the ground */
export const GENTIAN = {
  w: 120,
  h: 90,
  size: 0.32,
  n: 3,
  pick: true,
  border: 3,
  draw(g, v) {
    for (const s of [-1, 1]) {
      piece(g, '#7f9d5e', C(60, 80, 60 + s * 40, 66, 7, 2), 0.4);
      piece(g, '#8fb06c', C(60, 80, 60 + s * 24, 50, 6, 2), 0.4);
    }
    for (const [x, y, k] of [
      [30 + v * 3, 44, 0.9],
      [90 - v * 2, 42, 0.95],
      [60, 28 + v * 2, 1.1]
    ]) {
      piece(g, '#4d66ad', C(60 + (x - 60) * 0.4, 80, x, y, 4, 8 * k), 0.4);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * 6.283 - 1.57;
        piece(
          g,
          i % 2 ? '#5673c4' : '#6a8bd8',
          E(x + Math.cos(a) * 9.5 * k, y + Math.sin(a) * 7.5 * k, 8 * k, 5.4 * k, a),
          0.5
        );
      }
      ink(g, '#eef1fb', E(x, y, 4 * k, 3.4 * k));
    }
  }
};

/* ---------------- the rock ---------------- */
/** the spot on a rock's outline nearest to (px, pz), and which way is out */
export function onFace(pts, px, pz) {
  let best = null;
  for (let i = 0; i < pts.length; i++) {
    const [ax, az] = pts[i],
      [bx, bz] = pts[(i + 1) % pts.length],
      dx = bx - ax,
      dz = bz - az,
      l2 = dx * dx + dz * dz || 1e-9,
      t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / l2)),
      x = ax + dx * t,
      z = az + dz * t,
      d = Math.hypot(px - x, pz - z);
    if (!best || d < best.d) {
      const l = Math.sqrt(l2);
      let nx = dz / l,
        nz = -dx / l;
      if (inPoly(pts, x + nx * 0.02, z + nz * 0.02)) [nx, nz] = [-nx, -nz];
      best = { d, x, z, nx, nz };
    }
  }
  return best;
}
/** triangles of one kind of paper, collected and made into one piece */
function sheetMaker() {
  const v = [],
    uv = [];
  return {
    // (seen from outside: a, b, c, d run round a four-cornered bit, `u` how far along and up each lies)
    quad(a, b, c, d) {
      for (const p of [a, b, c, a, c, d]) {
        v.push(p[0], p[1], p[2]);
        uv.push(p[3], p[4]);
      }
    },
    mesh(mat) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, mat);
      m.castShadow = m.receiveShadow = true;
      return m;
    }
  };
}
/** round an outline in short steps, corners kept: [x, z, nx, nz, how far along]. The way out at a corner is between its two
 *  sides', so what is hung there stays whole */
function round(pts, step) {
  const n = pts.length,
    side = i => {
      const [ax, az] = pts[i],
        [bx, bz] = pts[(i + 1) % n],
        l = Math.hypot(bx - ax, bz - az) || 1e-6;
      return [(bz - az) / l, -(bx - ax) / l, l];
    };
  let area = 0;
  for (let i = 0; i < n; i++) area += pts[i][0] * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * pts[i][1];
  const s = area > 0 ? 1 : -1,
    out = [];
  let run = 0;
  for (let i = 0; i < n; i++) {
    const [ax, az] = pts[i],
      [bx, bz] = pts[(i + 1) % n],
      [nx, nz, l] = side(i),
      [px, pz] = side((i + n - 1) % n),
      m = Math.max(1, Math.round(l / step)),
      k = Math.max(0.5, Math.hypot(nx + px, nz + pz) ** 2 / 4);
    for (let j = 0; j < m; j++) {
      const t = j / m;
      out.push([
        ax + (bx - ax) * t,
        az + (bz - az) * t,
        s * (j ? nx : (nx + px) / 2 / k),
        s * (j ? nz : (nz + pz) / 2 / k),
        run + l * t
      ]);
    }
    run += l;
  }
  // (back to where it began)
  out.push([...out[0].slice(0, 4), run]);
  // (in the order that puts the front of a bit outside)
  return s > 0 ? out : out.reverse();
}

/** grass hanging over the rims. rocks: [{ pts, h, k }] (k: how long, 1). `short(x, z)`: true where only a stub may hang (a
 *  climbing wall, a waterfall) */
export function turf(S, rocks, short = () => false) {
  const back = sheetMaker(),
    front = sheetMaker();
  rocks.forEach(({ pts, h, k = 1 }, i) => {
    for (const [sheet, off, len, seed, lift] of [
      [back, 0.035, 0.5, 31, 0.008],
      [front, 0.07, 0.26, 77, 0.016]
    ]) {
      const R = rng(seed + i * 13),
        ring = round(pts, 0.16),
        hang = ring.map(([x, z, , , s], j) => {
          // (long and short in stretches, a tongue every other step)
          const slow = 0.55 + 0.45 * Math.sin(s * 1.3 + seed) * Math.sin(s * 0.47 + i * 2.1);
          return short(x, z) ? 0.05 : k * len * slow * (j % 2 ? 1 : 0.42) * (0.75 + R() * 0.5) + 0.05;
        });
      hang[hang.length - 1] = hang[0];
      for (let j = 0; j < ring.length - 1; j++) {
        const [ax, az, anx, anz, as] = ring[j],
          [bx, bz, bnx, bnz, bs] = ring[j + 1],
          y = h + lift,
          A = [ax + anx * off, y, az + anz * off, as * 0.5, y * 0.5],
          B = [bx + bnx * off, y, bz + bnz * off, bs * 0.5, y * 0.5],
          a = [A[0], y - hang[j], A[2], as * 0.5, (y - hang[j]) * 0.5],
          b = [B[0], y - hang[j + 1], B[2], bs * 0.5, (y - hang[j + 1]) * 0.5];
        sheet.quad(A, B, b, a);
        // (and the strip on top, from the lawn out over the edge)
        if (sheet === front)
          sheet.quad(
            [ax - anx * 0.34, y, az - anz * 0.34, as * 0.5, 0],
            [bx - bnx * 0.34, y, bz - bnz * 0.34, bs * 0.5, 0],
            [B[0], y, B[2], bs * 0.5, 0.2],
            [A[0], y, A[2], as * 0.5, 0.2]
          );
      }
    }
  });
  S.root.add(
    back.mesh(paper('#93a558', { side: THREE.DoubleSide })),
    front.mesh(paper('#b3bd68', { side: THREE.DoubleSide }))
  );
}
/** layers of other rock round the faces. rocks: [{ pts, h }]; each gets bands at uneven heights, wavering a little */
export function strata(S, rocks, base, cols = ['#a89d97', '#bfb5ac', '#a0979a']) {
  const sheets = cols.map(() => sheetMaker());
  rocks.forEach(({ pts, h, from = base }, i) => {
    const R = rng(1201 + i * 17),
      ring = round(pts, 0.5),
      L = ring.reduce((m, q) => Math.max(m, q[4]), 0) || 1;
    for (let y = from + 0.45 + R() * 0.5, k = i; y < h - 0.7; y += 0.75 + R() * 0.9, k++) {
      const th = 0.05 + R() * 0.12,
        ph = R() * 6.283,
        off = 0.012 + (k % 2) * 0.008,
        at = s => y + 0.07 * Math.sin((s / L) * 6.283 * 2 + ph) + 0.04 * Math.sin((s / L) * 6.283 * 7 + ph * 2),
        wide = s => th * (0.7 + 0.5 * Math.sin((s / L) * 6.283 * 3 + ph * 3));
      for (let j = 0; j < ring.length - 1; j++) {
        const [ax, az, anx, anz, as] = ring[j],
          [bx, bz, bnx, bnz, bs] = ring[j + 1],
          c = (x, z, nx, nz, s, up) => {
            const q = at(s) + (up ? wide(s) : 0);
            return [x + nx * off, q, z + nz * off, s * 0.4, q * 0.4];
          };
        sheets[k % cols.length].quad(
          c(ax, az, anx, anz, as, 1),
          c(bx, bz, bnx, bnz, bs, 1),
          c(bx, bz, bnx, bnz, bs, 0),
          c(ax, az, anx, anz, as, 0)
        );
      }
    }
  });
  sheets.forEach((s, i) => S.root.add(s.mesh(paper(cols[i], { side: THREE.DoubleSide }))));
}

/** what roots in the rock. list, each with `pts` (the outline it grows on), `at` ([x, z] near the face), and
 *    { kind: 'trail', y (the rim it hangs from), n (how many side by side), v (its colour: 0 lilac, 1 pink, 2 white), k (size) }
 *    { kind: 'cushion', y, v, k, hang }   on a little shelf of rock; `hang`: a trail falling from it too
 *    { kind: 'fern', y, k }               its foot at height y
 *  and `turn`: [x, z] to lean its face that way. A turned plant stands out from the rock on its own stone, far enough that
 *  the end nearest the rock is clear of it: nothing of it is inside the wall */
export function rockGarden(S, list) {
  const kinds = { trail: TRAIL, cushion: CUSHION, fern: FERN },
    cells = [];
  // the one sheet: each drawing in a cell of its own
  // (a cell is wider than the widest drawing, a fern: else the next cell's edge shows beside a plant as a loose white sliver)
  const CW = 400,
    CH = 480,
    COLS = 5,
    where = {};
  for (const [k, D] of Object.entries(kinds))
    for (let v = 0; v < D.n; v++) {
      where[k + v] = cells.length;
      cells.push({ D, v });
    }
  const ROWS = Math.ceil(cells.length / COLS),
    map = lazyTex(() => {
      const cv = document.createElement('canvas');
      cv.width = CW * COLS;
      cv.height = CH * ROWS;
      const g = cv.getContext('2d');
      cells.forEach(({ D, v }, i) =>
        g.drawImage(
          cutout(D.w, D.h, q => D.draw(q, v), PAPER, 2, 3),
          (i % COLS) * CW,
          Math.floor(i / COLS) * CH
        )
      );
      return cv;
    });
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  // (a face `f` turned by `turn`, `s` of the way: [which way it looks, along it, how far it reaches out per width])
  const turned = (f, turn, s = 1) => {
    const x = f.nx + turn[0] * s,
      z = f.nz + turn[1] * s,
      l = Math.hypot(x, z) || 1,
      q = [x / l, z / l];
    return { q, t: [q[1], -q[0]], reach: Math.abs(q[1] * f.nx - q[0] * f.nz) };
  };
  const sheet = sheetMaker(),
    shelf = [],
    put = (k, v, f, y, scale, off, o = {}) => {
      const D = kinds[k],
        i = where[k + (v % D.n)],
        // (`size` is the height of a card, as in cardfield.js; the drawing is laid on the sheet at twice its size)
        H = D.size * scale,
        W = (H * D.w) / D.h,
        u0 = ((i % COLS) * CW) / (CW * COLS),
        u1 = u0 + (D.w * 2) / (CW * COLS),
        vt = 1 - Math.floor(i / COLS) / ROWS,
        vb = vt - (D.h * 2) / (CH * ROWS),
        tx = f.nz,
        tz = -f.nx,
        [a, b] = o.flip ? [u1, u0] : [u0, u1],
        row = (yy, out, t) => [
          [f.x - (tx * W) / 2 + f.nx * out, yy, f.z - (tz * W) / 2 + f.nz * out, a, vt + (vb - vt) * t],
          [f.x + (tx * W) / 2 + f.nx * out, yy, f.z + (tz * W) / 2 + f.nz * out, b, vt + (vb - vt) * t]
        ],
        // (turned `s` of the way, its near end `gap` off the rock)
        swung = (yy, gap, t, s = 1) => {
          const d = turned(f, o.turn, s),
            out = gap + (W / 2) * d.reach;
          return spread(yy, f.x + f.nx * out, f.z + f.nz * out, d.t, t);
        },
        spread = (yy, x, z, [ax, az], t) => [
          [x - (ax * W) / 2, yy, z - (az * W) / 2, a, vt + (vb - vt) * t],
          [x + (ax * W) / 2, yy, z + (az * W) / 2, b, vt + (vb - vt) * t]
        ];
      // a trail lies over the rim and hangs a little off the face, further off at its loose end; the others lean out from their foot
      const rows = o.edge
        ? // (from a shelf's edge, straight down: laid over it, its top showed as white slivers on the stone)
          [spread(y + 0.03, ...o.edge, turned(f, o.turn).t, 0), spread(y - H * 0.97, ...o.edge, turned(f, o.turn).t, 1)]
        : o.turn && k === 'trail'
          ? // (flat over the rim, and turning as it comes down)
            [
              row(y + 0.05, off - 0.1, 0),
              row(y + 0.01, off + 0.05, 0.09),
              swung(y - H * 0.5, 0.09, 0.55, 0.3),
              swung(y - H * 0.93, 0.1, 1, 0.5)
            ]
          : o.turn
            ? [
                swung(y + H, k === 'fern' ? 0.14 : 0.08, 0),
                swung(y + H * 0.45, 0.08, 0.55),
                swung(y - H * 0.03, 0.06, 1)
              ]
            : k === 'trail'
              ? [
                  row(y + 0.05, off - 0.1, 0),
                  row(y + 0.01, off + 0.05, 0.09),
                  row(y - H * 0.5, off + 0.06, 0.55),
                  row(y - H * 0.93, off + 0.13, 1)
                ]
              : [
                  row(y + H, off + (k === 'fern' ? 0.16 : 0.02), 0),
                  row(y + H * 0.45, off + 0.03, 0.55),
                  row(y - H * 0.03, off, 1)
                ];
      for (let r = 0; r < rows.length - 1; r++) sheet.quad(rows[r][0], rows[r][1], rows[r + 1][1], rows[r + 1][0]);
    };
  list.forEach((q, i) => {
    const R = rng(1301 + i * 23),
      f0 = onFace(q.pts, ...q.at),
      k = q.k || 1;
    if (q.kind === 'trail') {
      const n = q.n || 1,
        // (a clump's one colour; its two drawings by turns)
        pick = j => (q.v || 0) + 3 * (j % 2);
      for (let j = 0; j < n; j++) {
        const d = (j - (n - 1) / 2) * 0.62 * k,
          f = onFace(q.pts, f0.x + f0.nz * d, f0.z - f0.nx * d);
        // (the middle ones the longest)
        put(
          'trail',
          pick(j),
          f,
          q.y,
          k * (1.05 - Math.abs(j - (n - 1) / 2) * 0.2 + (R() - 0.5) * 0.2),
          0.08 + (j % 2) * 0.02,
          { flip: j % 2, turn: q.turn }
        );
      }
    } else if (q.kind === 'cushion') {
      let edge = null;
      if (q.turn) {
        // (its stone is turned with it, and as long as it is)
        const { q: d } = turned(f0, q.turn),
          x = f0.x + f0.nx * 0.2 * k,
          z = f0.z + f0.nz * 0.2 * k;
        shelf.push({ x, z, y: q.y, rx: 0.5 * k, rz: 0.3 * k, d });
        edge = [x + d[0] * (0.3 * k + 0.02), z + d[1] * (0.3 * k + 0.02)];
      } else shelf.push({ x: f0.x, z: f0.z, y: q.y, rx: 0.42 * k, rz: 0.26 * k, d: [f0.nx, f0.nz] });
      if (q.hang) put('trail', (q.v || 0) + 3, f0, q.y - 0.02, k * 0.55, 0.22, { turn: q.turn, edge });
      put('cushion', (q.v || 0) + 2 + 3 * (i % 2), f0, q.y, k, 0.13, { flip: R() > 0.5, turn: q.turn });
    } else {
      const size = k * (0.9 + R() * 0.25);
      if (q.turn) {
        // (a wet stone at the rock's foot to grow on)
        const { q: d, reach } = turned(f0, q.turn),
          out = 0.06 + 0.45 * size * reach;
        shelf.push({ x: f0.x + f0.nx * out, z: f0.z + f0.nz * out, y: q.y, rx: 0.3 * k, rz: 0.2 * k, d });
      }
      put('fern', i, f0, q.y, size, 0.1, { flip: R() > 0.5, turn: q.turn });
    }
  });
  // the little shelves: a flat stone stuck in the face, its nose out
  for (const { x, y, z, rx, rz, d } of shelf) {
    const geo = new THREE.CylinderGeometry(rx, rx * 0.57, 0.16, 9);
    geo.scale(1, 1, rz / rx);
    const m = new THREE.Mesh(geo, paper('#bdb3ab', { extra: { flatShading: true } }));
    m.castShadow = m.receiveShadow = true;
    m.position.set(x, y - 0.08, z);
    m.rotation.y = Math.atan2(d[0], d[1]);
    S.root.add(m);
  }
  const m = sheet.mesh(
    // (a little light of their own: most of them hang in the rock's shade, and there the bells were as grey as the stone)
    new THREE.MeshStandardMaterial({
      map,
      alphaTest: 0.5,
      side: THREE.DoubleSide,
      roughness: 0.9,
      bumpMap: paperBump,
      bumpScale: 0.6,
      emissive: '#ffffff',
      emissiveMap: map,
      emissiveIntensity: 0.2
    })
  );
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.5 });
  m.userData.live = true;
  S.root.add(m);
  return m;
}
