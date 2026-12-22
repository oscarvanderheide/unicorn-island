// The village's new people and things (2026-12-20, docs/islands/dorp-v2-plan.md; Oscar: "add the new people"), cut by the
// same doll as the musicians (people2.js, STYLE.md): the postman on his round, the window lady at her window, the village
// cat on a windowsill, and the letters the postman drops, each in the colour of the door it belongs to. All face
// right (the world flips them). Drawn at 200 units a step. The sheet is people3.html.
import { E, S, C, U, P, piece, ink, line } from './cut.js';
import { head, arm, leg, sleeve, hand, hairTop, round, strip, turn, put, SKIN } from './people2.js';

const DARK = '#33262E',
  WHITE = '#FCF8F1',
  CREAM = '#F4ECDC',
  GOLD = '#E6B748';
/** the colours of the doors the letters go to: the accordion man's, the window lady's, grandma's, the gardener's shed and
 *  her own. The envelope, the letterbox and the door all take their colour from here, five that cannot be mixed up, and
 *  each has its own little picture as well (postSign): a note, a flower, the cat, a leaf, a heart. (Oscar, 2026-12-22: "its
 *  also not clear for each letter where we have to deliver it. So please use color or something") */
export const LETTER_DOORS = ['#D2473F', '#8B63CF', '#EFB32F', '#5E9E4B', '#3A7CC2'];

/* ---------- the postman ---------- */
// a round friendly man in a blue jacket and a blue cap with a yellow band, a big brown leather bag on a strap across him,
// a letter peeping out of it. 0 stands, 1 and 2 walk, 3 the bag empty: he scratches his head, 4 laughs with his arm up
const POST = { cx: 104 },
  JACKET = '#4E7FB8',
  JACKET2 = '#3F6A9E',
  TROUSERS = '#3B4F73',
  TROUSERS2 = '#2F4060',
  BAG = '#B07A4A',
  BAG2 = '#8F5F38',
  CAP = '#3F6A9E';
