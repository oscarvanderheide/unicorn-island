// How the lagoon's seals move: which drawing (sealcards.js), where, and turned how far, at each moment of a movement. Plain
// sums without a stage, so the sheet (seals.html) shows the same movements as strips that the game plays (sealplay.js).
// Lengths are in steps. A movement gives { x, y, turn, f }: x along the way it goes, y the middle of the body above the water
// (or, on the rock, `dry`: the belly on the ground), turn in radians (nose up is plus), f the drawing.
import { F, H, COATS, pointOf } from './sealcards.js';

export const TICK = 1 / 12; // (the drawings change like stop motion)
const clamp = k => Math.max(0, Math.min(1, k)),
  smooth = k => k * k * (3 - 2 * k),
  lerp = (a, b, k) => a + (b - a) * k;

/** a leap: out of the water and in again, the body along its own path. `d` how far, `h` how high its middle comes, `g` how
 *  heavy it is, `down` how deep it starts, `from`/`to` the height it leaves and lands on (the rock) */
export function leap({ d, h, g = 9, down = 0.55, to = null }) {
  const v = Math.sqrt(2 * g * (h + down)),
    fall = Math.sqrt((2 * (h - (to ?? -down))) / g),
    T = v / g + fall;
  return {
    T,
    /** when it comes out, and when it is in again */
    out: (v - Math.sqrt(v * v - 2 * g * down)) / g,
    in: (v + Math.sqrt(v * v - 2 * g * down)) / g,
    at(t, how) {
      const k = clamp(t / T),
        vy = v - g * t,
        turn = Math.atan2(vy, d / T) * (to === null ? 1 : k < 0.6 ? 1 : 0.8),
        q = turn / 0.5;
      let f = q > 1.25 ? F.launch : q > 0.55 ? F.glide : q > -0.7 ? F.arch : q > -1.5 ? F.arch1 : F.glide,
        more = 0;
      if (how === 'spin') {
        // (like a corkscrew, about its own length)
        const s = clamp((t - this.out - 0.05) / (this.in - this.out - 0.15));
        if (s > 0 && s < 1) f = ROLL[Math.floor(s * 8) % 8] ?? f;
      }
      if (how === 'flop' && k > 0.45) {
        // (the little one has it all planned, and then comes down flat on its tummy)
        f = Math.floor(t / TICK) % 2 ? F.flat0 : F.flat1;
        more = -turn + lerp(0.25, 0.05, clamp((k - 0.45) * 3));
      }
      return { x: d * k, y: -down + v * t - (g * t * t) / 2, turn: turn + more, f };
    }
  };
}
export const ROLL = [F.glide, F.roll1, F.roll2, F.roll3, F.back0, F.roll5, F.roll6, F.roll7];

/** swimming at the top of the water, its back and its head out */
export const cruise = t => ({ y: 0.0 + Math.sin(t * 5.2) * 0.02, turn: 0.03 * Math.sin(t * 5.2 + 1), f: F.swim0 + (Math.floor(t / TICK / 2) % 4) });
/** under it goes: the nose first, the back rolls over, the tail last */
export const DIP = 0.62;
export const dip = t => {
  const k = clamp(t / DIP),
    turn = -1.3 * smooth(clamp(k * 1.1));
  return { x: 0.55 * k, y: 0.18 * Math.sin(Math.min(1, k * 1.4) * Math.PI) - 1.05 * k ** 2.6, turn, f: k < 0.12 ? F.glide : k < 0.62 ? F.arch : F.arch1 };
};
/** up it pops to have a look: head and neck out, a bob or two, and straight down again. `secs` how long it stays */
export const peek = (t, secs = 2.2, side = false, wink = false) => {
  const up = clamp(t / 0.34),
    dn = clamp((t - secs + 0.4) / 0.4),
    over = up < 1 ? Math.sin((up * Math.PI) / 2) * 1.12 : 1 + 0.12 * Math.cos(clamp((t - 0.34) / 0.4) * Math.PI * 0.5) * 1,
    y = lerp(-0.95, side ? -0.22 : 0.16, over) + Math.sin(t * 3.1) * 0.02 - 1.1 * dn * dn,
    q = Math.floor(t / TICK);
  return { y, turn: 0, f: side ? F.peek : wink && q % 22 > 19 ? F.face1 : q % 30 > 16 && !dn ? F.face2 : F.face0 };
};
/** once round about its own length while it swims on */
export const ROLLS = 1.5;
export const roll = t => {
  const k = clamp(t / ROLLS);
  return { y: 0.02 + Math.sin(k * Math.PI) * 0.09, turn: 0, f: ROLL[Math.floor(k * 8) % 8] };
};
/** on its back, patting its tummy */
export const float = t => {
  const q = Math.floor(t / TICK);
  return { y: 0.0 + Math.sin(t * 2) * 0.018, turn: 0.04 * Math.sin(t * 1.6), f: q % 16 < 8 && q % 4 < 2 ? F.back1 : F.back0 };
};

/** on its belly over the rock, like a caterpillar: hips up under it (the chest stays where it is), then the chest thrown
 *  forward (the hips stay). One go is HEAVE seconds. Gives how far it has come at `t` */
export const HEAVE = 0.75;
const STEPS = [
  ['lie', 2],
  ['hump', 2.4],
  ['heave', 2],
  ['flop', 2.6]
];
const CHEST = 0.66,
  HIP = 0.24;
function strides(who) {
  // (what stays on the ground from one drawing to the next stays on its spot: no sliding)
  const k = COATS[who].size / H,
    px = (n, u) => pointOf(n, u, COATS[who])[0] * k,
    off = [0];
  for (const [i, u] of [
    [1, CHEST],
    [2, HIP],
    [3, HIP]
  ])
    off.push(off[i - 1] + px(STEPS[i - 1][0], u) - px(STEPS[i][0], u));
  // (and thrown forward so hard that the hips come along a little)
  off[3] += 0.12;
  const go = off[3] + px('flop', CHEST) - px('lie', CHEST);
  return { off, go };
}
const STRIDE = {};
export function wriggle(who, t) {
  const s = (STRIDE[who] ||= strides(who)),
    sum = STEPS.reduce((n, q) => n + q[1], 0),
    n = Math.floor(t / HEAVE);
  let k = ((t / HEAVE) % 1) * sum,
    i = 0;
  while (k >= STEPS[i][1]) k -= STEPS[i++][1];
  return { x: n * s.go + s.off[i], f: F[STEPS[i][0]], land: i === 3 && k < 0.6, n };
}
export const heaveLength = who => (STRIDE[who] ||= strides(who)).go;

/** off the rock, head first over its edge: x from the edge (the middle of the body), y the middle above the water. `top` is
 *  the middle's height as it lies there (liesAt) */
export const liesAt = (who, rock) => rock + (27 / H) * COATS[who].size;
export const SLIDE = 0.7;
export const slide = (t, top) => {
  const k = clamp(t / SLIDE),
    e = k * k;
  return {
    x: 1.9 * (0.45 * k + 0.55 * e),
    y: top + 0.04 * Math.sin(clamp(k * 2.5) * Math.PI) - (top + 0.75) * clamp((k - 0.1) / 0.9) ** 2.2,
    turn: -1.0 * smooth(clamp((k - 0.12) / 0.7)),
    f: k < 0.3 ? F.glide : k < 0.75 ? F.arch : F.arch1
  };
};
