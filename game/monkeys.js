// The monkeys of the meadow's mountain (Oscar, 2026-12-23: "in the mountain area of the Meadow Island, I think it would be nice
// to have several monkeys there, because they are good climbers and they can sort of also climb the mountain"). One family of
// four on the west half of the rock and over the chasm; the east half is the goat's. Who does what is Claude's:
//   naaap        the mimic, on a little shelf of the lowest face. Climbs beside her when she climbs the first wall, dances when
//                she dances. A tap: an impression of a neighbour: the painter, the otter on its back, the girls' dance
//   slingeraap   the swinger, on a vine over the chasm behind the rope bridge: a real pendulum. A tap pushes it along, most
//                in the middle of its swing; high enough it lets go, lands on the other side, and catches the vine as it comes back
//   moederaap    on the first ledge, going through her little one's fur. A tap: she comes and goes through the girl's hair,
//                and finds a leaf; then a flower; then a whole banana, which she takes home to share
//   aapkind      the little one: a tap, and it tries the rock: slips and slides down, twice, higher each time; the third time it
//                is up. From then on it can
// On the rock they go hand over hand: every rest is with a hand on a knob of stone, and the card stands square to the face, so
// nothing floats or sinks in. All here is in the set's measure unless it says world.
import { THREE, paper, slab, card, blob, circlePts, whiteEdge, facet, clamp } from './kit.js';
import { MONKEYS, GRIP } from './monkeycards.js';

const ease = k => k * k * (3 - 2 * k);

/** o: { low, high: the outlines of the first ledge's west half and of the second tier on it; Y0, Y1, Y2: ground, first, second
 *  ledge; goat: () => its figure } */
