// What grows and lies along the fair's shore (docs/islands/regenboog-garden.md): stones and low green in small groups with bare grass between, and reeds round the
// jungle. None of it before the boardwalk, which is the shore there.
import { THREE, card, blob, inPoly, paper, whiteEdge, rng } from './kit.js';

const GREEN = ['#7fb583', '#8fc28d', '#a2cf98'],
  // how far apart the places along the shore lie, and how far from the water
  STEP = 0.75,
  IN = 0.5;

/** `sand`: the island's outline; `beach`: where another shore lies before it, nothing grows here (fair-ashore.js) */
export function shoreline(S, fair, sand, beach) {
  const stones = new THREE.Group(),
    green = new THREE.Group();
  green.userData.walkIn = true;
  const spot = (g, x, z, s) => {
    const q = new THREE.Group();
    q.position.set(x, 0, z);
    q.scale.setScalar(s);
    g.add(q);
    return (pts, col, dx = 0, dz = 0, t = 0.05, lean = 0) => {
      const m = card(pts, t, paper(col), whiteEdge);
      m.position.set(dx, 0, dz);
      m.rotation.z = lean;
      q.add(m);
    };
  };
  const stone = (x, z, s, k) => {
      const put = spot(stones, x, z, s);
      put(blob(0, 0.18, 0.62, 0.4, k + 40, 16, 0.12), '#a99fb4', 0, 0, 0.3);
      put(blob(0.5, 0.08, 0.38, 0.25, k + 60, 14, 0.12), '#c0b7c9', 0, 0.2, 0.24);
    },
    bush = (x, z, s, k) => {
      const put = spot(green, x, z, s);
      put(blob(0, 0.2, 0.6, 0.42, k + 10, 26, 0.09), GREEN[k % 3], 0, 0, 0.08);
      put(blob(0.48, 0.1, 0.42, 0.3, k + 20, 22, 0.09), GREEN[(k + 1) % 3], 0, 0.14, 0.08);
      put(blob(-0.5, 0.06, 0.34, 0.24, k + 30, 20, 0.09), GREEN[(k + 2) % 3], 0, 0.2, 0.08);
    },
    reeds = (x, z, s, k) => {
      const put = spot(green, x, z, s),
        R = rng(k + 3);
      for (let i = 0; i < 7; i++) {
        const dx = (i - 3) * 0.13 + R() * 0.06,
          dz = (i % 3) * 0.08,
          lean = (3 - i) * 0.09 + (R() - 0.5) * 0.1,
          h = 0.8 + R() * 0.55;
        put(
          [
            [-0.05, 0],
            [0.05, 0],
            [0.02, h],
            [-0.02, h]
          ],
          ['#5f9e6b', '#7fb070', '#4c8a56'][i % 3],
          dx,
          dz,
          0.03,
          lean
        );
        if (i % 2) put(blob(0, h, 0.065, 0.17, i, 12, 0), '#9a6a45', dx, dz + 0.03, 0.05, lean);
      }
    };

  // round the whole shore, a place every so often; what stands there goes by its number
  let k = 0,
    gone = 0;
  sand.forEach(([x, z], i) => {
    const [a, b] = sand[(i + sand.length - 1) % sand.length],
      l = Math.hypot(x - a, z - b);
    gone += l;
    if (gone < STEP || !l) return;
    gone = 0;
    k++;
    if ((x < -44 && z > -1 && z < 26.4) || inPoly(beach, x, z)) return;
    let nx = (z - b) / l,
      nz = (a - x) / l;
    if (!inPoly(sand, x + nx * IN, z + nz * IN)) [nx, nz] = [-nx, -nz];
    const u = x + nx * IN,
      v = z + nz * IN,
      c = k % 12,
      jungle = z > 28.4;
    if (c === 2 || c === 3) stone(u, v, 0.6 + (k % 3) * 0.15, k);
    else if (c === 4 || c === 5) bush(u, v, 0.7, k);
    else if (jungle && c > 6 && c < 11) reeds(u, v, z > 41 ? 0.62 : 0.95, k);
  });
  for (const g of [stones, green]) {
    const w = fair.twin(g);
    for (const q of [g, w]) {
      S.root.add(q);
      S.glue(q);
    }
  }
}
