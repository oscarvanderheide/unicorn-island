// The bear and his barrel organ, one card (fair-organ.js): paw, handle and organ are one drawing, so his paw is round the handle in every one of them.
// He faces right, the organ stands before him on its two wheels, its front to us.
//   0 rests, a paw on the handle; 1..8 turns it, once round; 9, 10 stock still with his cheeks full, his eyes open and shut tight;
//   11 stock still on one leg; 12 down on his bottom, laughing; 13 lifts his hat; 14, 15, 16 on one leg, swaying to the organ, back, and much too far back
import { E, S, C, U, P, piece, ink, line, eye } from './cut.js';

const TAU = Math.PI * 2,
  FUR = '#B98256',
  FUR2 = '#9A6842',
  SNOUT = '#EBCFA6',
  DARK = '#33262E',
  CREAM = '#F8EEDC',
  ROSE = '#D9737C',
  ROSE2 = '#BC5A66',
  GOLD = '#E6B748',
  GOLD2 = '#CF9C35',
  MINT = '#86C9BA',
  PLUM = '#6B5277',
  WOOD = '#8D6A48';
/** how many drawings the handle takes to go round */
export const TURNS = 8;
const HUB = [157, 146],
  REACH = 21;
const strip = (pts, r0, r1) =>
  U(...pts.slice(1).map((q, i) => C(...pts[i], ...q, r0 + ((r1 - r0) * i) / (pts.length - 1), r0 + ((r1 - r0) * (i + 1)) / (pts.length - 1))));
