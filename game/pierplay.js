// More to do on the beach's fishing jetty (Oscar, 2026-12-22: "we can also make the jetty itself more interesting. i think
// pokemon also has long jetties no?"). As there, the long walk over the water is a row of small meetings; these are Claude's:
//   the rod        a fishing rod in a bucket at the jetty's edge. A tap and she takes it and throws the line in. When the float
//                  dips, a tap hauls up whatever took it: a fish that wriggles and jumps back, somebody's old boot, a starfish.
//                  And now and then it is the seal who has hold of it. Too early or too late is only a splash: the float bobs on.
//                  A tap on her, or the stick, and she puts the rod back
//   leaping fish   where she walks, one leaps right over the planks before her, from the sea to the shore's side or back
import { THREE, paper, card, whiteEdge, WATER_Y } from './kit.js';
import { PROPS } from './people.js';
import { ANIMALS2 } from './animals2.js';
import { paperThing, PAIL, ROD, FLOAT as BOB } from './tackle.js';

const SPLASH = ['#8fd0e0', '#f6efe2', '#7fbcc0'],
  ease = k => k * k * (3 - 2 * k),
  lerp = (a, b, k) => a + (b - a) * k;

/** a five-armed paper star, r wide */
const starPts = r =>
  Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2,
      q = i % 2 ? r * 0.5 : r;
    return [Math.cos(a) * q, Math.sin(a) * q];
  });

/** the rod in its bucket at (x, z) on the planks (`y`), at the jetty's far edge (`edge`: its z). She throws the line out to the
 *  north, aslant to the right, where the sea is wide: the float lies in the open above the planks, clear of her (Oscar,
 *  2026-12-23: "to the north there's actually more space. But of course we have to throw in the dobber ... at like an angle,
 *  otherwise we cannot see it") */
