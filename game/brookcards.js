// What lies in the crates by the village's brook, to throw in it (brookplay.js): the drawings, and how each one behaves in water.
import { E, S, C, U, P, piece, ink, eye } from './cut.js';

/** a flower with its stalk, cut in one colour: the colour the water takes from it */
const flower = (col, col2) => ({
  w: 70,
  h: 104,
  draw(g) {
    piece(g, '#6f9a4e', C(35, 98, 35, 46, 2.6));
    piece(g, '#86ab5c', E(46, 74, 11, 5, -0.5), 0.5);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 6.283 + 0.3;
      piece(g, i % 2 ? col : col2, E(35 + Math.cos(a) * 15, 34 + Math.sin(a) * 15, 11.5, 8.5, a), 0.5);
    }
    piece(g, '#fbf1d3', E(35, 34, 8, 8), 0.5);
  }
});
const STONE = {
  w: 84,
  h: 64,
  draw(g) {
    piece(
      g,
      '#a9a59e',
      S([
        [6, 48],
        [12, 24],
        [34, 9],
        [60, 14],
        [78, 36],
        [74, 56],
        [40, 60]
      ])
    );
    ink(
      g,
      '#c2beb6',
      S([
        [18, 30],
        [34, 15],
        [56, 19],
        [50, 28],
        [30, 32]
      ])
    );
  }
};
const RUBBERDUCK = {
  w: 110,
  h: 100,
  draw(g) {
    piece(
      g,
      '#f5cf52',
      U(
        S([
          [8, 52],
          [24, 58],
          [48, 54],
          [80, 52],
          [96, 68],
          [84, 90],
          [50, 96],
          [22, 88]
        ]),
        E(72, 34, 24, 23)
      )
    );
    piece(g, '#e98f4c', E(99, 38, 10, 5.5, 0.1), 0.6);
    piece(g, '#e9b93c', E(46, 72, 19, 10, -0.15), 0.5);
    eye(g, 79, 29, 4.2);
  }
};
const BEACHBALL = {
  w: 100,
  h: 100,
  draw(g) {
    piece(g, '#f6efe2', E(50, 50, 44, 44));
    ['#e46a5c', '#f2c65c', '#6fb4c4'].forEach((c, i) => {
      const a = (i / 3) * 6.283 + 0.4,
        fan = Array.from({ length: 8 }, (_, k) => [
          50 + Math.cos(a + (k / 7) * 1.047) * 42,
          50 + Math.sin(a + (k / 7) * 1.047) * 42
        ]);
      ink(g, c, P([[50, 50], ...fan]));
    });
    piece(g, '#f6efe2', E(50, 50, 7, 7), 0.4);
  }
};

/** size: how tall; deep: how much of it is under water; fast: how it goes along; dye: the colour it gives the water (parts of
 *  red, green, blue it lets through); clonk: it goes to the bottom; squeaks; airy: it bounces on the water */
export const AFLOAT = {
  roze: { D: flower('#ee6fa0', '#f59cbd'), size: 0.46, deep: 0.42, fast: 1, dye: [0.98, 0.36, 0.62], lays: 0.5 },
  geel: { D: flower('#f4c033', '#f9d768'), size: 0.46, deep: 0.42, fast: 1, dye: [1, 0.85, 0.16], lays: -0.4 },
  blauw: { D: flower('#3f9fd0', '#74c0e2'), size: 0.46, deep: 0.42, fast: 1, dye: [0.16, 0.6, 0.93], lays: 0.3 },
  steen: { D: STONE, size: 0.26, deep: 0, fast: 0, clonk: true },
  badeend: { D: RUBBERDUCK, size: 0.44, deep: 0.2, fast: 1.1, squeaks: true },
  strandbal: { D: BEACHBALL, size: 0.46, deep: 0.12, fast: 1.5, airy: true, rolls: true }
};
