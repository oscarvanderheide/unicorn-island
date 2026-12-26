// The seals of the bathing bay, on their own flat rock out in the east. What they look like is in sealcards.js, how they move in
// sealmoves.js; here is what they do.
//   on the rock     each has its own way of lying about: the big one sleeps and scratches, the middle one lies like a banana, tail
//                   up, the little one keeps an eye on everybody. Now and then one goes for a swim by itself
//   a tap on one    it barks, wriggles to the edge like a caterpillar and slides in, head first. Its dark shape under the water
//                   comes to her, and up it pops beside her to have a look. From then on it swims with her. Each brings only itself
//   with her        they swim along, leaping out of the water when she is quick; when she stays they roll over, float on their back
//                   and pop up to look
//   a tap in the    it dives, its shape goes under her, and out it comes in a leap right over her. The big one goes high, and whoever
//   water           is there does it after him; the middle one turns like a corkscrew; the little one lands flat on its tummy. Close
//                   to the hoop they go through that instead. A tap while it is in the air: head over heels
// Out of the water with her, or after a good while without a tap, they go home and heave themselves back onto the rock.
// Nothing is counted, nothing can be missed, and they leave the beach balls alone: those are for the girls.
// `o`: { rock [x, z], hoop [x, z] (the set's measure), top (the water's top), splash, ripple, inWater(), W([x, z]),
//        room(x, z) (how far inside the bay, the set's measure), shore(x) (the sand's south edge), busy() (who else is in the water) }
import { THREE, paper, slab, whiteEdge } from './kit.js';
import { sealCard, COATS, F, H, GROUND, NAMES } from './sealcards.js';
import * as M from './sealmoves.js';

const WHO = ['a', 'b', 'c'],
  // where each lies on the rock (from its middle), which way it lies, and so over which edge it goes
  PERCH = [
    [-0.72, -0.62, -1],
    [0.86, 0.08, 1],
    [-0.6, 0.76, -1]
  ],
  HALF = [1.95, 1.2], // (the rock)
  // where each likes to swim: ahead of her or behind, and on which side of her
  SLOT = [
    [-1.3, -0.95],
    [1.8, -0.45],
    [-1.05, 1.2]
  ],
  FAST = 3.1,
  STAY = 75, // (seconds without a tap, and they go home)
  WAIT = 9; // (seconds they look out for her once she is out of the water)

const oval = (cx, cz, a, b, turn = 0) =>
  [...Array(11)].map((_, i) => {
    const t = (i / 11) * Math.PI * 2 + turn,
      k = 1 + (i % 3 === 0 ? 0.07 : i % 3 === 1 ? -0.05 : 0);
    return [cx + Math.cos(t) * a * k, cz + Math.sin(t) * b * k];
  });
/** the rock's edge as it is drawn, for a rock at (x, z); `px`, `pz`: that much further out to either side, and before and behind */
export const rockEdge = ([x, z], px = 0, pz = px) => oval(x, z, HALF[0] + px, HALF[1] + pz);

