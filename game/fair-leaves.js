// Leaves of cut paper, for what is clipped out of a hedge in the garden of the fair (fair-elephant.js, fair-hedgepals.js): each a small
// folded leaf in one of a few greens, laid over each other like tiles on a roof, over a darker card. They are one mesh for each piece, so
// they cost one drawing however many there are.
//   onCard(outline, how)    leaves all over the front of an upright card, and round its edge, where they stick out
//   along(line, how)        leaves on a low wall: up its front and over its top
//   leaves(list)            the mesh
import { THREE, inPoly, paper, rng, sheetOf } from './kit.js';

export const GREENS = ['#7fbd88', '#97cd9d', '#aedbab', '#cdeaba'],
  UNDER = '#5f9e6b';

// half a leaf, from its stalk to its tip, one long; it is folded along the middle
const HALF = [
    [0, -0.5],
    [0.27, -0.3],
    [0.36, 0],
    [0.24, 0.3],
    [0, 0.5]
  ],
  FOLD = -0.05;

/** a piece of card a little wider than `outline`, to go under its leaves: the white edge round a cut-out */
export const wider = (outline, by) => {
  const N = outline.length,
    area = outline.reduce((s, [x, y], i) => s + x * outline[(i + 1) % N][1] - outline[(i + 1) % N][0] * y, 0);
  return outline.map(([x, y], i) => {
    const [a, b] = outline[(i + N - 1) % N],
      [c, d] = outline[(i + 1) % N],
      l = Math.hypot(c - a, d - b) || 1;
    return [x + ((d - b) / l) * by * Math.sign(area), y - ((c - a) / l) * by * Math.sign(area)];
  });
};

/** `lit`: how much they are lit as if they lay flat, so that those on the shady side do not go black.
 *  `list`: [{ at: [x, y, z], out: which way it faces, up: which way is up there, turn, tilt, size, col }] */
