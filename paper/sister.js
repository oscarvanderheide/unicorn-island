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
export function come(S, owner, from) {
  const z = S.zus(); if (!z) return null;
  if (!z.out || !z.owner) { z.x = from[0]; z.z = from[1]; z.y = S.heightAt(from[0], from[1]) ?? 0; }
  z.out = true; z.owner = owner; z.ownerSet = S.where(); z.leave = null; z.onTap = null;
  z.asleep = false; z.dozing = false; z.poseName = null; z.lift = 0; z.lean = 0; z.floatY = undefined; z.walking = false;
  return z;
}
export function mine(S, owner) { const z = S.zus(); return !!z && z.out && z.owner === owner && !z.leave; }
export function run(z, tx, tz, dt, v = 2.6) {
  const dx = tx - z.x, dz = tz - z.z, d = Math.hypot(dx, dz);
  if (d < .06) { z.x = tx; z.z = tz; z.walking = false; return true; }
  const st = Math.min(d, v * dt); z.dirX = dx / d; z.dirZ = dz / d; z.x += z.dirX * st; z.z += z.dirZ * st; z.walking = true;
  if (Math.abs(dx) > Math.abs(dz) * .6) { z.view = 'side'; z.face = Math.sign(dx); } else z.view = dz > 0 ? 'front' : 'back';
  return false;
}
export function home(S, owner, dir = 1) {
  const z = S.zus(); if (!z || z.owner !== owner || !z.out) return;
  z.poseName = null; z.lift = 0; z.lean = 0; z.floatY = undefined; z.leave = { dir: dir || 1, t: 0 };
}
export function tick(z, here, dt) {
  if (!z || !z.owner) return;
  if (!z.out) { z.owner = null; z.leave = null; z.onTap = null; return; }
  if (here !== z.ownerSet) { z.out = false; z.owner = null; z.leave = null; z.onTap = null; z.walking = false; return; }   // (she is gone from here: home to bed at once)
  const q = z.leave; if (!q) return;
  q.t += dt; run(z, z.x + q.dir * 5, z.z + .3, dt, 3.0);
  if (q.t > 1.6) { z.out = false; z.owner = null; z.leave = null; z.onTap = null; z.walking = false; }
}
