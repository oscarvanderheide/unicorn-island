// The village's new people and things (2026-12-20, docs/islands/dorp-v2-plan.md; Oscar: "add the new people"), cut by the
// same doll as the musicians (people2.js, STYLE.md): the postman on his round, the window lady at her window, the village
// cat on a windowsill, and the letters the postman drops, each in the colour of the house it belongs to. All face
// right (the world flips them). Drawn at 200 units a step. The sheet is people3.html.
import { NESTFOLK, NEST_SPOTS, CHICK } from './nestcards.js';
import { E, S, C, U, P, piece, ink, line } from './cut.js';
import { head, arm, leg, sleeve, hand, hairTop, round, strip, turn, put, SKIN } from './people2.js';

const DARK = '#33262E',
  WHITE = '#FCF8F1',
  CREAM = '#F4ECDC',
  GOLD = '#E6B748';
/** the walls of the houses the letters go to: the accordion man's, the window lady's, grandma's, the garden shed and her
 *  own. The houses are built with these, and the envelopes are the same colours (LETTER_COLORS). (Oscar, 2026-12-22: "Each house already has a distinct
 *  color. We can give the envelopes the same color") */
export const HOUSE_WALLS = ['#d8ecd0', '#f2d0d8', '#d9e3f0', '#c8a070', '#e4a596'];
/** the same five for something small: on an envelope the walls' own pale paper looked white, so each a shade stronger */
export const LETTER_COLORS = ['#B4D99E', '#F2A8BC', '#A3C4EC', '#B98A56', '#E8927A'];

/* ---------- the postman ---------- */
// a round friendly man in a blue jacket and a blue cap with a yellow band, a big brown leather bag on a strap across him,
// a letter peeping out of it. 0 stands, 1 and 2 walk, 3 the bag empty: he scratches his head, 4 laughs with his arm up,
// 5 dives into his bag with both arms and his nose, 6 holds up what he found and looks at it: oh?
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
  else if (f === 5) sleeve(g, JACKET2, [cx - 4, 172], [cx + 22, 196], [cx + 40, 214]);
  else sleeve(g, JACKET2, [cx - 18, 168], [cx - 30 + sw * 12, 206], [cx - 26 + sw * 18, 240]);
  if (f !== 5) hand(g, sk2, f === 3 ? [cx - 34, 238] : [cx - 26 + sw * 18, 242], 9);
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
      LETTER_COLORS[0],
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
      LETTER_COLORS[4],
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
  if (f === 3 || f === 5)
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
  if (f === 5) {
    // (his hand is in the bag: the sleeve goes in over its edge)
    sleeve(g, JACKET, [cx + 20, 170], [cx + 60, 178], [cx + 56, 214]);
  } else if (f === 4 || f === 6) {
    sleeve(g, JACKET, [cx + 20, 166], [cx + 50, 146], [cx + 58, 112]);
    hand(g, sk, [cx + 58, 110], 10);
  } else if (f === 3) {
    sleeve(g, JACKET, [cx + 20, 166], [cx + 56, 150], [cx + 46, 76]);
    hand(g, sk, [cx + 44, 74], 10);
  } else {
    sleeve(g, JACKET, [cx + 18, 166], [cx + 30 - sw * 10, 200], [cx + 24 - sw * 14, 226]);
    hand(g, sk, [cx + 24 - sw * 14, 228]);
  }
  head(
    g,
    HC[0] + (f === 5 ? 20 : 0),
    HC[1] + (f === 5 ? 24 : 0),
    f === 3 ? -0.12 : f === 4 ? 0.08 : f === 5 ? 0.5 : f === 6 ? -0.14 : 0,
    {
      skin: [sk, sk2],
      ear: true,
      mouth: f === 3 || f === 6 ? 'oh' : f === 4 ? 'laugh' : 'smile',
      eyes: f === 4 ? 'glad' : 'open',
      back: (_, r) => hairTop(g, hair, r),
      top: (_, r) => {
        // ginger sideburns down to his cheeks, under the cap
        piece(g, hair, U(E(-r + 10, 6, 9, 18), E(-r + 30, -14, 12, 8)), 0.5);
        postCap(g, r);
      }
    }
  );
}

/* ---------- the window lady ---------- */
// head and shoulders, seen in her window over the sill: grey-blond hair in a bun, round glasses, a pink cardigan.
// 0 looks out and smiles, 1 waves, 2 shakes out a little striped rug (dust flies), 3 waters her window box
const RAAM = { cx: 120 },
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
  // the far arm, round the paper cone she holds (a card of its own, flowerlady.js)
  sleeve(g, DRESS2, [cx - 6, 170], [cx + 30, 212], [cx + 62, 218]);
  hand(g, sk2, [cx + 64, 218], 9);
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
  // the near arm, to the same hold
  sleeve(g, DRESS, [cx + 14, 170], [cx + 28, 222], [cx + 58, 224]);
  hand(g, sk, [cx + 62, 222], 10);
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

