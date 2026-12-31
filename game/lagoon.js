// The bathing bay on the beach (Oscar: "the beach area actually could use a nice area where people/animals are swimming
// and where we could swim as well"; then "the lagoon in the beach area is too small and feels cramped. i was actually more
// thinking like having part of the sea be different, lighter calmer style where we can swim in"; and 2026-12-22: "much wider.
// the swimming should be a fun activity now its too constrained ... cover like (almost?) the entire south coast line"). The sea
// south of the sand, from the big dune's foot to the boat's jetty, is calm and light: flat sheets of pale paper laid on the water in three tones (palest by the sand), the
// waves of the open sea cut round it, a white foam edge and a line of orange and cream floats where it ends. He picked this
// look from the mockup (zwemzee.html, look B). Anybody may swim in it: she walks in down a smooth slope (shore.js), no snorkel, and
// swims the crawl (paper.js, the pose 'swim').
// Whoever swims makes rings on the water, white paper growing in three held steps.
//   the girl in the ring    paddles round in the shallows. A tap: she tries to dive, and the ring holds: legs in the air,
//                           and up again with a plop. When the girl swims beside her: she takes hold and is towed along
//   the grandpa             floats on his back past the diving board, eyes shut. A tap: he blows a fountain like a whale, then
//                           wiggles his toes and waves
//   the snorkel boy         swims to and fro far out. A tap: face in, and he is under; only the tip of his snorkel goes
//                           across the water, then he comes up and blows the water out of it
//   the seals               on their own flat rock in the east: tapped, they swim with her and leap over her (sealplay.js)
//   the rubber duck         a big yellow one to ride. A tap: she climbs on (it squeaks) and sits; the stick, the arrows or a
//                           finger on the water paddle it about; the get-off button and she slides off into the water
//   the paddle board        lies ready by the diving jetty: she stands on it and paddles it wherever she likes (supboard.js)
// The swimmers wait while she is close by and look at her (the world waits for the child). They make a sound only when tapped.
import { THREE, rng, paper, slab, inPoly, edgeDist, whiteEdge, circlePts } from './kit.js';
import { CARDS4 } from './cards4.js';
import { divingBoard } from './divingboard.js';
import { beachBalls } from './lagoonballs.js';
import { sealPlay, rockEdge } from './sealplay.js';
import { slopeShore } from './shore.js';
import { supBoard } from './supboard.js';

const DEEP = '#8fcdcb',
  MID = '#a6dad5',
  SHALLOW = '#c4e9e1',
  FOAM = '#eaf7f4',
  SIDE = '#7fbcc0',
  SAND_Y = -0.32, // (the dry sand: H_SAND in set-strand.js)
  SPLASH = ['#8fc3cc', '#f6efe2', '#bfe6e2'];

/** the furthest z inside the outline `p` along x (its south edge there), or null */
function southOf(p, x) {
  let best = null;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, zi] = p[i],
      [xj, zj] = p[j];
    if (xi > x !== xj > x) {
      const z = zi + ((x - xi) / (xj - xi)) * (zj - zi);
      if (best === null || z > best) best = z;
    }
  }
  return best;
}
/** an outline with a point every `d` steps along it (the sea's rows are cut round what they find near their own line) */
function dense(p, d = 0.3) {
  const out = [];
  for (let i = 0; i < p.length; i++) {
    const [ax, az] = p[i],
      [bx, bz] = p[(i + 1) % p.length],
      n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / d));
    for (let k = 0; k < n; k++) out.push([ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n]);
  }
  return out;
}

/** the bay's outline (the set's measure): from its west end `x0` along the sand's south shore (a little under the sand,
 *  which covers it) to the east, then out round the floats and back up its own west side to the sand. `out` grows it to
 *  seaward. (Oscar, 2026-11-30: "the lagoon needs to be made larger and be completely surrounded by the floating thingies
 *  as border. dont use the wooden pier as border"; 2026-12-22: the pier is gone, and the bay takes the whole south coast) */
const EAST = 14.4;
function bayOutline(sand, x0, out = 0) {
  const C = [2.4, 12.5],
    R = rng(571),
    p = [];
  for (let x = x0; x <= EAST - 0.5; x += 0.3) p.push([x, southOf(sand, x) + 0.3]);
  const rim = [
    [15.6, 3.7],
    [17.8, 6.2],
    [19.9, 9.4],
    [20.4, 12.8],
    [19, 16.4],
    [15.8, 18.9],
    [11.6, 20.2],
    [6, 20.4],
    [0, 19.8],
    [-6, 18.4],
    [-11, 16.2],
    [-14.6, 13.6],
    [-16.2, 11.4],
    [-16.3, 9.9]
  ];
  for (const [x, z] of rim) {
    const dx = x - C[0],
      dz = z - C[1],
      l = Math.hypot(dx, dz);
    p.push([x + (dx / l) * out + (R() - 0.5) * 0.06, z + (dz / l) * out + (R() - 0.5) * 0.06]);
  }
  if (out) {
    const [x, z] = p[0];
    p.unshift([x - out, z]);
  } // (grown: its west end a little further out too)
  return dense(p);
}

