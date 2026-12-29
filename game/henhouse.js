// The farm's hen house: a small house on four legs, so that the straw stays dry and the fox out, with two steps up to the
// hens' round door. Cut card in layers: boards lapping over each other, rows of scalloped shingles, a cream edge along the
// gable, the hatch pulled up on its string, a golden cock on the roof.
import { THREE, paper, card, slab, edgeMat } from './kit.js';
import { E, C, U, P as CUT, S as SM, piece, ink, line } from './cut.js';
import { partCard } from './cardfield.js';
import { gabled } from './farmstead.js';

const LIFT = 0.36, // the floor's height
  HALF = 0.75, // half the width, the wall's height, the ridge's height, half the depth
  EAVE = 0.8,
  TOP = 1.4,
  DEEP = 0.5;

/** the way in: a round-topped frame, dark inside with straw spilling over the sill, and above it the hatch on its string */
const DOOR = {
  w: 220,
  h: 380,
  draw(g) {
    const arch = (r, foot) => U(E(110, 252, r, r), CUT([[110 - r, 252], [110 + r, 252], [110 + r, foot], [110 - r, foot]]));
    // the string over its peg, and the hatch: two boards with a heart sawn out
    piece(g, '#7A5A3E', C(110, 22, 110, 72, 4), 0.4);
    piece(g, '#E9B64F', E(110, 22, 11, 11), 0.5);
    piece(g, '#B98A56', CUT([[62, 62], [158, 62], [158, 150], [62, 150]]), 0.8);
    line(g, 'rgba(122,90,62,.45)', 3, [[62, 91], [158, 91]]);
    line(g, 'rgba(122,90,62,.45)', 3, [[62, 121], [158, 121]]);
    ink(g, '#5A4232', SM([[110, 98], [120, 88], [133, 99], [124, 116], [110, 129], [110, 129], [96, 116], [87, 99], [100, 88]]));
    piece(g, '#FCF3E0', arch(84, 366));
    ink(g, '#4A362B', arch(62, 360));
    // (a little light on the back wall, and the straw)
    ink(g, '#5E4636', U(E(110, 262, 44, 44), CUT([[66, 262], [154, 262], [154, 340], [66, 340]])));
    piece(g, '#D9A94E', U(...[52, 74, 98, 122, 146, 168].map((x, i) => E(x, 350, 17, i % 2 ? 18 : 13))), 0.4);
    for (const [x, y, a, b] of [[50, 352, -14, -26], [72, 346, -6, -34], [96, 350, 8, -30], [120, 346, -8, -32], [146, 350, 10, -30], [166, 352, 16, -22], [84, 352, -18, 16], [134, 352, 14, 18]])
      line(g, '#F0CF7C', 6, [[x, y], [x + a, y + b]]);
  }
};
/** the cock on the roof, cut from golden card, on an arrow */
const COCK = {
  w: 260,
  h: 270,
  draw(g) {
    piece(g, '#6E5A4A', U(C(130, 160, 130, 262, 6), C(44, 206, 208, 206, 6), CUT([[204, 188], [236, 206], [204, 224]]), CUT([[24, 190], [52, 198], [52, 214], [24, 222]])), 0.6);
    // tail, body and neck in one, three feathers over it
    for (const [p, c] of [[[[92, 142], [40, 134], [16, 96], [28, 62], [52, 92], [84, 112]], '#B9543F'], [[[96, 136], [52, 100], [44, 56], [68, 32], [80, 76], [108, 108]], '#D98A3D']])
      piece(g, c, SM(p), 0.6);
    piece(g, '#D25148', U(E(158, 44, 11, 13), E(174, 36, 12, 14), E(191, 44, 11, 12)), 0.5);
    piece(g, '#E9B64F', U(SM([[84, 122], [118, 128], [146, 104], [150, 62], [174, 46], [196, 62], [198, 96], [192, 138], [160, 172], [118, 174], [90, 154]])), 0.8);
    piece(g, '#E8873C', CUT([[194, 64], [220, 74], [195, 83]]), 0.4);
    ink(g, '#D25148', E(197, 94, 8, 12));
    ink(g, '#3E3029', E(180, 68, 5, 5));
    piece(g, '#F6D58C', SM([[104, 136], [128, 134], [156, 122], [158, 142], [138, 160], [114, 156]]), 0.5);
  }
};

