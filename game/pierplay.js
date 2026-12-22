// More to do on the beach's fishing jetty (Oscar, 2026-12-22: "we can also make the jetty itself more interesting. i think
// pokemon also has long jetties no?"). As there, the long walk over the water is a row of small meetings; these are Claude's:
//   the rod        a fishing rod in a bucket at the jetty's edge. A tap and she takes it and throws the line in. When the float
//                  dips, a tap hauls up whatever took it: a fish that wriggles and jumps back, somebody's old boot, a starfish.
//                  And now and then it is the seal who has hold of it. Too early or too late is only a splash: the float bobs on.
//                  A tap on her, or the stick, and she puts the rod back
//   loose planks   three of them, each with its own clack; water squirts up between them
//   leaping fish   where she walks, one leaps right over the planks before her, from the sea to the shore's side or back
import { THREE, paper, card, whiteEdge, WATER_Y } from './kit.js';
import { PROPS } from './people.js';
import { ANIMALS2 } from './animals2.js';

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

/** the rod in its bucket at (x, z) on the planks (`y`), the open water in front of it (towards the camera). `edge`: the z of
 *  the planks' edge there */
export function pierRod(S, x, y, z, edge) {
  const { girl, sfx, root } = S,
    [wx, wz] = S.at([x, z]),
    [, wedge] = S.at([x, edge]);
  /* the bucket, and the rod: a long thin stick, thinner towards its tip, with a cork grip */
  const pail = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.3, 9), paper('#6fa8b8', { extra: { flatShading: true } }));
  pail.position.set(x, y + 0.15, z);
  pail.castShadow = true;
  root.add(pail);
  S.solid({ x, z, r: 0.2 });
  const rod = new THREE.Group();
  rod.userData.live = true;
  root.add(rod);
  const L = 1.75;
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.03, L, 6), paper('#c98f4e')),
    grip = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.043, 0.3, 7), paper('#e6c9a0')),
    reel = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 9), paper('#d9534f'));
  stick.position.y = L / 2;
  grip.position.y = 0.15;
  reel.position.set(0, 0.36, 0.05);
  reel.rotation.x = Math.PI / 2;
  for (const m of [stick, grip, reel]) {
    m.castShadow = true;
    rod.add(m);
  }
  // (a finger needs more than a thin stick)
  const pad = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.7, 0.4), new THREE.MeshBasicMaterial({ visible: false }));
  pad.position.y = 0.8;
  rod.add(pad);
  const line = new THREE.Mesh(new THREE.BoxGeometry(0.014, 1, 0.014), paper('#fbf7ee'));
  line.userData.live = true;
  line.visible = false;
  root.add(line);
  const float = new THREE.Group();
  float.userData.live = true;
  for (const [c, h, dy] of [
    ['#d9534f', 0.09, 0.05],
    ['#fbf5ea', 0.07, -0.03]
  ]) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, h, 8), paper(c));
    m.position.y = dy;
    float.add(m);
  }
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
    rod.position.set(x + 0.02, y + 0.06, z);
    rod.rotation.set(0.12, 0, -0.2);
    line.visible = float.visible = false;
  };
  home();
  const STAND = [wx - 0.62, wz - 0.02],
    [ox, oz] = S.at([0, 0]),
    FLOAT = [x + 1.35, WATER_Y + 0.02, edge + 0.95],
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
    look: [wx + 0.4, wedge],
    shot: { span: 7.4, tall: 6, rise: 0.42, riseTall: 0.5, ly: -0.12, min: 4, fy: 1 },
    step(dt, q) {
      t += dt;
      girl.face = 1;
      girl.view = 'side';
      girl.poseName = 'hold';
      if (q.act) tug();
      if (Math.abs(q.x || 0) + Math.abs(q.y || 0) > 0.4 && mode !== 'haul' && mode !== 'show') return leave();
      const h = S.hand();
      swing += ((mode === 'throw' ? (t < 0.45 ? -0.35 : 1) : mode === 'haul' ? 0.1 : mode === 'show' ? 0.15 : 1) - swing) * Math.min(1, dt * 9);
      rod.position.set(h.x - ox + 0.03, h.y - 0.22, h.z - oz + 0.07);
      const dip = mode === 'bite' ? 0.12 + 0.07 * Math.sin(t * 24) : mode === 'seal' ? 0.16 : 0;
      rod.rotation.set(0.35 * Math.max(0, swing), 0, -0.25 - swing * 0.62 - dip);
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
        stretch(p.x, p.y, p.z, FLOAT[0], FLOAT[1] + down + 0.08, FLOAT[2]);
        if (mode === 'wait' && t > bite) {
          sfx.click();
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
          hy = lerp(WATER_Y, y + 0.95, k) + Math.sin(k * Math.PI) * 0.7,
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
          hy = y + 0.95;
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
        sfx.bark();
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
          S.play(toy);
          go('throw');
        },
        0.6
      );
    },
    'hengel'
  );
  return { toy, state: () => ({ mode, casts, caught: n, got }), step() {}, next: k => (n = k) };
}

/** loose planks across the way: `at` [[x, z, across, along], ...] each a board on the deck (height y) that clacks and dips when
 *  she steps on it, with drops up through the gap */
export function loosePlanks(S, y, at) {
  const { girl, sfx, root } = S,
    [ox, oz] = S.at([0, 0]);
  const boards = at.map(([x, z, across, along], i) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(along, 0.07, across), paper(['#b88a56', '#d8b684', '#ad7f4e'][i % 3]));
    m.userData.live = true;
    m.castShadow = m.receiveShadow = true;
    m.position.set(x, y + 0.02, z);
    root.add(m);
    return { m, x, z, hx: along / 2 + 0.1, hz: across / 2, t: 9, on: false };
  });
  let clacks = 0;
  return {
    state: () => ({ clacks }),
    step({ dt }) {
      boards.forEach((b, i) => {
        const on =
          !S.flying() && !S.playing() && Math.abs(girl.x - ox - b.x) < b.hx && Math.abs(girl.z - oz - b.z) < b.hz && Math.abs((girl.y || 0) - y) < 0.3;
        if (on && !b.on) {
          b.t = 0;
          clacks++;
          sfx.note([392, 523.3, 659.3][i % 3]);
          sfx.click();
          const side = girl.z - oz > b.z ? -1 : 1;
          b.side = side;
          S.confetti(b.x + ox, y + 0.08, b.z + oz + side * b.hz * 0.7, SPLASH, 7, S.circleGeo, 2);
        }
        b.on = on;
        b.t += dt;
        const k = Math.exp(-b.t * 5) * Math.cos(b.t * 17);
        b.m.rotation.x = b.t < 1.4 ? (b.side || 1) * 0.12 * k : 0;
        b.m.position.y = y + 0.02 + (b.t < 1.4 ? 0.03 * k : 0);
      });
    }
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
        sfx.splash(0.4);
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
