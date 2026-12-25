// The farm's field on the meadow (fieldfolk.js ACRE): the ploughed ground its rows of holes lie in (farm.js).
import { THREE, paper } from './kit.js';

/** ploughed ground: `f` { side, bend, z: [north, south], head (south of it the ground is trodden flat), turnips and
 *  berries: [x, ...] the rows }, a ridge under every row, strewn with straw under the berries, and furrows between them,
 *  lying on the ground's own height `G`; a mound at `at`. Its edge wanders a little, as a plough leaves it.
 *  `userData.soil(x, z)`: how high the drawn soil lies there, ridges and all, or null beside the field */
export function ploughed(f, at, G) {
  const NU = 110,
    NV = 90,
    [z0, z1] = f.z,
    pos = [],
    col = [],
    uv = [],
    idx = [],
    RIDGE = new THREE.Color('#b08b5e'),
    DEEP = new THREE.Color('#8a6644'),
    c = new THREE.Color(),
    nearest = (rows, x) => Math.min(...rows.map(r => Math.abs(x - r)));
  for (let i = 0; i <= NU; i++)
    for (let k = 0; k <= NV; k++) {
      const u = i / NU,
        v = k / NV,
        // (`r`: which row it is, straight; the field's own bend lays it over the slope)
        r = z0 + (z1 - z0) * v + 0.07 * Math.sin(u * 17 + 1) + 0.04 * Math.sin(u * 31),
        x = f.side(r, -1) + (f.side(r, 1) - f.side(r, -1)) * u + 0.05 * Math.sin(v * 9 + 2) + 0.04 * Math.sin(v * 23 + u * 3),
        z = r + f.bend(x),
        // 1 on a ridge, 0 down in a furrow; the lane's end is trodden flat, for who pulls there
        furrowed = Math.max(0, Math.min(1, (f.head - r) / 0.35)),
        row = Math.min(1, nearest(f.rows, r) / 0.5),
        ridge = (0.5 + 0.5 * Math.cos(row * Math.PI)) * furrowed + 0.55 * (1 - furrowed),
        mound = Math.max(0, 1 - Math.hypot((x - at[0]) / 0.7, (z - at[1]) / 0.4)),
        rim = i === 0 || k === 0 || i === NU || k === NV;
      pos.push(x, G(x, z) + (rim ? -0.03 : 0.018 + ridge * 0.045 + mound * 0.05), z);
      uv.push(x, -z);
      c.copy(DEEP).lerp(RIDGE, Math.min(1, ridge + mound * 0.5));
      col.push(c.r, c.g, c.b);
    }
  for (let i = 0; i < NU; i++)
    for (let k = 0; k < NV; k++) {
      const a = i * (NV + 1) + k,
        b = a + NV + 1;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  // (its own sheet, with its colours in its corners: kept out of the set's baking, as the farm's ground is)
  const mat = paper('#ffffff').clone();
  mat.vertexColors = true;
  mat.userData = {};
  const m = new THREE.Mesh(geo, mat);
  m.userData.live = true;
  m.receiveShadow = true;
  // (its triangles, sorted by the quarter step they lie over)
  const CELL = 0.25,
    bins = new Map(),
    cell = v => Math.floor(v / CELL);
  for (let t = 0; t < idx.length; t += 3) {
    const xs = [0, 1, 2].map(q => pos[idx[t + q] * 3]),
      zs = [0, 1, 2].map(q => pos[idx[t + q] * 3 + 2]);
    for (let a = cell(Math.min(...xs)); a <= cell(Math.max(...xs)); a++)
      for (let b = cell(Math.min(...zs)); b <= cell(Math.max(...zs)); b++) {
        const k = a * 10007 + b;
        if (!bins.has(k)) bins.set(k, []);
        bins.get(k).push(t);
      }
  }
  m.userData.soil = (x, z) => {
    for (const t of bins.get(cell(x) * 10007 + cell(z)) || []) {
      const [a, b, q] = [idx[t] * 3, idx[t + 1] * 3, idx[t + 2] * 3],
        d = (pos[b + 2] - pos[q + 2]) * (pos[a] - pos[q]) + (pos[q] - pos[b]) * (pos[a + 2] - pos[q + 2]);
      if (!d) continue;
      const u = ((pos[b + 2] - pos[q + 2]) * (x - pos[q]) + (pos[q] - pos[b]) * (z - pos[q + 2])) / d,
        v = ((pos[q + 2] - pos[a + 2]) * (x - pos[q]) + (pos[a] - pos[q]) * (z - pos[q + 2])) / d;
      if (u >= -1e-4 && v >= -1e-4 && u + v <= 1.0001) return u * pos[a + 1] + v * pos[b + 1] + (1 - u - v) * pos[q + 1];
    }
    return null;
  };
  return m;
}
