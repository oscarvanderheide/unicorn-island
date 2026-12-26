// The ride round the whole fair (docs/islands/regenboog-fair-plan.md, "The ride"): one closed loop of rails, a side track into the sea,
// the boat on wheels, the last hill as a swing. STAND-INS: a tube for the rails, a plain hull. The swing is a small sum with real
// weight in it, so its feel can already be judged.
//   fair.parts.ride = { go(then, again), on(), boat }     `then` runs when they are off it; `again`: later, the ordinary cart, no star
import { THREE, card, paper, whiteEdge } from './kit.js';
import { come } from './sister.js';
import { SPOTS } from './fair.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  mix = (a, b, k) => a + (b - a) * k,
  ease = k => ((k = clamp(k, 0, 1)), k * k * (3 - 2 * k));
// [x, height, z] in the set's measure: from the station south, up onto the wall, over the doors, round the east, back over the hills
const LOOP = [
    [-28.0, 0.7, 14.0],
    [-28.6, 1.5, 17.0],
    [-28.9, 2.7, 20.4],
    [-27.4, 3.5, 24.6],
    [-22.0, 3.7, 27.0],
    [-12.0, 4.4, 27.0],
    [-3.0, 5.9, 27.0],
    [6.0, 4.6, 27.0],
    [15.0, 3.6, 27.0],
    [22.4, 3.2, 23.4],
    [24.0, 2.6, 15.0],
    [22.8, 3.4, 5.6],
    [17.0, 5.6, 1.0],
    [10.0, 3.8, 0.6],
    [2.0, 5.4, 0.6],
    [-6.0, 5.2, 0.8],
    // (the dip, and the last hill)
    [-14.0, 1.6, 1.4],
    [-20.4, 4.6, 1.4],
    [-26.0, 9.0, 1.5],
    [-30.0, 6.0, 4.6],
    [-29.2, 1.6, 9.8]
  ],
  SEA = [
    [-26.0, 9.0, 1.5],
    [-31.0, 7.0, 4.4],
    [-35.0, 2.6, 10.6],
    [-37.0, -0.5, 17.6]
  ];
const DIP = 16,
  TOP = 18;

