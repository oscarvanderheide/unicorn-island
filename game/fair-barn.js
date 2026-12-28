// The barn the fair's workshop stands in (docs/islands/regenboog-street.md, "The workshop as a paper barn"): the floor of long boards, three dark walls,
// what hangs and stands along them, the one big lamp. The south side is open; the one door is on the left (BARNDOOR in fair.js). The giant roll in the middle
// of the back wall belongs to the snapper (fair-snapper.js). What she makes here: fair-workshop.js.
//   the buckets    eight colours, on the bench and the shelf over it. A tap on one: it comes down, pours itself out into the puddle on the floor (fair-puddles.js), and flies back
//   the parcels    on the fairy's shelf above them: here she tried to wrap things up herself, long before anybody came to help. Three of them, each in a
//                  scrap that is far too small. A tap: the paper pops off and what was in it makes its own sound; a tap on that plays it again. After a
//                  while the scrap jumps back on, as badly as before
//   coloured rolls in their rack on the right. A tap: a length of its paper rolls out like a tongue, and her sheet is of that paper
import { THREE, card, slab, blob, circlePts, paper, whiteEdge, rng } from './kit.js';
import { E, C, S as SM, U, P, piece, ink } from './cut.js';
import { partCard } from './cardfield.js';
import { LINES, SPOTS, PAPERS, BARNDOOR } from './fair.js';
import { PUDDLE, COLOURS } from './fair-puddles.js';

const WALLS = ['#3f6f74', '#457a7e'],
  BEAM = '#8a5a3c',
  WOOD = '#c98f5f',
  BOARDS = ['#a9774c', '#9c6b43', '#b28153'],
  CREAM = '#fbf3e2',
  BOW = '#9a6cc0',
  GOLD = '#f0c04e',
  SPLASH = ['#e8798f', '#86bfe2', '#f0c04e', '#7fcabb', '#b79be3', '#ee9a5c'],
  HIGH = 5.6,
  CAN = 0.76, // a bucket's height
  OUT = 0.5, // it takes so long to come down off its shelf (and to fly back), pours from POUR on, and is empty at BACK
  POUR = 0.55,
  BACK = 1.15,
  WIDE = 4.1, // the bench
  BENCH = 0.72;
// (not a hair higher: the puddles and her prints lie on it)
const FLOOR = 0.0165,
  SPOT = 0.0175;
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
/** a bucket of paint, full to the brim, a drip down its side and its handle hanging */
const soft = k => ((k = Math.max(0, Math.min(1, k))), k * k * (3 - 2 * k));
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
    piece(g, col, U(E(40, 20, 28, 10), C(52, 22, 52, 50, 7), C(30, 22, 30, 36, 6)), 0.5);
    ink(g, '#8b979e', C(15, 26, 40, 60, 1.6));
    ink(g, '#8b979e', C(40, 60, 65, 26, 1.6));
  }
});
/** her purple ribbon on its reel, the end hanging down */
const reel = {
  w: 90,
  h: 100,
  draw(g) {
    piece(g, BOW, C(62, 52, 72, 92, 5));
    piece(g, WOOD, E(42, 44, 36, 36));
    piece(g, BOW, E(42, 44, 28, 28), 0.5);
    piece(g, WOOD, E(42, 44, 9, 9), 0.5);
  }
};

