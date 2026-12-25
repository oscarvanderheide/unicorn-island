// The farm's catapult, between the field and the pasture: a wooden frame on four wheels, a long arm wound down with a rope,
// a bucket at its end with vegetables in it from the start.
//   a vegetable in her hands, a tap    it goes into the bucket with the others (MOST of them at most)
//   empty hands (or a full bucket)     the arm flies up against its padded bar, and all of them sail over the fence
// Each comes down on a spot of its own out of `o.spots`, drawn by chance, and lands in its own way: a carrot sticks in the
// ground, a tomato bursts, a cabbage loses its leaves, a pumpkin bounces. Whoever is nearest to where it lies walks to it
// and eats it; who is nearest to two eats one after the other. Then the arm is wound down again by itself.
import { THREE, paper, blob, slab, facet } from './kit.js';
import { VEG, KINDS } from './veg.js';

const REST = 1.12, // how far the arm leans back, wound down (0: straight up)
  STOP = -0.1, // where the padded bar stops it
  LONG = 1.3, // the arm, from its axle to the middle of the bucket's foot
  AXLE = [-0.02, 0.4],
  DRUM = [-0.62, 0.42],
  MOST = 5,
  EACH = 7, // cards of every kind: a full bucket, and what may still lie in the grass
  BOUNCE = [0.36, 0.2, 0.12]; // the pumpkin's three hops
// where each lies in the bucket: along the arm, up out of it, towards us, its lean
const NEST = [
  [-0.17, 0.2, 0.09, 0.3],
  [0.15, 0.19, 0.07, -0.25],
  [-0.02, 0.27, -0.02, 0.05],
  [-0.19, 0.41, -0.1, 0.4],
  [0.13, 0.43, -0.12, -0.3]
];
// the crumbs of each, when it lands and when it is eaten
const BITS = {
  wortel: ['#E2803E', '#7FB069'],
  tomaat: ['#EE7A5E', '#F8D98A', '#7FB069'],
  kool: ['#8DBF6A', '#9BC47D', '#C5DDA4'],
  pompoen: ['#E8A23A', '#D98A2B']
};

/** o: { at: [x, z], y: the ground, root, farm: the farm toy (state().holding, takeHeld()), spots: where they may land (the
 *  set's own measure), pigSpots: more of those, round the pigs' mud: one in every three comes down there, eaters(): who may come and eat now, { f, step } each } */
