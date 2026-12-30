// The ewe of the meadow's shop, who knits from her own coat (set-breiwinkel.js). Her drawings: two for every stripe that hangs from her
// needles, 0 .. STRIPES, her coat a little thinner each time; then the scarf held up, wound round her own neck, and a wave.
import { piece, ink, line, E, S, C, U, P } from './cut.js';

export const STRIPES = 4,
  HELD_UP = (STRIPES + 1) * 2,
  WRAPPED = HELD_UP + 1,
  WAVES = HELD_UP + 2;
const WOOL = '#F4ECDC',
  WOOL2 = '#FCF8F1',
  SKIN = '#EBCDB4',
  FACE = '#C9A184',
  FACE2 = '#B0866A',
  LEG = '#8A664F',
  RED = '#D8574F',
  WOOD = '#C79A66';

/** striped knitting from (x, y) down, `n` stripes of 15 */
const strip = (g, x, y, n, w = 21) => {
  const h = n * 15 + 6;
  piece(g, RED, S([[x - w, y], [x + w, y], [x + w + 1, y + h * 0.5], [x + w, y + h], [x, y + h + 3], [x - w, y + h], [x - w - 1, y + h * 0.5]]), 0.7);
  for (let i = 0; i < n; i++) ink(g, WOOL2, P([[x - w + 2, y + 9 + i * 15], [x + w - 2, y + 9 + i * 15], [x + w - 2, y + 15 + i * 15], [x - w + 2, y + 15 + i * 15]]));
};
function draw(g, v = 0) {
  const X = 130,
    n = v < HELD_UP ? v >> 1 : v === HELD_UP ? STRIPES : 0,
    flick = v < HELD_UP ? v % 2 : 0,
    // how much of her coat is on her needles
    thin = v === WRAPPED ? 0.95 : v === WAVES ? 0 : n / STRIPES,
    happy = v >= HELD_UP;
  for (const s of [-1, 1]) piece(g, LEG, C(X + s * 21, 236, X + s * 22, 278, 9.5), 0.5);
  // herself, and round her what is left of the coat
  piece(g, SKIN, S([[X, 146], [X + 38, 164], [X + 46, 208], [X + 30, 244], [X, 250], [X - 30, 244], [X - 46, 208], [X - 38, 164]]), 0.6);
  const curls = [[-44, 212, 31], [44, 212, 31], [-36, 172, 30], [36, 172, 30], [-20, 234, 30], [20, 234, 30], [0, 190, 42]],
    k = 1 - thin * 0.62;
  for (const [i, [x, y, r]] of curls.entries()) piece(g, i % 2 ? WOOL : WOOL2, E(X + x * (0.84 + 0.16 * k), y, r * k, r * k), 0.5);
  // the head: two soft ears, a pale nose, small eyes that look down at her work, little gold glasses
  for (const s of [-1, 1]) {
    piece(g, FACE2, E(X + s * 49, 92, 20, 10, s * 0.45), 0.6);
    ink(g, '#E2B7A2', E(X + s * 50, 93, 12, 5, s * 0.45));
  }
  piece(g, FACE, S([[X - 33, 72], [X, 54], [X + 33, 72], [X + 36, 104], [X + 21, 134], [X, 142], [X - 21, 134], [X - 36, 104]]), 0.8);
  piece(g, '#E7CBB2', E(X, 124, 20, 15), 0.3);
  ink(g, '#8A5F50', E(X, 117, 6.5, 4.2));
  line(g, '#8A5F50', 2.6, [[X, 121], [X, 126]]);
  line(g, '#8A5F50', 2.6, happy ? [[X - 8, 126], [X, 131], [X + 8, 126]] : [[X - 5, 128], [X, 130], [X + 5, 128]]);
  for (const s of [-1, 1]) {
    const ex = X + s * 15;
    if (happy) line(g, '#3E3029', 3.2, [[ex - 6, 98], [ex, 93], [ex + 6, 98]]);
    else ink(g, '#3E3029', E(ex, 98, 3.8, 4.4));
    g.strokeStyle = '#E6B748';
    g.lineWidth = 2.6;
    g.beginPath();
    g.arc(ex, 97, 10.5, 0, 7);
    g.stroke();
  }
  line(g, '#E6B748', 2.6, [[X - 5, 96], [X + 5, 96]]);
  for (const [x, y, r] of [[-25, 64, 16], [25, 64, 16], [0, 52, 21]]) piece(g, WOOL2, E(X + x, y, r, r * 0.86), 0.6);

  const hoof = (x, y) => piece(g, LEG, E(x, y, 10.5, 9.5), 0.6);
  if (v === WRAPPED) {
    piece(g, RED, S([[X - 40, 144], [X, 154], [X + 40, 144], [X + 42, 162], [X, 174], [X - 42, 162]]), 0.8);
    for (const s of [-2, -1, 0, 1, 2]) ink(g, WOOL2, P([[X + s * 16 - 3, 150 - Math.abs(s) * 2], [X + s * 16 + 3, 150 - Math.abs(s) * 2], [X + s * 16 + 3, 170 - Math.abs(s) * 3], [X + s * 16 - 3, 170 - Math.abs(s) * 3]]));
    strip(g, X + 24, 162, 3, 12);
    piece(g, LEG, U(C(X - 44, 184, X - 20, 200, 7), C(X + 46, 196, X + 36, 212, 7)), 0.5);
    return;
  }
  if (v === HELD_UP) {
    strip(g, X, 158, STRIPES + 1);
    for (const s of [-1, 1]) {
      piece(g, LEG, C(X + s * 46, 188, X + s * 24, 160, 7), 0.5);
      hoof(X + s * 22, 159);
    }
    return;
  }
  if (v === WAVES) {
    piece(g, LEG, C(X + 44, 180, X + 74, 142, 7.5), 0.5);
    hoof(X + 75, 140);
    piece(g, LEG, C(X - 46, 186, X - 26, 204, 7.5), 0.5);
    hoof(X - 25, 205);
    return;
  }
  // the thread out of her own side, up to the needle
  g.strokeStyle = RED;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(X + 52 - thin * 10, 214);
  g.quadraticCurveTo(X + 72, 196, X + 30, 190 - flick * 6);
  g.stroke();
  if (n || flick) strip(g, X, 193, n);
  const up = flick * 9;
  for (const s of [-1, 1]) {
    const lift = s > 0 ? up : 9 - up;
    piece(g, WOOD, C(X + s * 50, 164 - lift, X - s * 15, 198, 3.6), 0.6);
    piece(g, '#7A5A3E', E(X + s * 51, 163 - lift, 6.5, 6.5), 0.4);
    hoof(X + s * 31, 180 - lift * 0.6);
  }
}
export const EWE = { w: 260, h: 292, draw, frames: WAVES + 1, size: 1.42, still: true };

