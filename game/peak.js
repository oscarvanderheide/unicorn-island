// What makes the meadow's mountain a mountain (docs/islands/wei-east-plan.md; Oscar, 2026-12-22: "maybe we can add some
// fun things to climb it, because now it's maybe a little bit too easy"; what they are is Claude's):
//   ropeBridge   planks on two ropes over a chasm between two ledges. They dip under her as she goes, and creak
//   crags        the folded-paper peaks behind the ledges
//   waterSlide   a wooden flume from the spring on the top down into the tarn: the way down as a treat. (First a zipline;
//                Oscar, 2026-12-22: "we already have a zipline ... if you have another fun alternative thats also fine")
// All think in the set's measure.
import { run } from './sister.js';
import { THREE, paper, facet, rng, clamp, inPoly } from './kit.js';
import { waterPaper } from './gorge.js';

const mesh = (geo, col) => {
  const m = new THREE.Mesh(geo, paper(col));
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
};

/** from a to b ([x, z] each) at height y, w wide (the floor reaches `over` onto each ledge). ledges: the outlines of the
 *  rock at both ends: the outer planks lie on top of the rock, over its crooked edge, and each post stands on it, a hand's
 *  width in. (They went by a and b alone: the first plank ran through the rock and a post hung over the drop, Oscar 2026-12-24) */
export function ropeBridge(S, a, b, y, o = {}) {
  const { girl, sfx } = S,
    w = o.width || 0.8,
    over = o.over ?? 0.5,
    [ox, oz] = S.at([0, 0]),
    dx = b[0] - a[0],
    dz = b[1] - a[1],
    L = Math.hypot(dx, dz),
    ux = dx / L,
    uz = dz / L,
    nx = -uz,
    nz = ux;
  const P = (t, s) => [a[0] + ux * t + nx * s, a[1] + uz * t + nz * s];
  // how far along the bridge the rock begins or ends, at `s` beside its middle
  const rim = (end, s) => {
      const pts = o.ledges && o.ledges[end],
        d = end ? -0.02 : 0.02;
      if (!pts) return end ? L : 0;
      let t = end ? L + 1.2 : -1.2;
      while (inPoly(pts, ...P(t, s)) && Math.abs(t - L / 2) > 0.1) t += d;
      return t;
    },
    rims = [0, 1].map(e => [-w / 2, 0, w / 2].map(s => rim(e, s))),
    t0 = Math.min(...rims[0]) - 0.14,
    t1 = Math.max(...rims[1]) + 0.14,
    TOP = 0.055;
  S.floor(
    y + (o.ledges ? TOP : 0),
    [P(-over, w / 2), P(L + over, w / 2), P(L + over, -w / 2), P(-over, -w / 2)],
    0,
    o.band ?? 0.6
  );
  const g = new THREE.Group();
  g.userData.live = true;
  S.root.add(g);
  const planks = [],
    n = Math.max(4, Math.round((t1 - t0) / 0.24));
  for (let i = 0; i <= n; i++) {
    const t = t0 + (i / n) * (t1 - t0),
      [x, z] = P(t, 0),
      m = mesh(new THREE.BoxGeometry(0.17, 0.04, w * 0.95), i % 3 === 1 ? '#a77e54' : '#b98d5e');
    m.position.set(x, y + TOP - 0.02, z);
    m.rotation.y = -Math.atan2(dz, dx);
    g.add(m);
    planks.push({ m, t, x, z, dip: 0 });
  }
  // the posts at both ends and the two ropes, hand-high, sagging a little
  const ropeMat = paper('#c9b48a');
  for (const s of [-1, 1]) {
    const from = rim(0, s * (w / 2 + 0.06)) - 0.2,
      to = rim(1, s * (w / 2 + 0.06)) + 0.2;
    for (const t of [from, to]) {
      const [x, z] = P(t, s * (w / 2 + 0.06)),
        p = mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.9, 6), '#8d6a48');
      p.position.set(x, y + 0.42, z);
      g.add(p);
    }
    const pts = [];
    for (let i = 0; i <= 12; i++) {
      const t = from + (i / 12) * (to - from),
        [x, z] = P(t, s * (w / 2 + 0.06));
      pts.push(new THREE.Vector3(x, y + 0.72 - 0.18 * Math.sin((i / 12) * Math.PI), z));
    }
    const rope = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.016, 5), ropeMat);
    g.add(rope);
    // the little ropes from the rail down to the planks
    for (let i = 1; i < 6; i++) {
      const t = from + (i / 6) * (to - from),
        [x, z] = P(t, s * (w / 2 + 0.03)),
        h = 0.72 - 0.18 * Math.sin((i / 6) * Math.PI),
        r = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, h, 3), ropeMat);
      r.position.set(x, y + h / 2, z);
      g.add(r);
    }
  }
  let on = false,
    was = false,
    crossed = 0,
    creak = 0;
  return {
    state: () => ({ here: on, crossed }),
    step({ dt }) {
      const gx = girl.x - ox,
        gz = girl.z - oz,
        t = (gx - a[0]) * ux + (gz - a[1]) * uz,
        s = (gx - a[0]) * nx + (gz - a[1]) * nz,
        now = !S.playing() && t > 0 && t < L && Math.abs(s) < w && Math.abs((girl.y || 0) - y) < 0.5;
      if (now && !on) {
        sfx.squeak?.();
        creak = 0.7;
      }
      if (on && !now && t >= L) crossed++;
      on = now;
      // under her the planks dip, most where she stands, and spring back after
      const mid = Math.sin(Math.max(0, Math.min(1, t / L)) * Math.PI);
      for (const p of planks) {
        const want =
          on && p.t > rims[0][1] + 0.3 && p.t < rims[1][1] - 0.3 ? 0.13 * mid * Math.exp(-(((p.t - t) / 0.7) ** 2)) : 0;
        p.dip += (want - p.dip) * Math.min(1, dt * 8);
        p.m.position.y = y + TOP - 0.02 - p.dip;
      }
      if (on) {
        girl.lift = -0.13 * mid + 0.012 * Math.sin(performance.now() / 90);
        creak -= dt;
        if (creak <= 0 && girl.walking) {
          creak = 0.9;
          sfx.squeak?.();
        }
      } else if (was) girl.lift = 0;
      was = on;
    }
  };
}

