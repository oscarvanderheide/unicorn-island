// The bear who turns the organ (fair-organ.js), and the big wheel he turns, on one card: paws, handle and wheel are one drawing, so his paws are round the
// handle in every one of them. The organ itself is folded (fair-organ-case.js); the wheel lies just before its front. He faces right.
//   0 rests, a paw on the handle; 1..8 turns it, once round; 9, 10 stock still with his cheeks full, his eyes open and shut tight;
//   11 stock still on one leg; 12 down on his bottom, laughing; 13 lifts his hat; 14, 15, 16 on one leg, swaying to the organ, back, and much too far back
import { E, S, C, U, P, piece, ink, line, eye } from './cut.js';

const TAU = Math.PI * 2,
  FUR = '#B98256',
  FUR2 = '#9A6842',
  SNOUT = '#EBCFA6',
  DARK = '#33262E',
  CREAM = '#F8EEDC',
  ROSE2 = '#BC5A66',
  GOLD = '#E6B748',
  GOLD2 = '#CF9C35',
  PLUM = '#6B5277',
  WOOD = '#8D6A48';
/** how many drawings the handle takes to go round */
export const TURNS = 8;
/** the wheel's middle on the card */
export const HUB = [172, 124];
const REACH = 29;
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
const curve = (x, y, r, from, to) => Array.from({ length: 8 }, (_, i) => {
  const a = from + ((to - from) * i) / 7;
  return [x + Math.cos(a) * r, y + Math.sin(a) * r];
});

function drawBear(g, f) {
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
    bx = turning ? Math.cos(a) * 10 : still ? 2 + sway : 0,
    by = fallen ? 26 : turning ? 4 + Math.sin(a) * 9 : still ? -3 : 0;
  // the wheel on the organ's front, with a wooden knob for a handle: its spokes show that it turns
  const wheel = E(...HUB, 40, 40);
  piece(g, GOLD, wheel, 0.8);
  ink(g, CREAM, E(...HUB, 30, 30));
  for (let i = 0; i < 3; i++) {
    const b = a + (i / 3) * TAU;
    line(g, GOLD2, 8, [HUB, [HUB[0] + Math.cos(b) * 34, HUB[1] + Math.sin(b) * 34]]);
  }
  piece(g, ROSE2, E(...HUB, 10, 10), 0.4);
  piece(g, WOOD, E(...grip, 9, 9), 0.5);

  const X = 78 + bx,
    Y = by,
    up = turning && f % 4 === 1 ? (f === 1 ? 1 : 2) : leg1 ? 1 : 0;
  // his far arm and legs
  if (bows) piece(g, FUR2, strip(arm([X + 22, 128], [X + 56, 60], 84), 13, 12));
  else if (fallen) piece(g, FUR2, strip([[X + 24, 152], [X + 48, 128], [X + 54, 106]], 13, 12));
  else piece(g, FUR2, strip(arm([X + 24, 128 + Y], [grip[0] + 4, grip[1] + 3], 100), 13, 11));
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
  piece(g, FUR, strip(arm([X + 2, 134 + Y], grip, 106), 14.5, 11.5));
  piece(g, FUR, E(...grip, 12.5, 11.5), 0.5);
  for (const i of [-1, 0, 1]) line(g, FUR2, 2, [[grip[0] + 3 + i * 4.5, grip[1] - 6], [grip[0] + 4 + i * 4.5, grip[1] + 1]]);
}
function hat(g) {
  piece(g, '#F0D48A', E(0, 0, 36, 8));
  piece(g, '#F0D48A', P([[-22, -1], [-20, -23], [20, -23], [22, -1]]), 0.6);
  ink(g, ROSE2, P([[-21.5, -3], [-21, -11], [21, -11], [21.5, -3]]));
}
/** `wrap`: she can wrap him and all, the bow on his head (fair-wrap.js) */
export const ORGANBEAR = { w: 226, h: 232, size: 1.2, frames: 17, still: true, res: 1.7, draw: drawBear, wrap: { bow: [90, 34], out: 'sneeze' } };
