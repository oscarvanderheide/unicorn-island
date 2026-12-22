// Three cards for the story of the paper world, cut by the same scissors as the people (see STYLE.md and people.js):
// a kind little forest witch, the potion she brews and a small warm star. All face right (the world flips them).
// The witch is drawn at 200 units a step, like Anna and the grown-ups; the two small things about 280 to 330 a step, like the small things in people.js.
// The sheet is story.html.
import { E, S, C, U, P, piece, ink, line } from './cut.js';

const DARK = '#33262E',
  PI = Math.PI,
  TAU = PI * 2,
  CREAM = '#F4ECDC',
  MOUTH = '#8A3D4C';
const arc = (x, y, r, a0, a1, n = 6) =>
  Array.from({ length: n + 1 }, (_, i) => [
    x + Math.cos(a0 + ((a1 - a0) * i) / n) * r,
    y + Math.sin(a0 + ((a1 - a0) * i) / n) * r
  ]);
/** a shape with straight sides and corners rounded by r (a patch, a label, a cork) */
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
/** stripes printed on one piece: bands `w` wide every `step`, across (or down when `down`) */
function stripes(g, shape, col, step, w, down, off = 0) {
  if (!g.colour) return;
  g.save();
  g.beginPath();
  shape(g);
  g.clip();
  g.fillStyle = col;
  for (let v = -100 + off; v < 600; v += step) down ? g.fillRect(v, -100, w, 800) : g.fillRect(-100, v, 800, w);
  g.restore();
}
/** printed pictures that stay inside one shape (the potion in its bottle) */
function within(g, shape, fn) {
  if (!g.colour) return;
  g.save();
  g.beginPath();
  shape(g);
  g.clip();
  fn();
  g.restore();
}
/** turn what `fn` draws by `rot` about (x, y) */
const turn = (g, x, y, rot, fn) => {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.translate(-x, -y);
  fn();
  g.restore();
};
/** something drawn about (0, 0), put at (x, y), k times as big, turned by rot */
const put = (g, x, y, k, rot, fn) => {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(k, k);
  fn();
  g.restore();
};
/** where the point p is after a turn by `a` about o (for what is drawn outside the turn but hangs on something inside it: a shoulder) */
const about = (p, o, a) => [
  o[0] + (p[0] - o[0]) * Math.cos(a) - (p[1] - o[1]) * Math.sin(a),
  o[1] + (p[0] - o[0]) * Math.sin(a) + (p[1] - o[1]) * Math.cos(a)
];
/** the corners of a star with n points, the first one straight up (turned by rot): tips at R, notches at r, going round clockwise */
const starPts = (x, y, R, r, rot = 0, n = 5) =>
  Array.from({ length: n * 2 }, (_, i) => {
    const a = rot - PI / 2 + (i * PI) / n,
      q = i % 2 ? r : R;
    return [x + Math.cos(a) * q, y + Math.sin(a) * q];
  });

/* ---------- the doll (as in people.js): a head with a face, arms that bend ---------- */
const SKIN = { rose: ['#F4CDB0', '#E2B293'] };
/** an eye: 'open' a dot with a glint, 'wide' a bigger dot, 'shut' a little arc hanging down (asleep), 'glad' an arc standing up (laughing).
 *  lw is the width of the arcs, side -1 puts the glint on the left (looking away) */
function eyeAt(g, x, y, r, how, lw = 2.4, side = 1) {
  if (how === 'shut') return line(g, DARK, lw, arc(x, y - r * 0.5, r * 1.05, 0.2 * PI, 0.8 * PI));
  if (how === 'glad') return line(g, DARK, lw, arc(x, y + r * 0.7, r * 1.05, 1.2 * PI, 1.8 * PI));
  const k = how === 'wide' ? 1.3 : 1;
  // ('up': looking up, thinking: the dot a little higher, its glint at the top)
  if (how === 'up') y -= r * 0.45;
  ink(g, DARK, E(x, y, r * 0.86 * k, r * 1.08 * k));
  ink(g, '#fff', E(x + side * r * 0.3 * k, y - r * 0.4 * k, r * 0.32 * k, r * 0.32 * k));
}
/** the head, turned by `rot` about its middle (x, y). o: skin [main, shade], r, eyes, mouth, brows (raised eyebrows, for asking),
 *  back(g, r) drawn behind the face (hair), top(g, r) on the face under the eyes (curls, hat) */
