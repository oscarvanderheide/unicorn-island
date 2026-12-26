// The fairy's shed at the back of the fair's workshop (docs/islands/regenboog-fair-plan.md, step 8): here she tried to wrap things up herself,
// long before anybody came to help. Open at the front, a bench along the back wall, her paints and her ribbon on the shelf, spare rolls of white paper
// in a crate beside it: the big sheet on the floor came out of there.
//   the parcels    three of them on the bench, each wrapped in a scrap that is far too small. A tap: the paper pops off and what was in it makes its own
//                  sound; a tap on that plays it again. After a while the scrap jumps back on, as badly as before
import { THREE, card, slab, circlePts, paper, whiteEdge } from './kit.js';
import { E, C, S as SM, U, P, piece, ink } from './cut.js';
import { standCard } from './cardfield.js';
import { SPOTS } from './fair.js';

const WALL = '#8db3ab',
  DARK = '#6f978f',
  BEAM = '#c98f5f',
  ROOF = '#d9785f',
  CREAM = '#fbf3e2',
  BOW = '#9a6cc0',
  WIDE = 4.4,
  DEEP = 1.7,
  BENCH = 0.72;
const box = (x0, y0, x1, y1) => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1]
];

/* ---- what is in the parcels, each about 100 x 100 with its foot at the bottom ---- */
const BELL = g => {
    piece(
      g,
      '#e8b63f',
      SM([
        [60, 22],
        [82, 36],
        [88, 74],
        [104, 94],
        [60, 100],
        [16, 94],
        [32, 74],
        [38, 36]
      ])
    );
    piece(g, '#c98f2e', E(60, 102, 12, 9));
    piece(g, '#e8b63f', E(60, 17, 9, 9), 0.6);
    ink(g, 'rgba(255,255,255,.45)', E(46, 56, 5, 17, 0.15));
  },
  HORN = g => {
    piece(g, '#e0a83c', C(14, 40, 78, 66, 7));
    piece(
      g,
      '#f0c04e',
      P([
        [70, 54],
        [112, 34],
        [106, 106],
        [68, 76]
      ])
    );
    piece(g, '#c98f2e', E(109, 70, 8, 37, 0.08), 0.6);
    piece(g, '#e07a6a', U(E(36, 62, 15, 12), E(52, 70, 15, 12)), 0.5);
  },
  BALL = g => {
    piece(g, '#ee7f8f', E(60, 66, 44, 44));
    piece(
      g,
      '#fbf3e2',
      SM([
        [46, 24],
        [74, 24],
        [82, 66],
        [74, 108],
        [46, 108],
        [54, 66]
      ]),
      0.3
    );
    piece(g, '#8fc3e0', E(60, 26, 9, 5), 0.4);
    ink(g, 'rgba(255,255,255,.4)', E(34, 48, 6, 11, 0.5));
  };
