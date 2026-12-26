// A third batch of paper cards (see STYLE.md): the sea (the whale, the little sailboats), the beach (a coconut,
// a spade, the ice cream seller and his cones, the lifeguard on her chair, a lady sunbathing) and the rainbow island
// (the candy floss seller, an alpaca, a little monkey, a child of the island). Cut by the same scissors as people.js and
// animals2.js. All face right (the world flips them). The sheet is cards3.html.
import { E, S, C, U, P, piece, ink, line, eye } from './cut.js';
import { headUp } from './cards4.js';

const DARK = '#33262E',
  PI = Math.PI,
  WHITE = '#FCF8F1',
  CREAM = '#F4ECDC',
  MOUTH = '#8A3D4C';
const arc = (x, y, r, a0, a1, n = 6) =>
  Array.from({ length: n + 1 }, (_, i) => [
    x + Math.cos(a0 + ((a1 - a0) * i) / n) * r,
    y + Math.sin(a0 + ((a1 - a0) * i) / n) * r
  ]);
/** a shape with straight sides and corners rounded by r */
const round = (pts, r) =>
  S(
    pts.flatMap((p, i) => {
      const n = pts.length,
        to = q => {
          const dx = q[0] - p[0],
            dy = q[1] - p[1],
            l = Math.hypot(dx, dy) || 1,
            k = Math.min(r, l / 2) / l;
          return [p[0] + dx * k, p[1] + dy * k];
        };
      return [to(pts[(i + n - 1) % n]), p, to(pts[(i + 1) % n])];
    })
  );
/** a bent strip of paper: capsules along a row of points */
const strip = (pts, r) => U(...pts.slice(1).map((q, i) => C(...pts[i], ...q, r)));
/** printed things that stay inside one shape */
function within(g, shape, fn) {
  if (!g.colour) return;
  g.save();
  g.beginPath();
  shape(g);
  g.clip();
  fn();
  g.restore();
}
/** stripes printed on one piece: bands `w` wide every `step`, across (or down when `down`) */
const stripes = (g, shape, col, step, w, down, off = 0) =>
  within(g, shape, () => {
    g.fillStyle = col;
    for (let v = -400 + off; v < 900; v += step) down ? g.fillRect(v, -100, w, 900) : g.fillRect(-100, v, 900, w);
  });
const cheek = (g, x, y, rx = 7, ry = 5, a = 0.4) => ink(g, `rgba(240,120,150,${a})`, E(x, y, rx, ry));

/* ---------- people: a head with a face, arms and legs (as in people.js) ---------- */
const SKIN = { rose: ['#F4CDB0', '#E2B293'], sun: ['#EBBD98', '#D4A27C'], brown: ['#C99168', '#B07B55'] };
function eyeAt(g, x, y, r, how) {
  if (how === 'shut') return line(g, DARK, 2.4, arc(x, y - r * 0.5, r * 1.05, 0.2 * PI, 0.8 * PI));
  if (how === 'glad') return line(g, DARK, 2.4, arc(x, y + r * 0.7, r * 1.05, 1.2 * PI, 1.8 * PI));
  ink(g, DARK, E(x, y, r * 0.86, r * 1.08));
  ink(g, '#fff', E(x + r * 0.3, y - r * 0.4, r * 0.32, r * 0.32));
}
/** the head about its middle (x, y), turned by rot. o: skin, r, eyes, mouth ('smile' 'laugh' 'oh' 'none'), ear, back(), top(), front() */
function head(g, x, y, rot, o) {
  const r = o.r || 40,
    [sk, sk2] = o.skin,
    eyes = o.eyes || 'open',
    m = o.mouth || 'smile';
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  if (o.back) o.back(g, r);
  if (o.ear) piece(g, sk2, E(-r * 0.62, 8, 7.5, 9.5), 0.6);
  piece(g, sk, E(0, 0, r, r - 1));
  if (o.top) o.top(g, r);
  eyeAt(g, 25, 3, 5, eyes);
  eyeAt(g, 4, 3, 4.4, eyes);
  ink(g, 'rgba(240,120,140,.45)', E(33, 18, 8, 5.5));
  ink(g, 'rgba(240,120,140,.35)', E(-4, 18, 6, 4.5));
  ink(g, sk2, E(16, 11, 4.4, 3.6));
  if (m === 'smile') line(g, MOUTH, 2.6, arc(16, 17, 7, 0.2 * PI, 0.8 * PI));
  if (m === 'laugh') {
    ink(g, MOUTH, gg => {
      gg.moveTo(26, 18);
      gg.arc(16, 18, 10, 0, PI);
      gg.closePath();
    });
    ink(g, '#EE8FA6', E(16, 24.5, 5, 2.6));
  }
  if (m === 'oh') ink(g, MOUTH, E(17, 23, 4.2, 5));
  if (o.front) o.front(g, r);
  g.restore();
}
function arm(g, col, skin, s, e, h, r = 10, hr = 9.5) {
  piece(g, col, U(C(...s, ...e, r), C(...e, ...h, r, r - 1.5)));
  piece(g, skin, E(h[0], h[1], hr, hr), 0.7);
}
function leg(g, col, shoeCol, hip, knee, foot, r = 12) {
  piece(g, col, U(C(...hip, ...knee, r), C(...knee, ...foot, r, r - 1)));
  piece(g, shoeCol, E(foot[0] + 6, foot[1] + 9, 16, 8));
}
/** a cart on two wheels: a box with stripes printed down it and a lid; (x0..x1, top..bottom) */
function cart(g, x0, x1, top, bot, col, col2, stripe) {
  for (const wx of [x0 + 34, x1 - 34]) {
    piece(g, '#7A5A3E', E(wx, bot + 6, 19, 19));
    piece(g, '#C79A66', E(wx, bot + 6, 8, 8), 0.4);
  }
  const box = round(
    [
      [x0, top],
      [x1, top],
      [x1, bot],
      [x0, bot]
    ],
    8
  );
  piece(g, col, box);
  stripes(g, box, stripe, 30, 13, true, x0 + 8);
  ink(
    g,
    col2,
    P([
      [x0, bot - 12],
      [x1, bot - 12],
      [x1, bot],
      [x0, bot]
    ])
  );
}

/* ---------------- the sea ---------------- */

// the whale: as much as shows above the water, its belly line on the bottom of the card (the waterline).
// 0 its back up, calm; 1 blowing a tall fountain from the top of its head; 2 only its tail up, diving
const WH = { c: '#7392B8', c2: '#5F7FA6', bel: '#E8EFF1', spout: '#FCF8F1', spout2: '#D8ECF1' };
function drawWalvis(g, f) {
  const k = WH;
  if (f === 2) {
    // the tail: a stalk out of the water and two broad lobes
    piece(g, k.c2, C(260, 192, 262, 128, 20, 15));
    g.save();
    g.translate(262, 150);
    g.scale(1.3, 1.3);
    g.translate(-262, -150);
    piece(
      g,
      k.c,
      S([
        [262, 132],
        [228, 104],
        [182, 78],
        [140, 72],
        [168, 96],
        [204, 120],
        [240, 140],
        [262, 150],
        [284, 140],
        [320, 120],
        [356, 96],
        [384, 72],
        [342, 78],
        [296, 104]
      ])
    );
    ink(
      g,
      k.c2,
      S([
        [262, 132],
        [240, 122],
        [262, 144],
        [284, 122]
      ])
    );
    for (const [x, y] of [
      [168, 84],
      [356, 84]
    ])
      ink(g, k.bel, E(x, y + 4, 9, 4, x < 262 ? 0.4 : -0.4));
    g.restore();
    for (const [x, y, r] of [
      [220, 196],
      [306, 192],
      [250, 160],
      [276, 170]
    ])
      piece(g, k.spout2, E(x, y, 6, 7), 0.4); // drops running off
    return;
  }
  if (f === 1) {
    // the spout: a column of white paper, a cloud of lumps on top, drops falling
    piece(g, k.spout2, U(C(392, 106, 386, 58, 9, 15), C(400, 106, 408, 58, 9, 15)));
    piece(
      g,
      k.spout,
      U(E(360, 44, 24, 18), E(394, 30, 28, 20), E(430, 44, 24, 18), E(378, 58, 18, 13), E(414, 58, 18, 13))
    );
    for (const [x, y] of [
      [338, 74],
      [450, 72],
      [350, 96],
      [440, 98]
    ])
      piece(g, k.spout2, E(x, y, 6, 7.5), 0.4);
  }
  // the flipper in front, the body, the belly line along the water
  const body = S([
    [22, 212],
    [54, 176],
    [108, 136],
    [190, 112],
    [290, 104],
    [380, 108],
    [446, 126],
    [492, 158],
    [508, 196],
    [500, 212]
  ]);
  piece(
    g,
    k.c2,
    S([
      [48, 212],
      [30, 196],
      [18, 170],
      [36, 176],
      [62, 196],
      [74, 212]
    ])
  ); // the tail end going into the water
  piece(g, k.c, body);
  ink(
    g,
    k.bel,
    S([
      [330, 212],
      [356, 196],
      [420, 190],
      [480, 190],
      [506, 200],
      [500, 212]
    ])
  );
  for (let i = 0; i < 4; i++)
    line(g, '#C9D6DE', 1.6, [
      [372 + i * 30, 200],
      [380 + i * 30, 211]
    ]);
  for (const [x, y, rx, ry] of [
    [200, 140, 22, 8],
    [256, 128, 14, 6],
    [150, 160, 12, 5]
  ])
    ink(g, '#8BA7C7', E(x, y, rx, ry, -0.15));
  ink(g, k.c2, E(398, 110, 7, 3)); // the blowhole
  eye(g, 452, 158, 6.4);
  cheek(g, 466, 176, 10, 6);
  line(g, '#3F5A7A', 2.6, arc(452, 160, 30, 0.2 * PI, 0.48 * PI));
  piece(
    g,
    k.c2,
    S([
      [352, 196],
      [380, 190],
      [404, 204],
      [392, 214],
      [362, 214]
    ]),
    0.7
  ); // the flipper
}

// the little sailboats: a hull with a stripe, a mast, a big sail and a jib, a pennant. 0 the sail full, 1 flatter, fluttering
const BOATS = {
  zeilboot: { hull: '#E98F8F', hull2: '#D07474', band: '#FCF8F1', sail: '#FCF8F1', jib: '#F4A6C4', pen: '#F2C65C' },
  zeilboot2: { hull: '#7CB3D9', hull2: '#5F98C2', band: '#FCF8F1', sail: '#F8DDE4', jib: '#FCF8F1', pen: '#E8505B' },
  zeilboot3: {
    hull: '#F2C65C',
    hull2: '#D9A93E',
    band: '#E8505B',
    sail: '#FCF8F1',
    jib: '#9ED9CF',
    pen: '#7CB3D9',
    striped: '#E98F8F'
  },
  zeilboot4: { hull: '#F4ECDC', hull2: '#E2D6C1', band: '#7CB3D9', sail: '#9ED9CF', jib: '#F2C65C', pen: '#F4A6C4' }
};
const drawBoat = c => (g, f) => {
  const full = f === 0,
    b = full ? 0 : -8;
  piece(g, '#8D6A48', C(100, 194, 100, 34, 3.4)); // the mast
  const pen = full
    ? P([
        [100, 30],
        [134, 24],
        [100, 16]
      ])
    : P([
        [100, 30],
        [118, 30],
        [132, 22],
        [116, 20],
        [100, 16]
      ]);
  piece(g, c.pen, pen, 0.5);
  const sail = P([
    [106, 40],
    [148 + b, 98],
    [170 + b * 0.6, 150],
    [180, 182],
    [106, 182]
  ]);
  piece(g, c.sail, sail);
  if (c.striped) stripes(g, sail, c.striped, 34, 14, false, 8);
  if (!full)
    line(g, 'rgba(120,100,90,.35)', 1.6, [
      [150, 110],
      [140, 130],
      [150, 150]
    ]);
  piece(
    g,
    c.jib,
    P([
      [94, 54],
      [62 - b * 0.5, 118],
      [40, 182],
      [94, 182]
    ]),
    0.8
  );
  line(g, '#8D6A48', 1.4, [
    [100, 34],
    [36, 186]
  ]);
  const hull = S([
    [16, 186],
    [100, 182],
    [188, 186],
    [176, 214],
    [156, 228],
    [44, 228],
    [26, 214]
  ]);
  piece(g, c.hull, hull);
  within(g, hull, () => {
    g.fillStyle = c.band;
    g.fillRect(0, 196, 220, 8);
    g.fillStyle = c.hull2;
    g.fillRect(0, 218, 220, 20);
  });
  for (const x of [70, 128]) {
    ink(g, '#FCF8F1', E(x, 200, 5, 5));
    ink(g, '#7CA3C4', E(x, 200, 3, 3));
  }
};