export function ride(S, fair) {
  const { girl, sfx, root } = S;
  const vec = l => l.map(p => new THREE.Vector3(...p));
  const loop = new THREE.CatmullRomCurve3(vec(LOOP), true, 'centripetal'),
    side = new THREE.CatmullRomCurve3(vec(SEA), false, 'centripetal');
  /* the rails */
  const rails = new THREE.Group();
  for (const [c, n] of [
    [loop, 320],
    [side, 60]
  ]) {
    const m = new THREE.Mesh(new THREE.TubeGeometry(c, n, 0.09, 5, c === loop), paper('#ef6f8e'));
    m.castShadow = true;
    rails.add(m);
  }
  for (let i = 0; i < 60; i++) {
    const p = loop.getPointAt(i / 60);
    // (none on the wall, none in the way from garden to jetty)
    if (p.z > 25.5 || (p.x < -27 && p.z > 16) || p.y < 0.5) continue;
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, p.y, 0.1), paper('#c9a9e0'));
    m.position.set(p.x, p.y / 2, p.z);
    m.castShadow = true;
    rails.add(m);
  }
  const white = fair.twin(rails);
  rails.userData.walkIn = white.userData.walkIn = true;
  root.add(rails, white);
  /* the boat on its wheels */
  const boat = new THREE.Group(),
    hull = [
      [-1.15, 0.62],
      [-0.85, 0.1],
      [0.85, 0.1],
      [1.25, 0.68],
      [0.8, 0.5],
      [-0.8, 0.46]
    ];
  for (const z of [-0.42, 0.42]) {
    const h = card(hull, 0.06, paper('#8fc3e0'), whiteEdge);
    h.position.z = z;
    boat.add(h);
    for (const x of [-0.6, 0.6]) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.06, 14), paper('#f2ca62'));
      w.rotation.x = Math.PI / 2;
      w.position.set(x, 0.1, z * 1.15);
      boat.add(w);
    }
  }
  boat.userData.live = boat.userData.walkIn = true;
  boat.rotation.order = 'YZX';
  boat.visible = false;
  root.add(boat);
  const star = card(
    Array.from({ length: 10 }, (_, i) => {
      const a = Math.PI / 2 + (i * Math.PI) / 5,
        r = i % 2 ? 0.28 : 0.6;
      return [Math.cos(a) * r, Math.sin(a) * r];
    }),
    0.12,
    new THREE.MeshBasicMaterial({ color: '#ffe27a' }),
    whiteEdge
  );
  star.userData.live = true;
  star.visible = false;
  star.position.set(SEA[0][0] - 0.6, SEA[0][1] + 2.0, SEA[0][2]);
  root.add(star);

  /* how far along the loop the dip and the last top are: the lowest and the highest place there */
  const LEN = loop.getLength(),
    SLEN = side.getLength(),
    p = new THREE.Vector3(),
    d = new THREE.Vector3(),
    near = i => {
      let best = 0,
        bd = 1e9;
      for (let k = 0; k <= 900; k++) {
        const q = loop.getPointAt(k / 900),
          e = q.distanceTo(new THREE.Vector3(...LOOP[i]));
        if (e < bd) {
          bd = e;
          best = (k / 900) * LEN;
        }
      }
      return best;
    },
    sHill = near(DIP - 1),
    sDip = near(DIP),
    sTop = near(TOP);
  const seat = s => {
    loop.getPointAt((((s / LEN) % 1) + 1) % 1, p);
    loop.getTangentAt((((s / LEN) % 1) + 1) % 1, d);
  };
  let ph = null,
    t = 0,
    s = 0,
    v = 0,
    idle = 0,
    pushes = 0,
    hands = false,
    again = false,
    over = null,
    riders = [];
  const [ox, oz] = S.at([0, 0]),
    me = {};
  const push = () => {
    if (ph !== 'swing') return;
    idle = 0;
    pushes++;
    // (a push just as it goes forwards helps twice as much)
    // (and each a little more than the last: any tapping gets her over)
    v += (v >= 0 && v < 3 ? 2.6 : v > 0 ? 1.7 : -1.3) * (1 + pushes * 0.07);
    sfx.whoosh();
  };
  const sit = () => {
    riders.forEach(({ f, at, who }) => {
      const a = Math.atan2(-d.z, d.x),
        up = Math.atan2(d.y, Math.hypot(d.x, d.z));
      f.x = ox + p.x + Math.cos(a) * at * Math.cos(up);
      f.z = oz + p.z - Math.sin(a) * at * Math.cos(up);
      f.floatY = f.y = p.y + 0.22 + at * Math.sin(up);
      f.walking = false;
      if (Math.abs(d.x) > 0.2) f.face = Math.sign(d.x);
      f.view = hands && who !== 'uni' ? 'front' : 'side';
      if (who !== 'uni') f.poseName = hands ? 'up' : 'sit';
      f.lean = 0;
    });
    boat.position.copy(p);
    boat.rotation.set(0, Math.atan2(-d.z, d.x), Math.atan2(d.y, Math.hypot(d.x, d.z)));
  };
  const toy = {
    cinema: true,
    rate: 2,
    look: [0, 0],
    shot: { span: 12, tall: 10, rise: 0.3, riseTall: 0.4, ly: 1, fy: 0, fx: 1, fz: 1, lag: 1, min: 3, yaw: 0, dof: 0.15, range: 12 },
    touch() {
      hands = true;
      if (ph === 'swing') push();
      else if (ph === 'top') t = Math.max(t, 4);
      else sfx.cheer();
      const off = () => {
        hands = false;
      };
      return { move() {}, end: off, cancel: off };
    },
    step(dt, inp) {
      t += dt;
      if (inp?.act && !toy.key) {
        if (ph === 'swing') push();
        else if (ph === 'top') t = Math.max(t, 4);
      }
      if (inp?.act) hands = true;
      else if (toy.key) hands = false;
      toy.key = !!inp?.act;
      if (ph === 'round') {
        // up to speed, evenly round, a little slower uphill
        seat(s);
        v += (clamp(7.4 - d.y * 5, 3.5, 10) * ease(t / 2.5) - v) * Math.min(1, dt * 1.5);
        s += v * dt;
        if (s >= sHill) {
          ph = again ? 'home' : 'swing';
          v = 1.2;
          idle = 0;
          pushes = 0;
        }
        seat(s);
      } else if (ph === 'swing') {
        // its own weight, a little friction, and her pushes
        seat(s);
        v += (-6.5 * d.y - 0.05 * v) * dt;
        s += v * dt;
        if (s < sHill) {
          s = sHill;
          v = Math.abs(v) * 0.9;
        }
        idle += dt;
        if (idle > 5) {
          push();
          push();
          sfx.neigh();
        }
        seat(s);
        if (s >= sTop - 0.4) {
          ph = 'top';
          t = 0;
          sfx.chime();
        }
      } else if (ph === 'top') {
        s += (sTop - s) * Math.min(1, dt * 2);
        seat(s);
        if (t > 4) {
          S.starTo('worn');
          star.visible = false;
          S.confetti(ox + star.position.x, star.position.y, oz + star.position.z, ['#ffe27a', '#ffffff'], 30, undefined, 2.4);
          ph = 'drop';
          t = 0;
          s = 0;
          v = 1;
          hands = true;
          sfx.cheer();
        }
      } else if (ph === 'drop') {
        side.getTangentAt(clamp(s / SLEN, 0, 1), d);
        v += (-9 * d.y + 0.6) * dt;
        s += v * dt;
        side.getPointAt(clamp(s / SLEN, 0, 1), p);
        side.getTangentAt(clamp(s / SLEN, 0, 1), d);
        if (s >= SLEN) {
          S.confetti(ox + p.x, 0, oz + p.z, ['#cfeaf0', '#ffffff', '#9fd3e0'], 50, undefined, 4);
          sfx.splash();
          return off();
        }
      } else if (ph === 'home') {
        v += (6 - v) * Math.min(1, dt);
        if (LEN - s < 7) v = Math.max(0.8, Math.min(v, (LEN - s) * 0.9));
        s += v * dt;
        seat(s);
        if (s >= LEN - 0.1) return off();
      }
      sit();
      toy.look = [ox + p.x + clamp(d.x, -1, 1), oz + p.z];
      toy.shot.ly = p.y + (ph === 'top' ? 0.9 : 0.3);
      toy.shot.span = ph === 'swing' ? 15 : ph === 'top' ? 11 : 12.5;
    }
  };
  const off = () => {
    ph = null;
    hands = false;
    boat.visible = false;
    for (const q of riders) {
      q.f.floatY = undefined;
      q.f.poseName = null;
      q.f.finger = q.was;
      q.f.busy = false;
    }
    riders = [];
    const [px, pz] = S.at(SPOTS.platform);
    girl.x = px;
    girl.z = pz;
    girl.y = 0;
    S.cut('off the ride');
    S.stopPlay();
    const f = over;
    over = null;
    f?.();
  };
  fair.parts.ride = {
    boat,
    on: () => ph !== null,
    go(then, more = false) {
      if (ph) return false;
      over = then;
      again = more;
      S.play(toy);
      const z = S.zus();
      if (z) come(S, me, [girl.x + 0.5, girl.z]);
      riders = [
        { who: 'girl', f: girl, at: -0.55 },
        ...(z ? [{ who: 'zus', f: z, at: 0.62 }] : []),
        ...(S.uni && !S.uni.away ? [{ who: 'uni', f: S.uni, at: 0.02 }] : [])
      ];
      for (const q of riders) {
        q.was = q.f.finger;
        q.f.finger = true;
        q.f.busy = true;
      }
      ph = 'round';
      t = s = v = 0;
      hands = false;
      boat.visible = true;
      star.visible = !again;
      seat(0);
      sit();
      sfx.cheer();
      return true;
    }
  };
  return {
    step({ dt }) {
      if (star.visible) star.rotation.y += dt;
      if (!ph) star.visible = false;
    },
    toys: {
      achtbaan: {
        state: () => ({ ph, t: +t.toFixed(1), s: +s.toFixed(1), v: +v.toFixed(1), pushes, len: +LEN.toFixed(0), dip: +sDip.toFixed(0), top: +sTop.toFixed(0) }),
        push
      }
    }
  };
}
