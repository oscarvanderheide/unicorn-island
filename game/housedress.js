// What makes plain houses (cottage() and shop(), props.js) somebody's own. Everything is on the house itself: nothing stands on the
// ground, and nothing hangs on the girls' door, where letters and bouquets come. All of it is in the house's group, so a tap on it is the
// house's own tap.
//   dressBakery   the meadow's farmhouse, where the cakes are baked: a bread board with a cake on it in the gable, a rolling pin
//                 over the door, and under checked curtains a pie and loaves cooling on the two sills
//   dressHome     the sisters' house: a white scalloped edge along the roof with a heart at the top, and for each sister a window
//                 with dotted curtains and flowers in her colour, pink and lilac
//   dressShop     the clothes shop on the village square: its roof is plump like a bonnet, three rows of scalloped lilac paper over each
//                 other, with a ribbon along the eaves and a bow in front; drapes and
//                 light paper behind the clothes in the window; a hem with stitches along the foot
import { THREE, paper, card, edgeMat } from './kit.js';
import { E, C, U, P as CUT, S as SM, piece, ink, line } from './cut.js';
import { standCard } from './cardfield.js';

const WALL = 0.935, // the front wall's face, in the house's own measure
  WINDOW = 0.78; // the middle of a front window, left and right of the door

/** a drawing standing or hanging before the front: (x, y) the middle of its foot */
const put = (g, D, height, x, y, z, res) => {
  const m = standCard(D, height, res);
  m.position.set(x, y, z);
  g.add(m);
  return m;
};
const heart = (x, y, r) =>
  SM([
    [x, y - r * 0.55],
    [x + r * 0.55, y - r * 1.25],
    [x + r * 1.3, y - r * 0.5],
    [x + r * 0.75, y + r * 0.45],
    [x, y + r * 1.25],
    [x, y + r * 1.25],
    [x - r * 0.75, y + r * 0.45],
    [x - r * 1.3, y - r * 0.5],
    [x - r * 0.55, y - r * 1.25]
  ]);