export function pierRod(S, x, y, z, edge) {
  const { girl, sfx, root } = S,
    [wx, wz] = S.at([x, z]);
  /* the pail and the rod, both paper (tackle.js); the rod stands in it, behind its front */
  const pail = paperThing(PAIL.w, PAIL.h, g => PAIL.draw(g, '#7DB4C4', '#4F8797'), PAIL.size);
  pail.position.set(x, y - PAIL.foot, z);
  root.add(pail);
  S.solid({ x, z, r: 0.2 });
  const L = 1.75,
    GRIP = 0.18, // (how far up the rod her hands hold it: the middle of the cork)
    TAKE = 0.35, // (how long she takes to lift it out of the pail)
    grip = new THREE.Vector3(),
    rod = new THREE.Group(),
    stick = paperThing(ROD.w, ROD.h, ROD.draw, (L * ROD.h) / ROD.tip, ROD.pivot);
  rod.userData.live = true;
  rod.add(stick);
  root.add(rod);
  // (a finger needs more than a thin stick)
  const pad = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.7, 0.4), new THREE.MeshBasicMaterial({ visible: false }));
  pad.position.y = 0.8;
  rod.add(pad);
  const line = new THREE.Mesh(new THREE.BoxGeometry(0.022, 1, 0.022), paper('#fbf7ee'));
  line.userData.live = true;
  line.visible = false;
  root.add(line);
  const float = paperThing(BOB.w, BOB.h, BOB.draw, BOB.size, BOB.pivot);
  float.userData.live = true;
  float.visible = false;
  root.add(float);
  /* what comes up: cards, one at a time */
  const fish = S.figure('hengel-vis', { ...PROPS.vis, size: 0.46, thing: true }),
    boot = S.figure('hengel-laars', { ...PROPS.laars, size: 0.5, thing: true }),
    pup = S.figure('hengel-zeehond', { ...ANIMALS2.zeehond, size: 0.85, thing: true });
  const star = card(starPts(0.25), 0.05, paper('#e98a5b'), whiteEdge);
  star.userData.live = true;
  star.visible = false;
  root.add(star);
  for (const f of [fish, boot, pup]) {
    f.g.visible = false;
    f.turns = 0;
  }
  const CATCH = ['fish', 'boot', 'fish', 'seal', 'star'];
  let mode = null, // throw | wait | bite | haul | show | seal | back
    t = 0,
    bite = 2,
    n = 0,
    casts = 0,
    got = null,
    bobs = 0,
    swing = 0; // (the rod: 0 upright, 1 held out over the water)
  const home = () => {
    rod.position.set(x - 0.02, y + 0.07, z - 0.03);
    rod.rotation.set(0, 0, -0.16);
    line.visible = float.visible = false;
  };
  home();
  const REST = rod.position.clone();
  let held = 0; // (since she took it)
  const STAND = [wx - 0.62, wz - 0.02],
    [ox, oz] = S.at([0, 0]),
    FLOAT = [x + 2.4, WATER_Y + 0.02, edge - 2.6],
    tip = new THREE.Vector3();
  const tipAt = () => tip.set(0, L, 0).applyEuler(rod.rotation).add(rod.position);
  const stretch = (ax, ay, az, bx, by, bz) => {
    const d = new THREE.Vector3(bx - ax, by - ay, bz - az),
      l = d.length() || 1e-3;
    line.visible = true;
    line.scale.y = l;
    line.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
    line.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.divideScalar(l));
  };
  const hide = () => {
    for (const f of [fish, boot, pup]) f.g.visible = false;
    star.visible = false;
  };
  const place = (px, py, pz, spin = 0) => {
    if (got === 'star') {
      star.visible = true;
      star.position.set(px, py, pz);
      star.rotation.z = spin;
      return;
    }
    const f = got === 'fish' ? fish : got === 'boot' ? boot : pup;
    f.g.visible = true;
    f.x = px + ox;
    f.z = pz + oz;
    f.floatY = f.y = py - (got === 'seal' ? 0 : 0.15);
    f.tilt = spin;
  };
  const splash = (k = 8) => S.confetti(FLOAT[0] + ox, WATER_Y + 0.05, FLOAT[2] + oz, SPLASH, k, S.circleGeo, 1.4);
  const go = (m, secs = 0) => {
    mode = m;
    t = secs;
  };
  const leave = () => {
    hide();
    mode = null;
    home();
    S.stopPlay();
  };
  const toy = {
    // (a tap beside her answers as well as one on her: a small finger aims at the float)
    touch: (_, cx, cy) => {
      const [fx, fy] = S.onScreen(FLOAT[0] + ox, WATER_Y, FLOAT[2] + oz);
      if (Math.hypot(cx - fx, cy - fy) < 90) return tug(), true;
      // (well away from her and the line: she puts the rod back)
      const [hx, hy] = S.onScreen(girl.x, girl.y + 0.7, girl.z);
      if (Math.hypot(cx - fx, cy - fy) > 230 && Math.hypot(cx - hx, cy - hy) > 170 && (mode === 'wait' || mode === 'throw')) return leave(), true;
      return false;
    },
    // (no shot of its own: the jetty's ordinary picture has her, the rod and the float in it)
    step(dt, q) {
      t += dt;
      girl.face = 1;
      girl.view = 'side';
      girl.poseName = 'hold';
      // (her card turned that way at once, not at its next drawing: the hands are read from it)
      girl.mesh.scale.x = 1;
      if (q.act) tug();
      if (Math.abs(q.x || 0) + Math.abs(q.y || 0) > 0.4 && mode !== 'haul' && mode !== 'show') return leave();
      const h = S.hand();
      swing += ((mode === 'throw' ? (t < 0.45 ? -0.35 : 1) : mode === 'haul' ? 0.1 : mode === 'show' ? 0.15 : 1) - swing) * Math.min(1, dt * 9);
      const dip = mode === 'bite' ? 0.12 + 0.07 * Math.sin(t * 24) : mode === 'seal' ? 0.16 : 0;
      rod.rotation.set(-0.3 * Math.max(0, swing), 0, -0.25 - swing * 0.5 - dip);
      // it turns about the grip, so that it stays in her hands however it swings; taking it, it comes up out of the pail
      held += dt;
      grip.set(0, GRIP, 0).applyEuler(rod.rotation);
      // (just behind her card: her hand lies over the cork)
      rod.position.set(h.x - ox - grip.x, h.y - grip.y, h.z - oz - grip.z - 0.04);
      if (held < TAKE) {
        const k = ease(held / TAKE);
        rod.position.lerpVectors(REST, rod.position, k);
        rod.rotation.z = lerp(-0.16, rod.rotation.z, k);
      }
      const p = tipAt();
      girl.lean = mode === 'haul' ? -0.14 : 0;
      float.visible = mode !== 'show' && !(mode === 'throw' && t < 0.5);
      if (mode === 'throw') {
        const k = Math.min(1, Math.max(0, (t - 0.5) / 0.5)),
          fx = lerp(p.x, FLOAT[0], k),
          fy = lerp(p.y, FLOAT[1], k * k) + Math.sin(k * Math.PI) * 0.3,
          fz = lerp(p.z, FLOAT[2], k);
        float.position.set(fx, fy, fz);
        if (t > 0.5) stretch(p.x, p.y, p.z, fx, fy, fz);
        if (k >= 1) {
          sfx.splash(0.5);
          splash(6);
          go('wait');
          bite = 1.5 + ((casts * 7) % 5) * 0.35;
        }
        return;
      }
      if (mode === 'wait' || mode === 'bite') {
        bobs = Math.max(0, bobs - dt);
        const down = mode === 'bite' ? -0.09 - 0.04 * Math.sin(t * 20) : 0.02 * Math.sin(t * 3) - 0.05 * Math.sin(bobs * 20) * bobs;
        float.position.set(FLOAT[0], FLOAT[1] + down, FLOAT[2]);
        stretch(p.x, p.y, p.z, FLOAT[0], FLOAT[1] + down + 0.2, FLOAT[2]);
        if (mode === 'wait' && t > bite) {
          sfx.bubblePop();
          splash(4);
          go('bite');
        } else if (mode === 'bite' && t > 3) {
          // (it lets go: the float comes up again, and in a while the next one)
          sfx.splash(0.3);
          splash(5);
          go('wait');
          bite = 2.2;
        }
        return;
      }
      if (mode === 'haul') {
        const k = ease(Math.min(1, t / 0.7)),
          hx = lerp(FLOAT[0], girl.x - ox + 0.95, k),
          hy = lerp(WATER_Y, y + 1.2, k) + Math.sin(k * Math.PI) * 0.6,
          hz = lerp(FLOAT[2], z + 0.12, k);
        float.position.set(hx, hy + 0.42, hz);
        stretch(p.x, p.y, p.z, hx, hy + 0.2, hz);
        place(hx, hy, hz, Math.sin(t * 18) * 0.35);
        if (k >= 1) {
          sfx.chime();
          S.coins.reward('steiger-hengel', girl.x + 0.5, y + 1.6, girl.z);
          go('show');
        }
        return;
      }
      if (mode === 'show') {
        const hx = girl.x - ox + 0.95,
          hy = y + 1.2;
        if (t < 1.5) {
          stretch(p.x, p.y, p.z, hx, hy + 0.2, z + 0.12);
          place(hx, hy, z + 0.12, Math.sin(t * (got === 'fish' ? 22 : 5)) * (got === 'fish' ? 0.35 : 0.18));
        } else {
          // off the hook, and back over the edge in a high bow
          line.visible = false;
          const k = Math.min(1, (t - 1.5) / 0.75);
          place(lerp(hx, FLOAT[0] + 0.2, k), lerp(hy, WATER_Y - 0.2, k) + Math.sin(k * Math.PI) * 0.75, lerp(z + 0.12, FLOAT[2], k), -k * 5);
          if (k >= 1) {
            hide();
            sfx.splash();
            splash(12);
            leave();
          }
        }
        return;
      }
      if (mode === 'seal') {
        // up he comes with the line in his mouth, claps, and is gone with a great splash
        const up = t < 0.5 ? ease(t / 0.5) : t > 2.6 ? 1 - ease(Math.min(1, (t - 2.6) / 0.4)) : 1;
        got = 'seal';
        place(FLOAT[0] + 0.25, WATER_Y - 0.75 + up * 0.62, FLOAT[2], 0);
        pup.face = -1;
        pup.setFrame(t > 0.7 && t < 2.5 && Math.floor(t / 0.18) % 2 ? 1 : 0);
        stretch(p.x, p.y, p.z, FLOAT[0] + 0.02, WATER_Y + 0.35 * up, FLOAT[2] + 0.06);
        float.position.set(FLOAT[0] - 0.1, WATER_Y + 0.3 * up, FLOAT[2] + 0.06);
        if (t > 3) {
          sfx.splash();
          splash(16);
          girl.hopV = 1.5;
          leave();
        }
      }
    }
  };
  function tug() {
    if (mode === 'wait') {
      bobs = 0.6;
      sfx.splash(0.25);
      splash(3);
    } else if (mode === 'bite') {
      got = CATCH[n++ % CATCH.length];
      splash(12);
      if (got === 'seal') {
        sfx.seal();
        go('seal');
      } else {
        sfx.splash();
        go('haul');
      }
    }
  }
  S.tap(
    rod,
    () => {
      if (S.playing()) return;
      S.walkThen(
        STAND[0],
        STAND[1],
        () => {
          if (S.playing() || mode) return;
          casts++;
          swing = 0;
          sfx.rustle();
          held = 0;
          S.play(toy);
          go('throw');
        },
        0.6
      );
    },
    'hengel'
  );
  return {
    toy,
    state: () => ({ mode, casts, caught: n, got, rod: rod.position.toArray(), tilt: rod.rotation.z, hand: S.hand().toArray(), o: [ox, oz], her: [girl.x, girl.z, girl.face, girl.view, girl.mesh.scale.x] }),
    step() {},
    next: k => (n = k)
  };
}