/** wrapped as only the fairy can: a scrap round the middle, a crooked bow, and the rest sticks out */
const scrap = (what, pts, [bx, by, a]) => ({
  w: 124,
  h: 116,
  draw(g) {
    what(g);
    piece(g, '#fdfaf3', P(pts));
    ink(g, 'rgba(150,120,90,.28)', C(bx, by, pts[1][0] - 8, pts[1][1] + 6, 1.6));
    ink(g, 'rgba(150,120,90,.28)', C(bx, by, pts[4][0] + 6, pts[4][1] - 6, 1.6));
    g.save();
    g.translate(bx, by);
    g.rotate(a);
    piece(g, BOW, U(E(-13, -3, 14, 8, 0.4), E(13, -3, 14, 8, -0.4)), 0.6);
    piece(g, BOW, E(0, 0, 6, 6), 0.5);
    g.restore();
  }
});
const bare = what => ({
  w: 124,
  h: 116,
  draw(g) {
    what(g);
    piece(
      g,
      '#fdfaf3',
      P([
        [6, 112],
        [16, 100],
        [30, 108],
        [44, 101],
        [52, 113]
      ]),
      0.4
    );
  }
});
const PARCELS = [
  {
    what: BELL,
    x: -1.25,
    size: 0.62,
    sound: 'bell',
    pts: [
      [24, 58],
      [58, 50],
      [96, 62],
      [100, 90],
      [62, 98],
      [18, 88]
    ],
    bow: [60, 58, -0.25]
  },
  {
    what: HORN,
    x: -0.15,
    size: 0.6,
    sound: 'toot',
    pts: [
      [34, 36],
      [66, 44],
      [88, 40],
      [90, 90],
      [58, 92],
      [30, 80]
    ],
    bow: [62, 46, 0.3]
  },
  {
    what: BALL,
    x: 0.95,
    size: 0.66,
    sound: 'boing',
    pts: [
      [22, 40],
      [52, 48],
      [90, 34],
      [104, 78],
      [66, 90],
      [18, 82]
    ],
    bow: [58, 50, -0.15]
  }
];
/** a pot of paint on the shelf, a drip down its side */
const pot = col => ({
  w: 80,
  h: 84,
  draw(g) {
    piece(
      g,
      '#d3dade',
      P([
        [14, 20],
        [66, 20],
        [62, 78],
        [18, 78]
      ])
    );
    piece(g, col, U(E(40, 20, 28, 10), C(52, 22, 52, 46, 6)), 0.5);
  }
});
/** her purple ribbon on its reel, the end hanging down */
const reel = {
  w: 90,
  h: 100,
  draw(g) {
    piece(g, BOW, C(62, 52, 72, 92, 5));
    piece(g, BEAM, E(42, 44, 36, 36));
    piece(g, BOW, E(42, 44, 28, 28), 0.5);
    piece(g, BEAM, E(42, 44, 9, 9), 0.5);
  }
};