function postCap(g, r) {
  // a flat round crown, a yellow band, a dark peak out to the front
  piece(
    g,
    CAP,
    S([
      [-r + 4, -r + 22],
      [-r + 2, -r - 2],
      [-8, -r - 16],
      [26, -r - 14],
      [r + 4, -r + 2],
      [r + 2, -r + 22]
    ])
  );
  piece(
    g,
    GOLD,
    round(
      [
        [-r + 4, -r + 14],
        [r + 2, -r + 14],
        [r + 2, -r + 24],
        [-r + 4, -r + 24]
      ],
      3
    ),
    0.5
  );
  piece(
    g,
    '#2C4A73',
    S([
      [r - 14, -r + 18],
      [r + 26, -r + 22],
      [r + 22, -r + 30],
      [r - 14, -r + 27]
    ]),
    0.7
  );
  // the badge: a little envelope
  piece(
    g,
    WHITE,
    round(
      [
        [2, -r + 1],
        [18, -r + 1],
        [18, -r + 11],
        [2, -r + 11]
      ],
      1.5
    ),
    0.4
  );
  line(g, '#C0504D', 1.6, [
    [2, -r + 1],
    [10, -r + 7],
    [18, -r + 1]
  ]);
}
function drawPostbode(g, f) {
  const cx = POST.cx,
    [sk, sk2] = SKIN.rose,
    shoe = '#4B3D3D',
    shoe2 = '#3A2E2E',
    hair = '#B5653A',
    HC = [cx + 6, 96],
    sw = f === 1 ? 1 : f === 2 ? -1 : 0;
  // the legs: apart in a step when he walks
  leg(g, TROUSERS2, shoe2, [cx - 14, 262], [cx - 14 - sw * 10, 284], [cx - 14 - sw * 20, 302], 12);
  leg(g, TROUSERS, shoe, [cx + 12, 262], [cx + 12 + sw * 10, 284], [cx + 12 + sw * 20, 303], 12);
  // the far arm
  if (f === 3) sleeve(g, JACKET2, [cx - 18, 168], [cx - 44, 204], [cx - 34, 236]);
  else sleeve(g, JACKET2, [cx - 18, 168], [cx - 30 + sw * 12, 206], [cx - 26 + sw * 18, 240]);
  hand(g, sk2, f === 3 ? [cx - 34, 238] : [cx - 26 + sw * 18, 242], 9);
  // the jacket: round, buttoned down the middle, a collar
  piece(
    g,
    JACKET,
    S([
      [cx - 30, 140],
      [cx + 30, 140],
      [cx + 44, 184],
      [cx + 46, 262],
      [cx, 270],
      [cx - 46, 262],
      [cx - 42, 184]
    ])
  );
  piece(
    g,
    JACKET2,
    P([
      [cx - 20, 140],
      [cx, 162],
      [cx + 20, 140]
    ]),
    0.5
  );
  ink(g, GOLD, U(E(cx + 4, 184, 3.2, 3.2), E(cx + 4, 208, 3.2, 3.2), E(cx + 4, 232, 3.2, 3.2)));
  // the strap across him, from the far shoulder to the bag on the near hip
  piece(
    g,
    BAG2,
    strip(
      [
        [cx - 24, 146],
        [cx + 10, 196],
        [cx + 44, 226]
      ],
      5
    ),
    0.4
  );
  // the bag: letters peep out of it, or it hangs open and empty
  const bx = cx + 50,
    by = 238;
  if (f !== 3) {
    piece(
      g,
      LETTER_DOORS[0],
      round(
        [
          [bx - 18, by - 32],
          [bx + 4, by - 36],
          [bx + 6, by - 18],
          [bx - 16, by - 14]
        ],
        2
      ),
      0.5
    );
    ink(g, WHITE, E(bx - 2, by - 28, 3.2, 3.2));
    piece(
      g,
      LETTER_DOORS[4],
      round(
        [
          [bx - 4, by - 30],
          [bx + 18, by - 28],
          [bx + 16, by - 12],
          [bx - 6, by - 14]
        ],
        2
      ),
      0.5
    );
    ink(g, WHITE, E(bx + 10, by - 24, 3.2, 3.2));
  }
  piece(
    g,
    BAG,
    round(
      [
        [bx - 26, by - 18],
        [bx + 26, by - 18],
        [bx + 24, by + 24],
        [bx - 24, by + 24]
      ],
      8
    )
  );
  if (f === 3)
    piece(
      g,
      BAG2,
      round(
        [
          [bx - 26, by - 18],
          [bx + 26, by - 18],
          [bx + 30, by - 30],
          [bx - 22, by - 34]
        ],
        6
      ),
      0.6
    );
  else
    piece(
      g,
      BAG2,
      round(
        [
          [bx - 26, by - 18],
          [bx + 26, by - 18],
          [bx + 24, by + 4],
          [bx - 24, by + 4]
        ],
        7
      ),
      0.6
    );
  ink(g, GOLD, E(bx, by + 2, 4, 4));
  // the near arm: on the strap, scratching his head, or up in a cheer
  if (f === 4) {
    sleeve(g, JACKET, [cx + 20, 166], [cx + 50, 146], [cx + 58, 112]);
    hand(g, sk, [cx + 58, 110], 10);
  } else if (f === 3) {
    sleeve(g, JACKET, [cx + 20, 166], [cx + 56, 150], [cx + 46, 76]);
    hand(g, sk, [cx + 44, 74], 10);
  } else {
    sleeve(g, JACKET, [cx + 18, 166], [cx + 30 - sw * 10, 200], [cx + 24 - sw * 14, 226]);
    hand(g, sk, [cx + 24 - sw * 14, 228]);
  }
  head(g, HC[0], HC[1], f === 3 ? -0.12 : f === 4 ? 0.08 : 0, {
    skin: [sk, sk2],
    ear: true,
    mouth: f === 3 ? 'oh' : f === 4 ? 'laugh' : 'smile',
    eyes: f === 4 ? 'glad' : 'open',
    back: (_, r) => hairTop(g, hair, r),
    top: (_, r) => {
      // ginger sideburns down to his cheeks, under the cap
      piece(g, hair, U(E(-r + 10, 6, 9, 18), E(-r + 30, -14, 12, 8)), 0.5);
      postCap(g, r);
    }
  });
}

/* ---------- the window lady ---------- */
// head and shoulders, seen in her window over the sill: grey-blond hair in a bun, round glasses, a pink cardigan.
// 0 looks out and smiles, 1 waves, 2 shakes out a little striped rug (dust flies), 3 waters her window box
const RAAM = { cx: 84 },
  CARDI = '#E98FAF',
  CARDI2 = '#D3789A';