export function barn(S, fair, choose, poured) {
  const { sfx, root } = S,
    { x0, x1, z: ZB, east, front } = LINES.barn,
    [X, Z] = SPOTS.bench,
    MID = SPOTS.sheet[0], // the giant roll, the sheet and the lamp over it
    [ox, oz] = S.at([0, 0]);
  const put = (g, pts, col, x, y, z, t = 0.07) => {
    const m = card(pts, t, paper(col), whiteEdge);
    m.position.set(x, y, z);
    g.add(m);
    return m;
  };

  /* ---------------- the floor ---------------- */
  const floor = new THREE.Group();
  floor.add(slab(box(x0 - 0.12, ZB - 0.15, x1 + 0.4, front + 0.1), 0.013, 0.012, paper('#5b3f38'), whiteEdge));
  for (let x = x0 - 0.1, i = 0; x < x1 + 0.3; x += 0.9, i++)
    floor.add(slab(box(x, ZB - 0.1, Math.min(x + 0.86, x1 + 0.4), front), FLOOR, 0.01, paper(BOARDS[(i * 2 + (i >> 2)) % 3]), paper('#5b3f38')));
  {
    // old paint, wherever it was dropped: beside the puddles and the sheet, none over another
    const R = rng(21),
      lies = [];
    for (let i = 0; i < 90 && lies.length < 17; i++) {
      const x = x0 + 0.6 + R() * (x1 - x0 - 1),
        z = ZB + 1.6 + R() * (front - ZB - 2.3),
        q = 0.12 + R() * 0.28;
      if (Math.hypot(x - PUDDLE.x, z - PUDDLE.z) < 2.1 || (Math.abs(x - MID) < 3.5 && Math.abs(z - 15) < 3.9 - q)) continue;
      if (lies.some(p => Math.hypot(p[0] - x, p[1] - z) < 1.1)) continue;
      lies.push([x, z]);
      const col = paper(SPLASH[lies.length % 6]);
      floor.add(slab(blob(x, z, q, q * 0.8, i + 4, 18, 0.16), SPOT, 0.008, col, col));
    }
  }

  // long tubes of paper lie along the open sides, end to end: here the workshop stops
  const tube = (x, z, long, turn, col, i) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, long, 14), paper(col));
    m.rotation.set(0, turn + [0.012, -0.015, 0.008, -0.01][i % 4], Math.PI / 2);
    m.position.set(x, 0.165, z);
    m.castShadow = m.receiveShadow = true;
    floor.add(m);
    // (hollow: a dark end)
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, long + 0.02, 12), paper('#5b3f38'));
    hole.rotation.copy(m.rotation);
    hole.position.copy(m.position);
    floor.add(hole);
  };
  [CREAM, '#e8798f', CREAM, '#86bfe2', '#f0c04e'].forEach((c, i) => tube(x0 + 1.55 + i * 2.95, front - 0.12, 2.8, 0, c, i));
  tube(x1 + 0.1, (east + front) / 2 + 0.1, front - east - 0.6, Math.PI / 2, '#7fcabb', 1);

  /* ---------------- the walls: upright boards between brown posts, no roof ---------------- */
  const walls = new THREE.Group();
  const wall = (x, z, turn, long) => {
    const g = new THREE.Group(),
      n = Math.round(long / 0.75),
      w = long / n;
    g.position.set(x, 0, z);
    g.rotation.y = turn;
    for (let i = 0; i < n; i++) put(g, box(i * w, 0, (i + 1) * w - 0.03, HIGH), WALLS[i % 2], 0, 0, 0, 0.1);
    walls.add(g);
  };
  wall(9.4, ZB, 0, x1 - 9.4);
  wall(x1 + 0.05, ZB, -Math.PI / 2, east - ZB);
  for (const x of [9.36, MID + 3.15, x1]) put(walls, box(-0.17, 0, 0.17, HIGH + 0.1), BEAM, x, 0, ZB + 0.2, 0.26);
  put(walls, box(-0.15, 0, 0.15, HIGH + 0.1), BEAM, x1 + 0.05, 0, east, 0.3);
  put(walls, box(x0, 0, x1, 0.34), BEAM, 0, HIGH - 0.3, ZB + 0.3, 0.3);

  /* ---- left, before them: the same boards on, turned a little towards us, and in them the one door. Wide, high and always
     open: she is to be seen through it all the way to the alley ---- */
  const D = BARNDOOR,
    HALF = D.wide / 2,
    LOWER = 4.6,
    WAIST = 0.95,
    OPEN = 14.2;
  /** the thin alley (LANE in fair.js): the workshop's long side on the right, low at its far half, the backs of the houses on the left, low where the picture looks in from, and at the far end a little
   *  door. Behind it, under the open sky, she turns the corner to the workshop's own doorway */
  function alley(along, e, f) {
    const g = new THREE.Group(),
      W = 4.95,
      R = 6.5,
      Z = 7.1;
    along(f[0], f[1], R, f[1] + 0.25, WAIST);
    // (no higher than her waist, as far as the picture has to look over it: she is never behind anything)
    along(R, f[1] + 0.25, R, OPEN, WAIST);
    along(R, OPEN, R, front);
    along(e[0], e[1], 9.5, ZB);
    const plain = (xa, za, xb, zb, h, col, y = 0) => {
      const q = new THREE.Group(),
        long = Math.hypot(xb - xa, zb - za);
      q.position.set(xa, 0, za);
      q.rotation.y = -Math.atan2(zb - za, xb - xa);
      put(q, box(0, y, long, h), col, 0, 0, 0, 0.12);
      put(q, box(-0.05, h - 0.02, long + 0.05, h + 0.1), CREAM, 0, 0, -0.04, 0.2);
      walls.add(q);
      return q;
    };
    // between the houses: walls of their own colours, from the gate to the little door, each with a lit window or two on the alley
    for (const [xa, za, xb, zb, h, col, ...ws] of [
      [4.0, 15.9, 4.75, 14.1, 4.4, '#e6b978', [1.0, 2.5]],
      [4.95, 13.9, 4.75, 11.0, 5.0, '#d99a86', [0.8, 1.7], [2.1, 3.1]],
      [4.7, 10.9, W, Z, 4.0, '#8fb3cf', [1.0, 2.6], [2.7, 1.5]]
    ]) {
      const q = plain(xa, za, xb, zb, h, col);
      for (const [x, y] of ws)
        for (const [a, b, c, z] of [
          [0.32, 0.43, CREAM, 0.04],
          [0.25, 0.36, '#fbe27a', 0.07],
          [0.025, 0.36, CREAM, 0.1]
        ])
          put(q, box(x - a, y + 0.36 - b, x + a, y + 0.36 + b), c, 0, 0, z, 0.03);
    }
    // (no gap beside the corner)
    along(R, f[1] + 0.25, R, Z, WAIST);
    // (low: over it the picture looks in)
    plain(4.75, 18.15, R, 18.5, 0.5, '#d99a86');
    // the little door: its front with the hole, a gable, a lamp
    g.position.set((W + R) / 2, 0, Z);
    const h = (R - W) / 2,
      p = 0.6,
      up = 2.05,
      top = 2.75;
    // (at its right only the post: she turns the corner there)
    put(g, box(-h, 0, -p, top), '#4a8f84', 0, 0, 0, 0.12);
    put(g, box(-p, up, p, top), '#4a8f84', 0, 0, 0, 0.12);
    put(g, [[-h - 0.16, 0], [h + 0.16, 0], [0, 1.0]], '#dd7d3e', 0, top, 0.02, 0.2);
    for (const s of [-1, 1]) put(g, box(-0.06, 0, 0.06, up + 0.05), CREAM, s * (p + 0.03), 0, 0.1, 0.05);
    put(g, box(-p - 0.09, up, p + 0.09, up + 0.12), CREAM, 0, 0, 0.1, 0.05);
    // the print over the door says whose it is
    put(g, circlePts(0.3, 13, 26), CREAM, 0, top + 0.36, 0.24, 0.03);
    for (const s of [-1, 1]) {
      put(g, circlePts(1, 7, 24).map(([a, b]) => [a * 0.07, b * 0.12]), s < 0 ? '#ef5f86' : '#5aa6d6', s * 0.11, top + 0.42, 0.28, 0.02);
      put(g, circlePts(1, 7, 24).map(([a, b]) => [a * 0.055, b * 0.055]), s < 0 ? '#ef5f86' : '#5aa6d6', s * 0.11, top + 0.22, 0.28, 0.02);
    }
    walls.add(g);
    // behind it round the corner: boards as in the workshop, and no roof over it
    along(W, 5.7, 9.5, 5.7);
    along(W, 5.7, W, Z);
    along(9.5, 5.7, 9.5, ZB);
    walls.add(slab([[W, 5.7], [9.65, 5.7], [9.65, ZB], [6.6, 9.4], [6.6, Z], [W, Z]], 0.05, 0.03, paper('#a8663a'), paper('#5b3f38')));
    // a string of lamps along the houses, and coloured prints on the stones, from the door towards the gate
    const l = new THREE.Group();
    l.userData.walkIn = true;
    // (along the houses, not across: a lamp before the picture would hide her)
    const HANG = [13.8, 11.5, 9.3, 7.35],
      sag = k => 3.0 - Math.sin(k * Math.PI) * 0.3,
      strand = put(l, HANG.slice(1).flatMap((z, n) => [0, 1, 2, 3, 4, 5].map(i => [HANG[n] + ((z - HANG[n]) * i) / 5, sag(i / 5)])).reduceRight((a, q) => [q, ...a, [q[0], q[1] + 0.035]], []), BEAM, 5.06, 0.1, 0, 0.02);
    strand.rotation.y = -Math.PI / 2;
    HANG.slice(1).forEach((z, n) => {
      for (let i = n ? 1 : 0; i <= 5; i++) put(l, circlePts(0.11, i, 14), ['#fbe27a', '#f6b9ce', '#aadfc9'][(n * 5 + i) % 3], 5.1, sag(i / 5), HANG[n] + ((z - HANG[n]) * i) / 5, 0.03);
    });
    for (let i = 0; i < 13; i++) {
      const z = 7.7 + i * 0.6,
        x = 5.72 + Math.sin(i * 0.6) * 0.14 + (i % 2 ? 0.15 : -0.15),
        col = paper(['#ef5f86', '#5aa6d6', '#f2d050'][Math.floor(i / 2) % 3]);
      l.add(slab(circlePts(1, i, 18).map(([a, b]) => [x + a * 0.085, z + b * 0.15]), 0.056, 0.006, col, col));
      l.add(slab(circlePts(1, i, 14).map(([a, b]) => [x + a * 0.065, z - 0.24 + b * 0.065]), 0.056, 0.006, col, col));
    }
    walls.add(l);
  }
  const frontWall = (g, a, b, y, h, i) => put(g, box(a, y, b - 0.03, h), WALLS[i % 2], 0, 0, 0, 0.1);
  {
    const g = new THREE.Group();
    g.position.set(D.x, 0, D.z);
    g.rotation.y = D.turn;
    // an arch by itself: low on its left, open over it, and on its beam a pair of prints, as on the gate in the street
    frontWall(g, -1.45, -HALF, 0, WAIST, 0);
    put(g, box(-1.5, 0, -HALF, 0.1), CREAM, 0, WAIST - 0.02, -0.04, 0.2);
    frontWall(g, HALF, 1.5, 0, LOWER, 1);
    for (const s of [-1, 1]) put(g, box(-0.08, 0, 0.08, D.high + 0.08), CREAM, s * (HALF + 0.04), 0, 0.07, 0.08);
    put(g, box(-HALF - 0.12, 0, HALF + 0.12, 0.16), CREAM, 0, D.high, 0.07, 0.08);
    put(g, circlePts(0.5, 13, 30), CREAM, 0, D.high + 0.6, 0.08, 0.05);
    for (const s of [-1, 1])
      for (const [a, b, v] of [
        [0.11, 0.18, 0.09],
        [0.085, 0.085, -0.2]
      ])
        put(g, circlePts(1, 7, 24).map(([x, y]) => [x * a, y * b]), s < 0 ? '#ef5f86' : '#5aa6d6', s * 0.18, D.high + 0.6 + v, 0.13, 0.03);
    put(g, box(HALF, 0, 1.55, 0.26), BEAM, 0, LOWER - 0.2, 0.08, 0.2);
    put(g, box(-0.13, 0, 0.13, LOWER + 0.1), BEAM, 1.5, 0, 0, 0.26);
    walls.add(g);
    // the corner to the wall behind, and on to the front from its other end
    const c = Math.cos(D.turn),
      n = Math.sin(D.turn),
      [ex, ez] = [D.x + 1.5 * c, D.z - 1.5 * n],
      [fx, fz] = [D.x - 1.45 * c, D.z + 1.45 * n];
    const along = (xa, za, xb, zb, h = LOWER) => {
      const q = new THREE.Group(),
        long = Math.hypot(xb - xa, zb - za),
        k = Math.max(1, Math.round(long / 0.7));
      q.position.set(xa, 0, za);
      q.rotation.y = -Math.atan2(zb - za, xb - xa);
      for (let i = 0; i < k; i++) frontWall(q, (i * long) / k, ((i + 1) * long) / k, 0, h, i);
      if (h < 2) put(q, box(-0.05, 0, long + 0.05, 0.1), CREAM, 0, h - 0.02, -0.04, 0.2);
      walls.add(q);
    };
    alley(along, [ex, ez], [fx, fz]);
  }
  // the stick: a push at it, a little beside it, leads her to its middle and through (an island has one S.guide: fair-street.js asks this)
  fair.parts.steerDoor = (ix, iz) => {
    if (!fair.gate('stage')) return null;
    const n = [Math.sin(D.turn), Math.cos(D.turn)],
      dx = S.girl.x - ox - D.x,
      dz = S.girl.z - oz - D.z,
      a = dx * n[0] + dz * n[1],
      b = dx * n[1] - dz * n[0],
      l = Math.hypot(ix, iz),
      p = (ix * n[0] + iz * n[1]) / l;
    if (Math.abs(p) < 0.5 || a * p > 0.3 || Math.abs(a) > 1.8 || Math.abs(b) > 1.5) return null;
    const on = Math.sign(p) * (Math.abs(b) > 0.35 && Math.abs(a) < 0.8 ? 0.15 : 0.8),
      to = Math.max(-1, Math.min(1, -b * 2)),
      k = l / Math.hypot(on, to);
    return [(n[0] * on + n[1] * to) * k, (n[1] * on - n[0] * to) * k];
  };
  /* ---- left: the paint. Eight buckets, four on the bench and four on the shelf over it: large enough for a finger, and in the picture from anywhere on the sheet. A tap on one: it comes down off the shelf, tips over above
     the puddle, and flies back full ---- */
  const L0 = 9.5,
    L1 = 12.6,
    SHELF = [1.72, BENCH],
    TOP = 2.76, // and over them the fairy's own shelf
    // (not as far as the shelf is long: the snapper's red cushion stands before its end)
    STEP = 0.675;
  for (const y of [SHELF[0], TOP]) walls.add(slab(box(L0, ZB + 0.08, L1, ZB + 0.66), y, 0.1, paper(BEAM), whiteEdge));
  let lastPot = -1,
    idle = 0;
  const pots = COLOURS.map((col, i) => {
    const g = new THREE.Group(),
      // (it tips round its middle)
      can = partCard(pot(col), CAN, 2),
      fall = put(root, box(-0.075, -1, 0.075, 0), col, 0, 0, 0, 0.03),
      home = [L0 + STEP * ((i % 4) + 0.5), SHELF[i >> 2] + CAN / 2, i < 4 ? ZB + 0.42 : Z + 0.12];
    can.position.y = -CAN / 2;
    g.add(can);
    g.position.set(...home);
    g.userData.live = g.userData.tapWhenVisible = g.userData.walkIn = true;
    fall.userData.live = fall.userData.walkIn = true;
    fall.visible = false;
    fall.raycast = () => {};
    root.add(g);
    const q = { g, col, fall, home, hop: 0, t: -1 };
    q.go = () => {
      if (q.t >= 0) return;
      q.t = 0;
      lastPot = i;
      sfx.note([523, 587, 659, 698, 784, 880, 988, 1047][i]);
    };
    S.tap(g, q.go, 'verfemmer' + i);
    return q;
  });
  const stepPots = (dt, b) => {
    // (every few seconds one of them hops where it stands: there is something to be had from them)
    if (S.where() === 'regenboog' && Math.floor((idle += dt) / 4.5) !== Math.floor((idle - dt) / 4.5)) pots[(Math.floor(idle / 4.5) * 3) % 8].hop = 1;
    for (const q of pots) {
      const [x, y, z] = q.home;
      q.hop = Math.max(0, q.hop - dt * 2.6);
      if (q.t < 0) {
        q.g.position.y = y + Math.sin(q.hop * Math.PI) * 0.16;
        q.g.rotation.z = Math.sin(q.hop * 14) * 0.1 * q.hop;
        continue;
      }
      const was = q.t,
        t = (q.t += dt),
        k = soft(t / OUT) * (1 - soft((t - BACK) / OUT)),
        tip = soft((t - OUT + 0.1) / 0.25) * (1 - soft((t - BACK + 0.1) / 0.3)),
        px = PUDDLE.x + 0.5,
        py = 1.75;
      q.g.position.set(x + (px - x) * k, y + (py - y) * k + Math.sin(k * Math.PI) * 0.35, z + (PUDDLE.z - z) * k);
      q.g.rotation.z = tip * 2.0;
      // the paint: down from its rim, and the end of it after that
      const a = Math.max(0, Math.min(1, (t - POUR) / 0.16)),
        e = Math.max(0, Math.min(1, (t - BACK) / 0.16)),
        rim = py - 0.12;
      q.fall.visible = !b && a > 0 && e < 1;
      q.fall.position.set(px - CAN * 0.52, rim * (1 - e) + 0.03, PUDDLE.z + 0.03);
      q.fall.scale.y = Math.max(0.01, rim * (a - e));
      if (was < POUR + 0.14 && t >= POUR + 0.14) poured(q.col);
      if (t < BACK + OUT) continue;
      q.t = -1;
      q.hop = 0.6;
      q.g.position.set(x, y, z);
      sfx.thud(0.25);
    }
  };
  const W = WIDE / 2;
  walls.add(slab(box(X - W, ZB + 0.1, X + W, Z + 0.5), BENCH, 0.09, paper(WOOD), whiteEdge));
  for (const x of [-1.85, -0.62, 0.62, 1.85]) put(walls, box(-0.07, 0, 0.07, BENCH - 0.08), '#b27a4d', X + x, 0, Z + 0.4);
  {
    // the fairy's sign on it, a purple bow as on every parcel she dreams of; and the ribbon for it, up with her parcels
    const sign = new THREE.Group();
    sign.position.set(X, BENCH - 0.12, Z + 0.52);
    for (const s of [-1, 1])
      put(sign, [[0, 0.06], [s * 0.34, 0.24], [s * 0.5, 0.1], [s * 0.46, -0.14], [s * 0.3, -0.2], [0, -0.06]], BOW, 0, 0, 0, 0.05);
    put(sign, circlePts(0.12, 5, 14), '#b48ad4', 0, 0, 0.04, 0.06);
    walls.add(sign);
    const m = partCard(reel, 0.46, 2);
    m.position.set(X + 1.5, TOP, ZB + 0.42);
    walls.add(m);
  }

  /* ---- right: the rolls of coloured paper in their rack, close by the snapper's head: far enough forward that nothing hides them, the picture's buttons neither.
     A tap: it flies up onto the wall, and that is what her sheet is of (fair-workshop.js); its own place is empty then. As long as she has none, they peep out one
     after the other, each with the end of its paper out: nobody has to point at them. The scissors on the wall behind */
  const CELL = 0.76,
    RX = x1 - 0.12 - CELL * 2,
    RZ = 13.5,
    LOW = 0.14;
  for (let k = 0; k <= 3; k++) put(walls, box(-0.06, -0.035, CELL * 2 + 0.06, 0.035), BEAM, RX, LOW - 0.04 + k * CELL, RZ - 0.45, 0.55);
  for (const i of [0, 1, 2]) put(walls, box(-0.045, 0, 0.045, LOW + 3 * CELL), BEAM, RX + i * CELL, 0, RZ - 0.42, 0.5);
  put(walls, box(0, 0, CELL * 2, 3 * CELL), '#4a3550', RX, LOW, RZ - 0.44, 0.03);
  let last = -1, // (the one she tapped)
    eager = 0;
  const WAVE = 3.4;
  const rolls = PAPERS.map((col, n) => {
    const g = new THREE.Group(),
      turn = new THREE.Group(),
      tongue = new THREE.Group(),
      [i, k] = [n % 2, 2 - (n >> 1)];
    // (a drum of paper, its end to us: the turns of the paper, a hole in the middle)
    put(turn, circlePts(0.345, n + 3, 22), col, 0, 0, 0, 0.42);
    for (const [q, c] of [[0.225, '#96849a'], [0.205, col], [0.1, '#5b3f38']]) put(turn, circlePts(q, 5, 18), c, 0, 0, 0.215 + (0.25 - q) * 0.1, 0.02);
    put(tongue, [[-0.2, 0], [0.2, 0], [0.2, -1], [0.1, -1.12], [0, -1.02], [-0.1, -1.12], [-0.2, -1]], col, 0, 0, 0.29, 0.02);
    // (it hangs over the roll below: a finger there means that one)
    tongue.traverse(o => (o.raycast = () => {}));
    g.add(turn, tongue);
    g.position.set(RX + CELL * (i + 0.5), LOW + (k + 0.5) * CELL - 0.02, RZ - 0.1);
    g.userData.live = g.userData.tapWhenVisible = true;
    root.add(g);
    const q = { col, turn, tongue, g, z: g.position.z, t: 9, out: 0, here: 1 };
    S.tap(
      g,
      () => {
        q.t = 0;
        last = n;
        sfx.rustle(0.6);
        sfx.note([392, 440, 523, 587, 659, 784][n]);
        // (taken: it flies off, and its place stays empty as long as her sheet is of it)
        if (choose(col, [g.position.x, g.position.y, g.position.z + 0.2])) q.here = 0;
      },
      'papierrol' + n
    );
    return q;
  });
  {
    const q = new THREE.Group();
    q.position.set(x1 - 0.95, 3.2, ZB + 0.16);
    q.rotation.z = 0.5;
    put(q, [[-0.1, 0], [0.12, 0], [0.36, 1.1]], '#dfe6ea', 0, 0, 0);
    put(q, [[-0.12, 0], [0.1, 0], [-0.34, 1.1]], '#c9d3d9', 0, 0, 0.05);
    for (const x of [-0.24, 0.24]) {
      put(q, circlePts(0.27, 3, 18), '#e8798f', x, -0.2, 0.09);
      put(q, circlePts(0.14, 4, 14), WALLS[1], x, -0.2, 0.13);
    }
    walls.add(q);
  }
  // from the street, as long as the fair is white, the barn is blank card as well: green walls and a red roll over those roofs would give it away. Its colours
  // are there once she is through the arch
  floor.userData.walkIn = true;
  const shown = [];
  for (const g of [floor, walls]) {
    const b = fair.twin(g);
    root.add(g, b);
    S.glue(g);
    S.glue(b);
    shown.push([g, b]);
  }
  const gay = []; // what only shows in colour

  /* ---------------- the lamp over the sheet, and its light on the floor: brighter as it gets dark ---------------- */
  const lamp = new THREE.Group();
  lamp.userData.live = lamp.userData.walkIn = true;
  // (on a beam across, from wall to wall. Neither throws a shadow: it would lie right across the paper)
  put(lamp, box(x0, 0, x1, 0.26), BEAM, 0, HIGH - 0.05, 14.4, 0.26).castShadow = false;
  put(lamp, box(-0.03, 0, 0.03, 0.8), '#4a3550', MID, HIGH - 0.75, 14.4, 0.05).castShadow = false;
  {
    const shade = new THREE.Mesh(new THREE.ConeGeometry(1.05, 0.75, 28, 1, true), paper(GOLD, { side: THREE.DoubleSide, extra: { emissive: '#e8a030', emissiveIntensity: 0.35 } }));
    shade.position.set(MID, HIGH - 0.8, 14.4);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 12), new THREE.MeshBasicMaterial({ color: '#fff3c8' }));
    bulb.position.set(MID, HIGH - 1.12, 14.4);
    lamp.add(shade, bulb);
  }
  const glow = document.createElement('canvas');
  glow.width = glow.height = 128;
  {
    const g = glow.getContext('2d'),
      f = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    f.addColorStop(0, 'rgba(255,255,255,1)');
    f.addColorStop(0.5, 'rgba(255,255,255,.55)');
    f.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = f;
    g.fillRect(0, 0, 128, 128);
  }
  const pool = new THREE.Mesh(
    new THREE.PlaneGeometry(13, 11),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(glow), color: '#ffb74a', transparent: true, opacity: 0.1, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  pool.rotation.x = -Math.PI / 2;
  // (under the sheet, on the boards round it: over it, it would take the colour out of her paper)
  pool.position.set(MID, 0.03, 16);
  pool.renderOrder = 3;
  lamp.add(pool);
  root.add(lamp);
  gay.push(lamp, ...pots.map(q => q.g), ...rolls.map(q => q.g));

  // nobody goes round behind the walls, or stands in them: she stops a good step inside, where all of her is seen
  S.wall((9.6 + 27) / 2, ZB - 3, (27 - 9.6) / 2, 3);
  const E0 = x1 - 0.45,
    W1 = x0 + 0.45;
  S.wall((E0 + 27) / 2, (ZB + 26.5) / 2, (27 - E0) / 2, (26.5 - ZB) / 2);
  S.wall((LINES.fronts.x + W1) / 2, (10.6 + front) / 2, (W1 - LINES.fronts.x) / 2, (front - 10.6) / 2);
  S.wall((LINES.fronts.x + 27) / 2, (front - 0.4 + 26.5) / 2, (27 - LINES.fronts.x) / 2, (26.5 - front + 0.4) / 2);

  /* ---- the parcels ---- */
  const list = PARCELS.map((p, i) => {
    const g = new THREE.Group(),
      shut = partCard(scrap(p.what, p.pts, p.bow), p.size, 2.4),
      open = partCard(bare(p.what), p.size, 2.4);
    open.visible = false;
    g.userData.live = g.userData.tapWhenVisible = g.userData.walkIn = true;
    g.position.set(X + p.x, TOP, ZB + 0.42);
    g.add(shut, open);
    root.add(g);
    const q = { p, g, shut, open, wob: 0, hop: 0, left: 0 };
    S.tap(
      g,
      () => {
        const [x, y, z] = [ox + X + p.x, TOP + 0.4, oz + ZB + 0.6];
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
    gay.push(g);
    return q;
  });
  // (it changes as the picture itself goes through the wall between alley and workshop: then nobody sees it happen)
  // (she steps through the little door at the end of the alley, and the colours are there: over the low wall one sees it happen)
  const inside = () => {
    const x = S.girl.x - ox;
    return x > x0 + 0.1 || (x > 5 && S.girl.z - oz < 7.1);
  };
  const blank = () => fair.white() && S.where() === 'regenboog' && !inside();
  let pale = false;
  return {
    /** the buckets: what a finger may tap from the saddle as well, and bucket n as if she had tapped it */
    cans: pots.map(q => q.g),
    pour: n => pots[n].go(),
    /** seen from the white street: blank */
    blank,
    /** wanted: she is here and has no paper yet */
    step(dt, time, wanted) {
      const b = blank();
      if (pale && !b && fair.white() && inside()) {
        sfx.chime();
        S.confetti(ox + 7.6, 1.2, oz + 8.4, COLOURS, 22, undefined, 2.6);
      }
      pale = b;
      for (const [g, w] of shown) {
        g.visible = !b;
        w.visible = b;
      }
      for (const g of gay) g.visible = !b;
      pool.material.opacity = 0.1 + 0.22 * S.eve();
      stepPots(dt, b);
      const now = fair.chosen() ? fair.paper() : null;
      eager = wanted ? eager + dt : 0;
      if (wanted && Math.floor(eager / WAVE) !== Math.floor((eager - dt) / WAVE)) sfx.rustle(0.3);
      for (const [n, q] of rolls.entries()) {
        // out with a flop, a wave, and wound up again: all but the end, on the one her sheet is of
        q.t = Math.min(9, q.t + dt);
        const pull = Math.max(0, Math.min(1, q.t / 0.45) - Math.max(0, Math.min(1, (q.t - 1.5) / 0.7))),
          // (a wave through the rack: each a good way out, and back)
          peep = wanted ? Math.sin(Math.max(0, Math.min(1, ((eager % WAVE) - 0.2 - n * 0.22) / 0.8)) * Math.PI) : 0,
          k = Math.max(pull, peep * 0.75);
        q.out += (k - q.out) * Math.min(1, dt * 14);
        q.here += ((q.col === now ? 0 : 1) - q.here) * Math.min(1, dt * 9);
        q.g.visible = !b && q.here > 0.06;
        q.g.scale.setScalar(Math.max(0.05, q.here) * (1 + peep * 0.1));
        q.g.position.z = q.z + 0.14 * q.out + 0.22 * peep;
        q.turn.rotation.z = -q.out * 5;
        q.tongue.visible = q.out > 0.02;
        q.tongue.scale.y = Math.max(0.02, q.out * (1 + 0.1 * Math.sin(q.t * 13) * Math.exp(-q.t * 1.6)));
        q.tongue.rotation.z = Math.sin(q.t * 7) * 0.1 * pull;
      }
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
        q.g.position.y = TOP + Math.sin(q.hop * Math.PI) * 0.22;
      }
    },
    state: () => ({ open: list.filter(q => q.left > 0).length, tongues: rolls.filter(q => q.t < 2.6).length, last, pot: lastPot })
  };
}
