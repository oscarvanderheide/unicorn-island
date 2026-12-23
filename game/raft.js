// The raft in the lagoon: planks on four floats, lying at its rope out in the deep, west part. A tap: she swims there and climbs
// on. It is a small real thing: it tips to the side she stands on and rocks back, slowly, as a raft does. Walking to and fro
// in time with it (always up to the high side) makes it rock further; too far, and she slides off with a splash. The stick, the arrows or a finger beside
// her walk her along it; on over its edge, or a tap on her, and she jumps in.
import { THREE, paper } from './kit.js';

const HALF = 1.3, // half its length (she walks along this)
  EDGE = HALF - 0.16, // (as far out as she stands)
  DEPTH = 1.25,
  DECK = 0.17, // the planks' top above the water
  SWING = 3.0, // how fast it rocks by itself (radians a second)
  CALM = 0.07, // how soon it lies still again
  WEIGHT = 0.2, // how far a step off its middle tips it
  TOO_FAR = 0.42; // she slides off

/** `o`: { x, z (the set's measure), top (the water's), splash(x, z, n, v, up), ripple(x, z) } */
export function raft(S, o) {
  const { girl, sfx } = S,
    [wx, wz] = S.at([o.x, o.z]),
    g = new THREE.Group();
  g.position.set(o.x, o.top, o.z);
  g.userData.live = true;
  S.root.add(g);
  const box = (w, h, d, x, y, z, col) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), paper(col));
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    g.add(m);
    return m;
  };
  const WOODS = ['#d9b98c', '#cfac7c', '#e2c59c', '#c8a676'];
  for (let i = 0; i < 8; i++)
    box(
      (HALF * 2) / 8 - 0.03,
      0.07,
      DEPTH - (i % 3) * 0.05,
      -HALF + ((i + 0.5) * HALF) / 4,
      DECK - 0.035,
      0,
      WOODS[(i * 3) % 4]
    );
  for (const z of [-0.42, 0.42]) box(HALF * 2 - 0.1, 0.07, 0.12, 0, DECK - 0.1, z, '#a97f52');
  for (const x of [-0.95, 0.95]) {
    // (six folded sides, like the floats on the rope)
    const m = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.15, DEPTH - 0.1, 6),
      paper('#5aa9b8', { extra: { flatShading: true } })
    );
    m.rotation.x = Math.PI / 2;
    m.position.set(x, 0.0, 0);
    m.castShadow = true;
    g.add(m);
  }
  S.glue(g);
  // whoever swims goes round it
  for (const x of [-0.85, 0, 0.85]) S.solid({ x: o.x + x, z: o.z, r: 0.55 });
  let tilt = 0,
    spin = 0,
    u = 0, // (where she stands on it, from its middle)
    v = 0,
    mode = null,
    t = 0,
    from = [0, 0],
    to = [0, 0],
    rides = 0,
    slides = 0,
    creak = 0,
    brink = 0,
    most = 0;
  /** her spot on the tilted planks */
  const spot = () => [wx + Math.cos(tilt) * u, o.top + DECK * Math.cos(tilt) + Math.sin(tilt) * u, wz + 0.12];
  const stand = () => {
    const [x, y, z] = spot();
    girl.x = x;
    girl.z = z;
    girl.lift = Math.max(0.001, y - girl.y);
    girl.lean = tilt;
  };
  const leave = (side, slid) => {
    mode = 'off';
    t = 0;
    from = [girl.x, girl.z, girl.y + girl.lift];
    to = side ? [wx + side * (HALF + 0.85), wz + 0.2] : [girl.x, wz + 1.35];
    girl.walking = false;
    spin += (side || 0) * 0.8; // (it kicks back as she goes)
    if (slid) {
      slides++;
      sfx.whoosh();
    } else sfx.hop();
  };
  const toy = {
    steer: true,
    look: [0, 0],
    at: () => [wx, wz],
    step(dt, inp) {
      t += dt;
      toy.look = [wx, wz];
      if (mode === 'on') {
        const k = Math.min(1, t / 0.5),
          [x, y, z] = spot();
        girl.x = from[0] + (x - from[0]) * k;
        girl.z = from[1] + (z - from[1]) * k;
        girl.lift = Math.max(0.001, (y - girl.y) * k + Math.sin(k * Math.PI) * 0.35);
        if (k >= 1) {
          mode = 'ride';
          spin -= u * 0.7;
          sfx.thud();
          o.splash(wx + Math.sign(u) * HALF, wz, 6, 1.4, 0.1);
        }
        return;
      }
      if (mode === 'ride') {
        const m = inp.move ? inp.move[0] : inp.x || 0;
        v += (m * 1.9 - v) * Math.min(1, dt * 7);
        u += v * dt;
        // at the edge she stops; on over it only when she keeps pushing that way
        if (Math.abs(u) > EDGE) {
          u = Math.sign(u) * EDGE;
          v = 0;
        }
        brink = Math.abs(u) === EDGE && m * u > 0.2 ? brink + dt : 0;
        girl.walking = Math.abs(v) > 0.25;
        girl.view = 'side';
        if (Math.abs(v) > 0.25) girl.face = Math.sign(v);
        stand();
        if (inp.act) leave(0);
        else if (Math.abs(tilt) > TOO_FAR) leave(-Math.sign(tilt), true);
        else if (brink > 0.5) leave(Math.sign(u));
        return;
      }
      if (mode === 'off') {
        const k = Math.min(1, t / 0.55);
        girl.x = from[0] + (to[0] - from[0]) * k;
        girl.z = from[1] + (to[1] - from[1]) * k;
        girl.lift = Math.max(0, (from[2] - girl.y) * (1 - k) + Math.sin(k * Math.PI) * 0.5);
        girl.lean = (girl.lean || 0) * Math.exp(-dt * 6);
        if (k >= 1) {
          mode = null;
          girl.lift = 0;
          girl.lean = 0;
          sfx.splash();
          o.splash(girl.x, girl.z, 14, 2.6, 0.2);
          o.ripple(girl.x, girl.z);
          S.stopPlay();
        }
      }
    }
  };
  S.tap(
    g,
    () => {
      if (S.playing() || mode) return;
      const side = girl.x < wx ? -1 : 1;
      S.walkThen(
        wx + side * (HALF + 0.55),
        wz + 0.25,
        () => {
          if (S.playing() || mode) return;
          mode = 'on';
          t = 0;
          u = side * (HALF - 0.55);
          v = brink = 0;
          rides++;
          from = [girl.x, girl.z];
          toy.look = [wx, wz]; // (from the first frame, or the picture jumps)
          girl.view = 'side';
          girl.face = -side;
          sfx.hop();
          S.play(toy);
        },
        1.2
      );
    },
    'vlot'
  );
  return {
    toy,
    state: () => ({ mode, rides, slides, tilt, u, most, at: [wx, wz] }),
    /** is this spot (the world's measure) clear of it, `m` to spare? (the duck goes round it) */
    clear: (x, z, m) => Math.abs(x - wx) > HALF + m || Math.abs(z - wz) > DEPTH / 2 + m * 0.6,
    step(dt, time) {
      const load = mode === 'ride' ? u : 0;
      // (in small steps, so a slow phone's raft rocks like a fast one's)
      for (let left = Math.min(dt, 0.1); left > 0; left -= 0.01) {
        const h = Math.min(left, 0.01);
        spin += (-SWING * SWING * (tilt + WEIGHT * load) - 2 * CALM * SWING * spin) * h;
        tilt += spin * h;
      }
      most = Math.max(most, Math.abs(tilt));
      g.rotation.z = tilt + Math.sin(time * 1.1) * 0.012;
      g.position.y = o.top + Math.sin(time * 1.5 + 1) * 0.012 - (mode === 'ride' ? 0.03 : 0);
      creak -= dt;
      if (Math.abs(tilt) > 0.24 && creak <= 0 && mode === 'ride') {
        creak = 0.9;
        sfx.swish(1);
        o.splash(wx - Math.sign(tilt) * HALF, wz + 0.2, 5, 1.2, 0.05);
      }
    }
  };
}