/* ---------- the fruit picker ---------- */
// a young woman of the orchard: a red spotted headscarf, a plum dress, a cream apron with a pocket, both arms out before
// her for the basket. 0 stands, 1 glad: eyes shut, laughing
function drawPlukster(g, f) {
  const cx = 90,
    [sk, sk2] = SKIN.brown,
    hair = '#4B3D3D',
    SCARF = '#D8574F',
    DRESS = '#8E6BA8',
    DRESS2 = '#765590',
    shoe = '#7A5A3E',
    shoe2 = '#63482F',
    HC = [cx + 6, 96];
  leg(g, sk2, shoe2, [cx - 12, 262], [cx - 12, 284], [cx - 12, 302], 8);
  leg(g, sk, shoe, [cx + 14, 262], [cx + 14, 284], [cx + 14, 303], 8);
  // the far arm, out to the basket
  sleeve(g, DRESS2, [cx - 6, 170], [cx + 30, 214], [cx + 70, 214]);
  hand(g, sk2, [cx + 72, 214], 9);
  piece(
    g,
    DRESS,
    S([
      [cx - 26, 140],
      [cx + 28, 140],
      [cx + 38, 186],
      [cx + 52, 274],
      [cx, 282],
      [cx - 52, 274],
      [cx - 38, 186]
    ])
  );
  piece(
    g,
    CREAM,
    round(
      [
        [cx - 18, 194],
        [cx + 24, 194],
        [cx + 34, 260],
        [cx - 26, 260]
      ],
      10
    ),
    0.5
  );
  piece(
    g,
    '#E2D6C1',
    round(
      [
        [cx - 8, 222],
        [cx + 18, 222],
        [cx + 18, 244],
        [cx - 8, 244]
      ],
      5
    ),
    0.4
  );
  // the near arm, under the basket
  sleeve(g, DRESS, [cx + 14, 170], [cx + 26, 222], [cx + 48, 226]);
  hand(g, sk, [cx + 50, 226], 10);
  head(g, HC[0], HC[1], f === 1 ? -0.08 : 0, {
    skin: [sk, sk2],
    ear: true,
    eyes: f === 1 ? 'glad' : 'open',
    mouth: f === 1 ? 'laugh' : 'smile',
    back: (_, r) => piece(g, hair, U(E(-6, 6, r + 2, r), E(-32, 30, 16, 20))),
    top: (_, r) => {
      piece(g, hair, E(10, -r + 16, 28, 11, -0.1), 0.5);
      piece(
        g,
        SCARF,
        S([
          [-r - 3, 0],
          [-r + 2, -26],
          [-10, -r - 6],
          [20, -r - 4],
          [r, -r + 14],
          [r - 10, -r + 18],
          [0, -r + 12],
          [-26, -r + 22]
        ]),
        0.8
      );
      // the knot and its two ends at the back
      piece(g, SCARF, U(C(-r, -2, -r - 18, 12, 6), C(-r, -2, -r - 14, -14, 5)), 0.6);
      ink(g, WHITE, U(E(-18, -r + 6, 3, 3), E(2, -r + 2, 3, 3), E(22, -r + 6, 3, 3), E(-30, -r + 16, 2.6, 2.6)));
    }
  });
}

function drawRaamvrouw(g, f) {
  const cx = RAAM.cx,
    [sk, sk2] = SKIN.sun,
    hair = '#D9C9A3',
    HC = [cx, 74];
  // the shoulders: the bottom of the card is the sill
  piece(
    g,
    CARDI,
    S([
      [cx - 54, 162],
      [cx - 52, 132],
      [cx - 30, 116],
      [cx + 30, 116],
      [cx + 52, 132],
      [cx + 54, 162]
    ])
  );
  piece(
    g,
    CREAM,
    P([
      [cx - 12, 116],
      [cx, 134],
      [cx + 12, 116]
    ]),
    0.5
  );
  ink(g, CARDI2, U(E(cx + 2, 142, 3, 3), E(cx + 2, 155, 3, 3)));
  if (f === 1) {
    sleeve(g, CARDI, [cx + 34, 140], [cx + 62, 118], [cx + 64, 80], 11);
    hand(g, sk, [cx + 64, 76], 10);
  } else if (f === 2) {
    // the rug held out of the window by both hands, flapping, with dust
    sleeve(g, CARDI, [cx + 30, 140], [cx + 62, 128], [cx + 82, 120], 11);
    piece(
      g,
      '#9ED9CF',
      S([
        [cx + 80, 110],
        [cx + 138, 96],
        [cx + 146, 116],
        [cx + 140, 140],
        [cx + 84, 136]
      ])
    );
    ink(g, '#F4A6C4', U(C(cx + 96, 106, cx + 100, 134, 3), C(cx + 116, 102, cx + 120, 136, 3)));
    hand(g, sk, [cx + 82, 120], 10);
    for (const [x, y, r] of [
      [cx + 152, 92, 4],
      [cx + 158, 112, 3.4],
      [cx + 150, 132, 3]
    ])
      piece(g, '#E2D6C1', E(x, y, r, r), 0.4);
  } else if (f === 3) {
    sleeve(g, CARDI, [cx + 34, 140], [cx + 60, 140], [cx + 80, 132], 11);
    put(g, cx + 96, 128, 0.7, 0.5, () => {
      piece(
        g,
        '#9ED9CF',
        round(
          [
            [-22, -14],
            [18, -14],
            [20, 16],
            [-20, 16]
          ],
          5
        )
      );
      piece(g, '#9ED9CF', C(18, -4, 46, -22, 4.5), 0.5);
    });
    hand(g, sk, [cx + 80, 132], 10);
    for (const [x, y] of [
      [cx + 132, 128],
      [cx + 136, 144],
      [cx + 128, 156]
    ])
      piece(g, '#8FC3E0', E(x, y, 2.6, 4), 0.4);
  } else {
    sleeve(g, CARDI, [cx + 34, 140], [cx + 46, 154], [cx + 30, 158], 11);
  }
  head(g, HC[0], HC[1], f === 2 ? 0.1 : 0, {
    r: 40,
    skin: [sk, sk2],
    ear: true,
    mouth: f === 1 || f === 2 ? 'laugh' : 'smile',
    back: (_, r) => piece(g, hair, U(E(-6, -r + 2, 22, 18), E(-4, 2, r + 3, r - 2))),
    top: (_, r) => {
      piece(
        g,
        hair,
        S([
          [-r - 2, 4],
          [-r + 4, -24],
          [-6, -r - 2],
          [26, -r + 4],
          [r + 2, -10],
          [r - 6, -14],
          [14, -20],
          [-14, -12],
          [-r + 6, 12]
        ]),
        0.5
      );
    },
    front: () => {
      // round glasses: two rings and a bridge, printed on
      line(g, '#7A5A3E', 2, [
        [15, 2],
        [19, 1]
      ]);
      for (const [x, r] of [
        [25, 8.5],
        [6, 7.5]
      ])
        line(
          g,
          '#7A5A3E',
          2,
          Array.from({ length: 13 }, (_, i) => [x + Math.cos((i / 12) * 6.283) * r, 3 + Math.sin((i / 12) * 6.283) * r])
        );
    }
  });
}

