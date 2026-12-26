// The meadow's rabbit hill: a smooth green hump with two holes in it on the farm's west lawn, where the rabbits live. She can walk
// all over it. They are too small for tricks to be seen, so they only do what reads from far off: somebody comes near (or
// taps one) and it runs, in little hops round whatever is in the way, and sits again once it is left alone. Now and then one
// runs into a hole instead and comes out of the other one. Walk over a hole whoever is down there pops up under her.
import { THREE, paper, slab, blob } from './kit.js';
import { ANIMALS2 } from './animals2.js';
import { movers } from './walkfx.js';

/** where the hill lies (the set's measure), how far it reaches and how high it is */
export const HILL = { x: 17.6, z: 5.2, rx: 2.5, rz: 1.8, h: 0.9 };

/** how much the hill lifts the ground at (x, z), the set's measure. Level at its foot and on its top: no edge to see */
export function hillRise(x, z) {
  const r2 = ((x - HILL.x) / HILL.rx) ** 2 + ((z - HILL.z) / HILL.rz) ** 2;
  return r2 < 1 ? HILL.h * (1 - r2) ** 1.6 : 0;
}

// the holes, as parts of the hill's half width and half depth from its middle: one in front, one at the side
const HOLES = [
  [-0.36, 0.5],
  [0.56, 0.12]
];
// where the four sit to begin with, as parts of the same
const HOMES = [
  [-0.55, 0.72],
  [0.02, -0.16],
  [0.98, 0.72],
  [-1.02, 0.16]
];
/** how far round the hill's middle they run: short of the way to the beach and the flute player, and in the west of the donkey's bale */
const ROAM = { x: 4.1, west: 3.2, z: 3.1 };
const SHY = 1.5,
  SPEED = 3.2,
  HOP = 0.6;
const UP = new THREE.Vector3(0, 1, 0);