/** a fish that leaps right over the planks a little before her, now and then while she walks there. `x0`..`x1`: along the
 *  jetty; `z0`, `z1`: the planks' two edges */
export function leapingFish(S, x0, x1, z0, z1, y) {
  const { girl, sfx } = S,
    [ox, oz] = S.at([0, 0]),
    f = S.figure('steiger-springvis', { ...PROPS.vis, size: 0.36, thing: true });
  f.g.visible = false;
  f.turns = 0;
  let t = -1,
    rest = 2.5,
    leaps = 0,
    x = 0,
    dir = 1,
    was = girl.x;
  return {
    state: () => ({ leaps, up: t >= 0 }),
    step({ dt }) {
      const gx = girl.x - ox,
        gz = girl.z - oz,
        v = (girl.x - was) / Math.max(dt, 1e-3);
      was = girl.x;
      if (t < 0) {
        const here = gx > x0 && gx < x1 && gz > z0 && gz < z1 && !S.playing() && !S.flying();
        if (here && Math.abs(v) > 0.6) rest -= dt;
        const at = gx + Math.sign(v) * 2.1;
        if (rest > 0 || !here || at < x0 + 0.5 || at > x1 - 0.5 || Math.abs(v) < 0.6) return;
        t = 0;
        x = at;
        dir = leaps++ % 2 ? -1 : 1;
        rest = 5 + (leaps % 3) * 1.5;
        sfx.fishJump(0.4);
        S.confetti(x + ox, WATER_Y, (dir > 0 ? z0 - 0.5 : z1 + 0.5) + oz, SPLASH, 8, S.circleGeo, 1.6);
        f.face = v > 0 ? 1 : -1;
      }
      t += dt / 1.15;
      const k = Math.min(1, t),
        a = dir > 0 ? z0 - 0.5 : z1 + 0.5,
        b = dir > 0 ? z1 + 0.5 : z0 - 0.5;
      f.g.visible = true;
      f.x = x + ox + f.face * k * 0.5;
      f.z = lerp(a, b, k) + oz;
      f.floatY = f.y = WATER_Y - 0.15 + Math.sin(k * Math.PI) * (1.35 + y - WATER_Y);
      f.tilt = lerp(-0.7, 0.7, k) * -f.face;
      if (t >= 1) {
        t = -1;
        f.g.visible = false;
        sfx.splash(0.4);
        S.confetti(f.x, WATER_Y, f.z, SPLASH, 8, S.circleGeo, 1.6);
      }
    }
  };
}