function head(g, x, y, rot, o) {
  const r = o.r || 44,
    [sk, sk2] = o.skin,
    eyes = o.eyes || 'open',
    m = o.mouth || 'smile';
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  if (o.back) o.back(g, r);
  piece(g, sk, E(0, 0, r, r - 1));
  if (o.top) o.top(g, r);
  eyeAt(g, 25, 3, 5.2, eyes);
  eyeAt(g, 4, 3, 4.5, eyes);
  // (the brows are little arches, each a touch higher at the nose side: asking, never cross; they are turned back against the tilt of the head)
  if (o.brows) {
    turn(g, 25.5, -10.5, 0.23 - rot, () => line(g, '#8D7F8C', 2.4, arc(25.5, -4, 7, 1.2 * PI, 1.8 * PI)));
    turn(g, 3.5, -10, -0.2 - rot, () => line(g, '#8D7F8C', 2.2, arc(3.5, -4, 6, 1.2 * PI, 1.8 * PI)));
  }
  ink(g, 'rgba(240,110,135,.6)', E(34, 18, 8.5, 6));
  ink(g, 'rgba(240,110,135,.48)', E(-5, 18, 6.5, 5));
  ink(g, sk2, E(16, 11, 4.4, 3.6));
  if (m === 'smile') line(g, MOUTH, 2.6, arc(16, 17, 7, 0.2 * PI, 0.8 * PI));
  // "hmm": a small shut mouth pushed to one side, thinking
  if (m === 'hmm')
    line(g, MOUTH, 2.6, [
      [13, 20],
      [18, 18.5],
      [23, 19.5]
    ]);
  if (m === 'big') line(g, MOUTH, 2.8, arc(16, 12.5, 11.5, 0.16 * PI, 0.84 * PI, 8));
  if (m === 'laugh') {
    ink(g, MOUTH, gg => {
      gg.moveTo(27, 18);
      gg.arc(16, 18, 11, 0, PI);
      gg.closePath();
    });
    ink(g, '#EE8FA6', E(16, 25, 5.5, 2.8));
  }
  g.restore();
}
/** an arm in one piece of sleeve, bent at the elbow, with a round hand */
function arm(g, col, skin, s, e, h, r = 10, hr = 9.5) {
  piece(g, col, U(C(...s, ...e, r), C(...e, ...h, r, r - 1.5)));
  piece(g, skin, E(h[0], h[1], hr, hr), 0.7);
}

/* ---------- the witch ---------- */
// a kind little forest witch, a jolly grandmother who likes cooking: silver curls, rosy cheeks and a big smile, a soft floppy plum hat with a star,
// a moss-green dress with two patches, red striped stockings, a long wooden spoon. Her cauldron is not on the card: it stands in the world at her right,
// under the bowl of her spoon (STORY.heks.spoon gives the middle of the bowl in frames 0 and 1).
// 0 stirs: both hands on the spoon, its bowl down at her right, 1 stirs: the spoon has gone round to the far side of the pot and she leans after it,
// 2 asks: one hand held out open, palm up (STORY.heks.hand is the middle of the palm), head tilted, eyebrows raised, the spoon at rest by her side,
// 3 delighted: both arms up, the spoon in the air, eyes shut in a laugh
const HX = 106;
/** where the broom's stick crosses her middle in her riding frame (14), down from the top of her card */
export const BROOM_Y = 300;
// her legs astride the broom: hip, knee, foot and where the shoe is
const RIDE_FAR = [
    [HX - 6, 270],
    [HX + 32, 292],
    [HX + 24, 320],
    [HX + 32, 326]
  ],
  RIDE_NEAR = [
    [HX + 16, 270],
    [HX + 64, 290],
    [HX + 58, 318],
    [HX + 66, 324]
  ];