export function monkeys(S, o) {
  const { root, sfx, girl } = S,
    [OX, OZ] = S.at([0, 0]),
    P = c => paper(c);
  const make = name => {
    const spec = MONKEYS[name],
      f = S.figure(name, spec);
    f.poses = Object.fromEntries(spec.does.map((n, i) => [n, i]));
    f.pic = 'sit';
    f.act = () => f.setFrame(f.poses[f.pic]);
    return f;
  };
  /** f's feet at x, y, z (the set's measure) */
  const put = (f, x, y, z) => {
    f.x = x + OX;
    f.z = z + OZ;
    f.y = f.floatY = y;
  };
  /* ---------------- the rock ---------------- */
  // (the outermost z of a tier at x, the way the climbing walls find it, kept by the centimetre)
  const face = poly => {
    const kept = new Map();
    const raw = x => {
      let best = -99;
      for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const [ax, az] = poly[j],
          [bx, bz] = poly[i];
        if (ax > x !== bx > x) best = Math.max(best, az + ((x - ax) / (bx - ax)) * (bz - az));
      }
      return best;
    };
    return x => {
      const k = Math.round(x * 50);
      if (!kept.has(k)) {
        const z = raw(k / 50),
          m = (raw(k / 50 + 0.25) - raw(k / 50 - 0.25)) / 0.5,
          l = Math.hypot(m, 1);
        kept.set(k, { z, nx: -m / l, nz: 1 / l, yaw: Math.atan2(-m, 1) });
      }
      return kept.get(k);
    };
  };
  const STONE = P('#d9d2c4'),
    STONE2 = P('#bdb3a2');
  const knobs = (list, F, r = 0.085) =>
    list.forEach(([x, y], i) => {
      const q = F(x),
        m = card(
          circlePts(r + (i % 3) * 0.012, 730 + i + Math.round(x * 10), 9).map(([a, b]) => [a * 1.35, b]),
          0.07,
          i % 3 === 1 ? STONE2 : STONE,
          whiteEdge
        );
      m.position.set(x + q.nx * 0.035, y, q.z + q.nz * 0.035);
      m.rotation.y = q.yaw;
      root.add(m);
    });
  /** a climber on face F: at a knob it holds on by its upper hand, the left and the right by turns */
  const climber = (f, F, off = 0.17) => {
    let side = 1,
      from = null,
      to = null,
      t = 0,
      T = 0.4;
    const holdAt = ([x, y], s) => {
      const [gx, gy] = GRIP[s > 0 ? 'climb1' : 'climb2'],
        cx = x - (gx / f.w - 0.5) * f.W * Math.cos(F(x).yaw);
      return [cx, y - (1 - gy / f.h) * f.H];
    };
    const set = ([x, y]) => {
      const q = F(x);
      // (`out`: standing on a shelf it stands a little off the rock and turns to whoever looks, instead of flat against it)
      const o = off + 0.14 * api.out;
      f.yaw = q.yaw * (1 - 0.75 * api.out);
      f.face = 1;
      f.at = [x, y];
      put(f, x + q.nx * o, y, q.z + q.nz * o);
    };
    const api = {
      out: 0,
      set,
      busy: () => !!to,
      /** one reach to `knob` */
      reach(knob, secs = 0.42) {
        side = -side;
        from = f.at;
        to = holdAt(knob, side);
        t = 0;
        T = secs;
        f.pic = side > 0 ? 'climb1' : 'climb2';
      },
      /** hanging from `knob` by one arm, swaying by a about its hand */
      hang(knob, a = 0) {
        const [gx, gy] = GRIP.hang,
          up = (1 - gy / f.h) * f.H,
          q = F(knob[0]),
          x = knob[0] - (gx / f.w - 0.5) * f.W * Math.cos(q.yaw) + up * Math.sin(a);
        f.yaw = q.yaw;
        f.pic = 'hang';
        f.lean = a;
        put(f, x + q.nx * off, knob[1] - up * Math.cos(a), q.z + q.nz * off);
      },
      /** to a place for its feet, not to a knob */
      to(place, secs = 0.4, pic = 'climb1') {
        from = f.at;
        to = place;
        t = 0;
        T = secs;
        f.pic = pic;
      },
      step(dt) {
        if (!to) return false;
        t += dt;
        const k = ease(Math.min(1, t / T));
        set([from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k]);
        if (t >= T) to = null;
        return true;
      }
    };
    return api;
  };
  const gx = () => girl.x - OX,
    gz = () => girl.z - OZ;

  /* ---------------- the mimic ---------------- */
  const mimic = (() => {
    const f = make('naaap'),
      F = face(o.low),
      C = climber(f, F),
      SHELF = [58.02, o.Y0 + 0.95];
    // its shelf: a tongue of stone with grass on it
    {
      const lip = (w, d, a = 0.25) =>
        [
          [-w, -a],
          [w, -a],
          [w * 0.88, d * 0.7],
          [w * 0.25, d],
          [-w * 0.65, d * 0.88],
          [-w, d * 0.4]
        ].map(([u, v]) => {
          const q = F(SHELF[0]);
          return [SHELF[0] + u * q.nz + v * q.nx, q.z - u * q.nx + v * q.nz];
        });
      root.add(slab(lip(0.56, 0.5), SHELF[1], 0.18, P('#cbc5d6'), P('#bdb6c9')));
      root.add(slab(lip(0.49, 0.42, 0.2), SHELF[1] + 0.008, 0.01, P('#b7bf72'), P('#b7bf72')));
    }
    // the knobs: over from the shelf, then up beside her wall
    const WAY = [
      [58.1, o.Y0 + 1.95],
      [57.77, o.Y0 + 2.04],
      [57.42, o.Y0 + 1.95],
      [57.68, o.Y0 + 2.28],
      [57.42, o.Y0 + 2.6],
      [57.68, o.Y0 + 2.9]
    ];
    const LOW = [
      [57.68, o.Y0 + 1.62],
      [57.42, o.Y0 + 1.28]
    ];
    knobs([...WAY, ...LOW], F);
    // (the way as one line: -1 the shelf, 0 1 2 over to the wall, 3 4 5 up, 6 7 down)
    const next = (at, want) => {
      if (at === want) return at;
      if (at >= 6) return at === 7 ? (want === 7 ? 7 : 6) : want === 7 ? 7 : 2;
      if (want >= 6) return at === 2 ? 6 : at + Math.sign(2 - at);
      return at + Math.sign(want - at);
    };
    let at = -1,
      act = null,
      t = 0,
      n = 0,
      idle = 3,
      roam = null,
      asked = false,
      wave = 0;
    const home = [SHELF[0], SHELF[1] - 0.03];
    C.out = 1;
    C.set(home);
    const ACTS = {
      paint: [3.8, q => (Math.floor(q / 0.95) % 2 ? 'paint2' : 'paint')],
      otter: [3.6, q => (Math.floor(q / 0.6) % 2 ? 'otter2' : 'otter')],
      floss: [3.2, q => (q > 2.5 ? 'cheer' : Math.floor(q / 0.26) % 2 ? 'floss2' : 'floss1')]
    };
    const start = name => {
      act = name;
      t = 0;
      if (name === 'paint') sfx.hello?.(0.5);
      else if (name === 'otter') sfx.blub();
      else {
        sfx.giggle();
        if (near() && !girl.poseName && !girl.walking && !S.playing()) girl.flossT = Math.max(girl.flossT || 0, 1.8);
      }
    };
    const near = () => (girl.y || 0) < o.Y0 + 1 && Math.hypot(gx() - SHELF[0], gz() - F(SHELF[0]).z) < 7;
    f.onTap = () => {
      if (act || asked) return;
      asked = true;
      roam = null;
      // (at once a sign that it heard: it looks round)
      sfx.monkey();
    };
    return {
      f,
      state: () => ({ at, act, n, pic: f.pic, y: +f.y.toFixed(2) }),
      step(dt) {
        if (act) {
          t += dt;
          const [T, pic] = ACTS[act];
          f.pic = pic(t);
          if (t > T) {
            act = null;
            idle = 4;
            f.pic = 'sit';
          }
          return;
        }
        C.out = clamp(C.out + (at === -1 ? dt : -dt) / 0.3, 0, 1);
        if (C.step(dt)) return;
        if (at === -1 && C.out < 1) C.set(home);
        // she is on the wall beside it: up and down with her
        const climbs =
          S.playing() && girl.view === 'back' && Math.abs(gx() - 56.2) < 0.5 && Math.abs(gz() - F(56.2).z) < 0.9;
        let want = -1;
        if (climbs && !asked) {
          const h = (girl.y || 0) + (girl.lift || 0) - o.Y0;
          want = h < 0.45 ? 7 : h < 0.8 ? 6 : h < 1.2 ? 2 : h < 1.65 ? 3 : h < 2.1 ? 4 : 5;
          roam = null;
          idle = 3;
        } else if (!asked && roam !== null) want = roam;
        if (at !== want) {
          const go = next(at, want);
          if (go === -1) C.to(home, 0.45, 'climb2');
          else C.reach([...WAY, ...LOW][go], climbs ? 0.3 : 0.5);
          at = go;
          return;
        }
        if (at === -1) {
          if (asked) {
            asked = false;
            start(['paint', 'otter', 'floss'][n++ % 3]);
            return;
          }
          if (girl.flossT > 0 && near()) {
            start('floss');
            return;
          }
          idle -= dt;
          f.pic = idle > 2.2 ? 'sit' : idle > 1.2 ? 'scratch' : 'look';
          if (idle < 0) {
            idle = 5 + Math.random() * 4;
            roam = Math.random() < 0.6 ? [2, 4, 5][Math.floor(Math.random() * 3)] : null;
          }
        } else if (roam !== null) {
          // (a look about up there, holding on by one hand; then back)
          wave += dt;
          if (wave > 2.4) {
            wave = 0;
            roam = null;
          }
        }
      }
    };
  })();

  /* ---------------- the swinger ---------------- */
  const swinger = (() => {
    const f = make('slingeraap'),
      PV = [60.65, o.Y1 + 2.5, -9.95],
      L = 1.45,
      // (clear of the bridge's post and of the slide's nearest leg, at 62.63, -9.49: behind those it was hidden)
      LAND = [63.3, o.Y1, -8.65],
      [, gy] = GRIP.vine,
      UP = (1 - gy / f.h) * f.H; // (from its feet to its hands)
    // a crooked old branch out of the west rock's side, a tuft of leaves at its bends, and the vine from its tip
    {
      const line = new THREE.CatmullRomCurve3(
          [
            [58.3, PV[1] - 0.6, -10.75],
            [59.1, PV[1] - 0.12, -10.35],
            [59.8, PV[1] - 0.06, -10.05],
            [PV[0] + 0.12, PV[1] + 0.04, PV[2]]
          ].map(q => new THREE.Vector3(...q))
        ),
        geo = new THREE.TubeGeometry(line, 12, 0.1, 6),
        pos = geo.attributes.position,
        c = new THREE.Vector3();
      // (thinner towards its tip)
      for (let i = 0; i <= 12; i++) {
        line.getPointAt(i / 12, c);
        for (let j = 0; j <= 6; j++) {
          const k = i * 7 + j,
            s = 1.15 - 0.65 * (i / 12);
          pos.setXYZ(k, c.x + (pos.getX(k) - c.x) * s, c.y + (pos.getY(k) - c.y) * s, c.z + (pos.getZ(k) - c.z) * s);
        }
      }
      const wood = new THREE.Mesh(facet(geo), P('#8d6a48'));
      wood.castShadow = wood.receiveShadow = true;
      root.add(wood);
      for (const [x, y, z, r, col, sd] of [
        [59.25, 0.12, -10.3, 0.36, '#7f9d5e', 1],
        [59.5, 0.2, -10.18, 0.25, '#a3bf76', 2],
        [60.1, 0.12, -10.0, 0.28, '#86a466', 3]
      ]) {
        const m = card(blob(0, 0, r * 1.35, r * 0.62, 760 + sd, 20, 0.12), 0.05, P(col), whiteEdge);
        m.position.set(x, PV[1] + y, z);
        root.add(m);
      }
    }
    const vine = new THREE.Group();
    vine.userData.live = true;
    vine.position.set(...PV);
    root.add(vine);
    {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, L + 0.3, 5), P('#6f9057'));
      stem.position.y = -(L + 0.3) / 2;
      stem.castShadow = true;
      vine.add(stem);
      for (let i = 0; i < 6; i++) {
        const m = card(blob(0, 0, 0.1, 0.055, 770 + i, 10, 0.08), 0.02, P(i % 2 ? '#86a466' : '#a3bf76'), whiteEdge),
          s = i % 2 ? 1 : -1;
        m.position.set(s * 0.1, -0.2 - i * 0.27, 0.02);
        m.rotation.z = -s * 0.5;
        vine.add(m);
      }
    }
    const W2 = 9.8 / 2.0; // (it swings as a rope of two metres does: 2.8 seconds there and back)
    let th = 0.12,
      om = 0,
      mode = 'on', // on, fly, over, back
      t = 0,
      from = null,
      flights = 0,
      armed = false, // (it lets go only on a swing she pushed: caught again, it swings out)
      pushes = 0;
    /** its card so that its middle, `up` above its feet, is at x, y, turned by a */
    const hung = (x, y, z, up, a) => {
      put(f, x + up * Math.sin(a), y - up * Math.cos(a), z);
      f.lean = a;
    };
    const grip = () => [PV[0] + L * Math.sin(th), PV[1] - L * Math.cos(th)];
    const amp = () => Math.acos(clamp(Math.cos(th) - (om * om) / (2 * W2), -1, 1));
    const clear = () =>
      [girl, S.uni, o.goat?.()].every(
        q =>
          !q || q.away || Math.abs((q.y || 0) - LAND[1]) > 1 || Math.hypot(q.x - OX - LAND[0], q.z - OZ - LAND[2]) > 1.0
      );
    f.yaw = 0;
    f.onTap = () => {
      if (mode !== 'on') return sfx.monkey();
      // (a push the way it is going, the same each time: in the middle of the swing it does most, as on any swing)
      pushes++;
      armed = true;
      const a = amp();
      om += (Math.abs(om) > 0.05 ? Math.sign(om) : -Math.sign(th || 1)) * 0.75;
      if (amp() > 0.92) om *= 0.86;
      if (a < 0.6) sfx.whoosh();
      else sfx.giggle();
    };
    return {
      f,
      state: () => ({ mode, th: +th.toFixed(2), amp: +amp().toFixed(2), flights, pushes, pic: f.pic }),
      step(dt) {
        // the vine, with or without it
        for (let i = 0; i < 2; i++) {
          om -= W2 * Math.sin(th) * (dt / 2);
          om *= 1 - (mode === 'on' ? 0.05 : 0.03) * (dt / 2);
          th += om * (dt / 2);
        }
        if (Math.abs(th) > 0.95) {
          th = Math.sign(th) * 0.95;
          om = 0;
        }
        // (hanging there it keeps itself going a little, with its legs)
        if (mode === 'on' && amp() < 0.14) om += Math.sign(om || 1) * dt * 0.12;
        vine.rotation.z = th;
        t += dt;
        const [x, y] = grip();
        if (mode === 'on') {
          hung(x, y, PV[2] + 0.06, UP, th);
          const a = amp();
          f.face = 1;
          f.pic = a < 0.25 ? 'vine' : om > 0.25 ? 'vineF' : om < -0.25 ? 'vineB' : f.pic;
          if (armed && a > 0.74 && th > 0.62 && om < 0.5 && om >= 0 && clear()) {
            mode = 'fly';
            armed = false;
            t = 0;
            from = [x + 0.42 * Math.sin(th), y - 0.42 * Math.cos(th), th];
            flights++;
            sfx.whoosh();
            sfx.monkey();
          }
          return;
        }
        if (mode === 'fly') {
          // rolled up through the air, right over once, down on its feet on the other side
          const T = 0.95,
            k = Math.min(1, t / T),
            MID = 0.42,
            tx = LAND[0],
            ty = LAND[1] + MID,
            vy = (ty - from[1] + 4.9 * T * T) / T;
          f.pic = k > 0.12 && k < 0.85 ? 'ball' : 'cheer';
          hung(
            from[0] + (tx - from[0]) * k,
            from[1] + vy * k * T - 4.9 * k * T * k * T,
            PV[2] + 0.06 + (LAND[2] - PV[2] - 0.06) * k,
            MID,
            from[2] * (1 - k) - Math.PI * 2 * ease(k)
          );
          if (k >= 1) {
            mode = 'over';
            t = 0;
            f.lean = 0;
            sfx.thud(0.5);
            S.confetti(LAND[0] + OX, LAND[1] + 0.1, LAND[2] + OZ + 0.1, ['#d8c9a8', '#c9e0a8'], 6, undefined, 1.2);
          }
          return;
        }
        if (mode === 'over') {
          put(f, LAND[0], LAND[1], LAND[2]);
          f.face = -1;
          f.pic = t < 1.3 ? 'cheer' : 'look';
          // (an old swing that has nearly stopped: it gives a tug, and the vine comes)
          if (t > 6 && amp() < 0.5) om += Math.sign(om || 1) * dt * 1.2;
          // the vine comes back: when it is about to be at its nearest, it jumps for it
          if (t > 2.2 && th > 0.15 && om > 0.4 && amp() > 0.42) {
            mode = 'back';
            t = 0;
            sfx.hop();
          }
          return;
        }
        // back: a jump to where the vine is by then
        const k = Math.min(1, t / 0.55),
          e = ease(k),
          a = th * e,
          bx = x + UP * Math.sin(th),
          by = y - UP * Math.cos(th);
        f.face = -1;
        f.pic = 'vineF';
        put(
          f,
          LAND[0] + (bx - LAND[0]) * e,
          LAND[1] + (by - LAND[1]) * e + Math.sin(k * Math.PI) * 0.22,
          LAND[2] + (PV[2] + 0.06 - LAND[2]) * e
        );
        f.lean = a;
        if (k >= 1) {
          mode = 'on';
          sfx.monkey();
          // (it is as heavy as the swing it lands on: the rest of the swing is gentler)
          om *= 0.7;
        }
      }
    };
  })();

  /* ---------------- the mother and her little one ---------------- */
  const HOME = [56.95, o.Y1, -8.95],
    KID = [HOME[0] + 0.52, o.Y1, HOME[2] - 0.05];
  const kid = make('aapkind'),
    mum = make('moederaap');
  // (they sit against each other: that is meant, watch.js)
  kid.with = mum;
  mum.with = kid;
  put(mum, ...HOME);
  put(kid, ...KID);
  mum.floatY = undefined;
  kid.floatY = undefined;
  /** f a step towards x, z on the ledge; true when it is there */
  const go = (f, x, z, v, dt, pics) => {
    const dx = x - (f.x - OX),
      dz = z - (f.z - OZ),
      d = Math.hypot(dx, dz);
    if (d < 0.03) return true;
    const s = Math.min(d, v * dt);
    f.x += (dx / d) * s;
    f.z += (dz / d) * s;
    if (Math.abs(dx) > 0.04) f.face = Math.sign(dx);
    f.stepT = (f.stepT || 0) + dt;
    f.pic = pics[Math.floor(f.stepT / 0.16) % 2];
    return false;
  };

  const little = (() => {
    const f = kid,
      F = face(o.high),
      C = climber(f, F, 0.14),
      X = 58.2,
      FOOT = [X, o.Y1],
      KNOBS = [0.72, 1.06, 1.4, 1.74, 2.08, 2.42, 2.72].map((y, i) => [X + (i % 2 ? 0.11 : -0.11), o.Y1 + y]);
    knobs(KNOBS, F, 0.07);
    let mode = null, // go, up, slip, slide, bump, top, down, home
      t = 0,
      at = -1,
      goal = 0,
      n = 0,
      v = 0,
      y = 0,
      share = 0;
    const face0 = () => F(X).z + 0.42;
    f.onTap = () => {
      if (mode === 'top') {
        t = Math.min(t, 1.2);
        sfx.peep();
        return;
      }
      if (mode || share > 0) return;
      n++;
      // (twice it slips; from the third time on it can)
      goal = n === 1 ? 1 : n === 2 ? 3 : KNOBS.length - 1;
      mode = 'go';
      sfx.peep();
    };
    return {
      f,
      home: () => !mode,
      state: () => ({ mode, n, at, y: +(f.y || 0).toFixed(2), pic: f.pic }),
      /** half a banana, for `secs` */
      eat(secs) {
        if (!mode) share = secs;
      },
      step(dt) {
        t += dt;
        if (!mode) {
          share = Math.max(0, share - dt);
          f.face = 1;
          f.pic =
            share > 0
              ? Math.floor(share / 0.4) % 2
                ? 'eatBanana1'
                : 'eatBanana2'
              : Math.floor(t / 2.6) % 3 === 2
                ? 'scratch'
                : Math.floor(t / 2.6) % 3
                  ? 'look'
                  : 'sit';
          return;
        }
        if (mode === 'go') {
          if (!go(f, X, face0(), 1.3, dt, ['walk1', 'walk2'])) return;
          mode = 'up';
          at = -1;
          f.at = [X, o.Y1];
          t = 0;
          const q = F(X);
          f.hold = [f.x - OX, f.z - OZ, q];
          return;
        }
        if (mode === 'up') {
          // (from the grass onto the rock: the last bit towards the face in the first reach)
          if (C.step(dt)) {
            if (at === 0 && f.hold) {
              const k = Math.max(0, 1 - t / 0.42);
              f.z = f.z * (1 - k) + (f.hold[1] + OZ) * k;
            }
            return;
          }
          f.hold = at < 0 ? f.hold : null;
          if (at < goal) {
            at++;
            t = 0;
            C.reach(KNOBS[at], 0.42);
            sfx.click();
            return;
          }
          mode = goal === KNOBS.length - 1 ? 'top' : 'slip';
          t = 0;
          if (mode === 'top') sfx.monkey();
          return;
        }
        if (mode === 'slip') {
          // one hand lets go, it hangs there by the other, and that one lets go too
          C.hang(KNOBS[at], Math.sin(t * 13) * 0.16);
          if (t > 0.8) {
            mode = 'slide';
            t = 0;
            v = 0;
            y = f.at[1];
            f.lean = 0;
            sfx.whistle(0.3 + goal * 0.12);
          }
          return;
        }
        if (mode === 'slide') {
          v += 5 * dt;
          y -= v * dt;
          f.pic = 'climb1';
          C.set([f.at[0], Math.max(o.Y1, y)]);
          if (y <= o.Y1) {
            mode = 'bump';
            t = 0;
            sfx.boing();
            S.confetti(f.x, o.Y1 + 0.1, f.z + 0.2, ['#d8c9a8', '#c9e0a8'], 6, undefined, 1.0);
          }
          return;
        }
        if (mode === 'bump') {
          f.pic = t < 1.5 ? 'bump' : 'scratch';
          f.yaw = null;
          f.floatY = undefined;
          const b = face0() + OZ;
          f.z += (b - f.z) * Math.min(1, dt * 10);
          if (t > 2.6) {
            mode = 'home';
            t = 0;
          }
          return;
        }
        if (mode === 'top') {
          C.hang(KNOBS[at], Math.sin(t * 4) * 0.12);
          if (t > 4.6) {
            mode = 'down';
            f.lean = 0;
            t = 0;
          }
          return;
        }
        if (mode === 'down') {
          if (C.step(dt)) return;
          if (at > 0) {
            at--;
            C.reach(KNOBS[at], 0.32);
          } else if (at === 0) {
            at = -1;
            C.to(FOOT, 0.4, 'climb2');
          } else {
            f.yaw = null;
            f.floatY = undefined;
            mode = 'home';
            t = 0;
          }
          return;
        }
        if (go(f, KID[0], KID[2], 1.3, dt, ['walk1', 'walk2'])) {
          mode = null;
          t = 0;
          f.face = 1;
        }
      }
    };
  })();

  const mother = (() => {
    const f = mum;
    let mode = null, // go, comb, find, keep, home, share, self, chew
      t = 0,
      n = 0,
      what = 0,
      flower = false,
      side = 1;
    const onLedge = () =>
      !S.playing() && Math.abs((girl.y || 0) - o.Y1) < 0.3 && gx() > 54.6 && gx() < 59.4 && gz() < -5.2 && gz() > -9.6;
    const beside = s => [gx() + s * 0.6, gz() + 0.05];
    const stands = ([x, z]) => {
      const h = S.heightAt(x + OX, z + OZ);
      return h !== null && Math.abs(h - o.Y1) < 0.1;
    };
    // (on the side of the girl where the unicorn is not, else on the one nearest home)
    const pickSide = () => {
      const u = S.uni,
        cost = s => {
          const [x, z] = beside(s);
          return (
            (stands([x, z]) ? 0 : 50) +
            (u && !u.away && u.g.visible && Math.hypot(u.x - OX - x, u.z - OZ - z) < 0.75 ? 10 : 0) +
            Math.hypot(x - (f.x - OX), z - (f.z - OZ))
          );
        };
      return cost(-1) < cost(1) ? -1 : 1;
    };
    f.onTap = () => {
      if (mode) return;
      t = 0;
      flower = false;
      if (onLedge()) {
        what = n++ % 3;
        side = pickSide();
        mode = 'go';
        sfx.monkey();
      } else {
        // (the girl is not up here: then her little one's fur, or her own, and there is something in it)
        mode = 'self';
        sfx.hum(1.5);
      }
    };
    const homeward = () => {
      mode = 'home';
      t = 0;
    };
    return {
      f,
      state: () => ({ mode, n, what, flower, pic: f.pic, at: [+(f.x - OX).toFixed(2), +(f.z - OZ).toFixed(2)] }),
      step(dt) {
        t += dt;
        if (!mode) {
          f.face = 1;
          const k = Math.floor(t / 0.45);
          f.pic = flower
            ? 'sitF'
            : !little.home()
              ? 'look'
              : k % 14 < 9
                ? k % 2
                  ? 'pick1'
                  : 'pick2'
                : k % 14 < 12
                  ? 'sit'
                  : 'scratch';
          return;
        }
        if (mode === 'self') {
          f.face = 1;
          f.pic = little.home() ? (Math.floor(t / 0.2) % 2 ? 'pick1' : 'pick2') : 'scratch';
          if (t > 1.6) {
            mode = 'chew';
            t = 0;
            sfx.nibble();
          }
          return;
        }
        if (mode === 'chew') {
          f.pic = 'eatLeaf';
          if (t > 1.5) mode = null;
          return;
        }
        if (mode === 'go') {
          if (!onLedge() || t > 7) return homeward();
          const [x, z] = beside(side);
          if (go(f, x, z, 1.7, dt, ['walk1', 'walk2'])) {
            mode = 'comb';
            t = 0;
            sfx.rustle(0.5);
          }
          return;
        }
        const gone = !onLedge() || Math.hypot(gx() - (f.x - OX), gz() - (f.z - OZ)) > 1.0;
        if (mode === 'comb') {
          if (gone) return homeward();
          f.face = -side;
          const was = t - dt;
          f.pic = Math.floor(t / (what === 2 ? 0.14 : 0.24)) % 2 ? 'comb1' : 'comb2';
          if (Math.floor(was / 0.7) !== Math.floor(t / 0.7)) sfx.rustle(0.5);
          if (t > (what === 2 ? 2.8 : 1.9)) {
            mode = 'find';
            t = 0;
            if (what === 2) sfx.boing();
            else sfx.pop();
          }
          return;
        }
        if (mode === 'find') {
          f.pic = ['findLeaf', 'findFlower', 'findBanana'][what];
          if (t > (what === 2 ? 1.7 : 1.4)) {
            t = 0;
            if (what === 2) homeward();
            else mode = 'keep';
            if (what === 0) sfx.nibble();
            else if (what === 1) sfx.giggle();
          }
          return;
        }
        if (mode === 'keep') {
          f.pic = what ? 'flowerHat' : 'eatLeaf';
          if (t > 1.6) {
            flower = what === 1;
            homeward();
          }
          return;
        }
        if (mode === 'home') {
          const banana = what === 2 && f.pic !== 'walk1' && f.pic !== 'walk2' && f.pic !== 'comb1' && f.pic !== 'comb2';
          if (
            go(
              f,
              HOME[0],
              HOME[2],
              1.5,
              dt,
              banana ? ['carry1', 'carry2'] : flower ? ['walkF1', 'walkF2'] : ['walk1', 'walk2']
            )
          ) {
            f.face = 1;
            t = 0;
            if (banana) {
              mode = 'share';
              little.eat(4);
              sfx.munch();
            } else mode = null;
          }
          return;
        }
        if (mode === 'share') {
          f.pic = Math.floor(t / 0.45) % 2 ? 'eatBanana1' : 'eatBanana2';
          if (t > 4) {
            mode = null;
            t = 0;
          }
        }
      }
    };
  })();

  const all = { naaap: mimic, slingeraap: swinger, aapkind: little, moederaap: mother };
  return {
    ...all,
    state: () => Object.fromEntries(Object.entries(all).map(([k, q]) => [k, q.state()])),
    step({ dt }) {
      for (const q of Object.values(all)) q.step(dt);
    }
  };
}
