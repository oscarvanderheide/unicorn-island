// Flat stones on the village's south point, and a sea to skip them over. One thing to do; how she does it is what changes:
//   a tap on a stone      she walks up, takes it and throws it: it skips three to five times
//   a finger              picks it up and flicks it: the faster and the flatter the flick, the more often it skips. Too slow and it goes plop
//   a very long throw     wakes a fish, that comes up with the stone on its nose and tosses it back onto the beach
// Every skip rings a note higher. A stone that sank lies on the beach again a little later: there are always enough.
import { THREE } from './kit.js';
import { matOf } from './gifts.js';
import { E, piece, ink } from './cut.js';
import { PROPS } from './people.js';

const DROPS = ['#cfeaf0', '#f6efe2', '#9ccfda'],
  clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  SEA = -0.5,
  FALL = 8.5,
  // (how fast it must still go to come off the water once more)
  SKIPS = 1.35,
  STONE = [
    ['#aeb3b5', '#c9cdcd'],
    ['#b7a79a', '#d0c3b6'],
    ['#9aa7a6', '#b9c4c1']
  ].map(([a, b]) => ({
    w: 100,
    h: 48,
    draw(g) {
      piece(g, a, E(50, 25, 40, 15));
      ink(g, b, E(46, 19, 27, 6, -0.05));
    }
  }));