/* ---------- the village cat ---------- */
// a ginger tabby sitting on a windowsill, tail curled round. 0 sits, 1 purrs (eyes shut glad, tail up and curled)
function drawDorpskat(g, f) {
  const O = '#E2944E',
    O2 = '#C97A38',
    cx = 74,
    B = 140;
  // the tail: curled round its feet, or up with a curl at the tip
  if (f === 1)
    piece(
      g,
      O2,
      strip(
        [
          [cx - 30, B - 14],
          [cx - 52, B - 40],
          [cx - 52, B - 74],
          [cx - 40, B - 86]
        ],
        7
      )
    );
  else
    piece(
      g,
      O2,
      strip(
        [
          [cx - 26, B - 10],
          [cx - 46, B - 8],
          [cx - 50, B - 24]
        ],
        7
      )
    );
  // body: a pear sitting up
  piece(
    g,
    O,
    S([
      [cx - 34, B - 2],
      [cx - 36, B - 40],
      [cx - 18, B - 70],
      [cx + 18, B - 70],
      [cx + 32, B - 40],
      [cx + 30, B - 2]
    ])
  );
  piece(g, CREAM, E(cx + 6, B - 30, 15, 22), 0.5);
  piece(g, O, U(E(cx - 8, B - 4, 10, 6), E(cx + 16, B - 4, 10, 6)), 0.6);
  ink(g, O2, U(C(cx - 30, B - 46, cx - 18, B - 44, 2.6), C(cx - 32, B - 30, cx - 20, B - 28, 2.6)));
  // the head: round, two ears, stripes on the forehead
  const hx = cx + 4,
    hy = B - 92;
  piece(
    g,
    O,
    U(
      P([
        [hx - 30, hy - 10],
        [hx - 26, hy - 42],
        [hx - 8, hy - 26]
      ]),
      P([
        [hx + 30, hy - 10],
        [hx + 26, hy - 42],
        [hx + 8, hy - 26]
      ])
    )
  );
  ink(
    g,
    '#F4A6C4',
    U(
      P([
        [hx - 25, hy - 18],
        [hx - 23, hy - 34],
        [hx - 14, hy - 24]
      ]),
      P([
        [hx + 25, hy - 18],
        [hx + 23, hy - 34],
        [hx + 14, hy - 24]
      ])
    )
  );
  piece(g, O, E(hx, hy, 32, 28));
  ink(g, O2, U(C(hx - 6, hy - 26, hx - 4, hy - 14, 2.4), C(hx + 6, hy - 26, hx + 4, hy - 14, 2.4)));
  piece(g, CREAM, E(hx + 2, hy + 12, 14, 9), 0.4);
  if (f === 1) {
    line(g, DARK, 2.4, [
      [hx - 18, hy + 2],
      [hx - 12, hy - 3],
      [hx - 6, hy + 2]
    ]);
    line(g, DARK, 2.4, [
      [hx + 6, hy + 2],
      [hx + 12, hy - 3],
      [hx + 18, hy + 2]
    ]);
  } else {
    ink(g, DARK, U(E(hx - 12, hy, 4, 5), E(hx + 12, hy, 4, 5)));
    ink(g, '#fff', U(E(hx - 10.6, hy - 2, 1.4, 1.4), E(hx + 13.4, hy - 2, 1.4, 1.4)));
  }
  ink(
    g,
    '#E37D96',
    P([
      [hx - 3, hy + 8],
      [hx + 5, hy + 8],
      [hx + 1, hy + 12]
    ])
  );
  ink(g, 'rgba(240,120,140,.4)', U(E(hx - 18, hy + 10, 5, 3.5), E(hx + 20, hy + 10, 5, 3.5)));
}