/* ---------------- the beach ---------------- */

// a coconut: brown and hairy, its three dark eyes on top (it turns about its middle as it rolls)
function drawKokos(g) {
  piece(
    g,
    '#8D6A48',
    S([
      [40, 12],
      [62, 20],
      [70, 42],
      [62, 62],
      [40, 70],
      [18, 62],
      [10, 42],
      [18, 20]
    ])
  );
  for (const [x0, y0, x1, y1] of [
    [22, 30, 30, 26],
    [52, 26, 60, 32],
    [18, 46, 26, 44],
    [56, 48, 64, 46],
    [30, 60, 38, 62],
    [44, 58, 50, 62],
    [36, 40, 44, 38],
    [26, 52, 32, 54]
  ])
    line(g, '#B08D5E', 1.8, [
      [x0, y0],
      [x1, y1]
    ]);
  ink(
    g,
    '#A9825A',
    S([
      [40, 14],
      [58, 20],
      [48, 26],
      [32, 26],
      [22, 20]
    ])
  );
  for (const [x, y] of [
    [33, 20],
    [47, 20],
    [40, 27]
  ])
    ink(g, '#4B3D3D', E(x, y, 3.4, 3));
  ink(g, 'rgba(255,240,220,.35)', E(26, 38, 5, 9, 0.4));
}

// a child's spade: a yellow handle with a crossbar at the top, a pink blade
function drawSchep(g) {
  piece(g, '#F2C65C', C(30, 72, 30, 26, 4.6));
  piece(g, '#F2C65C', C(17, 18, 43, 18, 6.5));
  const blade = S([
    [14, 70],
    [46, 70],
    [50, 92],
    [30, 110],
    [10, 92]
  ]);
  piece(g, '#F4A6C4', blade);
  ink(
    g,
    '#E48AAE',
    S([
      [30, 74],
      [44, 76],
      [46, 92],
      [30, 106]
    ])
  );
  piece(
    g,
    '#E48AAE',
    round(
      [
        [24, 64],
        [36, 64],
        [36, 74],
        [24, 74]
      ],
      3
    ),
    0.4
  );
}

// the ice cream seller behind his cart: a striped cap, an apron, a big smile. 0 waits, 1 scoops, 2 holds out a cone, 3 waves
function cone(g, x, y, k = 1, rot = 0, full = true) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(k, k);
  piece(
    g,
    '#E2B46A',
    P([
      [-13, -2],
      [13, -2],
      [0, 36]
    ]),
    0.7
  );
  for (let i = 0; i < 3; i++) {
    line(g, '#C79A66', 1.4, [
      [-11 + i * 7, -1],
      [3 + i * 4, 26]
    ]);
    line(g, '#C79A66', 1.4, [
      [11 - i * 7, -1],
      [-3 - i * 4, 26]
    ]);
  }
  if (!full) return g.restore();
  piece(g, '#F4A6C4', U(E(0, -8, 14, 11), E(-9, -4, 6, 5), E(9, -4, 6, 5)), 0.7);
  piece(g, '#9ED9CF', E(0, -22, 11, 10), 0.7);
  ink(g, '#FCF8F1', E(-4, -26, 3, 2));
  g.restore();
}
const SCOOPS = ['#F4A6C4', '#9ED9CF', '#F7E7B0', '#BBA6EA', '#EE8C7E'];
function scoop(g, x, y, r, i) {
  piece(
    g,
    SCOOPS[i % SCOOPS.length],
    U(
      E(x, y, r, r * 0.86),
      E(x - r * 0.62, y + r * 0.42, r * 0.42, r * 0.34),
      E(x + r * 0.6, y + r * 0.42, r * 0.42, r * 0.34)
    ),
    0.7
  );
  ink(g, 'rgba(255,255,255,.75)', E(x - r * 0.35, y - r * 0.35, r * 0.24, r * 0.16));
}
/** the cone she holds, with 2 to 5 scoops on it (frame: scoops - 2, + 4 when it bends one way, + 8 the other): the higher, the
 *  further the top hangs over */
function drawIjstoren(g, f) {
  const n = 2 + (f % 4),
    bend = [0, 1, -1][Math.floor(f / 4)];
  if (n === 2 && !bend) return cone(g, 60, 128);
  g.save();
  g.translate(60, 128);
  g.rotate(bend * 0.05);
  g.translate(-60, -128);
  cone(g, 60, 128, 1, 0, false);
  for (let i = 0; i < n; i++) scoop(g, 60 + bend * Math.pow(i, 1.75) * 1.5, 120 - i * 15.5, 14.5 - i * 0.7, i);
  g.restore();
}
/** one scoop on its own, in the air or where it landed */
const drawIjsbol = (g, f) => scoop(g, 24, 24, 15, f);
function drawIjsverkoper(g, f) {
  const cx = 150,
    [sk, sk2] = SKIN.sun,
    shirt = '#7CB3D9',
    shirt2 = '#5F98C2';
  // his far arm, behind the cart's lid
  if (f !== 1) arm(g, shirt2, sk2, [cx + 26, 142], [cx + 44, 170], [cx + 70, 182], 10);
  const body = S([
    [cx - 34, 116],
    [cx + 34, 116],
    [cx + 44, 160],
    [cx + 46, 200],
    [cx - 46, 200],
    [cx - 44, 160]
  ]);
  piece(g, shirt, body);
  piece(
    g,
    WHITE,
    S([
      [cx - 22, 128],
      [cx + 22, 128],
      [cx + 30, 200],
      [cx - 30, 200]
    ]),
    0.6
  ); // the apron
  line(g, '#E8A3BE', 2.4, [
    [cx - 22, 128],
    [cx - 14, 112]
  ]);
  line(g, '#E8A3BE', 2.4, [
    [cx + 22, 128],
    [cx + 14, 112]
  ]);
  // the cart: cream with pink stripes, a lid with three tubs, two wheels
  cart(g, 50, 262, 186, 296, '#FBF5EA', '#E2D6C1', '#F8C9DA');
  piece(
    g,
    '#E2D6C1',
    round(
      [
        [44, 176],
        [268, 176],
        [268, 192],
        [44, 192]
      ],
      6
    )
  );
  for (const [x, c] of [
    [90, '#F4A6C4'],
    [140, '#F7E7B0'],
    [190, '#9ED9CF']
  ]) {
    piece(
      g,
      '#DAD6DE',
      round(
        [
          [x - 22, 166],
          [x + 22, 166],
          [x + 20, 180],
          [x - 20, 180]
        ],
        4
      ),
      0.5
    );
    piece(g, c, U(E(x - 9, 166, 11, 8), E(x + 8, 165, 12, 9)), 0.5);
  }
  // his near arm and what is in his hand
  if (f === 1) {
    piece(g, '#B9B3C4', C(cx + 52, 150, cx + 42, 172, 3), 0.5);
    piece(g, '#B9B3C4', E(cx + 40, 174, 8, 6), 0.5);
    arm(g, shirt, sk, [cx - 20, 136], [cx + 16, 160], [cx + 52, 146], 10.5);
  } else if (f === 2) {
    arm(g, shirt, sk, [cx - 20, 136], [cx + 40, 132], [cx + 96, 118], 10.5);
    cone(g, cx + 104, 92, 1.1, 0.15);
  } else if (f === 4 || f === 5) {
    // another scoop, held out on its spoon (the scoop is a card of its own: beach2.js; 5: oh dear)
    arm(g, shirt, sk, [cx - 20, 136], [cx + 40, 126], [cx + 90, 104], 10.5);
    piece(g, '#B9B3C4', C(cx + 92, 102, cx + 116, 90, 3), 0.5);
    piece(g, '#B9B3C4', E(cx + 122, 88, 10, 7), 0.5);
  } else if (f === 3) arm(g, shirt, sk, [cx - 20, 136], [cx - 50, 100], [cx - 46, 56], 10.5);
  else arm(g, shirt, sk, [cx - 20, 136], [cx - 8, 162], [cx + 18, 178], 10.5);
  head(g, cx + 4, 78, f === 3 ? -0.1 : 0, {
    skin: [sk, sk2],
    r: 40,
    ear: true,
    eyes: f === 3 || f === 7 ? 'glad' : 'open',
    mouth: f === 5 ? 'oh' : f === 6 ? 'none' : f === 3 || f === 2 || f === 7 ? 'laugh' : 'smile',
    back: (_, r) => piece(g, '#7A5A3E', E(-10, 2, r + 2, r - 2)),
    top: (_, r) => {
      const capS = S([
        [-r - 6, -6],
        [-r + 2, -r + 2],
        [0, -r - 10],
        [r - 4, -r + 4],
        [r + 4, -8],
        [0, -18]
      ]);
      piece(g, '#FCF8F1', capS, 0.7);
      stripes(g, capS, '#F4A6C4', 14, 6, true, 0);
      piece(
        g,
        '#E98F8F',
        S([
          [r - 14, -14],
          [r + 22, -10],
          [r + 20, -4],
          [r - 12, -6]
        ]),
        0.6
      );
    },
    front: () => {
      piece(
        g,
        '#7A5A3E',
        S([
          [4, 14],
          [16, 9],
          [28, 14],
          [16, 15]
        ]),
        0.4
      );
      if (f === 6) {
        // a scoop of ice cream on his nose, and both eyes on it
        for (const [x, dx] of [
          [25, -3],
          [4, 3]
        ]) {
          ink(g, WHITE, E(x, 2, 7.5, 8));
          ink(g, DARK, E(x + dx, 5, 4, 4.6));
        }
        scoop(g, 17, 12, 13, 4);
        ink(g, MOUTH, E(17, 29, 4.2, 4.6));
      }
      if (f === 7) ink(g, '#EE8FA6', E(24, 19, 4.6, 6.4, 0.5));
    }
  }); // a little moustache
}