export function henHouse(S, x, y, z, turn = 0) {
  const g = gabled(S, x, y + LIFT, z, [[-HALF, 0], [-HALF, EAVE], [0, TOP], [HALF, EAVE], [HALF, 0]], DEEP * 2, '#8fb3a6', '#a34e3a');
  g.rotation.y = turn;
  const add = (m, px, py, pz) => {
      m.position.set(px, py, pz);
      m.castShadow = m.receiveShadow = true;
      g.add(m);
      return m;
    },
    box = (w, h, d, col, ...at) => add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), paper(col)), ...at),
    WOOD = '#a97a4e',
    CREAM = paper('#fcf3e0'),
    BOARDS = ['#9fc3b5', '#93b9ab', '#a9cabd'].map(c => paper(c));

  // the legs and the floor they carry
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.12, LIFT + 0.04, 0.12, '#8a6242', sx * (HALF - 0.1), -(LIFT + 0.04) / 2, sz * (DEEP - 0.08));
  box(HALF * 2 + 0.16, 0.07, DEEP * 2 + 0.22, WOOD, 0, -0.01, 0);

  // boards on the front and the sides, each lapping over the one under it: from the top down, the foot of each a bit out
  const ROW = 0.17;
  const wide = h => (h <= EAVE ? HALF : (HALF * (TOP - h)) / (TOP - EAVE)) + 0.03;
  for (let i = 0; i * ROW < TOP - 0.12; i++) {
    const a = 0.03 + i * ROW,
      b = Math.min(a + ROW + 0.03, TOP - 0.04),
      pts = [[-wide(a), 0], [wide(a), 0]];
    if (a < EAVE && b > EAVE) pts.push([wide(EAVE), EAVE - a]);
    pts.push([wide(b), b - a], [-wide(b), b - a]);
    if (a < EAVE && b > EAVE) pts.push([-wide(EAVE), EAVE - a]);
    add(card(pts, 0.025, BOARDS[i % 3], edgeMat), 0, a, DEEP + 0.075).rotation.x = -0.14;
    if (b < EAVE + 0.05)
      for (const s of [-1, 1]) {
        const m = add(card([[-DEEP, 0], [DEEP, 0], [DEEP, b - a], [-DEEP, b - a]], 0.025, BOARDS[(i + 1) % 3], edgeMat), s * (HALF + 0.075), a, 0);
        m.rotation.order = 'YXZ';
        m.rotation.y = (s * Math.PI) / 2;
        m.rotation.x = -0.14;
      }
  }
  for (const s of [-1, 1]) box(0.09, EAVE - 0.02, 0.05, '#fcf3e0', s * (HALF + 0.01), EAVE / 2, DEEP + 0.13);

  // the roof: four rows of shingles a side, the upper lying over the lower, and a cap along the ridge
  const slope = Math.atan2(TOP - EAVE, HALF),
    OUT = DEEP + 0.24,
    N = 7,
    TILES = ['#c4634c', '#b5563f', '#cb6f56', '#ba5b44'].map(c => paper(c));
  for (const s of [0, 1]) {
    const side = new THREE.Group(),
      fall = new THREE.Group();
    side.position.y = TOP;
    side.rotation.y = s * Math.PI;
    fall.rotation.z = -slope;
    side.add(fall);
    g.add(side);
    for (let i = 0; i < 4; i++) {
      const from = i ? i * 0.27 - 0.02 : -0.23 * Math.tan(slope),
        to = i * 0.27 + 0.31,
        pts = [[from, -OUT], [to, -OUT]],
        w = (2 * OUT) / N;
      for (let k = 0; k < N; k++)
        for (let q = 1; q <= 6; q++) pts.push([to + Math.sin((q / 6) * Math.PI) * 0.075, -OUT + w * (k + q / 6)]);
      pts.push([from, OUT]);
      const m = slab(pts, 0.14 + 0.03 * (3 - i), 0.03, TILES[i], edgeMat);
      m.castShadow = m.receiveShadow = true;
      fall.add(m);
    }
    // (where the two slopes, this far above the roof, meet)
    const ridge = -0.28 * Math.tan(slope);
    const cap = slab([[ridge, -OUT - 0.03], [ridge + 0.18, -OUT - 0.03], [ridge + 0.18, OUT + 0.03], [ridge, OUT + 0.03]], 0.28, 0.035, CREAM, edgeMat);
    cap.castShadow = true;
    fall.add(cap);
  }
  // the cream edge along the gable, under the shingles
  const L = HALF + 0.2,
    fallBy = ((TOP - EAVE) / HALF) * L;
  add(card([[0, 0], [L, -fallBy], [L, -fallBy - 0.2], [0, -0.2], [-L, -fallBy - 0.2], [-L, -fallBy]], 0.035, CREAM, edgeMat), 0, TOP + 0.19, OUT - 0.03);

  // the way in, and two steps up to it between their two cheeks
  const door = partCard(DOOR, 0.98);
  door.position.set(0, 0.03, DEEP + 0.165);
  g.add(door);
  for (const [top, pz] of [[0.24, 0.76], [0.12, 1.0]]) box(0.6, 0.05, 0.25, '#c4935f', 0, top - LIFT - 0.025, pz);
  for (const s of [-1, 1]) {
    const cheek = add(card([[0.58, -LIFT], [1.1, -LIFT], [1.1, 0.08 - LIFT], [0.86, 0.2 - LIFT], [0.58, 0.32 - LIFT]], 0.045, paper('#8a6242'), edgeMat), s * 0.27, 0, 0);
    cheek.rotation.y = -Math.PI / 2;
  }
  // (too low to be solid by themselves)
  S.solid({ x: x + Math.sin(turn) * 0.85, z: z + Math.cos(turn) * 0.85, r: 0.3 });

  const cock = partCard(COCK, 0.52);
  cock.position.set(0, TOP + 0.33, DEEP - 0.1);
  g.add(cock);
  return g;
}