// riding she leans forward into the flight, and her far hand grips the stick ahead of her (Oscar, 2026-12-17: "if anything
// she should be holding it with one hand"): where her elbow, her wrist and the middle of her fist are
const RIDE_LEAN = 0.15,
  RIDE_HAND = [HX + 90, BROOM_Y - 0.0425 * 90],
  RIDE_ELBOW = [HX + 70, 250],
  RIDE_WRIST = [HX + 84, RIDE_HAND[1] - 8];
/** one leg astride: the thigh only (`thigh`), or the shin and the shoe only (no hip), or all of it */
function rideLeg(g, col, band, [hip, knee, foot, shoeAt], shoeCol, thigh = false, shin = false) {
  const l = thigh ? C(...hip, ...knee, 10, 9.5) : shin ? C(...knee, ...foot, 9.5, 9) : U(C(...hip, ...knee, 10, 9.5), C(...knee, ...foot, 9.5, 9));
  piece(g, col, l);
  stripes(g, l, band, 10, 5, false, 8);
  if (shoeCol) piece(g, shoeCol, E(...shoeAt, 16, 8, 0.25));
}
/** her near shin and shoe while she rides, on a card of its own the size of hers, in front of her broom */
function drawHeksShin(g) {
  rideLeg(g, '#F4ECDC', '#E0625C', RIDE_NEAR, '#7A5A3E', false, true);
  // her fist round the stick: the knuckles over it, a thumb along its top
  const [sk, sk2] = SKIN.rose,
    [hx, hy] = RIDE_HAND;
  piece(g, sk2, E(hx, hy + 1, 11, 10.5), 0.7);
  piece(g, sk, E(hx - 1, hy, 9, 8.5), 0.5);
  for (const d of [-4, 0, 4])
    line(g, sk2, 1.5, [
      [hx + d, hy + 2],
      [hx + d, hy + 8]
    ]);
}
/** the spoon in each frame, from the top of its handle to the middle of its bowl */
const SPOON = [
  [
    [HX + 62, 190],
    [HX + 102, 272]
  ],
  [
    [HX + 104, 190],
    [HX + 124, 272]
  ],
  [
    [HX - 49, 240],
    [HX - 70, 296]
  ],
  [
    [HX - 67, 166],
    [HX - 80, 96]
  ]
];
const PALM = [HX + 100, 212];
function drawHeks(g, f) {
  const oops = f === 12,
    chin = f === 13, // (12: a gasp, her hand over her mouth; 13: thinking hard, her hand under her chin, looking up, her mouth a small "hmm". Both with her hat on)
    ride = f === 14; // (14: astride her broom, arms up as when glad: her far leg behind the stick, the stick, her near leg in front of it. Oscar, 2026-12-17)
  const tiny = f >= 4 && f < 8,
    bare = f >= 8 && f < 12;
  f = ride ? 3 : oops || chin ? 2 : f % 4; // (frames 4 to 7: the same four with her hat shrunk to a thimble by her own shrinking potion; 8 to 11: her hat off, on the ground)
  const cx = HX,
    [sk, sk2] = SKIN.rose,
    moss = '#8BA862',
    moss2 = '#74914F',
    plum = '#96599F',
    plum2 = '#7F4789',
    sock = '#F4ECDC',
    sock2 = '#E2D6C1',
    red = '#E0625C',
    red2 = '#C4524D',
    shoe = '#7A5A3E',
    shoe2 = '#63482F',
    hair = '#DAD6DE',
    hair2 = '#BDB7C6',
    wood = '#C79A66',
    wood2 = '#A9825A',
    gold = '#F2C83F';
  const ask = f === 2,
    glad = f === 3,
    lean = f === 1 ? 0.07 : ride ? RIDE_LEAN : glad ? -0.04 : 0,
    O = [cx, 296],
    at = p => about(p, O, lean);
  const [T, B] = SPOON[f],
    on = t => [T[0] + (B[0] - T[0]) * t, T[1] + (B[1] - T[1]) * t];
  const spoon = () => {
    if (f < 2) {
      // The handle down into the pot: the pot's near side hides its end (folk.js).
      piece(g, wood, C(...T, ...B, 3.4));
      return;
    }
    const a = Math.atan2(B[1] - T[1], B[0] - T[0]);
    piece(g, wood, U(C(...T, ...B, 3.4), E(...B, 12.5, 9.5, a)));
    ink(g, wood2, E(...B, 8.5, 5.8, a));
  };
  // the stockings and the shoes
  const stocking = (col, band, x, y) => {
    const sh = C(x, 268, x, y, 10, 9.5);
    piece(g, col, sh);
    stripes(g, sh, band, 10, 5, false, 8);
  };
  if (ride) {
    // astride, sitting: both thighs go forward from under her skirt, the knees bend and the shins hang down (Oscar,
    // 2026-12-17: "the legs ... should be bended slightly otherwise it doesnt look like she sits on the broom"). Here only
    // her far leg and her near thigh: the broom is one whole card in front of these (witchfly.js), and her near shin and
    // shoe are a little card of their own in front of the broom (heksBeen), so the stick goes between her legs as one stick
    // ("why does it look like two separate sticks": it was half in her drawing, half in the broom's)
    rideLeg(g, sock2, red2, RIDE_FAR, shoe2);
    rideLeg(g, sock, red, RIDE_NEAR, null, true);
  } else {
    stocking(sock2, red2, cx - 14, 309);
    piece(g, shoe2, E(cx - 8, 318, 17, 8.5));
    stocking(sock, red, cx + 12, 310);
    piece(g, shoe, E(cx + 18, 319, 17, 8.5));
  }
  // stirring, the spoon is out at her right and her far hand holds the top of it
  if (f < 2) spoon();
  const S2 = at([cx + 24, 198]);
  if (f < 2) arm(g, moss2, sk2, S2, f ? [cx + 74, 224] : [cx + 52, 236], on(0.14));
  else if (ride)
    // riding, her far hand holds the stick out ahead of her: the sleeve here, behind the broom; the hand that grips it is
    // on the card in front of the broom (heksBeen), so its fingers lie over the stick
    piece(g, moss2, U(C(...S2, ...RIDE_ELBOW, 10), C(...RIDE_ELBOW, ...RIDE_WRIST, 10, 8.5)));
  else if (glad) arm(g, moss2, sk2, S2, [cx + 62, 184], [cx + 78, 144]);
  else {
    // the open hand: a flat palm with the thumb standing up
    piece(g, moss2, U(C(...S2, cx + 60, 224, 10), C(cx + 60, 224, PALM[0] - 12, PALM[1] + 3, 10, 8.5)));
    piece(g, sk2, U(E(...PALM, 13, 7.5, -0.1), C(PALM[0] - 7, PALM[1] - 3, PALM[0] - 12, PALM[1] - 13, 4.4)), 0.7);
  }
  turn(g, ...O, lean, () => {
    const body = S([
      [cx - 28, 180],
      [cx + 28, 180],
      [cx + 44, 214],
      [cx + 62, 264],
      [cx + 46, 280],
      [cx, 284],
      [cx - 46, 280],
      [cx - 62, 264],
      [cx - 44, 214]
    ]);
    piece(g, moss, body);
    within(g, body, () =>
      ink(
        g,
        moss2,
        P([
          [cx - 80, 268],
          [cx + 80, 268],
          [cx + 80, 300],
          [cx - 80, 300]
        ])
      )
    );
    // two patches, sewn on with big stitches
    put(g, cx - 27, 248, 1, 0.16, () => {
      piece(
        g,
        gold,
        round(
          [
            [-11, -11],
            [11, -11],
            [11, 11],
            [-11, 11]
          ],
          3
        ),
        0.3
      );
      for (const v of [-5, 5]) {
        line(g, shoe, 1.7, [
          [v, -13.5],
          [v, -8]
        ]);
        line(g, shoe, 1.7, [
          [v, 8],
          [v, 13.5]
        ]);
        line(g, shoe, 1.7, [
          [-13.5, v],
          [-8, v]
        ]);
        line(g, shoe, 1.7, [
          [8, v],
          [13.5, v]
        ]);
      }
    });
    put(g, cx + 30, 257, 1, -0.2, () => {
      piece(
        g,
        '#F4A6C4',
        round(
          [
            [-10, -8],
            [10, -8],
            [10, 8],
            [-10, 8]
          ],
          4
        ),
        0.3
      );
      for (const [x, y, dx, dy] of [
        [-5, -8, 0, 1],
        [5, -8, 0, 1],
        [-5, 8, 0, 1],
        [5, 8, 0, 1],
        [-10, 0, 1, 0],
        [10, 0, 1, 0]
      ])
        line(g, plum2, 1.7, [
          [x - dx * 3, y - dy * 3],
          [x + dx * 3, y + dy * 3]
        ]);
    });
  });
  // the near arm: on the spoon (stirring, at rest by her side, or up in the air)
  if (f >= 2) spoon();
  const S1 = at([cx - 8, 200]);
  const lift = oops
    ? [
        [cx - 36, 218],
        [cx + 20, 160]
      ]
    : chin
      ? [
          [cx - 34, 226],
          [cx + 16, 186]
        ]
      : null; // (the hand itself is drawn over her face, after the head)
  if (!lift)
    arm(
      g,
      moss,
      sk,
      S1,
      glad ? [cx - 48, 190] : ask ? [cx - 40, 228] : f ? [cx + 54, 230] : [cx + 30, 236],
      glad ? [cx - 71, 148] : ask ? [cx - 53, 254] : on(0.44),
      10.5,
      10
    );
  // a cream collar with a gold button, over her shoulders
  turn(g, ...O, lean, () => {
    piece(g, CREAM, U(E(cx - 7, 187, 14, 7.5, 0.4), E(cx + 21, 187, 14, 7.5, -0.4)), 0.6);
    ink(g, gold, E(cx + 7, 190, 3.4, 3.4));
  });
  const hat = () => {
    if (bare) return;
    if (tiny) {
      g.save();
      g.translate(2, -40);
      g.scale(0.32, 0.32);
      g.translate(0, 27);
    }
    const cone = S([
      [-43, -22],
      [-30, -70],
      [-10, -104],
      [8, -100],
      [24, -66],
      [43, -22],
      [0, -14]
    ]);
    piece(g, plum, U(cone, C(-2, -95, -30, -108, 12, 7), C(-30, -108, -45, -97, 7, 5.5)));
    within(g, cone, () =>
      ink(
        g,
        '#C7B4EE',
        P([
          [-60, -51],
          [60, -51],
          [60, -37],
          [-60, -37]
        ])
      )
    );
    piece(g, gold, P(starPts(3, -72, 13, 5.6)), 0.4);
    piece(g, plum2, E(0, -27, 61, 10.5, -0.04), 0.8);
    if (tiny) g.restore();
  };
  head(g, ...at([cx + 6, 136]), oops ? 0.06 : chin ? -0.22 : ask ? -0.13 : glad ? -0.2 : f ? 0.1 : 0, {
    skin: [sk, sk2],
    eyes: oops ? 'wide' : glad ? 'glad' : chin ? 'up' : 'open',
    mouth: glad ? 'laugh' : chin ? 'hmm' : 'big',
    brows: ask || chin,
    back: () => piece(g, hair2, U(E(-30, 6, 27, 27), E(-36, 30, 17, 15))),
    top: () => {
      piece(g, hair, U(E(-36, -3, 12, 13), E(-39, 17, 11, 12), E(-33, 33, 9, 9)), 0.6);
      piece(g, hair, U(E(-5,-33,34,16), E(-20,-24,24,12,-0.54), E(17,-26,20,10,0.56)), 0.6);
      ink(g, '#f5edfa', E(-12,-34,14,3,-0.32));
      hat();
    }
  });
  if (lift) {
    // the whole arm over her front, drawn last: her hand over her mouth, or under her chin (a darker rim, so a hand shows on a face)
    piece(g, moss2, U(C(...S1, ...lift[0], 11.5), C(...lift[0], ...lift[1], 11.5, 10)));
    piece(g, moss, U(C(...S1, ...lift[0], 10), C(...lift[0], ...lift[1], 10, 8.5)));
    piece(g, sk2, E(lift[1][0], lift[1][1], 12, 11));
    piece(g, sk, E(lift[1][0] - 1, lift[1][1] - 1, 9.5, 8.5));
    for (const d of [-5, 0, 5])
      line(g, sk2, 1.6, [
        [lift[1][0] + d, lift[1][1] - 8],
        [lift[1][0] + d, lift[1][1] - 2]
      ]); // (fingers)
  }
}

