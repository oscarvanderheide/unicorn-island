// The hospital island's people and paper things (set-ziekenhuis.js outside, set-mri.js inside), drawn by STYLE.md and
// with the same doll as the other grown-ups (people.js): a big round head, dot eyes, pink cheeks, few flat pieces. All face
// right (the world flips them). People are drawn at 200 units a step, like Anna. Sheet: ziekenhuis.html.
//   dokter     the doctor in her white coat, a stethoscope round her neck
//              0 stands, 1 listens (the stethoscope's ends in her ears, its bell held out), 2 laughs, 3 waves
//   zuster     the nurse in mint scrubs           0 stands, 1 holds both hands out (the coil), 2 thumbs up
//   laborant   the scanner's operator on her office chair, turned to her monitor
//              0 works (a hand on the mouse), 1 leans in (eyes wide, "oh"), 2 pulls her glasses down and stares,
//              3 laughs, head back, 4 laughs bent double, a hand slapping her knee
//   patient    a grandpa in a wheelchair, his leg in plaster stuck out in front
//              0 dozes, 1 waves his crutch, 2 wiggles the toes sticking out of the plaster
//   spoel      the head coil: a white cage with a window over her eyes, laid over her head on the table
//   berk       the island's birch: a white trunk with black marks, a light, loose crown
//   kamille    chamomile: white petals round a yellow eye (cardfield)
import { E, S, C, U, P, piece, ink, line } from './cut.js';
import { head, arm, leg, hairTop, arc, round, strip, SKIN } from './people.js';

const PI = Math.PI,
  DARK = '#33262E',
  WHITE = '#FCF8F1',
  CREAM = '#F4ECDC',
  STEEL = '#B9BCC8',
  STEEL2 = '#8E92A3',
  TUBE = '#5A5566';

/** round glasses printed on a face (the head's own measure) */
const glasses = (g, col = '#7A5A3E', dy = 0) => {
  line(g, col, 2, arc(25, 3 + dy, 9.5, 0, 2 * PI, 16));
  line(g, col, 2, arc(4, 3 + dy, 8.5, 0, 2 * PI, 16));
  line(g, col, 2, [
    [12.5, 1 + dy],
    [16, 1 + dy]
  ]);
};