export function sealPlay(S, o) {
  const { girl } = S,
    [rx, rz] = o.rock,
    TOP = o.top,
    ROCK = TOP + 0.3,
    [ox, oz] = o.W([0, 0]),
    // (they go on playing while she is away: on another island, or far down the beach, she does not hear them)
    sfx = new Proxy(S.sfx, { get: (all, name) => (S.audible(ox + rx, oz + rz, 24) ? all[name] : () => {}) }),
    hoop = o.W(o.hoop);
  /* ---------------- the rock: two flat layers of grey card ---------------- */
  const stone = [
    slab(rockEdge(o.rock), TOP + 0.16, 0.3, paper('#a9adb3'), paper('#8a8e97')),
    slab(oval(rx + 0.03, rz - 0.04, HALF[0] - 0.2, HALF[1] - 0.2, 0.3), ROCK, 0.14, paper('#c3c5c6'), paper('#a9adb3'))
  ];
  for (const m of stone) S.root.add(m);

  /* ---------------- what shows of one that is under: its dark shape, seen from above ---------------- */
  const shapeMat = paper('#74b4b8');
  const shadowOf = size => {
    const g = new THREE.Group(),
      k = size * 0.55,
      body = slab(
        [
          [-0.62, -0.05],
          [-0.3, -0.13],
          [0.1, -0.19],
          [0.38, -0.15],
          [0.6, -0.09],
          [0.72, 0],
          [0.6, 0.09],
          [0.38, 0.15],
          [0.1, 0.19],
          [-0.3, 0.13],
          [-0.62, 0.05]
        ].map(([x, z]) => [x * k * 1.6, z * k * 1.6]),
        0,
        0.004,
        shapeMat,
        shapeMat
      ),
      tail = slab(
        [
          [0.04, -0.05],
          [-0.24, -0.17],
          [-0.3, -0.08],
          [-0.2, 0],
          [-0.3, 0.08],
          [-0.24, 0.17],
          [0.04, 0.05]
        ].map(([x, z]) => [x * k * 1.6, z * k * 1.6]),
        0,
        0.004,
        shapeMat,
        shapeMat
      ),
      fins = [-1, 1].map(q =>
        slab(
          [
            [0.24, q * 0.12],
            [0.12, q * 0.34],
            [0.0, q * 0.36],
            [0.08, q * 0.12]
          ].map(([x, z]) => [x * k * 1.6, z * k * 1.6]),
          0,
          0.004,
          shapeMat,
          shapeMat
        )
      );
    tail.position.x = -0.6 * k * 1.6;
    for (const m of [body, tail, ...fins]) {
      m.castShadow = m.receiveShadow = false;
      g.add(m);
    }
    g.userData.live = true;
    g.userData.walkIn = true;
    g.position.y = TOP + 0.018;
    g.visible = false;
    S.root.add(g);
    return { g, tail };
  };
  // the white edge where it sticks out of the water
  const foamOf = () => {
    const n = 26,
      ring = (r, turn = 1) =>
        [...Array(n)].map((_, i) => {
          const a = (i / n) * Math.PI * 2 * turn,
            w = 1 + 0.05 * Math.sin(a * 5 + 1);
          return [Math.cos(a) * r * w, Math.sin(a) * r * w];
        }),
      m = slab(ring(1), 0, 0.004, paper('#eaf7f4'), whiteEdge, [ring(0.86, -1)]);
    m.castShadow = false;
    m.userData.live = true;
    m.userData.walkIn = true;
    m.position.y = TOP + 0.024;
    m.visible = false;
    S.root.add(m);
    return m;
  };

  /* ---------------- the three ---------------- */
  const seals = WHO.map((who, i) => {
    const f = S.figure('zeehondje' + (i ? i + 1 : ''), sealCard(who)),
      [px, pz, face] = PERCH[i],
      home = o.W([rx + px, rz + pz]);
    // (it turns about the middle of its body)
    f.sink = -f.H / 2;
    f.mesh.position.y = -f.H / 2;
    f.noAside = true;
    f.reach = 0.07;
    f.face = face;
    const s = {
      f,
      i,
      who,
      home,
      side: face,
      size: COATS[who].size,
      dry: ROCK + 0.01 - (1 - GROUND / H) * COATS[who].size, // (the foot of its card on the rock)
      lies: M.liesAt(who, ROCK - TOP),
      x: home[0],
      z: home[1],
      vx: 0,
      vz: 0,
      mode: 'rest',
      t: 0,
      clock: i * 3.1,
      frame: F.lie,
      turn: 0,
      want: null,
      act: null,
      shape: shadowOf(COATS[who].size),
      foam: foamOf(),
      heading: 0,
      leaps: 0,
      homes: 0
    };
    f.act = () => {
      f.setFrame(s.frame);
      f.tilt = s.turn;
    };
    return s;
  });

  let clock = 0,
    lastTap = -99,
    outFor = 0,
    met = false, // (has she been in the water since she last tapped one? Till then they wait for her)
    still = 0,
    speed = 0,
    was = [girl.x, girl.z],
    ahead = 1,
    alone = 14; // (when one goes for a swim by itself)

  const lerp = (a, b, k) => a + (b - a) * k,
    set = (x, z) => [x - ox, z - oz],
    clearRock = (x, z, pad = 0.3) => Math.hypot((x - ox - rx) / (HALF[0] + pad), (z - oz - rz) / (HALF[1] + pad)) > 1,
    /** deep enough and free for a seal to swim */
    deep = (x, z) => {
      const [lx, lz] = set(x, z);
      return o.room(lx, lz) > 0.7 && lz > o.shore(lx) + 2.3 && clearRock(x, z, 0.75);
    },
    /** the nearest such place to (x, z), looking towards the middle of the bay */
    into = (x, z) => {
      const mid = o.W([Math.max(-4, Math.min(8.4, x - ox)), 13.2]);
      for (let k = 0; k <= 1; k += 0.05) {
        const p = [lerp(x, mid[0], k), lerp(z, mid[1], k)];
        if (deep(...p)) return p;
      }
      return mid;
    },
    far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const go = (s, mode, more = {}) => {
    s.mode = mode;
    s.t = 0;
    Object.assign(s, more);
  };
  /** its card in the water: the middle of the body `y` above it */
  const wet = (s, m) => {
    s.f.floatY = s.f.y = TOP + m.y - s.size / 2;
    s.frame = m.f;
    s.turn = m.turn || 0;
  };
  const dryOn = (s, f) => {
    s.f.floatY = s.f.y = s.dry;
    s.frame = f;
    s.turn = 0;
  };
  const bark = s => {
    if (clock - (s.barked ?? -9) < 0.5) return;
    s.barked = clock;
    sfx.sealPup();
  };
  const wash = (s, big = 1, dx = 0) => {
    sfx.splash();
    o.splash(s.x + dx, s.z, Math.round(12 * big), 1.7 + 0.7 * big, 0.12);
    o.ripple(s.x + dx, s.z);
  };
  /** the way it faces changes only while it is under water, or as it turns to us on the rock */
  const facing = (s, dx) => {
    if (Math.abs(dx) > 0.05) s.f.face = Math.sign(dx);
  };

  /* ---------------- being tapped ---------------- */
  const withHer = s => !['rest', 'turn', 'home', 'haul', 'up'].includes(s.mode) && !s.leaving;
  const ask = s => {
    lastTap = clock;
    met = false;
    outFor = 0;
    if (['rest', 'turn', 'up'].includes(s.mode)) {
      // off the rock with it, and she goes to meet it (when she is in the water by the rock already, it comes to her)
      bark(s);
      go(s, 'off', { leaving: false, wander: 0 });
      if (!S.playing() && !(o.inWater() && Math.hypot(girl.x - ox - rx, girl.z - oz - rz) < 5.5))
        S.walkThen(...o.W([rx - 3.4, rz - 0.6]), () => {}, 0.6);
      return;
    }
    s.leaving = false;
    s.wander = 0;
    if (s.mode === 'leap') {
      // in the air already: head over heels, if there is still time for it
      const left = s.path.in - s.t;
      if (!s.flip && left > 0.42 && s.t > s.path.out) {
        s.flip = [s.t, left - 0.08];
        sfx.whoosh();
      }
      return;
    }
    if (['off', 'slide', 'trick', 'home', 'haul'].includes(s.mode)) {
      s.f.hopV = 0;
      if (s.mode === 'home') go(s, 'under', { goal: null });
      return bark(s);
    }
    trick(s);
    // the big one leads: whoever swims with her does it after him
    if (!s.i)
      seals.slice(1).forEach((q, n) => {
        if (['swim', 'under', 'peek', 'roll', 'float', 'porp', 'dip'].includes(q.mode) && withHer(q))
          q.after = 0.45 * (n + 1);
      });
  };
  const trick = s => {
    bark(s);
    s.after = 0;
    go(s, 'trick', { shown: s.mode !== 'under', sub: 0 });
  };
  for (const s of seals) s.f.onTap = () => ask(s);
  for (const m of stone) S.tap(m, () => ask(seals.find(s => s.mode === 'rest') || seals[0]));

  /** where the leap goes: through the hoop when that is close, else over her, else just up and over where it is */
  const plan = s => {
    const p = [s.x, s.z],
      her = [girl.x, girl.z],
      big = s.i === 0;
    if (far(p, hoop) < 4 || (far(her, hoop) < 2.2 && far(p, her) < 5)) {
      const d = s.i === 2 ? 2.2 : 2.7,
        dir = Math.sign(hoop[0] - s.x) || 1;
      return { a: [hoop[0] - (dir * d) / 2, hoop[1]], dir, d, h: 0.6, g: 7.5, hoop: true };
    }
    const near = far(p, her) < 6 && (o.inWater() || o.boards() || (S.playing() && deep(...her))),
      lift = girl.lift > 0.1 ? 0.55 : 0,
      d = s.i === 2 ? 2.3 : 3.1,
      h = (big ? 1.45 : s.i === 1 ? 1.25 : 1.02) + lift,
      g = big ? 8.6 : 8.2;
    if (near) {
      // (she stands on the paddle board: right behind it, clear of its nose and tail)
      const back = (o.boards() ? -1.3 : -0.32) - 0.22 * s.i;
      for (const dir of [Math.sign(her[0] - s.x) || 1, -(Math.sign(her[0] - s.x) || 1)]) {
        const a = [her[0] - (dir * d) / 2, her[1] + back];
        if (deep(...a) && deep(a[0] + dir * d, a[1]))
          return { a, dir, d, h, g, over: true, how: s.i === 1 ? 'spin' : s.i === 2 ? 'flop' : null };
      }
    }
    for (const dir of [s.f.face, -s.f.face])
      for (const dz of [0, 0.8, -0.8]) {
        const a = [s.x + dir * 0.6, s.z + dz];
        if (deep(...a) && deep(a[0] + dir * 2.2, a[1]))
          return { a, dir, d: 2.2, h: h - 0.3, g, how: s.i === 1 ? 'spin' : s.i === 2 ? 'flop' : null };
      }
    return null;
  };

  /* ---------------- swimming ---------------- */
  /** under the water towards `goal`, round the rock if that lies between. True when it is there */
  const dart = (s, goal, v, dt) => {
    let [gx, gz] = goal;
    for (let k = 0.15; k < 1; k += 0.15)
      if (!clearRock(lerp(s.x, gx, k), lerp(s.z, gz, k), 0.35)) {
        // (round the side that is nearer)
        const c = o.W([rx, rz]),
          n = c[1] - HALF[1] - 0.9,
          t = c[1] + HALF[1] + 0.9,
          zz = Math.abs(s.z - n) + Math.abs(gz - n) < Math.abs(s.z - t) + Math.abs(gz - t) ? n : t;
        if (Math.abs(s.z - zz) > 0.25) [gx, gz] = [c[0] + (Math.sign(s.x - c[0]) || 1) * (HALF[0] + 0.9), zz];
        else gz = zz;
        break;
      }
    const dx = gx - s.x,
      dz = gz - s.z,
      d = Math.hypot(dx, dz) || 1,
      want = Math.min(v, d * 5),
      k = Math.min(1, dt * 7);
    s.vx += ((dx / d) * want - s.vx) * k;
    s.vz += ((dz / d) * want - s.vz) * k;
    s.x += s.vx * dt;
    s.z += s.vz * dt;
    if (Math.hypot(s.vx, s.vz) > 0.3) {
      const h = Math.atan2(-s.vz, s.vx);
      s.heading += Math.atan2(Math.sin(h - s.heading), Math.cos(h - s.heading)) * Math.min(1, dt * 9);
    }
    return far([s.x, s.z], goal) < 0.22;
  };
  /** where it wants to swim: its own place by her, kept off everybody else in the water */
  const place = s => {
    let [gx, gz] = [girl.x + SLOT[s.i][0] * ahead, girl.z + SLOT[s.i][1]];
    gx += Math.cos(clock * 0.5 + s.i * 2.1) * 0.35;
    gz += Math.sin(clock * 0.7 + s.i * 2.1) * 0.12;
    for (const f of [...o.busy(), { x: hoop[0], z: hoop[1] }]) {
      const dx = gx - f.x,
        dz = (gz - f.z) * 1.6,
        d = Math.hypot(dx, dz);
      if (d < 1.15) {
        gx += (d > 0.01 ? dx / d : 1) * (1.15 - d);
        gz += ((d > 0.01 ? dz / d : 0) * (1.15 - d)) / 1.6;
      }
    }
    return into(gx, gz);
  };
  /** somewhere to look round when one swims by itself: open water before the rock */
  const roam = () => into(...o.W([rx - 3 - 1.8 * Math.random(), rz - 2 + 2.6 * Math.random()]));
  const look = s => facing(s, girl.x - s.x);
  /** come up here */
  const surface = s =>
    go(s, 'peek', { secs: 1.8 + ((s.i * 7 + Math.floor(clock)) % 3) * 0.5, vx: 0, vz: 0, faced: false });

  const stepSwim = (s, dt, goal) => {
    // at the top of the water, towards its place. Under it goes when that lies behind it, or far off
    const dx = goal[0] - s.x,
      dz = goal[1] - s.z,
      d = Math.hypot(dx, dz),
      v = Math.min(2.7, d * 1.5);
    if ((dx * s.f.face < -0.45 && s.t > 0.4) || d > 4.2) return go(s, 'dip');
    if (d > 1.7 && Math.abs(dx) > d * 0.6 && s.t > 0.35) {
      // she is quick, or far ahead: out of the water and in again
      const l = M.leap({ d: 1.75, h: s.i === 2 ? 0.26 : 0.32, down: 0.36, g: 7 }),
        dir = Math.sign(dx);
      if (deep(s.x + dir * 1.75, s.z + (dz / Math.abs(dx)) * 1.75))
        return go(s, 'porp', {
          path: l,
          from: [s.x, s.z],
          dir,
          slant: Math.max(-0.5, Math.min(0.5, dz / Math.abs(dx))),
          wet0: false
        });
    }
    const k = Math.min(1, dt * 3);
    s.vx += ((d > 0.02 ? (dx / d) * v : 0) - s.vx) * k;
    s.vz += ((d > 0.02 ? (dz / d) * v : 0) - s.vz) * k;
    s.x += s.vx * dt;
    s.z += s.vz * dt;
    wet(s, M.cruise(s.t + s.i));
  };

  /* ---------------- on the rock ---------------- */
  // [drawing, seconds] one after the other, round and round
  const LIE = [
    [
      ['sleep', 5.5],
      ['lie', 0.5],
      ...Array(4)
        .fill([
          ['itch0', 0.17],
          ['itch1', 0.17]
        ])
        .flat(),
      ['itch0', 0.6],
      ['lie', 1.2],
      ['bark', 0.8],
      ['lie', 0.7],
      ['sleep', 6]
    ],
    [
      ['curl0', 2.2],
      ['curl1', 0.35],
      ['curl0', 0.35],
      ['curl1', 0.35],
      ['curl0', 2.6],
      ['alert', 1.8],
      ['front', 1.2],
      ['alert', 0.5],
      ['curl0', 1.6]
    ],
    [
      ['alert', 1.8],
      ['front', 1.6],
      ['front1', 0.17],
      ['front', 0.9],
      ['curl0', 1.2],
      ['curl1', 0.3],
      ['curl0', 0.6],
      ['lie', 2.4],
      ['alert', 1.1]
    ]
  ].map(row => ({ row, sum: row.reduce((n, q) => n + q[1], 0) }));
  const lying = s => {
    const { row, sum } = LIE[s.i];
    let k = s.clock % sum;
    for (const [n, secs] of row) {
      if (k < secs) return F[n];
      k -= secs;
    }
    return F.lie;
  };
  const edge = s => o.W([rx + s.side * (HALF[0] - 0.55), 0])[0];

  /* ---------------- moment by moment ---------------- */
  const stepSeal = (s, dt) => {
    s.t += dt;
    s.clock += dt;
    const f = s.f;
    if (s.after > 0 && (s.after -= dt) <= 0 && withHer(s)) trick(s);
    let shape = false,
      foam = 0;
    if (s.mode === 'rest') dryOn(s, lying(s));
    else if (s.mode === 'off') {
      // a bark with its head up, then over the rock like a caterpillar
      const T = 0.45,
        e = edge(s);
      f.face = s.side;
      if (s.t < T) dryOn(s, F.bark);
      else {
        const w = M.wriggle(s.who, s.t - T);
        s.x = s.home[0] + s.side * w.x;
        dryOn(s, w.f);
        if (w.land && s.thump !== w.n) {
          s.thump = w.n;
          sfx.thud();
        }
        // (over the edge as it comes down on its chest: two goes and it is there)
        if (w.f === F.flop && (w.n > 0 || (s.x - e) * s.side > -0.25))
          go(s, 'slide', { from: [s.x, s.z], thump: null, wet0: false });
      }
    } else if (s.mode === 'slide') {
      const m = M.slide(s.t, s.lies);
      s.x = s.from[0] + s.side * m.x;
      wet(s, m);
      if (!s.wet0 && s.t > M.SLIDE * 0.62) {
        s.wet0 = true;
        wash(s, 1.2, s.side * 0.5);
      }
      if (s.t >= M.SLIDE) go(s, 'under', { goal: null, vx: s.side * 2.4, vz: 0, came: true });
    } else if (s.mode === 'under') {
      // only its dark shape goes through the water
      wet(s, { y: -0.85, f: F.glide });
      shape = true;
      const goal = s.leaving ? s.goal : (s.goal = s.wander > 0 ? s.roam : place(s)),
        there = dart(s, goal, s.leaving ? FAST * 0.8 : FAST * 1.25 + 0.6 * Math.max(0, far([s.x, s.z], goal) - 2), dt);
      if (s.leaving && there) go(s, 'haul', { from: [s.x, s.z] });
      else if (s.wander > 0 && there) surface(s);
      else if (!s.leaving && (there || (far([s.x, s.z], goal) < 0.4 && s.t > 0.4))) {
        look(s);
        if (speed > 0.7) go(s, 'swim', { vx: s.vx * 0.5, vz: 0 });
        else surface(s);
      }
    } else if (s.mode === 'peek') {
      if (!s.faced) {
        s.faced = true;
        look(s);
        o.ripple(s.x, s.z);
        sfx.blub();
        if (s.came) {
          s.came = false;
          bark(s);
        }
      }
      wet(s, M.peek(s.t, s.secs, false, true));
      foam = s.t > 0.2 && s.t < s.secs - 0.25 ? 0.3 : 0;
      if (s.t >= s.secs) go(s, 'under', { goal: null, roam: s.wander > 0 ? roam() : null });
      // (she is off again: after her)
      else if (speed > 0.9 && s.t > 0.8 && s.t < s.secs - 0.4 && !s.wander) s.t = s.secs - 0.4;
    } else if (s.mode === 'swim') {
      const goal = s.wander > 0 ? s.roam : place(s);
      stepSwim(s, dt, goal);
      foam = 0.62;
      if (s.mode === 'swim' && still > 1.1 && s.t > 0.8 + s.i * 0.5) {
        // she stays where she is: each something else
        const n = (s.idle = (s.idle || s.i) + 1) % 3;
        if (n === 0) go(s, 'dip');
        else go(s, n === 1 ? 'roll' : 'float', { secs: 3 + s.i * 0.6 });
      }
    } else if (s.mode === 'roll') {
      s.x += f.face * 0.45 * dt;
      wet(s, M.roll(s.t));
      foam = 0.66;
      if (s.t >= M.ROLLS) go(s, 'swim', { vx: 0, vz: 0 });
    } else if (s.mode === 'float') {
      wet(s, M.float(s.t));
      foam = 0.66;
      if (s.t > s.secs || (speed > 0.9 && s.t > 0.5)) go(s, 'swim', { vx: 0, vz: 0 });
    } else if (s.mode === 'dip') {
      const m = M.dip(s.t);
      s.x += f.face * (0.55 / M.DIP) * dt;
      wet(s, m);
      foam = s.t < M.DIP * 0.7 ? 0.45 : 0;
      if (s.t >= M.DIP) go(s, 'under', { vx: f.face, vz: 0 });
    } else if (s.mode === 'porp') {
      const m = s.path.at(s.t);
      f.face = s.dir;
      s.x = s.from[0] + s.dir * m.x;
      s.z = s.from[1] + s.slant * m.x;
      wet(s, m);
      if (!s.wet0 && s.t > s.path.in) {
        s.wet0 = true;
        o.splash(s.x + s.dir * 0.4, s.z, 6, 1.4, 0.1);
      }
      if (s.t >= s.path.T) {
        // (again and again while she is ahead, else up it comes beside her)
        const goal = s.wander > 0 ? s.roam : place(s),
          d = far([s.x, s.z], goal);
        if (d > 1.7 && Math.sign(goal[0] - s.x) === s.dir && deep(s.x + s.dir * 1.75, s.z))
          go(s, 'porp', {
            from: [s.x, s.z],
            slant: Math.max(-0.5, Math.min(0.5, (goal[1] - s.z) / Math.max(0.5, Math.abs(goal[0] - s.x)))),
            wet0: false
          });
        else go(s, 'under', { vx: s.dir * 2, vz: 0 });
      }
    } else if (s.mode === 'trick') {
      // down with a flick of its tail, under her as a dark shape, and out
      if (s.shown) {
        const m = M.dip(s.t * 1.45);
        s.x += f.face * 1.1 * dt;
        wet(s, m);
        if (s.t * 1.45 >= M.DIP) {
          s.shown = false;
          s.t = 0;
          s.vx = f.face * 2;
          s.vz = 0;
          o.ripple(s.x, s.z);
        }
      } else {
        const p = (s.plan = plan(s));
        wet(s, { y: -0.85, f: F.glide });
        shape = true;
        if (!p) go(s, 'under', { goal: null });
        else if (dart(s, p.a, 5.4, dt) || s.t > 2.2) {
          const path = M.leap({ d: p.d, h: p.h, g: p.g });
          f.face = p.dir;
          go(s, 'leap', {
            path,
            plan: p,
            from: [s.x, s.z],
            flip: null,
            up: false,
            down: false,
            slip: [p.a[0] - s.x, p.a[1] - s.z]
          });
          s.leaps++;
        }
      }
    } else if (s.mode === 'leap') {
      const p = s.plan,
        m = s.path.at(s.t, s.flip ? null : p.how);
      s.x = s.from[0] + p.dir * m.x + s.slip[0] * Math.min(1, s.t * 4);
      s.z = s.from[1] + s.slip[1] * Math.min(1, s.t * 4);
      if (s.flip) {
        const k = Math.max(0, Math.min(1, (s.t - s.flip[0]) / s.flip[1]));
        m.turn -= Math.PI * 2 * k * k * (3 - 2 * k);
        if (k > 0.1 && k < 0.85) m.f = F.tuck;
      }
      wet(s, m);
      if (!s.up && s.t > s.path.out) {
        s.up = true;
        sfx.whoosh();
        o.splash(s.x, s.z, 9, 2.4, 0.15);
        o.ripple(s.x, s.z);
      }
      if (!s.down && s.t > s.path.in - 0.03) {
        s.down = true;
        const flat = p.how === 'flop' && !s.flip;
        wash(s, flat ? 2.6 : 1.4, p.dir * 0.3);
        if (flat) sfx.thud();
        if (p.over && (o.inWater() || o.boards())) {
          // over her head it went: she laughs, and rocks on the wave
          if (o.boards()) o.wave(flat ? 0.9 : 0.5);
          else girl.hopV = flat ? 2.2 : 1.4;
          if (clock - (s.laughed ?? -9) > 1.5) {
            sfx.giggle();
            for (const q of seals) q.laughed = clock;
          }
        }
        if (p.hoop) S.confetti(hoop[0], TOP + 1.1, hoop[1] + 0.1, ['#fcf8f1', '#e2803e', '#f2c65c'], 14, undefined, 2);
      }
      if (s.t >= s.path.T) go(s, 'under', { goal: null, vx: p.dir * 2.2, vz: 0 });
    } else if (s.mode === 'haul') {
      // out of the water in one go, and down on its belly on the rock
      const X = o.W([rx + s.side * 1.0, 0])[0],
        d = Math.abs(X - s.from[0]),
        top = s.lies;
      if (!s.path || s.pathFor !== 'haul') {
        s.path = M.leap({ d, h: 0.92, g: 8, to: top });
        s.pathFor = 'haul';
        s.up = false;
        f.face = -s.side;
      }
      const m = s.path.at(s.t),
        k = Math.min(1, s.t / s.path.T);
      s.x = lerp(s.from[0], X, k);
      s.z = lerp(s.from[1], s.home[1], Math.min(1, k * 1.5));
      if (k > 0.62) {
        m.turn *= 1 - (k - 0.62) / 0.38;
        m.f = F.flat0;
      }
      wet(s, m);
      if (!s.up && s.t > s.path.out) {
        s.up = true;
        o.splash(s.x, s.z, 9, 2.2, 0.15);
        sfx.whoosh();
      }
      if (k === 1) {
        s.pathFor = null;
        s.homes++;
        sfx.thud();
        go(s, 'up', { from: [s.x, s.z] });
      }
    } else if (s.mode === 'up') {
      // flop; a look at us as it turns round; and there it lies
      const T = 0.4;
      s.x = lerp(s.from[0], s.home[0], Math.max(0, Math.min(1, (s.t - T) / 0.45)));
      dryOn(s, s.t < T ? F.flop : s.t < T + 0.5 ? F.front : F.alert);
      if (s.t > T + 0.25) f.face = s.side;
      if (s.t > T + 1.1) {
        s.x = s.home[0];
        go(s, 'rest', { leaving: false, wander: 0, clock: s.i === 0 ? 0 : 0.1 });
      }
    }
    f.x = s.x;
    f.z = s.z;
    f.pose.rotation.z = s.turn * f.face; // (it turns smoothly; the drawings change like stop motion)
    // what lies on the water: its shape when it is under, the white edge when it is not
    const [lx, lz] = set(s.x, s.z);
    s.shape.k = Math.max(0, Math.min(1, (s.shape.k || 0) + (shape ? 5 : -7) * dt));
    s.shape.g.visible = s.shape.k > 0.02;
    if (s.shape.g.visible) {
      s.shape.g.position.set(lx, TOP + 0.018, lz);
      s.shape.g.rotation.y = s.heading;
      s.shape.g.scale.setScalar(0.6 + 0.4 * s.shape.k);
      s.shape.tail.rotation.y = Math.sin(s.clock * 13) * 0.5;
    }
    s.foam.visible = foam > 0;
    if (foam) {
      const st = Math.floor(s.clock * 6) % 3;
      s.foam.position.set(lx, TOP + 0.024, lz + 0.02);
      s.foam.scale.set((foam + 0.03 * st) * (s.size / 1.3), 1, (foam > 0.4 ? 0.2 : 0.2) + 0.02 * st);
    }
  };

  return {
    figures: [], // (they push no beach ball: `shoves` in lagoon.js)
    cards: seals.map(s => s.f),
    tap: (i = 0) => ask(seals[i]),
    state: () => ({
      mode: seals[0].mode,
      modes: seals.map(s => s.mode),
      leaps: seals.map(s => s.leaps),
      homes: seals.map(s => s.homes),
      over: seals.map(s => !!(s.plan && s.plan.over)),
      frames: seals.map(s => NAMES[s.frame]),
      flip: seals.map(s => !!s.flip),
      t: seals.map(s => +s.t.toFixed(2)),
      at: seals.map(s => [+s.x.toFixed(2), +s.z.toFixed(2)])
    }),
    step(dt) {
      dt = Math.min(dt, 0.05);
      clock += dt;
      // how fast she goes, and which way
      const vx = (girl.x - was[0]) / Math.max(dt, 1e-3),
        v = Math.hypot(vx, (girl.z - was[1]) / Math.max(dt, 1e-3));
      was = [girl.x, girl.z];
      speed += (Math.min(v, 4) - speed) * Math.min(1, dt * 5);
      if (Math.abs(vx) > 0.5) ahead = Math.sign(vx);
      still = speed < 0.25 ? still + dt : 0;
      const [lx, lz] = set(girl.x, girl.z),
        here = o.inWater() || o.boards() || (S.playing() && o.room(lx, lz) > 0);
      met ||= here;
      outFor = here ? 0 : outFor + dt;
      // time to go home, one after the other
      const late = clock - lastTap > STAY;
      seals.forEach((s, i) => {
        if (
          withHer(s) &&
          !s.wander &&
          ['swim', 'under', 'peek', 'float'].includes(s.mode) &&
          ((met && outFor > WAIT + i * 1.2) || (late && clock - lastTap > STAY + i * 3))
        )
          s.wander = -1;
        if (s.wander > 0 && (s.wander -= dt) <= 0) s.wander = -1;
        if (s.wander === -1 && ['swim', 'float'].includes(s.mode)) go(s, 'dip');
        if (s.wander === -1 && s.mode === 'under') {
          s.wander = 0;
          s.leaving = true;
          s.goal = [s.home[0] + (o.W([rx + s.side * (HALF[0] + 1.1), 0])[0] - s.home[0]), s.home[1]];
        }
      });
      // nobody plays with them: now and then one goes for a swim by itself, and has a look round
      if (seals.every(s => s.mode === 'rest')) {
        alone -= dt;
        if (alone < 0) {
          alone = 22;
          const s = seals[1 + (Math.floor(clock) % 2)];
          go(s, 'off', { wander: 7, roam: roam() });
        }
      }
      for (const s of seals) stepSeal(s, dt);
    }
  };
}