/* ---------- her broom ---------- */
// a long crooked stick with a fat bundle of straw tied on with a red band; she flies astride it, the straw behind her.
// Drawn for flying to the right (the world flips it); the stick crosses her at the hips.
function drawBezem(g) {
  const wood = '#C79A66',
    wood2 = '#A9825A',
    straw = '#EBCB72',
    straw2 = '#C9A24A',
    red = '#E0625C';
  piece(
    g,
    straw,
    S([
      [108, 26],
      [70, 8],
      [26, 4],
      [4, 18],
      [0, 36],
      [6, 56],
      [30, 68],
      [72, 62],
      [108, 44]
    ])
  );
  for (const y of [14, 26, 38, 50, 60])
    line(g, straw2, 2.2, [
      [104, 30 + (y - 36) * 0.3],
      [62, y + 1],
      [12, y + (y - 36) * 0.3]
    ]);
  piece(g, wood, C(100, 35, 302, 26.4, 6.5, 5.5));
  ink(g, wood2, C(150, 37, 294, 30, 2, 1.6));
  piece(
    g,
    red,
    P([
      [98, 22],
      [118, 22],
      [118, 48],
      [98, 48]
    ]),
    0.4
  );
  line(g, '#C4524D', 2, [
    [104, 22],
    [104, 48]
  ]);
}