/* ---------- the letters and the letterboxes ---------- */
/** the little picture of door `n` round (x, y), about `r` big, in colour `c`: 0 a note, 1 a flower, 2 a cat's head, 3 a
 *  leaf, 4 a heart. The same on the envelope, on the letterbox and in the thought bubble */
function postSign(g, n, x, y, r, c) {
  const at = pts => pts.map(([px, py]) => [x + px * r, y + py * r]);
  if (n === 0) {
    ink(
      g,
      c,
      U(E(x - 0.38 * r, y + 0.55 * r, 0.36 * r, 0.27 * r, -0.3), E(x + 0.5 * r, y + 0.38 * r, 0.36 * r, 0.27 * r, -0.3))
    );
    line(
      g,
      c,
      0.17 * r,
      at([
        [-0.1, 0.5],
        [-0.1, -0.62]
      ])
    );
    line(
      g,
      c,
      0.17 * r,
      at([
        [0.78, 0.33],
        [0.78, -0.8]
      ])
    );
    line(
      g,
      c,
      0.32 * r,
      at([
        [-0.1, -0.58],
        [0.78, -0.76]
      ])
    );
  } else if (n === 1) {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      ink(g, c, E(x + Math.cos(a) * 0.52 * r, y + Math.sin(a) * 0.52 * r, 0.37 * r, 0.37 * r));
    }
    ink(g, '#F6CF5A', E(x, y, 0.3 * r, 0.3 * r));
  } else if (n === 2) {
    ink(
      g,
      c,
      P(
        at([
          [-0.8, 0],
          [-0.76, -0.95],
          [-0.15, -0.5]
        ])
      )
    );
    ink(
      g,
      c,
      P(
        at([
          [0.8, 0],
          [0.76, -0.95],
          [0.15, -0.5]
        ])
      )
    );
    ink(g, c, E(x, y + 0.12 * r, 0.82 * r, 0.68 * r));
    ink(
      g,
      DARK,
      U(
        E(x - 0.32 * r, y, 0.11 * r, 0.15 * r),
        E(x + 0.32 * r, y, 0.11 * r, 0.15 * r),
        E(x, y + 0.27 * r, 0.12 * r, 0.08 * r)
      )
    );
  } else if (n === 3) {
    ink(
      g,
      c,
      S(
        at([
          [-0.72, 0.62],
          [-0.68, -0.2],
          [-0.05, -0.75],
          [0.8, -0.8],
          [0.74, 0.05],
          [0.2, 0.62]
        ])
      )
    );
    line(
      g,
      WHITE,
      0.12 * r,
      at([
        [-0.5, 0.42],
        [0.48, -0.5]
      ])
    );
    line(
      g,
      c,
      0.17 * r,
      at([
        [-0.6, 0.52],
        [-0.95, 0.9]
      ])
    );
  } else {
    ink(g, c, U(E(x - 0.38 * r, y - 0.28 * r, 0.44 * r, 0.44 * r), E(x + 0.38 * r, y - 0.28 * r, 0.44 * r, 0.44 * r)));
    ink(
      g,
      c,
      P(
        at([
          [-0.78, -0.08],
          [0.78, -0.08],
          [0, 0.86]
        ])
      )
    );
  }
}
const box4 = (x0, y0, x1, y1, r = 4) =>
  round(
    [
      [x0, y0],
      [x1, y0],
      [x1, y1],
      [x0, y1]
    ],
    r
  );