/** o: { at: [[x, z], ...] where the stones lie, y: the sand } */
export function skipStones(S, { at, y }) {
  const { girl, sfx } = S,
    [ox, oz] = S.at([0, 0]),
    COUNT = { thrown: 0, skips: 0, best: 0, last: 0, fish: 0 };
  /* rings on the water, and the fish */
  const geo = new THREE.RingGeometry(0.84, 1, 32),
    rings = Array.from({ length: 12 }, () => {
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#f4fbfc', transparent: true, depthWrite: false, opacity: 0 }));
      m.rotation.x = -Math.PI / 2;
      m.visible = false;
      m.userData.live = m.userData.walkIn = true;
      S.root.add(m);
      return { m, t: 9, r: 1 };
    }),
    ring = (x, z, r) => {
      const q = rings.reduce((a, b) => (b.t > a.t ? b : a));
      Object.assign(q, { t: 0, r });
      q.m.position.set(x, SEA + 0.12, z);
    };
  const fish = S.figure('ketsvis', { ...PROPS.vis, size: 0.62, thing: true });
  fish.g.visible = false;
  let jump = null;

  const sea = (x, z) => S.heightAt(x + ox, z + oz) === null;
  const stones = at.map(([x, z], i) => {
    const D = STONE[i % STONE.length],
      size = 0.2,
      g = new THREE.Group(),
      m = new THREE.Mesh(new THREE.PlaneGeometry((size * D.w) / D.h, size), matOf('kets|' + (i % STONE.length), D, 0)),
      pad = new THREE.Mesh(
        new THREE.PlaneGeometry(0.6, 0.42),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })
      ),
      s = { g, home: [x, z], x, z, y: y + size / 2 - 0.02, st: 'home', t: 0, n: 0, tilt: 0 };
    m.castShadow = true;
    g.add(m, pad);
    g.userData.live = g.userData.walkIn = true;
    S.root.add(g);
    S.drag(g, finger(s));
    return s;
  });
  const rest = s => {
    Object.assign(s, { st: 'home', x: s.home[0], z: s.home[1], y: y + 0.065, tilt: 0 });
    s.g.visible = true;
  };
  /** it goes: `vx`, `vz` over the water, in steps a second */
  const throwIt = (s, vx, vz, up = 0.5) => {
    COUNT.thrown++;
    // (over the sand in one bow, so that it comes down on the water first)
    const v = Math.hypot(vx, vz);
    s.slow = 1;
    if (v > 1)
      for (let d = 0; d < 5; d += 0.15)
        if (sea(s.x + (vx / v) * d, s.z + (vz / v) * d)) {
          const T = Math.min(0.75, (d + 0.35) / v),
            k = (d + 0.35) / T / v;
          up = Math.max(up, (FALL * T) / 2 - (s.y - SEA) / T);
          vx *= k;
          vz *= k;
          s.slow = 1 / k;
          break;
        }
    Object.assign(s, { st: 'air', vx, vz, vy: up, n: 0, t: 0 });
    sfx.swish(1.4);
  };
  /** she throws it herself: out over the point, a little to the side she looks to */
  const byHand = s => {
    if (s.st !== 'home') return;
    s.st = 'hand';
    s.t = 0;
    girl.face = s.x + ox < girl.x ? -1 : 1;
    girl.poseName = 'up';
  };
  function finger(s) {
    let from = null,
      trail = [];
    const spot = (cx, cy) => {
      const p = S.groundAt(cx, cy);
      return p && [p[0] - ox, p[1] - oz];
    };
    return {
      start(cx, cy) {
        if (S.playing() || S.flying() || s.st !== 'home') return false;
        from = { cx, cy, moved: false };
        trail = [];
        return true;
      },
      move(cx, cy) {
        if (!from || (!from.moved && Math.hypot(cx - from.cx, cy - from.cy) < 9)) return;
        const p = spot(cx, cy);
        if (!p) return;
        if (!from.moved) {
          from.moved = true;
          s.st = 'finger';
          sfx.pop();
        }
        // (not further than she could reach with a good throw)
        s.x = clamp(p[0], s.home[0] - 4, s.home[0] + 4);
        s.z = clamp(p[1], s.home[1] - 2.5, s.home[1] + 3);
        s.y = y + 0.4;
        trail.push([performance.now(), ...p]);
        if (trail.length > 8) trail.shift();
      },
      end() {
        const q = from;
        from = null;
        if (!q) return;
        if (!q.moved) return void (Math.hypot(girl.x - ox - s.x, girl.z - oz - s.z) < 1.1 ? byHand(s) : S.walkThen(s.x + ox, s.z + oz - 0.3, () => byHand(s), 0.9));
        const now = performance.now(),
          old = trail.find(p => now - p[0] < 140),
          last = trail.at(-1),
          dt = old && last[0] > old[0] ? (last[0] - old[0]) / 1000 : 0,
          vx = dt ? (last[1] - old[1]) / dt : 0,
          vz = dt ? (last[2] - old[2]) / dt : 0,
          l = Math.hypot(vx, vz);
        // (let go without a swing it just falls where it is)
        const k = l < 1 ? 0 : clamp(l * 0.45, 1.6, 6.6) / l;
        throwIt(s, vx * k, vz * k, k ? 0.4 : 0);
      },
      cancel() {
        if (from?.moved) rest(s);
        from = null;
      }
    };
  }
  const sink = s => {
    COUNT.last = s.n;
    COUNT.best = Math.max(COUNT.best, s.n);
    S.confetti(s.x + ox, SEA + 0.15, s.z + oz, DROPS, 12, S.circleGeo, 2);
    ring(s.x, s.z, 0.75);
    sfx.splash(0.5);
    s.g.visible = false;
    s.t = 0;
    // (the long ones: somebody lives there)
    if (s.n >= 7 && !jump) {
      s.st = 'fish';
      // (never out of the picture: before the point, and not further than she sees)
      jump = { s, t: -0.7, x: clamp(s.x, girl.x - ox - 4, girl.x - ox + 4), z: Math.min(s.z, girl.z - oz + 2.7) };
      if (!sea(jump.x, jump.z)) [jump.x, jump.z] = [s.x, s.z];
      COUNT.fish++;
    } else {
      s.st = 'sunk';
      if (s.n >= 4) girl.hopV = 2.4;
    }
  };
  return {
    state: () => ({ ...COUNT, stones: stones.map(s => [s.st, +s.x.toFixed(2), +s.y.toFixed(2), +s.z.toFixed(2)]) }),
    step({ dt }) {
      dt = Math.min(dt, 0.05);
      for (const r of rings) {
        r.t += dt;
        const k = r.t / 0.9;
        r.m.visible = k < 1;
        if (k >= 1) continue;
        r.m.scale.setScalar(r.r * (0.2 + 0.8 * (1 - (1 - k) ** 2)));
        r.m.material.opacity = 0.9 * (1 - k);
      }
      if (jump) {
        // up out of the water with the stone on its nose, a toss, and down again
        jump.t += dt;
        const k = jump.t / 1.1,
          { s } = jump;
        fish.g.visible = k > 0 && k < 1;
        if (k > 0 && !jump.up) {
          jump.up = true;
          ring(jump.x, jump.z, 0.8);
          S.confetti(jump.x + ox, SEA + 0.2, jump.z + oz, DROPS, 14, S.circleGeo, 2.4);
          sfx.splash(0.6);
        }
        if (k > 0) {
          const side = s.home[0] < jump.x ? -1 : 1;
          fish.x = jump.x + ox + side * 0.5 * k;
          fish.z = jump.z + oz;
          fish.face = side;
          fish.floatY = fish.y = SEA - 0.55 + Math.sin(Math.min(1, k) * Math.PI) * 1.25;
          fish.tilt = side * (0.9 - 1.8 * k);
          if (s.st === 'fish') {
            s.g.visible = true;
            [s.x, s.y, s.z] = [fish.x - ox + side * 0.28, fish.y + 0.62, fish.z - oz + 0.03];
            if (k > 0.45) {
              Object.assign(s, { st: 'back', t: 0, from: [s.x, s.y, s.z] });
              sfx.boing();
            }
          }
        }
        if (k >= 1) {
          ring(fish.x - ox, jump.z, 0.6);
          sfx.splash(0.4);
          jump = null;
        }
      }
      for (const s of stones) {
        s.t += dt;
        if (s.st === 'hand') {
          const h = S.hand(),
            k = Math.min(1, s.t / 0.3);
          s.x += (h.x - ox - s.x) * k;
          s.z += (h.z - oz + 0.06 - s.z) * k;
          s.y += (h.y + 0.1 - s.y) * k;
          if (s.t > 0.55) {
            girl.poseName = null;
            girl.hopV = 1.8;
            const a = 0.5 + Math.random() * 0.35,
              v = 2.1 + Math.random() * 0.8;
            throwIt(s, girl.face * Math.cos(a) * v, Math.sin(a) * v);
          }
        } else if (s.st === 'air') {
          s.vy -= FALL * dt;
          s.x += s.vx * dt;
          s.z += s.vz * dt;
          s.y += s.vy * dt;
          s.tilt = Math.sin(s.t * 26) * 0.16;
          const wet = sea(s.x, s.z),
            floor = wet ? SEA + 0.06 : (S.heightAt(s.x + ox, s.z + oz) ?? y) + 0.065;
          if (s.y <= floor && s.vy < 0) {
            s.y = floor;
            if (wet && !s.n) {
              s.vx *= s.slow;
              s.vz *= s.slow;
            }
            const v = Math.hypot(s.vx, s.vz);
            if (!wet) {
              // (on the sand it slides to a stop, and hops back to the others later)
              s.vy = 0;
              s.vx *= Math.exp(-dt * 7);
              s.vz *= Math.exp(-dt * 7);
              if (v < 0.3) Object.assign(s, { st: 'lost', t: 0, tilt: 0 });
            } else if (v > SKIPS && s.n < 11) {
              s.n++;
              COUNT.skips++;
              s.vy = 0.55 + 0.05 * v;
              s.vx *= 0.85;
              s.vz *= 0.85;
              ring(s.x, s.z, 0.5);
              S.confetti(s.x + ox, SEA + 0.12, s.z + oz, DROPS, 5, S.circleGeo, 1.3);
              sfx.splash(0.16);
              sfx.note(392 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24][s.n - 1] / 12));
            } else sink(s);
          }
        } else if (s.st === 'back') {
          const k = Math.min(1, s.t / 0.95);
          s.x = s.from[0] + (s.home[0] - s.from[0]) * k;
          s.z = s.from[2] + (s.home[1] - s.from[2]) * k;
          s.y = s.from[1] + (y + 0.065 - s.from[1]) * k + Math.sin(k * Math.PI) * 1.3;
          s.tilt = s.t * 9;
          if (k >= 1) {
            rest(s);
            sfx.thud(0.4);
            girl.hopV = 2.6;
          }
        } else if ((s.st === 'sunk' && s.t > 5) || (s.st === 'lost' && s.t > 2.5)) rest(s);
        s.g.position.set(s.x, s.y, s.z);
        s.g.rotation.z = s.tilt;
      }
    }
  };
}
