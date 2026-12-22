// A hammock strung between two of the village orchard's trees (Oscar, 2026-12-21, with shaking the fruit trees: the
// orchard "needs some sort of open ended thing"; the hammock is from Claude's list).
//   a tap        she walks up and climbs in: sitting across the sagging cloth facing us, it rocks a little by itself
//   a push       towards us or away, in time with the rocking, swings it higher (as the playground's swing: with her when it goes
//                her way, against her when it does not)
//   too high     over she goes: tipped out onto the grass on that side, with a thud and a hop (the fun of it)
//   a tap        on her, or the jump key: she climbs out in front
// The cloth is strips of striped card along a sag, hung from a line between the two trunks; the whole cloth turns about
// that line as it rocks.
import { THREE, paper } from './kit.js';

/** a and b: the two trees (the set's measure), y the ground */
export function hammock(S, a, b, y) {
  const { girl, sfx } = S,
    TIE = 0.62, // (how high the ropes are tied round the trunks)
    SAG = 0.34, // (how far the middle of the cloth hangs below the line)
    K = 9.8 / 0.5,
    DAMP = 0.35,
    PUSH = 3.2,
    TIP = 1.05;
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    L = Math.hypot(dx, dz),
    ux = dx / L,
    uz = dz / L,
    // (the way it rocks: across the line; px, pz points to the camera's side, south)
    sgn = ux !== 0 ? Math.sign(ux) : -Math.sign(uz),
    px = -uz * sgn,
    pz = ux * sgn,
    mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
    [wx, wz] = S.at(mid);
  const g = new THREE.Group();
  g.position.set(mid[0], y + TIE, mid[1]);
  g.rotation.y = Math.atan2(ux, uz); // (its own z along the line from a to b)
  S.root.add(g);
  const pivot = new THREE.Group();
  pivot.userData.live = true;
  g.add(pivot);
  const Lc = L - 0.75, // (the cloth; the ropes take the rest, to each trunk)
    sag = s => SAG * (1 - ((2 * s) / Lc) ** 2);
  const N = 9;
  for (let i = 0; i < N; i++) {
    const s0 = -Lc / 2 + (Lc * i) / N,
      s1 = s0 + Lc / N,
      y0 = -sag(s0),
      y1 = -sag(s1),
      m = new THREE.Mesh(
        new THREE.BoxGeometry(0.56 - Math.abs(i - (N - 1) / 2) * 0.02, 0.025, Math.hypot(s1 - s0, y1 - y0) + 0.01),
        paper(i % 2 ? '#f6efe2' : '#9ed9cf')
      );
    m.position.set(0, (y0 + y1) / 2, (s0 + s1) / 2);
    m.rotation.x = -Math.atan2(y1 - y0, s1 - s0);
    m.castShadow = m.receiveShadow = true;
    pivot.add(m);
  }
  // the ropes: from the corners of each end of the cloth to its trunk
  for (const s of [-1, 1]) {
    const z0 = s * (Lc / 2),
      z1 = s * (L / 2 - 0.07);
    for (const ox of [-0.22, 0.22]) {
      const l = Math.hypot(z1 - z0, ox),
        r = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, l, 4), paper('#efe8dc'));
      r.position.set(ox / 2, 0, (z0 + z1) / 2);
      r.rotation.x = Math.PI / 2;
      r.rotation.z = Math.atan2(ox, z1 - z0);
      pivot.add(r);
    }
  }
  // nobody walks through it: three little solids along the cloth
  for (const s of [-0.5, 0, 0.5]) S.solid({ x: mid[0] + ux * s * Lc * 0.6, z: mid[1] + uz * s * Lc * 0.6, r: 0.26 });
  let th = 0,
    om = 0,
    mode = null,
    t = 0,
    fall = null,
    tips = 0,
    rides = 0;
  // (the cloth's turn about the line for a swing th: its middle then goes the way the seat does, along p. The group's own
  // x is (uz, -ux) in the world, which is -sgn times p; turned the other way the cloth swung against her. Oscar,
  // 2026-12-22: "the rocking motion ... of the girls is opposite of the hammock itself")
  const turn = a => -sgn * a;
  const seat = () => [wx + px * Math.sin(th) * SAG, wz + pz * Math.sin(th) * SAG, TIE - SAG * Math.cos(th) + 0.03];
  const toy = {
    look: [wx + px * 0.4, wz + pz * 0.4],
    step(dt, inp) {
      t += dt;
      if (mode === 'in') {
        // a hop up into the middle of the cloth
        const k = Math.min(1, t / 0.32),
          [sx, sz, sy] = seat();
        girl.x = sx + px * 0.7 * (1 - k);
        girl.z = sz + pz * 0.7 * (1 - k);
        girl.lift = sy * k + Math.sin(k * Math.PI) * 0.3;
        girl.poseName = k > 0.5 ? 'sit' : null;
        girl.view = 'front';
        if (k >= 1) {
          mode = 'rock';
          om = 0.8;
          sfx.hop();
        }
        return;
      }
      if (mode === 'rock') {
        // a push (on the screen) the way it swings, strongest at the bottom
        const push = inp.x * px + (inp.y || 0) * pz, // (on the screen: right is +x, down is towards the camera, +z)
          drive = push * PUSH * Math.cos(th) ** 2;
        om += (-K * Math.sin(th) * 0.25 - DAMP * om + drive) * dt;
        th += om * dt;
        pivot.rotation.z = turn(th);
        const [sx, sz, sy] = seat();
        girl.x = sx;
        girl.z = sz;
        girl.lift = sy;
        // (sitting across it, facing us, and swinging towards us and away with the cloth. She also leant left and right:
        // Oscar, 2026-12-21, "the girl is actually rotating sort of east-west. It looks very strange")
        girl.lean = 0;
        girl.poseName = 'sit';
        girl.view = 'front';
        if (Math.abs(th) > TIP) return tipOut();
        if (inp.act) climbOut();
        return;
      }
      if (mode === 'out') {
        // tipped out, or climbing out: a little arc down onto the grass
        const k = Math.min(1, t / fall.T);
        girl.x = fall.x0 + (fall.x1 - fall.x0) * k;
        girl.z = fall.z0 + (fall.z1 - fall.z0) * k;
        girl.lift = Math.max(0, fall.y0 * (1 - k) + Math.sin(k * Math.PI) * fall.up);
        girl.lean = fall.spin * k;
        girl.poseName = k < 0.85 ? 'up' : null;
        // (the empty cloth swings back and settles)
        th *= Math.exp(-2.5 * dt);
        pivot.rotation.z = turn(th);
        if (k >= 1) {
          girl.lift = 0;
          girl.lean = 0;
          girl.poseName = null;
          girl.hopV = fall.big ? 2.2 : 1;
          sfx.thud();
          if (fall.big) S.confetti(girl.x, y + 0.15, girl.z, ['#7fa676', '#93b071', '#f6efe2'], 12, undefined, 1.8);
          mode = null;
          S.stopPlay();
        }
      }
    }
  };
  /** out on the side it swung to, a good bit further than climbing out */
  function tipOut() {
    tips++;
    sfx.boing();
    const s = Math.sign(th) || 1,
      x1 = wx + px * s * 1.3,
      z1 = wz + pz * s * 1.3,
      ok = S.heightAt(x1, z1) !== null && S.free(x1, z1, y);
    fall = {
      x0: girl.x,
      z0: girl.z,
      x1: ok ? x1 : wx + px * 0.8,
      z1: ok ? z1 : wz + pz * 0.8,
      y0: girl.lift,
      up: 0.35,
      T: 0.55,
      spin: 0,
      big: true
    };
    mode = 'out';
    t = 0;
  }
  function climbOut() {
    fall = { x0: girl.x, z0: girl.z, x1: wx + px * 0.75, z1: wz + pz * 0.75, y0: girl.lift, up: 0.2, T: 0.35, spin: 0, big: false };
    mode = 'out';
    t = 0;
  }
  const climbIn = () => {
    if (S.playing()) return;
    S.walkThen(
      wx + px * 0.75,
      wz + pz * 0.75,
      () => {
        if (S.playing()) return;
        rides++;
        mode = 'in';
        t = 0;
        S.play(toy);
      },
      1.0
    );
  };
  S.tap(g, climbIn);
  return {
    toy,
    climbIn,
    state: () => ({ mode, th, om, tips, rides, p: [px, pz] }),
    step({ dt }) {
      // (empty, it settles; a breath of wind keeps it from hanging dead still)
      if (mode !== null) return;
      om += (-K * Math.sin(th) * 0.25 - DAMP * om) * dt;
      th += om * dt;
      pivot.rotation.z = turn(th);
    }
  };
}
