// The clipped hedge of the ball bath: knee high, with an elephant, a giraffe and a snail cut out of its top (docs/islands/regenboog-garden.md, "Planting").
// Not planted yet: the bath itself may still change. `bathHedge(way, animals)` gives a group to put down (fair.twin it, then S.glue it and its trunk):
//   way       the hedge's line, [[x, z], ...]
//   animals   [[kind, x, z, size, 1 or -1 to look to our left], ...], standing on its top
//   trunk     the elephant's, a card of its own that turns (rotation.z) where it grows out of his head
import { THREE } from './kit.js';
import { put } from './fair-theatre-play.js';

const TAU = Math.PI * 2,
  HIGH = 0.75,
  // where the animals' feet are, a little down in the leaves
  TOP = 0.55,
  // the hedge, its lighter half, and what is drawn on the animals
  GREEN = ['#86bf90', '#93c998', '#a9d8a6', '#c0e2b4'];
const oval = (cx, cy, rx, ry, n = 20) => Array.from({ length: n }, (_, i) => [cx + Math.cos((i / n) * TAU) * rx, cy + Math.sin((i / n) * TAU) * ry]);
/** corners made round, as shears do */
const soft = pts =>
  new THREE.CatmullRomCurve3(pts.map(([a, b]) => new THREE.Vector3(a, b, 0)), true, 'catmullrom', 0.32)
    .getPoints(pts.length * 4)
    .slice(0, -1)
    .map(v => [v.x, Math.max(0, v.y)]);
const ANIMALS = {
  snail: [[-1, 0], [1.15, 0], [1.3, 0.35], [1.5, 0.95], [1.62, 1.3], [1.52, 1.32], [1.36, 1.02], [1.28, 1.34], [1.17, 1.32], [1.14, 0.98], [0.98, 0.7], [0.86, 0.52], [0.78, 0.95], [0.5, 1.35], [0.05, 1.5], [-0.4, 1.38], [-0.72, 1.05], [-0.8, 0.6], [-0.76, 0.36], [-1.25, 0.1]],
  elephant: [[-1.05, 0], [-0.6, 0], [-0.55, 0.55], [-0.1, 0.55], [-0.05, 0], [0.42, 0], [0.48, 0.7], [0.74, 0.9], [1.02, 0.88], [1.26, 1.05], [1.3, 1.4], [1.1, 1.75], [0.75, 1.85], [0.42, 1.7], [0.05, 1.62], [-0.5, 1.6], [-0.95, 1.35], [-1.12, 0.9]],
  giraffe: [[-0.75, 0], [-0.45, 0], [-0.38, 0.95], [0.18, 0.95], [0.24, 0], [0.54, 0], [0.58, 1.2], [0.78, 1.9], [0.95, 2.75], [1.35, 2.72], [1.5, 2.9], [1.42, 3.08], [1.1, 3.22], [1.06, 3.5], [0.96, 3.5], [0.94, 3.26], [0.76, 3.2], [0.62, 2.6], [0.4, 1.95], [0.1, 1.7], [-0.5, 1.6], [-0.76, 1.25]]
},
  // the trunk, from where it turns: just under the elephant's eye
  ROOT = [1.14, 1.2],
  TRUNK = [[0.98, 1.3], [0.98, 0.9], [1.08, 0.52], [1.3, 0.3], [1.62, 0.42], [1.68, 0.72], [1.5, 0.74], [1.42, 0.6], [1.35, 0.9], [1.31, 1.3], [1.16, 1.4]];
/** `flip` -1: it looks to our left. The trunk comes back as a group of its own */
function animal(g, kind, s, flip) {
  const own = (pts, ox = 0, oy = 0) => {
      const p = pts.map(([a, b]) => [(a - ox) * s * flip, (b - oy) * s]);
      return flip < 0 ? p.reverse() : p;
    },
    on = (pts, c, z = 0.17) => put(g, own(pts), c, 0, 0, z, 0.03);
  put(g, own(soft(ANIMALS[kind])), GREEN[0], 0, 0, 0, 0.3);
  if (kind === 'snail') {
    on(oval(0, 0.82, 0.52, 0.5), GREEN[2]);
    on(oval(0.04, 0.8, 0.3, 0.28), GREEN[0], 0.2);
    on(oval(0.06, 0.78, 0.13, 0.12), GREEN[3], 0.23);
  }
  if (kind === 'giraffe') for (const [a, b, r] of [[-0.42, 1.3, 0.13], [-0.05, 1.35, 0.15], [0.3, 1.45, 0.13], [0.52, 1.95, 0.11], [0.7, 2.4, 0.09]]) on(oval(a, b, r, r * 0.9, 7), '#b0dcac');
  if (kind !== 'elephant') return null;
  on(soft([[0.42, 1.62], [0.35, 1.1], [0.55, 0.85], [0.85, 1.05], [0.9, 1.5], [0.7, 1.72]]), GREEN[2]);
  const trunk = new THREE.Group();
  trunk.position.set(ROOT[0] * s * flip, ROOT[1] * s, 0.03);
  trunk.userData.live = true;
  put(trunk, own(soft(TRUNK).map(([a, b]) => [a, b]), ...ROOT), GREEN[0], 0, 0, 0, 0.28);
  g.add(trunk);
  return trunk;
}
/** clipped blocks side by side along `way` ([x, z]) */
function hedge(g, way, h) {
  for (let i = 0; i + 1 < way.length; i++) {
    const [a, b] = way[i],
      [c, d] = way[i + 1],
      long = Math.hypot(c - a, d - b),
      n = Math.max(1, Math.round(long / 0.95)),
      w = long / n,
      row = new THREE.Group();
    row.position.set((a + c) / 2, 0, (b + d) / 2);
    row.rotation.y = Math.atan2(b - d, c - a);
    g.add(row);
    for (let j = 0; j < n; j++)
      put(row, soft([[-w * 0.56, 0], [w * 0.56, 0], [w * 0.58, h * 0.6], [w * 0.36, h * 1.02], [-w * 0.36, h * 1.02], [-w * 0.58, h * 0.6]]), GREEN[j % 2], -long / 2 + (j + 0.5) * w, 0, 0.03 * (j % 2), 0.5);
  }
}

export function bathHedge(way, animals) {
  const g = new THREE.Group();
  let trunk = null;
  hedge(g, way, HIGH);
  for (const [kind, x, z, size, flip] of animals) {
    const q = new THREE.Group();
    q.position.set(x, TOP, z);
    g.add(q);
    trunk = animal(q, kind, size, flip) || trunk;
  }
  return { g, trunk };
}