export function shed(S) {
  const { sfx, root } = S,
    [X, Z] = SPOTS.shed,
    [ox, oz] = S.at([0, 0]);
  const house = new THREE.Group();
  house.position.set(X, 0, Z);
  root.add(house);
  const put = (pts, col, x, y, z, turn = 0, t = 0.07) => {
    const m = card(pts, t, paper(col), whiteEdge);
    m.position.set(x, y, z);
    m.rotation.y = turn;
    house.add(m);
    return m;
  };
  const W = WIDE / 2,
    BACK = -DEEP / 2,
    FRONT = DEEP / 2;
  // boards, each its own strip, not quite of one height or one colour
  const n = 9;
  for (let i = 0; i < n; i++) {
    const w = WIDE / n;
    put(box(-w / 2 + 0.012, 0, w / 2 - 0.012, 2.72 + (i % 3) * 0.02), i % 2 ? WALL : '#97bcb3', -W + w * (i + 0.5), 0, BACK);
  }
  for (const s of [-1, 1])
    put(
      [
        [-DEEP / 2, 0],
        [DEEP / 2, 0],
        [DEEP / 2, 2.38],
        [-DEEP / 2, 2.72]
      ],
      DARK,
      s * W,
      0,
      0,
      -Math.PI / 2
    );
  for (const s of [-1, 1]) put(box(-0.09, 0, 0.09, 2.48), BEAM, s * W, 0, FRONT + 0.02);
  // the roof: strips of card left over from the fronts, sloping down to us, scalloped along the edge
  const roof = new THREE.Group();
  roof.position.set(0, 2.8, BACK - 0.1);
  roof.rotation.x = 0.2;
  for (let i = 0; i < 6; i++) {
    const w = (WIDE + 0.5) / 6,
      x = -(WIDE + 0.5) / 2 + w * i;
    roof.add(slab(box(x, 0, x + w - 0.015, DEEP + 0.42), 0.07 + (i % 2) * 0.015, 0.06, paper([ROOF, CREAM][i % 2]), whiteEdge));
  }
  house.add(roof);
  // her sign: a purple bow, as on every parcel she dreams of
  const sign = new THREE.Group();
  sign.position.set(0, 2.52, FRONT + 0.36);
  for (const s of [-1, 1])
    sign.add(
      card(
        [
          [0, 0.06],
          [s * 0.34, 0.24],
          [s * 0.5, 0.1],
          [s * 0.46, -0.14],
          [s * 0.3, -0.2],
          [0, -0.06]
        ],
        0.05,
        paper(BOW),
        whiteEdge
      )
    );
  const knot = card(circlePts(0.12, 5, 14), 0.06, paper('#b48ad4'), whiteEdge);
  knot.position.z = 0.04;
  sign.add(knot);
  house.add(sign);
  // the bench
  const top = slab(box(-W + 0.12, BACK + 0.08, W - 0.12, BACK + 0.92), BENCH, 0.09, paper(BEAM), whiteEdge);
  house.add(top);
  for (const x of [-1.8, -0.6, 0.6, 1.8]) put(box(-0.07, 0, 0.07, BENCH - 0.08), '#b27a4d', x, 0, BACK + 0.84);
  // the shelf, over it
  house.add(slab(box(-W + 0.3, BACK + 0.03, W - 0.3, BACK + 0.36), 1.5, 0.06, paper(BEAM), whiteEdge));
  [
    [pot('#f2d86b'), -1.55, 0.36],
    [pot('#8fc3e0'), -1.12, 0.36],
    [pot('#e98f8f'), -0.66, 0.36],
    [reel, 0.45, 0.46],
    [reel, 1.05, 0.4],
    [pot('#8fcf7a'), 1.6, 0.36]
  ].forEach(([d, x, h]) => {
    const m = standCard(d, h, 2);
    m.position.set(x, 1.5, BACK + 0.22);
    house.add(m);
  });
  // the crate with spare rolls beside it
  {
    const x = W + 0.62,
      z = 0.2;
    for (const [dx, dz, h, a] of [
      [-0.2, -0.1, 1.7, 0.08],
      [0.12, -0.14, 1.95, -0.05],
      [0.24, 0.06, 1.55, -0.12]
    ]) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, h, 10), [paper('#fbf8f0'), whiteEdge, whiteEdge]);
      m.castShadow = true;
      m.position.set(x + dx, h / 2, z + dz);
      m.rotation.z = a;
      house.add(m);
    }
    for (let i = 0; i < 3; i++) put(box(-0.5, 0, 0.5, 0.2), i % 2 ? '#d6a271' : BEAM, x, 0.02 + i * 0.23, z + 0.32);
    for (const s of [-1, 1]) put(box(-0.32, 0, 0.32, 0.68), '#b27a4d', x + s * 0.5, 0, z, Math.PI / 2);
  }

  /* ---- the parcels ---- */
  const list = PARCELS.map((p, i) => {
    const g = new THREE.Group(),
      shut = standCard(scrap(p.what, p.pts, p.bow), p.size, 2.4),
      open = standCard(bare(p.what), p.size, 2.4);
    open.visible = false;
    g.userData.live = g.userData.tapWhenVisible = g.userData.walkIn = true;
    g.position.set(X + p.x, BENCH, Z + BACK + 0.56);
    g.add(shut, open);
    root.add(g);
    const q = { p, g, shut, open, wob: 0, hop: 0, left: 0 };
    S.tap(
      g,
      () => {
        const [x, y, z] = [ox + X + p.x, BENCH + 0.4, oz + Z + BACK + 0.7];
        if (!q.left) {
          sfx.pop();
          S.confetti(x, y, z, ['#fdfaf3', '#fdfaf3', BOW], 14, undefined, 2.6);
          setTimeout(() => sfx[p.sound](), 180);
        } else sfx[p.sound]();
        q.left = 9;
        q.hop = 1;
        q.wob = 1;
      },
      'prutspakje' + i
    );
    return q;
  });
  return {
    step(dt, time) {
      for (const [i, q] of list.entries()) {
        if (q.left && (q.left = Math.max(0, q.left - dt)) === 0) {
          // (the scrap is back on, and fits no better)
          q.wob = 0.8;
          if (S.where() === 'regenboog' && Math.hypot(S.girl.x - ox - X, S.girl.z - oz - Z) < 7) sfx.fwoop();
        }
        q.open.visible = q.left > 0;
        q.shut.visible = !q.open.visible;
        q.wob *= Math.exp(-dt * 2.4);
        q.hop = Math.max(0, q.hop - dt * 2.4);
        // (now and then one of them stirs: there is something in it)
        const stir = q.left ? 0 : Math.max(0, Math.sin(time * 0.9 + i * 2.1) - 0.93) * 1.6;
        q.g.rotation.z = Math.sin(time * 17) * (q.wob * 0.16 + stir);
        q.g.position.y = BENCH + Math.sin(q.hop * Math.PI) * 0.22;
      }
    },
    state: () => ({ open: list.filter(q => q.left > 0).length })
  };
}