export function leaves(list, lit = 0.55) {
  const n = list.length * 18,
    pos = new Float32Array(n * 3),
    nor = new Float32Array(n * 3),
    col = new Float32Array(n * 3),
    uv = new Float32Array(n * 2),
    [o, u, s, y, x, p, q, w, c] = Array.from({ length: 9 }, () => new THREE.Vector3()),
    tone = new THREE.Color();
  let i = 0;
  for (const l of list) {
    o.set(...l.out).normalize();
    u.set(...l.up);
    s.crossVectors(u, o).normalize();
    u.crossVectors(o, s);
    // (along the leaf, across it, and off the card; its tip stands off a little)
    y.copy(u).multiplyScalar(Math.cos(l.turn)).addScaledVector(s, -Math.sin(l.turn));
    x.crossVectors(y, o);
    y.multiplyScalar(Math.cos(l.tilt)).addScaledVector(o, Math.sin(l.tilt));
    c.crossVectors(x, y);
    const spot = (v, side) => {
      const [a, b] = HALF[v];
      return new THREE.Vector3(...l.at)
        .addScaledVector(x, a * side * l.size)
        .addScaledVector(y, (b + 0.5) * l.size)
        .addScaledVector(c, (a ? FOLD : 0) * l.size);
    };
    for (const side of [1, -1]) {
      tone.set(l.col);
      tone.multiplyScalar((l.gain || 1) * (side < 0 ? 0.88 : 1));
      for (const tri of [[0, 1, 2], [0, 2, 3], [0, 3, 4]]) {
        const [a, b, d] = (side > 0 ? tri : [tri[0], tri[2], tri[1]]).map(v => spot(v, side));
        w.crossVectors(p.subVectors(b, a), q.subVectors(d, a)).normalize().multiplyScalar(1 - lit);
        w.y += lit;
        w.normalize();
        for (const e of [a, b, d]) {
          e.toArray(pos, i * 3);
          w.toArray(nor, i * 3);
          tone.toArray(col, i * 3);
          uv[i * 2] = e.x + e.z;
          uv[i * 2 + 1] = e.y;
          i++;
        }
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  const m = new THREE.Mesh(g, sheetOf(paper('#ffffff')));
  // (no shadow of leaf on leaf: that made one dark mess of them. The card under them casts it)
  m.receiveShadow = true;
  return m;
}

/** `z`: the card's front; `size`: a leaf; `tone(x, y)`: which of the greens (0 to 3), else as it comes; `gain`: how much lighter than those; `bare(x, y)`: none there */
export function onCard(outline, { z = 0, size = 0.28, seed = 1, tone = null, bare = null, gain = 1 } = {}) {
  const R = rng(seed),
    list = [],
    col = (x, y) => GREENS[tone ? tone(x, y) : Math.min(3, 1 + Math.floor(R() * 1.8))],
    put = (x, y, turn, k, lift) => bare?.(x, y) || list.push({ at: [x, y, z + lift], out: [0, 0, 1], up: [0, 1, 0], turn, tilt: 0.12 + R() * 0.14, size: size * k, col: col(x, y), gain }),
    N = outline.length,
    area = outline.reduce((s, [x, y], i) => s + x * outline[(i + 1) % N][1] - outline[(i + 1) % N][0] * y, 0),
    ys = outline.map(p => p[1]),
    xs = outline.map(p => p[0]);
  // round the edge, pointing outwards
  let left = 0;
  for (let i = 0; i < N; i++) {
    const [a, b] = outline[i],
      [c, d] = outline[(i + 1) % N],
      l = Math.hypot(c - a, d - b) || 1e-6,
      nx = ((d - b) / l) * Math.sign(area),
      ny = (-(c - a) / l) * Math.sign(area);
    for (; left < l; left += size * 0.5) {
      const x = a + ((c - a) * left) / l,
        y = b + ((d - b) * left) / l;
      put(x - nx * size * 0.78, y - ny * size * 0.78, Math.atan2(-nx, ny) + (R() - 0.5) * 0.7, 0.92 + R() * 0.2, 0.004 + R() * 0.012);
    }
    left -= l;
  }
  // and row over row inside it
  let row = 0;
  for (let y = Math.max(...ys) - size * 0.7; y > Math.min(...ys); y -= size * 0.5, row++)
    for (let x = Math.min(...xs) + (row % 2) * size * 0.3; x < Math.max(...xs); x += size * 0.6) {
      const px = x + (R() - 0.5) * size * 0.25,
        py = y + (R() - 0.5) * size * 0.2;
      if (inPoly(outline, px, py) && inPoly(outline, px, py + size * 0.75)) put(px, py, (R() - 0.5) * 1.3, 0.9 + R() * 0.25, 0.012 + R() * 0.02);
    }
  return list;
}

/** `line`: [x, z, nx, nz] along the foot of its front, with which way that looks; `high`, `deep`: how far its top goes back */
export function along(line, { high, deep, size = 0.34, seed = 1 }) {
  const R = rng(seed),
    list = [],
    // up the front, round the edge, and back over the top: [how high, how far back, how much it looks up]
    turnAt = high - 0.12,
    all = turnAt + 0.19 + deep;
  let s = 0,
    left = 0;
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b, nx, nz] = line[i],
      [c, d, mx, mz] = line[i + 1],
      l = Math.hypot(c - a, d - b);
    for (; left < l; left += size * 0.58) {
      const k = left / l,
        x = a + (c - a) * k,
        z = b + (d - b) * k,
        ax = nx + (mx - nx) * k,
        az = nz + (mz - nz) * k,
        // (its top goes softly up and down)
        bump = 1 + 0.07 * Math.sin((s + left) * 3.1) + 0.03 * Math.sin((s + left) * 7.3),
        off = R() * size * 0.5;
      for (let v = off - size * 0.2; v < all; v += size * 0.52) {
        const q = v < turnAt ? 0 : Math.min(1, (v - turnAt) / 0.19),
          y = v < turnAt ? Math.max(0.01, v) : turnAt + 0.12 * Math.sin((q * Math.PI) / 2),
          back = v < turnAt ? 0 : 0.12 * (1 - Math.cos((q * Math.PI) / 2)) + Math.max(0, v - turnAt - 0.19),
          up = q * 1.35;
        list.push({
          at: [x - ax * back + (R() - 0.5) * 0.03, y * bump, z - az * back],
          out: [ax * Math.cos(up), Math.sin(up), az * Math.cos(up)],
          up: [-ax * Math.sin(up), Math.cos(up), -az * Math.sin(up)],
          turn: (R() - 0.5) * 1.5,
          tilt: 0.12 + R() * 0.16,
          size: size * (0.85 + R() * 0.3),
          // (a little lighter towards the top, where the light falls)
          col: GREENS[Math.min(3, Math.floor(R() * 2 + (v / all) * 0.9))]
        });
      }
    }
    left -= l;
    s += l;
  }
  return list;
}
