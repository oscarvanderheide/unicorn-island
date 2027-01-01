// The sea beside the fair's boardwalk lights up where it is touched (docs/islands/regenboog-garden.md, "The boardwalk"). Nothing of it stands on the planks.
//   a finger   drawn over the water leaves small flecks of light that go out one by one; a tap is a splash of them. By day they are pale foam
//   the ray    swims after the line. Each time she comes onto the planks it goes by once first, with light behind it: so one sees that the sea can do this
//   a round    a line that closes: a fish leaps out of it, three out of a big one
//   the hand   a paper hand draws a line until somebody has drawn one (kept in the save: gear.seaDrew)
// What floats there is pushed along by the same finger (`onPush`: fair-floats.js).
import { THREE, PAPER } from './kit.js';
import { cutout, piece, ink, line as stripe, eye, E as el, S as curve, C as limb, P } from './cut.js';
import { partCard } from './cardfield.js';
import { fish as drawFish } from './people.js';
import { KID } from './kids.js';

const FLECKS = 1200,
  HALOS = 260,
  // just over the highest crest (paper.js, seaCrest)
  LIE = -0.42,
  LAST = 8,
  GLOW = ['#c9fff0', '#7ff0d6', '#fff3cf'],
  FOAM = ['#ffffff', '#e4f3f2', '#f6efe2'],
  DROPS = ['#cfeaf0', '#f6efe2', '#9ccfda'],
  // the ray's round when she comes, and where it goes when it has had enough
  VISIT = [
    [-66, 9.5],
    [-62.8, 10.6],
    [-60.4, 12.6],
    [-60.2, 14.4],
    [-61.8, 15.2],
    [-62.6, 16.8],
    [-60.4, 17.6],
    [-63.5, 18.2],
    [-68, 15.5]
  ],
  HOME = [-69, 13],
  // the line the hand draws
  SHOW = [
    [-62.8, 12.2],
    [-61.8, 13.5],
    [-60.7, 13.0],
    [-60.7, 14.5],
    [-62.0, 15.1]
  ],
  FISH = [
    ['#d9824a', '#f2a968', '#fbe3b8'],
    ['#d0a03a', '#f0cb62', '#fbf0c4'],
    ['#c96f86', '#eda0b2', '#fae0e4']
  ];
const RAY = {
  w: 170,
  h: 110,
  draw(g) {
    piece(g, '#8f86c9', limb(20, 55, 70, 55, 2.5, 5));
    piece(
      g,
      '#a79fdc',
      curve([
        [60, 55],
        [90, 16],
        [120, 10],
        [130, 34],
        [150, 55],
        [130, 76],
        [120, 100],
        [90, 94]
      ])
    );
    for (const [x, y, r] of [
      [92, 38, 5],
      [102, 56, 6],
      [90, 74, 5],
      [115, 30, 4],
      [115, 80, 4]
    ])
      ink(g, '#d8fff0', el(x, y, r, r * 0.85));
    eye(g, 134, 47, 3.6);
    eye(g, 134, 63, 3.6);
  }
};
/* the hand that shows it: a child's own, from the back, her first finger out, in the sleeve of her dress. Drawn large and shown small (HAND.show wide),
   so it is sharp on a phone. The finger's tip is at HAND.tip */
const HAND = { w: 120, h: 172, show: 38, tip: [43, 12] };
export const drawHand =
  ({ skin, skin2, dress }) =>
  g => {
    const palm = curve([
      [33, 84],
      [52, 80],
      [84, 86],
      [98, 92],
      [95, 110],
      [86, 126],
      [50, 126],
      [34, 112]
    ]);
    // (a card of its own under the fingers, and its colour once more over where they begin)
    piece(g, skin, palm);
    piece(
      g,
      dress,
      P([
        [46, 128],
        [88, 128],
        [97, 164],
        [38, 164]
      ])
    );
    piece(g, '#fbf3e4', limb(46, 130, 88, 130, 6, 6));
    piece(g, skin, limb(37, 104, 18, 80, 11, 7.5));
    for (const [x, y, l, k] of [
      [91, 77, 20, 8],
      [77, 69, 26, 9],
      [61, 65, 30, 9.5]
    ])
      piece(g, skin, limb(x, y, x - 2, y + l, k, k));
    piece(g, skin, limb(43, 20, 43, 84, 7.5, 9.5));
    ink(g, skin, palm);
    ink(g, '#fbe3d8', el(43, 19, 4, 5.5));
    stripe(g, skin2, 2, [
      [39, 46],
      [43, 47.5],
      [47, 46]
    ]);
  };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  ease = k => ((k = clamp(k)), k * k * (3 - 2 * k)),
  rnd = (a, b) => a + Math.random() * (b - a),
  /** a soft round of light on a canvas, for everything here that glows */
  soft = (() => {
    let t = null;
    return () => {
      if (t) return t;
      const c = document.createElement('canvas');
      c.width = c.height = 64;
      const g = c.getContext('2d'),
        q = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      q.addColorStop(0, '#ffffff');
      q.addColorStop(0.35, '#8a8a8a');
      q.addColorStop(1, '#000000');
      g.fillStyle = q;
      g.fillRect(0, 0, 64, 64);
      t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };
  })();
