// Her sister out to play (Oscar, 2026-11-29: "we could use some more moments/interactions where both girls are doing
// something ... throughout the game"). The other girl sleeps at home while this one is out (paper.js stepSister). A moment
// asks her out and lets her go again; one moment has her at a time, and a new one simply takes her over wherever she is
// (still running home from the last one, say).
//   come(S, owner, from)   she is out: where she is now if she is out already, else at `from` (the world's measure)
//   run(z, tx, tz, dt, v)  one step of her run towards a spot; true once she is there
//   home(S, owner, dir)    she runs out of the picture that way (-1 left, 1 right), and then she is in bed again
//   mine(S, owner)         does this moment still have her
//   tick(z, here, dt)      paper.js, every frame: the run home, and home at once once the girl has left the island the moment
//                          is on (through a door, over a bridge, flown off): her bed is never left empty
// The castle's tower, its hall and the flight home ask her out without an owner (zus.out); nothing here touches that.
// She is never seen to pop up or vanish: she starts outside the picture and runs until she is out of it again, round what
// stands in the way (the stage's own way-finding, as for the girl).
let stage = { seen: () => false, way: () => [] };
/** paper.js: `seen(x, y, z)` is a place in the picture; `way(f, x, z)` her way there round things ([] when it is straight) */
export function attach(o) {
  stage = o;
}
/** is a place of the world in the picture now */
export const seen = (x, y, z) => stage.seen(x, y, z);
export function come(S, owner, from, { far = Infinity } = {}) {
  const z = S.zus();
  if (!z) return null;
  // (far: out of the picture and further than that from where she is wanted, she comes in from its edge instead of the
  //  whole long way round, Oscar 2026-12-18 at the maypole: "it can take quite long for the sister to arrive")
  const away =
    z.out &&
    Math.hypot(z.x - from[0], z.z - from[1]) > far &&
    !stage.seen(z.x, (z.y || 0) + 0.5, z.z);
  if (!z.out || !z.owner || away) {
    // (from outside the picture: further out the way she comes, while that spot is still in it)
    const g = S.girl,
      dx = from[0] - g.x,
      dz = from[1] - g.z,
      d = Math.hypot(dx, dz) || 1;
    let at = from;
    for (let k = 0; k <= 12 && stage.seen(at[0], (S.heightAt(at[0], at[1]) ?? 0) + 0.5, at[1]); k++) {
      const q = [from[0] + (dx / d) * k, from[1] + (dz / d) * k];
      if (S.heightAt(q[0], q[1]) !== null) at = q;
    }
    z.x = at[0];
    z.z = at[1];
    z.y = S.heightAt(at[0], at[1]) ?? 0;
    z.way = null;
  }
  z.out = true;
  z.owner = owner;
  z.ownerSet = S.where();
  z.leave = null;
  z.onTap = null;
  z.swims = false;
  z.asleep = false;
  z.dozing = false;
  z.poseName = null;
  z.lift = 0;
  z.lean = 0;
  z.floatY = undefined;
  z.walking = false;
  return z;
}
export function mine(S, owner) {
  const z = S.zus();
  return !!z && z.out && z.owner === owner && !z.leave;
}
export function run(z, tx, tz, dt, v = 2.6) {
  // round what stands in the way: the way is worked out once per goal, and she runs it point by point
  if (!z.way || z.way.goal[0] !== tx || z.way.goal[1] !== tz)
    z.way = { goal: [tx, tz], pts: [...stage.way(z, tx, tz), [tx, tz]] };
  while (z.way.pts.length > 1 && Math.hypot(z.way.pts[0][0] - z.x, z.way.pts[0][1] - z.z) < 0.15) z.way.pts.shift();
  // (the way-finder looks only so far round her: at the end of a stretch that is not yet the goal, the next stretch from
  //  here, or she ran the rest in a straight line through whatever stood there)
  if (z.way.pts.length === 1 && (z.way.more ?? 0) < 8 && Math.hypot(tx - z.x, tz - z.z) > 0.8) {
    const more = (z.way.more ?? 0) + 1,
      pts = stage.way(z, tx, tz);
    if (pts.length) z.way = { goal: [tx, tz], pts: [...pts, [tx, tz]], more };
    else z.way.more = 8;
  }
  const [px, pz] = z.way.pts[0];
  if (z.way.pts.length > 1) {
    const dx = px - z.x,
      dz = pz - z.z,
      d = Math.hypot(dx, dz),
      st = Math.min(d, v * dt);
    z.dirX = dx / d;
    z.dirZ = dz / d;
    z.x += z.dirX * st;
    z.z += z.dirZ * st;
    z.walking = true;
    if (Math.abs(dx) > Math.abs(dz) * 0.6) {
      z.view = 'side';
      z.face = Math.sign(dx);
    } else z.view = dz > 0 ? 'front' : 'back';
    return false;
  }
  const dx = tx - z.x,
    dz = tz - z.z,
    d = Math.hypot(dx, dz);
  if (d < 0.06) {
    z.x = tx;
    z.z = tz;
    z.walking = false;
    return true;
  }
  const st = Math.min(d, v * dt);
  z.dirX = dx / d;
  z.dirZ = dz / d;
  z.x += z.dirX * st;
  z.z += z.dirZ * st;
  z.walking = true;
  if (Math.abs(dx) > Math.abs(dz) * 0.6) {
    z.view = 'side';
    z.face = Math.sign(dx);
  } else z.view = dz > 0 ? 'front' : 'back';
  return false;
}
/** the nearest spot that way from her (or else towards us, or the other way) that is out of the picture and has ground */
function outOfPicture(z, dir, heightAt) {
  const s = dir || 1,
    ways = [
      [s, 0.15],
      [s * 0.7, 0.7],
      [0, 1],
      [s * 0.7, -0.7],
      [0, -1],
      [-s * 0.7, 0.7],
      [-s, 0.15],
      [-s * 0.7, -0.7]
    ];
  // (over dry ground if there is such a way: from the forest's jetty she ran off over the water)
  for (const dry of [true, false])
    for (const [ux, uz] of ways)
      for (let k = dry ? 1 : 2; k <= 24; k++) {
        const x = z.x + ux * k,
          zz = z.z + uz * k,
          h = heightAt(x, zz);
        if (h === null && dry) break;
        if (k > 1 && h !== null && !stage.seen(x, h + 0.5, zz)) return [x, zz];
      }
  return null;
}
export function home(S, owner, dir = 1) {
  const z = S.zus();
  if (!z || z.owner !== owner || !z.out) return;
  z.poseName = null;
  z.lift = 0;
  z.lean = 0;
  z.floatY = undefined;
  const to = outOfPicture(z, dir, S.heightAt);
  z.leave = { to: to || [z.x + (dir || 1) * 6, z.z + 0.3], t: 0, dir, ground: S.heightAt };
  z.way = null;
}
export function tick(z, here, dt) {
  if (!z || !z.owner) return;
  if (!z.out) {
    z.owner = null;
    z.leave = null;
    z.onTap = null;
    return;
  }
  // (put ashore on this island only this moment: that is no going away)
  if (z.leave && z.leave.t < 0.3) z.ownerSet = here;
  if (here !== z.ownerSet) {
    z.out = false;
    z.owner = null;
    z.leave = null;
    z.onTap = null;
    z.walking = false;
    return;
  } // (she is gone from here: home to bed at once)
  const q = z.leave;
  if (!q) return;
  q.t += dt;
  const there = run(z, q.to[0], q.to[1], dt, 3.0),
    inSight = stage.seen(z.x, (z.y || 0) + 0.5, z.z) || stage.seen(z.x, (z.y || 0) + z.H, z.z);
  // (there, or long on her way, and still in the picture: the camera went along with the girl, or the spot was never out
  // of it. She runs on to a spot out of it from here; in plain view she was seen to vanish, the continuity watchdog found
  // it, 2026-12-04)
  if (inSight && (there || q.t > 6)) {
    const to = q.ground && !(q.again > 6) ? outOfPicture(z, q.dir, q.ground) : null;
    if (to) {
      q.to = to;
      q.again = (q.again || 0) + 1;
      q.t = 3;
      z.way = null;
    } else {
      // (nowhere out of the picture to run to: she stays, as a child would, until the picture moves off her)
      q.to = [z.x, z.z];
      z.walking = false;
      q.t = 6;
    }
    return;
  }
  if ((q.t > 0.5 && !inSight) || there || q.t > 6) {
    z.out = false;
    z.owner = null;
    z.leave = null;
    z.onTap = null;
    z.walking = false;
  } // (out of the picture: in bed)
}