/* ---------- where the cakes are baked ---------- */
/** a bread board, hung up by its handle, with a cake cut from paper on it */
const BOARD = {
  w: 190,
  h: 250,
  draw(g) {
    piece(g, '#B98A56', U(C(95, 26, 95, 80, 17), E(48, 98, 32, 32), E(142, 98, 32, 32), E(48, 208, 32, 32), E(142, 208, 32, 32), CUT([[16, 98], [174, 98], [174, 208], [16, 208]]), CUT([[48, 66], [142, 66], [142, 240], [48, 240]])));
    ink(g, '#7A5A3E', E(95, 27, 7, 7));
    for (const [y, a, b] of [[88, 40, 90], [222, 70, 150], [104, 130, 162]]) line(g, 'rgba(122,90,62,.35)', 2.5, [[a, y], [b, y]]);
    // the cake: two layers, pink icing running down, a cherry
    piece(g, '#FCF8F1', E(95, 206, 66, 10), 0.7);
    piece(g, '#F3D9A0', CUT([[42, 160], [148, 160], [148, 204], [42, 204]]), 0.8);
    ink(g, '#E8879F', CUT([[42, 180], [148, 180], [148, 187], [42, 187]]));
    piece(g, '#F4A6C4', U(CUT([[40, 152], [150, 152], [150, 166], [40, 166]]), C(48, 160, 48, 174, 7), C(76, 160, 76, 170, 8), C(108, 160, 108, 176, 8), C(142, 160, 142, 171, 7)), 0.6);
    piece(g, '#F3D9A0', CUT([[62, 122], [128, 122], [128, 153], [62, 153]]), 0.7);
    piece(g, '#FCF8F1', U(CUT([[60, 114], [130, 114], [130, 127], [60, 127]]), C(68, 122, 68, 136, 7), C(95, 122, 95, 132, 8), C(122, 122, 122, 137, 7)), 0.6);
    line(g, '#7A5A3E', 3, [[97, 98], [105, 84]]);
    piece(g, '#D9575F', E(95, 104, 12, 11), 0.7);
    ink(g, 'rgba(255,255,255,.6)', E(91, 100, 3, 2.4));
  }
};
const PIN = {
  w: 330,
  h: 60,
  draw(g) {
    piece(g, '#C4574F', U(C(20, 30, 60, 30, 9, 7), C(310, 30, 270, 30, 9, 7)), 0.6);
    piece(g, '#D9A86C', U(CUT([[58, 12], [272, 12], [272, 48], [58, 48]]), E(58, 30, 7, 18), E(272, 30, 7, 18)));
    ink(g, 'rgba(255,240,210,.45)', CUT([[62, 17], [268, 17], [268, 23], [62, 23]]));
    line(g, 'rgba(122,90,62,.35)', 2.5, [[90, 38], [170, 38]]);
    line(g, 'rgba(122,90,62,.35)', 2.5, [[196, 33], [246, 33]]);
  }
};
/** a pie with a lattice of dough, cherries under it */
const PIE = {
  w: 190,
  h: 90,
  draw(g) {
    piece(g, '#8FB3C9', CUT([[30, 52], [160, 52], [144, 80], [46, 80]]), 0.7);
    piece(g, '#D99B4E', E(95, 48, 80, 21));
    piece(g, '#B8434F', E(95, 44, 64, 15), 0.3);
    for (const x of [54, 82, 110, 138]) line(g, '#F0C27A', 8, [[x - 9, 60], [x + 9, 28]]);
    for (const y of [37, 50]) line(g, '#F0C27A', 7, [[30, y], [160, y]]);
  }
};
/** two loaves leaning on each other, and a round one before them */
const LOAVES = {
  w: 190,
  h: 104,
  draw(g) {
    for (const [x, y, rx, ry, a, c] of [[66, 56, 48, 24, -0.32, '#C98544'], [126, 56, 46, 24, 0.3, '#D99B4E']]) {
      piece(g, c, E(x, y, rx, ry, a));
      for (const k of [-0.5, 0, 0.5]) {
        const mx = x + Math.cos(a) * rx * k,
          my = y + Math.sin(a) * rx * k;
        line(g, '#F6DDAE', 6, [[mx - 5, my + 9], [mx + 6, my - 11]]);
      }
    }
    piece(g, '#E0A85C', E(96, 74, 36, 21));
    line(g, '#F6DDAE', 6, [[80, 72], [112, 72]]);
    line(g, '#F6DDAE', 6, [[96, 60], [96, 86]]);
  }
};
/** a short curtain along the top of a window, red checks on cream */
const CHECKS = {
  w: 190,
  h: 72,
  draw(g) {
    piece(g, '#FCF8F1', U(CUT([[8, 8], [182, 8], [182, 44], [8, 44]]), ...[0, 1, 2, 3].map(i => E(29.75 + i * 43.5, 44, 21.75, 18))), 0.5);
    for (let i = 0; i < 6; i++) ink(g, 'rgba(208,72,72,.55)', CUT([[14 + i * 29, 8], [28 + i * 29, 8], [28 + i * 29, 64], [14 + i * 29, 64]]));
    for (const y of [14, 40]) ink(g, 'rgba(208,72,72,.55)', CUT([[8, y], [182, y], [182, y + 13], [8, y + 13]]));
  }
};