// the lifeguard up on her tall white chair: a red suit, a whistle on a cord, a sun hat.
// 0 looks out to sea (binoculars on her chest), 1 looks through them, 2 waves, the whistle in her mouth; 3 the binoculars turned
// on you: two enormous eyes in the lenses, 4 the same, blinking; 5 her cord without its whistle, 6 looks at the empty end of it
function drawBadmeester(g, f) {
  const cx = 110,
    [sk, sk2] = SKIN.rose,
    red = '#E8505B',
    red2 = '#C93C48',
    wood = '#FCF8F1',
    wood2 = '#E2D6C1';
  // the chair: two pairs of legs splayed, rungs, a seat, a back; all white wood
  for (const [x0, x1, c] of [
    [46, 74, wood2],
    [174, 146, wood2],
    [36, 66, wood],
    [184, 156, wood]
  ])
    piece(g, c, C(x0, 400, x1, 226, 6.5));
  for (const y of [270, 320, 370]) piece(g, wood, C(52 + (y - 226) * -0.1, y, 168 + (y - 226) * 0.1, y, 4.5), 0.6);
  piece(g, wood2, C(58, 290, 160, 380, 3.5), 0.5);
  piece(
    g,
    wood,
    round(
      [
        [50, 216],
        [174, 216],
        [174, 232],
        [50, 232]
      ],
      4
    )
  );
  piece(
    g,
    wood,
    round(
      [
        [52, 120],
        [64, 120],
        [64, 224],
        [52, 224]
      ],
      4
    )
  );
  // the red float hanging on the back post
  piece(g, '#E98F8F', E(58, 176, 22, 22));
  ink(g, '#FCF8F1', E(58, 176, 10, 10));
  for (const a of [0.3, 1.9, 3.5, 5.1])
    ink(
      g,
      '#FCF8F1',
      P([
        [58 + Math.cos(a) * 10, 176 + Math.sin(a) * 10],
        [58 + Math.cos(a) * 22, 176 + Math.sin(a) * 22],
        [58 + Math.cos(a + 0.35) * 22, 176 + Math.sin(a + 0.35) * 22],
        [58 + Math.cos(a + 0.35) * 10, 176 + Math.sin(a + 0.35) * 10]
      ])
    );
  // her legs over the front of the seat, hanging down
  leg(g, red2, '#E2B293', [cx + 2, 214], [cx + 42, 216], [cx + 44, 272], 11);
  leg(g, red, sk, [cx + 10, 212], [cx + 50, 212], [cx + 54, 268], 11.5);
  // her body, the far arm
  const big = f === 3 || f === 4,
    lost = f >= 5;
  if (f === 1) arm(g, red2, sk2, [cx + 18, 140], [cx + 34, 120], [cx + 46, 96], 9);
  else arm(g, red2, sk2, [cx + 18, 140], [cx + 30, 172], [cx + 46, 196], 9);
  piece(
    g,
    red,
    S([
      [cx - 22, 124],
      [cx + 26, 124],
      [cx + 32, 170],
      [cx + 30, 214],
      [cx - 24, 214],
      [cx - 28, 170]
    ])
  );
  piece(
    g,
    '#FCF8F1',
    U(E(cx - 6, 150, 7, 7), C(cx - 6, 150, cx + 8, 128, 2.2), C(cx - 6, 150, cx - 14, 128, 2.2)),
    0.4
  ); // a white cross on her suit
  if (f === 0 || lost) {
    line(g, DARK, 1.6, [
      [cx - 2, 128],
      [cx + 8, 160]
    ]);
    piece(g, '#4B3D3D', U(E(cx + 6, 166, 7, 6), E(cx + 18, 166, 7, 6)), 0.5);
  } // the binoculars on their strap
  if (f === 6) {
    // the cord held up in front of her, and nothing on the end of it
    line(g, '#F2C65C', 2.2, [
      [cx + 8, 128],
      [cx + 30, 150],
      [cx + 50, 128]
    ]);
    line(g, '#F2C65C', 2.2, arc(cx + 51, 142, 6, 0, 2 * PI, 12));
  } else if (lost)
    line(g, '#F2C65C', 1.8, [
      [cx + 2, 128],
      [cx + 16, 154]
    ]);
  else if (f !== 2) {
    line(g, '#F2C65C', 1.6, [
      [cx + 2, 128],
      [cx + 16, 152]
    ]);
    piece(g, '#F2C65C', E(cx + 16, 156, 5, 4), 0.4);
  } // the whistle on its cord
  // her near arm
  if (f === 1) arm(g, red, sk, [cx - 12, 140], [cx + 12, 120], [cx + 36, 98], 9.5);
  else if (f === 6) arm(g, red, sk, [cx - 12, 140], [cx + 18, 152], [cx + 48, 126], 9.5);
  else if (!big && f === 2) arm(g, red, sk, [cx - 12, 140], [cx - 40, 108], [cx - 38, 66], 9.5);
  else arm(g, red, sk, [cx - 12, 140], [cx - 2, 176], [cx + 24, 196], 9.5);
  head(g, cx + 4, 92, f === 6 ? 0.16 : 0, {
    skin: [sk, sk2],
    r: 34,
    ear: true,
    eyes: f === 2 ? 'glad' : 'open',
    mouth: f === 2 ? 'none' : f === 6 ? 'oh' : 'smile',
    back: (_, r) => {
      piece(g, '#D9764A', E(-6, 4, r + 3, r));
      piece(g, '#D9764A', C(-r, 6, -r - 12, 34, 9, 6), 0.7);
    },
    top: (_, r) => {
      piece(g, '#F2C65C', E(2, -r + 6, r + 26, 9), 0.7);
      piece(
        g,
        '#F2C65C',
        S([
          [-r + 4, -r + 6],
          [-r + 10, -r - 16],
          [0, -r - 22],
          [r - 10, -r - 16],
          [r - 4, -r + 6]
        ]),
        0.7
      );
      ink(
        g,
        '#E8505B',
        P([
          [-r + 6, -r + 2],
          [r - 6, -r + 2],
          [r - 6, -r - 4],
          [-r + 6, -r - 4]
        ])
      );
    },
    front: () => {
      if (big) {
        // (both barrels, straight at whoever stands below her chair, and in each lens an eye as big as a saucer)
        piece(g, '#4B3D3D', U(E(-13, 4, 27, 27), E(38, 4, 27, 27), C(0, -8, 26, -8, 8)), 0.8);
        for (const x of [-13, 38]) {
          ink(g, '#FCF8F1', E(x, 4, 21.5, 21.5));
          if (f === 4) {
            ink(g, sk, E(x, 4, 21.5, 21.5));
            line(g, DARK, 3.2, arc(x, 1, 14, 0.12 * PI, 0.88 * PI, 8));
          } else {
            ink(g, '#6FA9C9', E(x + 3, 8, 13.5, 13.5));
            ink(g, DARK, E(x + 4, 9, 8, 8));
            ink(g, '#fff', E(x + 8, 4, 3.6, 3.6));
          }
        }
        piece(g, sk2, E(-40, 12, 9, 10), 0.6);
        piece(g, sk, E(64, 12, 9, 10), 0.6);
      }
      if (f === 1) piece(g, '#4B3D3D', U(E(25, 2, 9, 8), E(8, 2, 8, 7), C(10, 2, 26, 2, 4)), 0.6);
      if (f === 2) {
        piece(
          g,
          '#F2C65C',
          round(
            [
              [14, 16],
              [32, 16],
              [32, 24],
              [14, 24]
            ],
            3
          ),
          0.5
        );
        ink(g, '#C99B2E', E(30, 20, 2, 2));
      }
    }
  });
}

// a lady asleep on a striped towel, her book open over her face like a little roof, that goes up and down as she snores. Sand
// comes over her in three loads (stage 1 her legs, 2 her tummy, 3 one big hill): only her head and ten toes still stick out
const BED = 148, // (the towel's near edge: the hill stands on it)
  HEAP = ['#CFAE6B', '#DFC384', '#EFDBA6'];
/** a heap of sand in three layers of torn card, lumpy like what comes out of two hands: `rows` the outline of each, from the
 *  largest; grains and a shell or two printed on it */
