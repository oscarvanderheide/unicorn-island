// The farm's field on the meadow (fieldfolk.js ACRE): the ploughed ground, straw under the strawberries, and the young
// turnips that stand in its rows.
import { THREE, paper } from './kit.js';
import { S, piece, line } from './cut.js';

/** a young turnip: a few leaves, and a bit of purple shoulder out of the soil (for cardfield.js) */
export const TOPS = {
  w: 120,
  h: 90,
  size: 0.36,
  n: 2,
  pick: false,
  draw(g, v) {
    const leaf = (a, l, w, col) => {
      g.save();
      g.translate(60, 74);
      g.rotate(a);
      piece(
        g,
        col,
        S([
          [-3, 0],
          [-w, -l * 0.62],
          [0, -l],
          [w, -l * 0.62],
          [3, 0]
        ]),
        0.6
      );
      line(g, '#dfe8b8', 1.8, [
        [0, -4],
        [0, -l * 0.8]
      ]);
      g.restore();
    };
    leaf(-0.95, 48, 11, '#5f8f4c');
    leaf(0.95, 46, 11, '#5f8f4c');
    leaf(v ? 0.4 : -0.42, 56, 12, '#6fa35b');
    leaf(v ? -0.2 : 0.2, 60, 13, '#7db067');
    piece(
      g,
      '#b98ac6',
      S([
        [44, 82],
        [50, 72],
        [60, 69],
        [70, 72],
        [76, 82]
      ]),
      0.5
    );
  }
};

/** ploughed ground: `f` { x: [west, east], z: [north, south], head (south of it the ground is trodden flat), turnips and
 *  berries: [x, ...] the rows }, a ridge under every row, strewn with straw under the berries, and furrows between them,
 *  lying on the ground's own height `G`; a mound at `at`. Its edge wanders a little, as a plough leaves it */
export function ploughed(f, at, G) {
  const NU = 110,
    NV = 90,
    [x0, x1] = f.x,
    [z0, z1] = f.z,
    pos = [],
    col = [],
    uv = [],
    idx = [],
    RIDGE = new THREE.Color('#b08b5e'),
    DEEP = new THREE.Color('#8a6644'),
    STRAW = [new THREE.Color('#dcc27a'), new THREE.Color('#cdae62')],
    c = new THREE.Color(),
    nearest = (rows, x) => Math.min(...rows.map(r => Math.abs(x - r)));
  for (let i = 0; i <= NU; i++)
    for (let k = 0; k <= NV; k++) {
      const u = i / NU,
        v = k / NV,
        z = z0 + (z1 - z0) * v + 0.1 * Math.sin(u * 17 + 1) + 0.05 * Math.sin(u * 31),
        x = x0 + (x1 - x0) * u + 0.07 * Math.sin(v * 9 + 2) + 0.04 * Math.sin(v * 23 + u * 3),
        // 1 on a ridge, 0 down in a furrow; the lane's end is trodden flat, for who pulls there
        furrowed = Math.max(0, Math.min(1, (f.head - z) / 0.35)),
        wide = nearest(f.berries, x) / 0.46,
        row = Math.min(1, nearest(f.turnips, x) / 0.38, wide),
        ridge = (0.5 + 0.5 * Math.cos(row * Math.PI)) * furrowed + 0.55 * (1 - furrowed),
        // (its edge ragged, as straw lies)
        straw = furrowed > 0.6 && wide < 0.72 + 0.12 * Math.sin(z * 11 + x) + 0.08 * Math.sin(z * 27) && v > 0.02,
        mound = Math.max(0, 1 - Math.hypot((x - at[0]) / 0.7, (z - at[1]) / 0.4)),
        rim = i === 0 || k === 0 || i === NU || k === NV;
      pos.push(x, G(x, z) + (rim ? -0.03 : 0.018 + ridge * 0.045 + mound * 0.05), z);
      uv.push(x, -z);
      c.copy(DEEP).lerp(RIDGE, Math.min(1, ridge + mound * 0.5));
      if (straw) c.copy(STRAW[(i * 7 + k * 5 + ((i * k) % 3)) % 2]);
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
  return m;
}