/** `house` the cottage (made with boxes: false) */
export function dressBakery(house) {
  const { g } = house;
  put(g, BOARD, 0.86, 0, 1.56, WALL + 0.03);
  put(g, PIN, 0.17, 0, 1.33, WALL + 0.04);
  const wood = paper('#8d6a48');
  for (const s of [-1, 1]) {
    // the sill: a board on two little brackets
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.05, 0.2), [edgeMat, edgeMat, paper('#a97a4e'), edgeMat, wood, edgeMat]);
    board.position.set(s * WINDOW, 0.75, WALL + 0.1);
    board.castShadow = true;
    g.add(board);
    for (const d of [-1, 1]) {
      const b = card([[-0.03, 0], [0.03, 0], [0.03, 0.1], [-0.03, 0.1]], 0.1, wood);
      b.position.set(s * WINDOW + d * 0.22, 0.63, WALL + 0.02);
      g.add(b);
    }
    put(g, CHECKS, 0.16, s * WINDOW, 1.13, 0.895);
  }
  put(g, PIE, 0.26, -WINDOW, 0.77, WALL + 0.13);
  put(g, LOAVES, 0.3, WINDOW, 0.77, WALL + 0.13);
}

/* ---------- where two sisters live ---------- */
/** a pair of dotted curtains, drawn aside and tied, the size of a window */
const DOTTED = (col, dot) => ({
  w: 190,
  h: 208,
  draw(g) {
    for (const s of [-1, 1]) {
      const at = pts => pts.map(([x, y]) => [95 + s * x, y]);
      piece(g, col, SM(at([[4, 4], [92, 4], [92, 4], [92, 204], [92, 204], [58, 204], [64, 168], [76, 138], [48, 104], [14, 60], [4, 30]])), 0.6);
      ink(g, dot, U(...at([[24, 24], [50, 30], [76, 22], [36, 54], [64, 58], [84, 46], [56, 86], [80, 84], [74, 108], [82, 162], [70, 184]]).map(([x, y]) => E(x, y, 5, 5))));
      piece(g, dot, CUT(at([[92, 130], [68, 134], [68, 145], [92, 142]])), 0.4);
    }
  }
});
/** what grows in a window box: leaves close together, five flowers with petals over them */
const BOXFUL = cols => ({
  w: 260,
  h: 124,
  draw(g) {
    const at = [[38, 56], [84, 42], [130, 58], [176, 40], [222, 55]];
    piece(g, '#6F9462', U(...[30, 62, 96, 130, 164, 198, 230].map((x, i) => E(x, 94, 22, i % 2 ? 26 : 21))), 0.6);
    piece(g, '#88AA72', U(...[46, 80, 112, 148, 182, 214].map((x, i) => E(x, 100, 11, 22, i % 2 ? 0.45 : -0.45))), 0.5);
    at.forEach(([x, y], i) => {
      piece(g, '#6F9462', C(x, y + 8, x, y + 44, 3.5), 0.3);
      piece(g, cols[i % cols.length], U(...[0, 1, 2, 3, 4].map(k => E(x + Math.sin(k * 1.257) * 13, y - Math.cos(k * 1.257) * 13, 11, 11))), 0.7);
      piece(g, '#F2C65C', E(x, y, 7, 7), 0.4);
    });
  }
});

