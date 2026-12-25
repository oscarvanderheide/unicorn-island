// The donkey's foal: a round, woolly one with ears far too big for it, and one of them never stays up. Its part: foal.js.
import { E, C, U, piece, ink, line } from './cut.js';
import { donkeyHead, donkeyLeg } from './donkey.js';

const WOOL = { fur: '#C2A78F', fur2: '#A38871', pale: '#FBF2E4', mane: '#7A5A48', hoof: '#5A463F', nose: '#9a7f74' };
// [the far ear, the near one]
const EARS = {
  flop: [0.26, -1.75],
  up: [0.3, -0.26],
  back: [-0.7, -1.05],
  out: [1.7, -1.8]
};
/** the head's size: nearly as big as all the rest of it */
const K = 1.3;

function pose(g, f) {
  const u = WOOL,
    leg = (x, y, x2, y2, far = false) => donkeyLeg(g, u, x, y, x2, y2, far, 11.5),
    head = (x, y, rot, o = {}) => donkeyHead(g, u, x, y, rot, K, { ears: EARS.flop, ...o });
  const tail = (x, y, a) => {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    piece(g, u.fur2, C(0, 0, -16, 10, 4.5), 0.4);
    piece(g, u.mane, E(-20, 15, 8, 10, 0.5), 0.4);
    g.restore();
  };
  // woolly: its back is cut in curls
  const trunk = (x, y, rot, flip = 1) => {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.scale(1, flip);
    piece(
      g,
      u.fur,
      U(
        E(0, 0, 47, 33),
        E(-38, -10, 13, 13),
        E(-26, -23, 13, 12),
        E(-7, -28, 14, 12),
        E(13, -27, 14, 12),
        E(30, -19, 13, 12)
      )
    );
    ink(g, u.pale, E(4, 27, 32, 12));
    for (const [cx, cy] of [
      [-22, -10],
      [2, -14],
      [-6, 6]
    ])
      line(g, u.fur2, 2.6, [
        [cx - 6, cy],
        [cx - 2, cy + 4],
        [cx + 4, cy + 3],
        [cx + 6, cy - 1]
      ]);
    g.restore();
  };
  const stands = (sw = 0) => {
    leg(64, 168, 62 + sw * 12, 206, true);
    leg(110, 168, 112 - sw * 12, 206, true);
    tail(44, 140, 0.1);
    trunk(86, 150, 0);
    leg(74, 172, 73 - sw * 12, 208);
    leg(118, 170, 121 + sw * 12, 208);
  };
  switch (f) {
    case 1:
    case 2:
      stands(f === 1 ? 1 : -1);
      return head(134, f === 1 ? 106 : 103, 0);
    case 3:
      // its nose down in the grass
      stands();
      return head(142, 158, 0.42);
    case 4:
      // looks round
      stands();
      return head(108, 104, 0, { flip: true, look: 'wide' });
    case 5:
      // just like its mother
      leg(120, 166, 126, 206, true);
      leg(66, 128, 26, 100, true);
      tail(58, 118, 1.5);
      trunk(92, 146, 0.42);
      leg(66, 138, 20, 126);
      leg(110, 170, 112, 208);
      return head(144, 144, 0.16, { ears: EARS.back, look: 'shut' });
    case 6:
      // on its bottom
      leg(110, 164, 122, 206, true);
      tail(48, 190, 0.2);
      trunk(82, 166, -0.62);
      leg(68, 194, 106, 206);
      leg(100, 166, 100, 206);
      return head(120, 112, -0.05, { ears: EARS.out, look: 'wide', mouth: 'oh' });
    case 7:
      // its own little hee-haw
      stands();
      return head(130, 106, -0.45, { ears: EARS.back, look: 'shut', mouth: 'bray' });
    case 8:
      // asleep, lying down, its chin on the ground
      tail(42, 188, 0.1);
      trunk(84, 180, 0);
      leg(104, 200, 136, 206);
      leg(66, 202, 92, 207);
      return head(140, 172, 0.1, { ears: EARS.out, look: 'shut' });
    case 9:
      // all four off the ground
      leg(60, 152, 30, 180, true);
      leg(108, 150, 146, 172, true);
      tail(44, 126, 1.1);
      trunk(86, 138, -0.12);
      leg(68, 158, 42, 190);
      leg(114, 152, 154, 186);
      return head(132, 104, -0.1, { ears: EARS.up });
    case 10:
      // flat on its chin, its legs out on every side
      leg(110, 190, 164, 204, true);
      leg(58, 190, 26, 200, true);
      tail(44, 168, 1.0);
      trunk(84, 178, 0.06);
      leg(66, 198, 30, 207);
      leg(100, 200, 148, 208);
      return head(138, 170, 0.12, { ears: EARS.out, look: 'wide', mouth: 'oh' });
    case 11:
    case 12: {
      // on its back in the grass: its legs go to and fro
      const w = f === 11 ? 1 : -1;
      leg(60, 160, 46 + w * 12, 122, true);
      leg(100, 160, 108 + w * 12, 122, true);
      tail(40, 184, 0.4);
      trunk(82, 178, w * 0.05, -1);
      leg(72, 158, 70 - w * 13, 116);
      leg(110, 160, 124 - w * 13, 120);
      g.save();
      // (upside down: its chin to the sky)
      g.translate(140, 172);
      g.scale(1, -1);
      donkeyHead(g, u, 0, 0, 0.55 + w * 0.08, K, { ears: [0.55, 0.95], look: 'shut' });
      return g.restore();
    }
    case 13:
      // its nose out: who are you?
      stands();
      return head(144, 116, 0.1, { ears: EARS.up, look: 'wide' });
    case 14:
    case 15:
      // drinking, its nose up; its tail goes round and round
      leg(64, 168, 58, 206, true);
      leg(110, 170, 118, 206, true);
      tail(44, 140, f === 14 ? 1.3 : -0.2);
      trunk(86, 152, 0.06);
      leg(74, 172, 68, 208);
      leg(116, 172, 126, 208);
      return head(138, 122, -0.4, { ears: EARS.back, look: 'shut', mouth: 'none' });
    default:
      stands();
      return head(134, 104, 0);
  }
}
const draw = (g, f) => {
  g.save();
  g.translate(9, 4);
  pose(g, f);
  g.restore();
};
export const FOAL = {
  w: 254,
  h: 236,
  frames: 16,
  size: 1.15,
  still: true,
  draw,
  does: [
    'stands',
    'trots',
    'trots',
    'grazes',
    'looks round',
    'kicks',
    'sits on its bottom',
    'squeaks',
    'asleep',
    'leaps',
    'flat on its chin',
    'rolls',
    'rolls',
    'sniffs',
    'drinks',
    'drinks'
  ]
};
