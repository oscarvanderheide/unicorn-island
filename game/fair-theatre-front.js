// The little theatre in the fair's jungle, as it stands there: boards, two purple towers, a red bow with a sun, footlights and a curtain.
// Only how it is made; what happens on it is in fair-theatre-play.js, where it stands and what a tap brings in fair-theatre.js.
// Its own measure: x 0 in the middle, y 0 on the grass, z 0 in the middle of the boards, towards her is more.
import { THREE, slab, paper, whiteEdge, rng } from './kit.js';
import { put, box, disc } from './fair-theatre-play.js';

const TAU = Math.PI * 2,
  /** how high the boards are, how far they come forward */
  FLOOR = 0.72,
  EDGE = 1.25,
  RED = '#cc4f55',
  RED2 = '#d9646a',
  RED3 = '#bb434b',
  GOLD = '#f0c04e',
  ROSE = '#e8798f',
  WOOD = '#c98f5f',
  WOOD2 = '#a8734a',
  LEAVES = ['#4c8a56', '#5f9e6b', '#3f7a4c'];
export { FLOOR, EDGE };
const bow = (cx, cy, rx, ry, a0, a1, n = 24) => Array.from({ length: n + 1 }, (_, i) => [cx + Math.cos(a0 + ((a1 - a0) * i) / n) * rx, cy + Math.sin(a0 + ((a1 - a0) * i) / n) * ry]);
const leaf = k => [[0, 0], [0.2, 0.32], [0.2, 0.74], [0, 1.2], [-0.2, 0.74], [-0.2, 0.32]].map(([x, y]) => [x * k, y * k]); // prettier-ignore

