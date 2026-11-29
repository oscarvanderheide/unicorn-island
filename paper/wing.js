// A unicorn's wing, soft and round (Oscar, 2026-11-29: "the wings are not cute btw, not on the unicorn or in the thinking
// bubble or the icon. feels a bit pointy. not in line with the cuteness of our game"). No feather points: a puffy wing of
// round lobes, a big round top and a row of little round scallops underneath, pearl over lilac. One shape for all of them:
// the folded wing on the drawings, the beating paper wings, the fly button, the thought bubble.
// In the wing's own measure: its root at (0, 0), it reaches out to -x (about 1.25) and up to +y (about .78).
import { E, U, piece, ink } from './cut.js';

/** the lobes: [x, y, r] */
const PUFFS = [[-.3, .24, .25], [-.62, .44, .3], [-.97, .52, .25], [-1.1, .3, .16], [-.87, .15, .16], [-.6, .08, .16], [-.33, .05, .15], [-.1, .12, .13]];

/** the wing's outline as points (for a card cut from paper), going round */
export function wingOutline(n = 80) {
  const c = [-.6, .3], pts = [];
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, dx = Math.cos(a), dy = Math.sin(a); let r = 0;
    for (const [px, py, pr] of PUFFS) { const ox = px - c[0], oy = py - c[1], b = dx * ox + dy * oy, q = ox * ox + oy * oy - pr * pr, d = b * b - q; if (d >= 0) r = Math.max(r, b + Math.sqrt(d)); }
    pts.push([c[0] + dx * r, c[1] + dy * r]); }
  return pts;
}

/** draw the wing on a card's canvas: its root at (x, y), `k` drawing units per wing unit, `flip` -1 to reach to the right */
export function drawWing(g, x, y, k, flip = 1, under = '#BBA6EA', over = '#FFFDF8', lift = .7) {
  const at = (px, py, r, s = 1) => E(x + flip * px * k, y - py * k, r * k * s, r * k * s);
  piece(g, under, U(...PUFFS.map(([px, py, r]) => at(px, py, r))), lift);
  piece(g, over, U(...PUFFS.map(([px, py, r]) => at(px + flip * .0, py + .05, r, .78))), lift * .6);
  for (const [px, py, r] of PUFFS.slice(3, 7)) ink(g, 'rgba(187,166,234,.45)', at(px, py - .02, r * .35));
}