/* ---------- the potion ---------- */
// a small round glass bottle with a cork, full of bright rose-pink potion with little stars and bubbles in it, a paper label with a flower.
// 0 as it stands, 1 it twinkles: the sparkles are somewhere else, the glass has gone pink and a glow of lighter pink lies round the belly of the bottle
// (the glow is a piece of its own behind the bottle, so the card is a little wider in frame 1)
function drawDrankje(g, f) {
  const cx = 52,
    cork = '#C79A66',
    cork2 = '#A9825A',
    pink = f ? '#F2709F' : '#EE5F97',
    pink2 = f ? '#FBC3D6' : '#F8A9C6',
    glass = f ? '#F7DDE6' : '#DDEEF0',
    glass2 = f ? '#EFC6D5' : '#C3DEE4',
    spark = '#FFF6C9';
  const inner = E(cx, 76, 27.5, 25.5);
  if (f === 1) piece(g, '#FAC3D7', E(cx, 75, 38, 36), 0.4);
  // (2: open, to pour: its cork is out)
  if (f !== 2) {
    piece(
      g,
      cork,
      round(
        [
          [cx - 8, 13],
          [cx + 8, 13],
          [cx + 7, 30],
          [cx - 7, 30]
        ],
        3
      )
    );
    ink(g, cork2, U(E(cx - 3, 18, 1.5, 1.5), E(cx + 3, 21, 1.5, 1.5)));
  }
  piece(
    g,
    glass,
    U(
      round(
        [
          [cx - 9, 27],
          [cx + 9, 27],
          [cx + 9, 52],
          [cx - 9, 52]
        ],
        3
      ),
      E(cx, 75, 33, 31)
    )
  );
  piece(g, glass2, C(cx - 10, 29, cx + 10, 29, 4.6), 0.5);
  within(g, inner, () => {
    ink(
      g,
      pink,
      P([
        [0, 56],
        [110, 56],
        [110, 110],
        [0, 110]
      ])
    );
    ink(g, pink2, E(cx, 56.5, 27, 3.6));
  });
  // the sparkles: two stars and a bubble
  const star = (x, y, r, rot) => ink(g, spark, P(starPts(x, y, r, r * 0.44, rot))),
    bub = (x, y, r) => ink(g, 'rgba(252,248,241,.9)', E(x, y, r, r));
  if (f) {
    star(cx - 2, 67, 7.5, -0.2);
    star(cx + 21, 80, 6, 0.3);
    bub(cx - 17, 69, 3.4);
  } else {
    star(cx - 13, 68, 7.5, 0.2);
    star(cx + 13, 67, 6, -0.3);
    bub(cx - 21, 85, 3.4);
  }
  // the label: a lilac flower with a yellow heart
  piece(
    g,
    CREAM,
    round(
      [
        [cx - 16, 77],
        [cx + 16, 77],
        [cx + 16, 98],
        [cx - 16, 98]
      ],
      3.5
    ),
    0.4
  );
  ink(
    g,
    '#A98FE0',
    U(
      ...[0, 1, 2, 3, 4].map(i =>
        E(cx + Math.cos(-PI / 2 + (i * TAU) / 5) * 5, 87.5 + Math.sin(-PI / 2 + (i * TAU) / 5) * 5, 3.7, 3.7)
      )
    )
  );
  ink(g, '#F2C83F', E(cx, 87.5, 3, 3));
  // a shine on the glass
  ink(g, 'rgba(252,248,241,.8)', C(cx - 23, 62, cx - 26, 72, 2.6));
}