/** the basket beside her: balls of wool in all the colours of the shop, two needles in the top one */
export const BASKET = {
  w: 220, h: 190,
  draw(g) {
    piece(g, WOOD, U(C(152, 10, 128, 62, 3.4), C(98, 14, 118, 62, 3.4)), 0.5);
    for (const [x, y, r, c, d] of [[62, 74, 32, '#E6B748', '#CF9C35'], [160, 76, 31, '#6F9057', '#5A7746'], [110, 62, 36, RED, '#B9443E']]) {
      piece(g, c, E(x, y, r, r), 0.8);
      g.strokeStyle = d;
      g.lineWidth = 3;
      for (const [q, w] of [[-0.45, 0.7], [0, 0.9], [0.45, 0.7]]) {
        g.beginPath();
        g.ellipse(x + q * r * 0.8, y + q * 5, r * 0.3, r * w, 0.6, -1.4, 1.4);
        g.stroke();
      }
    }
    piece(g, '#C08F5C', S([[24, 88], [196, 88], [186, 140], [172, 178], [110, 184], [48, 178], [34, 140]]), 1);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) ink(g, (i + r) % 2 ? '#A97A4E' : '#D2A673', E(50 + i * 20, 114 + r * 23, 9, 7));
    piece(g, '#A97A4E', C(26, 92, 194, 92, 8), 0.8);
  }
};
