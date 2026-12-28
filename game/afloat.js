// What the rowing boat goes round at sea: other boats, whales, the turtle, sandbanks, the posts of the rings. Never through them,
// and never stopped dead by them: she is led past, and glides along whatever she touches. Land is not in here (S.dry).
//   S.shared.afloat   [() => [{ x, z, r, l }]]   whoever puts something in the sea adds a function that says where it is now (the world's
//                     measure): round it `r`, and `l` how far it reaches to the west and the east of its middle (0 for a round thing)
// The boat itself is as long as it is: a line from near its stern to near its bow, and `WIDTH` to either side of that.
const LINE = [-0.8, -0.35, 0.1, 0.55, 1],
  WIDTH = 0.52,
  // the ways she may be led round, from straight on to nearly back
  TURNS = [0, 0.3, 0.6, 0.9, 1.2, 1.5, 1.8, 2.1];

/** `list()`: all of it now, as above */
export function waterway(list) {
  let side = 1,
    kept = 0;
  // how far (x, z) is from the edge of `o`, and which way out
  const off = (o, x, z) => {
    const l = o.l || 0,
      dx = x - Math.max(o.x - l, Math.min(o.x + l, x)),
      dz = z - o.z,
      d = Math.hypot(dx, dz);
    return d > 1e-4 ? [d - o.r, dx / d, dz / d] : [-o.r, 0, 1];
  };
  // how far the boat at (x, z), turned `a`, lies into `o` (less than nothing: beside it), and the way out
  const deep = (o, x, z, a) => {
    const c = Math.cos(a),
      s = -Math.sin(a);
    let most = [-1e9, 0, 0];
    for (const p of LINE) {
      const [d, nx, nz] = off(o, x + c * p, z + s * p);
      if (WIDTH - d > most[0]) most = [WIDTH - d, nx, nz];
    }
    return most;
  };
  return {
    /** the way she wants to go, `m` = [x, z] of length 1, turned as little as it takes to get past what lies there. `goal`: the place she
     *  is going to, if there is one: what lies behind it is not in her way. Is it one of these things itself, she comes alongside: null, there. `ground(x, z)`: is it land there (given once she has bumped
     *  into it on her way: then she looks for the way round the other side) */
    round(boat, m, goal, dt = 0, ground = null) {
      if (!m) return m;
      kept -= dt;
      const to = goal && list().find(o => off(o, ...goal)[0] < WIDTH + 0.3);
      if (to && deep(to, boat.x, boat.z, boat.a)[0] > -0.35) return null;
      const reach = goal ? Math.min(3.4, Math.hypot(goal[0] - boat.x, goal[1] - boat.z)) : 3.4,
        near = list().filter(o => o !== to && !(to && o.x === to.x && o.z === to.z) && Math.hypot(Math.max(0, Math.abs(o.x - boat.x) - (o.l || 0)), o.z - boat.z) < o.r + 5),
        // (it counts from where she is now: what she lies against already is only in the way ahead)
        clear = (x, z) =>
          !(ground && [1.3, 1.9, 2.5].some(d => ground(boat.x + x * d, boat.z + z * d))) &&
          near.every(o => {
            const now = off(o, boat.x, boat.z)[0];
            for (let d = 0.7; d <= Math.max(0.7, reach); d += 0.45) {
              const then = off(o, boat.x + x * d, boat.z + z * d)[0];
              if (then < WIDTH + 0.12 && then < now - 0.02) return false;
            }
            return true;
          });
      if ((!near.length && !ground) || clear(m[0], m[1])) return m;
      const a = Math.atan2(m[1], m[0]);
      for (const t of TURNS)
        for (const s of [side, -side]) {
          // (once round it one way, she does not change her mind half way)
          if (s !== side && kept > 0 && t < 1.9) continue;
          const x = Math.cos(a + s * t),
            z = Math.sin(a + s * t);
          if (!clear(x, z)) continue;
          side = s;
          kept = 1.2;
          return [x, z];
        }
      return m;
    },
    /** out of whatever the boat lies in at (x, z) turned `a`, at most `most` steps: [x, z, how far in it was]. Going along something this is
     *  the gliding: what is left of her step goes along its side */
    out(x, z, a, most) {
      let into = [0, 0, 0];
      for (const o of list()) {
        const q = deep(o, x, z, a);
        if (q[0] > into[0]) into = q;
      }
      const k = Math.min(into[0], most);
      return [x + into[1] * k, z + into[2] * k, into[0]];
    }
  };
}