/** G(x, z): the ground's height in the set's measure */
export function bunnyHill(S, root, G) {
  const { sfx, girl } = S,
    [ox, oz] = S.at([0, 0]);
  const holes = HOLES.map(([u, v], i) => {
    const x = HILL.x + u * HILL.rx,
      z = HILL.z + v * HILL.rz,
      g = new THREE.Group(),
      e = 0.1,
      normal = new THREE.Vector3(G(x - e, z) - G(x + e, z), 2 * e, G(x, z - e) - G(x, z + e)).normalize();
    g.position.set(x, G(x, z) + 0.012, z);
    g.quaternion.setFromUnitVectors(UP, normal);
    // (the earth they threw out, the dark way down, and a lip of earth along its far side)
    for (const [dz, rx, rz, y, col, seed] of [
      [0.03, 0.34, 0.25, 0.0, '#c29a68', 5],
      [-0.035, 0.27, 0.19, 0.008, '#8f6c49', 11],
      [0.0, 0.23, 0.155, 0.016, '#3f2f27', 17]
    ]) {
      const m = slab(blob(0, dz, rx, rz, seed + i, 20, 0.07), y, 0.008, paper(col), paper(col));
      m.userData.walkIn = true;
      g.add(m);
    }
    root.add(g);
    const [wx, wz] = S.at([x, z]);
    return { x: wx, z: wz, y: G(x, z), i, g };
  });

  let seed = 4111;
  const R = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;

  const bunnies = HOMES.map(([u, v], i) => {
    const f = S.figure('konijn' + (i + 1), ANIMALS2.konijn),
      b = { f, mode: 'sit', t: 0, rest: 0, hops: 0, from: null, to: null, dur: 1, hole: null };
    f.underfoot = true;
    f.noAside = true;
    f.face = i % 2 ? -1 : 1;
    [f.x, f.z] = S.at([HILL.x + u * HILL.rx, HILL.z + v * HILL.rz]);
    f.act = tick =>
      f.setFrame(
        b.mode === 'peek' ? 3 : b.mode === 'hop' ? (b.t / b.dur < 0.7 ? 1 : 2) : f.hop > 0 ? 1 : tick % 40 < 3 ? 2 : 0
      );
    f.onTap = () => {
      if (b.mode !== 'sit') return;
      sfx.peep();
      flee(b, girl);
    };
    return b;
  });

  /** is the straight run from (x0, z0) to (x, z) open: ground, nothing solid or drawn, nobody in it */
  const open = (b, x0, z0, x, z) => {
    const n = Math.max(1, Math.ceil(Math.hypot(x - x0, z - z0) / 0.15)),
      mine = new Set(bunnies.map(q => q.f)),
      who = [...S.myFigures().filter(f => !mine.has(f) && f.g.visible && !f.underfoot && !f.flat), ...movers(S)];
    let h = S.heightAt(x0, z0) ?? b.f.y ?? 0;
    for (let i = 1; i <= n; i++) {
      const px = x0 + ((x - x0) * i) / n,
        pz = z0 + ((z - z0) * i) / n;
      if (!S.clear(px, pz, h)) return false;
      h = S.heightAt(px, pz);
      // (somebody it sits right beside already it may run away from)
      for (const f of who) {
        const r = Math.min(0.6, (f.W || 0.8) * 0.4 + 0.15),
          d = Math.hypot(px - f.x, pz - f.z);
        if (d < r && d < Math.hypot(x0 - f.x, z0 - f.z)) return false;
      }
    }
    return true;
  };
  /** how far out of their run (x, z) is: 1 at its edge */
  const out = (x, z) => {
    const dx = x - ox - HILL.x;
    return Math.hypot(dx / (dx < 0 ? ROAM.west : ROAM.x), (z - oz - HILL.z) / ROAM.z);
  };

  const hop = (b, x, z, mode = 'hop') => {
    const f = b.f,
      d = Math.hypot(x - f.x, z - f.z);
    b.from = [f.x, f.z];
    b.to = [x, z];
    b.dur = Math.max(0.16, d / SPEED);
    b.mode = mode;
    b.t = 0;
    if (Math.abs(x - f.x) > 0.05) f.face = Math.sign(x - f.x);
    f.g.visible = true;
    f.hopV = 1.8;
  };
  /** one hop as near the heading (ax, az) as there is room for, turning wider and wider */
  const toward = (b, ax, az) => {
    const f = b.f,
      l = Math.hypot(ax, az) || 1,
      side = R() < 0.5 ? -1 : 1;
    for (const turn of [0, 0.4, -0.4, 0.8, -0.8, 1.3, -1.3, 1.8, -1.8, 2.4, -2.4]) {
      const a = Math.atan2(az / l, ax / l) + turn * side,
        x = f.x + Math.cos(a) * HOP,
        z = f.z + Math.sin(a) * HOP;
      if (out(x, z) > 1 && out(x, z) >= out(f.x, f.z)) continue;
      const taken = q => (q.mode === 'hop' || q.mode === 'hole' ? q.to : [q.f.x, q.f.z]);
      if (bunnies.some(q => q !== b && q.f.g.visible && Math.hypot(taken(q)[0] - x, taken(q)[1] - z) < 0.45)) continue;
      if (!open(b, f.x, f.z, x, z)) continue;
      hop(b, x, z);
      return true;
    }
    return false;
  };
  /** off it goes, away from whoever `from` is: now and then down a hole, if one is nearer to it than to them */
  function flee(b, from) {
    const f = b.f;
    if (!bunnies.some(q => q.hole)) {
      const h = holes
        .map(h => ({ h, d: Math.hypot(h.x - f.x, h.z - f.z) }))
        .filter(q => q.d < 2.6 && q.d < Math.hypot(q.h.x - from.x, q.h.z - from.z))
        .sort((p, q) => p.d - q.d)[0];
      if (h && R() < 0.5) {
        b.hole = h.h;
        b.mode = 'hole';
        b.hops = 0;
        return onward(b);
      }
    }
    b.hops = 3;
    if (!toward(b, f.x - from.x, f.z - from.z)) startle(b);
  }
  /** nowhere to go: a hop where it sits, and not again straight away */
  const startle = b => {
    b.mode = 'sit';
    b.rest = 0.8;
    b.f.hopV = 1.8;
  };
  /** the next hop on the way to its hole */
  function onward(b) {
    const h = b.hole,
      f = b.f,
      d = Math.hypot(h.x - f.x, h.z - f.z);
    if (d < HOP * 1.2) return hop(b, h.x, h.z + 0.02, 'dive');
    if (++b.hops < 8 && toward(b, h.x - f.x, h.z - f.z)) return void (b.mode = 'hole');
    // (no way there after all)
    b.hole = null;
    startle(b);
  }
  const under = b => {
    b.mode = 'down';
    b.t = 0;
    b.f.g.visible = false;
    S.confetti(b.f.x, (b.f.y || 0) + 0.08, b.f.z + 0.05, ['#c29a68', '#e6c98f'], 5, undefined, 1.2);
  };
  /** its head comes out of hole h */
  const peek = (b, h) => {
    b.hole = h;
    b.f.x = h.x;
    b.f.z = h.z + 0.04;
    b.f.g.visible = true;
    b.f.hop = 0;
    b.f.hopV = 1.2;
    b.mode = 'peek';
    b.t = 0;
  };
  /** and out it climbs, away from whoever is nearest */
  const climbOut = b => {
    const near = movers(S).sort((p, q) => Math.hypot(p.x - b.f.x, p.z - b.f.z) - Math.hypot(q.x - b.f.x, q.z - b.f.z))[0];
    b.hole = null;
    b.hops = 1;
    if (!toward(b, b.f.x - near.x, b.f.z - near.z)) startle(b);
  };

  let over = -1,
    dives = 0;
  return {
    holes,
    state: () => ({
      dives,
      holes: holes.map(h => [h.x, h.y, h.z]),
      at: bunnies.map(b => [b.mode, +b.f.x.toFixed(2), +b.f.z.toFixed(2)])
    }),
    step({ dt }) {
      dt = Math.min(dt, 0.05);
      if (Math.hypot(holes[0].x - girl.x, holes[0].z - girl.z) > 14) return;
      // whoever is down a hole she walks over pops up under her
      const on = holes.find(h => Math.hypot(girl.x - h.x, girl.z - h.z) < 0.26);
      if (on && over !== on.i && girl.walking && !S.riding?.()) {
        girl.hopV = 3.4;
        sfx.hop();
        const b = bunnies.find(q => q.mode === 'down');
        if (b) {
          peek(b, on);
          b.f.hopV = 3;
        }
        sfx.peep();
      }
      over = on ? on.i : -1;
      const who = movers(S);
      for (const b of bunnies) {
        const f = b.f;
        b.t += dt;
        if (b.rest > 0) b.rest -= dt;
        // (who is near enough to run from: somebody walking, or anybody right beside it)
        const from = who.find(m => Math.hypot(m.x - f.x, m.z - f.z) < (m.walking ? SHY : 0.7));
        if (b.mode === 'sit') {
          if (from && b.rest <= 0) flee(b, from);
          else if (Math.hypot(girl.x - f.x, girl.z - f.z) < 3 && Math.abs(girl.x - f.x) > 0.2)
            f.face = girl.x < f.x ? -1 : 1;
        } else if (b.mode === 'down') {
          if (b.t > 0.8) peek(b, holes[1 - b.hole.i]);
        } else if (b.mode === 'peek') {
          if (b.t > 0.9) climbOut(b);
        } else {
          const k = Math.min(1, b.t / b.dur);
          f.x = b.from[0] + (b.to[0] - b.from[0]) * k;
          f.z = b.from[1] + (b.to[1] - b.from[1]) * k;
          if (k < 1) continue;
          if (b.mode === 'dive') {
            dives++;
            under(b);
          } else if (b.mode === 'hole') onward(b);
          else {
            // (it runs on while somebody is still coming, else it sits)
            const near = who.find(m => m.walking && Math.hypot(m.x - f.x, m.z - f.z) < SHY + 0.7);
            if ((--b.hops > 0 || near) && toward(b, f.x - (near || girl).x, f.z - (near || girl).z)) continue;
            b.mode = 'sit';
          }
        }
      }
    }
  };
}