export function catapult(S, o) {
  const { girl, sfx } = S,
    [px, pz] = S.at(o.at),
    // (turned a little, so it aims into the pasture: `along` its length and `out` to its near side, from its middle)
    yaw = o.yaw || 0,
    from = (along, out) => [along * Math.cos(yaw) + out * Math.sin(yaw), out * Math.cos(yaw) - along * Math.sin(yaw)],
    [hx, hz] = from(-1.95, 0.12),
    stand = [px + hx, pz + hz],
    [bx, bz] = from(-1.1, 0);

  /* ---------------- the wood ---------------- */
  const WOOD = paper('#b98d5e'),
    DARK = paper('#8f6440'),
    LIGHT = paper('#d2a873'),
    ROPE = paper('#e6d3a4'),
    PAD = paper('#c9574a'),
    g = new THREE.Group(),
    arm = new THREE.Group(),
    drum = new THREE.Group();
  g.userData.live = true;
  g.position.set(o.at[0], o.y, o.at[1]);
  g.rotation.y = yaw;
  const add = (to, geo, mat, x, y, z) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    to.add(m);
    return m;
  };
  /** a beam from a to b ([x, y]) at depth z */
  const beam = (a, b, w, d, z, mat = WOOD, to = g) => {
    const m = add(to, new THREE.BoxGeometry(Math.hypot(b[0] - a[0], b[1] - a[1]), w, d), mat, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z);
    m.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]);
    return m;
  };
  const rod = (x, y, r, long, mat, to = g, n = 8) => {
    const m = add(to, facet(new THREE.CylinderGeometry(r, r, long, n)), mat, x, y, 0);
    m.rotation.x = Math.PI / 2;
    return m;
  };
  for (const s of [-1, 1]) {
    const z = s * 0.3;
    beam([-0.86, 0.36], [0.86, 0.36], 0.14, 0.1, z);
    // (the two legs that hold the bar the arm flies against)
    beam([-0.3, 0.4], [0.24, 1.24], 0.11, 0.08, z);
    beam([0.74, 0.4], [0.2, 1.24], 0.11, 0.08, z);
    for (const x of [-0.56, 0.56]) {
      const w = rod(x, 0.25, 0.25, 0.08, DARK, g, 12);
      w.position.z = s * 0.42;
      const hub = rod(x, 0.25, 0.17, 0.09, LIGHT, g, 12);
      hub.position.z = s * 0.42;
      const nave = rod(x, 0.25, 0.06, 0.12, DARK);
      nave.position.z = s * 0.42;
      for (const r of [0, Math.PI / 2]) {
        const spoke = add(g, new THREE.BoxGeometry(0.36, 0.045, 0.1), DARK, x, 0.25, s * 0.42);
        spoke.rotation.z = r + 0.4;
      }
    }
  }
  for (const x of [-0.8, 0.8]) add(g, new THREE.BoxGeometry(0.1, 0.12, 0.6), WOOD, x, 0.36, 0);
  rod(...AXLE, 0.06, 0.72, DARK);
  rod(0.22, 1.2, 0.05, 0.78, DARK);
  rod(0.22, 1.2, 0.11, 0.42, PAD);
  // the drum the rope winds on, with its crank on our side
  drum.position.set(...DRUM, 0);
  g.add(drum);
  rod(0, 0, 0.09, 0.62, LIGHT, drum);
  beam([0, 0], [0.0, 0.24], 0.05, 0.04, 0.4, DARK, drum);
  add(drum, new THREE.BoxGeometry(0.05, 0.05, 0.14), LIGHT, 0, 0.23, 0.46);
  const rope = add(g, new THREE.BoxGeometry(1, 0.035, 0.035), ROPE, 0, 0, 0.09);
  // the arm, and the bucket on its end (its mouth is up while it is wound down, and forward when it has flown up)
  arm.position.set(...AXLE, 0);
  g.add(arm);
  beam([0, -0.16], [0, LONG + 0.2], 0.1, 0.11, 0, LIGHT, arm);
  const TIE = 0.78;
  add(arm, new THREE.BoxGeometry(0.16, 0.08, 0.16), ROPE, 0, TIE, 0);
  const bucket = new THREE.Group();
  bucket.position.set(0.05, LONG, 0);
  bucket.rotation.z = -Math.PI / 2;
  arm.add(bucket);
  const DEEP = 0.27,
    both = c => paper(c, { side: THREE.DoubleSide });
  add(bucket, facet(new THREE.CylinderGeometry(0.41, 0.29, DEEP, 10, 1, true)), both('#a8764a'), 0, DEEP / 2, 0);
  add(bucket, facet(new THREE.CylinderGeometry(0.29, 0.29, 0.03, 10)), DARK, 0, 0.015, 0);
  for (const [y, r] of [
    [0.06, 0.317],
    [DEEP - 0.03, 0.4]
  ])
    add(bucket, facet(new THREE.CylinderGeometry(r + 0.012, r, 0.055, 10, 1, true)), both('#e0bd86'), 0, y, 0);
  o.root.add(g);
  S.solid({ x: o.at[0], z: o.at[1], r: 0.5 });
  S.solid({ x: o.at[0] + bx, z: o.at[1] + bz, r: 0.34 });

  let a = REST,
    kick = 0,
    mode = 'rest', // 'rest' | 'dip' (a last tug) | 'fire' | 'up' | 'wind'
    t = 0,
    // (from the throw until all is eaten or she walks off: the picture slides over to the pasture, so it shows where they
    //  come down; while she fills it, it stays on the field)
    // (a little wider too: she, the catapult and the whole pasture with the pigs' mud at its far end)
    watching = false,
    asked = false, // (tapped while it is being wound down: it goes once it is down)
    put = null, // on its way from her hands into the bucket
    thrown = 0,
    eaten = 0;
  const load = [], // what lies in the bucket
    lying = []; // in the air, and in the grass

  /* ---------------- the vegetables ---------------- */
  const pool = Object.fromEntries(
      KINDS.map(kind => {
        const spec = { ...VEG[kind].held, shared: true };
        return [
          kind,
          Array.from({ length: EACH }, (_, i) => {
            const f = S.figure('worp-' + kind + i, spec);
            f.thing = true;
            f.g.visible = false;
            return { f, kind, on: false };
          })
        ];
      })
    ),
    // (a tomato's inside: soft orange-red, with its seeds)
    splats = Array.from({ length: EACH }, (_, i) => {
      const m = new THREE.Group();
      m.add(slab(blob(0, 0, 0.26, 0.17, 90 + i, 26, 0.16), 0, 0.012, paper('#ee7a5e'), paper('#ee7a5e')));
      for (const [x, z] of [
        [-0.12, 0.02],
        [0.02, -0.06],
        [0.1, 0.05],
        [-0.02, 0.08]
      ])
        m.add(slab(blob(x, z, 0.03, 0.02, 95, 8, 0), 0.014, 0.004, paper('#f8d98a'), paper('#f8d98a')));
      m.userData.live = true;
      m.userData.walkIn = true;
      m.visible = false;
      S.world(m);
      return { m, q: null };
    });
  const all = Object.values(pool).flat();
  for (const q of all) if (q !== all[0]) q.f.with = all[0].f;
  const take = kind => {
    let q = pool[kind].find(q => !q.on);
    // (more than there are cards: the one that lies there longest makes room)
    if (!q) gone((q = lying.find(q => q.kind === kind)));
    q.on = true;
    q.down = 0;
    q.not = null;
    q.f.g.visible = true;
    q.f.lean = 0;
    return q;
  };
  const gone = q => {
    q.on = false;
    q.f.g.visible = false;
    for (const s of splats)
      if (s.q === q) {
        s.m.visible = false;
        s.q = null;
      }
    const i = lying.indexOf(q);
    if (i >= 0) lying.splice(i, 1);
    for (const r of errands.values()) r.list = r.list.filter(p => p !== q);
  };
  /** the place in the bucket: [x, y, z, lean] in the world, for the way the arm stands now */
  const nest = i => {
    const [u, up, dz, lean] = NEST[i % NEST.length],
      s = Math.sin(a),
      c = Math.cos(a),
      l = LONG + u,
      n = 0.05 + up;
    const [x, z] = from(kick + AXLE[0] - s * l + c * n, dz);
    return [px + x, o.y + AXLE[1] + c * l + s * n, pz + z, a - REST + lean];
  };
  // (a card is held by its middle: it leans about its foot)
  const hold = (f, [x, y, z, lean]) => {
    f.lean = lean;
    f.x = x + (Math.sin(lean) * f.H) / 2;
    f.floatY = f.y = y - (Math.cos(lean) * f.H) / 2;
    f.z = z;
  };
  const middle = f => [f.x - (Math.sin(f.lean) * f.H) / 2, f.y + (Math.cos(f.lean) * f.H) / 2, f.z];
  for (const kind of ['kool', 'wortel', 'tomaat', 'pompoen']) load.push(take(kind));

  /* ---------------- her side ---------------- */
  const onTap = () => {
    if (S.playing() || put) return;
    S.walkThen(
      ...stand,
      () => {
        girl.view = 'side';
        girl.face = 1;
        if (put) return;
        const holds = o.farm.state().holding;
        if (mode !== 'rest') {
          asked = true;
          return;
        }
        if (!holds || load.length >= MOST) {
          mode = 'dip';
          watching = load.length > 0;
          t = 0;
          sfx.squeak();
          return;
        }
        const kind = o.farm.takeHeld();
        if (!kind) return;
        const h = S.hand();
        put = take(kind);
        put.t = 0;
        put.from = [h.x, h.y, h.z];
        sfx.hop();
      },
      0.3
    );
  };
  S.tap(g, onTap, 'katapult');
  for (const q of all) q.f.onTap = onTap;

  /* ---------------- the throw ---------------- */
  /** `n` spots by chance, no two the same, none where something lies already; those right on top of an animal last */
  const draw = n => {
    const open = list => list.map(p => S.at(p)).filter(p => !lying.some(q => Math.hypot(q.to[0] - p[0], q.to[2] - p[1]) < 0.5)),
      on = p => (o.eaters().some(c => Math.hypot(c.f.x - p[0], c.f.z - p[1]) < 0.7) ? 1 : 0);
    const some = (list, n) =>
        list
          .map(p => [on(p) + Math.random(), p])
          .sort((p, q) => p[0] - q[0])
          .slice(0, n)
          .map(p => p[1]),
      pigs = some(open(o.pigSpots), Math.ceil(n / 3));
    // (which vegetable goes to the pigs is chance too)
    return [...pigs, ...some(open(o.spots), n - pigs.length)].sort(() => Math.random() - 0.5);
  };
  const throwAll = () => {
    const to = draw(load.length);
    load.forEach((q, i) => {
      const from = middle(q.f),
        [sx, sz] = to[i] || S.at(o.spots[i]),
        x = sx + (Math.random() - 0.5) * 0.3 - (q.kind === 'pompoen' ? BOUNCE.reduce((n, d) => n + d) : 0),
        z = sz + (Math.random() - 0.5) * 0.2,
        far = Math.hypot(x - from[0], z - from[2]);
      Object.assign(q, {
        state: 'fly',
        t: 0,
        T: 0.75 + far * 0.075 + Math.random() * 0.12,
        up: Math.min(1.6, 0.75 + far * 0.09) + Math.random() * 0.3,
        spin: 6 + Math.random() * 4,
        from,
        to: [x, S.heightAt(x, z) ?? o.y, z],
        hops: 0
      });
      lying.push(q);
      thrown++;
    });
    if (load.length) sfx.whoosh();
    load.length = 0;
  };
  const land = q => {
    const [x, y, z] = q.to;
    S.confetti(x, y + 0.15, z, BITS[q.kind], q.kind === 'wortel' ? 5 : 12, undefined, q.kind === 'kool' ? 2.6 : 1.8);
    if (q.kind === 'pompoen' && q.hops < BOUNCE.length) {
      // on it bounces, lower and shorter each time
      const d = BOUNCE[q.hops++];
      sfx.thud(1.2 - q.hops * 0.25);
      Object.assign(q, { t: 0, T: 0.42 - q.hops * 0.06, from: middle(q.f), up: 0.45 / q.hops });
      q.to = [x + d, S.heightAt(x + d, z) ?? y, z];
      return;
    }
    q.state = 'lie';
    q.t = 0;
    if (q.kind === 'tomaat') {
      sfx.splash(0.6);
      q.f.g.visible = false;
      const s = splats.find(s => !s.q);
      s.q = q;
      s.m.position.set(x, y + 0.02, z);
      s.m.visible = true;
    } else if (q.kind === 'kool') sfx.rustle(1.4);
    else sfx.thud(0.6);
  };

  /* ---------------- who eats it ----------------
     An errand takes over an animal's own step until it has eaten what it was nearest to; what cannot walk about by itself
     (the sheep, the pig in the mud) then goes back to where it was */
  const errands = new Map();
  const walk = (r, x, z, dt) => {
    const f = r.c.f;
    if (Math.hypot(x - f.x, z - f.z) < 0.12) {
      f.walking = false;
      r.way = null;
      return true;
    }
    if (!r.way || r.way.x !== x || r.way.z !== z) {
      const pts = S.wayFor(f, x, z);
      r.way = { x, z, pts: pts.length ? pts : [[x, z]] };
    }
    const p = r.way.pts[0],
      dx = p[0] - f.x,
      dz = p[1] - f.z,
      d = Math.hypot(dx, dz);
    if (d < 0.1) {
      r.way.pts.shift();
      if (!r.way.pts.length) r.way = null;
      return false;
    }
    const s = Math.min(d, 1.7 * dt),
      was = [f.x, f.z];
    f.walking = S.move(f, (dx / d) * s, (dz / d) * s);
    if (Math.abs(dx) > 0.1) f.face = Math.sign(dx);
    if (Math.hypot(f.x - was[0], f.z - was[1]) < s * 0.3) {
      r.stuck += dt;
      if (r.stuck > 0.6) r.way = null;
    } else r.stuck = Math.max(0, r.stuck - dt * 0.5);
    return false;
  };
  const errand = c => {
    const f = c.f,
      own = c.step,
      act = f.act,
      r = { c, list: [], home: null, way: null, stuck: 0, seat: null, eats: null };
    c.step = e => {
      // (tapped on its way, it first does its own joke)
      if ((!r.list.length && !r.home) || c.joke?.state?.().phase) return own.call(c, e);
      const q = r.list[0];
      if (!q) {
        if (walk(r, ...r.home, e.dt) || r.stuck > 3) {
          r.home = null;
          r.stuck = 0;
          f.walking = false;
        }
        return;
      }
      if (r.seat?.q !== q) {
        // beside it, on the side it comes from
        const w = f.W * 0.5 + 0.02,
          s = f.x < q.to[0] ? -1 : 1,
          side = S.free(q.to[0] + s * w, q.to[2] - 0.06, q.to[1]) ? s : -s;
        r.seat = { q, side, x: q.to[0] + side * w, z: q.to[2] - 0.06 };
        r.stuck = 0;
        f.hopV = 2;
      }
      if (!r.eats) {
        const there = walk(r, r.seat.x, r.seat.z, e.dt);
        if (there || (r.stuck > 1.5 && Math.hypot(f.x - q.to[0], f.z - q.to[2]) < 1.2)) {
          r.eats = { t: 0, bites: 0 };
          q.state = 'eat';
          f.walking = false;
          f.face = -r.seat.side;
        } else if (r.stuck > 3) {
          // (it cannot get there: left for somebody else)
          (q.not ||= new Set()).add(c);
          r.list.shift();
        }
        return;
      }
      r.eats.t += e.dt;
      if (r.eats.t > r.eats.bites * 0.45 + 0.2) {
        r.eats.bites++;
        sfx.munch();
        S.confetti(q.to[0], q.to[1] + 0.2, q.to[2], BITS[q.kind], 6, undefined, 1.2);
        q.down = (q.down || 0) + q.f.H * 0.2;
      }
      if (r.eats.bites > 3) {
        eaten++;
        gone(q);
        r.eats = null;
        f.hopV = 2.4;
        sfx[{ koe: 'moo', kalf: 'calf', schaap: 'bleat', schaap2: 'bleat', lam: 'bleat' }[f.name] || 'oink']();
      }
    };
    f.act = tick => {
      act?.(tick);
      if (r.eats) f.tilt = 0.07 + Math.sin(tick * 1.6) * 0.07;
      // (these have a walk of their own but never use it standing in their place; a shorn sheep stays shorn)
      if (!c.send && (r.list.length || r.home) && f.frame !== 4)
        f.setFrame(f.walking ? 1 + (Math.floor(tick / 3) % 2) : 0);
    };
    errands.set(c, r);
    return r;
  };
  const drop = r => {
    for (const q of r.list) if (q.state === 'eat') q.state = 'lie';
    r.list = [];
    r.eats = r.seat = null;
  };
  const send = q => {
    const far = c => Math.hypot(c.f.x - q.to[0], c.f.z - q.to[2]),
      c = o
        .eaters()
        .filter(c => !q.not?.has(c))
        .sort((v, w) => far(v) - far(w))[0];
    if (!c) {
      // (nobody could reach it: a moment later everybody may try again)
      q.not = null;
      q.t = -2;
      return;
    }
    const r = errands.get(c) || errand(c);
    if (!c.send && !r.home) r.home = [c.f.x, c.f.z];
    r.list.push(q);
  };

  return {
    state: () => ({
      load: load.map(q => q.kind),
      putting: put ? put.t : null,
      mode,
      lean: a,
      thrown,
      eaten,
      lying: lying.map(q => ({
        kind: q.kind,
        state: q.state,
        at: [q.to[0], q.to[2]],
        who: [...errands.values()].find(r => r.list.includes(q))?.c.f.name ?? null
      }))
    }),
    tap: onTap,
    step(e) {
      const dt = Math.min(e.dt, 0.05);
      t += dt;
      if (watching && Math.hypot(girl.x - stand[0], girl.z - stand[1]) > 0.9) watching = false;
      if (mode === 'rest' && !lying.length) watching = false;
      if (watching && !S.playing()) S.lens({ ax: px + 15, fx: 0.5, span: 16.8, tall: 10.8, glide: 3 });
      if (mode === 'dip') {
        // she gives it a last tug, and lets go
        a = REST + 0.13 * Math.sin(Math.min(1, t / 0.32) * 1.57);
        girl.poseName = 'up';
        girl.view = 'side';
        girl.face = 1;
        if (t > 0.38) {
          mode = 'fire';
          t = 0;
          sfx.boing();
        }
      } else if (mode === 'fire') {
        const k = Math.min(1, t / 0.15);
        a = REST + 0.13 + (STOP - REST - 0.13) * k * k;
        if (k >= 1) {
          mode = 'up';
          t = 0;
          throwAll();
          sfx.thud(1.2);
        }
      } else if (mode === 'up') {
        a = STOP + 0.2 * Math.exp(-t * 5) * Math.abs(Math.sin(t * 13));
        if (t > 0.35 && girl.poseName === 'up') girl.poseName = null;
        if (t > 1.1) {
          mode = 'wind';
          t = 0;
          a = STOP;
        }
      } else if (mode === 'wind') {
        // the crank turns, click by click
        const k = Math.min(1, t / 1.5);
        if (Math.floor(t * 4) !== Math.floor((t - dt) * 4)) sfx.squeak();
        a = STOP + (REST - STOP) * k * k * (3 - 2 * k);
        if (k >= 1) {
          mode = 'rest';
          t = 0;
          if (asked && Math.hypot(girl.x - stand[0], girl.z - stand[1]) < 0.6) onTap();
          asked = false;
        }
      }
      kick = mode === 'up' ? -0.07 * Math.exp(-t * 6) * Math.cos(t * 16) : 0;
      const [kx, kz] = from(kick, 0);
      g.position.x = o.at[0] + kx;
      g.position.z = o.at[1] + kz;
      arm.rotation.z = a;
      drum.rotation.z = -(a - REST) * 5;
      // the rope, from the drum to its knot on the arm
      {
        const tx = AXLE[0] - Math.sin(a) * TIE,
          ty = AXLE[1] + Math.cos(a) * TIE,
          dx = tx - DRUM[0],
          dy = ty - DRUM[1];
        rope.position.set(DRUM[0] + dx / 2, DRUM[1] + dy / 2, 0.09);
        rope.scale.x = Math.hypot(dx, dy);
        rope.rotation.z = Math.atan2(dy, dx);
      }
      load.forEach((q, i) => hold(q.f, nest(i)));
      if (put) {
        const q = put,
          to = nest(load.length);
        q.t += dt;
        // up out of her hands, high over the rim, and only then down into the bucket through its mouth
        const k = Math.min(1, q.t / 0.55),
          d = Math.min(1, Math.max(0, q.t - 0.55) / 0.2),
          [mx, mz] = from(Math.cos(a) * 0.5, 0),
          over = [to[0] + mx, to[1] + Math.sin(a) * 0.5, to[2] + mz],
          [cx, cz] = from(-1.95, 0.1),
          top = [px + cx, o.y + 2.35, pz + cz];
        hold(q.f, [
          ...[0, 1, 2].map(i => {
            const w = (1 - k) * (1 - k) * q.from[i] + 2 * k * (1 - k) * top[i] + k * k * over[i];
            return w + (to[i] - w) * d * d;
          }),
          to[3] * k
        ]);
        girl.poseName = q.t < 0.4 ? 'up' : null;
        if (d >= 1) {
          put = null;
          load.push(q);
          sfx.pop();
        }
      }
      if (S.playing()) for (const r of errands.values()) drop(r);
      else if (errands.size) {
        // (one that sleeps, drinks or is carried off leaves its vegetable to another)
        const can = o.eaters();
        for (const r of errands.values()) if (r.list.length && !can.includes(r.c)) drop(r);
      }
      for (const q of [...lying]) {
        const f = q.f;
        q.t += dt;
        if (q.state === 'fly') {
          const k = Math.min(1, q.t / q.T),
            y1 = q.to[1] + f.H / 2;
          hold(f, [
            q.from[0] + (q.to[0] - q.from[0]) * k,
            q.from[1] + (y1 - q.from[1]) * k + 4 * k * (1 - k) * q.up,
            q.from[2] + (q.to[2] - q.from[2]) * k,
            f.lean - dt * q.spin
          ]);
          if (k >= 1) land(q);
        } else {
          const tremble = q.state === 'lie' && q.t > 0 ? Math.exp(-q.t * 3) * Math.sin(q.t * 34) : 0;
          // (the carrot upright, its tip in the ground)
          f.lean = q.kind === 'wortel' ? 0.72 + tremble * 0.35 : tremble * 0.15;
          f.x = q.to[0];
          f.z = q.to[2];
          f.floatY = f.y = q.to[1] - (q.kind === 'wortel' ? 0.09 : 0.02) - (q.down || 0);
          if (q.state === 'lie' && q.t > 0.5 && !S.playing() && ![...errands.values()].some(r => r.list.includes(q))) send(q);
        }
      }
    }
  };
}
