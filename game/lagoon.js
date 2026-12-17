// The bathing bay on the beach (Oscar: "the beach area actually could use a nice area where people/animals are swimming
// and where we could swim as well"; then "the lagoon in the beach area is too small and feels cramped. i was actually more
// thinking like having part of the sea be different, lighter calmer style where we can swim in"). The sea south of the sand,
// east of the pier, is calm and light: flat sheets of pale paper laid on the water in three tones (palest by the sand), the
// waves of the open sea cut round it, a white foam edge and a line of orange and cream floats where it ends. He picked this
// look from the mockup (zwemzee.html, look B). Anybody may swim in it: she walks in off the sand, deeper step by step, no snorkel.
// Whoever swims makes rings on the water, white paper growing in three held steps.
//   the girl in the ring    paddles round near the pier. A tap: she waves and laughs, the water splashes
//   the grandpa             floats on his back at the east end, eyes shut. A tap: he blows a fountain like a whale, then
//                           wiggles his toes and waves
//   the snorkel boy         swims to and fro far out. A tap: face in, and he is under; only the tip of his snorkel goes
//                           across the water, then he comes up and blows the water out of it
//   the seal pup            paddles round the middle. A tap: it rolls over and claps; a tap while it claps and it dives,
//                           and comes up again beside her if she is in the water
//   the rubber duck         a big yellow one to ride. A tap: she climbs on (it squeaks) and sits; the stick, the arrows or a
//                           finger on the water paddle it about; a tap on her and she slides off into the water
// The swimmers wait while she is close by and look at her (the world waits for the child). They make a sound only when tapped.
import { THREE, rng, paper, slab, inPoly, edgeDist, whiteEdge, circlePts } from './kit.js';
import { CARDS4 } from './cards4.js';
import { divingBoard } from './divingboard.js';

const DEEP = '#8fcdcb',
  MID = '#a6dad5',
  SHALLOW = '#c4e9e1',
  FOAM = '#eaf7f4',
  SIDE = '#7fbcc0',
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
 *  as border. dont use the wooden pier as border": it is bigger to the east and south, and the pier stands off to the west) */
