// Grandma's ball of wool (runwool.js), as a card: it rolls in eight drawings, an eighth of a turn each. 0 to 7 just the wool, 8 to 15
// with her smallest button on it, for once the witch has asked for it.
import { piece, ink, E } from './cut.js';
import { WOOLLY } from './people3.js';

export const TURNS = 8;
export const BALL = {
  w: 124,
  h: 124,
  frames: TURNS * 2,
  still: true,
  size: 0.4,
  thing: true,
  does: ['a ball of wool'],
  draw(g, f) {
    const [w, w1, w2, dark] = WOOLLY,
      a = ((f % TURNS) / TURNS) * Math.PI * 2;
    piece(g, w, E(62, 62, 48, 48));
    g.save();
    g.translate(62, 62);
    g.rotate(a);
    // three skeins laid across each other, each with its threads
    const skein = (x, y, rx, ry, r, col) => {
      piece(g, col, E(x, y, rx, ry, r), 0.5);
      for (const k of [0.78, 0.5, 0.2])
        ink(
          g,
          dark,
          gg => gg.ellipse(x, y, rx * 0.97, ry * k + 1, r, 0, 7) || gg.ellipse(x, y, rx * 0.97 - 1, ry * k - 1, r, 0, 7, true)
        );
    };
    skein(-4, 14, 42, 26, 0.35, w2);
    skein(4, -14, 41, 24, -0.4, w1);
    skein(8, 10, 34, 15, 1.2, w);
    if (f >= TURNS) {
      piece(g, '#F08FB2', E(-13, -9, 16, 16));
      ink(g, '#D9709A', E(-13, -9, 11.6, 11.6));
      ink(g, '#F6A9C4', E(-13, -9, 10, 10));
      for (const [x, y] of [
        [-4, -4],
        [4, -4],
        [-4, 4],
        [4, 4]
      ])
        ink(g, '#8A3D5C', E(-13 + x, -9 + y, 2.1, 2.1));
    }
    g.restore();
  }
};