// the seals' rock out in the east, and round it how near the duck's middle may come, and a ball's
const ROCK = [11.0, 15.6],
  duckRock = rockEdge(ROCK, 0.75, 0.4),
  ballRock = rockEdge(ROCK, 0.3),
  rock = rockEdge(ROCK),
  /** how far (x, z) of the set is from the rock's edge, below 0 on it */
  offRock = (x, z) => (inPoly(rock, x, z) ? -1 : 1) * edgeDist(rock, x, z);

/** the bay: `y` is its floor (the water's height: she swims there), `sand` the beach's outline, `x0` its west end (by the big dune's foot) */
export function lagoon(S, { y, sand, x0 }) {
  const { girl, sfx } = S,
    [ox, oz] = S.at([0, 0]),
    W = ([x, z]) => [x + ox, z + oz];
  const pts = bayOutline(sand, x0),
    TOP = y + 0.022;
  /* ---------------- the water: flat paper in three tones, foam where it meets the sea, a line of floats ---------------- */
  {
    const R = rng(77),
      far = x => southOf(pts, x) ?? 0,
      shore = x => southOf(sand, Math.min(EAST, Math.max(x, x0))) + 0.3;
    // a band from the sand out to about `d` from the shore, its outer edge wavy, never past the bay's own edge
    // (the shallows run out to nothing at both ends of the shore)
    const taper = x => {
      const u = Math.max(0, Math.min(1, (x - x0) / 5, (EAST - 0.2 - x) / 3.4));
      return u * u * (3 - 2 * u);
    };
    const band = (d, wob, ph) => {
      const p = [];
      for (let x = x0 + 0.05; x <= EAST - 0.3; x += 0.3)
        p.push([
          x,
          Math.min(shore(x) + (d + Math.sin(x * 0.9 + ph) * wob) * taper(x) + (R() - 0.5) * 0.05, far(x) - 0.25)
        ]);
      for (let x = EAST - 0.3; x >= x0 + 0.05; x -= 0.3) p.push([x, shore(x) - 0.1]);
      return p;
    };
    S.root.add(slab(pts, TOP, TOP + 1.05, paper(DEEP), paper(SIDE)));
    S.root.add(slab(band(5.2, 0.5, 1), TOP + 0.006, 0.006, paper(MID), whiteEdge));
    S.root.add(slab(band(2.9, 0.35, 4), TOP + 0.012, 0.006, paper(SHALLOW), whiteEdge));
    // the foam: a thin white strip along the edge to the open sea (not under the sand)
    const edge = pts.filter(([x, z]) => z > shore(x) + 0.3); // (all round now: its west side too)
    for (let i = 0; i < edge.length - 1; i++) {
      const [ax, az] = edge[i],
        [bx, bz] = edge[i + 1],
        l = Math.hypot(bx - ax, bz - az);
      if (l > 0.6) continue;
      const nx = (bz - az) / l,
        nz = -(bx - ax) / l;
      S.root.add(
        slab(
          [
            [ax, az],
            [bx, bz],
            [bx - nx * 0.1, bz - nz * 0.1],
            [ax - nx * 0.1, az - nz * 0.1]
          ],
          TOP + 0.016,
          0.01,
          paper(FOAM),
          whiteEdge
        )
      );
    }
    // the floats, orange and cream, on a rope just outside the foam: from the sand in the east round to the sand in the west
    const line = bayOutline(sand, x0, 0.3).filter(([x, z]) => z > shore(x) + 0.95),
      at = []; // (all the way round, from the sand in the east to the sand in the west)
    for (const p of line)
      if (!at.length || Math.hypot(p[0] - at[at.length - 1][0], p[1] - at[at.length - 1][1]) > 0.55) at.push(p);
    const rope = new THREE.CatmullRomCurve3(at.map(([x, z]) => new THREE.Vector3(x, TOP + 0.04, z)));
    const rm = new THREE.Mesh(new THREE.TubeGeometry(rope, at.length * 6, 0.018, 5), paper('#f4ecdc'));
    rm.castShadow = true;
    S.root.add(rm);
    at.forEach(([x, z], i) => {
      const [nx, nz] = at[i + 1] || at[i - 1],
        // (six folded sides: folded card, not a smooth round)
        m = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.11, 0.2, 6),
          paper(i % 2 ? '#fcf8f1' : '#e2803e', { extra: { flatShading: true } })
        );
      m.rotation.set(0, -Math.atan2(nz - z, nx - x), Math.PI / 2, 'YXZ');
      m.position.set(x, TOP + 0.05, z);
      m.castShadow = true;
      S.root.add(m);
    }); // (lying along the rope)
  }
  // the diving tower: a jetty out over the water at the quiet west end, a springboard off its platform into the open middle.
  // (Its floors come before the water's: the first floor that holds a spot wins, floorAt in paper.js)
  const plank = divingBoard(S, {
    x: -8.74,
    top: TOP,
    deck: y + 0.5, // (the pier's deck, -0.12, with the water at -0.62)
    shore: x => southOf(sand, x),
    splash: (...a) => splash(...a),
    ripple: (...a) => ripple(...a),
    W
  });
  // the sand runs down into the water in one smooth slope
  const slope = slopeShore(S, { sand, south: x => southOf(sand, x), x0, x1: EAST, dry: SAND_Y, top: TOP });
  // open water: anybody swims here (paper.js: S.water). Past the slope it gets deeper step by step, but soon: she walks in,
  // no jump (Oscar, 2026-12-04), and a step or two out she is in it to her middle (over two metres she seemed to stand on
  // the water, Oscar 2026-12-24)
  // (no water where the seals' rock stands: too low over it to be in her way by itself, and she swam into its rim. As wide as
  // it is drawn all round, and half her card more to the sides)
  S.floor(null, rockEdge(ROCK, 0.42, 0.2));
  S.water(y, pts, true, 0, { d: 0.9, land: [sand, slope] });
  const inside = (x, z, m = 0.45) => inPoly(pts, x, z) && edgeDist(pts, x, z) > m; // (the set's measure)
  const near = (f, d) => Math.hypot(girl.x - f.x, girl.z - f.z) < d,
    local = (x, z) => [x - ox, z - oz];
  const inWater = () => !girl.lift && girl.swimming && inside(...local(girl.x, girl.z), 0);
  /** a card floating in the water: its drawing's waterline `wl` (drawing units from the top) at the surface */
  const floater = (name, spec, wl) => {
    const f = S.figure(name, spec);
    f.base = TOP - ((spec.h - wl) / spec.h) * spec.size + 0.012;
    f.floatY = f.y = f.base;
    return f;
  };
  const bob = (f, time, ph, a = 0.014) => {
    f.floatY = f.base + Math.sin(time * 1.7 + ph) * a;
  };
  const splash = (x, z, n = 10, v = 2.2, up = 0.2) => S.confetti(x, TOP + up, z + 0.05, SPLASH, n, undefined, v);
  // rings on the water round whoever swims: a few rings of white paper, kept and used again, each growing in three held steps
  const ringGroup = new THREE.Group();
  ringGroup.userData.live = true;
  S.root.add(ringGroup);
  // (Oscar, 2026-12-01: "the white circles ... are nice on the one hand but very distracting too": thinner, each fading into
  // the water as it grows, and only round who is on the move, now and then)
  const ringCol = new THREE.Color(FOAM),
    waterCol = new THREE.Color(MID);
  const rings = [...Array(10)].map(() => {
    const mat = paper(FOAM).clone();
    const m = slab(circlePts(0.25, 1, 28), TOP + 0.02, 0.004, mat, mat, [circlePts(0.232, 2, 28).reverse()]);
    m.userData.mat = mat;
    m.castShadow = false;
    m.visible = false;
    ringGroup.add(m);
    return { m, t: 9 };
  });
  const ripple = (x, z) => {
    const r = rings.find(q => q.t > 0.9);
    if (!r) return;
    const [lx, lz] = local(x, z);
    r.t = 0;
    r.m.position.set(lx, 0, lz + 0.02);
    r.m.visible = true;
  };
  const stepRings = dt => {
    for (const r of rings) {
      if (r.t > 0.9) continue;
      r.t += dt;
      const st = Math.min(2, Math.floor(r.t / 0.3)),
        s = 1 + st * 0.5;
      r.m.scale.set(1.6 * s, 1, s);
      r.m.userData.mat.color.copy(ringCol).lerp(waterCol, 0.35 + st * 0.3);
      if (r.t > 0.9) r.m.visible = false;
    }
  };
  const ringClock = new Map(),
    ringAt = new Map();

  /* ---------------- who swims here ---------------- */
  // each goes round its own loop (`way(u)`: a place in the set's measure); it waits while she is close, and looks at her
  const swimmer = (name, spec, wl, way, speed, o = {}) => {
    const f = floater(name, spec, wl),
      q = { f, u: o.u || 0, mode: null, t: 0, taps: 0, wait: false, way, speed };
    [f.x, f.z] = W(way(q.u));
    f.face = o.face || 1;
    q.go = dt => {
      // along its loop, facing the way it goes
      const [x0] = W(way(q.u));
      q.u += speed * dt;
      const [x, z] = W(way(q.u));
      f.x = x;
      f.z = z;
      if (!o.face && Math.abs(x - x0) > 1e-4) f.face = Math.sign(x - x0);
    };
    q.look = () => {
      if (!o.face && Math.abs(girl.x - f.x) > 0.1) f.face = Math.sign(girl.x - f.x);
    }; // (the grandpa on his back does not turn round)
    q.idle = dt => {
      q.wait = near(f, 1.3);
      if (q.wait) q.look();
      else q.go(dt);
    };
    return q;
  };
  const loop = (x, z, ax, az) => u => [x + Math.cos(u) * ax, z + Math.sin(u) * az];

  // spread out over the bay, with water between them: the ring girl in the shallows before the lifeguard, the seals on their
  // rock in the east, the paddle board in the west, the duck in the middle; the snorkel boy west of the ring girl and the grandpa east of her
  // the girl in the ring: round and round in the shallows. A tap: she wants to dive, but the ring does not: down goes her head
  // and up go her legs, kicking, and plop, there she is again. Beside a girl who swims a tap makes her take hold, and she is
  // towed along (it only pulls when the line is tight) until a tap, or until the girl is out of the water, on a toy or gone
  const kid = swimmer('zwemkind', CARDS4.zwemkind, 150, loop(5.1, 9.6, 0.7, 0.25), 0.4); // (in the shallows where the lifeguard can see her)
  const LINE = 0.95,
    EASTMOST = 6.9; // (no further: there floats the grandpa)
  const towable = (x, z) => {
    const [lx, lz] = local(x, z);
    return lx < EASTMOST && inside(lx, lz, 0.4);
  };
  const letGo = () => {
    kid.f.with = null;
    kid.mode = 'wave';
    kid.t = 0;
    kid.back = true;
    sfx.hello();
    splash(kid.f.x, kid.f.z, 8, 1.8, 0.3);
  };
  kid.f.onTap = () => {
    if (kid.mode === 'tow') {
      if (kid.t > 0.6) letGo();
      return;
    }
    if (kid.mode && kid.mode !== 'back') return;
    kid.taps++;
    kid.look();
    kid.back = kid.back || kid.mode === 'back';
    kid.t = 0;
    if (inWater() && !S.playing() && near(kid.f, 2.2)) {
      kid.mode = 'tow';
      kid.tows = (kid.tows || 0) + 1;
      sfx.giggle();
      return;
    }
    kid.mode = 'dive';
    sfx.hop();
  };
  kid.f.act = tick => {
    const m = kid.mode,
      two = Math.floor(tick / 2) % 2;
    kid.f.setFrame(
      kid.hand > 0
        ? 4
        : m === 'dive'
          ? kid.t < 0.4
            ? 5
            : 6 + two
          : m === 'wave'
            ? 3
            : m === 'tow'
              ? 8
              : kid.wait
                ? 0
                : 1 + (Math.floor(tick / 4) % 2)
    );
  };
  /** her own beats: the dive, the tow, and the way back to where she swims */
  const stepKid = dt => {
    const f = kid.f,
      was = kid.t - dt,
      cross = q => was < q && kid.t >= q;
    if (kid.back && (kid.mode === 'wave' || kid.mode === 'back') && S.uni.g.visible) {
      // just let go, and the unicorn swims up behind: the ring bobs aside, out of its way and out of hers
      const uni = S.uni,
        close = [uni, girl].filter(o => Math.abs(f.x - o.x) < 1.1 && Math.abs(f.z - o.z) < 0.7);
      if (close.length) {
        if (close.includes(uni)) uni.stay = 2;
        const st = 1.3 * dt,
          side = f.x < close.reduce((n, o) => n + o.x, 0) / close.length ? -1 : 1;
        for (const q of [side, -side])
          if (towable(f.x + q * st, f.z)) {
            f.x += q * st;
            break;
          }
      }
    }
    if (kid.mode === 'dive') {
      if (cross(0.4)) {
        sfx.splash();
        splash(f.x + f.face * 0.2, f.z, 12, 2.2, 0.2);
      }
      if (kid.t > 0.6 && kid.t < 2.3 && Math.floor(kid.t / 0.45) !== Math.floor(was / 0.45))
        splash(f.x, f.z, 4, 1.6, 0.35);
      if (kid.t > 2.4) {
        sfx.pop();
        kid.mode = 'wave';
        kid.t = 0;
        f.hopV = 2;
        splash(f.x, f.z, 14, 2.6, 0.3);
      }
    } else if (kid.mode === 'wave') {
      if (kid.t > 1.6) {
        kid.mode = kid.back ? 'back' : null;
        kid.t = 0;
      }
    } else if (kid.mode === 'tow') {
      const dx = girl.x - f.x,
        dz = girl.z - f.z,
        d = Math.hypot(dx, dz);
      if (!inWater() || S.playing() || S.flying() || d > 2.8) return letGo();
      if (Math.abs(dx) > 0.12) f.face = Math.sign(dx);
      // (the unicorn, swimming behind them, keeps a length behind the ring too)
      const uni = S.uni;
      f.with = uni; // (a train of three: when she turns, they pass close by each other)
      if (Math.hypot(uni.x - f.x, uni.z - f.z) < 1.2 && Math.hypot(uni.x - girl.x, uni.z - girl.z) < 3) uni.stay = 2;
      if (d > LINE) {
        const st = Math.min(d - LINE, 4 * dt),
          nx = f.x + (dx / d) * st,
          nz = f.z + (dz / d) * st;
        if (!towable(nx, nz)) return letGo();
        f.x = nx;
        f.z = nz;
        if (Math.floor(kid.t / 0.5) !== Math.floor(was / 0.5)) splash(f.x - f.face * 0.4, f.z, 3, 1, 0.1);
      }
    } else if (kid.mode === 'back') {
      const [x, z] = W(kid.way(kid.u)),
        dx = x - f.x,
        dz = z - f.z,
        d = Math.hypot(dx, dz);
      kid.wait = near(f, 1.3) && d > 0.4 && kid.t < 6;
      if (kid.wait) return kid.look();
      if (d < 0.05) {
        kid.mode = null;
        kid.back = false;
        return;
      }
      const st = Math.min(d, 0.9 * dt);
      f.x += (dx / d) * st;
      f.z += (dz / d) * st;
      if (Math.abs(dx) > 0.05) f.face = Math.sign(dx);
    }
  };

  // the grandpa on his back: hardly moves, in the shallows east of the girl in the ring (2026-12-23: all three swim where they
  // show in the lifeguard's picture, for her whistle; the camera does not move for it)
  const pa = swimmer('drijver', CARDS4.drijver, 178, loop(8.4, 9.3, 0.45, 0.12), 0.1, { face: -1 });
  pa.f.onTap = () => {
    if (pa.mode) return;
    pa.mode = 'spout';
    pa.t = 0;
    pa.taps++;
    sfx.whoosh();
  };
  pa.f.act = () => pa.f.setFrame(pa.hand > 0 ? 3 : pa.mode === 'spout' ? 1 : pa.mode === 'wiggle' ? 2 : 0);

  // the snorkel boy: to and fro in the shallows; under water, only the tip of his snorkel goes along
  // (a little south-east, Oscar 2026-12-01: he swam right through the dive spot at (7.6, 12.0))
  // (and since the lifeguard counts them: in the shallows with the other two, west of them)
  const A = [2.5, 9.35],
    B = [3.4, 9.45];
  const fro = u => {
    const k = (1 - Math.cos(u)) / 2;
    return [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k + Math.sin(u * 2) * 0.06];
  };
  const boy = swimmer('snorkelaar', CARDS4.snorkelaar, 194, fro, 0.38, { u: 2 });
  boy.f.onTap = () => {
    if (boy.mode) return;
    boy.mode = 'in';
    boy.t = 0;
    boy.taps++;
    boy.from = boy.u;
    sfx.splash();
    splash(boy.f.x, boy.f.z, 8, 1.8);
  };
  boy.f.act = () =>
    boy.f.setFrame(boy.hand > 0 ? 4 : boy.mode === 'in' ? 1 : boy.mode === 'under' ? 3 : boy.mode === 'up' ? 2 : 0);

  const swimmers = [kid, pa, boy];
  // hands up! (the lifeguard's whistle, beach2.js) One after the other: the girl in the ring, the grandpa, and last the snorkel
  // boy, of whom only the hand comes above the water. It lies over whatever they are doing, with a clock of its own, and what
  // they were doing goes on under it
  const HANDS = [
    [kid, 2.1],
    [pa, 3],
    [boy, 4]
  ];
  const handsUp = () => {
    for (const [q, at] of HANDS) {
      q.wantHand = q.hand > 0 ? 0 : at;
      q.hand = q.hand > 0 ? Math.max(q.hand, 4.5) : 0;
    }
  };
  const stepHands = dt => {
    for (const [q, at] of HANDS) {
      if (q.hand > 0) q.hand -= dt;
      if (!(q.wantHand > 0)) continue;
      q.wantHand -= dt;
      if (q.wantHand > 0) continue;
      q.hand = 6.6 - at; // (all down at the same moment)
      q.f.hopV = q === pa ? 0 : 1.2;
      sfx.pop();
      splash(q.f.x, q.f.z, 5, 1.5, 0.15);
    }
  };
  const stepSwimmers = (dt, time) => {
    for (const [i, q] of swimmers.entries()) {
      const f = q.f;
      bob(f, time, i * 1.9);
      f.g.visible = true;
      f.sink = 0;
      if (!q.mode) {
        q.idle(dt);
        continue;
      }
      q.t += dt;
      if (q === kid) stepKid(dt);
      if (q === pa) {
        if (q.mode === 'spout') {
          if (Math.floor(q.t / 0.4) !== Math.floor((q.t - dt) / 0.4) && q.t < 1.4) {
            const p = f.point([270, 30]);
            S.confetti(p.x, p.y, p.z + 0.05, SPLASH, 6, undefined, 1.6);
          }
          if (q.t > 1.7) {
            q.mode = 'wiggle';
            q.t = 0;
            f.hopV = 1.2;
            sfx.hello();
            splash(f.x - f.face * 0.7, f.z, 6, 1.6);
          }
        } else if (q.t > 1.3) q.mode = null;
      }
      if (q === boy) {
        if (q.mode === 'in') {
          f.sink = Math.max(0, q.t - 0.25) * 0.6;
          if (q.t > 0.5) {
            q.mode = 'under';
            q.t = 0;
          }
        } else if (q.mode === 'under') {
          // the snorkel's tip crosses to the other end of his way
          q.u = q.from + Math.PI * Math.min(1, q.t / 2.4);
          const [x, z] = W(fro(q.u)),
            dx = x - f.x;
          if (Math.abs(dx) > 1e-4) f.face = Math.sign(dx);
          f.x = x;
          f.z = z;
          if (Math.floor(q.t / 0.5) !== Math.floor((q.t - dt) / 0.5))
            S.confetti(f.x + f.face * 0.2, TOP + 0.1, f.z + 0.05, ['#f6efe2', '#cfeaf0'], 3, undefined, 0.9);
          if (q.t > 2.4) {
            q.mode = 'up';
            q.t = 0;
            q.look();
            f.hopV = 2.2;
            sfx.whoosh();
            setTimeout(() => sfx.splash(), 120);
            const p = f.point([60, 70]);
            S.confetti(p.x, p.y, p.z + 0.05, SPLASH, 12, undefined, 2.4);
          }
        } else if (q.mode === 'up' && q.t > 1.5) q.mode = null;
        if (q.hand > 0) f.sink = 0;
      }
    }
  };

  /* ---------------- the big rubber duck: she climbs on and paddles it about ---------------- */
  const HOOP = [6.0, 16.2];
  /** how far (x, z) of the set is from the dry sand, 0 on it */
  const dryBy = (x, z) => (inPoly(sand, x, z) ? 0 : edgeDist(sand, x, z));
  const duck = floater('badeend', CARDS4.badeend, 184),
    SEAT = 0.25,
    SPEED = 1.5;
  let mode = null,
    t = 0,
    vx = 0,
    vz = 0,
    rides = 0,
    bumps = 0,
    squeak = 0,
    from = null,
    alone = 0;
  const HOME = W([-2.6, 12.6]);
  [duck.x, duck.z] = HOME;
  duck.face = 1; // (it waits in the middle of the bay)
  const seatAt = () => [duck.x - duck.face * 0.08, duck.z + 0.07]; // she sits in its middle, in front of its card
  const seat = () => {
    const [sx, sz] = seatAt();
    girl.x = sx;
    girl.z = sz;
    girl.lift = TOP + SEAT - girl.y;
    girl.poseName = 'sit';
    girl.view = 'side';
    girl.face = duck.face;
  };
  /** off its side into the water */
  const slideOff = () => {
    mode = 'off';
    t = 0;
    from = [girl.x, girl.z];
    sfx.hop();
  };
  const toy = {
    steer: true,
    look: [0, 0],
    at: () => [duck.x, duck.z],
    get off() {
      return mode === 'ride' ? slideOff : null;
    },
    tip: {},
    lets: o => swimmers.some(q => q.f.mesh === o) || seals.cards.some(f => f.mesh === o), // (from the duck she can still tap who swims by)
    step(dt, inp) {
      t += dt;
      toy.look = [duck.x, duck.z];
      if (mode === 'in') {
        // she climbs up onto its back
        const k = Math.min(1, t / 0.5),
          [sx, sz] = seatAt();
        girl.x = from[0] + (sx - from[0]) * k;
        girl.z = from[1] + (sz - from[1]) * k;
        girl.lift = Math.max(0.001, Math.sin(k * Math.PI) * 0.45 + (TOP + SEAT - girl.y) * k);
        girl.poseName = k > 0.5 ? 'sit' : null;
        girl.view = 'side';
        girl.face = duck.face;
        if (k >= 1) {
          mode = 'ride';
          t = 0;
          vx = vz = 0;
        }
        return;
      }
      if (mode === 'ride') {
        const m = inp.move || (inp.x ? [inp.x, 0] : inp.y ? [0, inp.y] : null); // (a finger close beside her steers too: that way on the screen)
        if (m) {
          const k = Math.min(1, dt * 2.4);
          vx += (m[0] * SPEED - vx) * k;
          vz += (m[1] * SPEED - vz) * k;
        } else {
          const k = Math.exp(-dt * 1.4);
          vx *= k;
          vz *= k;
        }
        // the edge: it slides along it, or bumps softly back (a way that leads away from the edge is always open)
        const room = (x, z) => {
            const [lx, lz] = local(x, z);
            return inPoly(pts, lx, lz) ? edgeDist(pts, lx, lz) : -1;
          },
          r0 = room(duck.x, duck.z),
          fits = (x, z) => {
            // (the board may have come up against it: away from it is always open)
            if ((!float.clear(x, z, 0.55) && float.clear(duck.x, duck.z, 0.55)) || inPoly(duckRock, ...local(x, z)))
              return false;
            const r = room(x, z);
            return r > 0.5 || r > r0 + 1e-4;
          };
        const nx = duck.x + vx * dt,
          nz = duck.z + vz * dt,
          sp = Math.hypot(vx, vz);
        if (fits(nx, nz)) {
          duck.x = nx;
          duck.z = nz;
        } else if (fits(nx, duck.z)) {
          duck.x = nx;
          vz = 0;
        } else if (fits(duck.x, nz)) {
          duck.z = nz;
          vx = 0;
        } else {
          if (sp > 0.7) {
            bumps++;
            sfx.thud();
            splash(nx, nz, 6, 1.4);
          }
          vx *= -0.25;
          vz *= -0.25;
        }
        if (Math.abs(vx) > 0.15) duck.face = Math.sign(vx);
        if (sp > 0.5 && Math.floor(t * 1.5) !== Math.floor((t - dt) * 1.5)) {
          sfx.swish(1);
          splash(duck.x - duck.face * 0.6, duck.z, 4, 1.1, 0.1);
        }
        seat();
        if (inp.act) slideOff();
        return;
      }
      if (mode === 'off') {
        // she slides off its side, towards the camera, into the water
        const k = Math.min(1, t / 0.45),
          [lx, lz] = local(from[0], from[1] + 0.6),
          to = inside(lx, lz, 0.15) ? [from[0], from[1] + 0.6] : [from[0] + duck.face * 0.9, from[1] - 0.1];
        girl.x = from[0] + (to[0] - from[0]) * k;
        girl.z = from[1] + (to[1] - from[1]) * k;
        girl.lift = Math.max(0, (TOP + SEAT - girl.y) * (1 - k) + Math.sin(k * Math.PI) * 0.25);
        girl.poseName = null;
        if (k >= 1) {
          mode = null;
          S.stopPlay();
        }
      }
    }
  };
  const board = () => {
    if (S.playing() || mode) return;
    const side = girl.x < duck.x ? -1 : 1;
    S.walkThen(
      duck.x + side * 0.75,
      duck.z + 0.2,
      () => {
        if (S.playing() || mode) return;
        mode = 'in';
        t = 0;
        rides++;
        from = [girl.x, girl.z];
        toy.look = [duck.x, duck.z]; // (from the first frame: it looked at the far side of the world for one, and the picture jumped)
        squeak = 0.45;
        sfx.boing();
        setTimeout(() => sfx.peep(), 120);
        S.play(toy);
      },
      1.1
    );
  };
  duck.onTap = board;
  duck.act = () => duck.setFrame(squeak > 0 ? 1 : 0);

  // (its nose out to open water, just past where the sand's slope ends)
  const float = supBoard(S, {
    x: -4.4,
    z: 9.3,
    a: -0.25,
    top: TOP,
    room: (x, z) =>
      inPoly(pts, x, z)
        ? Math.min(
            edgeDist(pts, x, z) - 0.15,
            dryBy(x, z) - 1.55,
            plank.away(x, z),
            Math.hypot(x - HOOP[0], z - HOOP[1]) - 0.95,
            offRock(x, z) - 0.05
          )
        : -edgeDist(pts, x, z),
    shore: (x, z) => dryBy(x, z) - 1.55,
    land: (x, z) => dryBy(x, z) < 1.7 || plank.away(x, z) < 0,
    others: () => [duck, ...swimmers.map(q => q.f)].filter(f => f.g.visible),
    lets: m => swimmers.some(q => q.f.mesh === m) || seals.cards.some(f => f.mesh === m),
    splash,
    ripple
  });
  // the seals' rock out in the east, past the upright hoop: they swim with her and leap over her (sealplay.js)
  const seals = sealPlay(S, {
    rock: ROCK,
    hoop: HOOP,
    top: TOP,
    splash,
    ripple,
    inWater,
    W,
    room: (x, z) => (inPoly(pts, x, z) && float.clear(x + ox, z + oz, 0.8) ? edgeDist(pts, x, z) : -1),
    shore: x => southOf(sand, Math.min(EAST, Math.max(x, x0))) ?? 0,
    busy: () => [S.uni, duck, ...swimmers.map(q => q.f)].filter(f => f.g.visible),
    boards: () => float.state().mode === 'ride',
    wave: float.wave
  });
  const balls = beachBalls(S, {
    top: TOP,
    // (spread over the whole bay: west, mid west, south, by the hoop's near side and far east)
    homes: [
      [-11.2, 15.5],
      [-5.6, 11.0],
      [1.4, 18.0],
      [6.4, 13.0],
      [16.4, 15.5]
    ],
    hoop: HOOP,
    room: (x, z) => (inPoly(pts, x, z) && !inPoly(ballRock, x, z) ? edgeDist(pts, x, z) : -1),
    shoves: () =>
      [girl, S.uni, duck, ...swimmers.map(q => q.f), ...seals.figures, ...float.shoves()].filter(
        f => f.g.visible && !f.lift
      ),
    splash,
    ripple
  });

  const waders = [],
    wet = new Map();
  return {
    pts,
    toy,
    slope,
    top: TOP,
    shallow: SHALLOW,
    /** the little sailing boat's room (the set's measure): how far a spot is from the bay's edge, the sand and what stands in the water */
    sailRoom: (x, z) =>
      inPoly(pts, x, z)
        ? Math.min(
            edgeDist(pts, x, z) - 0.5,
            dryBy(x, z) - 1.9,
            plank.away(x, z) - 0.4,
            Math.hypot(x - HOOP[0], z - HOOP[1]) - 1.2,
            offRock(x, z) - 0.7,
            float.clear(x + ox, z + oz, 0.5) ? 9 : -0.3
          )
        : -1,
    /** and who else is on the water: it sails round them */
    afloat: () => [duck, girl, S.uni, ...swimmers.map(q => q.f), ...seals.figures].filter(f => f.g.visible),
    handsUp,
    /** somebody of this island who may walk into the water (the crab): there, they sit in it up to their middle */
    wade: f => {
      waders.push(f);
    },
    /** is this spot (the set's measure) in the bay or close by it? (no holes dug there, no shells laid) */
    has: (x, z) => inPoly(pts, x, z) || edgeDist(pts, x, z) < 0.35,
    toys: {
      zwemkind: {
        f: kid.f,
        state: () => ({
          mode: kid.mode,
          taps: kid.taps,
          tows: kid.tows || 0,
          frame: kid.f.frame,
          at: [kid.f.x, kid.f.z]
        })
      },
      drijver: { f: pa.f, state: () => ({ mode: pa.mode, taps: pa.taps, frame: pa.f.frame, at: [pa.f.x, pa.f.z] }) },
      snorkelaar: {
        f: boy.f,
        state: () => ({ mode: boy.mode, taps: boy.taps, frame: boy.f.frame, sink: boy.f.sink, at: [boy.f.x, boy.f.z] })
      },
      zeehondje: { state: seals.state, tap: seals.tap },
      sup: { toy: float.toy, state: float.state },
      springplank: { toy: plank.toy, state: plank.state, tap: plank.tap },
      trapje: { state: plank.state },
      strandballen: { state: balls.state, drop: balls.drop },
      badeend: { toy, state: () => ({ mode, rides, bumps, at: [duck.x, duck.z], face: duck.face, frame: duck.frame }) }
    },
    /** the bay's outline grown out to sea a little: the sea's rows are cut round it (set-strand.js, S.sea) */
    land: bayOutline(sand, x0, 0.5),
    places: {
      board: plank.platform,
      lagoon: [5.0, southOf(sand, 5.0) + 0.7],
      swim: [4.2, 10.6],
      duck: [-2.6, 12.6],
      sup: [-4.6, 7.4]
    },
    /** the camera by the bay: a little lower and closer */
    shot: { name: 'lagune', zone: [x0 - 1.4, 7.4, 21, 24.5], span: 11.5, tall: 6.6, rise: 0.33 },
    step({ dt, time }) {
      stepHands(dt);
      stepSwimmers(dt, time);
      plank.step(dt);
      float.step(dt, time);
      seals.step(dt);
      balls.step(dt);
      // rings on the water round whoever swims in the bay, now and then
      stepRings(dt);
      for (const f of [girl, ...swimmers.map(q => q.f), duck]) {
        if (!f.g.visible || (f === girl && (!girl.swimming || girl.lift)) || !inPoly(pts, ...local(f.x, f.z))) continue;
        const last = ringAt.get(f),
          moved = !last || Math.hypot(f.x - last[0], f.z - last[1]) > 0.25;
        const t = (ringClock.get(f) ?? Math.random()) + dt;
        if (t > 2.4 && moved) {
          ringAt.set(f, [f.x, f.z]);
          ripple(f.x, f.z);
          ringClock.set(f, 0);
        } else ringClock.set(f, t);
      }
      if (squeak > 0) squeak -= dt;
      bob(duck, time, 4.2, mode === 'ride' ? 0.02 : 0.012);
      // left out in the water, it drifts slowly back to its place by the bank once she has swum off (so it never hides the swimmers for long)
      alone = mode || near(duck, 2.5) ? 0 : alone + dt;
      const hx = HOME[0] - duck.x,
        hz = HOME[1] - duck.z,
        hd = Math.hypot(hx, hz);
      if (alone > 4 && hd > 0.05) {
        const st = Math.min(hd, 0.3 * dt);
        duck.x += (hx / hd) * st;
        duck.z += (hz / hd) * st;
        if (Math.abs(hx) > 0.05) duck.face = Math.sign(hx);
      }
      // who wanders into the water from the sand (the crab, following her) is in it up to its middle, with a splash
      for (const f of waders) {
        const w = inPoly(pts, ...local(f.x, f.z));
        f.sink = w ? f.H * 0.42 : 0;
        if (w !== wet.get(f)) {
          if (wet.has(f)) splash(f.x, f.z, 6, 1.6);
          wet.set(f, w);
        }
      }
      if (mode === 'ride') duck.lean = Math.sin(time * 2.2) * 0.03 - vx * 0.02;
      else duck.lean = Math.sin(time * 1.3) * 0.02;
    }
  };
}
