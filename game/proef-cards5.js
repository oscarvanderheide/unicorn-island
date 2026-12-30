// The drawings of the dance on the court (proef-dance.js): paper lanterns on a cord, and the cook's cake, which like everything
// he makes stands the wrong way up. 40 units are one step.
import { E, S, C, U, P, piece, ink, line } from './cut.js';
import { rect } from './proef-cards2.js';
const EDGE = '#FCF8F1';
export const lampion = (c, lit) => ({ w: 90, h: 120, draw: g => {
  piece(g, '#8D6A48', rect(33, 8, 24, 8), 0.3);
  piece(g, c, S([[30, 18], [60, 18], [82, 42], [82, 66], [60, 92], [30, 92], [8, 66], [8, 42]]), 0.5);
  if (lit) ink(g, 'rgba(255,240,190,.55)', E(45, 56, 24, 28));
  for (const k of [-1, -0.42, 0.42, 1]) line(g, lit ? 'rgba(255,255,255,.55)' : 'rgba(60,40,60,.22)', 2.4, [[45 + k * 13, 19], [45 + k * 34, 42], [45 + k * 34, 66], [45 + k * 13, 91]]);
  piece(g, '#8D6A48', rect(33, 92, 24, 7), 0.3);
  line(g, '#F2C65C', 4, [[45, 99], [45, 116]]);
} });
export const pole = { w: 40, h: 260, draw: g => {
  piece(g, '#C9677C', P([[15, 258], [17, 26], [23, 26], [25, 258]]));
  for (let i = 0; i < 6; i++) ink(g, EDGE, P([[15.6, 60 + i * 34], [24.4, 48 + i * 34], [24.4, 60 + i * 34], [15.6, 72 + i * 34]]));
  piece(g, '#F2C65C', E(20, 18, 12, 12), 0.4);
} };
/** the cake, on its head: the smallest layer below, the cherry under it */
export const cake = eaten => ({ w: 260, h: 240, draw: g => {
  piece(g, EDGE, E(130, 226, 66, 9));
  piece(g, '#D9A25C', P([[122, 226], [138, 226], [142, 236], [118, 236]]), 0.3);
  const layer = (y, w, h, c, ice) => {
    piece(g, c, S([[130 - w, y], [130 + w, y], [130 + w - 3, y + h], [130 - w + 3, y + h]]), 0.6);
    const n = Math.round(w / 13),
      d = (w * 2) / n;
    // (the icing hangs up, for it was put on upside down)
    piece(g, ice, U(rect(130 - w, y + h - 12, w * 2, 12), ...Array.from({ length: n }, (_, i) => E(130 - w + d * (i + 0.5), y + h - 14, d * 0.42, 8 + (i % 3) * 5))), 0.4);
  };
  layer(158, 38, 54, '#F6D9A8', '#F4A6C4');
  layer(98, 70, 58, '#E9B98A', '#9ED9CF');
  layer(30, 108, 66, '#F6D9A8', '#FCF8F1');
  if (eaten) piece(g, '#C98F5A', P([[200, 28], [240, 28], [238, 98], [206, 98], [214, 62]]), 0.3);
  piece(g, '#D9445C', E(130, 219, 9, 9), 0.4);
  for (const [x, y, c] of [[52, 58, '#E9849F'], [92, 52, '#7FB8D8'], [132, 60, '#F2C65C'], [172, 52, '#8FC97F'], [84, 122, '#C9A6E4'], [130, 118, '#F28C5C'], [174, 124, '#7FB8D8'], [118, 178, '#F2C65C'], [144, 184, '#8FC97F']]) piece(g, c, E(x, y, 6, 6), 0.3);
  for (const x of [40, 76, 112, 148, 184, 220]) {
    piece(g, x % 72 < 40 ? '#7FB8D8' : '#F4A6C4', rect(x - 4, 10, 7, 22), 0.3);
    ink(g, '#FFD98A', S([[x - 0.5, -3], [x + 4, 5], [x - 0.5, 10], [x - 5, 5]]));
  }
} });
export const slice = c => ({ w: 60, h: 50, draw: g => {
  piece(g, '#F6D9A8', P([[6, 14], [54, 6], [54, 38], [6, 42]]));
  piece(g, c, P([[6, 30], [54, 24], [54, 40], [6, 44]]), 0.3);
  piece(g, '#D9445C', E(44, 5, 5, 5), 0.3);
} });
void C;