// an envelope all in the colour of the door it goes to, that door's picture on a white seal: frame n is door n
function drawBrief(g, f) {
  const c = LETTER_DOORS[f];
  piece(g, c, box4(9, 10, 111, 82, 6));
  line(g, 'rgba(255,255,255,.75)', 3, [
    [13, 15],
    [60, 48],
    [107, 15]
  ]);
  piece(g, WHITE, E(60, 48, 26, 26), 0.5);
  postSign(g, f, 60, 48, 17, c);
}
// a letterbox on a post beside a door, in the door's colour with its picture. Frame 0 waits, 1 its flag is up (a letter
// for it is still about), 2 the letter is in, its corner out of the slot
function drawBus(n) {
  return (g, f) => {
    const c = LETTER_DOORS[n];
    piece(g, '#8D6A48', box4(56, 112, 70, 212, 2));
    if (f === 2) piece(g, WHITE, box4(38, 8, 88, 50, 3), 0.5);
    if (f === 1) {
      line(g, '#6B4F37', 5, [
        [112, 80],
        [112, 20]
      ]);
      piece(g, GOLD, box4(110, 12, 136, 32, 3), 0.5);
    }
    piece(g, c, U(box4(12, 46, 114, 126, 6), E(63, 48, 51, 26)));
    ink(g, 'rgba(51,38,46,.75)', box4(32, 38, 94, 46, 3));
    piece(g, WHITE, E(63, 88, 32, 32), 0.5);
    postSign(g, n, 63, 88, 21, c);
  };
}
// where a letter goes, for her thought bubble: that very house, small, its door and its letterbox big
function drawAdres(g, n) {
  const c = LETTER_DOORS[n],
    [wall, roof] = [
      ['#B5D8A6', '#7A8F9A'],
      ['#EDB4C2', '#B85C48'],
      ['#B9CDE6', '#C27A5A'],
      ['#C8A070', '#B5654A'],
      ['#E4A596', '#4F8F8C']
    ][n];
  if (n === 0) piece(g, wall, U(box4(18, 62, 122, 168, 2), E(70, 60, 40, 34)));
  else if (n === 1) piece(g, wall, U(U(box4(18, 66, 122, 168, 1), box4(34, 46, 106, 90, 1)), box4(52, 24, 88, 70, 1)));
  else {
    piece(
      g,
      wall,
      U(
        box4(18, 78, 122, 168, 1),
        P([
          [18, 80],
          [70, 34],
          [122, 80]
        ])
      )
    );
    piece(
      g,
      roof,
      P([
        [6, 84],
        [70, 24],
        [134, 84],
        [124, 94],
        [70, 44],
        [16, 94]
      ]),
      0.5
    );
  }
  if (n === 3) {
    piece(g, c, box4(36, 98, 69, 168, 1), 0.5);
    piece(g, c, box4(71, 98, 104, 168, 1), 0.5);
  } else {
    piece(g, c, box4(48, 92, 92, 168, 2), 0.5);
    ink(g, GOLD, E(84, 132, 3.6, 3.6));
  }
  g.save();
  g.translate(116, 52);
  g.scale(0.58, 0.58);
  drawBus(n)(g, 0);
  g.restore();
}

/* ---------- the duck's little ones ---------- */
// a round yellow duckling on the water, a little orange beak, a stub of a wing; 0 paddles, 1 peeps (beak open, head up)
function drawEendje(g, f) {
  const Y = '#F6D65A',
    Y2 = '#E2B93C',
    cx = 60,
    B = 88;
  piece(
    g,
    Y,
    S([
      [cx - 40, B - 6],
      [cx - 44, B - 24],
      [cx - 30, B - 40],
      [cx + 4, B - 40],
      [cx + 26, B - 28],
      [cx + 24, B - 6]
    ])
  );
  piece(
    g,
    Y2,
    S([
      [cx - 22, B - 26],
      [cx - 4, B - 30],
      [cx + 6, B - 18],
      [cx - 14, B - 14]
    ]),
    0.5
  );
  const hx = cx + 14,
    hy = B - 52 - (f ? 4 : 0);
  piece(g, Y, E(hx, hy, 19, 17));
  ink(g, Y2, U(C(hx - 6, hy - 18, hx - 2, hy - 12, 2.4), C(hx + 1, hy - 19, hx + 2, hy - 12, 2.4)));
  if (f)
    piece(
      g,
      '#EE8A3C',
      U(
        P([
          [hx + 14, hy - 2],
          [hx + 32, hy - 9],
          [hx + 30, hy - 2]
        ]),
        P([
          [hx + 14, hy + 2],
          [hx + 30, hy + 4],
          [hx + 26, hy + 9]
        ])
      ),
      0.5
    );
  else
    piece(
      g,
      '#EE8A3C',
      S([
        [hx + 14, hy - 1],
        [hx + 30, hy + 1],
        [hx + 30, hy + 5],
        [hx + 14, hy + 6]
      ]),
      0.5
    );
  ink(g, DARK, E(hx + 6, hy - 3, 3.4, 4));
  ink(g, '#fff', E(hx + 7, hy - 4.5, 1.1, 1.1));
  ink(g, 'rgba(240,120,140,.35)', E(hx + 2, hy + 7, 4, 2.6));
}
/* ---------- a nestling ---------- */
// a grey-brown ball of fluff with a tuft on top and a big yellow beak; 0 sits low with its beak shut, 1 cheeps it wide open
function drawNestje(g, f) {
  const B = '#9C8A78',
    B2 = '#7E6C5C',
    cx = 46,
    y = f ? 42 : 52;
  piece(g, B, E(cx, y + 10, 26, 22));
  ink(
    g,
    B2,
    U(
      C(cx - 4, y - 12, cx - 8, y - 22, 2.4),
      C(cx + 2, y - 12, cx + 4, y - 24, 2.4),
      C(cx + 7, y - 11, cx + 13, y - 19, 2.4)
    )
  );
  piece(g, '#CDBBA4', E(cx - 2, y + 20, 14, 10), 0.4);
  if (f) {
    piece(
      g,
      '#F2C14A',
      U(
        P([
          [cx + 8, y - 2],
          [cx + 38, y - 16],
          [cx + 30, y + 2]
        ]),
        P([
          [cx + 8, y + 4],
          [cx + 32, y + 6],
          [cx + 24, y + 16]
        ])
      ),
      0.6
    );
    ink(
      g,
      '#E37D5A',
      P([
        [cx + 12, y + 1],
        [cx + 28, y - 4],
        [cx + 26, y + 6]
      ])
    );
  } else
    piece(
      g,
      '#F2C14A',
      P([
        [cx + 10, y - 2],
        [cx + 30, y + 3],
        [cx + 10, y + 8]
      ]),
      0.6
    );
  ink(g, DARK, E(cx + 4, y - 4, 3, 3.6));
}

