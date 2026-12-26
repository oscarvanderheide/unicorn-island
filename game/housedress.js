// What makes two plain houses (cottage(), props.js) somebody's own. Everything is on the house itself: nothing stands on the
// ground, and nothing hangs on the girls' door, where letters and bouquets come. All of it is in the house's group, so a tap on it is the
// house's own tap.
//   dressBakery   the meadow's farmhouse, where the cakes are baked: a bread board with a cake on it in the gable, a rolling pin
//                 over the door, and under checked curtains a pie and loaves cooling on the two sills
//   dressHome     the sisters' house: a chain of paper dolls under the eaves, and for each sister a window of her own,
//                 with her colour of shutters and curtains and her soft toy looking out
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
const PX = 220; // the dolls' paper, points to a step
/** seven paper dolls hand in hand, cut from one strip, hung along the two slopes of the gable */
const DOLLS = {
  w: 2.24 * PX,
  h: 1.0 * PX,
  draw(g) {
    const cols = ['#9ED9CF', '#FCF8F1', '#F2C65C', '#BBA6EA', '#F2C65C', '#FCF8F1', '#9ED9CF'],
      // (the crown of doll i, just under the eave)
      at = i => {
        const x = (i - 3) * 0.31;
        return [(x + 1.12) * PX, (2.5 - (2.42 - Math.abs(x) * 0.625)) * PX];
      };
    for (let i = 0; i < 7; i++) {
      const [x, y] = at(i),
        // (the two at the ends hold on to the eave)
        side = d => {
          const [nx, ny] = at(i + d);
          return [(x + nx) / 2, (y + ny) / 2 + 34];
        };
      const arms = [-1, 1].map(d => (i + d < 0 || i + d > 6 ? [x + d * 25, y + 10] : side(d))).map(([ax, ay]) => C(x, y + 32, ax, ay, 5.5));
      piece(g, cols[i], U(...arms, C(x - 7, y + 58, x - 8, y + 70, 5), C(x + 7, y + 58, x + 8, y + 70, 5), CUT([[x - 6, y + 24], [x + 6, y + 24], [x + 19, y + 60], [x - 19, y + 60]]), E(x, y + 14, 13, 13)), 0.6);
      ink(g, 'rgba(90,60,70,.6)', U(E(x - 4.5, y + 14, 1.8, 2.2), E(x + 4.5, y + 14, 1.8, 2.2)));
      ink(g, 'rgba(222,96,130,.8)', heart(x, y + 45, 4.5));
    }
  }
};
/** a soft toy to the waist, looking out over the flowers: a bear, or a rabbit */
const TOY = kind => ({
  w: 130,
  h: 170,
  draw(g) {
    const [fur, pale, bow] = kind === 'bear' ? ['#B98352', '#F1D9B8', '#F4A6C4'] : ['#F6F0FA', '#E3CDEB', '#9B7FD0'];
    if (kind === 'bear') {
      piece(g, fur, U(E(33, 42, 16, 16), E(97, 42, 16, 16)), 0.6);
      ink(g, pale, U(E(33, 42, 8, 8), E(97, 42, 8, 8)));
    } else {
      piece(g, fur, U(E(46, 38, 12, 29, -0.14), E(86, 38, 12, 29, 0.14)), 0.6);
      ink(g, '#F4A6C4', U(E(46, 40, 5, 19, -0.14), E(86, 40, 5, 19, 0.14)));
    }
    piece(g, fur, SM([[34, 162], [32, 118], [65, 102], [98, 118], [96, 162]]), 0.7);
    piece(g, fur, E(65, 78, 42, 35));
    piece(g, pale, E(65, 90, 17, 12), 0.3);
    for (const x of [48, 82]) ink(g, '#33262E', E(x, 74, 4.6, 5.4));
    for (const x of [49.5, 83.5]) ink(g, '#FCF8F1', E(x, 72, 1.5, 1.7));
    ink(g, '#4B3D3D', E(65, 85, 5, 3.6));
    ink(g, 'rgba(240,120,150,.4)', U(E(37, 88, 7, 5), E(93, 88, 7, 5)));
    piece(g, bow, U(CUT([[65, 117], [43, 106], [43, 130]]), CUT([[65, 117], [87, 106], [87, 130]]), E(65, 117, 6, 6)), 0.6);
  }
});
/** one leaf of a pair of shutters, a heart cut out of it */
const SHUTTER = (col, dark) => ({
  w: 80,
  h: 250,
  draw(g) {
    piece(g, col, CUT([[8, 8], [72, 8], [72, 242], [8, 242]]), 0.6);
    for (const y of [16, 150]) ink(g, dark, CUT([[16, y], [64, y], [64, y + 3], [16, y + 3]]));
    for (const y of [97, 231]) ink(g, dark, CUT([[16, y], [64, y], [64, y + 3], [16, y + 3]]));
    ink(g, '#5b4048', heart(40, 57, 15));
    for (const y of [170, 190, 210]) ink(g, dark, CUT([[20, y], [60, y], [60, y + 5], [20, y + 5]]));
  }
});

export function dressHome(house) {
  const { g } = house;
  put(g, DOLLS, 1.0, 0, 1.5, WALL + 0.015, 2);
  for (const [s, kind, col, dark] of [
    [-1, 'bear', '#E77F9F', '#C9607F'],
    [1, 'rabbit', '#B39CE6', '#8F77C6']
  ]) {
    const x = s * WINDOW,
      D = SHUTTER(col, dark),
      cloth = paper(col, { side: THREE.DoubleSide });
    for (const d of [-1, 1]) {
      put(g, D, 0.6, x + d * 0.36, 0.75, WALL + 0.02).scale.x = 0.8;
      // her curtain, drawn aside and tied
      const c = card([[0, 0.23], [-d * 0.17, 0.23], [-d * 0.13, 0.06], [-d * 0.045, -0.04], [-d * 0.08, -0.23], [0, -0.23]], 0.01, cloth);
      c.position.set(x + d * 0.21, 1.05, 0.9);
      g.add(c);
    }
    put(g, TOY(kind), 0.42, x + s * 0.02, 0.82, WALL + 0.05);
  }
}
