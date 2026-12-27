// The beach's shore on the lagoon: one smooth slope of sand that runs down into the water and on under it (Oscar, 2026-12-22:
// "to go from sand into water there's a few layers now but maybe we can have it smootth like the hill in meadow"). One sheet
// over a grid of heights, as the meadow's hills are made, and the same grid is what she walks on. It is pale where it is dry
// and darkens towards the waterline: the only wet sand on the beach ("the wet sand only makes sense when its sort of close
// to the lagoon").
import { THREE, paper, inPoly, edgeDist, sandMap, sandBump } from './kit.js';

const RUN = 1.5, // from the dry sand's edge to the waterline, in steps
  STEP = 0.16, // the grid
  DRY = '#f0dcab',
  DAMP = '#cfae77';

/** `sand`: the dry sand's outline (the set's measure), `south(x)`: its south edge there; `x0`, `x1`: the shore's west and east
 *  end; `dry`: the sand's height, `top`: the water's. Lays the slope and its floor, and gives back the outline of the floor */
export function slopeShore(S, { sand, south, x0, x1, dry, top }) {
  const [ox, oz] = S.at([0, 0]),
    X0 = x0 - 0.9,
    X1 = x1 + 1,
    Z0 = 1.2,
    NX = Math.ceil((X1 - X0) / STEP) + 1,
    NZ = 76,
    // (at both ends the slope is short, so it closes against the dune's foot and the jetty's shore)
    squeeze = x => Math.max(0.22, Math.min(1, (x - x0 + 0.6) / 2.2, (X1 - x) / 1.6)),
    out = (x, z) => (inPoly(sand, x, z) ? 0 : edgeDist(sand, x, z) / squeeze(x)),
    // (nearly level where it leaves the dry sand, steeper towards the water, on down to well under it)
    fall = d => Math.max(-1.2, dry - (dry - top) * Math.pow(d / RUN, 1.45));
  const H = new Float32Array(NX * NZ),
    pos = [],
    col = [],
    uv = [],
    idx = [],
    c = new THREE.Color(),
    pale = new THREE.Color(DRY),
    damp = new THREE.Color(DAMP);
  const tint = (into, x, z, d) => {
    const t = Math.max(0, Math.min(1, (d - 0.25 + 0.12 * Math.sin(x * 1.7)) / 0.95));
    return into.copy(pale).lerp(damp, t * t * (3 - 2 * t));
  };
  for (let i = 0; i < NX; i++)
    for (let k = 0; k < NZ; k++) {
      const x = X0 + i * STEP,
        z = Z0 + k * STEP,
        d = out(x, z),
        under = d === 0 && edgeDist(sand, x, z) > 0.5; // (its inner edge tucks in under the dry sand)
      H[i * NZ + k] = fall(d);
      pos.push(x, H[i * NZ + k] + (under ? -0.05 : 0.006), z);
      uv.push(x, -z);
      tint(c, x, z, d);
      col.push(c.r, c.g, c.b);
    }
  for (let i = 0; i < NX - 1; i++)
    for (let k = 0; k < NZ - 1; k++) {
      const a = i * NZ + k,
        x = X0 + i * STEP,
        z = Z0 + k * STEP,
        dryLand = inPoly(sand, x, z);
      if (dryLand ? edgeDist(sand, x, z) > 0.6 : out(x, z) > 5 || (z < 2 && x < x1 - 0.4)) continue; // (not round the north side)
      idx.push(a, a + 1, a + NZ, a + NZ, a + 1, a + NZ + 1);
    }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const mat = paper('#ffffff', { map: sandMap, bump: sandBump }).clone();
  mat.vertexColors = true;
  mat.userData = {};
  const m = new THREE.Mesh(geo, mat);
  m.name = 'slope';
  m.userData.live = true; // (its own colours: not glued to the rest of the set)
  m.receiveShadow = true;
  S.root.add(m);
  /** the slope's height at a spot (the set's measure), between the grid's corners */
  const at = (x, z) => {
    const u = Math.max(0, Math.min(NX - 1.001, (x - X0) / STEP)),
      v = Math.max(0, Math.min(NZ - 1.001, (z - Z0) / STEP)),
      i = Math.floor(u),
      k = Math.floor(v),
      p = u - i,
      q = v - k,
      a = i * NZ + k;
    return (H[a] * (1 - p) + H[a + NZ] * p) * (1 - q) + (H[a + 1] * (1 - p) + H[a + NZ + 1] * p) * q;
  };
  const upper = [],
    lower = [];
  for (let x = x0 - 0.5; x <= x1 + 0.2; x += 0.25) {
    const b = south(x);
    if (b === null) continue;
    let z = b;
    while (out(x, z) < RUN && z < b + 4) z += 0.04;
    upper.push([x, b - 0.5]);
    lower.push([x, z]);
  }
  const pts = [...upper, ...lower.reverse()];
  // (its own height, what is dug out of it, and its colour: sandfield.js lays a piece of its own sheet over it where the channel runs)
  pts.at = (x, z) => at(x, z) + 0.006;
  pts.dug = () => 0;
  pts.tone = (x, z, c) => tint(c, x, z, out(x, z));
  S.floor(dry, pts).fn = (x, z) => at(x - ox, z - oz) + pts.dug(x - ox, z - oz);
  return pts;
}