function hill(g, { rows, grains, shells = [] }, cracks) {
  rows.forEach((pts, i) => piece(g, HEAP[i], S(pts), i ? 0.8 : 1.1));
  for (const [i, [x, y]] of grains.entries()) ink(g, i % 3 ? '#B8935180' : '#FBF3DCB0', E(x, y, i % 2 ? 2.2 : 1.6, 1.5));
  for (const [x, y, a] of shells) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    piece(g, '#F8DDE4', S([[-9, 5], [-9, -4], [-3, -9], [3, -9], [9, -4], [9, 5], [0, 8]]), 0.4);
    for (const d of [-4, 0, 4]) line(g, '#E3A9B9', 1.5, [[d * 0.4, 5], [d, -5]]);
    g.restore();
  }
  for (const pts of cracks || []) line(g, '#97733C', 3, pts);
}
const HILLS = [
  null,
  {
    rows: [
      [[70, BED], [68, 134], [82, 126], [84, 108], [100, 108], [110, 92], [128, 98], [146, 88], [158, 102], [174, 102], [180, 118], [196, 126], [198, BED]],
      [[84, BED], [86, 136], [104, 132], [108, 118], [124, 122], [140, 112], [152, 124], [166, 124], [176, 136], [180, BED]],
      [[106, 110], [116, 98], [130, 104], [146, 94], [156, 106], [140, 106], [132, 114], [122, 108]]
    ],
    grains: [[96, 122], [118, 130], [150, 134], [166, 114], [134, 140], [110, 140], [158, 142]]
  },
  {
    rows: [
      [[70, BED], [68, 128], [84, 122], [86, 100], [106, 98], [118, 80], [140, 84], [156, 66], [180, 72], [200, 60], [220, 74], [240, 76], [248, 96], [266, 106], [274, BED]],
      [[84, BED], [88, 132], [110, 124], [120, 108], [144, 112], [162, 94], [184, 102], [208, 92], [222, 110], [242, 114], [250, 132], [258, BED]],
      [[112, 98], [122, 86], [142, 90], [158, 74], [182, 80], [200, 68], [222, 84], [204, 84], [190, 94], [166, 88], [148, 102], [132, 96]]
    ],
    grains: [[96, 118], [120, 130], [150, 124], [176, 112], [206, 110], [230, 128], [190, 134], [140, 140], [246, 118], [216, 140], [104, 140]],
    shells: [[178, 122, 0.3]]
  },
  {
    rows: [
      [[70, BED], [66, 126], [82, 116], [84, 90], [104, 84], [112, 58], [134, 56], [146, 30], [170, 32], [188, 16], [208, 28], [226, 30], [234, 54], [252, 64], [256, 90], [274, 102], [280, BED]],
      [[84, BED], [86, 128], [108, 116], [114, 90], [138, 88], [152, 62], [176, 66], [196, 50], [212, 68], [230, 76], [236, 102], [256, 114], [264, BED]],
      [[108, 78], [120, 64], [138, 62], [150, 38], [172, 40], [190, 24], [212, 38], [226, 50], [204, 48], [190, 60], [168, 52], [156, 70], [138, 76], [126, 86]]
    ],
    grains: [[98, 112], [124, 102], [160, 84], [186, 76], [214, 90], [240, 118], [200, 112], [140, 120], [112, 134], [170, 138], [226, 136], [150, 102], [250, 134], [192, 134]],
    shells: [[178, 100, 0.3], [214, 118, -0.4], [118, 128, -0.2]]
  }
];
/** her foot, toes to the sky, the big one towards us; `fan` how far they are spread (0 at rest, 1 wide, below 0 curled) */
function toesUp(g, x, y, col, fan) {
  piece(g, col, C(x + 2, y + 2, x, y - 27, 9.5, 11));
  for (let i = 0; i < 4; i++) {
    const big = i === 3,
      a = (i - 1.5) * (0.42 + 0.22 * fan),
      l = 12 + (fan > 0 ? 5 : 6) * fan + (big ? 1 : 0),
      at = d => [x + Math.sin(a) * (l + d) * 1.1, y - 29 - Math.cos(a) * (l + d)];
    piece(g, col, E(...at(0), big ? 6.4 : 4.6, big ? 7.4 : 5.8, a), 0.6);
    ink(g, '#F4A6C4', E(...at(3), big ? 3.2 : 2.2, big ? 2.6 : 2, a));
  }
}
/** her book, open, face down like a little roof, the middle of it at (x, y) */
function bookRoof(g, x, y, a) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  piece(g, WHITE, P([[-29, 12], [0, -6], [29, 12], [25, 16], [0, 2], [-25, 16]]), 0.6);
  piece(g, '#4F86C6', P([[-32, 8], [0, -15], [32, 8], [29, 14], [0, -7], [-29, 14]]), 0.8);
  ink(g, '#F2C65C', E(-15, -1, 5, 3, -0.6));
  g.restore();
}
/* her drawings, by name: [the hill, what her book does, her toes] lying down, or how she sits */
const LADY = {
  // asleep, breathing out and in, under more and more sand
  in0: { hill: 0, up: 0, fan: 0 },
  uit0: { hill: 0, up: 1, fan: 0 },
  in1: { hill: 1, up: 0, fan: 0 },
  uit1: { hill: 1, up: 1, fan: 0 },
  in2: { hill: 2, up: 0, fan: 0 },
  uit2: { hill: 2, up: 1, fan: 0 },
  in3: { hill: 3, up: 0, fan: 0 },
  uit3: { hill: 3, up: 1, fan: 0 },
  // (ten toes that ask for it)
  teen1: { hill: 3, up: 0, fan: 0.9 },
  teen2: { hill: 3, up: 0, fan: -0.5 },
  // a load lands: a snort, the book jumps, all her toes spread
  plof1: { hill: 1, up: 2, fan: 1 },
  plof2: { hill: 2, up: 2, fan: 1 },
  plof3: { hill: 3, up: 2, fan: 1 },
  // tickled
  kriebel1: { hill: 3, up: 1.4, fan: -1, laugh: true },
  kriebel2: { hill: 3, up: 2.2, fan: 1.2, laugh: true, cracks: 1 },
  // out she comes, shakes it off, laughs at who did it, and takes her book again
  omhoog: { sits: 'up' },
  schud1: { sits: 'shake', lean: -1 },
  schud2: { sits: 'shake', lean: 1 },
  lacht: { sits: 'laugh' },
  zwaait: { sits: 'wave' },
  boek: { hill: 0, up: 5.2, fan: 0, reads: true }
};
const LADY_NAMES = Object.keys(LADY);
/** two hands full of it, on its way through the air */
function drawSandLoad(g) {
  piece(g, HEAP[0], S([[12, 40], [14, 24], [26, 22], [34, 11], [46, 17], [58, 15], [64, 28], [74, 34], [66, 48], [46, 50], [26, 50]]));
  piece(g, HEAP[2], S([[24, 34], [30, 26], [42, 24], [54, 26], [60, 34], [46, 34], [36, 40]]), 0.6);
  piece(g, HEAP[1], E(10, 14, 4.5, 4), 0.4);
}
function drawZonnebader(g, f) {
  const p = LADY[LADY_NAMES[f]],
    burnt = '#CF7A5E',
    burnt2 = '#B5674F',
    skin = [burnt, burnt2],
    suit = '#3E9C93',
    suit2 = '#2F7F78',
    hat = '#F7E7B0',
    hat2 = '#E6CF8A',
    dark = '#4B3D3D';
  const towel = round([[18, 124], [342, 124], [342, 148], [18, 148]], 6);
  piece(g, WHITE, towel);
  stripes(g, towel, '#9ED9CF', 40, 16, true, 18);
  stripes(g, towel, '#F4A6C4', 40, 8, true, 38);
  const legs = () => {
    piece(g, burnt2, C(180, 126, 54, 128, 11.5, 9));
    piece(g, burnt, C(186, 120, 56, 122, 13, 10));
  };
  if (p.sits) {
    const how = p.sits,
      lean = p.lean || 0,
      fan = how === 'shake' ? lean : how === 'up' ? 1.2 : 0.3;
    legs();
    toesUp(g, 62, 121, burnt2, fan);
    toesUp(g, 36, 128, burnt, fan);
    // her book, slid off, beside her
    g.save();
    g.translate(308, 128);
    g.rotate(0.12);
    piece(g, '#4F86C6', round([[-22, -9], [22, -9], [22, 9], [-22, 9]], 3));
    ink(g, WHITE, P([[-19, 4], [21, 4], [21, 7], [-19, 7]]));
    ink(g, '#F2C65C', E(-2, -3, 6, 3.4));
    g.restore();
    g.save();
    g.translate(222, 134);
    g.rotate(lean * 0.13);
    g.translate(-222, -134);
    // the far arm
    const far = { up: [[176, 60], [160, 26]], shake: [[172, 78 - lean * 12], [146, 84 - lean * 22]], laugh: [[178, 88], [206, 100]], wave: [[172, 62], [156, 28]] }[how],
      near = { up: [[280, 58], [294, 24]], shake: [[280, 78 + lean * 12], [306, 84 + lean * 22]], laugh: [[284, 86], [242, 102]], wave: [[284, 88], [292, 120]] }[how];
    arm(g, burnt2, burnt2, [192, 66], ...far, 8.5, 9);
    piece(g, burnt, S([[178, 134], [180, 96], [188, 60], [206, 50], [240, 50], [256, 60], [264, 96], [266, 134]]));
    piece(g, suit2, S([[177, 122], [222, 116], [267, 122], [267, 136], [177, 136]]), 0.6);
    piece(g, suit, S([[186, 60], [206, 52], [222, 58], [240, 52], [258, 60], [261, 82], [222, 88], [183, 82]]), 0.6);
    // her head turned to her feet: whoever is there is in for it
    g.save();
    g.translate(222, 42);
    g.scale(-1, 1);
    head(g, 0, 0, how === 'shake' ? -lean * 0.24 : how === 'laugh' ? -0.14 : 0.04, {
      skin,
      r: 25,
      eyes: how === 'up' ? 'open' : 'glad',
      mouth: 'laugh',
      back: (_, r) => piece(g, dark, U(E(-8, 2, r + 4, r), E(-r + 2 - (how === 'shake' ? 8 : 0), 16, 12, 14))),
      top: (_, r) => {
        piece(g, hat, E(0, -r + 7, r + 24, 6), 0.7);
        piece(g, hat, S([[-r + 6, -r + 7], [-r + 11, -r - 4], [r - 11, -r - 4], [r - 6, -r + 7]]), 0.7);
        // (her sunglasses, pushed up on it)
        piece(g, dark, U(E(19, -r + 1, 8.5, 6), E(1, -r + 1, 8, 5.6), C(6, -r, 14, -r, 1.4)), 0.5);
        ink(g, 'rgba(255,255,255,.5)', U(E(22, -r - 1, 2.6, 1.6), E(4, -r - 1, 2.4, 1.5)));
      }
    });
    g.restore();
    arm(g, burnt, burnt, [254, 66], ...near, 8.5, 9);
    g.restore();
    // what is left of the hill: broken open round her, then a little on her lap, then none
    if (how === 'up') {
      piece(g, HEAP[0], S([[52, BED], [54, 122], [78, 96], [104, 104], [130, 88], [160, 104], [186, 98], [206, 118], [240, 116], [262, 100], [282, 118], [288, BED]]));
      piece(g, HEAP[1], S([[72, BED], [80, 126], [110, 114], [140, 110], [170, 122], [220, 130], [264, 122], [272, BED]]), 0.8);
    }
    if (how === 'shake') {
      piece(g, HEAP[0], S([[70, BED], [76, 132], [104, 114], [140, 110], [176, 118], [210, 126], [252, 128], [278, 138], [282, BED]]));
      piece(g, HEAP[1], S([[94, BED], [104, 132], [136, 122], [170, 130], [210, 140], [214, BED]]), 0.8);
    }
    if (how === 'up' || how === 'shake')
      for (const [x, y, r, c] of how === 'up'
        ? [[110, 60, 8, 0], [136, 36, 6, 1], [92, 84, 5, 1], [318, 62, 8, 0], [330, 90, 5, 1]]
        : lean < 0
          ? [[120, 72, 6, 0], [104, 96, 5, 1], [322, 52, 6, 1]]
          : [[126, 48, 5, 1], [326, 78, 7, 0], [312, 40, 4, 1]])
        piece(g, HEAP[c], P([[x - r, y + r * 0.3], [x - r * 0.4, y - r], [x + r * 0.8, y - r * 0.6], [x + r, y + r * 0.5], [x, y + r]]), 0.5);
    return;
  }
  legs();
  // lying on her back
  piece(g, burnt, S([[166, 135], [170, 108], [200, 98], [250, 100], [276, 114], [270, 136]]));
  piece(g, suit2, S([[164, 136], [167, 106], [188, 100], [192, 136]]), 0.6);
  piece(g, suit, S([[232, 136], [230, 98], [254, 100], [274, 114], [270, 136]]), 0.6);
  if (!p.hill && !p.reads) arm(g, burnt, burnt, [254, 114], [234, 126], [206, 112], 8, 8.5);
  // her head: crown away from her feet, nose to the sky, the hat still on
  const jolt = p.laugh ? 0.12 : 0;
  headUp(g, 294, 106, 0.08 + jolt, {
    skin,
    r: 25,
    eyes: p.reads ? 'open' : p.laugh ? 'glad' : 'shut',
    mouth: p.laugh ? 'laugh' : p.reads ? 'smile' : p.up ? 'oh' : 'smile',
    back: (_, r) => {
      piece(g, dark, U(E(-6, 0, r + 1, r), E(-r + 2, 14, 11, 12)));
    },
    top: (_, r) => {
      piece(g, dark, S([[r - 6, -r + 9], [2, -r + 3], [-r, -8], [-r + 1, 10], [-14, 4], [-8, -10]]), 0.5);
      piece(g, hat2, S([[-r + 2, -r + 8], [-r + 8, -r - 8], [r - 8, -r - 8], [r - 4, -r + 8]]), 0.7);
      piece(g, hat, E(0, -r + 8, r + 15, 5.5), 0.7);
      piece(g, dark, E(r - 13, -r + 1, 8, 5.6), 0.5);
      ink(g, 'rgba(255,255,255,.5)', E(r - 10, -r - 1, 2.6, 1.6));
    }
  });
  toesUp(g, 62, 121, burnt2, p.fan);
  if (p.hill) hill(g, HILLS[p.hill], p.cracks && [[[150, 30], [160, 50], [150, 66], [164, 88]], [[206, 38], [198, 58], [212, 74]], [[100, 74], [112, 88], [106, 106]]]);
  toesUp(g, 36, 128, burnt, p.fan);
  const by = 80 - p.up * 7;
  bookRoof(g, 284, by, p.reads ? -0.1 : p.up > 1.2 ? 0.16 : p.up * -0.05);
  if (p.reads) arm(g, burnt, burnt, [254, 114], [236, 84], [262, by + 10], 8, 8.5);
}

/* ---------------- the rainbow island ---------------- */

// candy floss: a pink cloud on a stick
function floss(g, x, y, k = 1) {
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  piece(g, '#E8D5B0', C(0, 50, 0, 6, 3), 0.5);
  piece(g, '#F4A6C4', U(E(0, -6, 20, 17), E(-14, 4, 13, 12), E(14, 4, 13, 12), E(0, -18, 14, 12)), 0.8);
  for (const [a, b] of [
    [-8, -10],
    [6, -16],
    [8, 2],
    [-10, 6]
  ])
    line(g, '#FBD3E2', 2, arc(a, b, 5, PI, 1.8 * PI, 4));
  g.restore();
}
function drawSpin(g) {
  floss(g, 35, 44);
}

