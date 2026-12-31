// The hermit crab of the beach's shop, who has four houses and wants them all (set-badwinkel.js). His drawings: at home (two), a wave,
// on the run without one (two), and caught at it, his claws before his eyes. And the houses.
import { piece, ink, line, E, S, C, U, P } from './cut.js';

export const HOME = 0,
  WAVES = 2,
  RUNS = 3,
  CAUGHT = 5;
const RED = '#E2703E',
  DARK = '#C4572C',
  PINK = '#F2B8A6';

const claw = (g, x, y, a, k = 1) => {
  const m = (u, v) => [x + (u * Math.cos(a) - v * Math.sin(a)) * k, y + (u * Math.sin(a) + v * Math.cos(a)) * k];
  piece(g, RED, S([m(-16, 2), m(-10, -16), m(8, -20), m(24, -10), m(8, -4), m(24, 6), m(8, 16), m(-10, 14)]), 0.8);
};
function draw(g, f = 0) {
  const bare = f >= RUNS,
    step = f === RUNS + 1 ? 1 : 0,
    X = 122,
    Y = 100 + (f === 1 ? 2 : 0);
  if (bare) {
    // what nobody was meant to see: his soft pink behind, in striped bathing trunks
    piece(g, PINK, S([[X - 20, Y - 10], [X - 58, Y - 34], [X - 88, Y - 22], [X - 92, Y + 6], [X - 70, Y + 26], [X - 20, Y + 26]]), 0.8);
    piece(g, '#5F86A8', S([[X - 48, Y - 34], [X - 74, Y - 33], [X - 92, Y - 12], [X - 90, Y + 12], [X - 68, Y + 28], [X - 44, Y + 26]]), 0.7);
    for (const u of [0, 1, 2]) line(g, '#FCF8F1', 5, [[X - 52 - u * 13, Y - 30 + u * 3], [X - 56 - u * 13, Y], [X - 52 - u * 13, Y + 24 - u * 4]]);
  }
  const legs = bare && f !== CAUGHT ? (step ? [[-26, -44], [-6, 2], [16, 34]] : [[-26, -12], [-6, -26], [16, 8]]) : [[-26, -36], [-6, -8], [16, 24]];
  for (const [a, b] of legs) piece(g, DARK, C(X + a, Y + 24, X + b, Y + 54, 6), 0.5);
  if (f !== CAUGHT) {
    piece(g, RED, C(X - 26, Y + 12, X - 40, Y + 30, 7), 0.5);
    claw(g, X - 44, Y + 32, 2.2, 0.72);
  }
  for (const s of [-1, 1]) piece(g, RED, C(X + s * 13, Y - 18, X + s * 15, Y - 44, 4.4), 0.5);
  piece(g, RED, E(X, Y, 44, 32), 0.9);
  const glad = f === WAVES;
  for (const s of [-1, 1]) {
    piece(g, RED, E(X + s * 15, Y - 48, 9, 9.5), 0.6);
    if (glad) line(g, '#3E3029', 2.8, [[X + s * 15 - 4.5, Y - 46], [X + s * 15, Y - 51], [X + s * 15 + 4.5, Y - 46]]);
    else {
      ink(g, '#33262E', E(X + s * 15 + 0.5, Y - 49, 4.8, 5.8));
      ink(g, '#FCF8F1', E(X + s * 15 + 2, Y - 51, 1.4, 1.4));
    }
    ink(g, bare ? 'rgba(200,40,60,.5)' : 'rgba(240,120,150,.5)', E(X + s * 25, Y + 4, bare ? 11 : 8, bare ? 8 : 6));
  }
  if (bare) piece(g, '#8A3A24', E(X, Y + 11, 5, 6), 0.2);
  else line(g, '#8A3A24', 2.8, [[X - 8, Y + 8], [X, Y + 13], [X + 8, Y + 8]]);
  if (f === CAUGHT) {
    for (const s of [-1, 1]) {
      piece(g, RED, C(X + s * 38, Y + 6, X + s * 34, Y - 34, 7), 0.6);
      claw(g, X + s * 20, Y - 50, s > 0 ? Math.PI + 0.2 : -0.2, 0.86);
    }
  } else if (glad) {
    piece(g, RED, C(X + 36, Y - 4, X + 58, Y - 38, 7), 0.6);
    claw(g, X + 62, Y - 54, -1.1, 1);
  } else {
    piece(g, RED, C(X + 34, Y + 8, X + 50, Y + 18, 7), 0.6);
    claw(g, X + 58, Y + (bare ? 6 + step * 8 : 14), bare ? -0.5 : 0.1, 1);
  }
}
export const HERMIT = { w: 210, h: 170, draw, frames: CAUGHT + 1, size: 0.44, still: true };