/* ---------- the doctor ---------- */
function drawDokter(g, f) {
  const cx = 104,
    [sk, sk2] = SKIN.brown,
    top = '#BBA6EA',
    trousers = '#5F6B8A',
    trousers2 = '#4E5874',
    coat = WHITE,
    coat2 = '#E6DECF',
    hair = '#3B2C27',
    hair2 = '#271C19',
    shoe = '#E98FAE',
    shoe2 = '#CF7393';
  const listen = f === 1,
    laugh = f === 2,
    wave = f === 3;
  leg(g, trousers2, shoe2, [cx - 12, 262], [cx - 12, 290], [cx - 14, 312], 11);
  leg(g, trousers, shoe, [cx + 14, 262], [cx + 14, 290], [cx + 14, 313], 11);
  // far arm (behind the body)
  if (laugh) arm(g, coat2, sk2, [cx + 24, 172], [cx + 52, 150], [cx + 66, 118], 10);
  else arm(g, coat2, sk2, [cx + 24, 172], [cx + 36, 212], [cx + 40, 246], 10);
  // the white coat to the knees, open over a lilac top
  const body = S([
    [cx - 30, 150],
    [cx + 30, 150],
    [cx + 44, 190],
    [cx + 50, 274],
    [cx + 6, 282],
    [cx - 42, 278],
    [cx - 50, 200],
    [cx - 44, 166]
  ]);
  piece(g, coat, body);
  ink(
    g,
    top,
    S([
      [cx + 4, 150],
      [cx + 26, 150],
      [cx + 30, 196],
      [cx + 26, 246],
      [cx + 14, 250],
      [cx + 10, 196]
    ])
  );
  line(g, coat2, 2.4, [
    [cx + 9, 196],
    [cx + 12, 280]
  ]);
  // a pocket with a pen in it, and one low down
  ink(
    g,
    coat2,
    round(
      [
        [cx - 30, 194],
        [cx - 8, 194],
        [cx - 8, 214],
        [cx - 30, 214]
      ],
      3
    )
  );
  ink(g, '#7CC4EE', C(cx - 22, 186, cx - 21, 200, 2.4));
  ink(
    g,
    coat2,
    round(
      [
        [cx - 40, 236],
        [cx - 12, 236],
        [cx - 12, 258],
        [cx - 40, 258]
      ],
      3
    )
  );
  // the collar
  piece(
    g,
    coat,
    S([
      [cx - 26, 146],
      [cx - 2, 150],
      [cx + 6, 178],
      [cx - 12, 168]
    ]),
    0.5
  );
  // the stethoscope: round the neck, the tube down her front to its bell (or up into her ears, the bell in her hand)
  const handL = listen ? [cx + 86, 196] : wave ? [cx - 36, 98] : laugh ? [cx - 46, 120] : [cx - 22, 236];
  if (listen) {
    piece(
      g,
      TUBE,
      strip(
        [
          [cx + 2, 104],
          [cx + 12, 150],
          [cx + 40, 176],
          [cx + 72, 188],
          [cx + 84, 192]
        ],
        2.6
      ),
      0.5
    );
    piece(
      g,
      TUBE,
      strip(
        [
          [cx - 18, 104],
          [cx - 8, 150],
          [cx + 10, 160]
        ],
        2.6
      ),
      0.5
    );
  } else {
    piece(
      g,
      TUBE,
      strip(
        [
          [cx - 20, 150],
          [cx - 14, 176],
          [cx - 2, 186],
          [cx + 12, 176],
          [cx + 18, 150]
        ],
        2.8
      ),
      0.5
    );
    piece(
      g,
      TUBE,
      strip(
        [
          [cx - 2, 186],
          [cx - 4, 210],
          [cx + 2, 222]
        ],
        2.8
      ),
      0.5
    );
    piece(g, STEEL, E(cx + 3, 228, 8, 8), 0.6);
    ink(g, STEEL2, E(cx + 3, 228, 4, 4));
  }
  // near arm
  if (listen) {
    arm(g, coat, sk, [cx - 8, 170], [cx + 30, 196], handL, 10.5, 10);
    piece(g, STEEL, E(handL[0] + 10, handL[1] - 2, 9, 9), 0.6);
    ink(g, STEEL2, E(handL[0] + 10, handL[1] - 2, 4.5, 4.5));
  } else if (wave) arm(g, coat, sk, [cx - 8, 170], [cx - 40, 140], handL, 10.5, 10);
  else if (laugh) arm(g, coat, sk, [cx - 8, 170], [cx - 40, 152], handL, 10.5, 10);
  else arm(g, coat, sk, [cx - 8, 170], [cx - 22, 206], handL, 10.5, 10);
  head(g, cx + 4, 104, listen ? 0.12 : laugh ? -0.16 : wave ? -0.06 : 0, {
    skin: [sk, sk2],
    r: 44,
    ear: true,
    eyes: listen ? 'shut' : laugh ? 'glad' : 'open',
    mouth: laugh ? 'laugh' : listen ? 'small' : 'smile',
    back: (_, r) => {
      piece(g, hair2, E(-6, -4, r + 6, r + 2));
      // a round bun of curls at the back of her head
      piece(g, hair, U(E(-40, -38, 20, 19), E(-30, -54, 14, 13), E(-52, -24, 13, 12)), 0.8);
    },
    top: (_, r) => {
      hairTop(g, hair, r);
      for (const [a, b] of [
        [-22, -28],
        [0, -36],
        [22, -30],
        [-34, -8]
      ])
        ink(g, hair2, E(a, b, 6, 4, 0.5));
    },
    front: () => {
      if (listen) {
        // the stethoscope's ends in her ears
        line(g, TUBE, 3, [
          [-24, 8],
          [-20, 26],
          [-14, 44]
        ]);
        piece(g, TUBE, E(-25, 8, 4, 4), 0.3);
      }
    }
  });
}

