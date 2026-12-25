// A drift of beach balls on the bathing bay, and a floating ring. Swimming into them sends them apart; they bump into each
// other, roll, bob, and after a while drift back together. A tap: the ball hops away. A ball that ends up in the ring: a
// splash and a little fanfare, and the ball pops up and goes back to the others. Nothing is counted.
// `o`: { top (the water's top), home [x, z] (the drift's middle), ring [x, z], room(x, z) (how far inside the bay, the set's
// measure; below 0 outside), shoves() (figures that push, the world's measure), splash, ripple (the world's measure) }
import { THREE, paper, rng } from './kit.js';

const R = 0.23,
  COLOURS = ['#e8584f', '#f5c542', '#5aa9b8', '#ef8fb0', '#8bc06a', '#f08a3c'];

export function beachBalls(S, o) {
  const { sfx, girl } = S,
    [ox, oz] = S.at([0, 0]),
    rand = rng(311),
    all = new THREE.Group();
  all.userData.live = true;
  all.userData.walkIn = true;
  S.root.add(all);
  // a ball folded from card: six gores, every other one cream
  const ballGeo = new THREE.SphereGeometry(R, 12, 8);
  const balls = [...Array(9)].map((_, i) => {
    const a = i * 2.4,
      r = 0.35 + 0.3 * Math.sqrt(i),
      home = [o.home[0] + Math.cos(a) * r * 1.35, o.home[1] + Math.sin(a) * r * 0.8],
      col = new THREE.Color(COLOURS[i % COLOURS.length]),
      cream = new THREE.Color('#fbf5ea'),
      geo = ballGeo.toNonIndexed(),
      p = geo.attributes.position,
      c = new Float32Array(p.count * 3);
    for (let v = 0; v < p.count; v += 3) {
      const ang = Math.atan2(p.getZ(v) + p.getZ(v + 1) + p.getZ(v + 2), p.getX(v) + p.getX(v + 1) + p.getX(v + 2)),
        k = Math.floor((ang + Math.PI) / (Math.PI / 3)) % 2 ? cream : col;
      for (let j = 0; j < 3; j++) k.toArray(c, (v + j) * 3);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
    const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
    m.castShadow = true;
    const g = new THREE.Group();
    g.add(m);
    all.add(g);
    m.rotation.set(rand() * 3, rand() * 3, rand() * 3);
    const b = { g, m, home, x: home[0], z: home[1], vx: 0, vz: 0, y: 0, vy: 0, calm: 0, ph: rand() * 6 };
    S.tap(g, () => {
      const dx = b.x + ox - girl.x,
        dz = b.z + oz - girl.z,
        d = Math.hypot(dx, dz) || 1;
      b.vx = (dx / d) * 2.4;
      b.vz = (dz / d) * 2.4;
      b.vy = 2.4;
      b.calm = 0;
      sfx.boing();
    });
    return b;
  });
  // the ring to herd them into: eight floats in two colours, round a patch of water
  const ring = new THREE.Group();
  ring.userData.walkIn = true;
  ring.position.set(o.ring[0], o.top + 0.04, o.ring[1]);
  S.root.add(ring);
  for (let i = 0; i < 8; i++) {
    const seg = new THREE.Mesh(
      new THREE.TorusGeometry(0.6, 0.09, 5, 4, Math.PI / 4),
      paper(i % 2 ? '#fcf8f1' : '#e2803e', { extra: { flatShading: true } })
    );
    seg.rotation.set(-Math.PI / 2, 0, (i * Math.PI) / 4);
    seg.castShadow = true;
    ring.add(seg);
  }
  let scored = 0,
    knockAt = 0,
    clock = 0;
  const knock = () => {
    if (clock - knockAt < 0.25) return;
    knockAt = clock;
    sfx.pop(0.6);
  };
  return {
    /** (for tests: one ball tossed over the ring) */
    drop() {
      Object.assign(balls[0], { x: o.ring[0], z: o.ring[1], vx: 0, vz: 0, y: 0.6, vy: 0 });
    },
    state: () => ({ scored, at: balls.map(b => [+(b.x + ox).toFixed(2), +(b.z + oz).toFixed(2)]) }),
    step(dt) {
      dt = Math.min(dt, 0.05);
      clock += dt;
      const shoves = o.shoves();
      for (const b of balls) {
        // whoever swims into it sends it off, faster when they are on the move
        for (const f of shoves) {
          const dx = b.x + ox - f.x,
            dz = b.z + oz - f.z,
            d = Math.hypot(dx, dz),
            near = R + 0.45;
          if (d > near || d < 1e-4) continue;
          const push = (near - d) * 14 + (f.walking ? 0.5 : 0);
          b.vx += (dx / d) * push * dt * 8;
          b.vz += (dz / d) * push * dt * 8;
          b.calm = 0;
          if (f.walking) knock();
        }
        b.calm += dt;
        // left alone, it drifts back to the others
        if (b.calm > 6) {
          const dx = b.home[0] - b.x,
            dz = b.home[1] - b.z,
            d = Math.hypot(dx, dz);
          if (d > 0.1) {
            b.vx += (dx / d) * 0.35 * dt;
            b.vz += (dz / d) * 0.35 * dt;
          }
        }
        const drag = Math.exp(-dt * 1.1);
        b.vx *= drag;
        b.vz *= drag;
        const sp = Math.hypot(b.vx, b.vz);
        if (sp > 3) {
          b.vx *= 3 / sp;
          b.vz *= 3 / sp;
        }
        const nx = b.x + b.vx * dt,
          nz = b.z + b.vz * dt;
        // the floats and the sand: it bounces back off them
        if (o.room(nx, nz) > 0.45 || o.room(nx, nz) > o.room(b.x, b.z)) {
          b.x = nx;
          b.z = nz;
        } else {
          b.vx *= -0.6;
          b.vz *= -0.6;
          knock();
        }
        // a hop, and a splash coming down
        if (b.y > 0 || b.vy > 0) {
          b.vy -= 9 * dt;
          b.y += b.vy * dt;
          if (b.y <= 0) {
            b.y = 0;
            b.vy = 0;
            o.splash(b.x + ox, b.z + oz, 4, 1.2, 0.1);
            o.ripple(b.x + ox, b.z + oz);
          }
        }
        // into the ring
        if (b.y === 0 && Math.hypot(b.x - o.ring[0], b.z - o.ring[1]) < 0.48 && sp < 2.6) {
          scored++;
          sfx.giggle();
          o.splash(b.x + ox, b.z + oz, 18, 2.8, 0.3);
          S.confetti(b.x + ox, o.top + 0.6, b.z + oz, COLOURS, 20, undefined, 2.4);
          const dx = b.home[0] - b.x,
            dz = b.home[1] - b.z,
            d = Math.hypot(dx, dz) || 1;
          b.vx = (dx / d) * 2.8;
          b.vz = (dz / d) * 2.8;
          b.vy = 4.2;
          b.calm = 6;
        }
      }
      // they do not lie over each other
      for (let i = 0; i < balls.length; i++)
        for (let j = i + 1; j < balls.length; j++) {
          const a = balls[i],
            b = balls[j],
            dx = b.x - a.x,
            dz = b.z - a.z,
            d = Math.hypot(dx, dz);
          if (d >= R * 2 || d < 1e-4 || Math.abs(a.y - b.y) > R) continue;
          const nx = dx / d,
            nz = dz / d,
            over = (R * 2 - d) / 2,
            hit = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz;
          a.x -= nx * over;
          a.z -= nz * over;
          b.x += nx * over;
          b.z += nz * over;
          if (hit <= 0) continue;
          a.vx -= nx * hit * 0.9;
          a.vz -= nz * hit * 0.9;
          b.vx += nx * hit * 0.9;
          b.vz += nz * hit * 0.9;
          knock();
        }
      for (const b of balls) {
        b.g.position.set(b.x, o.top + R * 0.62 + b.y + Math.sin(clock * 1.8 + b.ph) * 0.015, b.z);
        b.m.rotation.x += (b.vz * dt) / R;
        b.m.rotation.z -= (b.vx * dt) / R;
      }
    }
  };
}
