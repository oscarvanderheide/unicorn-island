// The toymaker of Castle Island's fair (docs/islands/kasteel-plan.md, beat 5). He belongs between his gear wall and the
// carousel: he paints the horses that ride on it. A round old man with white tufts of hair, round glasses, a big moustache
// and a leather apron, at a trestle with a carousel horse on it.
//   he, or the horse   a tap: he dabs, one, two, three, paint flies, and the horse is the next colour. He throws up his arm
import { E, S, C, P, U, piece, ink, line } from './cut.js';
import { head, leg, sleeve, hand, round, put, SKIN } from './people2.js';
import { ANIMALS2 } from './animals2.js';

const PAINT = ['#F4ECDC', '#F4A6C4', '#9ED9CF', '#BBA6EA', '#F2D58A'],
  APRON = '#B98A5A',
  APRON2 = '#9A6F45',
  SHIRT = '#8FB4D0',
  SHIRT2 = '#7399B8',
  WHITE = '#FCF8F1',
  TROUSERS = '#6D5F7C',
  TROUSERS2 = '#584C66',
  SHOE = '#7A5A3E',
  DARK = '#4B3D3D';

/** his brush, handle in his hand at (0, 0), the wet end to the right and up */
function brush(g) {
  piece(g, '#D9B27C', C(-16, 0, 26, 0, 3), 0.5);
  piece(g, '#CFCAD6', C(26, 0, 33, 0, 4.6), 0.4);
  piece(
    g,
    '#D9534F',
    S([
      [33, -6],
      [46, -5],
      [54, 0],
      [46, 5],
      [33, 6]
    ]),
    0.5
  );
}
function drawToymaker(g, f) {
  const cx = 96,
    [sk, sk2] = SKIN.rose;
  leg(g, TROUSERS2, '#63482F', [cx - 15, 254], [cx - 15, 278], [cx - 15, 298], 12);
  leg(g, TROUSERS, SHOE, [cx + 13, 254], [cx + 13, 278], [cx + 13, 299], 12);
  // the far arm: a little pot of paint held against his belly
  sleeve(g, SHIRT2, [cx - 22, 166], [cx - 46, 200], [cx - 18, 216]);
  // his round body in a blue shirt, and the apron with a pencil in its pocket
  piece(
    g,
    SHIRT,
    S([
      [cx - 28, 134],
      [cx + 26, 134],
      [cx + 48, 178],
      [cx + 52, 226],
      [cx + 36, 262],
      [cx - 34, 262],
      [cx - 50, 226],
      [cx - 46, 178]
    ])
  );
  piece(
    g,
    APRON,
    round(
      [
        [cx - 18, 168],
        [cx + 32, 168],
        [cx + 48, 220],
        [cx + 40, 274],
        [cx - 26, 274],
        [cx - 34, 220]
      ],
      12
    )
  );
  piece(g, APRON, U(C(cx - 12, 172, cx - 18, 142, 4), C(cx + 26, 172, cx + 18, 142, 4)), 0.5);
  piece(g, '#E6B748', C(cx + 26, 236, cx + 28, 214, 3), 0.4);
  piece(
    g,
    APRON2,
    round(
      [
        [cx + 6, 228],
        [cx + 36, 228],
        [cx + 34, 252],
        [cx + 8, 252]
      ],
      5
    ),
    0.4
  );
  for (const [x, y, c] of [
    [cx - 10, 246, PAINT[1]],
    [cx - 18, 262, PAINT[2]],
    [cx + 12, 200, PAINT[3]]
  ])
    ink(g, c, E(x, y, 5, 4));
  piece(
    g,
    '#D8D2E2',
    round(
      [
        [cx - 22, 204],
        [cx + 4, 204],
        [cx + 2, 228],
        [cx - 20, 228]
      ],
      4
    ),
    0.6
  );
  ink(g, PAINT[1], E(cx - 9, 207, 11, 3.5));
  hand(g, sk2, [cx - 20, 218], 9);
  // the near arm: the brush at rest, reaching out to the horse, or thrown up
  const [elbow, wrist, turn] = [
    [[cx + 48, 196], [cx + 58, 176], -0.9],
    [[cx + 58, 186], [cx + 88, 176], 0.05],
    [[cx + 54, 146], [cx + 62, 108], -1.25]
  ][f];
  sleeve(g, SHIRT, [cx + 22, 164], elbow, wrist);
  put(g, wrist[0], wrist[1], 1, turn, () => brush(g));
  hand(g, sk, wrist);
  head(g, cx + 6, 92, [0, 0.1, -0.1][f], {
    skin: [sk, sk2],
    ear: true,
    mouth: 'none',
    eyes: f === 2 ? 'glad' : 'open',
    back: (_, r) => piece(g, WHITE, U(E(-r + 2, 2, 17, 20), E(-r + 8, -16, 13, 13))),
    top: (_, r) => {
      // (bald on top, one curl)
      piece(g, WHITE, C(0, -r - 1, 12, -r - 9, 4), 0.5);
    },
    front: () => {
      // round glasses, and under his nose the moustache
      for (const x of [4, 26]) line(g, '#C79A3C', 2.6, Array.from({ length: 17 }, (_, i) => [x + Math.cos(i * 0.393) * 10, 3 + Math.sin(i * 0.393) * 10]));
      line(g, '#C79A3C', 2.4, [
        [-6, 1],
        [-24, -2]
      ]);
      if (f === 2) ink(g, '#8A3D4C', E(17, 29, 8, 6));
      piece(
        g,
        WHITE,
        S([
          [16, 14],
          [30, 13],
          [44, 22],
          [34, 26],
          [17, 21],
          [0, 26],
          [-10, 22],
          [2, 13]
        ]),
        0.6
      );
      piece(g, '#E9A98C', E(17, 11, 6, 5), 0.5);
    }
  });
}
export const TOYMAKER = {
  w: 220,
  h: 320,
  draw: drawToymaker,
  frames: 3,
  size: 1.6,
  does: ['stands', 'paints', 'done!'],
  feet: 96
};