// the candy floss seller at her cart, pink curls, a big candy floss on a stick for a sign.
// 0 spins (a stick in the machine, a little floss growing on it), 1 holds a candy floss out, 2 waves
function drawSuikerspin(g, f) {
  const cx = 160,
    [sk, sk2] = SKIN.rose,
    dress = '#BBA6EA',
    dress2 = '#9F88D6',
    curl = '#F4A6C4',
    curl2 = '#E48AAE';
  floss(g, 58, 66, 1.9); // the sign: a giant one on a pole
  piece(g, '#E8D5B0', C(58, 190, 58, 150, 4.5));
  if (f !== 1) arm(g, dress2, sk2, [cx + 26, 150], [cx + 46, 172], [cx + 64, 182], 9.5);
  piece(
    g,
    dress,
    S([
      [cx - 32, 124],
      [cx + 32, 124],
      [cx + 44, 170],
      [cx + 46, 200],
      [cx - 46, 200],
      [cx - 42, 170]
    ])
  );
  for (let k = 0; k < 3; k++) ink(g, '#FCF8F1', E(cx - 20 + k * 20, 172, 3, 3));
  cart(g, 54, 270, 192, 296, '#F8DDE4', '#EBC3D0', '#FCF8F1');
  // the machine: a round silver bowl on the cart
  piece(
    g,
    '#DAD6DE',
    S([
      [cx + 20, 168],
      [cx + 104, 168],
      [cx + 96, 194],
      [cx + 28, 194]
    ])
  );
  ink(
    g,
    '#BDB7C6',
    P([
      [cx + 22, 168],
      [cx + 102, 168],
      [cx + 100, 174],
      [cx + 24, 174]
    ])
  );
  if (f === 0) {
    piece(g, '#FBD3E2', U(E(cx + 62, 160, 24, 12), E(cx + 50, 156, 10, 8), E(cx + 76, 156, 10, 8)), 0.4);
    piece(g, '#E8D5B0', C(cx + 62, 158, cx + 40, 130, 2.6), 0.4);
    arm(g, dress, sk, [cx - 18, 140], [cx + 4, 154], [cx + 38, 132], 10);
  } else if (f === 1) {
    arm(g, dress, sk, [cx - 18, 140], [cx + 36, 136], [cx + 86, 120], 10);
    floss(g, cx + 94, 78, 0.9);
  } else if (f === 2) arm(g, dress, sk, [cx - 18, 140], [cx - 48, 104], [cx - 40, 62], 10);
  else if (f === 3) arm(g, dress, sk, [cx - 18, 140], [cx - 44, 158], [cx - 30, 176], 10);
  head(g, cx + 4, 86, f === 2 ? -0.1 : f === 3 ? 0.05 : f === 4 ? -0.08 : 0, {
    skin: [sk, sk2],
    r: 38,
    ear: true,
    eyes: f === 2 || f === 4 ? 'glad' : 'open',
    mouth: f === 2 ? 'laugh' : 'smile',
    back: (_, r) => piece(g, curl2, U(E(-12, 2, r + 4, r + 2), E(-r - 4, 22, 14, 14), E(-r + 6, 36, 13, 13))),
    top: (_, r) => {
      piece(
        g,
        curl,
        U(
          ...[
            [-28, -24],
            [-10, -36],
            [10, -38],
            [28, -28],
            [-34, -6],
            [36, -14]
          ].map(([a, b]) => E(a, b, 15, 13))
        ),
        0.7
      );
      for (const [a, b] of [
        [-10, -36],
        [10, -38],
        [-28, -24]
      ])
        line(g, curl2, 1.8, arc(a, b, 6, 0.9 * PI, 1.9 * PI, 4));
    },
    front: () => {
      piece(g, '#F2C65C', E(-6, -38, 6, 5), 0.5);
      if (f < 3) return;
      // the moustache: a tuft of floss either side of the nose, the ends curled up
      piece(
        g,
        '#EC5F98',
        U(
          E(8, 21, 10, 7.5),
          E(25, 21, 10, 7.5),
          C(4, 22, -14, 21, 7, 5.5),
          C(28, 22, 45, 20, 7, 5.5),
          C(-14, 21, -23, 11, 5.5, 4),
          C(45, 20, 53, 9, 5.5, 4),
          E(-20, 6, 4.5, 4.5),
          E(49, 5, 4.5, 4.5)
        ),
        0.8
      );
      for (const [x, y] of [
        [2, 20],
        [30, 20]
      ])
        line(g, '#F9A9C8', 2.4, arc(x, y, 5, PI, 1.8 * PI, 4));
    }
  });
  // (twirling its end, one hand up beside her face)
  if (f === 4) arm(g, dress, sk, [cx - 18, 140], [cx - 50, 130], [cx - 24, 95], 10);
}

// the alpaca: fluffy cream wool, a long neck, pompom ears, a lilac blanket with pink tassels.
// 0 stands, 1 and 2 walk, 3 is happy (a hop, its head up, eyes shut)
// its own fluff as a hairdo, each standing and walking: 4-6 a quiff, 7-9 a mohawk, 10-12 all of it over its eyes; 13 and 14
// shake it loose. The bubble gum (candy.js): 15 and 16 chew, 17 blows, 18 and 19 blows with its legs dangling, 20 sits with the
// gum over its face, 21 licks it off
function drawAlpaca(g, f) {
  const c = '#F4ECDC',
    c2 = '#E2D6C1',
    c3 = '#D3BFA6',
    hair = f >= 4 && f <= 12 ? 1 + Math.floor((f - 4) / 3) : 0,
    w = hair ? (f - 4) % 3 : f < 3 ? f : 0,
    shake = f === 13 ? 1 : f === 14 ? -1 : 0,
    chew = f === 15 || f === 16,
    air = f === 18 || f === 19,
    blow = f === 17 || air,
    sit = f === 20 || f === 21,
    sw = w === 1 ? 1 : w === 2 ? -1 : 0,
    up = f === 3 ? -2 : sit ? 38 : 6,
    tilt = f === 3 ? -0.18 : shake ? (shake > 0 ? 0.1 : -0.2) : blow ? -0.06 : hair === 1 ? -0.07 : f === 16 ? 0.03 : 0;
  g.save();
  g.translate(0, up);
  const legs = (x, s, col, tuck) =>
    sit
      ? piece(g, col, C(x, 170, x + (x > 100 ? 34 : 22), 178, 9, 8))
      : air
        ? piece(g, col, C(x, 168, x + (f === 18 ? s : -s) * 15, 206, 9, 8))
        : piece(g, col, C(x, 168, x + s * 7 + tuck, 212 - Math.abs(tuck) * 0.4, 9, 8));
  for (const [x, s] of [
    [70, air ? 1 : sw],
    [126, air ? -1 : -sw]
  ])
    legs(x, s, c2, f === 3 ? -8 : 0);
  piece(g, c2, U(E(50, 138, 14, 12))); // the tail tuft
  piece(
    g,
    c,
    U(
      E(98, 146, 54, 34),
      E(64, 138, 26, 24),
      E(130, 138, 28, 26),
      E(80, 120, 22, 18),
      E(112, 118, 22, 18),
      E(96, 170, 40, 16)
    )
  );
  for (const [x, s] of [
    [82, air ? -1 : -sw],
    [138, air ? 1 : sw]
  ])
    legs(x, s, c, f === 3 ? 8 : 0);
  // the blanket over its back
  const bl = S([
    [70, 112],
    [128, 112],
    [134, 142],
    [66, 142]
  ]);
  piece(g, '#BBA6EA', bl, 0.7);
  ink(
    g,
    '#F4A6C4',
    P([
      [66, 130],
      [134, 130],
      [134, 136],
      [66, 136]
    ])
  );
  for (let k = 0; k < 5; k++)
    piece(g, '#F4A6C4', U(C(72 + k * 15, 142, 72 + k * 15, 152, 2), E(72 + k * 15, 155, 4, 4)), 0.4);
  // the neck and the head, tilted up when it is happy
  g.save();
  g.translate(140, 130);
  g.rotate(tilt);
  g.translate(-140, -130);
  piece(g, c, U(C(138, 132, 148, 66, 17, 15), E(142, 98, 18, 16), E(150, 76, 16, 14)));
  for (const [x, y] of [
    [130, 108],
    [136, 88]
  ])
    piece(g, c2, E(x, y, 7, 6), 0.3);
  for (const [x, col] of [
    [136, '#F4A6C4'],
    [160, '#BBA6EA']
  ]) {
    // (the ears fly out to the side when it shakes its head)
    const ex = shake ? -shake * 16 : 0,
      ey = shake ? 10 : 0;
    piece(g, c2, C(x - 4, 44, x - 6 + ex, 26 + ey, 5, 4));
    piece(g, col, E(x - 6 + ex, 22 + ey, 8, 8), 0.5);
  }
  piece(g, c, U(E(156, 52, 22, 20), E(172, 60, 15, 12)));
  if (!hair && !shake) piece(g, c2, U(E(144, 34, 10, 8), E(156, 30, 10, 8), E(168, 36, 9, 7)), 0.4); // its fringe
  if (!sit) ink(g, '#D9C5B4', E(182, 60, 5, 4));
  if (f === 3 || shake) line(g, DARK, 2.4, arc(160, 52, 5, 1.2 * PI, 1.8 * PI));
  else if (blow || sit) {
    // (big eyes, on the bubble before its nose)
    ink(g, '#fff', E(160, 48, 8, 8.5));
    ink(g, DARK, E(163.5, sit ? 51 : 50, 4, 4.6));
  } else if (hair !== 3) eye(g, 160, 50, 5);
  if (chew) {
    // (its jaw goes round: over to the one side, over to the other)
    const j = f === 15 ? -4 : 4;
    piece(g, c, E(174 + j, 68, 11, 7.5), 0.4);
    line(g, MOUTH, 2.2, [
      [167 + j, 65],
      [174 + j, 67 + (f === 15 ? 1 : -1)],
      [181 + j, 64]
    ]);
  } else if (blow) piece(g, '#F2C7C0', E(183, 66, 5, 5.5), 0.5);
  else if (!sit) line(g, MOUTH, 2.2, arc(176, 64, 5, 0.2 * PI, 0.8 * PI));
  cheek(g, 168, blow ? 63 : 64, blow ? 8 : 6, blow ? 6 : 4);
  const tuft = pts => U(...pts.map(([x0, y0, x1, y1]) => C(x0, y0, x1, y1, 9, 3.5)));
  if (hair === 1) {
    // a splendid quiff, swept up and over to the front
    piece(
      g,
      c2,
      S([
        [136, 46],
        [130, 28],
        [142, 11],
        [164, 5],
        [184, 10],
        [191, 24],
        [184, 31],
        [174, 27],
        [172, 36],
        [160, 42]
      ]),
      0.8
    );
    line(g, c3, 2.6, [
      [142, 36],
      [146, 22],
      [162, 14],
      [178, 18]
    ]);
    line(g, c3, 2.6, [
      [154, 36],
      [160, 26],
      [172, 23]
    ]);
  } else if (hair === 2) {
    // a mohawk, from its forehead all the way down its neck
    piece(
      g,
      c2,
      tuft([
        [170, 38, 182, 14],
        [160, 36, 165, 7],
        [148, 38, 145, 6],
        [138, 46, 123, 20],
        [133, 60, 109, 41],
        [131, 76, 103, 64],
        [130, 92, 103, 88],
        [128, 106, 106, 110]
      ]),
      0.8
    );
    for (const [x0, y0, x1, y1] of [
      [168, 32, 175, 20],
      [159, 28, 162, 15],
      [148, 29, 146, 15],
      [135, 38, 128, 27],
      [126, 54, 116, 46],
      [121, 72, 110, 67],
      [120, 90, 109, 89]
    ])
      line(g, c3, 2.2, [
        [x0, y0],
        [x1, y1]
      ]);
  } else if (hair === 3) {
    // all of it down over its eyes: only the nose sticks out
    piece(
      g,
      c2,
      U(
        E(152, 32, 23, 16),
        C(140, 34, 134, 58, 9, 6),
        C(150, 36, 147, 66, 9, 6),
        C(161, 36, 160, 66, 9, 6),
        C(170, 34, 172, 49, 9, 5)
      ),
      0.8
    );
    piece(g, c, E(177, 62, 11, 9.5), 0.4);
    ink(g, '#D9A9A0', E(184, 58, 5, 4));
    line(g, MOUTH, 2.2, arc(178, 64, 5, 0.2 * PI, 0.8 * PI));
    for (const x of [143, 155, 166])
      line(g, c3, 2.4, [
        [x + 2, 26],
        [x - 1, 44],
        [x, 58]
      ]);
  } else if (shake) {
    piece(
      g,
      c2,
      tuft([
        [146, 36, 146 - shake * 26, 26],
        [156, 34, 156 - shake * 26, 14],
        [166, 38, 166 - shake * 22, 22]
      ]),
      0.6
    );
  }
  if (sit) {
    // the gum, all over its face; the second time most of it is licked off
    const pk = '#F58BB4',
      pk2 = '#E0689A';
    if (f === 20) {
      piece(
        g,
        pk,
        U(
          E(171, 63, 18, 14),
          E(155, 65, 10, 9),
          E(184, 55, 7, 7),
          E(164, 75, 10, 9),
          C(160, 76, 158, 91, 5, 4.5),
          C(177, 72, 179, 84, 5, 4.5)
        ),
        0.8
      );
      line(g, '#FBC6DA', 3.4, arc(171, 63, 10, 1.05 * PI, 1.5 * PI));
      ink(g, pk2, E(181, 66, 2.4, 2));
    } else {
      piece(g, pk, U(E(178, 55, 9, 7), C(174, 56, 164, 60, 4, 3)), 0.6);
      piece(g, '#E8647F', U(C(176, 72, 189, 66, 5, 5), C(189, 66, 188, 54, 5, 4.5)), 0.6);
    }
  }
  g.restore();
  g.restore();
}