/** `house` the cottage (made with boxes: false) */
export function dressHome(house) {
  const { g } = house,
    cream = paper('#F4ECDC');
  // the edge of the roof: a strip of white card cut in scallops along each slope, a heart where they meet
  const N = 9,
    LONG = 1.63,
    edge = [[LONG / 2, 0.04], [-LONG / 2, 0.04]];
  for (let i = 0; i < N; i++)
    for (let k = i ? 1 : 0; k <= 6; k++) {
      const a = (k / 6) * Math.PI,
        r = LONG / N / 2;
      edge.push([-LONG / 2 + r * (2 * i + 1) - Math.cos(a) * r, -0.045 - Math.sin(a) * r * 0.9]);
    }
  for (const s of [-1, 1]) {
    const strip = card(edge, 0.02, cream);
    strip.position.set(s * 0.64, 2.195, 1.115 + (s > 0 ? 0.004 : 0));
    strip.rotation.z = -s * Math.atan2(0.85, 1.38);
    g.add(strip);
  }
  put(g, { w: 120, h: 112, draw: q => piece(q, '#D9657F', heart(60, 52, 34)) }, 0.36, 0, 2.33, 1.15);
  // each sister her own window: her colour of curtains and flowers
  for (const [s, col, dot, flowers] of [
    [-1, '#F08FB0', '#FCF8F1', ['#F4A6C4', '#FCF8F1', '#E8708F']],
    [1, '#B39CE6', '#FCF8F1', ['#BBA6EA', '#FCF8F1', '#8F77C6']]
  ]) {
    put(g, DOTTED(col, dot), 0.46, s * WINDOW, 0.82, 0.895);
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.15, 0.16), [edgeMat, edgeMat, paper('#7a5a3e'), edgeMat, cream, edgeMat]);
    box.position.set(s * WINDOW, 0.71, WALL + 0.08);
    box.castShadow = true;
    g.add(box);
    put(g, BOXFUL(flowers), 0.29, s * WINDOW, 0.74, WALL + 0.09);
  }
}

/* ---------- where clothes are sold ---------- */
const RIBBON = '#E88DA6',
  RIBBON2 = '#CF6F8C';
/** the bow on the eaves: two loops, two short tails to the sides, the knot */
const BOW = {
  w: 260,
  h: 150,
  draw(g) {
    for (const s of [-1, 1]) {
      const at = pts => pts.map(([x, y]) => [130 + s * x, y]);
      piece(g, RIBBON2, CUT(at([[4, 82], [22, 72], [84, 112], [62, 118], [58, 138], [12, 104]])), 0.6);
      piece(g, RIBBON, SM(at([[2, 72], [40, 26], [88, 12], [114, 40], [108, 84], [70, 100], [30, 90]])));
      ink(g, RIBBON2, SM(at([[22, 70], [52, 46], [84, 38], [94, 54], [82, 74], [52, 78]])));
    }
    piece(g, '#F4B3C6', SM([[108, 54], [130, 48], [152, 54], [156, 76], [150, 98], [130, 102], [110, 98], [104, 76]]), 0.7);
  }
};
/** one drape of the shop window, gathered to the left with a tie */
const DRAPE = {
  w: 80,
  h: 250,
  draw(g) {
    piece(g, '#9A82D0', SM([[8, 6], [72, 6], [72, 6], [62, 70], [34, 138], [46, 190], [50, 244], [50, 244], [8, 244], [8, 244]]), 0.6);
    for (const pts of [[[30, 14], [22, 130]], [[50, 14], [28, 128]], [[24, 152], [30, 236]]]) line(g, 'rgba(90,66,140,.35)', 4, pts);
    piece(g, '#F2C65C', CUT([[8, 133], [42, 133], [42, 146], [8, 146]]), 0.4);
  }
};

