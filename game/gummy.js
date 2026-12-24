// The candy island's giant gummy bear (Oscar, 2026-11-29: the candy island "needs a memorable character"): his drawings. What
// he does is in foldcake.js. (He sat in a pond of lemonade first, and later inside the old cake: git has both.)
import { E, S as SM, C, U, P, piece, ink, line, eye } from './cut.js';

const COLS = [
  ['#E8505B', '#F59AA0', '#B8323F'],
  ['#5DBB63', '#A6E3A0', '#3C8E46'],
  ['#F2C14E', '#FBE39A', '#C9962A'],
  null,
  ['#EAD8DA', '#FAF2F3', '#C4AEB2']
]; // red, green, yellow, rainbow, and pale (the candy town's bear before he has had his sweets): body, shine, shade
const PALE = 4;
const RAINBOW = ['#E8505B', '#F2994A', '#F2C14E', '#5DBB63', '#4FA3D8', '#9B72E8'];

/** frames: colour * 2 + (0 calm, 1 happy: mouth open, arms up); 8 + colour: the hug, eyes shut and his arms round her;
 *  12, 13, 14: pale, calm, happy and hugging; 15: his back; 16: one arm held out to the left, on its paw whatever he shows */
export const GOMBEER = {
  w: 300,
  h: 340,
  frames: 17,
  still: true,
  size: 3.0,
  draw(g, f) {
    const back = f === 15,
      gives = f === 16,
      hug = f >= 12 ? f === 14 : f >= 8,
      c = back || gives ? 0 : f >= 12 ? PALE : hug ? f - 8 : f >> 1,
      happy = f >= 12 ? f === 13 : !hug && f & 1,
      [body, shine, shade] = COLS[c] || ['#F2994A', '#FBD3A8', '#C9762A'];
    const fill = (build, base, lift = 1) => {
      if (c !== 3) {
        piece(g, base, build, lift);
        return;
      }
      piece(g, base, build, lift);
      g.save();
      g.beginPath();
      build(g);
      g.clip();
      RAINBOW.forEach((col, i) =>
        ink(
          g,
          col,
          P([
            [0, 30 + i * 52],
            [300, 30 + i * 52 - 30],
            [300, 30 + (i + 1) * 52 - 30],
            [0, 30 + (i + 1) * 52]
          ])
        )
      );
      g.restore();
    };
    // legs, sitting, his round feet towards us
    fill(U(E(98, 300, 44, 30), E(202, 300, 44, 30)), body);
    ink(g, shade, U(E(98, 304, 22, 14), E(202, 304, 22, 14)));
    // the arms: down on his tummy, or up for joy
    if (happy) {
      fill(U(C(78, 176, 28, 96, 26, 22), C(222, 176, 272, 96, 26, 22)), body);
    } else if (gives) {
      fill(U(C(84, 184, 34, 208, 26, 22), C(222, 170, 230, 240, 26, 22)), body);
    } else if (back) {
      // (bent over what he is doing, his elbows out)
      fill(U(E(66, 206, 26, 38, 0.35), E(234, 206, 26, 38, -0.35)), body);
    } else if (!hug) {
      fill(U(C(78, 170, 70, 240, 26, 22), C(222, 170, 230, 240, 26, 22)), body);
    }
    // the body, the round tummy
    fill(E(150, 222, 86, 92), body);
    ink(g, 'rgba(255,255,255,.25)', E(150, 238, 52, 54));
    // the head and ears
    fill(U(E(92, 62, 28, 28), E(208, 62, 28, 28)), body);
    ink(g, shade, U(E(92, 64, 14, 14), E(208, 64, 14, 14)));
    fill(E(150, 112, 74, 66), body);
    if (back) {
      piece(g, shine, E(150, 286, 20, 18), 0.5);
      ink(g, 'rgba(255,255,255,.5)', E(110, 76, 16, 7, -0.5));
      return;
    }
    fill(E(150, 136, 34, 24), shine, 0.4); // the snout
    ink(g, '#4A2E36', E(150, 124, 10, 7));
    if (happy || hug || gives) {
      ink(g, '#8A3D4C', gg => {
        gg.moveTo(166, 140);
        gg.arc(150, 140, 16, 0, Math.PI);
        gg.closePath();
      });
      ink(g, '#EE8FA6', E(150, 150, 8, 4));
    } else
      line(g, '#8A3D4C', 3, [
        [136, 142],
        [143, 148],
        [150, 142],
        [157, 148],
        [164, 142]
      ]);
    if (hug) {
      line(g, '#4A2E36', 4, [
        [110, 102],
        [120, 94],
        [130, 102]
      ]);
      line(g, '#4A2E36', 4, [
        [170, 102],
        [180, 94],
        [190, 102]
      ]);
    } // eyes shut tight, as in a real hug
    else {
      eye(g, gives ? 112 : 120, 100, 7);
      eye(g, gives ? 172 : 180, 100, 7);
    }
    ink(g, 'rgba(240,120,140,.45)', E(106, 128, 12, 8));
    ink(g, 'rgba(240,120,140,.45)', E(194, 128, 12, 8));
    // the gummy shine: bright streaks, as on a real gummy sweet
    ink(g, 'rgba(255,255,255,.75)', E(110, 76, 16, 7, -0.5));
    ink(g, 'rgba(255,255,255,.6)', E(98, 190, 10, 26, 0.3));
    ink(g, 'rgba(255,255,255,.5)', E(120, 290, 9, 5));
    // hugging: no arms on him here: they are the card in front of her (ARMS), from his shoulders round her back (Oscar,
    // 2026-12-01: "as if the gummy bear gets an extra pair of arms out of nowhere": there were arms here and paws on her)
  }
};
