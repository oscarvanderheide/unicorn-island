// Cutting outlines by hand-drawn shapes: a bay out of a shore, a room clipped to the land it stands on. Simple shapes only
// (each crosses the other's outline in one stretch or a few), which is all an island needs. [x, z] points, closed rings.
import { inPoly } from './kit.js';

/** the ring with no edge longer than `step` */
export function dense(P, step = 0.25) {
  const out = [];
  for (let i = 0; i < P.length; i++) {
    const [ax, az] = P[i],
      [bx, bz] = P[(i + 1) % P.length],
      n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / step));
    for (let k = 0; k < n; k++) out.push([ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n]);
  }
  return out;
}
const nearestI = (P, [x, z]) => {
  let b = 0,
    bd = 1e18;
  P.forEach(([px, pz], i) => {
    const d = (px - x) ** 2 + (pz - z) ** 2;
    if (d < bd) {
      bd = d;
      b = i;
    }
  });
  return b;
};
// the stretch of B's outline from i to j, either way round: the one that lies inside A (keepIn) or outside it
function between(B, i, j, A, inside) {
  const L = B.length,
    fwd = [],
    back = [];
  for (let k = i; ; k = (k + 1) % L) {
    fwd.push(B[k]);
    if (k === j) break;
  }
  for (let k = i; ; k = (k - 1 + L) % L) {
    back.push(B[k]);
    if (k === j) break;
  }
  const score = s => s.filter(p => inPoly(A, ...p) === inside).length / s.length;
  return score(fwd) >= score(back) ? fwd : back;
}
// A with every stretch that is (keep = false) cut away along B's outline. `keepIn`: keep what lies inside B (A ∩ B), or
// what lies outside it (A − B)
function splice(A0, B0, keepIn) {
  const A = dense(A0),
    B = dense(B0);
  const keep = A.map(p => inPoly(B, ...p) === keepIn);
  if (keep.every(Boolean)) return A0;
  if (!keep.some(Boolean)) return keepIn ? (B0.every(p => inPoly(A0, ...p)) ? B0 : null) : null;
  const s = keep.indexOf(true),
    R = [...A.slice(s), ...A.slice(0, s)],
    K = [...keep.slice(s), ...keep.slice(0, s)],
    out = [];
  for (let i = 0; i < R.length;) {
    if (K[i]) {
      out.push(R[i++]);
      continue;
    }
    let j = i;
    while (j < R.length && !K[j]) j++;
    const a = R[i - 1],
      b = R[j % R.length];
    // (B's outline from where A left it to where A comes back: the part of it inside A)
    out.push(...between(B, nearestI(B, a), nearestI(B, b), A0, true));
    i = j;
  }
  return out;
}
/** the part of A inside B */
export const clipTo = (A, B) => splice(A, B, true);
/** A with B cut out of it */
export const cutOut = (A, B) => splice(A, B, false);

/** the ring softened: each point the mean of those within `reach` steps along it, `times` over (rounds the sharp corner
 *  where a cut meets the old outline, and its little hooks) */
export function soften(P, reach = 1.2, times = 2) {
  let R = dense(P, 0.2);
  const k = Math.max(1, Math.round(reach / 0.2));
  for (let t = 0; t < times; t++)
    R = R.map((_, i) => {
      let x = 0,
        z = 0;
      for (let j = -k; j <= k; j++) {
        const q = R[(i + j + R.length) % R.length];
        x += q[0];
        z += q[1];
      }
      return [x / (2 * k + 1), z / (2 * k + 1)];
    });
  return R.filter((_, i) => i % 2 === 0);
}
/** an inlet of the sea, as water cuts one: along a bending line from out at sea up into the land, `widths` its half width
 *  at each point of the line (wide at the mouth, narrow at the head), its sides a little uneven, its head rounded */
export function inlet(axis, widths, seed = 1) {
  // (the line smoothed: each corner cut twice, so it bends and does not kink)
  let A = axis.map((p, i) => [...p, widths[i]]);
  for (let r = 0; r < 3; r++) {
    const B = [A[0]];
    for (let i = 0; i < A.length - 1; i++) {
      const a = A[i],
        b = A[i + 1];
      B.push(a.map((v, k) => v * 0.75 + b[k] * 0.25), a.map((v, k) => v * 0.25 + b[k] * 0.75));
    }
    B.push(A[A.length - 1]);
    A = B;
  }
  const left = [],
    right = [];
  let s = 0;
  A.forEach(([x, z, w], i) => {
    const [px, pz] = A[Math.max(0, i - 1)],
      [qx, qz] = A[Math.min(A.length - 1, i + 1)],
      l = Math.hypot(qx - px, qz - pz) || 1,
      nx = -(qz - pz) / l,
      nz = (qx - px) / l;
    if (i) s += Math.hypot(x - A[i - 1][0], z - A[i - 1][1]);
    const wl = w * (1 + 0.09 * Math.sin(s * 1.7 + seed) + 0.05 * Math.sin(s * 4.1 + seed * 2.3)),
      wr = w * (1 + 0.09 * Math.sin(s * 1.9 + seed * 1.7) + 0.05 * Math.sin(s * 3.7 + seed * 0.6));
    left.push([x + nx * wl, z + nz * wl]);
    right.push([x - nx * wr, z - nz * wr]);
  });
  // the head: half a circle round the line's last point, on from where it was going
  const [ex, ez, ew] = A[A.length - 1],
    [fx, fz] = A[A.length - 2],
    a0 = Math.atan2(ez - fz, ex - fx),
    head = [];
  for (let k = 1; k < 10; k++) {
    const a = a0 + Math.PI / 2 - (k / 10) * Math.PI;
    head.push([ex + Math.cos(a) * ew, ez + Math.sin(a) * ew]);
  }
  return [...left, ...head, ...right.reverse()];
}