/** `it` the shop (props.js). Its front is at z = 1, its door 1.0 right of the middle; the awning hides the wall above 1.5 */
export function dressShop({ g }) {
  const cream = paper('#FBF5EA'),
    block = (w, h, d, m, x, y, z) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
      b.position.set(x, y, z);
      b.castShadow = b.receiveShadow = true;
      g.add(b);
    };
  // the eaves: a rim round the roof (4.0 by 2.3, its middle at z = -0.05), a ribbon round that, the bow in front
  const lid = paper('#C9B8EC'),
    ribbon = paper(RIBBON);
  block(4.08, 0.19, 0.04, lid, 0, 2.337, 1.12);
  for (const s of [-1, 1]) {
    block(0.04, 0.19, 2.3, lid, s * 2.02, 2.337, -0.05);
    block(0.02, 0.08, 2.36, ribbon, s * 2.05, 2.335, -0.04);
  }
  block(4.12, 0.08, 0.02, ribbon, 0, 2.335, 1.15);
  put(g, BOW, 0.56, 0, 2.2, 1.19);
  // the roof itself: each row leans in further than the one below and hangs a little over it, so its scallops lie on top.
  // [half as wide, half as deep, how high above the eaves] where a row begins and the next one takes over
  const ROWS = [[2.0, 1.13, 0], [1.88, 0.95, 0.32], [1.64, 0.62, 0.56], [1.3, 0.24, 0.68]];
  for (let i = 0; i < 3; i++) {
    const [w0, d0, y0] = ROWS[i],
      [w1, d1, y1] = ROWS[i + 1],
      tile = paper(['#B09ADB', '#C9B8EC', '#B9A5E0'][i]);
    // (front, back, and the two ends: how wide it is below and above, how far out it stands below and above)
    for (const [turn, a0, a1, o0, o1] of [[0, w0, w1, d0, d1], [Math.PI, w0, w1, d0, d1], [Math.PI / 2, d0, d1, w0, w1], [-Math.PI / 2, d0, d1, w0, w1]]) {
      const n = Math.max(2, Math.round((a0 * 2) / 0.33)),
        q = a0 / n,
        up = Math.hypot(o0 - o1, y1 - y0),
        pts = [[a1, up], [-a1, up], [-a0, 0]];
      for (let k = 0; k < n; k++)
        for (let j = 1; j <= 6; j++) {
          const t = (j / 6) * Math.PI;
          pts.push([-a0 + q * (2 * k + 1) - Math.cos(t) * q, i ? -Math.sin(t) * 0.11 : 0]);
        }
      const side = new THREE.Group(),
        sheet = card(pts, 0.03, tile);
      sheet.position.set(0, y0, o0);
      sheet.rotation.x = -Math.atan2(o0 - o1, y1 - y0);
      side.add(sheet);
      side.rotation.y = turn;
      side.position.set(0, 2.42, -0.05);
      g.add(side);
    }
  }
  block(2.68, 0.06, 0.56, paper('#9A82D0'), 0, 3.11, -0.05);
  // the window: light paper behind the clothes, a drape on each side
  block(2.0, 1.7, 0.03, paper('#BFE3DA', { extra: { emissive: '#BFE3DA', emissiveIntensity: 0.3 } }), -0.8, 1.15, 0.5);
  for (const s of [-1, 1]) put(g, DRAPE, 1.22, -0.85 + s * 0.57, 0.57, 0.87).scale.x = -s;
  // round the door the same white frame as round the window
  const frame = card([[0.61, 0.11], [0.61, 1.57], [1.39, 1.57], [1.39, 0.11], [1.32, 0.11], [1.32, 1.5], [0.68, 1.5], [0.68, 0.11]], 0.03, cream, cream);
  frame.position.z = 1.035;
  g.add(frame);
  // (the wall between them stays bare: clothes hang inside, not out on the street)
  // the hem along the foot: a strip cut with pinking shears, its stitches the white card that lies under it
  for (const [a, b] of [[-1.8, 0.59], [1.41, 1.8]]) {
    const n = Math.round((b - a) / 0.12),
      w = (b - a) / n,
      zig = [[b, 0.1], [a, 0.1]].reverse(),
      top = [];
    for (let i = n; i >= 0; i--) {
      top.push([a + i * w, 0.33]);
      if (i) top.push([a + (i - 0.5) * w, 0.39]);
    }
    const holes = [];
    for (let i = 0; i < n; i++) {
      const x = a + (i + 0.5) * w;
      holes.push([[x - 0.035, 0.265], [x - 0.035, 0.285], [x + 0.035, 0.285], [x + 0.035, 0.265]]);
    }
    const under = card([[a, 0.1], [b, 0.1], [b, 0.32], [a, 0.32]], 0.02, cream),
      hem = card([...zig, ...top], 0.02, paper('#EBA9BD'), edgeMat, holes);
    under.position.z = 1.015;
    hem.position.z = 1.037;
    g.add(under, hem);
  }
}