/* ---------- the star ---------- */
// a small warm star with a face: plump, warm yellow with a paler middle, dot eyes and rosy cheeks.
// 0 shy: its points drawn in, turned a little away and looking sideways, a small closed smile, 1 hopping: squashed wider, eyes wide, mouth a small "o",
// 2 beaming: a big open smile, eyes shut in arcs, paler rays between its points, 3 asleep: eyes shut, hanging to one side
function drawSter(g, f) {
  const cx = 71,
    cy = 66,
    gold = '#F7CB45',
    pale = '#FCE493',
    shy = f === 0,
    hop = f === 1,
    beam = f === 2,
    sleep = f === 3;
  // the rays stand between the points, close enough to share the star's card
  if (beam)
    for (let i = 0; i < 5; i++) {
      const a = -PI / 2 + PI / 5 + (i * TAU) / 5,
        c = Math.cos(a),
        s = Math.sin(a);
      piece(g, pale, C(cx + c * 45, cy + s * 45, cx + c * 56.5, cy + s * 56.5, 5, 3.6), 0.5);
    }
  g.save();
  g.translate(cx, cy + (sleep ? 5 : 0));
  g.rotate(shy ? -0.14 : sleep ? 0.32 : 0);
  // (a smooth shape cuts its corners: these tips come out at 54 and the notches at 33; shy, at 47 and 34)
  g.save();
  if (hop) {
    g.translate(0, 48);
    g.scale(1.12, 0.86);
    g.translate(0, -48);
  }
  piece(g, gold, S(starPts(0, 0, shy ? 54.5 : 65, shy ? 31 : 27)));
  ink(g, pale, E(0, 3, 27, 25));
  g.restore();
  // the face (it sits a little lower in the squashed star)
  const y = hop ? 8 : 2,
    x = shy ? -8 : 3,
    how = hop ? 'wide' : beam ? 'glad' : sleep ? 'shut' : 'open';
  eyeAt(g, x - 11, y - 3, 5.6, how, 3.2, shy ? -1 : 1);
  eyeAt(g, x + 11, y - 3, 5.6, how, 3.2, shy ? -1 : 1);
  const blush = shy ? 'rgba(240,105,130,.7)' : 'rgba(240,110,135,.55)',
    br = shy ? 8 : 7;
  ink(g, blush, U(E(x - 19, y + 7, br, br * 0.68), E(x + 19, y + 7, br, br * 0.68)));
  if (shy) line(g, MOUTH, 3, arc(x, y + 5, 5, 0.2 * PI, 0.8 * PI));
  if (hop) ink(g, MOUTH, E(x, y + 11, 4.4, 5.2));
  if (beam) {
    ink(g, MOUTH, gg => {
      gg.moveTo(x + 10.5, y + 6);
      gg.arc(x, y + 6, 10.5, 0, PI);
      gg.closePath();
    });
    ink(g, '#EE8FA6', E(x, y + 12.5, 5.2, 2.8));
  }
  if (sleep) line(g, MOUTH, 3, arc(x, y + 7, 3.6, 0.15 * PI, 0.85 * PI));
  g.restore();
}