/** crags: faceted peaks of folded paper standing behind and between the ledges, so the tiers are the front of one mountain
 *  and not a stack. list: [x, z, radius, height, snow (how far down the white cap comes, 0..1, or 0),
 *  green (how far up the grass climbs, 0..1, or 0)] */
export function crags(S, list, cols = ['#a59b99', '#918a8e', '#b1a8a4']) {
  const g = new THREE.Group();
  S.root.add(g);
  list.forEach(([x, z, r, h, snow, green], i) => {
    // (for flying over it: a cone, as a few round slices)
    for (const [low, top] of [
      [0, 0.35],
      [0.35, 0.65],
      [0.65, 1]
    ])
      S.peak([x, z, r * 1.15 * (1 - low) ** 0.86], h * top);
    const R = rng(5100 + i * 13),
      N = 7 + (i % 2),
      // the same crooked cone for the rock and its snow: rings of points, each pushed in or out a little
      wob = Array.from({ length: N }, () => 0.84 + R() * 0.32),
      turn = R() * 6.283,
      at = (j, v) => {
        const a = turn + (j / N) * 6.283,
          q =
            r *
            (1 - v) ** 0.86 *
            (1 + (wob[j % N] - 1) * (1 - v * 0.4)) *
            (v > 0.05 && v < 0.95 ? 0.94 + 0.12 * ((j * 3 + Math.round(v * 10)) % 2) : 1);
        return [Math.cos(a) * q, v * h, Math.sin(a) * q];
      };
    const body = (levels, col, grow, ragged = 0) => {
      // (`ragged`: which of its rings is the uneven edge)
      const v = [];
      for (let l = 0; l < levels.length - 1; l++)
        for (let j = 0; j < N; j++) {
          const p = (jj, ll) => {
              const zig = grow && ll === ragged ? (jj % 2 ? -0.07 : 0.05) : 0,
                [px, py, pz] = at(jj % N, levels[ll] + zig);
              return [px * (1 + grow), py + grow * 0.6, pz * (1 + grow)];
            },
            A = p(j, l),
            B = p(j + 1, l),
            C = p(j + 1, l + 1),
            D = p(j, l + 1);
          v.push(...A, ...C, ...B, ...A, ...D, ...C);
        }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
      const uv = [];
      for (let k = 0; k < v.length; k += 3) uv.push((v[k] + v[k + 2]) * 0.5, v[k + 1] * 0.5);
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, paper(col));
      m.castShadow = m.receiveShadow = true;
      m.position.set(x, 0, z);
      g.add(m);
    };
    body([0, 0.3, 0.58, 0.8, 1], cols[i % cols.length], 0);
    if (snow) body([1 - snow, 1 - snow * 0.45, 1], '#f6f3ec', 0.05);
    if (green) {
      body([0, green * 0.5, green], '#93a558', 0.035, 2);
      body([0, green * 0.4, green * 0.72], '#b3bd68', 0.06, 2);
    }
    const [wx, wz] = S.at([x, z]);
    S.solid({ x: wx, z: wz, r: r * 0.8 });
  });
  return g;
}

