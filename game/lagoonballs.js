// A drift of beach balls on the bathing bay, and an upright hoop. Swimming into them sends them apart; they bump into each
// other, roll, bob, and after a while drift back together. A tap: the ball hops away. A ball that goes through the hoop: a
// splash and a little fanfare, and the ball pops up. Nothing is counted.
// `o`: { top (the water's top), home [x, z] (the drift's middle), hoop [x, z], room(x, z) (how far inside the bay, the set's
// measure; below 0 outside), shoves() (figures that push, the world's measure), splash, ripple (the world's measure) }
import { THREE, paper, rng, slab } from './kit.js';
import { E, piece } from './cut.js';

const R = 0.23,
  // (the card is a little bigger than the ball drawn on it, for its white edge)
  SIZE = (R * 2 * 64) / 56,
  COLOURS = ['#e8584f', '#f5c542', '#5aa9b8', '#ef8fb0', '#8bc06a', '#f08a3c'];

// a beach ball cut flat: a cream disc, three curved gores of one colour, a button in the middle
export const drawBall = col => g => {
  piece(g, '#fbf5ea', E(32, 32, 28, 28));
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    piece(
      g,
      col,
      p => {
        // (curved seams, so that it reads as a ball and not as a sign)
        const at = (t, r) => [32 + Math.cos(t) * r, 32 + Math.sin(t) * r];
        p.moveTo(32, 32);
        p.quadraticCurveTo(...at(a - 0.55, 19), ...at(a, 28));
        p.arc(32, 32, 28, a, a + 1.2);
        p.quadraticCurveTo(...at(a + 0.65, 19), 32, 32);
        p.closePath();
      },
      0
    );
  }
  piece(g, '#fcf8f1', E(32, 32, 6, 6), 0.4);
};

export function beachBalls(S, o) {
  const { sfx, girl } = S,
    [ox, oz] = S.at([0, 0]),
    rand = rng(311);
  const balls = [...Array(5)].map((_, i) => {
    const a = i * 2.4,
      r = 0.45 + 0.45 * Math.sqrt(i),
      home = [o.home[0] + Math.cos(a) * r * 1.35, o.home[1] + Math.sin(a) * r * 0.8],
      f = S.figure('strandbal' + i, {
        w: 64,
        h: 64,
        draw: drawBall(COLOURS[i % COLOURS.length]),
        frames: 1,
        size: SIZE
      });
    // it turns about its own middle as it rolls, and she does not step round it
    f.noAside = true;
    f.sink = -f.H / 2;
    f.mesh.position.y = -f.H / 2;
    const b = { f, home, x: home[0], z: home[1], was: home[1], vx: 0, vz: 0, y: 0, vy: 0, calm: 0, ph: rand() * 6, roll: rand() * 6 };
    f.onTap = () => {
      const dx = b.x + ox - girl.x,
        dz = b.z + oz - girl.z,
        d = Math.hypot(dx, dz) || 1;
      b.vx = (dx / d) * 2.4;
      b.vz = (dz / d) * 2.4;
      b.vy = 2.4;
      b.calm = 0;
      sfx.boing();
    };
    return b;
  });
  // an upright hoop standing in the water, two colours, on a float at either side: a ball through it gets the fanfare (and
  // the seals leap through it). She can swim through
  const [hx, hz] = o.hoop,
    hoop = new THREE.Group();
  hoop.userData.walkIn = true;
  hoop.position.set(hx, o.top + 0.62, hz);
  for (let i = 0; i < 10; i++) {
    const m = new THREE.Mesh(
      new THREE.RingGeometry(0.66, 0.84, 3, 1, (i / 10) * Math.PI * 2, Math.PI / 5),
      paper(i % 2 ? '#fcf8f1' : '#e2803e', { extra: { side: THREE.DoubleSide } })
    );
    m.castShadow = true;
    hoop.add(m);
  }
  for (const s of [-1, 1]) {
    const float = slab(
      [
        [s * 0.55 - 0.16, -0.14],
        [s * 0.55 + 0.16, -0.14],
        [s * 0.55 + 0.16, 0.14],
        [s * 0.55 - 0.16, 0.14]
      ],
      -0.54,
      0.12,
      paper('#5aa9b8'),
      paper('#468b99')
    );
    hoop.add(float);
  }
  S.root.add(hoop);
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
      Object.assign(balls[0], { x: hx, z: hz + 0.5, was: hz + 0.5, vx: 0, vz: -2, y: 0, vy: 0 });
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
        // through the hoop, either way
        const through = (b.was - hz) * (b.z - hz) < 0 && Math.abs(b.x - hx) < 0.6 && b.y < 0.9;
        b.was = b.z;
        if (through) {
          scored++;
          sfx.giggle();
          o.splash(b.x + ox, b.z + oz, 18, 2.8, 0.3);
          S.confetti(b.x + ox, o.top + 0.6, b.z + oz, COLOURS, 20, undefined, 2.4);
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
        // (its foot a little under the water, so it sits in it)
        b.roll -= (b.vx * dt) / R;
        b.f.x = b.x + ox;
        b.f.z = b.z + oz;
        b.f.floatY = b.f.y = o.top - SIZE * 0.2 + b.y + Math.sin(clock * 1.8 + b.ph) * 0.015;
        b.f.tilt = b.roll;
        b.f.face = 1;
      }
    }
  };
}