/* ---------- the nurse ---------- */
function drawZuster(g, f) {
  const cx = 100,
    [sk, sk2] = SKIN.rose,
    mint = '#9ED9CF',
    mint2 = '#7FC3B8',
    hair = '#EEC363',
    hair2 = '#D4A648',
    shoe = WHITE,
    shoe2 = '#E2D6C1';
  const hold = f === 1,
    thumb = f === 2;
  leg(g, mint2, shoe2, [cx - 12, 258], [cx - 12, 286], [cx - 14, 302], 11);
  leg(g, mint, shoe, [cx + 14, 258], [cx + 14, 286], [cx + 14, 303], 11);
  if (hold) arm(g, mint2, sk2, [cx + 24, 166], [cx + 58, 186], [cx + 92, 176], 10);
  else arm(g, mint2, sk2, [cx + 24, 166], [cx + 36, 206], [cx + 34, 238], 10);
  piece(
    g,
    mint,
    S([
      [cx - 30, 146],
      [cx + 30, 146],
      [cx + 42, 186],
      [cx + 44, 262],
      [cx - 44, 262],
      [cx - 44, 186]
    ])
  );
  // the V of her neckline, a pocket with a pen, a little watch pinned on
  ink(
    g,
    sk,
    P([
      [cx - 6, 146],
      [cx + 22, 146],
      [cx + 8, 170]
    ])
  );
  ink(
    g,
    mint2,
    round(
      [
        [cx - 30, 188],
        [cx - 8, 188],
        [cx - 8, 206],
        [cx - 30, 206]
      ],
      3
    )
  );
  ink(g, '#F4A6C4', C(cx - 20, 180, cx - 19, 194, 2.4));
  piece(g, '#F4A6C4', E(cx + 24, 196, 6, 6), 0.4);
  ink(g, WHITE, E(cx + 24, 196, 3.4, 3.4));
  line(g, mint2, 2.2, [
    [cx - 40, 236],
    [cx + 40, 236]
  ]);
  if (hold) arm(g, mint, sk, [cx - 8, 166], [cx + 34, 190], [cx + 80, 186], 10.5, 10);
  else if (thumb) {
    arm(g, mint, sk, [cx - 8, 166], [cx + 22, 182], [cx + 50, 150], 10.5, 10);
    piece(g, sk, C(cx + 52, 142, cx + 54, 126, 5), 0.5);
  } else arm(g, mint, sk, [cx - 8, 166], [cx + 4, 206], [cx + 28, 226], 10.5, 10);
  head(g, cx + 4, 102, thumb ? -0.08 : hold ? 0.08 : 0, {
    skin: [sk, sk2],
    r: 44,
    ear: true,
    eyes: thumb ? 'glad' : 'open',
    mouth: thumb ? 'laugh' : 'smile',
    back: (_, r) => {
      // a blond bob to her chin
      piece(
        g,
        hair2,
        S([
          [-r - 8, -10],
          [-r + 4, -r],
          [r - 6, -r + 4],
          [r + 4, 0],
          [r - 30, 30],
          [-r - 4, 40]
        ])
      );
    },
    top: (_, r) => {
      hairTop(g, hair, r);
      // a pink hair band
      piece(g, '#F4A6C4', strip(arc(0, 6, r + 1, 1.12 * PI, 1.78 * PI, 8), 4), 0.4);
    }
  });
}