/** needles: what is left standing of the rock where a mountain has split: broad at the foot, where they run into one another,
 *  thin in the waist, a wider head of harder rock with grass on it that she can hop onto. list: { x, z, r (its head), y (its
 *  top), lean ([x, z]: how far its foot stands from under its head), seed }; cols: [rock, layers]. Gives back of each { pts, h }: the outline of its head, and
 *  at(y): its outline there */
export function needles(S, list, cols) {
  const g = new THREE.Group();
  S.root.add(g);
  // [how far up, how wide]
  const SHAPE = [
    [0, 2.5],
    [0.16, 1.95],
    [0.34, 1.5],
    [0.52, 1.12],
    [0.68, 0.8],
    [0.8, 0.7],
    [0.88, 0.94],
    [0.94, 1.04],
    [1, 1]
  ];
  return list.map(({ x, z, r, y, lean = [0, 0], seed }) => {
    const R = rng(seed),
      N = 8,
      Y0 = -0.9,
      wob = Array.from({ length: N }, () => 0.86 + R() * 0.28),
      turn = R() * 6.283,
      rough = SHAPE.map(() => Array.from({ length: N }, () => 0.95 + R() * 0.1)),
      point = (j, v, grow = 0) => {
        let l = 0;
        while (l < SHAPE.length - 2 && SHAPE[l + 1][0] < v) l++;
        const k = clamp((v - SHAPE[l][0]) / (SHAPE[l + 1][0] - SHAPE[l][0]), 0, 1),
          w = (SHAPE[l][1] * rough[l][j % N] * (1 - k) + SHAPE[l + 1][1] * rough[l + 1][j % N] * k) * wob[j % N] * r + grow,
          a = turn + (j / N) * 6.283;
        return [x + lean[0] * (1 - v) + Math.cos(a) * w, Y0 + v * (y - Y0), z + lean[1] * (1 - v) + Math.sin(a) * w];
      },
      sheet = (rows, col, grow = 0) => {
        const v = [],
          uv = [];
        for (let l = 0; l < rows.length - 1; l++)
          for (let j = 0; j < N; j++) {
            const A = point(j, rows[l](j), grow),
              B = point(j + 1, rows[l](j + 1), grow),
              C = point(j + 1, rows[l + 1](j + 1), grow),
              D = point(j, rows[l + 1](j), grow);
            v.push(...A, ...C, ...B, ...A, ...D, ...C);
          }
        for (let k = 0; k < v.length; k += 3) uv.push((v[k] + v[k + 2]) * 0.5, v[k + 1] * 0.5);
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
        geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
        geo.computeVertexNormals();
        const m = new THREE.Mesh(geo, col);
        m.castShadow = m.receiveShadow = true;
        g.add(m);
      };
    sheet(SHAPE.map(([v]) => () => v), cols[0]);
    // layers of other rock round it, as round the ledges
    for (const v of [0.3, 0.46, 0.63, 0.77, 0.9]) {
      const a = v + (R() - 0.5) * 0.04,
        ph = R() * 6.283,
        at = j => a + 0.01 * Math.sin((j % N) * 1.6 + ph),
        th = 0.012 + R() * 0.012;
      sheet([at, j => at(j) + th], cols[1], 0.018);
    }
    const at = h => Array.from({ length: N }, (_, j) => (p => [p[0], p[2]])(point(j, (h - Y0) / (y - Y0))));
    return { pts: at(y), h: y, at };
  });
}

