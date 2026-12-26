// Who lives in the fourth teacup (fair-cups.js): a capybara, up to its chest in the tea as in a hot bath, an orange on its head. Whatever
// the cup does, it stays as calm as can be. Only what shows over the rim is drawn whole; under it the body is a narrow stump, so that
// it never sticks out beside the cup.
//   side     0 eyes shut, 1 one eye open, 2 its cheeks full of tea
//   3 front, 4 back
// The orange and the jet of tea are cards of their own: the one floats, flies and dances on the other.
import { E, S, C, U, piece, ink, line, eye } from './cut.js';

const FUR = '#BB8A5C',
  SHADE = '#946A48',
  NOSE = '#6B4632',
  DARK = '#33262E';
const cheek = (g, x, y) => ink(g, 'rgba(240,120,150,.42)', E(x, y, 11, 8));
/** an eye that is shut: a soft curve hanging down */
const shut = (g, x, y, r = 8) =>
  line(g, DARK, 3.6, Array.from({ length: 7 }, (_, i) => [x + Math.sin((i / 6 - 0.5) * 2.4) * r, y + Math.cos((i / 6 - 0.5) * 2.4) * r * 0.62 - 3]));
const ear = (g, x, y, lean) => {
  piece(g, SHADE, E(x, y, 11, 14, lean), 0.7);
  ink(g, '#D99A86', E(x + 1, y + 2, 5, 8, lean));
};

const drawBather = (g, f) => {
  if (f > 2) {
    // from the front, and from behind
    const back = f === 4;
    piece(g, back ? FUR : SHADE, S([[50, 118], [74, 98], [156, 98], [180, 118], [184, 158], [160, 202], [70, 202], [46, 158]]));
    for (const s of [-1, 1]) {
      piece(g, SHADE, E(115 + s * 43, 36, 9, 11, s * 0.5), 0.7);
      if (!back) ink(g, '#D99A86', E(115 + s * 43, 38, 4, 6, s * 0.5));
    }
    piece(g, FUR, S([[72, 40], [94, 28], [136, 28], [158, 40], [168, 76], [172, 118], [150, 141], [80, 141], [58, 118], [62, 76]]));
    if (back) {
      for (const [x, y] of [[96, 74], [128, 90], [106, 116]]) line(g, SHADE, 3.4, [[x, y], [x + 1, y + 11]]);
      return;
    }
    // (the long blunt snout, seen from its end)
    piece(g, '#D0A277', S([[80, 74], [115, 66], [150, 74], [162, 106], [148, 134], [115, 139], [82, 134], [68, 106]]), 0.6);
    ink(g, NOSE, S([[84, 82], [115, 76], [146, 82], [144, 98], [115, 104], [86, 98]]));
    // (two nostrils far apart, and a wide flat mouth: no bear)
    for (const s of [-1, 1]) ink(g, DARK, E(115 + s * 18, 90, 4.4, 3.2, s * 0.4));
    line(g, NOSE, 3.4, [[115, 103], [115, 118]]);
    line(g, NOSE, 3.4, [[88, 115], [100, 121], [115, 118], [130, 121], [142, 115]]);
    for (const s of [-1, 1]) {
      shut(g, 115 + s * 38, 56);
      cheek(g, 115 + s * 40, 76);
      // a paw on the rim
      piece(g, SHADE, U(E(115 + s * 50, 150, 15, 10), E(115 + s * 62, 152, 6, 8), E(115 + s * 38, 152, 6, 8)), 0.6);
    }
    return;
  }
  const full = f === 2;
  piece(g, SHADE, S([[34, 122], [58, 92], [118, 92], [150, 116], [160, 156], [140, 202], [62, 202], [34, 164]]));
  // the far ear, a head like a brick with round corners, the near ear
  ear(g, 104, 32, 0.1);
  piece(g, FUR, S([[62, 58], [78, 36], [112, 30], [152, 40], [190, 52], [206, 66], [210, 96], [202, 122], [176, 134], [128, 138], [84, 134], [62, 106]]));
  // the end of its snout
  piece(g, NOSE, S([[190, 53], [205, 62], [211, 82], [204, 94], [194, 84], [188, 66]]), 0.4);
  ink(g, DARK, E(202, 74, 3, 4.6, 0.2));
  ear(g, 82, 38, f === 1 ? 0 : -0.3);
  if (full) {
    // (both cheeks round, the lips a tight little spout, turned up)
    piece(g, '#D0A277', E(160, 108, 33, 27), 0.7);
    cheek(g, 156, 108);
    piece(g, SHADE, C(192, 104, 206, 98, 9, 7), 0.5);
    shut(g, 134, 68, 9);
  } else {
    line(g, NOSE, 3.6, [[204, 106], [190, 112], [176, 110], [168, 104]]);
    cheek(g, 146, 98);
    if (f === 1) eye(g, 136, 66, 6.4);
    else shut(g, 136, 66, 9);
  }
  // a paw on the rim
  piece(g, FUR, U(E(140, 152, 19, 10), E(156, 153, 7, 8)), 0.6);
};
export const BATHER = { w: 230, h: 210, size: 1.0, frames: 5, still: true, thing: true, critter: true, draw: drawBather };

export const ORANGE = {
  w: 76,
  h: 74,
  draw(g) {
    piece(g, '#F08A32', E(38, 44, 27, 25));
    ink(g, '#F6A552', E(29, 36, 10, 7, -0.5));
    for (const [x, y] of [[44, 54], [52, 44], [36, 58]]) ink(g, '#D8721F', E(x, y, 1.8, 1.8));
    piece(g, '#6FA35A', S([[38, 21], [46, 9], [64, 8], [57, 20]]), 0.6);
    piece(g, '#7A5A3E', C(37, 24, 37, 15, 3), 0.4);
  }
};
/** the jet of tea, two drawings one after the other; its foot at the bottom */
export const JET = f => ({
  w: 90,
  h: 150,
  draw(g) {
    const s = f ? 5 : -5;
    piece(g, '#F1CBA0', S([[36, 144], [36 + s, 104], [33 - s, 70], [22, 56], [12, 64 + s], [8, 46 - s], [20, 30], [34, 32], [45, 22 + s], [56, 32], [70, 30], [82, 46 - s], [78, 64 + s], [68, 56], [57 - s, 70], [54 + s, 104], [54, 144]]));
    ink(g, '#FBE8CF', S([[43, 138], [44 + s, 100], [42 - s, 60], [45, 34], [50 - s, 62], [48 + s, 102]]));
    piece(g, '#F1CBA0', E(f ? 10 : 80, f ? 84 : 82, 6, 9), 0.5);
  }
});