// She is two cards, with the wall between them (villagers.js): herself in the room, and what comes out over the sill, her arms
// and what she holds. So the window's own frame cuts her off, and her arms lie in front of it. The sill is at RAAM_SILL.
// 0 looks out, 1 waves, 2 and 6 shake the rug, 3 waters her flowers, 4 it slipped, 5 laughs behind her hand
export const RAAM_SILL = 150;
function drawRaamvrouw(g, f) {
  const cx = RAAM.cx,
    [sk, sk2] = SKIN.sun,
    hair = '#D9C9A3',
    HC = [cx, 74];
  piece(
    g,
    CARDI,
    S([
      [cx - 54, 178],
      [cx - 52, 134],
      [cx - 30, 116],
      [cx + 30, 116],
      [cx + 52, 134],
      [cx + 54, 178]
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
  head(g, HC[0], HC[1], f === 2 ? 0.1 : f === 6 ? 0.03 : f === 4 ? 0.16 : f === 5 ? 0.08 : 0, {
    r: 40,
    skin: [sk, sk2],
    ear: true,
    mouth: f === 1 || f === 2 || f === 6 ? 'laugh' : f === 4 ? 'oh' : 'smile',
    eyes: f === 5 ? 'glad' : 'open',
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
  if (f === 5) {
    // laughing behind her hand
    piece(g, CARDI, C(cx + 40, 146, cx + 27, 112, 11, 9));
    hand(g, sk2, [cx + 21, 101], 11);
  }
}

/** her arms, over the sill, and what is in her hands (the frames as above) */
function drawRaamarmen(g, f) {
  const cx = RAAM.cx,
    [sk] = SKIN.sun,
    // (her far arm lies along the sill: she leans on it)
    rest = () => {
      sleeve(g, CARDI, [cx - 40, 138], [cx - 36, 149], [cx - 10, 148], 11);
      hand(g, sk, [cx - 4, 148], 9.5);
    };
  if (f === 2 || f === 6) {
    // the rug hangs from both her hands, down over the window box, and swings out from side to side
    const s = f === 2 ? 1 : -1,
      L = cx - 46,
      R = cx + 46,
      T = 146,
      B = 222;
    piece(
      g,
      CREAM,
      P([
        [L + s * 13, B - 6],
        [R + s * 13, B - 6 - s * 5],
        [R + s * 16, B + 9 - s * 5],
        [L + s * 16, B + 9]
      ]),
      0.4
    );
    piece(
      g,
      '#9ED9CF',
      S([
        [L, T],
        [cx, T + 3],
        [R, T],
        [R + 2 + s * 3, T + 38],
        [R + s * 14, B - s * 5],
        [cx + s * 14, B + 4],
        [L + s * 14, B],
        [L - 2 + s * 3, T + 38]
      ])
    );
    for (const [y, w, c] of [
      [164, 5, '#F4A6C4'],
      [206, 5, '#F4A6C4']
    ]) {
      const x = s * 14 * ((y - T) / (B - T)) ** 1.6;
      ink(g, c, C(L - 4 + x, y, R + 4 + x, y - s * 2, w));
    }
    const m = s * 5;
    for (const x of [-28, 0, 28])
      ink(
        g,
        '#F2C65C',
        P([
          [cx + x + m, 175],
          [cx + x + m + 9, 185],
          [cx + x + m, 195],
          [cx + x + m - 9, 185]
        ])
      );
    sleeve(g, CARDI, [cx - 44, 134], [cx - 48, 142], [cx - 42, 146], 10);
    sleeve(g, CARDI, [cx + 44, 134], [cx + 48, 142], [cx + 42, 146], 10);
    hand(g, sk, [cx - 38, 148], 9.5);
    hand(g, sk, [cx + 38, 148], 9.5);
    for (const [x, y, r] of [
      [62, 176, 4.5],
      [74, 196, 3.6],
      [64, 212, 3.2]
    ])
      piece(g, '#E2D6C1', E(cx + s * x + s * 6, y, r, r), 0.4);
  } else if (f === 3) {
    rest();
    sleeve(g, CARDI, [cx + 34, 142], [cx + 48, 140], [cx + 60, 128], 11);
    put(g, cx + 72, 122, 0.7, 0.45, () => {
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
      piece(g, '#9ED9CF', C(18, -4, 44, -20, 4.5), 0.5);
    });
    hand(g, sk, [cx + 58, 124], 10);
  } else if (f === 4) {
    // the rug has slipped out of her hands: both still held out, empty
    sleeve(g, CARDI, [cx - 38, 140], [cx - 46, 152], [cx - 34, 168], 11);
    sleeve(g, CARDI, [cx + 38, 140], [cx + 46, 152], [cx + 34, 168], 11);
    hand(g, sk, [cx - 31, 174], 10);
    hand(g, sk, [cx + 31, 174], 10);
  } else {
    rest();
    if (f === 1) {
      sleeve(g, CARDI, [cx + 38, 142], [cx + 62, 126], [cx + 66, 92], 11);
      hand(g, sk, [cx + 66, 86], 10.5);
    }
  }
}

/** the little flower that comes up on her hair when she stands under the window box while it is watered */
function drawHaarbloem(g) {
  g.save();
  g.translate(12, 12);
  piece(g, '#6FAE62', C(40, 96, 40, 40, 3.6), 0.5);
  piece(g, '#6FAE62', U(E(25, 74, 14, 6.5, 0.5), E(55, 68, 14, 6.5, -0.5)), 0.6);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * 6.283 - 1.57;
    piece(g, '#7FA6E0', E(40 + Math.cos(a) * 15, 30 + Math.sin(a) * 15, 11.5, 11.5), 0.5);
  }
  piece(g, '#F6CF6A', E(40, 30, 9.5, 9.5), 0.5);
  g.restore();
}

/* ---------- the village cat ---------- */
// orange, on grandma's sill and over the roofs. It sits left of the middle of a wide card, on the line CAT.sill, so that it can
// hang below the sill by its front paws.
// 0 sits and looks at you, 1 eyes shut, tail up (stroked), 2 and 3 crouches to jump, its behind wiggling, 4 in the air, 5 lands
// on its front paws, 6 sits up very straight, 7 washes a paw, 8 and 9 hang from the sill, hind legs kicking, 10 to 12 stroked:
// leans over further and further, 13 and 14 walks, 15 and 16 flat on its belly, its eyes going round and stars over its head,
// 17 to 21 tied up in grandma's wool (runwool.js): 17 sits and squints at the button on its nose, 18 wriggles, 19 slides along on
// its bottom, 20 has to sneeze, 21 sneezes, and the button is off; 22 and 23 running for its life on top of the ball
export const CAT = { cx: 100, sill: 156, unit: 290, w: 262, h: 264 };
// from the side: the body (its behind, its chest; how thick), the legs (hind, hind, front, front: from, to), the tail, the head
const CAT_SIDE = {
  2: {
    rump: [-30, -36],
    chest: [16, -20],
    r: [21, 17],
    legs: [
      [-38, -24, -46, -7],
      [-22, -24, -24, -7],
      [14, -12, 34, -6],
      [24, -12, 46, -6]
    ],
    tail: [
      [-46, -44],
      [-64, -62],
      [-60, -86]
    ],
    head: [38, -40]
  },
  3: {
    rump: [-24, -40],
    chest: [16, -20],
    r: [21, 17],
    legs: [
      [-32, -26, -46, -7],
      [-16, -26, -24, -7],
      [14, -12, 34, -6],
      [24, -12, 46, -6]
    ],
    tail: [
      [-40, -50],
      [-52, -72],
      [-40, -92]
    ],
    head: [38, -40]
  },
  4: {
    rump: [-34, -38],
    chest: [24, -46],
    r: [18, 18],
    legs: [
      [-42, -34, -78, -20],
      [-32, -28, -66, -8],
      [30, -40, 72, -38],
      [30, -34, 68, -22]
    ],
    tail: [
      [-48, -44],
      [-74, -52],
      [-82, -42]
    ],
    head: [48, -66]
  },
  5: {
    rump: [-28, -56],
    chest: [20, -34],
    r: [19, 18],
    legs: [
      [-36, -44, -50, -22],
      [-22, -42, -30, -18],
      [18, -26, 22, -6],
      [30, -26, 40, -6]
    ],
    tail: [
      [-40, -66],
      [-54, -88],
      [-44, -106]
    ],
    head: [44, -52]
  },
  13: {
    rump: [-32, -42],
    chest: [22, -42],
    r: [18, 18],
    legs: [
      [-38, -34, -52, -7],
      [-26, -34, -18, -7],
      [18, -34, 8, -7],
      [28, -34, 42, -7]
    ],
    tail: [
      [-46, -50],
      [-64, -70],
      [-58, -94]
    ],
    head: [44, -66]
  },
  14: {
    rump: [-32, -43],
    chest: [22, -43],
    r: [18, 18],
    legs: [
      [-36, -34, -32, -7],
      [-28, -34, -40, -7],
      [20, -34, 28, -7],
      [26, -34, 20, -7]
    ],
    tail: [
      [-46, -50],
      [-66, -68],
      [-66, -92]
    ],
    head: [44, -68]
  },
  // (all four feet together on top of the ball of wool, and running)
  22: {
    rump: [-26, -50],
    chest: [16, -44],
    r: [18, 17],
    legs: [
      [-30, -40, -24, -7],
      [-22, -40, -2, -16],
      [12, -34, 0, -5],
      [22, -34, 24, -14]
    ],
    tail: [
      [-38, -60],
      [-50, -84],
      [-44, -110]
    ],
    head: [38, -70]
  },
  23: {
    rump: [-26, -44],
    chest: [16, -50],
    r: [18, 17],
    legs: [
      [-32, -34, -10, -5],
      [-22, -34, -26, -14],
      [10, -40, 22, -7],
      [22, -40, 4, -16]
    ],
    tail: [
      [-38, -54],
      [-58, -74],
      [-60, -100]
    ],
    head: [38, -76]
  }
};
/** wool: its colour, a lighter and a darker one, and the lines between the threads */
export const WOOLLY = ['#E8505B', '#EE6A72', '#D8434F', '#B9323F'];
/** wound up in it from its neck to its feet, one front paw sticking out */
function inWool(g, f, cx, B, [O, CREAM]) {
  const [w, w1, w2, dark] = WOOLLY,
    up = f === 18 ? -16 : 0;
  // (its hind feet, out before it as it slides along)
  if (f === 19) piece(g, O, U(C(cx + 18, B - 14, cx + 52, B - 20, 9, 9), C(cx + 14, B - 8, cx + 46, B - 4, 9, 9)));
  piece(g, w2, E(cx - 2, B - 14, 43, 17));
  piece(g, w, E(cx - 1, B - 32, 40, 20, 0.08));
  piece(g, w1, E(cx + 1, B - 51, 33, 17, -0.1), 0.7);
  // the threads: a few lazy rounds each way
  for (const [x, y, rx, ry, a] of [
    [-2, -14, 34, 10, 0.05],
    [-2, -14, 22, 5, 0.05],
    [-1, -32, 32, 13, 0.2],
    [-1, -32, 20, 7, 0.2],
    [1, -51, 25, 10, -0.25],
    [1, -51, 15, 5, -0.25]
  ])
    ink(
      g,
      dark,
      gg =>
        gg.ellipse(cx + x, B + y, rx + 1, ry + 1, a, 0, 7) || gg.ellipse(cx + x, B + y, rx - 1, ry - 1, a, 0, 7, true)
    );
  // one paw got out
  piece(g, O, C(cx + 26, B - 44, cx + 48, B - 58 + up, 8.5, 8));
  piece(g, CREAM, E(cx + 50, B - 59 + up, 7.5, 6.5), 0.4);
  // a round of it across that arm, and a loose end
  piece(g, w, C(cx + 32, B - 58, cx + 38, B - 42, 3.4, 3.4), 0.5);
  piece(
    g,
    w,
    strip(
      [
        [cx - 34, B - 8],
        [cx - 50, B - 2],
        [cx - 58, B - 9]
      ],
      3.4
    ),
    0.5
  );
}
function drawDorpskat(g, f) {
  const O = '#E2944E',
    O2 = '#C97A38',
    cx = CAT.cx,
    B = CAT.sill,
    splat = f === 15 || f === 16,
    wool = f >= 17 && f <= 21,
    runs = f >= 22,
    hang = f === 8 || f === 9,
    side = CAT_SIDE[f],
    lean = { 6: -0.03, 10: 0.22, 11: 0.5, 12: 0.74, 18: 0.16, 19: -0.4, 20: -0.2, 21: 0.24 }[f] || 0,
    tailUp = f === 1;
  g.save();
  // (leaning: the whole cat slants over its own feet, more the higher up)
  if (lean) g.transform(1, 0, -lean, 1 - lean * 0.22, lean * B, lean * 0.22 * B);
  // the tail: curled round its feet, or up with a curl at the tip
  if (splat)
    piece(
      g,
      O2,
      strip(
        [
          [cx - 34, B - 14],
          [cx - 62, B - 22],
          [cx - 76, B - 12]
        ],
        7
      )
    );
  else if (side)
    piece(
      g,
      O2,
      strip(
        side.tail.map(([x, y]) => [cx + x, B + y]),
        7
      )
    );
  else if (hang)
    piece(
      g,
      O2,
      strip(
        [
          [cx - 16, B + 66],
          [cx - 38, B + 74 + (f === 8 ? 8 : -8)],
          [cx - 50, B + 62 + (f === 8 ? 14 : -14)]
        ],
        7
      )
    );
  else if (wool)
    // (only its tip looks out of the wool)
    piece(
      g,
      O2,
      strip(
        [
          [cx - 36, B - 16],
          [cx - 60, B - 20 - (f === 18 ? 14 : 0)],
          [cx - 66, B - 40 - (f === 18 ? 14 : 0)]
        ],
        7
      )
    );
  else if (f >= 10)
    // (stroked it stands straight up, close behind the cat)
    piece(
      g,
      O2,
      strip(
        [
          [cx - 22, B - 14],
          [cx - 38, B - 44],
          [cx - 34, B - 78],
          [cx - 24, B - 88]
        ],
        7
      )
    );
  else if (tailUp)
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
  if (splat) {
    // all four legs out to the sides, its belly on the ground
    for (const d of [-1, 1]) {
      piece(g, O2, C(cx + d * 22, B - 14, cx + d * 58, B - 9, 9, 8));
      piece(g, O, C(cx + d * 16, B - 10, cx + d * 44, B - 1, 9, 8.5));
    }
    piece(g, O, E(cx, B - 14, 40, 15));
  } else if (side) {
    const [h1, h2, f1, f2] = side.legs.map(([a, b, c, d]) => C(cx + a, B + b, cx + c, B + d, 8.5, 7.5)),
      { rump, chest, r } = side;
    piece(g, O2, h2, 0.6);
    piece(g, O2, f1, 0.6);
    piece(g, O, h1);
    piece(g, O, C(cx + rump[0], B + rump[1], cx + chest[0], B + chest[1], ...r));
    piece(g, O, f2);
    ink(
      g,
      O2,
      U(
        ...[0.2, 0.42, 0.64].map(k => {
          const x = cx + rump[0] + (chest[0] - rump[0]) * k,
            y = B + rump[1] + (chest[1] - rump[1]) * k;
          return C(x, y - 20, x - 2, y - 8, 2.6);
        })
      )
    );
  } else if (hang) {
    // the body dangles below the sill, the hind legs kick
    const k = f === 8 ? 1 : -1;
    piece(g, O2, C(cx - 12, B + 64, cx - 22 - k * 8, B + 88 - k * 5, 9, 8));
    piece(g, O, C(cx + 14, B + 64, cx + 24 - k * 8, B + 88 + k * 5, 9, 8));
    piece(
      g,
      O,
      S([
        [cx - 22, B - 8],
        [cx + 24, B - 8],
        [cx + 28, B + 36],
        [cx + 24, B + 74],
        [cx - 20, B + 74],
        [cx - 26, B + 36]
      ])
    );
    piece(g, CREAM, E(cx + 2, B + 44, 14, 22), 0.5);
  } else {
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
    if (wool) inWool(g, f, cx, B, [O, CREAM]);
  }
  // the head: round, two ears, stripes on the forehead
  const hx = cx + (side ? side.head[0] : splat ? 2 : 4),
    hy = splat ? B - 36 : side ? B + side.head[1] : B - (hang ? 26 : f === 6 ? 98 : 92),
    back = hang ? 9 : 0; // (ears back, in a fright)
  g.save();
  if (f === 7) {
    g.translate(hx, hy);
    g.rotate(0.2);
    g.translate(-hx, -hy);
  }
  piece(
    g,
    O,
    U(
      P([
        [hx - 30, hy - 10],
        [hx - 26 - back, hy - 42 + back],
        [hx - 8, hy - 26]
      ]),
      P([
        [hx + 30, hy - 10],
        [hx + 26 + back, hy - 42 + back],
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
        [hx - 23 - back, hy - 34 + back],
        [hx - 14, hy - 24]
      ]),
      P([
        [hx + 25, hy - 18],
        [hx + 23 + back, hy - 34 + back],
        [hx + 14, hy - 24]
      ])
    )
  );
  piece(g, O, E(hx, hy, 32, 28));
  ink(g, O2, U(C(hx - 6, hy - 26, hx - 4, hy - 14, 2.4), C(hx + 6, hy - 26, hx + 4, hy - 14, 2.4)));
  piece(g, CREAM, E(hx + 2, hy + 12, 14, 9), 0.4);
  const eyes = splat
    ? 'round'
    : wool
      ? f >= 20
        ? 'shut'
        : 'squint'
      : side
        ? runs
          ? 'wide'
          : 'open'
        : f === 1 || f === 7 || f >= 10
        ? 'shut'
        : f === 6 || hang
          ? 'wide'
          : 'open';
  for (const [ex, gx] of [
    [hx - 12, hx - 10.6],
    [hx + 12, hx + 13.4]
  ]) {
    if (eyes === 'round') {
      // (each its own way)
      const a = (f === 15 ? 0.6 : 3.7) + (ex > hx ? 2.2 : 0);
      ink(g, '#FCF8F1', E(ex, hy, 9.5, 9.5));
      ink(g, DARK, E(ex + Math.cos(a) * 4.5, hy + Math.sin(a) * 4.5, 3.6, 3.6));
    } else if (eyes === 'squint') {
      // (both at the button on its nose; sliding along it has eyes for nothing but where it came from)
      const k = f === 19 ? 0 : ex > hx ? -4 : 4;
      ink(g, '#FCF8F1', E(ex, hy, 8.5, 9));
      ink(g, DARK, E(ex + k, hy + (k ? 3 : 0), 4.6, 5.4));
      ink(g, '#fff', E(ex + k + 1.6, hy + (k ? 0.6 : -2.4), 1.7, 1.7));
    } else if (eyes === 'shut')
      line(g, DARK, 2.4, [
        [ex - 6, hy + 2],
        [ex, hy - 3],
        [ex + 6, hy + 2]
      ]);
    else if (eyes === 'wide') {
      ink(g, '#FCF8F1', E(ex, hy, 8.5, 9));
      ink(g, DARK, E(ex, hy, 5.4, 6.4));
      ink(g, '#fff', E(ex + 2, hy - 2.6, 2, 2));
    } else {
      ink(g, DARK, E(ex, hy, 4, 5));
      ink(g, '#fff', E(gx, hy - 2, 1.4, 1.4));
    }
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
  if (hang) ink(g, '#8A3D4C', E(hx + 1, hy + 17, 3.6, 4));
  if (f === 19) ink(g, '#8A3D4C', E(hx + 1, hy + 21, 4.4, 4.6));
  if (f === 20) ink(g, '#8A3D4C', E(hx + 1, hy + 22, 7, 5));
  if (f === 21) ink(g, '#8A3D4C', E(hx + 2, hy + 17, 5, 3));
  // a loop of wool over one ear, and grandma's smallest button on its nose
  if (wool) {
    line(g, WOOLLY[0], 4, [
      [hx + 12, hy - 27],
      [hx + 24, hy - 21],
      [hx + 31, hy - 8]
    ]);
    if (f < 21) {
      piece(g, '#F08FB2', E(hx + 1, hy + 8, 10.5, 10.5), 0.6);
      ink(g, '#D9709A', E(hx + 1, hy + 8, 7.6, 7.6));
      ink(g, '#F6A9C4', E(hx + 1, hy + 8, 6.4, 6.4));
      for (const [bx, by] of [
        [-2.4, -2.4],
        [2.4, -2.4],
        [-2.4, 2.4],
        [2.4, 2.4]
      ])
        ink(g, '#8A3D5C', E(hx + 1 + bx, hy + 8 + by, 1.3, 1.3));
    }
  }
  ink(g, 'rgba(240,120,140,.4)', U(E(hx - 18, hy + 10, 5, 3.5), E(hx + 20, hy + 10, 5, 3.5)));
  if (splat) {
    piece(g, '#E37D96', E(hx + 5, hy + 24, 5, 7), 0.4);
    // three stars going round over its head
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * 6.283 + (f === 15 ? 0.3 : 1.35),
        sx = hx + Math.cos(a) * 34,
        sy = hy - 56 + Math.sin(a) * 9;
      piece(
        g,
        GOLD,
        P(
          Array.from({ length: 10 }, (_, k) => {
            const b = (k / 10) * 6.283 - 1.571,
              rr = k % 2 ? 4.2 : 9.5;
            return [sx + Math.cos(b) * rr, sy + Math.sin(b) * rr];
          })
        ),
        0.4
      );
    }
  }
  // a paw at its mouth, to wash
  if (f === 7) {
    piece(g, O, C(hx + 24, hy + 46, hx + 15, hy + 18, 9, 9));
    piece(g, CREAM, E(hx + 14, hy + 15, 9, 7), 0.4);
  }
  g.restore();
  g.restore();
  if (hang)
    for (const d of [-1, 1]) {
      piece(g, O, C(cx + 4 + d * 38, B + 14, cx + 4 + d * 40, B - 3, 8, 8.5));
      piece(g, CREAM, E(cx + 4 + d * 40, B - 4, 9.5, 7), 0.5);
    }
}
/** what the cat thinks of on the last roof: the nest with the three baby birds. The puffs come from the left, from beside its
 *  cheek (`tip`: how far down the smallest is), and the cloud hangs lower: over its head the picture ends */
export const CAT_THOUGHT = { w: 330, h: 190, tip: 24, unit: 235 };
function drawKattengedachte(g) {
  const cloud = k =>
    U(
      E(205, 98, 92 * k, 68 * k),
      E(135, 104, 42 * k, 38 * k),
      E(275, 104, 40 * k, 38 * k),
      E(172, 50, 46 * k, 36 * k),
      E(240, 50, 46 * k, 36 * k),
      E(205, 146, 62 * k, 32 * k)
    );
  piece(g, '#E2D6C1', cloud(1), 0.6);
  ink(g, WHITE, cloud(0.93));
  for (const [x, y, r] of [
    [18, 24, 7],
    [40, 38, 11],
    [70, 58, 15]
  ]) {
    piece(g, '#E2D6C1', E(x, y, r, r * 0.9), 0.4);
    ink(g, WHITE, E(x, y - 1, r * 0.82, r * 0.72));
  }
  const { nestvogel, nestkaart } = NESTFOLK;
  g.save();
  g.translate(125, 32);
  for (const [i, [x, y]] of NEST_SPOTS.entries()) {
    g.save();
    g.translate(x - CHICK.cx, y - CHICK.cy);
    nestvogel.draw(g, i === 1 ? 1 : 0);
    g.restore();
  }
  nestkaart.draw(g, 0);
  g.restore();
}

/* ---------- the letters ---------- */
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
// an envelope in the colour of the house it goes to, a flap and a red wax seal: frame n is house n
function drawBrief(g, f) {
  piece(g, LETTER_COLORS[f], box4(9, 10, 111, 82, 6));
  line(g, 'rgba(90,62,48,.5)', 3, [
    [13, 15],
    [60, 50],
    [107, 15]
  ]);
  piece(g, '#C0504D', E(60, 48, 10, 10), 0.4);
}
// where a letter goes, for her thought bubble: that very house, small
function drawAdres(g, n) {
  // (roofs and doors as set-dorp.js has them)
  const wall = LETTER_COLORS[n],
    roof = ['#7A8F9A', '#B85C48', '#C27A5A', '#B5654A', '#4F8F8C'][n],
    c = ['#C0504D', '#9B7FD0', '#E2B04A', '#8FA86A', '#3F6F77'][n];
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
    piece(g, c, box4(34, 98, 69, 168, 1), 0.5);
    piece(g, c, box4(71, 98, 106, 168, 1), 0.5);
  } else {
    piece(g, c, box4(43, 88, 97, 168, 2), 0.5);
    ink(g, GOLD, E(90, 142, 3.6, 3.6));
  }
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

/* ---------- the father on the playground's bench ---------- */
// he reads his newspaper (0), nods off behind it (1). There are two round holes in it, a pair of eyes apart. The paper goes up
// (2), and there he is, looking through them: ahead (3), to the left (4), to the right (5), eyes shut: nobody here (6), caught
// (7). And a look over the top of it, was that all right? (8)
function drawVader(g, f) {
  const cx = 112,
    [sk, sk2] = SKIN.sun,
    shirt = '#7FA676',
    shirt2 = '#6A9163',
    hair = '#5A3E2B',
    doze = f === 1,
    spies = f > 2 && f < 8;
  // the paper: a wide sheet, its fold, a headline, print, and the holes (what is behind them is printed on: eyes, or his shirt)
  const paperAt = (px, py, rot) =>
    turn(g, px, py, rot, () => {
      const box = (x0, y0, x1, y1) =>
        P([
          [px + x0, py + y0],
          [px + x1, py + y0],
          [px + x1, py + y1],
          [px + x0, py + y1]
        ]);
      piece(g, CREAM, box(-76, -50, 76, 52));
      ink(g, '#8F877C', box(-66, -42, 66, -34));
      line(g, '#C9BFAD', 1.8, [
        [px, py - 30],
        [px, py + 50]
      ]);
      for (const s of [-1, 1])
        for (let i = 0; i < 3; i++)
          line(g, '#B7AD9C', 3, [
            [px + s * 10, py + 24 + i * 9],
            [px + s * (66 - (i % 2) * 12), py + 24 + i * 9]
          ]);
      ink(g, '#A9D3E0', box(-70, -26, -52, 14));
      ink(g, '#F2C65C', box(52, -26, 70, 14));
      // (two small holes, and behind them eyes the size of the ones in his head)
      for (const s of [-1, 1]) {
        const x = px + s * 16,
          y = py - 6;
        ink(g, '#8A7A66', E(x, y, 10.5, 10.5));
        ink(g, spies ? sk : shirt2, E(x, y + 0.5, 9, 9));
        if (!spies) continue;
        if (f === 6) {
          line(g, DARK, 2.6, [
            [x - 6.5, y - 0.5],
            [x, y + 3],
            [x + 6.5, y - 0.5]
          ]);
          continue;
        }
        const wide = f === 7,
          look = f === 4 ? -3 : f === 5 ? 3 : 0;
        ink(g, '#FCF8F1', E(x, y, wide ? 8.5 : 7.2, wide ? 8.5 : 7));
        ink(g, DARK, E(x + look, y, wide ? 2.8 : 4, wide ? 3 : 4.4));
        ink(g, '#FCF8F1', E(x + look + 1.2, y - 1.6, 1.2, 1.3));
      }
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
  head(g, cx + 4, doze ? 100 : 86, doze ? 0.3 : 0, {
    skin: [sk, sk2],
    eyes: doze ? 'shut' : 'open',
    mouth: doze ? 'small' : 'smile',
    ear: true,
    top: (g, r) => hairTop(g, hair, r)
  });
  // his arms go behind the newspaper; only his fingers come round its edges
  const [px, py, rot] = doze
    ? [cx + 14, 192, -0.1]
    : !f
      ? [cx + 10, 180, 0]
      : f === 2 || f === 8
        ? [cx + 6, 144, 0]
        : [cx + 4, 90, 0];
  const hold = [-74, 74].map(dx => [px + dx * Math.cos(rot), py + 10 + dx * Math.sin(rot)]);
  arm(g, shirt2, sk2, [cx - 18, 142], [cx - 44, spies ? 140 : 184], hold[0], 9, 9);
  arm(g, shirt, sk, [cx + 22, 142], [cx + 56, spies ? 140 : 188], hold[1], 9, 9);
  paperAt(px, py, rot);
  for (const [hx, hy] of hold) piece(g, sk, E(hx, hy, 6.5, 10), 0.5);
}

/* ---------- the bridge keeper ---------- */
// stout and jolly, in a long yellow oilskin coat, a yellow rain hat with a wide brim and red rubber boots, grey curls under
// the hat. 0 stands with both hands on the tummy, 1 scratches the head, 2 laughs with an arm up, 3 an idea: a finger up
function drawBrugwachter(g, f) {
  const cx = 104,
    [sk, sk2] = SKIN.rose,
    COAT = '#EDBE4A',
    COAT2 = '#D3A136',
    BOOT = '#C95A52',
    BOOT2 = '#A94741',
    CURL = '#B9B3BF';
  leg(g, COAT2, BOOT2, [cx - 15, 262], [cx - 16, 284], [cx - 16, 302], 13);
  leg(g, COAT2, BOOT, [cx + 14, 262], [cx + 15, 284], [cx + 16, 303], 13);
  // the far arm
  sleeve(g, COAT2, [cx - 20, 170], [cx - 48, 208], [cx - 22, 232]);
  hand(g, sk2, [cx - 18, 233], 9);
  piece(
    g,
    COAT,
    S([
      [cx - 30, 140],
      [cx + 30, 140],
      [cx + 46, 186],
      [cx + 54, 270],
      [cx, 278],
      [cx - 54, 270],
      [cx - 46, 186]
    ])
  );
  piece(
    g,
    COAT2,
    P([
      [cx - 22, 140],
      [cx + 4, 160],
      [cx + 24, 140]
    ]),
    0.5
  );
  line(g, COAT2, 3, [
    [cx + 8, 162],
    [cx + 11, 272]
  ]);
  ink(g, '#7A5A3E', U(E(cx + 1, 184, 3.6, 4.6), E(cx + 2, 210, 3.6, 4.6), E(cx + 3, 236, 3.6, 4.6)));
  // the near arm
  if (f === 2) {
    sleeve(g, COAT, [cx + 22, 168], [cx + 54, 148], [cx + 62, 112]);
    hand(g, sk, [cx + 63, 108], 11);
  } else if (f === 1) {
    sleeve(g, COAT, [cx + 22, 168], [cx + 60, 152], [cx + 48, 92]);
    hand(g, sk, [cx + 45, 88], 10);
  } else if (f === 3) {
    sleeve(g, COAT, [cx + 22, 168], [cx + 58, 172], [cx + 66, 136]);
    piece(g, sk, C(cx + 68, 130, cx + 71, 108, 5, 4.5));
    hand(g, sk, [cx + 67, 131], 10);
  } else {
    sleeve(g, COAT, [cx + 22, 168], [cx + 48, 206], [cx + 22, 226]);
    hand(g, sk, [cx + 17, 228], 10);
  }
  head(g, cx + 5, 96, f === 1 ? -0.1 : f === 2 ? 0.07 : 0, {
    skin: [sk, sk2],
    ear: true,
    mouth: f === 1 ? 'oh' : f === 2 ? 'laugh' : 'smile',
    eyes: f === 2 ? 'glad' : 'open',
    back: (_, r) => piece(g, CURL, U(E(-r + 4, 8, 15, 15), E(-r + 12, 24, 13, 12), E(-r + 2, -8, 13, 14))),
    top: (_, r) => {
      piece(g, CURL, U(E(-r + 12, -4, 10, 12), E(r - 12, -r + 22, 10, 7), E(4, -r + 19, 12, 7)), 0.5);
      // the rain hat: a round crown and a brim that dips down behind
      piece(
        g,
        COAT,
        S([
          [-r + 3, -r + 18],
          [-r + 8, -r - 10],
          [2, -r - 22],
          [r - 8, -r - 8],
          [r - 2, -r + 18]
        ])
      );
      piece(
        g,
        COAT2,
        S([
          [-r - 22, -r + 34],
          [-r - 4, -r + 15],
          [0, -r + 9],
          [r + 4, -r + 11],
          [r + 24, -r + 20],
          [r + 6, -r + 23],
          [0, -r + 21],
          [-r + 2, -r + 28]
        ]),
        0.7
      );
    }
  });
}

export const PEOPLE3 = {
  // the keeper of the drawbridge to the forest (drawbridge.js)
  brugwachter: {
    w: 210,
    h: 330,
    draw: drawBrugwachter,
    frames: 4,
    size: 1.6,
    does: ['stands', 'scratches the head', 'cheers', 'has an idea'],
    feet: 104
  },
  vader: {
    w: 226,
    h: 264,
    draw: drawVader,
    frames: 9,
    size: 1.52,
    heads: [0, 1, 2, 3, 4, 5, 6, 7, 8].map(f => (f === 1 ? [130, 56] : [116, 40])),
    does: ['reads', 'dozes', 'paper up', 'looks', 'looks left', 'looks right', 'eyes shut', 'caught', 'over the top']
  },
  // the fruit picker by the cart in the orchard (loosefruit.js, props.js stall): her basket is a card of its own in her
  // arms, so that what she is given can lie in it
  plukster: {
    w: 220,
    h: 320,
    draw: drawPlukster,
    frames: 2,
    size: 1.55,
    does: ['holds out her hands', 'glad'],
    feet: 90
  },
  postbode: {
    w: 224,
    h: 330,
    draw: drawPostbode,
    frames: 7,
    size: 1.6,
    does: ['stands', 'walks', 'walks', 'the bag empty', 'cheers', 'dives into his bag', 'holds it up'],
    feet: POST.cx
  },
  raamvrouw: {
    w: 240,
    h: 250,
    draw: drawRaamvrouw,
    frames: 7,
    size: 0.86,
    does: [
      'looks out',
      'waves',
      'shakes out her rug',
      'waters her flowers',
      'it slipped',
      'laughs',
      'shakes it the other way'
    ],
    feet: RAAM.cx
  },
  raamarmen: {
    w: 240,
    h: 250,
    draw: drawRaamarmen,
    frames: 7,
    size: 0.86,
    does: ['leans on the sill', 'waves', 'the rug', 'the watering can', 'empty hands', 'leans on the sill', 'the rug'],
    feet: RAAM.cx
  },
  dorpskat: {
    w: CAT.w,
    h: CAT.h,
    draw: drawDorpskat,
    frames: 24,
    still: true,
    size: CAT.h / CAT.unit,
    does: [
      'sits',
      'stroked',
      'crouches',
      'wiggles',
      'jumps',
      'lands',
      'very straight',
      'washes',
      'hangs',
      'hangs',
      'leans',
      'leans more',
      'nearly off',
      'walks',
      'walks',
      'fell',
      'fell',
      'in the wool',
      'wriggles in it',
      'slides along',
      'has to sneeze',
      'sneezes',
      'runs on the ball',
      'runs on the ball'
    ],
    feet: CAT.cx
  }
};
export const PROPS3 = {
  kattengedachte: {
    w: CAT_THOUGHT.w,
    h: CAT_THOUGHT.h,
    draw: drawKattengedachte,
    frames: 1,
    size: CAT_THOUGHT.h / CAT_THOUGHT.unit,
    still: true,
    thing: true,
    does: ['the birds!']
  },
  haarbloem: { w: 104, h: 128, draw: drawHaarbloem, frames: 1, size: 0.42, still: true, thing: true, does: ['stands'] },
  brief: {
    w: 120,
    h: 92,
    draw: drawBrief,
    frames: 5,
    size: 0.46,
    still: true,
    thing: true,
    does: ['green house', 'pink house', 'blue house', 'the shed', 'her own house']
  },
  adres: {
    w: 140,
    h: 176,
    draw: drawAdres,
    frames: 5,
    size: 0.8,
    still: true,
    does: ['green house', 'pink house', 'blue house', 'the shed', 'her own house']
  },
  eendje: { w: 126, h: 100, draw: drawEendje, frames: 2, size: 0.3, does: ['paddles', 'peeps'] },
  nestje: { w: 102, h: 92, draw: drawNestje, frames: 2, size: 0.22, does: ['sits low', 'cheeps'] }
};