/** `bare`: only boards, footlights, scallops and curtain, for inside a house (fair-townhall.js) */
export function theFront({ bare = false } = {}) {
  const root = new THREE.Group(),
    still = new THREE.Group(),
    glow = paper('#ffdf86', { extra: { emissive: '#ffb94a', emissiveIntensity: 0.55 } });
  root.add(still);
  // the boards, their front, and three steps in the middle
  still.add(slab([[-2.85, -1.15], [2.85, -1.15], [2.85, EDGE], [-2.85, EDGE]], FLOOR, 0.1, paper(WOOD), paper(WOOD2))); // prettier-ignore
  put(still, box(-2.85, 0, 2.85, FLOOR - 0.08), WOOD2, 0, 0, EDGE - 0.06, 0.08);
  for (let i = -5; i <= 5; i++) put(still, box(-0.012, 0.04, 0.012, FLOOR - 0.12), '#8f5f3b', i * 0.5, 0, EDGE - 0.01, 0.02);
  for (let i = 0; i < 3 && !bare; i++) {
    const h = 0.18 * (3 - i),
      z = EDGE + i * 0.2;
    still.add(slab([[-0.85, z], [0.85, z], [0.85, z + 0.2], [-0.85, z + 0.2]], h, h, paper(i % 2 ? '#e4cdb4' : '#efdcc6'), paper('#c9ab8c'))); // prettier-ignore
  }
  if (!bare) {
  // what closes it off behind
  put(still, box(-3.1, 0, 3.1, 4.6), '#4a3550', 0, 0, -1.12, 0.06);
  for (const s of [-1, 1]) {
    const w = put(still, box(-1, 0, 1, 4.4), '#4a3550', s * 3.05, 0, -0.1, 0.06);
    w.rotation.y = Math.PI / 2;
  }
  // two towers
  for (const s of [-1, 1]) {
    const c = new THREE.Group();
    c.position.set(s * 2.85, 0, 1.0);
    still.add(c);
    put(c, box(-0.42, 0, 0.42, 4.4), '#7b62c4', 0, 0, 0, 0.42);
    put(c, box(-0.28, 0.8, 0.28, 4.1), '#a98be0', 0, 0, 0.23, 0.05);
    for (let i = 0; i < 4; i++) put(c, disc(0.15, 0, 0, 16), glow, 0, 1.25 + i * 0.8, 0.28, 0.04);
    put(c, [[-0.6, 0], [0.6, 0], [0, 1.2]], ROSE, 0, 4.4, 0.06, 0.34); // prettier-ignore
    put(c, disc(0.14, 0, 0, 14), GOLD, 0, 5.62, 0.1, 0.06);
  }
  // the bow, and the sun on it
  put(still, [...bow(0, 3.86, 2.42, 0.62, Math.PI, 0), [2.62, 3.9], [2.62, 4.62], ...bow(0, 4.62, 2.62, 1.36, 0, Math.PI), [-2.62, 4.62], [-2.62, 3.9]], RED, 0, 0, 1.06, 0.22);
  put(still, [...bow(0, 4.7, 2.36, 1.12, 0, Math.PI, 30), ...bow(0, 4.7, 2.28, 1.04, Math.PI, 0, 30)], GOLD, 0, 0, 1.19, 0.03);
  {
    const s = new THREE.Group();
    s.position.set(0, 5.12, 1.24);
    still.add(s);
    for (let i = 0; i < 12; i++) put(s, [[-0.13, 0.36], [0.13, 0.36], [0, i % 2 ? 0.72 : 0.84]], i % 2 ? '#ee9a5c' : GOLD, 0, 0, i % 2 ? 0 : 0.01, 0.03).rotation.z = (i / 12) * TAU; // prettier-ignore
    put(s, disc(0.47, 0, 0, 30), glow, 0, 0, 0.05);
    for (const x of [-0.15, 0.15]) put(s, disc(0.05, 0, 0, 12), '#4a3550', x, 0.07, 0.09, 0.02);
    put(s, [...bow(0, -0.03, 0.21, 0.2, Math.PI * 1.1, Math.PI * 1.9, 12), ...bow(0, 0.02, 0.19, 0.16, Math.PI * 1.9, Math.PI * 1.1, 12)], '#4a3550', 0, 0, 0.09, 0.02);
    for (const x of [-0.27, 0.27]) put(s, disc(0.06, 0, 0, 12), '#f3a27a', x, -0.06, 0.085, 0.015);
  }
  }
  // footlights
  for (let i = 0; i < 7; i++) put(still, bow(0, 0, 0.19, 0.19, 0, Math.PI, 12), glow, -2.31 + i * 0.77, FLOOR, EDGE - 0.08, 0.07);
  if (!bare) {
  // big leaves all round
  const R = rng(17);
  for (const s of [-1, 1])
    for (let i = 0; i < 7; i++) put(still, leaf(0.85 + R() * 0.4), LEAVES[i % 3], s * (3.05 + R() * 0.3), 0.15 + i * 0.72, 0.9 - (i % 2) * 0.05, 0.03).rotation.z = -s * (0.75 + R() * 0.6);
  for (let i = 0; i < 9; i++) {
    const a = (Math.PI * (i + 0.5)) / 9;
    put(still, leaf(1), LEAVES[i % 3], Math.cos(a) * 2.7, 4.6 + Math.sin(a) * 1.2, 0.86, 0.03).rotation.z = a - Math.PI / 2;
  }
  }
  // the scalloped edge the curtain hangs behind
  for (let i = 0; i < 9; i++) put(still, [...bow(0, 0, 0.31, 0.27, Math.PI, TAU, 12), [0.31, 0.55], [-0.31, 0.55]], i % 2 ? RED2 : RED3, -2.24 + i * 0.56, 3.92, 1.0 - (i % 2) * 0.03, 0.03);

  /* the curtain: two halves of seven strips, drawn aside or shut */
  const strips = [];
  for (const s of [-1, 1])
    for (let i = 0; i < 7; i++) {
      const g = new THREE.Group();
      g.userData.live = true;
      put(g, [[-0.25, 0], [0.25, 0], [0.2, 1.6], [0.23, 3.3], [-0.23, 3.3], [-0.2, 1.6]], i % 2 ? RED2 : RED3, 0, 0, 0, 0.03); // prettier-ignore
      put(g, box(-0.25, 0.1, 0.25, 0.17), GOLD, 0, 0, 0.02, 0.015);
      g.position.set(0, FLOOR + 0.13, 0.86 + (i % 2) * 0.05);
      root.add(g);
      strips.push({ g, s, i });
    }
  const ties = [-1, 1].map(s => {
    const g = new THREE.Group();
    g.userData.live = true;
    put(g, disc(0.12, 0, 0, 14), GOLD, 0, 0, 0, 0.05);
    g.position.set(s * 2.2, FLOOR + 1.45, 0.97);
    root.add(g);
    return g;
  });
  /** the curtain: `k` 0 shut, 1 aside; `peep`: a gap in the middle, that wide; `push`: somebody bumps against it behind (x, how far) */
  const curtain = (k, { peep = 0, sway = 0, push = null } = {}) => {
    for (const { g, s, i } of strips) {
      const shut = s * (0.19 + i * 0.36 + peep * Math.max(0, 1 - i / 4)),
        aside = s * (2.08 + i * 0.06);
      g.position.x = shut + (aside - shut) * k;
      g.scale.x = 1 - 0.62 * k;
      g.position.z = 0.86 + (i % 2) * 0.05 + (push ? push[1] * Math.exp(-(((g.position.x - push[0]) / 0.45) ** 2)) : 0);
      g.rotation.z = Math.sin(sway * 2.6 + i * 0.9 + s) * 0.012 * (k > 0.02 && k < 0.98 ? 2.4 : 1);
    }
    for (const g of ties) g.visible = k > 0.9;
  };
  curtain(1);
  return { root, still, curtain };
}