/* ---------- the nest on the window lady's sill ---------- */
// one card: a straw nest with three nestlings in it. 0: their heads just over the rim; 1: stretched up, beaks wide
function drawNestCard(g, f) {
  [
    [44, 0],
    [80, -6],
    [116, 1]
  ].forEach(([cx, dy], i) => {
    const y = (f ? 34 : 52) + dy;
    piece(g, '#9C8A78', E(cx, y + 16, 17, 22));
    ink(g, '#7E6C5C', C(cx - 3, y - 4, cx - 6, y - 13, 2.2));
    ink(g, '#7E6C5C', C(cx + 2, y - 4, cx + 5, y - 14, 2.2));
    ink(g, DARK, E(cx - 7, y + 8, 2.6, 3.2));
    ink(g, DARK, E(cx + 7, y + 8, 2.6, 3.2));
    if (f) {
      piece(
        g,
        '#F2C14A',
        P([
          [cx - 11, y + 13],
          [cx + 11, y + 13],
          [cx, y + 33]
        ]),
        0.6
      );
      ink(
        g,
        '#E37D5A',
        P([
          [cx - 6, y + 16],
          [cx + 6, y + 16],
          [cx, y + 27]
        ])
      );
    } else
      piece(
        g,
        '#F2C14A',
        P([
          [cx - 6, y + 13],
          [cx + 6, y + 13],
          [cx, y + 22]
        ]),
        0.6
      );
  });
  piece(
    g,
    '#B8955E',
    S([
      [14, 70],
      [50, 78],
      [80, 74],
      [112, 79],
      [146, 70],
      [128, 104],
      [80, 112],
      [32, 104]
    ])
  );
  for (const [x0, y0, x1, y1] of [
    [18, 76, 92, 94],
    [62, 80, 142, 74],
    [30, 96, 110, 82],
    [70, 106, 136, 86],
    [24, 84, 66, 108]
  ])
    line(g, '#9C7A48', 3.5, [
      [x0, y0],
      [x1, y1]
    ]);
}