/* ---------- the operator, on her chair ---------- */
function drawLaborant(g, f) {
  const lean = f === 1 ? 14 : f === 2 ? 20 : f === 4 ? 18 : 0,
    cx = 104,
    [sk, sk2] = SKIN.sun,
    blue = '#86BDEB',
    blue2 = '#5F9AD3',
    hair = '#DE7F45',
    hair2 = '#C0612F',
    trousers = '#5F9AD3',
    shoe = '#4B3D5A',
    seat = '#6F6A7E',
    seat2 = '#58546A';
  // the chair: a foot of five spokes on little wheels, a post, the seat and its back
  for (const dx of [-38, 0, 38]) piece(g, seat2, E(cx + dx, 274, 8, 8), 0.4);
  piece(
    g,
    seat2,
    round(
      [
        [cx - 44, 258],
        [cx + 44, 258],
        [cx + 44, 266],
        [cx - 44, 266]
      ],
      3
    ),
    0.5
  );
  piece(g, STEEL2, C(cx, 262, cx, 222, 5), 0.5);
  piece(
    g,
    seat,
    round(
      [
        [cx - 46, 206],
        [cx + 34, 206],
        [cx + 34, 224],
        [cx - 46, 224]
      ],
      8
    )
  );
  piece(
    g,
    seat,
    round(
      [
        [cx - 58, 116],
        [cx - 40, 116],
        [cx - 36, 214],
        [cx - 54, 214]
      ],
      8
    )
  );
  const L = lean;
  // her legs: thighs along the seat, shins down to the floor (the far one first)
  piece(g, blue2, U(C(cx - 6, 198, cx + 52, 196, 13), C(cx + 52, 196, cx + 52, 250, 12, 11)));
  piece(g, shoe, E(cx + 62, 258, 16, 8));
  piece(g, trousers, U(C(cx - 10, 204, cx + 44, 204, 14), C(cx + 44, 204, cx + 40, 252, 12, 11)));
  piece(g, shoe, E(cx + 50, 260, 16, 8));
  // the far arm
  const far = f === 3 ? [cx + 40 + L, 168] : f === 4 ? [cx + 74, 200] : [cx + 82 + L, 168];
  arm(g, blue2, sk2, [cx + 18 + L * 0.6, 136], [cx + 44 + L, 160], far, 9.5);
  // the body, leaning in
  piece(
    g,
    blue,
    S([
      [cx - 28 + L, 120],
      [cx + 28 + L, 120],
      [cx + 36 + L * 0.6, 160],
      [cx + 34, 206],
      [cx - 34, 206],
      [cx - 36 + L * 0.3, 160]
    ])
  );
  ink(
    g,
    sk,
    P([
      [cx - 4 + L, 120],
      [cx + 22 + L, 120],
      [cx + 10 + L, 140]
    ])
  );
  // a badge on a cord
  line(g, '#F4A6C4', 1.8, [
    [cx - 6 + L, 122],
    [cx - 12 + L * 0.8, 160]
  ]);
  piece(
    g,
    WHITE,
    round(
      [
        [cx - 20 + L * 0.8, 158],
        [cx - 4 + L * 0.8, 158],
        [cx - 4 + L * 0.8, 178],
        [cx - 20 + L * 0.8, 178]
      ],
      3
    ),
    0.4
  );
  ink(g, '#F4A6C4', E(cx - 12 + L * 0.8, 165, 4, 4));
  // the near arm: on the mouse, at her glasses, or holding her tummy
  const near =
    f === 0
      ? [cx + 92, 176]
      : f === 1
        ? [cx + 96 + L, 170]
        : f === 2
          ? [cx + 50 + L, 76]
          : f === 3
            ? [cx + 30, 186]
            : [cx + 88, 224];
  const elbow =
    f === 2 ? [cx + 24 + L, 140] : f === 3 ? [cx + 4, 176] : f === 4 ? [cx + 44 + L, 200] : [cx + 40 + L, 170];
  arm(g, blue, sk, [cx - 6 + L * 0.8, 138], elbow, near, 10, 9.5);
  const hx = cx + 6 + L * 1.6,
    hy = f === 3 ? 72 : f === 4 ? 92 : 76;
  head(g, hx, hy, f === 3 ? -0.32 : f === 4 ? 0.34 : f === 1 ? 0.14 : f === 2 ? 0.08 : 0, {
    skin: [sk, sk2],
    r: 42,
    ear: true,
    eyes: f === 1 || f === 2 ? 'wide' : f >= 3 ? 'glad' : 'open',
    mouth: f === 1 ? 'oh' : f === 2 ? 'oh' : f >= 3 ? 'laugh' : 'smile',
    back: (_, r) => piece(g, hair2, E(-8, -2, r + 4, r + 1)),
    top: (_, r) => {
      hairTop(g, hair, r);
      for (const [a, b] of [
        [-20, -28],
        [4, -34]
      ])
        ink(g, hair2, E(a, b, 6, 3.5, 0.4));
    },
    // her glasses: on her nose, or pulled down to the end of it to stare over them
    front: () => glasses(g, '#4B3D5A', f === 2 ? 9 : 0)
  });
  if (f >= 3) {
    // tears of laughing
    ink(g, '#9ED9EF', E(hx + 40, hy + 14, 3.4, 5));
    ink(g, '#9ED9EF', E(hx + 46, hy + 26, 2.8, 4));
  }
}

