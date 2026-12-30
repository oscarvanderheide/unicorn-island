// Drawings for the walk through the mist (proef-mist.js): the notes of the music they follow, a lump of mist that is a rabbit,
// and the castle's guard, asleep on his feet in his nightcap.
import { E, S, C, U, P, piece, ink, line } from './cut.js';
import { CARDS6 } from './cards6.js';
import { ANIMALS2 } from './animals2.js';

/** a note of the music: k which (one, two together, a slow one), c its colour */
export const NOTE_COLOURS = ['#E9849F', '#F2C65C', '#6FBFB3', '#9E86D6'];
export const note = (k, c) => ({ w: 120, h: 130, draw: g => {
  const col = NOTE_COLOURS[c];
  if (k === 0) piece(g, col, U(C(66, 96, 66, 22, 6, 6), P([[60, 14], [72, 14], [100, 42], [96, 66], [86, 50], [72, 42]]), E(48, 98, 25, 18, -0.3)), 0.8);
  else if (k === 1) piece(g, col, U(C(44, 98, 44, 26, 6, 6), C(100, 88, 100, 16, 6, 6), P([[38, 20], [106, 8], [106, 32], [38, 44]]), E(29, 100, 21, 15, -0.3), E(85, 90, 21, 15, -0.3)), 0.8);
  else piece(g, col, U(C(74, 96, 74, 18, 6, 6), E(55, 98, 25, 18, -0.3)), 0.8);
} });

/** the white rabbit; and as its last drawing (4) a lump of mist with nobody in it */
export const mistRabbit = { ...ANIMALS2.konijn, frames: 5, draw: (g, f) => {
  if (f < 4) return ANIMALS2.konijn.draw(g, f);
  piece(g, '#EEEAF3', U(E(60, 138, 38, 26), E(120, 134, 40, 30), E(90, 118, 46, 40)), 0.7);
  piece(g, '#FFFDF8', U(E(62, 134, 32, 22), E(116, 130, 34, 25), E(88, 112, 40, 33)), 0.3);
} };

/** he stands and sleeps on his feet: 0 his mouth shut, 1 open (he snores), 2 the visor has dropped */
export const guard = { w: 330, h: 372, frames: 3, size: 1.86, draw: (g, f) => {
  // his lance: it holds him up
  piece(g, '#C79A66', C(262, 356, 236, 66, 6, 6));
  piece(g, '#B9C2CC', S([[234, 74], [222, 48], [232, 14], [246, 46], [240, 74]]), 0.6);
  piece(g, '#E9849F', P([[240, 88], [296, 96], [272, 112], [294, 130], [243, 122]]), 0.6);
  g.save();
  g.translate(70, 54);
  CARDS6.ridder.draw(g, 0);
  if (f === 2) {
    piece(g, '#929DAB', S([[104, 96], [178, 92], [180, 132], [150, 146], [108, 140]]), 0.6);
    ink(g, '#33262E', P([[122, 104], [172, 101], [172, 110], [122, 113]]));
    for (const [x, y] of [[146, 126], [156, 125], [151, 133]]) ink(g, '#6A7585', E(x, y, 2.4, 2.4));
  } else {
    // eyes shut
    ink(g, '#F0C6A2', U(E(120, 104, 8, 8), E(141, 104, 8, 8)));
    for (const x of [120, 141]) line(g, '#33262E', 2.8, [[x - 6, 103], [x - 2.5, 106.5], [x + 2.5, 106.5], [x + 6, 103]]);
    if (f === 1) {
      ink(g, '#F0C6A2', E(134, 123, 10, 6));
      ink(g, '#8C4A50', E(135, 124, 5.5, 6));
    }
  }
  g.restore();
} };
