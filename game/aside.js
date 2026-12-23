// Nobody walks through an animal, and no animal through another (Oscar, 2026-12-23: the forest's bugs "also can walk through
// eahc other which looks weird. i can also walk through the dog on starting island that also looks weird").
//
// Figures are cards that face the camera, so what looks wrong is two of them passing through one depth while one is in front
// of the other. The rule for all of them, on every island, with nothing to type for a new animal: whoever is about to be
// walked into steps aside, square to the way the other comes, just far enough, and goes back when the other has passed. The
// girl, her unicorn, her sister and whoever has a solid of their own (S.solid) keep their way; between two animals the
// smaller one steps aside. She is never held up by an animal, so none can shut her in or block a bridge.
//
// Only an animal that is free to walk steps aside (Oscar, 2026-12-23: "when i get near grandma, i push her away from her
// bench. very very buggy"): one whose card has walking drawings (`does: [.., 'walk', ..]`) and says it is no `person`, or a
// `critter`. Everybody else keeps their place: people, who sits, sleeps, perches or works somewhere. And so does an animal
// while its drawing shows it lying, rolled up or on its nest (SETTLED).
//
// Only the drawing moves (`f.asideX`, `f.asideZ`, `f.asideUp`, added where paper.js puts the card): f.x and f.z stay the
// animal's own, so whatever makes it walk does not notice. Left alone: two that are together already when they are first
// seen and stay so (a baby on its mother's back, a row of ducklings), cards that say `f.with = other`, somebody she was asked to walk up
// to, whoever is in the air, and all of it while a toy or a film plays. `f.noAside = true`: never steps
// aside (a ball, which rolls when she walks into it). A small creature whose card counts as a thing, because nobody gives it a
// flower (`thing: true`, the forest's bugs), says `critter: true` next to that
const SETTLED = /nest|mud|ball|sleep|tucked|heap|dug|roll/;
export const freeToWalk = f => {
  const d = f.spec.does;
  if (f.spec.person || (f.thing && !f.spec.critter)) return false;
  return !!f.spec.critter || (!!d && (d.includes('walk') || d.includes('hop')) && !SETTLED.test(d[f.frame] || ''));
};
const smooth = v => {
  v = Math.min(1, Math.max(0, v));
  return v * v * (3 - 2 * v);
};
// how close two cards may come in depth (the watchdog minds 0.3, watch.js), and how much of their width counts
const DEEP = 0.36,
  WIDE = 0.37;

/** P: { figures, keepers() (who never step aside), near(f), camera, ground(f) (its floor's height when it stands on the
 *  ground, else null), ok(f, x, z) (may it stand there: that floor's height, or null), rooted(f) (has a solid of its own),
 *  meant(a, f) (a is on the way to f), off() (a toy or a film) } */
