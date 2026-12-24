// Balloons against weight, for the cloud wood (cloudwood.js): only numbers, so that it can be tried without the game.
// As many balloons as somebody weighs and they hang just off the ground; every one more is a bit higher; one too few and they
// sink. Never fast, never a fall.
export const WEIGHT = { slak: 1, lam: 2, uni: 3, girl: 6, zus: 5, alpaca: 7, beer: 20 };
export const MOST = 9; // she can hold so many
const LOW = 0.5,
  EACH = 1.15,
  UP = 1.25,
  DOWN = 1.0;
/** how high `n` balloons hold `load`; k: 1 in the middle of the wood, 0 at its edge (there everybody walks) */
export const hangs = (load, n, k = 1) => (n < load ? 0 : (LOW + EACH * (n - load)) * k);
/** one step of time: from height h towards where the balloons hold it */
export function rise(h, to, dt) {
  const v = Math.max(-DOWN, Math.min(UP, (to - h) * 1.6));
  const next = h + v * dt;
  return Math.abs(to - next) < 0.004 ? to : next;
}
/** somebody's height above the ground they stand on, from more than one cause (a sweet, balloons): the highest counts */
export function airUp(f, why, h) {
  (f.airs ||= {})[why] = h;
  f.airUp = Math.max(0, ...Object.values(f.airs));
}