const flower = (g, x, y, r, c) => {
  for (let i = 0; i < 5; i++) ink(g, c, E(x + Math.cos((i / 5) * 6.283 - 1.57) * r, y + Math.sin((i / 5) * 6.283 - 1.57) * r, r * 0.72, r * 0.72));
  ink(g, '#F2C65C', E(x, y, r * 0.6, r * 0.6));
};
/** a teacup, a sand bucket, a boot and a shell */
export const HOUSES = [
  g => {
    piece(g, '#FCF8F1', E(176, 92, 25, 28), 0.8);
    ink(g, '#D9CDB8', E(178, 92, 12, 15));
    piece(g, '#FCF8F1', S([[24, 46], [168, 46], [164, 96], [136, 142], [60, 142], [30, 96]]), 1);
    ink(g, '#5F86A8', P([[27, 52], [166, 52], [165, 63], [28, 63]]));
    for (const [x, y] of [[128, 88], [92, 106], [146, 112], [62, 88]]) flower(g, x, y, 9, '#D8574F');
  },
  g => {
    g.strokeStyle = '#FCF8F1';
    g.lineWidth = 7;
    g.beginPath();
    g.arc(100, 58, 58, Math.PI, 0);
    g.stroke();
    piece(g, '#F2C65C', S([[34, 54], [166, 54], [150, 144], [50, 144]]), 1);
    piece(g, '#E6A93C', C(32, 56, 168, 56, 8), 0.7);
    piece(g, '#D8574F', S(Array.from({ length: 10 }, (_, i) => [112 + Math.sin((i / 5) * Math.PI) * (i % 2 ? 11 : 25), 102 - Math.cos((i / 5) * Math.PI) * (i % 2 ? 11 : 25)])), 0.5);
  },
  g => {
    piece(g, '#D8574F', S([[56, 14], [126, 14], [128, 84], [176, 100], [188, 132], [180, 144], [56, 144]]), 1);
    piece(g, '#FCF8F1', C(54, 20, 128, 20, 9), 0.7);
    piece(g, '#8A3A2E', P([[54, 136], [186, 136], [184, 148], [54, 148]]), 0.6);
    for (const [x, y] of [[104, 52], [84, 84], [116, 108], [150, 120]]) ink(g, '#FCF8F1', E(x, y, 6, 6));
  },
  g => {
    piece(g, '#F2A7B8', S([[22, 118], [40, 72], [84, 40], [134, 38], [172, 66], [180, 108], [150, 142], [60, 146]]), 1);
    piece(g, '#F7C6CE', S([[62, 112], [72, 80], [104, 60], [140, 66], [156, 94], [144, 122], [96, 132]]), 0.7);
    piece(g, '#F2A7B8', S([[94, 104], [104, 84], [126, 82], [136, 98], [124, 114], [104, 116]]), 0.6);
    piece(g, '#F2A7B8', S([[150, 48], [186, 22], [176, 74]]), 0.7);
  }
].map(draw => ({ w: 210, h: 156, draw }));
