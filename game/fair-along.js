// Her sister runs along (docs/islands/regenboog-fair-plan.md, steps 15 to 20): from the parcels through the garden to the boat on
// rails, and after the splash on the jetty and in the garden, until they know they want to fly. She stays out of the unicorn's
// way: it walks behind the girl by itself, so she picks the spot beside her where it is not, and waits when it crosses.
import { LINES, SPOTS } from './fair.js';
import { come, mine, run } from './sister.js';

/** how far (px, pz) is from the straight line a to b */
const off = (ax, az, bx, bz, px, pz) => {
  const dx = bx - ax,
    dz = bz - az,
    k = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz || 1)));
  return Math.hypot(ax + dx * k - px, az + dz * k - pz);
};
// beside her, a little towards us or a little behind
const SLOTS = [
  [1.2, 0.3],
  [-1.2, 0.3],
  [1.15, -0.55],
  [-1.15, -0.55]
];

export function along(S, fair) {
  const { girl } = S,
    me = {},
    trail = [],
    wants = () =>
      fair.at() === 'ribbon' || fair.at() === 'boat' || (fair.at() === 'done' && !S.gear.sawMama && !S.gear.wings);
  let trots = false,
    slot = 0,
    pause = 0,
    was = null,
    stand = null,
    dip = null,
    opened = 0;
  /** the nearest of these spots that is free, without running through anybody on the way; -1 when there is none */
  const nearest = (z, u, spots, fits) => {
    let best = -1,
      cost = 1e9;
    spots.forEach(([x, y], i) => {
      if (!fits(i)) return;
      const c =
        Math.hypot(x - z.x, y - z.z) +
        (u && off(z.x, z.z, x, y, u.x, u.z) < 0.6 ? 3 : 0) +
        (off(z.x, z.z, x, y, girl.x, girl.z) < 0.5 ? 2 : 0);
      if (c < cost) {
        cost = c;
        best = i;
      }
    });
    return best;
  };
  /** in a film: she runs on to a spot beside her, not half behind her, and stands still there; true once she is there */
  fair.parts.beside = dt => {
    const z = S.zus();
    if (!z || !mine(S, me)) return false;
    if (!stand) {
      const u = S.uni && !S.uni.away ? S.uni : null,
        spots = SLOTS.map(([x, y]) => [girl.x + x, girl.z + y]),
        i = nearest(
          z,
          u,
          spots,
          k => S.room(...spots[k]) && (!u || Math.hypot(u.x - spots[k][0], u.z - spots[k][1]) > 0.95)
        ),
        to = spots[i] || [z.x, z.z],
        // (somebody stands in between: round behind them)
        by = [girl.x, girl.z - 1.1];
      stand = [to];
      if ([girl, u].some(f => f && off(z.x, z.z, ...to, f.x, f.z) < 0.5) && S.room(...by)) stand.unshift(by);
    }
    if (run(z, ...stand[0], dt, 3.2) && stand.length > 1) stand.shift();
    return !z.walking;
  };
  return {
    step({ dt }) {
      if (!S.playing()) stand = null;
      if (S.where() !== 'regenboog') {
        was = null;
        return;
      }
      // (the game was opened here, or the story book jumped here: then she is there at once, not still on her way)
      opened = !was || Math.hypot(girl.x - was[0], girl.z - was[1]) > 4 ? 0.6 : opened - dt;
      was = [girl.x, girl.z];
      if (!wants() || S.playing()) return;
      const z = S.zus();
      if (!z) return;
      const u = S.uni && !S.uni.away ? S.uni : null,
        fromUni = (x, y) => (u ? Math.hypot(u.x - x, u.z - y) : 9),
        spots = SLOTS.map(([x, y]) => [girl.x + x, girl.z + y]),
        // (nor before somebody who is being wrapped up: fair-wrap.js)
        fits = i => S.room(...spots[i]) && fromUni(...spots[i]) > 0.95 && !fair.parts.wrapsAt?.(...spots[i]);
      if (!mine(S, me)) {
        const fresh = !z.out && opened > 0,
          i = Math.max(
            0,
            spots.findIndex((_, k) => fits(k))
          ),
          at = spots[i];
        if (!come(S, me, at)) return;
        if (fresh && S.room(...at)) {
          S.cut('the game opened here');
          [z.x, z.z] = at;
          z.view = 'front';
        }
        slot = i;
        trots = false;
      }
      const end = trail[trail.length - 1];
      if (end && Math.hypot(end[0] - girl.x, end[1] - girl.z) > 2) trail.length = 0;
      if (!end || Math.hypot(end[0] - girl.x, end[1] - girl.z) > 0.35) trail.push([girl.x, girl.z]);
      if (trail.length > 16) trail.shift();
      const gap = Math.hypot(z.x - girl.x, z.z - girl.z),
        go = (x, y) => {
          // (the unicorn crosses just before her: she lets it by, but does not wait for ever)
          const l = Math.hypot(x - z.x, y - z.z) || 1,
            nx = z.x + ((x - z.x) / l) * 0.4,
            nz = z.z + ((y - z.z) / l) * 0.4;
          if (fromUni(nx, nz) < 0.7 && fromUni(nx, nz) < fromUni(z.x, z.z) && pause < 1.4) {
            pause += dt;
            z.walking = false;
            return;
          }
          if (fromUni(z.x, z.z) > 1.2) pause = 0;
          // (`wade`: how fast she gets on among the balls, fair-bath.js)
          trots = !run(z, x, y, dt, z.wade ?? 3.2);
        };
      // at the station not before the boat: a tap on it would be for her
      const [bx, bz] = S.at([SPOTS.platform[0] + 1.9, SPOTS.platform[1] + 0.5]);
      if (fair.at() !== 'done' && Math.hypot(girl.x - bx, girl.z - bz) < 4.4 && Math.hypot(z.x - bx, z.z - bz) < 5) {
        if (trots || Math.hypot(z.x - bx, z.z - bz) > 0.5) go(bx, bz);
        else z.walking = false;
        return;
      }
      // at the ice cream house a step aside, so that she hides nothing of it (fair-ice.js)
      const aside = fair.parts.waits?.()?.find(q => S.room(...q) && fromUni(...q) > 0.9);
      if (aside) {
        if (trots || Math.hypot(z.x - aside[0], z.z - aside[1]) > 0.3) go(...aside);
        else z.walking = false;
        return;
      }
      const [wx] = S.at([LINES.canal.x, 0]);
      if (!fits(slot)) {
        // the nearest other spot she can get to without running through anybody
        const best = nearest(z, u, spots, fits);
        if (best >= 0) slot = best;
      }
      if (Math.abs(girl.x - wx) < LINES.canal.half + 1.7 || !fits(slot)) {
        // (no room beside her, on the bridge or the jetty: in line, behind the unicorn)
        const back = trail.findLast(
          ([x, y]) =>
            Math.hypot(x - girl.x, y - girl.z) > (u && fromUni(girl.x, girl.z) < 1.6 ? 2 : 1.1) && fromUni(x, y) > 0.9
        );
        if (back && gap > 1.3) go(...back);
        else z.walking = trots = false;
        return;
      }
      // (among the balls she watches first, and comes when the girl is there: two at once ran through each other)
      if (z.wade !== undefined && !trots) {
        z.walking = false;
        if (girl.walking || girl.acting || (gap > 0.75 && gap < 1.7)) return;
        const best = nearest(z, u, spots, fits);
        if (best >= 0) slot = best;
        dip = spots[slot];
      }
      if (z.wade === undefined) dip = null;
      // (and she goes where she saw room, also when the girl goes off again meanwhile: the girl ends clear of there, fair-bath-moves.js)
      const [tx, tz] = dip || spots[slot];
      if (trots || Math.hypot(z.x - tx, z.z - tz) > (z.wade !== undefined ? 0.3 : 0.9)) go(tx, tz);
      else z.walking = false;
    }
  };
}