/** the trestle with the horse on it: a frame for each colour. The horse is the carousel's own drawing */
const HORSE = ANIMALS2.molenpaard;
export const TRESTLE = {
  w: 250,
  h: 270,
  frames: HORSE.frames,
  size: 1.32,
  does: HORSE.does,
  draw(g, f) {
    // two crossed pairs of legs, a plank, paint pots on it
    for (const x of [66, 184]) {
      piece(g, '#A07C55', C(x - 16, 256, x + 12, 196, 5));
      piece(g, '#B98F62', C(x + 16, 256, x - 12, 196, 5));
    }
    piece(
      g,
      '#C9A878',
      P([
        [24, 184],
        [228, 184],
        [228, 198],
        [24, 198]
      ])
    );
    for (const [x, c] of [
      [40, PAINT[1]],
      [212, PAINT[2]]
    ]) {
      piece(
        g,
        '#D8D2E2',
        P([
          [x - 9, 166],
          [x + 9, 166],
          [x + 8, 186],
          [x - 8, 186]
        ]),
        0.5
      );
      ink(g, c, E(x, 168, 8, 3));
      ink(g, c, C(x + 4, 168, x + 4, 176, 2.4));
    }
    // (its pole through it, as it will stand on the carousel)
    piece(g, '#E6B748', C(125, 16, 125, 186, 3.4), 0.5);
    g.save();
    g.translate(125 - HORSE.w * 0.43, 186 - HORSE.h * 0.93);
    g.scale(0.86, 0.94);
    HORSE.draw(g, f);
    g.restore();
    line(g, DARK, 1.4, [
      [28, 192],
      [224, 192]
    ]);
  }
};

/** the two of them at (x, z), he on the left of his trestle */
export function toymaker(S, x, z) {
  const { girl, sfx } = S,
    f = S.figure('speelgoedmaker', TOYMAKER),
    h = S.figure('molenpaard-nieuw', { ...TRESTLE, thing: true }),
    [wx, wz] = S.at([x, z]);
  f.x = wx;
  f.z = wz;
  f.face = 1;
  h.x = wx + 1.22;
  h.z = wz - 0.06;
  f.with = h;
  h.with = f;
  S.solid({ x, z, r: 0.34 });
  S.solid({ x: x + 0.95, z: z - 0.06, r: 0.3 });
  S.solid({ x: x + 1.45, z: z - 0.06, r: 0.3 });
  let colour = 0,
    t = -1,
    dabs = 0,
    painted = 0;
  const paintIt = () => {
    if (t >= 0) return;
    t = 0;
    dabs = 0;
  };
  f.onTap = h.onTap = paintIt;
  h.setFrame(colour);
  f.act = () => f.setFrame(t < 0 ? 0 : t > 1.75 ? 2 : (t * 2) % 1 < 0.55 ? 1 : 0);
  return {
    f,
    h,
    state: () => ({ colour, painted, busy: t >= 0 }),
    step({ dt }) {
      f.face = 1;
      if (t < 0) return;
      t += dt;
      const n = Math.min(3, Math.floor(t * 2) + 1);
      if (n > dabs && t < 1.6) {
        dabs = n;
        const next = PAINT[(colour + 1) % PAINT.length];
        S.confetti(h.x - 0.35 + dabs * 0.18, (h.y || 0) + 0.85, h.z + 0.1, [next, '#FCF8F1'], 7, S.circleGeo, 1);
        sfx.note([523.3, 587.3, 659.3][dabs - 1]);
        if (dabs === 2) {
          colour = (colour + 1) % PAINT.length;
          h.setFrame(colour);
        }
      }
      if (t > 1.75 && !f.cheer) {
        f.cheer = true;
        painted++;
        f.hopV = 1.8;
        sfx.giggle();
        if (Math.hypot(girl.x - f.x, girl.z - f.z) < 3) girl.hopV = 1.6;
      }
      if (t > 3) {
        t = -1;
        f.cheer = false;
      }
    }
  };
}