const EAST = 14.4;
function bayOutline(sand, x0, out = 0) {
  const C = [8.5, 12.8],
    R = rng(571),
    p = [];
  for (let x = x0; x <= EAST - 0.5; x += 0.3) p.push([x, southOf(sand, x) - 0.35]);
  const rim = [
    [EAST + 0.1, 5.6],
    [15.7, 7.8],
    [16.4, 10.4],
    [16.2, 13.0],
    [15.0, 15.6],
    [13.0, 17.6],
    [10.2, 19.0],
    [7.2, 19.4],
    [4.4, 18.9],
    [2.4, 17.5],
    [x0 + 0.1, 15.7],
    [x0 - 0.3, 13.6],
    [x0 - 0.3, 11.4],
    [x0 - 0.1, 9.6]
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

/** the bay: `y` is its floor (the water's height: she swims there), `sand` the beach's outline, `x0` its west end (east of the pier) */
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
      shore = x => southOf(sand, Math.min(EAST, Math.max(x, x0))) - 0.35;
    // a band from the sand out to about `d` from the shore, its outer edge wavy, never past the bay's own edge
    const band = (d, wob, ph) => {
      const p = [];
      for (let x = x0 + 0.05; x <= EAST - 0.3; x += 0.3)
        p.push([x, Math.min(shore(x) + d + Math.sin(x * 0.9 + ph) * wob + (R() - 0.5) * 0.05, far(x) - 0.25)]);
      for (let x = EAST - 0.3; x >= x0 + 0.05; x -= 0.3) p.push([x, shore(x) - 0.1]);
      return p;
    };
    S.root.add(slab(pts, TOP, TOP + 1.05, paper(DEEP), paper(SIDE)));
    S.root.add(slab(band(3.0, 0.4, 1), TOP + 0.006, 0.006, paper(MID), whiteEdge));
    S.root.add(slab(band(1.25, 0.3, 4), TOP + 0.012, 0.006, paper(SHALLOW), whiteEdge));
    // the foam: a thin white strip along the edge to the open sea (not along the pier, nor under the sand)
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
    // the floats, orange and cream, on a rope just outside the foam: from the sand in the east round to the pier
    const line = bayOutline(sand, x0, 0.3).filter(([x, z]) => z > shore(x) + 0.9),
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
  // the diving board: a jetty out over the water on the east side, a springboard off its platform, pointing down to the left.
  // (Its floors come before the water's: the first floor that holds a spot wins, floorAt in paper.js)
  const plank = divingBoard(S, {
    x: 11.4,
    top: TOP,
    deck: y + 0.5, // (the pier's deck, -0.12, with the water at -0.62)
    shore: x => southOf(sand, x),
    splash: (...a) => splash(...a),
    ripple: (...a) => ripple(...a),
    W
  });
  let wetSand = null; // (the widest strip of wet sand: the shelf below is measured from it)
  // a way in (Oscar, 2026-12-01: "the lagoon is like a jump down from the beach. i want to be able to sort of smoothly walk
  // in"): three strips of wet sand along the shore, each a little lower and reaching a little further out, so she walks
  // down them into the shallow water instead of hopping off the sand's edge. Floors before the water's, the highest first
  {
    const STEPS = [
        [-0.4, 0.5, '#e2c48f'],
        [-0.48, 0.95, '#d8b984'],
        [-0.56, 1.4, '#ccad79']
      ],
      from = x0 - 0.2,
      to = EAST - 0.9,
      ease = x => Math.max(0, Math.min(1, (x - from) / 1.5, (to - x) / 1.5)); // (each strip narrows to nothing at both ends: no square corners)
    // (each strip starts well under the sand, hidden there: the sand's floor stops 0.22 short of its drawn edge, and in
    // between she fell through to the water's floor and climbed out again onto the first strip. Lower than the sand, so
    // the sand's floor still wins wherever it is; where only the strip is, she stands on the sand drawn over it, topAt)
    const strip = (w, ph) => {
      const p = [];
      for (let x = from; x <= to; x += 0.3) p.push([x, southOf(sand, x) - 0.45]);
      for (let x = to; x >= from; x -= 0.3)
        p.push([x, southOf(sand, x) - 0.02 + (w + 0.02 + Math.sin(x * 0.8 + ph) * 0.07) * ease(x)]);
      return p;
    };
    const bands = STEPS.map(([h, w], i) => ({ h, pts: strip(w, i * 1.7) }));
    [...STEPS].reverse().forEach(([h, , c], k) => {
      const b = bands[STEPS.length - 1 - k];
      S.root.add(slab(b.pts, h, h - y + 0.05, paper(c), paper('#bf9d6a')));
    });
    for (const b of bands) S.floor(b.h, b.pts);
    wetSand = bands[bands.length - 1].pts;
  }
  // open water: anybody swims here (paper.js: S.water). Past the wet sand it gets deeper step by step over two metres:
  // she walks in, no jump (Oscar, 2026-12-04)
  S.water(y, pts, true, 0, { d: 2, land: [sand, wetSand] });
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

  // spread out over the bay, with water between them: the ring girl near the pier, the grandpa in the east, the pup in the
  // middle, the snorkel boy far out, the duck waiting out by the pier
  // the girl in the ring: round and round in the west end
  const kid = swimmer('zwemkind', CARDS4.zwemkind, 150, loop(3.6, 11.9, 0.8, 0.3), 0.4); // (further out: her loop's north side ran up into the sand)
  kid.f.onTap = () => {
    if (kid.mode) return;
    kid.mode = 'wave';
    kid.t = 0;
    kid.taps++;
    kid.look();
    kid.f.hopV = 1.6;
    sfx.hello();
    splash(kid.f.x, kid.f.z, 12, 2.4, 0.3);
  };
  kid.f.act = tick => kid.f.setFrame(kid.mode === 'wave' ? 3 : kid.wait ? 0 : 1 + (Math.floor(tick / 4) % 2));

  // the grandpa on his back: hardly moves, turning slowly in the east end
  const pa = swimmer('drijver', CARDS4.drijver, 178, loop(13.6, 13.4, 0.25, 0.12), 0.1, { face: -1 });
  pa.f.onTap = () => {
    if (pa.mode) return;
    pa.mode = 'spout';
    pa.t = 0;
    pa.taps++;
    sfx.whoosh();
  };
  pa.f.act = () => pa.f.setFrame(pa.mode === 'spout' ? 1 : pa.mode === 'wiggle' ? 2 : 0);

  // the snorkel boy: to and fro across the middle; under water, only the tip of his snorkel goes along
  // (a little south-east, Oscar 2026-12-01: he swam right through the dive spot at (7.6, 12.0))
  const A = [7.0, 15.8],
    B = [13.4, 15.0];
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
  boy.f.act = () => boy.f.setFrame(boy.mode === 'in' ? 1 : boy.mode === 'under' ? 3 : boy.mode === 'up' ? 2 : 0);

  // the seal pup: round the near side
  const pup = swimmer('zeehondje', CARDS4.zeehondje, 116, loop(6.2, 10.9, 1.4, 0.45), 0.5, { u: 1 });
  pup.f.onTap = () => {
    if (pup.mode === 'clap' && pup.t > 0.3) {
      pup.mode = 'dive';
      pup.t = 0;
      pup.dives = (pup.dives || 0) + 1;
      sfx.splash();
      splash(pup.f.x, pup.f.z, 12, 2.6);
      return;
    }
    if (pup.mode) return;
    pup.mode = 'clap';
    pup.t = 0;
    pup.taps++;
    pup.look();
    pup.f.hopV = 1.4;
    sfx.yip();
    setTimeout(() => sfx.yip(), 260);
  };
  pup.f.act = tick =>
    pup.f.setFrame(pup.mode === 'clap' ? (Math.floor(tick / 2) % 2 ? 1 : 0) : pup.mode === 'dive' ? 2 : 0);

  const swimmers = [kid, pa, boy, pup];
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
      if (q === kid && q.t > 1.8) q.mode = null;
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
      }
      if (q === pup) {
        if (q.mode === 'clap') {
          if (q.t > 1.8) q.mode = null;
        } else if (q.mode === 'dive') {
          if (q.t > 0.45 && q.t < 1.6) f.g.visible = false;
          if (q.t > 0.45 && !q.moved) {
            // under: it comes up beside her if she is in the water, else across the lagoon
            q.moved = true;
            const [lx, lz] = local(girl.x, girl.z),
              by = [lx + (girl.face || 1) * 0.9, lz + 0.35];
            if (inWater() && inside(...by, 0.25)) {
              [f.x, f.z] = W(by);
              q.home = true;
            } else {
              q.u += Math.PI;
              [f.x, f.z] = W(q.way(q.u));
              q.home = false;
            }
          }
          if (q.t > 1.6) {
            q.mode = q.home ? 'back' : null;
            q.t = 0;
            q.moved = q.home = false;
            q.look();
            f.hopV = 2;
            sfx.yip();
            splash(f.x, f.z, 10, 2.2);
          }
        } else if (q.mode === 'back') {
          // (it came up beside her: it stays while she is there, then swims back onto its loop)
          q.wait = near(f, 1.6);
          if (q.wait) q.look();
          else {
            const [x, z] = W(q.way(q.u)),
              dx = x - f.x,
              dz = z - f.z,
              d = Math.hypot(dx, dz);
            if (d < 0.05) q.mode = null;
            else {
              const st = Math.min(d, 0.9 * dt);
              f.x += (dx / d) * st;
              f.z += (dz / d) * st;
              if (Math.abs(dx) > 0.02) f.face = Math.sign(dx);
            }
          }
        }
      }
    }
  };

  /* ---------------- the big rubber duck: she climbs on and paddles it about ---------------- */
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
  const HOME = W([5.0, 14.6]);
  [duck.x, duck.z] = HOME;
  duck.face = 1; // (it waits out by the pier)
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
  const toy = {
    steer: true,
    look: [0, 0],
    at: () => [duck.x, duck.z],
    lets: o => swimmers.some(q => q.f.mesh === o), // (from the duck she can still tap who swims by)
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
        if (inp.act) {
          mode = 'off';
          t = 0;
          from = [girl.x, girl.z];
          sfx.hop();
        } // a tap on her: off she slides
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

  const waders = [],
    wet = new Map();
  return {
    pts,
    toy,
    /** somebody of this island who may walk into the water (the crab): there, they sit in it up to their middle */
    wade: f => {
      waders.push(f);
    },
    /** is this spot (the set's measure) in the bay or close by it? (no holes dug there, no shells laid) */
    has: (x, z) => inPoly(pts, x, z) || edgeDist(pts, x, z) < 0.35,
    toys: {
      zwemkind: {
        f: kid.f,
        state: () => ({ mode: kid.mode, taps: kid.taps, frame: kid.f.frame, at: [kid.f.x, kid.f.z] })
      },
      drijver: { f: pa.f, state: () => ({ mode: pa.mode, taps: pa.taps, frame: pa.f.frame, at: [pa.f.x, pa.f.z] }) },
      snorkelaar: {
        f: boy.f,
        state: () => ({ mode: boy.mode, taps: boy.taps, frame: boy.f.frame, sink: boy.f.sink, at: [boy.f.x, boy.f.z] })
      },
      zeehondje: {
        f: pup.f,
        state: () => ({
          mode: pup.mode,
          taps: pup.taps,
          dives: pup.dives || 0,
          frame: pup.f.frame,
          shown: pup.f.g.visible,
          at: [pup.f.x, pup.f.z]
        })
      },
      springplank: { toy: plank.toy, state: plank.state },
      badeend: { toy, state: () => ({ mode, rides, bumps, at: [duck.x, duck.z], face: duck.face, frame: duck.frame }) }
    },
    /** the bay's outline grown out to sea a little: the sea's rows are cut round it (set-strand.js, S.sea) */
    land: bayOutline(sand, x0, 0.5),
    places: { board: plank.platform, lagoon: [7.0, southOf(sand, 7.0) - 0.9], swim: [7.2, 10.0], duck: [5.0, 14.6] },
    /** the camera by the bay: a little lower and closer */
    shot: { name: 'lagune', zone: [x0 - 0.2, 5.6, 17.0, 20.0], span: 13.5, tall: 8.2, rise: 0.27 },
    step({ dt, time }) {
      stepSwimmers(dt, time);
      plank.step(dt);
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