/* ---------- the patient in the garden, in his wheelchair ---------- */
function drawPatient(g, f) {
  const cx = 120,
    [sk, sk2] = SKIN.rose,
    gown = '#BFD9F2',
    gown2 = '#9CC0E4',
    plaster = WHITE,
    plaster2 = '#E2D6C1',
    grey = '#DAD6DE',
    grey2 = '#BDB7C6',
    frame = '#8E92A3';
  // the wheelchair: the big wheel behind him, the seat, the frame, a little front wheel
  piece(g, frame, E(cx - 14, 222, 52, 52));
  piece(g, '#C9CCD6', E(cx - 14, 222, 44, 44), 0.3);
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * PI + (f === 1 ? 0.2 : 0);
    line(g, frame, 2, [
      [cx - 14 + Math.cos(a) * 42, 222 + Math.sin(a) * 42],
      [cx - 14 - Math.cos(a) * 42, 222 - Math.sin(a) * 42]
    ]);
  }
  piece(g, frame, E(cx - 14, 222, 7, 7), 0.4);
  piece(g, frame, E(cx + 58, 262, 11, 11), 0.5);
  piece(g, frame, C(cx + 58, 262, cx + 44, 214, 4), 0.4);
  piece(
    g,
    '#6F6A7E',
    round(
      [
        [cx - 40, 196],
        [cx + 48, 196],
        [cx + 48, 210],
        [cx - 40, 210]
      ],
      6
    )
  );
  piece(
    g,
    '#6F6A7E',
    round(
      [
        [cx - 54, 118],
        [cx - 38, 118],
        [cx - 36, 206],
        [cx - 52, 206]
      ],
      6
    )
  );
  // the leg rest out in front, the plastered leg on it, toes peeping out
  piece(g, frame, C(cx + 40, 204, cx + 108, 196, 4), 0.4);
  const toes = f === 2 ? -6 : 0;
  piece(g, plaster, U(C(cx + 8, 186, cx + 118, 182, 16, 14), E(cx + 124, 178, 16, 15)));
  for (let k = 0; k < 4; k++) ink(g, plaster2, E(cx + 30 + k * 24, 184, 2.2, 12, 0.2));
  for (let k = 0; k < 4; k++) piece(g, sk, E(cx + 138 + (k % 2), 168 + k * 6 + toes * (k % 2 ? 1 : -1), 5, 4.4), 0.3);
  // a heart somebody drew on the plaster
  ink(
    g,
    '#F4A6C4',
    U(
      E(cx + 74, 180, 5, 5),
      E(cx + 82, 180, 5, 5),
      P([
        [cx + 69, 182],
        [cx + 87, 182],
        [cx + 78, 192]
      ])
    )
  );
  // the other leg, bent down, a slipper
  piece(g, gown2, U(C(cx - 4, 196, cx + 30, 198, 14), C(cx + 30, 198, cx + 30, 246, 12, 11)));
  piece(g, '#9F88D6', E(cx + 40, 254, 16, 8));
  // the far arm (holding the crutch when he waves it)
  if (f === 1) {
    arm(g, gown2, sk2, [cx + 16, 132], [cx + 44, 108], [cx + 56, 76], 10);
    piece(g, '#C79A66', C(cx + 30, 140, cx + 82, 10, 4.4), 0.6);
    piece(g, '#C79A66', C(cx + 50, 70, cx + 66, 72, 4), 0.5);
    piece(g, '#4B3D3D', E(cx + 82, 10, 5, 5), 0.4);
  } else arm(g, gown2, sk2, [cx + 16, 132], [cx + 30, 170], [cx + 52, 182], 10);
  piece(
    g,
    gown,
    S([
      [cx - 30, 116],
      [cx + 26, 116],
      [cx + 36, 160],
      [cx + 30, 204],
      [cx - 34, 204],
      [cx - 36, 160]
    ])
  );
  for (const [a, b] of [
    [-18, 140],
    [6, 156],
    [-14, 180],
    [16, 186],
    [20, 132]
  ])
    ink(g, WHITE, E(cx + a, b, 3, 3));
  arm(g, gown, sk, [cx - 10, 136], [cx + 6, 172], f === 2 ? [cx + 30, 186] : [cx + 36, 190], 10.5, 10);
  head(g, cx + 2, 76, f === 0 ? 0.22 : f === 1 ? -0.1 : 0, {
    skin: [sk, sk2],
    r: 42,
    ear: true,
    eyes: f === 0 ? 'shut' : f === 2 ? 'glad' : 'open',
    mouth: f === 0 ? 'small' : f === 1 ? 'laugh' : 'smile',
    back: (_, r) => piece(g, grey2, E(-12, 4, r - 2, r - 8)),
    top: (_, r) => {
      // bald on top, a grey fringe round the back, a big white moustache
      piece(
        g,
        grey,
        S([
          [-r - 2, -4],
          [-r + 4, -22],
          [-r + 18, -12],
          [-r + 16, 18],
          [-r + 2, 22]
        ])
      );
    },
    front: () => {
      piece(g, WHITE, U(E(12, 13, 11, 6, -0.25), E(24, 13, 11, 6, 0.25)), 0.4);
      glasses(g, '#8D6A48');
    }
  });
}