/** the maypole's ribbons in a knot: wound round the pole, and one enormous bow */
export const KNOOP = {
  w: 260,
  h: 230,
  draw(g) {
    const R = '#e98f8f',
      M = '#9ed9cf';
    for (let i = 0; i < 6; i++) piece(g, i % 2 ? M : R, C(116, 18 + i * 36, 144, 28 + i * 36, 8), 0.5);
    // (the two ends hang down, then the loops, then the knot itself)
    piece(
      g,
      M,
      strip(
        [
          [122, 122],
          [96, 160],
          [100, 200],
          [82, 214]
        ],
        9
      ),
      0.6
    );
    piece(
      g,
      R,
      strip(
        [
          [138, 122],
          [164, 158],
          [158, 196],
          [178, 212]
        ],
        9
      ),
      0.6
    );
    for (const [d, c, c2] of [
      [-1, R, '#d47676'],
      [1, M, '#7fc4b8']
    ]) {
      const X = x => 130 + d * x;
      piece(
        g,
        c,
        S([
          [X(4), 106],
          [X(40), 62],
          [X(92), 50],
          [X(116), 82],
          [X(112), 126],
          [X(84), 150],
          [X(40), 134],
          [X(4), 118]
        ])
      );
      ink(
        g,
        c2,
        S([
          [X(28), 106],
          [X(56), 82],
          [X(88), 76],
          [X(98), 98],
          [X(88), 122],
          [X(56), 122]
        ])
      );
    }
    piece(
      g,
      '#F2D86B',
      S([
        [112, 92],
        [148, 92],
        [152, 112],
        [148, 132],
        [112, 132],
        [108, 112]
      ])
    );
  }
};

/** the alpaca's bubble of gum: a round of thin pink paper with a shine */
export const KAUWBEL = {
  w: 100,
  h: 100,
  draw(g) {
    piece(g, '#F79FC1', E(50, 50, 43, 43));
    ink(g, '#F9B4CF', E(47, 46, 34, 33));
    line(g, '#FFF0F6', 5, arc(50, 50, 31, 1.08 * PI, 1.42 * PI, 8));
    ink(g, '#FFF0F6', E(37, 71, 3.4, 3.4));
  }
};

// the little monkey: brown with a cream face and big round ears, a curly tail.
// 0 sits, 1 claps and grins, 2 hangs by one arm (holding on over its head), 3 waves
function drawAapje(g, f) {
  const c = '#A9825A',
    c2 = '#8D6A48',
    face = '#F4DCC0',
    hang = f === 2,
    dy = 0;
  g.save();
  g.translate(0, dy);
  piece(
    g,
    c2,
    strip(
      [
        [54, 160],
        [30, 150],
        [22, 124],
        [36, 112],
        [46, 124]
      ],
      4.5
    ),
    0.6
  ); // the tail
  if (hang) {
    piece(g, c2, U(C(70, 150, 64, 184, 8), C(94, 150, 100, 182, 8)));
    piece(g, c, U(E(62, 186, 9, 7), E(102, 184, 9, 7)));
  } else {
    piece(g, c2, U(C(62, 162, 52, 178, 9), C(98, 162, 112, 176, 9)));
    piece(g, c, U(E(50, 180, 12, 7), E(116, 178, 12, 7)));
  }
  piece(g, c, E(80, 138, 30, 32));
  piece(g, face, E(84, 146, 18, 20), 0.4);
  // the arms
  if (f === 1) {
    piece(g, c, U(C(60, 124, 96, 128, 7), C(104, 122, 100, 128, 7)));
    piece(g, face, U(E(98, 124, 7, 7), E(106, 122, 7, 7)), 0.5);
  } else if (f === 2) {
    piece(g, c, C(94, 116, 92, 30, 7.5, 7));
    piece(g, face, E(92, 26, 8, 8), 0.5);
    piece(g, c, C(62, 122, 54, 150, 7));
  } else if (f === 3) {
    piece(g, c, C(100, 118, 122, 74, 7.5, 7));
    piece(g, face, E(124, 70, 8, 8), 0.5);
    piece(g, c, C(62, 122, 58, 158, 7));
  } else {
    piece(g, c, U(C(62, 122, 58, 160, 7), C(102, 122, 108, 158, 7)));
    piece(g, face, U(E(58, 162, 6.5, 6), E(108, 160, 6.5, 6)), 0.5);
  }
  // the head
  const hy = hang ? 74 : 82;
  for (const x of [56, 118]) {
    piece(g, c, E(x, hy - 4, 13, 13));
    ink(g, face, E(x, hy - 4, 7, 7));
  }
  piece(g, c, E(88, hy, 30, 28));
  piece(
    g,
    face,
    S([
      [70, hy - 6],
      [86, hy - 16],
      [92, hy - 8],
      [98, hy - 16],
      [112, hy - 4],
      [112, hy + 16],
      [90, hy + 24],
      [68, hy + 14]
    ]),
    0.4
  );
  piece(g, c2, U(E(80, hy - 30, 6, 5), E(88, hy - 32, 6, 5)), 0.3);
  if (f === 1) {
    line(g, DARK, 2.4, arc(84, hy + 2, 4.5, 1.2 * PI, 1.8 * PI));
    line(g, DARK, 2.4, arc(102, hy + 2, 4.5, 1.2 * PI, 1.8 * PI));
    ink(g, MOUTH, gg => {
      gg.moveTo(102, hy + 12);
      gg.arc(94, hy + 12, 8, 0, PI);
      gg.closePath();
    });
  } else {
    eye(g, 84, hy - 1, 4.4);
    eye(g, 102, hy - 1, 4.4);
    line(g, MOUTH, 2.2, arc(94, hy + 10, 6, 0.2 * PI, 0.8 * PI));
  }
  ink(g, '#C99B85', U(E(90, hy + 6, 1.6, 1.4), E(96, hy + 6, 1.6, 1.4)));
  cheek(g, 76, hy + 10, 5, 3.5);
  cheek(g, 108, hy + 8, 5, 3.5);
  g.restore();
}

// a child of the island: a boy with dark curls, a yellow shirt, mint dungarees.
// 0 stands, 1 and 2 walk, 3 jumps for joy, both arms up; 4 says hello with both cheeks full, 5 and out comes a gumball;
// 6 does not understand it, a hand on his curls
function drawKind(g, f) {
  const cx = 90,
    [sk, sk2] = SKIN.brown,
    shirt = '#F2C65C',
    shirt2 = '#D9A93E',
    dung = '#7CC2B6',
    dung2 = '#5FA89C',
    shoe = '#E8505B',
    shoe2 = '#C93C48';
  const s = f === 1 || f === 7 ? 1 : f === 2 || f === 8 ? -1 : 0,
    jump = f === 3,
    full = f === 4 || f === 5,
    puzzled = f === 6,
    // (dancing: both hands held out to whoever is before him; 8 on the other foot)
    hands = f === 7 || f === 8,
    up = jump ? -12 : 0;
  g.save();
  g.translate(0, up);
  if (jump) {
    leg(g, dung2, shoe2, [cx - 8, 190], [cx - 20, 206], [cx - 16, 226], 10);
    leg(g, dung, shoe, [cx + 10, 190], [cx + 22, 206], [cx + 20, 226], 10.5);
  } else {
    leg(g, dung2, shoe2, [cx - 8, 190], [cx - 8 - s * 8, 212], [cx - 10 - s * 14, 230], 10);
    leg(g, dung, shoe, [cx + 10, 190], [cx + 10 + s * 8, 212], [cx + 10 + s * 14, 230], 10.5);
  }
  if (jump) arm(g, shirt2, sk2, [cx + 16, 128], [cx + 30, 100], [cx + 36, 70], 8.5, 8.5);
  else if (full) arm(g, shirt2, sk2, [cx + 16, 128], [cx + 44, 122], [cx + 56, 92], 8.5, 8.5);
  else if (hands) arm(g, shirt2, sk2, [cx + 16, 128], [cx + 44, 136], [cx + 74, 122], 8.5, 8.5);
  else arm(g, shirt2, sk2, [cx + 16, 128], [cx + 20 + s * 6, 152], [cx + 22 + s * 12, 176], 8.5, 8.5);
  piece(
    g,
    shirt,
    S([
      [cx - 26, 116],
      [cx + 26, 116],
      [cx + 32, 150],
      [cx + 30, 196],
      [cx - 30, 196],
      [cx - 32, 150]
    ])
  );
  const dg = S([
    [cx - 22, 140],
    [cx + 22, 140],
    [cx + 30, 196],
    [cx - 30, 196]
  ]);
  piece(g, dung, dg, 0.6);
  line(g, dung2, 3, [
    [cx - 18, 140],
    [cx - 14, 118]
  ]);
  line(g, dung2, 3, [
    [cx + 18, 140],
    [cx + 14, 118]
  ]);
  piece(
    g,
    dung2,
    round(
      [
        [cx - 9, 150],
        [cx + 9, 150],
        [cx + 9, 164],
        [cx - 9, 164]
      ],
      3
    ),
    0.4
  );
  for (const x of [cx - 15, cx + 15]) ink(g, '#F2C65C', E(x, 142, 2.6, 2.6));
  if (jump) arm(g, shirt, sk, [cx - 16, 128], [cx - 34, 100], [cx - 36, 68], 9, 9);
  else if (puzzled) arm(g, shirt, sk, [cx - 16, 128], [cx - 52, 108], [cx - 40, 62], 9, 9);
  else if (hands) arm(g, shirt, sk, [cx - 14, 130], [cx + 26, 156], [cx + 70, 142], 9, 9);
  else arm(g, shirt, sk, [cx - 16, 128], [cx - 18 - s * 6, 152], [cx - 16 - s * 12, 178], 9, 9);
  head(g, cx + 2, 76, jump ? -0.1 : 0, {
    skin: [sk, sk2],
    r: 40,
    ear: true,
    eyes: jump || hands ? 'glad' : 'open',
    mouth: jump || hands ? 'laugh' : full ? 'none' : puzzled ? 'oh' : 'smile',
    back: (_, r) =>
      piece(
        g,
        '#4B3D3D',
        U(
          ...[
            [-30, -14],
            [-36, 8],
            [-26, 26]
          ].map(([a, b]) => E(a, b, 16, 15))
        )
      ),
    front: () => {
      if (!full) return;
      // (as round as two apples)
      for (const [x, y, r] of [
        [-9, 26, 20],
        [40, 23, 18]
      ]) {
        piece(g, sk, E(x, y, r, r - 1), 0.6);
        ink(g, 'rgba(240,120,140,.5)', E(x, y + 2, r * 0.55, r * 0.45));
      }
      if (f === 5) ink(g, MOUTH, E(17, 27, 6, 6.5));
      else
        line(g, MOUTH, 2.8, [
          [13, 26],
          [21, 26]
        ]);
    },
    top: () =>
      piece(
        g,
        '#4B3D3D',
        U(
          ...[
            [-26, -26],
            [-8, -38],
            [12, -38],
            [28, -28],
            [36, -14],
            [-36, -10]
          ].map(([a, b]) => E(a, b, 14, 12))
        )
      )
  });
  g.restore();
}