/** an arm of always the same length from a to b: the nearer the two, the more it hangs through */
const arm = (a, b, long) => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]),
    sag = Math.sqrt(Math.max(0, long * long - d * d)) * 0.62;
  return Array.from({ length: 9 }, (_, i) => {
    const t = i / 8;
    return [a[0] + (b[0] - a[0]) * t - Math.sin(t * Math.PI) * sag * 0.25, a[1] + (b[1] - a[1]) * t + Math.sin(t * Math.PI) * sag];
  });
};
const box = (x0, y0, x1, y1) => P([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
const curve = (x, y, r, from, to) => Array.from({ length: 8 }, (_, i) => {
  const a = from + ((to - from) * i) / 7;
  return [x + Math.cos(a) * r, y + Math.sin(a) * r];
});

function organ(g, f) {
  const turning = f >= 1 && f <= TURNS;
  // the pipes: some of them up a little, others the next moment
  const N = 7;
  for (let i = 0; i < N; i++) {
    const x = 181 + i * 16,
      up = turning && (i * 3 + Math.floor((f - 1) / 2)) % 4 === 0 ? 11 : 0,
      top = 80 - 34 * Math.sin(((i + 0.5) / N) * Math.PI) - up;
    piece(g, i % 2 ? GOLD2 : GOLD, P([[x - 7, 126], [x - 7, top + 5], [x, top - 3], [x + 7, top + 5], [x + 7, 126]]), 0.6);
    ink(g, DARK, S([[x - 4.5, 98 - up], [x, 90 - up], [x + 4.5, 98 - up], [x + 4.5, 102 - up], [x - 4.5, 102 - up]]));
  }
  // the cart under it, and the case with a scalloped edge
  piece(g, WOOD, box(160, 184, 298, 194), 0.5);
  piece(g, ROSE, box(152, 112, 304, 186));
  const field = S([[198, 124], [293, 124], [298, 150], [293, 176], [198, 176], [193, 150]]);
  piece(g, CREAM, field, 0.4);
  // one big flower, a leaf on either side
  for (const s of [-1, 1]) ink(g, MINT, S([[246 + s * 14, 152], [246 + s * 28, 136], [246 + s * 44, 146], [246 + s * 30, 160]]));
  for (let i = 0; i < 6; i++) ink(g, i % 2 ? '#EE9DB0' : '#F4B6C4', E(246 + Math.cos((i / 6) * TAU) * 12, 150 + Math.sin((i / 6) * TAU) * 12, 9, 9));
  ink(g, GOLD, E(246, 150, 7, 7));
  piece(g, MINT, U(box(148, 106, 308, 115), ...Array.from({ length: 10 }, (_, i) => E(156 + i * 16, 115, 8, 7))), 0.6);
  for (const x of [190, 272]) {
    piece(g, PLUM, E(x, 196, 25, 25));
    ink(g, CREAM, E(x, 196, 18, 18));
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI + 0.4;
      line(g, PLUM, 4, [[x - Math.cos(a) * 19, 196 - Math.sin(a) * 19], [x + Math.cos(a) * 19, 196 + Math.sin(a) * 19]]);
    }
    ink(g, GOLD, E(x, 196, 6, 6));
  }
}

function drawOrgan(g, f) {
  const turning = f >= 1 && f <= TURNS,
    // (only he sways, over the one foot that stands: the organ stays where it is)
    sway = { 14: 8, 15: -8, 16: -17 }[f] || 0,
    leg1 = f === 11 || f > 13,
    still = leg1 || f === 9 || f === 10,
    fallen = f === 12,
    bows = f === 13,
    // (clockwise as we see it: over the top away from him. Standing still the handle is all the way up)
    a = turning ? ((f - 1) / TURNS) * TAU - Math.PI / 2 : still ? -Math.PI / 2 : fallen ? 0.9 : 2.2,
    grip = [HUB[0] + Math.cos(a) * REACH, HUB[1] + Math.sin(a) * REACH],
    // he goes along with it, up and down and to and fro
    bx = turning ? Math.cos(a) * 6 : still ? 2 + sway : 0,
    by = fallen ? 26 : turning ? 3 + Math.sin(a) * 6 : still ? -3 : 0;
  organ(g, f);
  // the wheel on the organ's end, with a wooden knob for a handle: its spokes show that it turns
  const wheel = E(...HUB, 27, 27);
  piece(g, GOLD, wheel, 0.8);
  ink(g, CREAM, E(...HUB, 20, 20));
  for (let i = 0; i < 3; i++) {
    const b = a + (i / 3) * TAU;
    line(g, GOLD2, 6, [HUB, [HUB[0] + Math.cos(b) * 23, HUB[1] + Math.sin(b) * 23]]);
  }
  piece(g, ROSE2, E(...HUB, 7, 7), 0.4);
  piece(g, WOOD, E(...grip, 7, 7), 0.5);

  const X = 78 + bx,
    Y = by,
    up = turning && f % 4 === 1 ? (f === 1 ? 1 : 2) : leg1 ? 1 : 0;
  // his far arm and legs
  if (bows) piece(g, FUR2, strip(arm([X + 22, 128], [X + 56, 60], 84), 13, 12));
  else if (fallen) piece(g, FUR2, strip([[X + 24, 152], [X + 48, 128], [X + 54, 106]], 13, 12));
  else piece(g, FUR2, strip(arm([X + 20, 128 + Y], [148, 113], 76), 13, 11));
  const leg = (x, col, lift) => {
    const x1 = lift ? x + lift * 0.4 : x - sway;
    piece(g, col, C(x, 180 + Y, x1, 204 - lift, 17, 15));
    piece(g, col, E(x1 + 7, 211 - lift, 20, 10), 0.6);
  };
  if (fallen) {
    piece(g, FUR2, C(X + 14, 198, X + 52, 206, 16, 14));
    piece(g, FUR2, E(X + 60, 197, 11, 18, 0.15), 0.6);
  } else leg(X + 22, FUR2, up === 1 ? 20 : 0);
  // tail, body, waistcoat
  piece(g, FUR2, E(X - 46, 178 + Y, 11, 11), 0.6);
  const body = S([[X - 24, 108 + Y], [X + 22, 108 + Y], [X + 44, 144 + Y], [X + 42, 186 + Y], [X + 4, 200 + Y], [X - 42, 188 + Y], [X - 48, 144 + Y]]);
  piece(g, FUR, body);
  piece(g, PLUM, S([[X - 26, 108 + Y], [X + 20, 106 + Y], [X + 38, 136 + Y], [X + 36, 164 + Y], [X + 4, 171 + Y], [X - 42, 164 + Y], [X - 45, 138 + Y]]), 0.6);
  for (const y of [138, 154]) ink(g, GOLD, E(X + 24, y + Y, 3.6, 3.6));
  if (fallen) {
    piece(g, FUR, C(X - 6, 200, X + 36, 209, 17, 15));
    piece(g, FUR, E(X + 45, 200, 12, 19, 0.15), 0.6);
    ink(g, SNOUT, E(X + 46, 202, 6, 9, 0.15));
  } else leg(X - 18, FUR, up === 2 ? 20 : 0);

  // the head, its ears behind it
  g.save();
  g.translate(X + 14, 76 + Y);
  g.rotate(turning ? Math.cos(a) * 0.1 : fallen ? -0.22 : bows ? 0.16 : still ? -0.06 + sway * 0.012 : 0.04);
  for (const x of [-27, 17]) {
    piece(g, x < 0 ? FUR : FUR2, E(x, -33, 14, 14));
    ink(g, '#E3A98F', E(x, -32, 7.5, 7.5));
  }
  piece(g, FUR, E(-2, 0, 43, 39));
  const full = still;
  if (full) piece(g, FUR, E(14, 17, 21, 18), 0.4);
  piece(g, SNOUT, E(33, 12, 19, 15), 0.5);
  piece(g, DARK, E(48, 5, 7.5, 6), 0.3);
  if (fallen || (turning && f > 4) || bows) line(g, DARK, 3, curve(16, -5, 7, Math.PI * 1.1, Math.PI * 1.9));
  else if (f === 10) line(g, DARK, 3, curve(16, -12, 7, Math.PI * 0.1, Math.PI * 0.9));
  else eye(g, 16, -7, 5.2);
  ink(g, 'rgba(240,120,150,.4)', E(8, 13, 9, 6));
  if (fallen) ink(g, '#8A3D4C', S([[24, 17], [42, 17], [38, 27], [28, 27]]));
  else if (!full) line(g, '#8A3D4C', 2.4, curve(34, 14, 8, 0.5, 2.3));
  // a straw hat with a ribbon
  if (!bows) {
    g.save();
    g.translate(-4, -36);
    g.rotate(fallen ? 0.42 : -0.12);
    hat(g);
    g.restore();
  }
  g.restore();
  if (bows) {
    g.save();
    g.translate(X + 60, 44);
    g.rotate(0.35);
    hat(g);
    g.restore();
    piece(g, FUR2, E(X + 57, 56, 12, 11), 0.5);
  }

  // a bow tie, and his near arm to the handle: his paw closes round the knob
  for (const s of [-1, 1]) piece(g, GOLD, S([[X + 20, 113 + Y], [X + 20 + s * 15, 103 + Y], [X + 20 + s * 17, 114 + Y], [X + 20 + s * 14, 124 + Y]]), 0.5);
  piece(g, GOLD2, E(X + 20, 113 + Y, 5, 5), 0.4);
  if (fallen) {
    piece(g, FUR, strip([[X - 16, 152], [X - 38, 172], [X - 48, 196]], 14, 12));
    return;
  }
  piece(g, FUR, strip(arm([X + 2, 134 + Y], grip, 86), 14.5, 11.5));
  piece(g, FUR, E(...grip, 12.5, 11.5), 0.5);
  for (const i of [-1, 0, 1]) line(g, FUR2, 2, [[grip[0] + 3 + i * 4.5, grip[1] - 6], [grip[0] + 4 + i * 4.5, grip[1] + 1]]);
}
function hat(g) {
  piece(g, '#F0D48A', E(0, 0, 36, 8));
  piece(g, '#F0D48A', P([[-22, -1], [-20, -23], [20, -23], [22, -1]]), 0.6);
  ink(g, ROSE2, P([[-21.5, -3], [-21, -11], [21, -11], [21.5, -3]]));
}
/** `wrap`: she can wrap him and all, the bow on his head (fair-wrap.js) */
export const ORGAN = { w: 320, h: 232, size: 1.95, frames: 17, still: true, res: 1.7, draw: drawOrgan, wrap: { bow: [90, 34], out: 'sneeze' } };