/* ---------- the father on the playground's bench ---------- */
// he reads his newspaper (0), nods off behind it (1); a tap and he shoots up, the paper in the air (2), and pretends he was
// reading all along, holding it upside down (3): the house in its picture stands on its roof
function drawVader(g, f) {
  const cx = 100,
    [sk, sk2] = SKIN.sun,
    shirt = '#7FA676',
    shirt2 = '#6A9163',
    hair = '#5A3E2B',
    doze = f === 1,
    up = f === 2,
    flip = f === 3;
  const paperAt = (px, py, rot, upside) =>
    turn(g, px, py, rot, () => {
      piece(
        g,
        CREAM,
        P([
          [px - 46, py - 32],
          [px + 46, py - 32],
          [px + 46, py + 32],
          [px - 46, py + 32]
        ])
      );
      line(g, '#B7AD9C', 1.6, [
        [px, py - 30],
        [px, py + 30]
      ]);
      turn(g, px, py, upside ? Math.PI : 0, () => {
        // on the left page a picture of a house, on the right page lines of print
        piece(
          g,
          '#A9D3E0',
          P([
            [px - 40, py - 24],
            [px - 6, py - 24],
            [px - 6, py + 20],
            [px - 40, py + 20]
          ]),
          0.3
        );
        ink(
          g,
          '#C0504D',
          P([
            [px - 37, py - 4],
            [px - 23, py - 18],
            [px - 9, py - 4]
          ])
        );
        ink(
          g,
          '#F2C65C',
          P([
            [px - 33, py - 4],
            [px - 13, py - 4],
            [px - 13, py + 14],
            [px - 33, py + 14]
          ])
        );
        for (let i = 0; i < 6; i++)
          line(g, '#8F877C', 2.4, [
            [px + 8, py - 22 + i * 9],
            [px + 38 - (i % 3) * 7, py - 22 + i * 9]
          ]);
      });
    });
  // legs over the seat's edge
  leg(g, '#46597A', '#3A2E2E', [cx + 6, 196], [cx + 36, 210], [cx + 34, 246], 12);
  leg(g, '#53698E', '#4B3D3D', [cx + 20, 200], [cx + 56, 214], [cx + 56, 250], 12);
  // the body
  piece(
    g,
    shirt,
    S([
      [cx - 26, 128],
      [cx + 26, 128],
      [cx + 36, 164],
      [cx + 36, 208],
      [cx - 34, 208],
      [cx - 34, 164]
    ])
  );
  if (up) {
    arm(g, shirt2, sk2, [cx - 20, 140], [cx - 46, 112], [cx - 52, 82], 9, 9);
    head(g, cx + 4, 86, -0.08, {
      skin: [sk, sk2],
      eyes: 'wide',
      mouth: 'oh',
      ear: true,
      top: (g, r) => hairTop(g, hair, r)
    });
    arm(g, shirt, sk, [cx + 20, 140], [cx + 48, 116], [cx + 56, 84], 9, 9);
    paperAt(cx + 40, 36, 0.5, false);
    return;
  }
  head(g, cx + 4, doze ? 100 : 86, doze ? 0.3 : 0, {
    skin: [sk, sk2],
    eyes: doze ? 'shut' : flip ? 'glad' : 'open',
    mouth: flip ? 'oh' : doze ? 'small' : 'smile',
    ear: true,
    top: (g, r) => hairTop(g, hair, r)
  });
  // his arms go behind the newspaper; only his fingers come round its edges
  const [px, py, rot] = doze ? [cx + 34, 190, -0.12] : [cx + 30, 160, flip ? 0.06 : 0];
  const hold = [-44, 44].map(dx => [px + dx * Math.cos(rot), py + 14 + dx * Math.sin(rot)]);
  arm(g, shirt2, sk2, [cx - 18, 142], [cx - 30, 188], hold[0], 9, 9);
  arm(g, shirt, sk, [cx + 22, 142], [cx + 62, 194], hold[1], 9, 9);
  paperAt(px, py, rot, flip);
  for (const [hx, hy] of hold) piece(g, sk, E(hx, hy, 6, 9), 0.5);
}

export const PEOPLE3 = {
  vader: { w: 200, h: 264, draw: drawVader, frames: 4, size: 1.32, does: ['reads', 'dozes', 'starts', 'pretends'] },
  // the fruit picker by the cart in the orchard (applestack.js, props.js stall): her basket is a card of its own in her
  // arms, so that what she is given can lie in it
  plukster: { w: 220, h: 320, draw: drawPlukster, frames: 2, size: 1.55, does: ['holds her basket', 'glad'], feet: 90 },
  postbode: {
    w: 224,
    h: 330,
    draw: drawPostbode,
    frames: 5,
    size: 1.6,
    does: ['stands', 'walks', 'walks', 'the bag empty', 'cheers'],
    feet: POST.cx
  },
  raamvrouw: {
    w: 272,
    h: 178,
    draw: drawRaamvrouw,
    frames: 4,
    size: 0.78,
    does: ['looks out', 'waves', 'shakes out her rug', 'waters her flowers'],
    feet: RAAM.cx
  },
  dorpskat: { w: 150, h: 150, draw: drawDorpskat, frames: 2, size: 0.5, does: ['sits', 'purrs'] }
};
export const PROPS3 = {
  brief: {
    w: 120,
    h: 92,
    draw: drawBrief,
    frames: 5,
    size: 0.46,
    still: true,
    thing: true,
    does: ['red, a note', 'purple, a flower', 'yellow, the cat', 'green, a leaf', 'blue, a heart']
  },
  ...Object.fromEntries(
    LETTER_DOORS.map((_, n) => [
      'bus' + n,
      {
        w: 144,
        h: 214,
        draw: drawBus(n),
        frames: 3,
        size: 0.86,
        thing: true,
        feet: 63,
        does: ['waits', 'flag up', 'post in']
      }
    ])
  ),
  adres: {
    w: 200,
    h: 176,
    draw: drawAdres,
    frames: 5,
    size: 0.8,
    still: true,
    does: ['note', 'flower', 'cat', 'leaf', 'heart']
  },
  eendje: { w: 126, h: 100, draw: drawEendje, frames: 2, size: 0.3, does: ['paddles', 'peeps'] },
  nestje: { w: 102, h: 92, draw: drawNestje, frames: 2, size: 0.22, does: ['sits low', 'cheeps'] },
  nestkaart: { w: 160, h: 116, draw: drawNestCard, frames: 2, size: 0.42, does: ['peeps over the rim', 'cheeps'] }
};