/* ---------- the head coil: a white cage over her head, a window over her eyes ---------- */
function drawSpoel(g) {
  // drawn as it sits over a girl lying on her back, seen from the side, her head to the left: a dome, open at the bottom
  piece(
    g,
    '#F2F0F6',
    S([
      [20, 150],
      [16, 70],
      [44, 26],
      [110, 14],
      [160, 34],
      [178, 100],
      [176, 150]
    ])
  );
  piece(
    g,
    '#DCD8E6',
    round(
      [
        [10, 142],
        [186, 142],
        [186, 160],
        [10, 160]
      ],
      6
    ),
    0.6
  );
  // slots between the rungs, and the mirror window over her eyes
  for (const x of [46, 78, 110, 142])
    ink(
      g,
      '#C9C4D8',
      round(
        [
          [x, 44],
          [x + 14, 44],
          [x + 14, 132],
          [x, 132]
        ],
        6
      )
    );
  piece(
    g,
    '#BFE3EA',
    round(
      [
        [112, 22],
        [158, 34],
        [150, 58],
        [104, 48]
      ],
      6
    ),
    0.4
  );
  ink(g, 'rgba(255,255,255,.7)', C(118, 32, 136, 38, 2.4));
}

/* ---------- the birch ---------- */
function drawBerk(g) {
  // a slender white trunk, a little bent, with black marks; two thin boughs; a loose crown of three light clouds
  piece(g, '#F3EFE6', U(C(150, 470, 146, 300, 13, 11), C(146, 300, 156, 150, 11, 8)), 0.6);
  for (const [y, w, s] of [
    [440, 8, -1],
    [404, 6, 1],
    [366, 9, -1],
    [322, 5, 1],
    [284, 7, -1],
    [246, 5, 1],
    [208, 6, -1]
  ])
    ink(
      g,
      '#3E3638',
      round(
        [
          [148 + s * 2 - w, y - 2.4],
          [148 + s * 2 + w, y - 3],
          [148 + s * 2 + w, y + 2.4],
          [148 + s * 2 - w, y + 3]
        ],
        1.5
      )
    );
  piece(g, '#E9E3D6', C(150, 260, 98, 196, 5, 3), 0.5);
  piece(g, '#E9E3D6', C(152, 226, 206, 172, 5, 3), 0.5);
  const lobe = (cx, cy, rx, ry, col, k) => {
    const pts = [];
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * PI * 2,
        w = 1 + (i % 2 ? 0.09 : -0.04) + Math.sin(i * 2.7) * 0.04;
      pts.push([cx + Math.cos(a) * rx * w, cy + Math.sin(a) * ry * w]);
    }
    piece(g, col, S(pts), k);
  };
  lobe(96, 196, 70, 64, '#A9CC86', 1);
  lobe(206, 170, 72, 66, '#A9CC86', 1);
  lobe(150, 110, 96, 84, '#BCD996', 1.1);
  lobe(170, 82, 52, 42, '#CDE3A8', 0.7);
  for (const [x, y] of [
    [80, 180],
    [118, 98],
    [176, 62],
    [214, 150],
    [148, 140]
  ])
    ink(g, 'rgba(255,255,230,.28)', E(x, y, 12, 5, -0.4));
}
/* ---------- chamomile ---------- */
function drawKamille(g) {
  piece(g, '#8FAE74', C(40, 118, 42, 54, 2.6), 0.3);
  piece(g, '#8FAE74', C(42, 96, 62, 70, 2.2), 0.3);
  piece(g, '#9DBE88', E(28, 96, 9, 4, -0.6), 0.3);
  const flower = (x, y, r) => {
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * PI * 2;
      piece(g, WHITE, E(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8, r * 0.62, r * 0.28, a), 0.3);
    }
    piece(g, '#F2C744', E(x, y, r * 0.55, r * 0.5), 0.4);
  };
  flower(42, 44, 18);
  flower(66, 66, 12);
}

export const ZIEKENHUIS = {
  dokter: { w: 220, h: 340, draw: drawDokter, frames: 4, size: 1.7, does: ['stand', 'listen', 'laugh', 'wave'] },
  zuster: { w: 220, h: 332, draw: drawZuster, frames: 3, size: 1.6, does: ['stand', 'hold', 'thumbs up'] },
  laborant: {
    w: 240,
    h: 290,
    draw: drawLaborant,
    frames: 5,
    size: 1.45,
    does: ['work', 'lean in', 'stare', 'laugh', 'laugh more']
  },
  patient: { w: 290, h: 304, draw: (g, f) => (g.save(), g.translate(0, 12), drawPatient(g, f), g.restore()), frames: 3, size: 1.45, does: ['doze', 'wave', 'toes'] }
};
export const SPOEL = { w: 196, h: 170, draw: drawSpoel, frames: 1, size: 0.44, does: ['coil'] };
export const BERK = { w: 300, h: 480, draw: drawBerk };
export const KAMILLE = { w: 90, h: 124, size: 0.36, n: 1, pick: false, draw: g => drawKamille(g) };