export function makeAside(P) {
  const own = new WeakMap(),
    pairs = new Map();
  let frame = 0,
    ids = 0;
  const seen = (f, dt) => {
    let s = own.get(f);
    if (!s) own.set(f, (s = { id: ++ids, vx: 0, vz: 0, born: frame, last: -9, tx: 0, tz: 0, went: 0, dy: 0 }));
    const dx = f.x - s.x,
      dz = f.z - s.z;
    // (just come, or put down somewhere else)
    if (s.last < frame - 1 || Math.hypot(dx, dz) > 0.6) {
      s.vx = s.vz = 0;
      s.born = frame;
      if (s.last < frame - 1) f.asideX = f.asideZ = f.asideUp = 0;
    } else if (dt > 0) {
      const k = Math.min(1, dt * 8);
      s.vx += (dx / dt - s.vx) * k;
      s.vz += (dz / dt - s.vz) * k;
    }
    s.x = f.x;
    s.z = f.z;
    // (how fast its drawing goes: stepping aside itself, it may come up against the next one)
    const gx = f.x + (f.asideX || 0),
      gz = f.z + (f.asideZ || 0);
    if (s.born === frame || !(dt > 0)) s.wx = s.wz = 0;
    else {
      const k = Math.min(1, dt * 8);
      s.wx += ((gx - s.gx) / dt - s.wx) * k;
      s.wz += ((gz - s.gz) / dt - s.wz) * k;
    }
    s.gx = gx;
    s.gz = gz;
    s.last = frame;
    s.tx = s.tz = 0;
    s.hers = false;
    return s;
  };
  /** whose steps f goes along with: itself, or who it belongs to (`with`); of two that name each other the bigger one */
  const leader = f => {
    let o = f;
    for (let i = 0; i < 5 && o.with; i++) {
      if (o.with.with === o) return o.W * o.H >= o.with.W * o.with.H ? o : o.with;
      o = o.with;
    }
    return o;
  };
  const top = f => {
    const y = (f.y || 0) + (f.lift || 0);
    return [y, y + f.H * 0.85];
  };
  /** f steps out of a's way: adds to where it should stand */
  const yieldTo = (f, s, a, q) => {
    const ax = a.x + (a.asideX || 0),
      az = a.z + (a.asideZ || 0),
      rx = f.x - ax,
      rz = f.z - az;
    if (Math.abs(rx) > 3 || Math.abs(rz) > 3) return;
    const [f0, f1] = top(f),
      [a0, a1] = top(a);
    if (f0 > a1 || a0 > f1) return;
    // as the camera sees them: how far to the side, and how much deeper
    let cx = f.x - P.camera.position.x,
      cz = f.z - P.camera.position.z;
    const cl = Math.hypot(cx, cz) || 1;
    cx /= cl;
    cz /= cl;
    const side = rx * cz - rz * cx,
      deep = rx * cx + rz * cz,
      A = (f.W + a.W) * WIDE,
      over = Math.abs(side) < A && Math.abs(deep) < DEEP,
      key = s.id * 100003 + q.id;
    let p = pairs.get(key);
    if (!p || p.last < frame - 1 || p.f !== s.born || p.a !== q.born)
      pairs.set(key, (p = { f: s.born, a: q.born, let: over, u: null, side: 0, bx: f.x - a.x, bz: f.z - a.z }));
    p.last = frame;
    if (P.meant(a, f)) p.let = true;
    else if (p.let && (Math.abs(side) > A * 1.15 || Math.abs(deep) > DEEP * 1.3)) p.let = false;
    // (no longer together: one of them has walked on)
    else if (p.let && Math.hypot(f.x - a.x - p.bx, f.z - a.z - p.bz) > 0.15) p.let = false;
    if (p.let) return;
    // which way the other comes, seen from f
    const vx = q.wx - s.vx,
      vz = q.wz - s.vz,
      v = Math.hypot(vx, vz);
    if (v > 0.02) {
      const n = [(vx * cz - vz * cx) / v, (vx * cx + vz * cz) / v],
        k = p.u ? 0.2 : 1,
        u = p.u ? [p.u[0] + (n[0] - p.u[0]) * k, p.u[1] + (n[1] - p.u[1]) * k] : n,
        l = Math.hypot(u[0], u[1]);
      p.u = l > 0.05 ? [u[0] / l, u[1] / l] : n;
    }
    if (!p.u) return;
    const [u0, u1] = p.u,
      along = side * u0 + deep * u1,
      across = -side * u1 + deep * u0,
      long = Math.abs(A * u0) + Math.abs(DEEP * u1),
      wide = Math.hypot(A * u1, DEEP * u0) * 1.06,
      ahead = Math.min(1.3, 0.1 + 0.45 * v),
      k = along > 0 ? smooth(1 - (along - long) / ahead) : smooth(1 - (-along - long) / 0.3);
    if (k <= 0) {
      p.side = 0;
      return;
    }
    const to = e => {
      // square to that way, on side e of it, just clear (0: it is clear there already)
      const d = Math.max(0, wide - e * across) * e,
        ds = -u1 * d,
        dd = u0 * d;
      return [ds * cz + dd * cx, -ds * cx + dd * cz];
    };
    const fits = e => {
      const [x, z] = to(e);
      return P.ok(f, f.x + x, f.z + z) !== null;
    };
    // (no further that way, a wall or the water's edge: it stays there, not back across in front of the other)
    if (p.side && !fits(p.side)) {
      s.tx += f.asideX || 0;
      s.tz += f.asideZ || 0;
      return;
    }
    if (!p.side) {
      const e = across < 0 ? -1 : 1;
      p.side = fits(e) ? e : fits(-e) ? -e : 0;
      // (no room on either side: it stays where it is)
      if (!p.side) return;
    }
    const [x, z] = to(p.side);
    s.tx += x * k;
    s.tz += z * k;
  };
  return dt => {
    frame++;
    const first = P.keepers()[0],
      keep = new Set(P.keepers()),
      off = P.off(),
      list = [];
    for (const f of P.figures) {
      if (!P.near(f) || !f.g.visible || !f.pose.visible) continue;
      const s = seen(f, dt);
      if (keep.has(f)) list.push([f, s, 2]);
      else if ((!f.thing || f.spec.critter) && !f.flat && !f.fx && !f.bubble && !f.underfoot && leader(f) === f && !f.noAside && P.ground(f) !== null)
        list.push([f, s, !freeToWalk(f) || P.rooted(f) ? 1 : 0]);
      // (off the ground, or in somebody's hands by now: back to its own place, and nobody minds it)
      else if (leader(f) === f && (f.asideX || f.asideZ)) list.push([f, s, 3]);
    }
    list.sort((a, b) => (b[0] === first) - (a[0] === first));
    if (!off)
      for (const [f, s, r] of list) {
        if (r) continue;
        const size = f.W * f.H;
        for (const [a, q, ar] of list) {
          if (a === f || ar === 3) continue;
          // (she goes first: pushed one way by her and back by another it would stay in the middle)
          if (a !== first && s.hers) continue;
          const as = a.W * a.H;
          if (a === first) {
            yieldTo(f, s, a, q);
            s.hers = !!(s.tx || s.tz);
          } else if (ar || as > size + 1e-6 || (Math.abs(as - size) <= 1e-6 && q.id < s.id)) yieldTo(f, s, a, q);
        }
      }
    else pairs.clear();
    if (frame % 600 === 0) for (const [k, p] of pairs) if (p.last < frame - 5) pairs.delete(k);
    for (const [f, s, r] of list) {
      if (r === 2) continue;
      const l = Math.hypot(s.tx, s.tz),
        c = l > 1.3 ? 1.3 / l : 1,
        ax = f.asideX || 0,
        az = f.asideZ || 0;
      if (!l && !ax && !az) continue;
      const dx = s.tx * c - ax,
        dz = s.tz * c - az,
        d = Math.hypot(dx, dz),
        // (out of the way at a trot, back at a stroll)
        away = l * c > Math.hypot(ax, az) - 0.02,
        st = Math.min(d * Math.min(1, dt * (away ? 16 : 3)), (away ? 4.5 : 0.7) * dt);
      if (d < 0.004) {
        f.asideX = s.tx * c;
        f.asideZ = s.tz * c;
      } else {
        f.asideX = ax + (dx / d) * st;
        f.asideZ = az + (dz / d) * st;
      }
      s.went += st;
      const h0 = P.ground(f),
        h = P.ok(f, f.x + f.asideX, f.z + f.asideZ);
      s.dy += ((h !== null && h0 !== null ? h - h0 : 0) - s.dy) * Math.min(1, dt * 12);
      // (little hops, as small as it is)
      f.asideUp = s.dy + Math.abs(Math.sin(s.went * 11)) * Math.min(0.05, f.H * 0.07) * Math.min(1, d * 8);
    }
    // (what belongs to one of them goes along: a hat, a thing it holds)
    for (const f of P.figures) {
      if (!f.with || !P.near(f)) continue;
      const o = leader(f);
      if (o === f) continue;
      const its = own.get(o)?.last === frame && !keep.has(o);
      f.asideX = its ? o.asideX || 0 : 0;
      f.asideZ = its ? o.asideZ || 0 : 0;
      f.asideUp = its ? o.asideUp || 0 : 0;
    }
  };
}