/** a water slide: a wooden flume from the mountain's top down into the tarn, water running in it all day. On the top she
 *  sits down in it and off she goes, faster and faster, her unicorn behind her, SPLASH into the water at its end.
 *  path: [x, y, z] each, from its mouth to its end over the water. o: { stand ([x, z] on the top where she steps in), ground
 *  ((x, z) => what a leg stands on, or null for no leg), up (then: gets her up to the top first), into ([x, z] where she
 *  lands), sister (her sister, when she stands ready to come along, or null), sisterDown (what she does once she is in the water), wet (() => after the splash) } */
export function waterSlide(S, path, o) {
  const { girl, sfx } = S,
    uni = S.uni,
    [ox, oz] = S.at([0, 0]),
    curve = new THREE.CatmullRomCurve3(
      path.map(p => new THREE.Vector3(...p)),
      false,
      'centripetal'
    ),
    LEN = curve.getLength(),
    N = Math.round(LEN * 3.2),
    g = new THREE.Group();
  g.userData.live = true;
  S.root.add(g);
  const wood = ['#b98d5e', '#a77e54'],
    pts = curve.getSpacedPoints(N),
    // (level across, however steep it runs)
    across = i => {
      const a = pts[Math.max(0, i - 1)],
        b = pts[Math.min(N, i + 1)],
        l = Math.hypot(b.x - a.x, b.z - a.z) || 1;
      return [-(b.z - a.z) / l, (b.x - a.x) / l];
    };
  // a sheet folded along the way: `cut` gives its two edges as [sideways, up]
  const strip = (e0, e1, i0, i1, mat, uvw) => {
    const v = [],
      uv = [];
    for (let i = i0; i < i1; i++) {
      const c = (k, e) => {
          const [nx, nz] = across(k);
          return [pts[k].x + nx * e[0], pts[k].y + e[1], pts[k].z + nz * e[0]];
        },
        A = c(i, e0),
        B = c(i, e1),
        C = c(i + 1, e1),
        D = c(i + 1, e0);
      v.push(...A, ...B, ...C, ...A, ...C, ...D);
      const u0 = 0,
        u1 = uvw || 0.4,
        w0 = (-i * LEN) / N / 2.4,
        w1 = (-(i + 1) * LEN) / N / 2.4;
      uv.push(u0, w0, u1, w0, u1, w1, u0, w0, u1, w1, u0, w1);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = m.receiveShadow = true;
    g.add(m);
    return m;
  };
  const both = { side: THREE.DoubleSide };
  // the trough in lengths of plank, two browns by turns, its two sides standing out
  for (let i = 0; i < N; i += 4) {
    const mat = paper(wood[(i / 4) % 2], both),
      j = Math.min(N, i + 4);
    strip([-0.3, 0], [0.3, 0], i, j, mat);
    strip([-0.42, 0.3], [-0.3, 0], i, j, mat);
    strip([0.3, 0], [0.42, 0.3], i, j, mat);
  }
  S.glue(g);
  const water = strip([-0.33, 0.07], [0.33, 0.07], 0, N, waterPaper(), 0.4);
  water.castShadow = false;
  // legs under it, a pair of poles with a crossbar, where there is something to stand on
  const legs = new THREE.Group();
  S.root.add(legs);
  for (let i = 5; i < N - 2; i += 9) {
    const p = pts[i],
      y0 = o.ground(p.x, p.z);
    if (y0 === null || p.y - y0 < 0.5) continue;
    const [nx, nz] = across(i);
    for (const s of [-1, 1]) {
      const h = p.y - y0,
        leg = mesh(facet(new THREE.CylinderGeometry(0.05, 0.065, h, 6)), '#8d6a48');
      leg.position.set(p.x + nx * s * 0.34, y0 + h / 2, p.z + nz * s * 0.34);
      legs.add(leg);
    }
  }
  // the spring at its mouth: round stones, and water welling up between them
  const foam = [];
  const white = paper('#fbfdfc', { extra: { emissive: '#dff2f7', emissiveIntensity: 0.35 } });
  const end = pts[N];
  // (the spring's own stones stand beside and behind its mouth, grey as rock: white and in the flume they read as a rock
  // poking through it. Oscar, 2026-12-24)
  const [mx, mz] = across(0),
    stone = paper('#cbc5d6');
  for (const [side, back, r] of [
    [-0.56, 0.05, 0.14],
    [0.56, 0.1, 0.11],
    [0.05, 0.3, 0.17]
  ]) {
    const f = new THREE.Mesh(facet(new THREE.IcosahedronGeometry(r, 1)), stone),
      // (back: against the way the water goes, which is (mz, -mx))
      bx = -mz * back,
      bz = mx * back;
    f.position.set(pts[0].x + mx * side + bx, pts[0].y - 0.05, pts[0].z + mz * side + bz);
    g.add(f);
  }
  // white water where it ends
  for (let i = 3; i < 9; i++) {
    const f = new THREE.Mesh(facet(new THREE.IcosahedronGeometry(0.1 + (i % 3) * 0.03, 1)), white),
      a = i * 0.7;
    g.add(f);
    f.position.set(end.x + Math.cos(a) * 0.35, 0.06, end.z + Math.sin(a) * 0.3 + 0.1);
    foam.push({ f, y: f.position.y, k: i * 1.7 });
  }
  const hit = new THREE.Group();
  for (let i = 2; i < N; i += 5) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.9, 1.0), new THREE.MeshBasicMaterial({ visible: false }));
    b.position.copy(pts[i]);
    hit.add(b);
  }
  hit.userData.live = true;
  S.root.add(hit);
  const T = o.time || 6.2,
    ease = k => k * k * (3 - 2 * k),
    stand = [o.stand[0] + ox, o.stand[1] + oz],
    into = [o.into[0] + ox, o.into[1] + oz];
  let t = -1,
    rides = 0,
    from = null,
    along = [], // (who comes down behind her: her sister, when she is up there (hatch.js), and her unicorn)
    splashed = false,
    out = null;
  // how far down after q seconds: away slowly, then quicker and quicker
  const far = q => {
      const k = clamp(q / T, 0, 1);
      return k < 0.2 ? (k * k) / 0.4 / 0.9 : (k - 0.1) / 0.9;
    },
    v = new THREE.Vector3(),
    w = new THREE.Vector3();
  const place = (f, k) => {
    curve.getPointAt(clamp(k, 0, 1), v);
    curve.getTangentAt(clamp(k, 0, 1), w);
    f.x = v.x + ox;
    f.z = v.z + oz;
    f.lift = 0;
    f.floatY = f.y = v.y + 0.1;
    if (Math.abs(w.x) > 0.12) f.face = Math.sign(w.x);
    f.view = 'side';
    f.walking = false;
    f.lean = -f.face * Math.atan2(-w.y, Math.hypot(w.x, w.z)) * 0.5;
  };
  // off its end in a little arc, into the water
  const fling = (f, q, a, to) => {
    const k = Math.min(1, q / 0.45);
    f.x = a[0] + (to[0] - a[0]) * k;
    f.z = a[1] + (to[1] - a[1]) * k;
    f.floatY = f.y = Math.max(0, a[2] * (1 - k) + 0.7 * Math.sin(k * Math.PI));
    f.lean = 0;
    return k >= 1;
  };
  const splash = f => {
    sfx.splash();
    S.confetti(f.x, 0.25, f.z, ['#ffffff', '#b9e4ee', '#8fd0e2'], 26, undefined, 3);
  };
  const toy = {
    rate: 1.5,
    look: null,
    shot: {
      span: 8,
      tall: 6.5,
      rise: 0.3,
      riseTall: 0.4,
      ly: 0,
      fy: 1,
      fx: 1,
      fz: 1,
      lag: 1,
      yaw: 0,
      dof: 0.4,
      range: 3,
      min: 4
    },
    step(dt) {
      t += dt;
      const k = far(t);
      if (t < T) {
        place(girl, k);
        // (into it from where she stands, in a moment, not at once)
        if (t < 0.35) {
          girl.x = from[0] + (girl.x - from[0]) * ease(t / 0.35);
          girl.z = from[1] + (girl.z - from[1]) * ease(t / 0.35);
        }
        girl.poseName = 'sit';
        if (Math.floor(t * 9) !== Math.floor((t - dt) * 9))
          S.confetti(girl.x, girl.y + 0.15, girl.z, ['#ffffff', '#b9e4ee'], 2, undefined, 0.7);
        if (Math.floor(t * 1.2) !== Math.floor((t - dt) * 1.2)) sfx.swish(1);
        toy.look = [girl.x, girl.z];
        toy.shot.span = 8 + 5 * Math.sin(Math.min(1, k * 1.15) * Math.PI);
        out = null;
      } else if (!splashed) {
        out = out || [girl.x, girl.z, girl.y];
        girl.poseName = 'up';
        if (fling(girl, t - T, out, into)) {
          splashed = true;
          girl.floatY = undefined;
          girl.poseName = null;
          splash(girl);
          o.wet?.();
        }
      }
      for (const r of along) {
        const f = r.f;
        if (r.done || (f === uni && uni.away)) continue;
        if (r.t < 0) {
          // (one after the other: she stays where she waits until the one before her is well away, walks to the mouth, and
          // only then goes in. Started by the clock, her sister slid through the unicorn, who stood at the mouth)
          const before = r.after && !uni.away ? (r.after.done ? T : r.after.t) : t;
          if (f === uni) uni.busy = true;
          else f.sliding = true;
          if (before < 0.7) continue;
          const there = run(f, stand[0], stand[1], dt, 1.7);
          if (f === uni) uni.strolling = !there;
          if (!there || before < 1.3) continue;
          f.way = null;
          r.t = 0;
        }
        r.t += dt;
        if (r.t < T) {
          r.from = r.from || [f.x, f.z];
          if (f !== uni) f.poseName = 'sit';
          f.with = girl;
          place(f, far(r.t));
          if (r.t < 0.35) {
            f.x = r.from[0] + (f.x - r.from[0]) * ease(r.t / 0.35);
            f.z = r.from[1] + (f.z - r.from[1]) * ease(r.t / 0.35);
          }
          continue;
        }
        if (!r.off) {
          r.off = [f.x, f.z, f.y];
          if (f !== uni) f.poseName = 'up';
        }
        if (fling(f, r.t - T, r.off, r.to)) {
          r.done = true;
          f.floatY = undefined;
          f.with = null;
          splash(f);
          if (f === uni) uni.busy = false;
          else {
            f.poseName = null;
            f.sliding = false;
            f.swims = true;
            r.home();
          }
        }
      }
      if (splashed && t > T + 1.0 && along.every(r => r.done || (r.f === uni && uni.away))) {
        t = -1;
        girl.view = 'front';
        S.stopPlay();
      }
    }
  };
  const go = () => {
    if (S.playing() || t >= 0) return;
    t = 0;
    rides++;
    splashed = false;
    from = [girl.x, girl.z];
    along = [];
    const z = o.sister && o.sister(),
      hers = uni && !uni.away && !uni.waits ? { f: uni, t: -1, to: [into[0] - 0.8, into[1] - 0.55] } : null;
    if (hers) along.push(hers);
    if (z)
      along.push({
        f: z,
        t: -1,
        after: hers, // (first the unicorn, then her sister)
        to: [into[0] + 0.8, into[1] + 0.4] /* (clear of the otter, which floats further back) */,
        home: () => o.sisterDown(z)
      });
    toy.look = from;
    S.play(toy);
    sfx.whoosh();
  };
  S.tap(
    hit,
    () => {
      if (S.playing() || t >= 0) return;
      const there = () => S.walkThen(stand[0], stand[1], go, 0.4);
      if (Math.abs((girl.y || 0) - o.topY) < 0.5) there();
      else o.up(there);
    },
    'waterglijbaan'
  );
  let clock = 0;
  return {
    state: () => ({ riding: t >= 0, rides, t }),
    /** a spot in the flume, `k` of the way down (0 to 1), in the world's measure, which way it runs there
     *  (dx, dy), and which way its right-hand edge is (nx, nz): the inside of the bend, and the side seen from the basin higher up */
    at: k => {
      const p = curve.getPointAt(clamp(k, 0, 1)),
        d = curve.getTangentAt(clamp(k, 0, 1));
      const l = Math.hypot(d.x, d.z) || 1;
      return { x: p.x + ox, y: p.y, z: p.z + oz, dx: d.x, dy: d.y, nx: -d.z / l, nz: d.x / l };
    },
    step({ dt }) {
      clock += dt;
      for (const { f, y, k } of foam) {
        const q = Math.sin(Math.floor(clock * 12) * 0.55 + k);
        f.position.y = y + 0.04 * q;
        f.scale.setScalar(1 + 0.18 * q);
      }
    }
  };
}