/** canvas sizes (drawing units), how tall each card stands in the world (Anna is 1.2) and what each frame is.
 *  heks: `feet` is where she stands (the middle between her shoes, on the ground), `spoon` the middle of the spoon's bowl in frames 0 and 1
 *  (the cauldron goes under it), `hand` the middle of her open palm in frame 2 (what she is given lies about 7 above it). All in canvas units. */
/** her hat on its own, standing on the ground (when she takes it off to show what her potion does) */
function drawHoed(g) {
  const plum = '#96599F',
    plum2 = '#7F4789',
    gold = '#F2C83F';
  g.save();
  g.translate(70, 122);
  const cone = S([
    [-43, -22],
    [-30, -70],
    [-10, -104],
    [8, -100],
    [24, -66],
    [43, -22],
    [0, -14]
  ]);
  piece(g, plum, U(cone, C(-2, -95, -30, -108, 12, 7), C(-30, -108, -45, -97, 7, 5.5)));
  within(g, cone, () =>
    ink(
      g,
      '#C7B4EE',
      P([
        [-60, -51],
        [60, -51],
        [60, -37],
        [-60, -37]
      ])
    )
  );
  piece(g, gold, P(starPts(3, -72, 13, 5.6)), 0.4);
  piece(g, plum2, E(0, -27, 61, 10.5, -0.04), 0.8);
  g.restore();
}
export const STORY = {
  hoed: { w: 140, h: 112, draw: drawHoed, frames: 1, size: 0.5, thing: true, does: ['her hat'] },
  heksBeen: { w: 260, h: 340, draw: drawHeksShin, frames: 1, size: 1.7, thing: true, does: ['her near shin, riding'] },
  heks: {
    w: 260,
    h: 340,
    draw: drawHeks,
    frames: 15,
    size: 1.7,
    does: [
      'stir',
      'stir',
      'ask',
      'glad',
      'stir, tiny hat',
      'stir, tiny hat',
      'ask, tiny hat',
      'glad, tiny hat',
      'stir, no hat',
      'stir, no hat',
      'ask, no hat',
      'glad, no hat',
      'oops',
      'chin',
      'ride'
    ],
    feet: [HX + 5, 327],
    spoon: [SPOON[0][1], SPOON[1][1]],
    hand: PALM
  },
  bezem: { w: 316, h: 72, draw: drawBezem, frames: 1, size: 0.36, thing: true, does: ['her broom'] },
  drankje: { w: 104, h: 122, draw: drawDrankje, frames: 3, size: 0.36, does: ['potion', 'twinkle', 'open'] },
  ster: { w: 142, h: 140, draw: drawSter, frames: 4, size: 0.5, does: ['shy', 'hop', 'beam', 'asleep'] }
};