/** every card: { w, h, draw, frames, size, does } */
/** a bottle with a message: pale green glass, a cork, a rolled-up note with a red ribbon inside; it lies a little tilted */
function drawFles(g) {
  g.save();
  g.translate(60, 70);
  g.rotate(-0.5);
  piece(g, '#9fd8b8', U(C(0, 34, 0, -8, 24), C(0, -14, 0, -44, 10))); // the body and the neck
  ink(g, '#c6ecd6', C(-11, 30, -11, -6, 4)); // a shine down the glass
  piece(g, '#fbf5ea', C(4, 26, 4, -2, 9), 0.3);
  line(g, '#e8505b', 3, [
    [-5, 12],
    [13, 12]
  ]); // the note, and its ribbon
  piece(g, '#b98f5c', C(0, -44, 0, -54, 9)); // the cork
  g.restore();
}
// the cow and her calf: white with soft brown-black patches, a pink muzzle, a bell on a strap (the calf: smaller and rounder,
// no horns, no bell). 0 stands, 1-2 walk, 3 the cow moos (head up, mouth open, eyes shut happily) / the calf jumps for joy
const COW = { c: WHITE, c2: '#E6DED2', spot: '#5E4A42', pink: '#F4B8C4', horn: '#F2E3B8' };
function bovine(g, f, calf) {
  // the last two: lying down, asleep, and lying with her head up and her eyes open
  const first = calf ? 8 : 7,
    lie = f >= first,
    doze = f === first;
  if (lie) f = 0;
  const k = COW,
    sw = f === 1 ? 1 : f === 2 ? -1 : 0,
    joy = f === 3,
    jump = calf && joy,
    // (farm-jokes.js: the cow's lick, 4 low, 5, 6 high; the calf learning to moo, 4 a peep, 5 half a moo, 6 a whole one,
    //  7 astonished at it)
    lick = !calf && f > 3 ? f - 3 : 0,
    try_ = calf && f > 3 ? f - 3 : 0,
    moo = !calf && joy;
  const legLen = jump ? 26 : 50;
  const leg = (x, s, col) => {
    const dx = jump ? (x < 120 ? 10 : -10) : s * 8;
    piece(g, col, C(x, 150, x + dx, 150 + legLen, 11, 10));
    piece(g, k.spot, E(x + dx, 154 + legLen, 10.5, 6.5), 0.3);
  };
  g.save();
  if (jump) g.translate(0, -20);
  if (lie) g.translate(0, 44);
  else
    for (const [x, s] of [
      [80, sw],
      [150, -sw]
    ])
      leg(x, s, k.c2);
  piece(
    g,
    k.c2,
    strip(
      [
        [50, 108],
        [40, 128],
        [38, 156]
      ],
      3.2
    ),
    0.4
  );
  piece(g, k.spot, E(38, 160, 6, 9), 0.3); // the tail and its tuft
  if (!calf && !lie) {
    // the udder, between her legs, with two teats (nobody milks her)
    for (const x of [114, 130]) piece(g, '#EE9FB2', C(x, 166, x, 178, 4.5, 4), 0.3);
    piece(g, '#F6BCC8', E(122, 156, 20, 16), 0.4);
  }
  const body = calf ? E(116, 122, 64, 44) : U(E(115, 118, 74, 44), E(80, 112, 30, 28));
  piece(g, k.c, body);
  within(g, body, () => {
    g.fillStyle = k.spot;
    for (const [x, y, rx, ry, r] of calf
      ? [
          [96, 104, 20, 15, 0.3],
          [146, 132, 17, 12, -0.2]
        ]
      : [
          [82, 98, 24, 18, 0.4],
          [136, 128, 22, 15, -0.3],
          [158, 96, 13, 10, 0.2]
        ]) {
      g.beginPath();
      g.ellipse(x, y, rx, ry, r, 0, PI * 2);
      g.fill();
    }
  });
  if (lie)
    // (her legs folded under her)
    for (const x of [72, 142]) {
      piece(g, k.c, C(x, 152, x + 34, 155, 11, 9));
      piece(g, k.spot, E(x + 42, 156, 8, 7), 0.3);
    }
  else
    for (const [x, s] of [
      [94, -sw],
      [164, sw]
    ])
      leg(x, s, k.c);
  // the head, on the right; up when she moos
  const hx = calf ? 198 : 204,
    hy = doze ? 112 : moo ? 70 : calf ? [92, 88, 78, 64, 86][try_] : [84, 92, 76, 60][lick];
  // (the neck slim and high, into the body's shoulder: a thick one hung under the head like a white bib)
  piece(g, k.c, C(162, 106, hx - 10, hy + 6, 22, 18));
  if (!calf)
    for (const [x0, y0, x1, y1] of [
      [hx - 16, hy - 24, hx - 26, hy - 42],
      [hx + 4, hy - 28, hx + 12, hy - 44]
    ])
      piece(g, k.horn, C(x0, y0, x1, y1, 4.5, 2.5), 0.4);
  piece(g, k.c2, E(hx - 30, hy - 14, 14, 7, -0.45)); // the ear
  piece(g, k.c, E(hx, hy, calf ? 30 : 31, calf ? 29 : 31));
  ink(g, k.spot, E(hx - 8, hy - 16, 13, 9, 0.2));
  ink(g, '#F4C7CF', E(hx - 30, hy - 14, 8, 3.5, -0.45));
  piece(g, k.pink, E(hx + 18, hy + 17, 19, 14, 0.15), 0.5);
  for (const [x, y] of [
    [hx + 13, hy + 14],
    [hx + 26, hy + 15]
  ])
    ink(g, '#C98A98', E(x, y, 2.6, 2));
  if (lick)
    piece(
      g,
      '#EE8FA2',
      S([
        [hx + 14, hy + 20],
        [hx + 28, hy + 18],
        [hx + 38, hy + [0, 34, 8, -16][lick]],
        [hx + 44, hy + [0, 38, 2, -26][lick]],
        [hx + 46, hy + [0, 47, 12, -16][lick]],
        [hx + 36, hy + [0, 48, 24, 4][lick]],
        [hx + 24, hy + 32]
      ]),
      0.4
    );
  if (doze) line(g, DARK, 2.4, arc(hx + 4, hy - 10, 6.5, 0.2 * PI, 0.8 * PI));
  else if (joy || lick === 3 || try_ === 3) line(g, DARK, 2.4, arc(hx + 4, hy - 4, 5.5, 1.2 * PI, 1.8 * PI));
  else if (try_ === 4) {
    ink(g, '#ffffff', E(hx + 4, hy - 6, 9.5, 10.5));
    ink(g, DARK, E(hx + 5, hy - 6, 5, 5.6));
  } else eye(g, hx + 4, hy - 6, 5.6);
  cheek(g, hx - 2, hy + 10, 7, 4.5);
  if (moo) ink(g, MOUTH, E(hx + 22, hy + 26, 7.5, 6.5));
  else if (try_)
    ink(
      g,
      MOUTH,
      E(
        hx + 21,
        hy + 24,
        ...[
          [0, 0],
          [4, 3.5],
          [8, 7],
          [13, 13],
          [4, 5]
        ][try_]
      )
    );
  else if (lick);
  else line(g, MOUTH, 2, arc(hx + 18, hy + 22, 5, 0.2 * PI, 0.8 * PI));
  if (!calf) {
    line(g, '#C9433F', 4, [
      [hx - 22, hy + 16],
      [hx - 10, hy + 24],
      [hx + 4, hy + 22]
    ]);
    piece(
      g,
      '#F2C65C',
      U(
        P([
          [hx - 17, hy + 22],
          [hx - 5, hy + 22],
          [hx - 2, hy + 37],
          [hx - 20, hy + 37]
        ]),
        E(hx - 11, hy + 39, 3.5, 2.5)
      ),
      0.5
    );
  } // the bell on its strap
  g.restore();
}
function drawKoe(g, f) {
  bovine(g, f, false);
}
function drawKalf(g, f) {
  g.save();
  g.translate(-4, 190 - 220 * 0.78);
  g.scale(0.78, 0.78);
  bovine(g, f, true);
  g.restore();
}

// the goat: small and cream, little curved horns, a beard, perky ears. 0 stands, 1-2 walk, 3 rears up on its hind legs
function drawGeit(g, f) {
  const c = '#F6EEDD',
    c2 = '#E4D8C2',
    hoof = '#7A6250',
    sw = f === 1 ? 1 : f === 2 ? -1 : 0,
    rear = f === 3;
  g.save();
  if (rear) {
    g.translate(62, 204);
    g.rotate(-0.5);
    g.translate(-62, -204);
  }
  const leg = (x, s, col, tuck) => {
    const ex = tuck ? x + 16 : f === 4 ? 102 + (x - 102) * 0.3 : x + s * 7,
      ey = tuck ? 176 : 202;
    piece(g, col, C(x, 146, ex, ey, 6.5, 5.5));
    piece(g, hoof, E(ex, ey + 2, 6, 4), 0.3);
  };
  for (const [x, s] of [
    [62, sw],
    [118, -sw]
  ])
    leg(x, s, c2, rear && x > 100);
  piece(g, c, U(C(44, 110, 34, 92, 6, 4))); // the little tail, up
  piece(g, c, U(E(88, 124, 50, 30), E(60, 118, 22, 22)));
  ink(g, c2, E(86, 132, 30, 10));
  for (const [x, s] of [
    [74, -sw],
    [130, sw]
  ])
    leg(x, s, c, rear && x > 100);
  // the head
  const hx = 150,
    hy = 74;
  piece(g, c, C(122, 112, hx - 6, hy + 8, 18, 14));
  piece(
    g,
    '#C9A46A',
    strip(
      [
        [hx - 6, hy - 16],
        [hx - 18, hy - 34],
        [hx - 34, hy - 38],
        [hx - 40, hy - 28]
      ],
      4
    ),
    0.4
  ); // the curved horn
  piece(g, c2, E(hx - 22, hy - 4, 16, 6.5, -0.25)); // the ear, sticking out
  ink(g, '#F4C7CF', E(hx - 22, hy - 4, 9, 3, -0.25));
  piece(g, c, U(E(hx, hy, 20, 19), E(hx + 16, hy + 10, 14, 11, 0.3)));
  piece(
    g,
    c2,
    strip(
      [
        [hx + 10, hy + 20],
        [hx + 8, hy + 34],
        [hx + 4, hy + 42]
      ],
      4.5
    ),
    0.4
  ); // the beard
  eye(g, hx + 2, hy - 4, 4.8);
  cheek(g, hx + 2, hy + 8, 6, 4);
  ink(g, '#B08A7A', E(hx + 26, hy + 8, 2.4, 2));
  line(g, MOUTH, 2, arc(hx + 20, hy + 14, 4, 0.2 * PI, 0.8 * PI));
  g.restore();
}

