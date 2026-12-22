// A companion of the island (Oscar: "the dog should not leave the starting area. we can have different companions in each
// area"). One animal on each island can become her friend: the dog in the village (dog.js, its own), the lamb on the
// meadow, the fawn in the forest, the crab on the beach, the little dragon at the castle. Once a friend it comes along
// wherever she goes on its island, a few steps behind her; it never leaves the island: when she goes over a bridge it
// waits where she left, looking after her, and comes along again when she is back.
//   befriend(S, c, o)   c: what the animal's maker gave ({ f, step, state }); it is changed in place
//     o.byTap      the first tap makes it a friend (later taps do its own trick); otherwise o.isFriend() says when
//     o.isFriend   () => true once it has become her friend its own way (the fawn comes when she waits quietly)
//     o.speed      how fast it goes; o.gap: how far behind her it keeps; o.hop: a hop at every step (the lamb bounds)
//     o.own        false: its own step no longer runs once it is a friend (its own step would walk it back home)
//     o.flies      it has wings: left far behind it comes down beside her
//     o.hello      a sound for becoming friends

export function befriend(S, c, o = {}) {
  const { girl, sfx } = S,
    f = c.f,
    own = { tap: f.onTap, step: c.step, state: c.state };
  const speed = o.speed ?? 2.8,
    gap = o.gap ?? 1.2;
  let friend = false,
    left = null,
    follows = 0,
    air = null,
    over = null,
    stuck = 0,
    lost = 0;
  /** a free spot at her side, on her ground */
  const beside = () => {
    const y = S.heightAt(girl.x, girl.z);
    for (const [dx, dz] of [
      [-1.7, 0.4],
      [1.7, 0.4],
      [-1.4, -0.8],
      [1.4, -0.8],
      [-2.4, 0.8],
      [2.4, 0.8]
    ]) {
      const x = girl.x + dx,
        z = girl.z + dz,
        h = S.heightAt(x, z);
      if (h === null || Math.abs(h - y) > 0.25 || !S.land(x, z) || !S.free(x, z, h)) continue;
      return { x, z, y: h, s: Math.sign(dx) };
    }
    return null;
  };
  const hearts = () => S.confetti(f.x, (f.y || 0) + 0.7, f.z, ['#f4a6c4', '#f8dde4', '#e98f8f'], 10, undefined, 2.3);
  const make = () => {
    friend = true;
    f.hopV = 2.8;
    hearts();
    (o.hello || (() => sfx.chime()))();
  };
  if (o.byTap !== false)
    f.onTap = () => {
      if (!friend) {
        make();
        return;
      }
      if (own.tap) own.tap();
    };
  c.state = () => ({ ...own.state(), friend, follows });
  c.step = e => {
    if (!friend) {
      own.step(e);
      if (o.isFriend && o.isFriend()) {
        friend = true;
        hearts();
      }
      return;
    }
    const here = S.land(girl.x, girl.z);
    if (here) left = [girl.x, girl.z];
    // (one with wings, and something in the way between them: up, and over it)
    if (over) {
      over.t += e.dt;
      const u = Math.min(1, over.t / over.secs),
        k = u * u * (3 - 2 * u),
        x0 = f.x;
      f.x = over.from[0] + (over.x - over.from[0]) * k;
      f.z = over.from[2] + (over.z - over.from[2]) * k;
      f.floatY = f.y = over.from[1] + (over.y - over.from[1]) * k + Math.sin(u * Math.PI) * over.high;
      if (Math.abs(f.x - x0) > 0.002) f.face = Math.sign(f.x - x0);
      f.walking = false;
      if (Math.floor(over.t * 5) !== Math.floor((over.t - e.dt) * 5)) sfx.flutter();
      if (u >= 1) {
        over = null;
        f.floatY = undefined;
        f.hopV = 1.2;
      }
      return;
    }
    // (one with wings, left far behind on a big island: out of sight it takes off, and comes down out of the sky beside her)
    if (air) {
      air.t += e.dt;
      const u = Math.min(1, air.t / 1.7),
        k = 1 - (1 - u) * (1 - u);
      f.x = air.x + air.s * (1 - k) * 2.6;
      f.z = air.z;
      f.floatY = f.y = air.y + (1 - k) * 7.5;
      f.face = -air.s;
      f.walking = false;
      if (Math.floor(air.t * 5) !== Math.floor((air.t - e.dt) * 5)) sfx.flutter();
      if (u >= 1) {
        air = null;
        f.floatY = undefined;
        f.hopV = 1.6;
      }
      return;
    }
    if (o.flies && here && !S.playing() && !S.flying() && Math.hypot(girl.x - f.x, girl.z - f.z) > 9.5) {
      lost += e.dt;
      if (lost > 1.4) {
        const p = beside();
        if (p) {
          air = { t: 0, ...p };
          lost = 0;
          return;
        }
      }
    } else lost = 0;
    const [tx, tz] = here ? [girl.x - girl.face * gap, girl.z + (o.flies ? 0.6 : 0.3)] : left || [f.x, f.z];
    const far = here ? Math.hypot(girl.x - f.x, girl.z - f.z) > gap + 0.5 : Math.hypot(tx - f.x, tz - f.z) > 0.35;
    if (far && !S.playing()) {
      let dx = tx - f.x,
        dz = tz - f.z;
      // (her unicorn is in the same place, or crosses: round it, on the side it is already on, not through it)
      const q = S.uni;
      if (
        q &&
        !q.away &&
        q !== f &&
        Math.abs(q.x - f.x) < 1.15 &&
        Math.abs(q.z - f.z) < 0.55 &&
        Math.hypot(dx, dz) > 0.3
      )
        dz += (f.z >= q.z ? 1 : -1) * Math.max(0.8, Math.abs(dx));
      const d = Math.hypot(dx, dz) || 1,
        s = Math.min(d, speed * e.dt);
      // (one with wings does not wade: at the water's edge it stops, or flies over)
      const wet = o.flies && S.land(f.x, f.z) && !S.land(f.x + (dx / d) * 0.3, f.z + (dz / d) * 0.3);
      if (!wet && S.move(f, (dx / d) * s, (dz / d) * s)) stuck = 0;
      else {
        if (o.flies && here && (stuck += e.dt) > 0.5) {
          stuck = 0;
          const p = beside();
          if (p) over = { t: 0, ...p, from: [f.x, f.y, f.z], secs: 0.9 + d * 0.16, high: 1.3 + d * 0.32 };
          return;
        }
        if (d > 6 && here && !o.flies) {
          f.x = girl.x - girl.face * gap;
          f.z = girl.z + 0.3;
        }
      } // stuck far behind: it turns up at her side
      f.walking = true;
      if (Math.abs(dx) > 0.1) f.face = Math.sign(dx);
      follows++;
      if (o.hop && !(f.hop > 0)) f.hopV = o.hop;
      return;
    }
    // (standing, and her unicorn walks up to the very same spot: a few steps aside, towards us)
    const u = S.uni;
    if (u && !u.away && u !== f && !S.playing() && Math.abs(u.x - f.x) < 0.9 && Math.abs(u.z - f.z) < 0.45) {
      const way = f.z >= u.z - 0.1 ? 1 : -1;
      if (S.move(f, 0, way * speed * 0.8 * e.dt) || S.move(f, Math.sign(f.x - u.x || 1) * speed * 0.8 * e.dt, 0)) {
        f.walking = true;
        return;
      }
    }
    f.walking = false;
    f.face = girl.x < f.x ? -1 : 1;
    if (o.own !== false) own.step(e); // standing by her: its own little life (a leap, a dance)
  };
  return c;
}