/** the stuff light is made of here: it only ever adds */
export const glowing = (o = {}) =>
  new THREE.MeshBasicMaterial({
    map: soft(),
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
    ...o
  });

export function sealight(S, fair) {
  const { root, girl, sfx } = S,
    [ox, oz] = S.at([0, 0]),
    pushes = [],
    live = m => {
      m.userData.live = m.userData.walkIn = true;
      m.castShadow = m.receiveShadow = false;
      m.visible = false;
      root.add(m);
      return m;
    };
  /* ---------------- the light ---------------- */
  const flecks = live(
      new THREE.InstancedMesh(new THREE.CircleGeometry(1, 7), new THREE.MeshBasicMaterial({ fog: false }), FLECKS)
    ),
    halos = live(new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), glowing(), HALOS)),
    bits = [],
    rounds = [],
    M = new THREE.Matrix4(),
    R = new THREE.Vector3(),
    U = new THREE.Vector3(),
    N = new THREE.Vector3(),
    col = new THREE.Color();
  for (const m of [flecks, halos]) {
    m.frustumCulled = false;
    // (after the sea: kit.js SEA_ORDER)
    m.renderOrder = 4;
    m.setColorAt(0, col);
  }
  /** light in the water at (x, z): `n` flecks within `wide` of it, and `round` how large the glow under them is */
  const shine = (x, z, n = 2, wide = 0.11, round = 0.62) => {
    for (let i = 0; i < n; i++) {
      if (bits.length >= FLECKS) bits.shift();
      const a = Math.random() * 6.283,
        r = wide * Math.sqrt(Math.random()),
        k = Math.floor(Math.random() * 3);
      bits.push({
        x: x + Math.cos(a) * r,
        z: z + Math.sin(a) * r,
        t: 0,
        last: LAST * rnd(0.35, 1),
        s: rnd(0.018, 0.036),
        k,
        a: Math.random() * 6
      });
    }
    if (!round || S.eve() < 0.05) return;
    if (rounds.length >= HALOS) rounds.shift();
    rounds.push({ x, z, t: 0, last: LAST * 0.75, s: round });
  };
  const draw = dt => {
    const eve = S.eve();
    for (const list of [bits, rounds]) {
      let n = 0;
      for (const b of list) if ((b.t += dt) < b.last) list[n++] = b;
      list.length = n;
    }
    flecks.visible = bits.length > 0;
    halos.visible = rounds.length > 0 && eve > 0.05;
    if (flecks.visible) {
      S.camera.matrixWorld.extractBasis(R, U, N);
      bits.forEach((b, i) => {
        const k = b.t / b.last,
          s = b.s * ease(b.t / 0.12) * (1 - k * k) * (1 + 0.18 * Math.sin(b.t * 5 + b.a)),
          y = LIE + 0.02 * Math.sin(b.t * 1.7 + b.a);
        M.makeBasis(R, U, N);
        M.scale(R2.set(s * 1.35, s * 0.85, 1));
        M.setPosition(b.x + 0.03 * Math.sin(b.t * 0.8 + b.a), y, b.z);
        flecks.setMatrixAt(i, M);
        flecks.setColorAt(i, col.set(FOAM[b.k]).lerp(NIGHT[b.k], eve));
      });
      flecks.count = bits.length;
      flecks.instanceMatrix.needsUpdate = flecks.instanceColor.needsUpdate = true;
    }
    if (halos.visible) {
      rounds.forEach((b, i) => {
        const k = b.t / b.last;
        M.makeScale(b.s * 1.5, 1, b.s * 1.5);
        M.setPosition(b.x, LIE - 0.005, b.z);
        halos.setMatrixAt(i, M);
        halos.setColorAt(i, col.set('#2fd0b0').multiplyScalar(0.3 * eve * ease(b.t / 0.15) * (1 - k)));
      });
      halos.count = rounds.length;
      halos.instanceMatrix.needsUpdate = halos.instanceColor.needsUpdate = true;
    }
  };
  const R2 = new THREE.Vector3(),
    NIGHT = GLOW.map(c => new THREE.Color(c));

  /* ---------------- where the finger is on the water ---------------- */
  const here = () => {
    const x = girl.x - ox,
      z = girl.z - oz;
    return (
      S.where() === 'regenboog' &&
      fair.past('ribbon') &&
      x > -62.8 &&
      x < -53.6 &&
      z > 8 &&
      z < 26 &&
      !S.flying() &&
      !S.shared.boat?.taken?.()
    );
  };
  /** the finger's spot on the water (the set's measure), or null: on the planks, on land, too far off */
  const water = (cx, cy) => {
    const { from, to } = S.fingerRay(cx, cy);
    if (to[1] > -0.02) return null;
    let p = null;
    for (const y of [0.05, LIE]) {
      const k = (y - from[1]) / to[1];
      p = [from[0] + to[0] * k, from[2] + to[2] * k];
      if (S.dry(...p)) return null;
    }
    const q = [p[0] - ox, p[1] - oz];
    return q[0] > -74 && q[0] < -54 && q[1] > 2 && q[1] < 34 ? q : null;
  };

  /* ---------------- the line ---------------- */
  let line = null,
    wet = 0;
  const begin = p => {
      line = { at: p, long: 0, pts: [[...p, 0]] };
      shine(...p, 1, 0.1, 1.2);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * 6.283;
        shine(p[0] + Math.cos(a) * 0.3, p[1] + Math.sin(a) * 0.3, 1, 0.1, 0);
      }
      sfx.splash(0.25);
      for (const f of pushes) f(p[0], p[1], 0, 0);
      chase.length = 0;
      chase.push(p);
    },
    /** the line goes on to `p` */
    goOn = p => {
      const [x0, z0] = line.at,
        dx = p[0] - x0,
        dz = p[1] - z0,
        d = Math.hypot(dx, dz);
      if (d < 0.07) return;
      // (the finger went over the planks: a new line on the other side)
      if (d > 3.5) return begin(p);
      const n = Math.min(40, Math.ceil(d / 0.09));
      for (let i = 1; i <= n; i++) shine(x0 + (dx * i) / n, z0 + (dz * i) / n, 3, 0.12, i % 2 ? 0.62 : 0);
      line.at = p;
      line.long += d;
      for (const f of pushes) f(p[0], p[1], dx, dz);
      if (chase.length < 200) chase.push(p);
      closes(p);
      line.pts.push([...p, line.long]);
      if (line.long > 0.9 && !S.gear.seaDrew) S.gear.seaDrew = true;
    },
    /** is it round now? then something leaps out of its middle */
    closes = ([x, z]) => {
      const i = line.pts.findIndex(q => line.long - q[2] > 1.6 && Math.hypot(q[0] - x, q[1] - z) < 0.38);
      if (i < 0) return;
      const ring = line.pts.slice(i);
      let area = 0,
        mx = 0,
        mz = 0;
      ring.forEach(([a, b], k) => {
        const [c, d] = ring[(k + 1) % ring.length];
        area += (a * d - c * b) / 2;
        mx += a / ring.length;
        mz += b / ring.length;
      });
      area = Math.abs(area);
      if (area < 0.3) return;
      line.pts = [];
      leap(mx, mz, area > 3 ? 3 : 1);
    };

  /* ---------------- the fish ---------------- */
  const school = FISH.map(c => {
    const m = live(partCard({ w: 106, h: 62, draw: g => drawFish(g, 55, 33, 1.08, 0, c) }, 0.54, 2));
    m.geometry.translate(0, -0.27, 0);
    return { m, t: -1 };
  });
  let next = 0;
  const leap = (x, z, n) => {
      for (let i = 0; i < n; i++) {
        const q = school[next++ % school.length];
        if (q.t >= 0 && q.t < 1) continue;
        Object.assign(q, {
          t: -0.15 - i * 0.28,
          x: x + (i - (n - 1) / 2) * 0.5,
          z: z + (i % 2) * 0.3,
          s: i % 2 ? -1 : 1,
          up: false
        });
      }
    },
    drops = (x, z) => {
      S.confetti(x + ox, LIE + 0.05, z + oz, DROPS, 6, S.circleGeo, 1.4);
      shine(x, z, 8, 0.28, 1);
    },
    leaping = dt => {
      for (const q of school) {
        if (q.t > 1 || q.t === -1) continue;
        q.t += q.t < 0 ? dt : dt / 0.95;
        q.m.visible = q.t > 0 && q.t < 1;
        if (q.t < 0) continue;
        const k = clamp(q.t),
          x = q.x + q.s * (k - 0.5) * 0.9;
        if (!q.up) {
          q.up = true;
          drops(x, q.z);
          sfx.splash(0.4);
        }
        q.m.position.set(x, LIE - 0.1 + 4 * k * (1 - k) * 1.05, q.z);
        q.m.quaternion.copy(S.camera.quaternion);
        q.m.rotateZ(q.s * (0.95 - 1.9 * k));
        q.m.scale.x = q.s;
        if (q.t >= 1) {
          drops(x, q.z);
          sfx.splash(0.3);
        }
      }
    };

  /* ---------------- the ray ---------------- */
  const ray = live(partCard(RAY, 0.62, 2));
  ray.geometry.translate(0, -0.31, 0);
  const chase = [],
    me = { x: HOME[0], z: HOME[1], a: 0, v: 0, out: 0, t: 0, idle: 0, way: [], lit: 0 };
  const swim = dt => {
    me.t += dt;
    const drawn = chase.length > 0;
    if (drawn) {
      me.way = [];
      me.idle = 0;
    }
    const to = drawn ? chase[0] : me.way[0];
    // (a while round where the line ended, and then home)
    if (!to) {
      if (me.out < 0.01) return void (ray.visible = false);
      me.idle += dt;
      if (me.idle > 4) me.way = [HOME];
    }
    const dx = to ? to[0] - me.x : Math.cos(me.t * 1.1),
      dz = to ? to[1] - me.z : Math.sin(me.t * 1.1),
      d = Math.hypot(dx, dz),
      fast = to ? (drawn ? clamp(1.5 + chase.length * 0.06, 1.5, 3.4) : 1.7) : 0.6;
    me.v += (fast - me.v) * (1 - Math.exp(-dt * 3));
    let turn = Math.atan2(dz, dx) - me.a;
    turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    me.a += clamp(turn, -dt * 4.5, dt * 4.5);
    // (slower in a sharp bend, or it would circle round a spot for ever)
    const v = me.v * (Math.abs(turn) > 1 ? 0.45 : 1);
    me.x += Math.cos(me.a) * v * dt;
    me.z += Math.sin(me.a) * v * dt;
    if (to && d < 0.45) (drawn ? chase : me.way).shift();
    const leaves = !drawn && me.way.length === 1 && me.x < -65;
    me.out = clamp(me.out + (leaves ? -dt : dt) / 0.9);
    if (leaves && me.out === 0) me.way = [];
    if (!drawn && me.way.length && (me.lit -= v * dt) < 0) {
      me.lit = 0.1;
      shine(me.x - Math.cos(me.a) * 0.45, me.z - Math.sin(me.a) * 0.45, 2, 0.13, 0.62);
    }
    ray.visible = me.out > 0.02;
    // (flat in the water, leaned towards us enough to see who it is; which way it goes is turned in that same plane)
    S.camera.matrixWorld.extractBasis(R, U, N);
    const c = Math.cos(me.a),
      s = Math.sin(me.a),
      l = Math.hypot(N.x, N.z) || 1;
    ray.quaternion.copy(S.camera.quaternion);
    ray.rotateX(-0.62);
    ray.rotateZ(Math.atan2((-c * N.x - s * N.z) / l, c * R.x + s * R.z));
    ray.position.set(me.x, LIE + 0.15 - 0.3 * (1 - ease(me.out)), me.z);
    const beat = 1 + 0.13 * Math.sin(me.t * (3 + me.v * 2));
    ray.scale.set(ease(me.out), ease(me.out) * beat, 1);
  };

  /* ---------------- the hand that shows it ---------------- */
  const hand = document.createElement('div');
  hand.id = 'seahand';
  hand.style.cssText =
    'position:fixed;left:0;top:0;width:0;height:0;pointer-events:none;z-index:3;transition:opacity .2s;will-change:transform;opacity:0';
  document.body.append(hand);
  let skin = null,
    since = 0,
    shows = 0,
    away = 99;
  const DRAWS = 2.1,
    /** a spot on the line it draws, k 0 .. 1 */
    along = k => {
      const f = clamp(k) * (SHOW.length - 1),
        i = Math.min(SHOW.length - 2, Math.floor(f)),
        u = f - i,
        P = j => SHOW[clamp(j, 0, SHOW.length - 1)],
        [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
      return [0, 1].map(
        m =>
          0.5 *
          (2 * b[m] +
            (c[m] - a[m]) * u +
            (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * u * u +
            (3 * b[m] - a[m] - 3 * c[m] + d[m]) * u ** 3)
      );
    };
  const teach = (dt, on) => {
    if (!on || S.gear.seaDrew || line || S.playing()) {
      hand.style.opacity = 0;
      since = Math.min(since, 0);
      return;
    }
    since += dt;
    // (three times, and after that only now and then)
    const k = since / DRAWS;
    if (k > 1.15) {
      since = shows++ < 2 ? -3 : -14;
      hand.style.opacity = 0;
      return;
    }
    if (k < 0) return;
    if (skin !== girl.kid) {
      skin = girl.kid;
      const c = cutout(HAND.w, HAND.h, drawHand(KID[skin]), PAPER, 2, 6),
        k = HAND.show / HAND.w;
      c.style.cssText = `position:absolute;left:${-HAND.tip[0] * k}px;top:${-HAND.tip[1] * k}px;width:${HAND.show}px;height:${HAND.h * k}px;filter:drop-shadow(0 2px 2px rgba(40,30,20,.3))`;
      hand.replaceChildren(c);
    }
    const [x, z] = along(ease(k)),
      [sx, sy] = S.onScreen(x + ox, LIE, z + oz);
    hand.style.transform = `translate(${sx}px,${sy}px) rotate(-24deg)`;
    hand.style.opacity = k < 1 && sx > 12 && sx < innerWidth - 60 && sy > 40 && sy < innerHeight - 40 ? 1 : 0;
    if (k > 0.08 && k < 1) shine(x, z, 2, 0.11, 0.62);
  };

  const api = {
    shine,
    /** f(x, z, dx, dz): the finger is on the water at (x, z) and moved by (dx, dz) (the set's measure; 0, 0: a tap) */
    onPush: f => pushes.push(f),
    here,
    /** a finger came down: what it draws with, or null when it is not for the sea (fair-street.js asks, the set's one `screenTap`) */
    finger(cx, cy) {
      if (!here() || S.playing()) return null;
      const p = water(cx, cy);
      if (!p) return null;
      begin(p);
      return {
        move(x, y) {
          const q = water(x, y);
          if (q) line ? goOn(q) : begin(q);
        },
        end: () => (line = null),
        cancel: () => (line = null)
      };
    },
    step(dt) {
      const on = here();
      away = on ? 0 : away + dt;
      // (on the planks again after having been gone for a while)
      if (on && !was && !S.playing()) {
        was = true;
        since = -5.5;
        shows = 0;
        if (me.out < 0.01) {
          [me.x, me.z] = VISIT[0];
          me.a = 0.3;
          me.idle = 0;
          me.way = VISIT.slice(1);
        }
      }
      if (away > 20) was = false;
      if (line && (wet += dt) > 0.5) {
        wet = 0;
        if (line.long > line.heard + 0.4) sfx.splash(0.12);
        line.heard = line.long;
      }
      teach(dt, on);
      if (!on && !bits.length && me.out < 0.01) {
        ray.visible = flecks.visible = halos.visible = false;
        return;
      }
      swim(dt);
      leaping(dt);
      draw(dt);
    },
    toy: {
      state: () => ({
        flecks: bits.length,
        ray: [+me.x.toFixed(1), +me.z.toFixed(1), +me.out.toFixed(2)],
        fish: school.filter(q => q.m.visible).length,
        hand: +hand.style.opacity,
        drew: !!S.gear.seaDrew
      })
    }
  };
  let was = false;
  fair.parts.sealight = api;
  return api;
}