/** a telescope on its tripod: three wooden legs, a brass tube with dark bands, a big lens at the front (looking up and to the right) */
function drawKijker(g) {
  // (the feet end a little above the card's edge: below it they were cut off and seemed to stand in the floor)
  for (const [x, y] of [
    [36, 184],
    [86, 188],
    [131, 182]
  ])
    piece(g, '#8d6a48', C(84, 104, x, y, 3.5, 3), 0.4); // (the legs as pieces, not lines: a line is not part of the cut, and the telescope floated)
  piece(g, '#7a5a3e', E(84, 104, 9, 9));
  g.save();
  g.translate(84, 92);
  g.rotate(-0.42);
  piece(g, '#e0b453', U(C(-58, 0, 30, 0, 13), C(30, 0, 62, 0, 18)));
  for (const x of [-34, 12, 40])
    ink(
      g,
      '#b98a3a',
      S([
        [x - 3, -16],
        [x + 3, -16],
        [x + 3, 16],
        [x - 3, 16]
      ])
    );
  ink(g, '#f6dfa6', C(-50, -6, 50, -6, 3));
  piece(g, '#8fc3e0', E(64, 0, 5, 16));
  piece(g, '#7a5a3e', C(-64, 0, -58, 0, 7));
  g.restore();
}
/** a hanging basket chair: a rope from the ceiling, a round woven basket open at the front, a pink cushion in it */
function drawHangstoel(g) {
  piece(g, '#d8c9a8', C(100, 0, 100, 132, 3.5), 0.3);
  piece(g, '#c9a46a', E(100, 138, 12, 9)); // (the rope as a piece: a line is not part of the cut, so the chair hung from nothing)
  piece(g, '#e8c896', E(100, 226, 84, 86));
  g.save();
  g.beginPath();
  g.ellipse(100, 226, 80, 82, 0, 0, Math.PI * 2);
  g.clip();
  for (let i = -8; i <= 8; i++) {
    line(g, '#d2ad74', 3, [
      [100 + i * 16 - 40, 140],
      [100 + i * 16 + 40, 312]
    ]);
    line(g, '#d2ad74', 3, [
      [100 + i * 16 + 40, 140],
      [100 + i * 16 - 40, 312]
    ]);
  }
  g.restore(); // (the weave, kept inside the basket)
  piece(g, '#b98a54', E(100, 214, 64, 66));
  piece(g, '#f4a6c4', E(100, 196, 46, 40), 0.3);
  piece(g, '#f8c6d8', E(100, 268, 58, 18), 0.3);
  ink(g, '#fbe3ea', E(84, 182, 12, 9));
}
/** the castle's kitten: a little ginger cat with a white chest. 0 sits and looks, 1 happy (eyes shut, a paw up, tail high) */
function drawPoes(g, f) {
  const o = '#F2B56B',
    o2 = '#E2955A',
    w = '#FCF8F1';
  piece(g, o2, C(118, 150, 138, f ? 70 : 108, 9)); // the tail
  piece(g, o, E(82, 138, 42, 34));
  piece(g, w, E(78, 146, 22, 20), 0.3); // body and chest
  piece(g, o, E(58, 164, 12, 8));
  piece(g, o, E(100, 166, 12, 8)); // the front paws
  if (f) piece(g, o, C(104, 140, 118, 104, 8)); // a paw up
  piece(
    g,
    o,
    S([
      [52, 74],
      [58, 42],
      [74, 64]
    ])
  );
  piece(
    g,
    o,
    S([
      [92, 64],
      [108, 42],
      [112, 74]
    ])
  ); // ears
  ink(
    g,
    '#F4A6C4',
    S([
      [57, 66],
      [60, 50],
      [69, 63]
    ])
  );
  ink(
    g,
    '#F4A6C4',
    S([
      [97, 63],
      [105, 50],
      [107, 66]
    ])
  );
  piece(g, o, E(82, 84, 34, 30)); // the head
  for (const [x, y] of [
    [66, 72],
    [82, 66],
    [98, 72]
  ])
    ink(g, o2, E(x, y, 3, 6)); // stripes
  if (f) {
    line(g, '#33262E', 2.4, [
      [66, 86],
      [70, 82],
      [74, 86]
    ]);
    line(g, '#33262E', 2.4, [
      [90, 86],
      [94, 82],
      [98, 86]
    ]);
  } else {
    eye(g, 70, 86, 4.6);
    eye(g, 94, 86, 4.6);
  }
  ink(
    g,
    '#E8808F',
    S([
      [79, 94],
      [85, 94],
      [82, 98]
    ])
  );
  ink(g, 'rgba(240,120,150,.4)', E(62, 96, 7, 5));
  ink(g, 'rgba(240,120,150,.4)', E(102, 96, 7, 5));
}
/** only the kitten's tail, sticking out from where it hides: it curls one way, then the other */
function drawStaart(g, f) {
  piece(
    g,
    '#E2955A',
    S(
      [
        [20, 96],
        [26, 60],
        [38, 34],
        [54, 22],
        [64, 30],
        [52, 40],
        [42, 62],
        [36, 96]
      ].map(([x, y]) => [f ? 80 - x : x, y])
    )
  );
}
export const CARDS3 = {
  poes: { w: 160, h: 180, draw: drawPoes, frames: 2, size: 0.62, does: ['sit', 'happy'] },
  staart: { w: 80, h: 100, draw: drawStaart, frames: 2, size: 0.4, does: ['curl', 'curl'] },
  hangstoel: { w: 200, h: 320, draw: drawHangstoel, frames: 1, size: 2.1, does: ['chair'] },
  kijker: { w: 170, h: 200, draw: drawKijker, frames: 1, size: 1.15, does: ['telescope'] },
  koe: {
    w: 260,
    h: 220,
    draw: drawKoe,
    frames: 9,
    still: true,
    size: 1.35,
    does: ['stand', 'walk', 'walk', 'moo', 'lick', 'lick', 'lick', 'asleep', 'lying']
  },
  kalf: {
    w: 200,
    h: 190,
    draw: drawKalf,
    frames: 10,
    still: true,
    size: 0.95,
    does: ['stand', 'walk', 'walk', 'jump', 'peep', 'half a moo', 'moo', 'astonished', 'asleep', 'lying']
  },
  geit: { w: 190, h: 210, draw: drawGeit, frames: 5, still: true, size: 1.0, does: ['stand', 'walk', 'walk', 'rear'] },
  fles: { w: 120, h: 140, draw: drawFles, frames: 1, size: 0.55, does: ['bottle'] },
  walvis: { w: 520, h: 220, draw: drawWalvis, frames: 3, size: 3.2, does: ['back up', 'blow', 'tail'] },
  zeilboot: { w: 200, h: 240, draw: drawBoat(BOATS.zeilboot), frames: 2, size: 1.9, does: ['full', 'flutter'] },
  zeilboot2: { w: 200, h: 240, draw: drawBoat(BOATS.zeilboot2), frames: 2, size: 1.9, does: ['full', 'flutter'] },
  zeilboot3: { w: 200, h: 240, draw: drawBoat(BOATS.zeilboot3), frames: 2, size: 1.9, does: ['full', 'flutter'] },
  zeilboot4: { w: 200, h: 240, draw: drawBoat(BOATS.zeilboot4), frames: 2, size: 1.9, does: ['full', 'flutter'] },
  kokosnoot: { w: 80, h: 80, draw: drawKokos, frames: 1, size: 0.32, does: ['coconut'] },
  schep: { w: 60, h: 120, draw: drawSchep, frames: 1, size: 0.5, does: ['spade'] },
  ijsverkoper: {
    w: 300,
    h: 330,
    draw: drawIjsverkoper,
    frames: 8,
    size: 1.75,
    does: ['wait', 'scoop', 'cone', 'wave', 'another scoop', 'oh dear', 'on his nose', 'licks it off']
  },
  ijstoren: {
    w: 120,
    h: 176,
    draw: drawIjstoren,
    frames: 12,
    size: 0.32 * 1.76 * 1.8, // (as big as a child would dream it: the scoops are to be counted without a closer look)
    does: ['two', 'three', 'four', 'five', 'two', 'three', 'four', 'five', 'two', 'three', 'four', 'five']
  },
  ijsbol: {
    w: 48,
    h: 48,
    draw: drawIjsbol,
    frames: 5,
    size: 0.154 * 1.8,
    does: ['a scoop', 'mint', 'vanilla', 'lilac', 'red']
  },
  ijsje: { w: 60, h: 100, draw: g => cone(g, 30, 58), frames: 1, size: 0.32, does: ['ice cream'] },
  badmeester: {
    w: 220,
    h: 420,
    draw: drawBadmeester,
    frames: 7,
    size: 2.6,
    does: ['look out', 'binoculars', 'wave', 'big eyes', 'big eyes, blink', 'cord empty', 'looks at the cord']
  },
  schepzand: { w: 86, h: 62, draw: drawSandLoad, frames: 1, size: 0.31, does: ['a load of sand'] },
  zonnebader: {
    w: 360,
    h: 160,
    draw: drawZonnebader,
    frames: LADY_NAMES.length,
    size: 0.9,
    does: LADY_NAMES,
    // (the top of her head in each drawing: lying down it is at the right)
    heads: LADY_NAMES.map(n => (LADY[n].sits ? [222 + (LADY[n].lean || 0) * 14, 11] : [328, 92]))
  },
  suikerspin: {
    w: 300,
    h: 340,
    draw: drawSuikerspin,
    frames: 5,
    size: 1.75,
    does: ['spin', 'give', 'wave', 'moustache', 'twirls it']
  },
  spin: { w: 70, h: 110, draw: drawSpin, frames: 1, size: 0.38, does: ['candy floss'] },
  alpaca: {
    w: 200,
    h: 240,
    draw: drawAlpaca,
    frames: 22,
    size: 1.3,
    still: true,
    does: [
      ...[
        'stand',
        'walk',
        'walk',
        'happy',
        'quiff',
        'quiff',
        'quiff',
        'mohawk',
        'mohawk',
        'mohawk',
        'mop',
        'mop',
        'mop'
      ],
      ...['shakes', 'shakes', 'chews', 'chews', 'blows', 'dangles', 'dangles', 'gum on its face', 'licks']
    ]
  },
  aapje: { w: 160, h: 200, draw: drawAapje, frames: 4, size: 0.85, does: ['sit', 'clap', 'hang', 'wave'] },
  kind: {
    w: 180,
    h: 260,
    draw: drawKind,
    frames: 9,
    size: 1.1,
    person: true,
    does: ['stand', 'walk', 'walk', 'cheer', 'cheeks full', 'a gumball', 'puzzled', 'hands out', 'hands out']
  }
};
