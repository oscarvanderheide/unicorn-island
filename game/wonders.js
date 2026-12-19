// What stands on the rainbow island (set-regenboog.js).
//   rainbow    a real arch of six bands of card, big enough to walk under. A tap: she hops up the little clouds resting on
//              its left half to the very top, sits, and slides down the other side, faster and faster. And once she comes
//              down onto its top out of the sky (voyage.js: the island rising under her boat)
//   paint      a painting corner: a big white sheet taped to the ground, three puddles of paint at its side and one of water.
//              Walking through paint colours her feet: her steps leave prints, for a long walk, and the prints stay; over a
//              print of another colour, or through another paint, the colours mix (blue on yellow: green); water washes her clean
//   mushroom   big and springy. Walking onto one bounces her; the bigger the mushroom, the higher. A tap: it wobbles
import { THREE, rng, paper, circlePts, slab, card, whiteEdge } from './kit.js';
import { standCard } from './cardfield.js';
import { E, C, piece, ink } from './cut.js';

/** a geometry with a crisp edge between every two faces (folded card, not a smooth round thing) */
const facet = geo => {
  const g = geo.index ? geo.toNonIndexed() : geo;
  g.computeVertexNormals();
  return g;
};
/** the outline of a cloud cut from card, `w` wide, standing on y = 0: three or four round lumps, the biggest in the middle */
function puffPts(w, seed) {
  const R = rng(seed),
    n = 3 + (R() < 0.5 ? 1 : 0),
    lumps = [...Array(n)].map((_, i) => {
      const u = (i + 0.5) / n - 0.5,
        r = w * (0.3 - Math.abs(u) * 0.22) * (0.9 + R() * 0.2);
      return [u * w * 0.72, r * 0.2, r];
    }),
    pts = [];
  for (let i = 0; i <= 48; i++) {
    const x = -w / 2 + (w * i) / 48;
    let y = 0.02 * w;
    for (const [cx, cy, r] of lumps) if (Math.abs(x - cx) < r) y = Math.max(y, cy + Math.sqrt(r * r - (x - cx) ** 2));
    pts.push([x, y]);
  }
  return [[-w / 2, 0], ...pts, [w / 2, 0]];
}
const mesh = (geo, col, o) => {
  const m = new THREE.Mesh(geo, paper(col, o));
  m.castShadow = m.receiveShadow = true;
  return m;
};
export const BANDS = ['#e98f8f', '#f2b56b', '#f2d86b', '#9ed9a0', '#8fc3e0', '#bba6ea'];

export function rainbow(S, x, y, z, R = 4.4, climbable = true) {
  const { girl, sfx } = S,
    g = new THREE.Group();
  g.position.set(x, y, z);
  S.root.add(g);
  const W = 0.3,
    [wx, wz] = S.at([x, z]);
  BANDS.forEach((c, i) => {
    const m = mesh(new THREE.RingGeometry(R - (i + 1) * W, R - i * W, 44, 1, 0, Math.PI), c, {
      side: THREE.DoubleSide
    });
    m.position.z = i * 0.012;
    m.receiveShadow = false;
    g.add(m);
  });
  // the clouds the arch stands in: cut from cream card (Oscar, 2026-12-01: "make everything but the world itself paper
  // style"), one in front of each foot and one behind it, in the arch's own plane
  const CREAM = paper('#fbf7ee');
  for (const s of [-1, 1])
    for (const [dx, dy, dz, w, seed] of [
      [0.05, -0.04, 0.34, 1.7, 31],
      [-0.1, 0.12, -0.26, 1.35, 37]
    ]) {
      const c = card(puffPts(w, seed + (s > 0 ? 2 : 0)), 0.04, CREAM, whiteEdge);
      c.position.set(s * (R - W * 3) + dx * s, dy, dz);
      g.add(c);
    }
  for (const s of [-1, 1]) S.solid({ x: x + s * (R - W * 3), z: z + 0.1, r: 0.55 });
  const RR = R + 0.02,
    G = 6.5,
    S0 = 0.2,
    S1 = Math.PI - 0.2;
  // little clouds resting on the left half of the arch: the steps she hops up by (Oscar: going up the slide "feels a bit weird")
  const STEPS = [0.55, 0.9, 1.22];
  for (const s of STEPS) {
    const cg = new THREE.Group();
    cg.position.set(-RR * Math.cos(s), RR * Math.sin(s) - 0.12, 0.2);
    g.add(cg);
    // (cut from cream card too: her feet land on its top)
    const c = card(puffPts(0.8, 51 + STEPS.indexOf(s)), 0.04, CREAM, whiteEdge);
    c.position.y = -0.2;
    cg.add(c);
  }
  let mode = null,
    t = 0,
    s = S0,
    w = 0,
    rides = 0,
    spark = 0,
    hop = 0,
    landed = 0;
  const cloudAt = i =>
    i < 0
      ? [wx - RR * Math.cos(S0) - 1.0, 0, wz + 0.66]
      : i >= STEPS.length
        ? [wx, RR, wz + 0.06]
        : [wx - RR * Math.cos(STEPS[i]), RR * Math.sin(STEPS[i]) + 0.05, wz + 0.26];
  const toy = {
    look: [wx, wz],
    shot: null,
    step(dt, inp) {
      t += dt;
      if (mode === 'climb') {
        // up the clouds, hop by hop, and onto the very top
        const k = Math.min(1, t / 0.42),
          a = cloudAt(hop - 1),
          b = cloudAt(hop),
          e = k * k * (3 - 2 * k);
        girl.x = a[0] + (b[0] - a[0]) * e;
        girl.z = a[2] + (b[2] - a[2]) * e;
        girl.lift = a[1] + (b[1] - a[1]) * e + Math.sin(k * Math.PI) * 0.45;
        girl.view = 'side';
        girl.face = 1;
        girl.poseName = k < 0.8 ? 'up' : null;
        girl.lean = 0;
        if (k >= 1) {
          t = 0;
          hop++;
          sfx.hop();
          S.confetti(girl.x, y + girl.lift + 0.1, girl.z, ['#fbf7ee', '#e2d8f4'], 4, undefined, 1.2);
          if (hop > STEPS.length) {
            mode = 'ride';
            s = Math.PI / 2 + 0.02;
            w = 0.2;
            rides++;
            sfx.chime();
          }
        }
        return;
      }
      if (mode === 'ride') {
        // down the other side, faster and faster
        w += -(G / RR) * Math.cos(s) * dt;
        w = Math.max(w, 0.25);
        s += w * dt;
        girl.x = wx - RR * Math.cos(s);
        girl.z = wz + 0.06;
        girl.lift = RR * Math.sin(s);
        girl.lean = (s - Math.PI / 2) * -0.75;
        girl.poseName = s > 1.9 ? 'up' : 'sit';
        girl.face = 1;
        girl.view = 'side';
        spark -= dt;
        if (spark <= 0) {
          spark = 0.14;
          S.confetti(girl.x - 0.2, y + girl.lift + 0.3, girl.z, BANDS, 2, S.starGeo, 0.8);
        }
        if (s >= S1) {
          mode = 'off';
          t = 0;
          toy.shot = null;
          sfx.thud();
        }
        return;
      }
      const k = Math.min(1, t / 0.4);
      girl.x = wx - RR * Math.cos(S1) + k * 1.1;
      girl.z = wz + 0.06 + k * 0.6;
      girl.lift = RR * Math.sin(S1) * (1 - k) + Math.sin(k * Math.PI) * 0.45;
      girl.lean = 0;
      girl.poseName = null;
      if (k >= 1) {
        girl.lift = 0;
        mode = null;
        girl.hopV = 2.2;
        S.confetti(girl.x, y + 0.5, girl.z, BANDS, 14, S.starGeo, 2.4);
        S.stopPlay();
      }
    }
  };
  if (climbable)
    S.tap(g, () => {
      if (S.playing()) return;
      S.walkThen(
        wx - RR * Math.cos(S0) - 1.0,
        wz + 0.66,
        () => {
          if (S.playing()) return;
          mode = 'climb';
          hop = 0;
          t = 0;
          S.play(toy);
          sfx.hop();
        },
        1.2
      );
    });
  /** she comes down out of the sky onto the top of the arch (the boat thrown up by the rising island, voyage.js): and slides down */
  const land = () => {
    mode = 'ride';
    s = Math.PI / 2 + 0.02;
    w = 0.25;
    t = 0;
    rides++;
    landed++;
    toy.shot = null;
    S.play(toy);
    sfx.thud();
    sfx.chime();
    S.confetti(wx, y + RR + 0.3, wz, BANDS, 18, S.starGeo, 2.6);
  };
  return {
    toy,
    land,
    top: [wx, y + RR, wz + 0.06],
    foot: [wx + RR + 0.9, wz + 0.9],
    state: () => ({ mode, s, rides, landed, hop, high: girl.lift || 0 }),
    step() {}
  };
}

/** `puddles`: [{ x, z, r, col }] in the set's measure, on ground of height y */
/** colours of paint mixed, as on a palette: red and yellow make orange, blue and yellow green, red and blue purple. Only
 *  two of the three paints mix (null otherwise): green walking over yellow stays green, and nothing turns to mud */
const PAINTS = { '#e98f8f': 'r', '#8fc3e0': 'b', '#f2d86b': 'y' };
const MIXED = { ry: '#f2a35e', by: '#8fcf7a', br: '#a98bd8' };
export function mixPaint(a, b) {
  if (a === b) return a;
  const k = [PAINTS[a], PAINTS[b]].sort().join('');
  return MIXED[k] || null;
}
/** the painting corner (Oscar: the paint needs a dedicated area, "something like a canvas on the ground", the paint stopped
 *  too early, a puddle of water to clean, and mixing: blue over yellow makes green). `puddles`: the paint ({ x, z, r, col });
 *  `canvas`: [x0, z0, x1, z1], a big sheet of white paper taped to the ground; `water`: { x, z, r }, where her feet are
 *  washed clean. Her steps leave prints of the paint on her feet, for a long walk; stepping on a print of another colour
 *  mixes it into hers, and so does a dip in another paint */
export function paint(S, puddles, y, canvas = null, water = null) {
  const { girl, sfx } = S,
    origin = S.at([0, 0]),
    N = 900,
    STEPS = 140;
  if (canvas) {
    const [x0, z0, x1, z1] = canvas,
      sheet = slab(
        [
          [x0, z0],
          [x1, z0 + 0.05],
          [x1 - 0.04, z1],
          [x0 + 0.03, z1 - 0.04]
        ],
        y + 0.012,
        0.012,
        paper('#fbf8f0'),
        whiteEdge
      );
    S.root.add(sheet);
    for (const [cx, cz, a] of [
      [x0, z0, 0.5],
      [x1, z0 + 0.05, -0.5],
      [x1 - 0.04, z1, 0.5],
      [x0 + 0.03, z1 - 0.04, -0.5]
    ]) {
      const tp = slab(
        [
          [-0.22, -0.07],
          [0.22, -0.07],
          [0.22, 0.07],
          [-0.22, 0.07]
        ],
        y + 0.02,
        0.006,
        paper('#f2e2a8'),
        paper('#f2e2a8')
      );
      tp.position.set(cx, 0, cz);
      tp.rotation.y = a;
      S.root.add(tp);
    }
  } // (tape on its corners)
  for (const p of puddles) {
    const m = slab(
      circlePts(p.r, Math.round(p.x * 7 + p.z * 13) + 50, 22).map(([a, b]) => [a * 1.25, b]),
      y + 0.02,
      0.02,
      paper(p.col),
      whiteEdge
    );
    m.position.set(p.x, 0, p.z);
    S.root.add(m);
    [p.wx, p.wz] = S.at([p.x, p.z]);
  }
  if (water) {
    const m = slab(
      circlePts(water.r, 77, 22).map(([a, b]) => [a * 1.25, b]),
      y + 0.02,
      0.02,
      paper('#bfe3ea'),
      whiteEdge
    );
    m.position.set(water.x, 0, water.z);
    S.root.add(m);
    for (const [r, dx] of [
      [0.32, -0.1],
      [0.18, 0.15]
    ]) {
      const ring = new THREE.Mesh(new THREE.RingGeometry(r * 0.92, r, 24), paper('#f6fbfb'));
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(water.x + dx, y + 0.045, water.z);
      ring.scale.x = 1.25;
      S.root.add(ring);
    }
    [water.wx, water.wz] = S.at([water.x, water.z]);
  }
  const geo = new THREE.CircleGeometry(0.075, 9);
  geo.rotateX(-Math.PI / 2);
  geo.scale(1, 1, 1.6);
  const prints = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.9 }), N);
  prints.userData.live = true;
  prints.frustumCulled = false;
  prints.count = 0;
  prints.receiveShadow = true;
  S.root.add(prints);
  const M = new THREE.Matrix4(),
    Q = new THREE.Quaternion(),
    UP = new THREE.Vector3(0, 1, 0),
    ONE = new THREE.Vector3(1, 1, 1),
    C = new THREE.Color();
  const laid = []; // where every print is and its colour (the world's measure), to mix with
  let wet = null,
    n = 0,
    made = 0,
    lx = girl.x,
    lz = girl.z,
    gone = 0,
    side = 1,
    dips = 0,
    inside = null,
    washes = 0,
    mixes = 0,
    inWater = false;
  const tint = col => {
    const m = wet && mixPaint(wet.col, col);
    if (m && m !== wet.col) {
      mixes++;
      wet = { col: m, n: STEPS };
      sfx.chime ? sfx.chime() : sfx.peep();
      S.confetti(girl.x, y + 0.2, girl.z, [wet.col, '#fbf7ee'], 8, S.starGeo, 1.6);
    }
  };
  return {
    state: () => ({ wet: wet ? wet.col : null, left: wet ? wet.n : 0, prints: made, dips, washes, mixes }),
    step() {
      if (S.playing()) return;
      const now = puddles.find(p => Math.hypot((girl.x - p.wx) / 1.25, girl.z - p.wz) < p.r * 0.85) || null;
      if (now && now !== inside) {
        dips++;
        sfx.splash();
        S.confetti(girl.x, y + 0.15, girl.z, [now.col, '#fbf7ee'], 9, undefined, 1.8);
        if (wet && mixPaint(wet.col, now.col) && wet.col !== now.col) tint(now.col);
        else wet = { col: now.col, n: STEPS };
      }
      inside = now;
      const wash = !!water && Math.hypot((girl.x - water.wx) / 1.25, girl.z - water.wz) < water.r * 0.85;
      if (wash && !inWater) {
        sfx.splash();
        S.confetti(girl.x, y + 0.2, girl.z, ['#bfe3ea', '#f6fbfb', '#8fc3cc'], 14, undefined, 2.2);
        if (wet) {
          washes++;
          wet = null;
          girl.hopV = 1.8;
        }
      } // her feet are clean again
      inWater = wash;
      const d = Math.hypot(girl.x - lx, girl.z - lz);
      if (d > 1.5) {
        lx = girl.x;
        lz = girl.z;
        gone = 0;
        return;
      } // (a door or a ride moved her: no prints across the gap)
      gone += d;
      const dx = girl.x - lx,
        dz = girl.z - lz;
      lx = girl.x;
      lz = girl.z;
      if (wet && !now && !(girl.lift > 0.05) && gone > 0.3 && d > 0) {
        gone = 0;
        side = -side;
        const a = Math.atan2(dx, dz),
          i = n % N;
        n++;
        made++;
        const px = girl.x + Math.cos(a) * 0.08 * side,
          pz = girl.z - Math.sin(a) * 0.08 * side;
        // her foot comes down on a print of another colour: the two mix, on her feet and in this print
        const under = laid.find(
          q =>
            q && Math.abs(q[0] - px) < 0.16 && Math.abs(q[1] - pz) < 0.16 && q[2] !== wet.col && mixPaint(q[2], wet.col)
        );
        if (under) tint(under[2]);
        Q.setFromAxisAngle(UP, a);
        M.compose(
          new THREE.Vector3(
            px - origin[0],
            (S.heightAt(girl.x, girl.z) ?? y) + 0.03 + (i % 7) * 0.0006,
            pz - origin[1]
          ),
          Q,
          ONE
        );
        prints.setMatrixAt(i, M);
        prints.setColorAt(i, C.set(wet.col));
        prints.count = Math.min(N, n);
        prints.instanceMatrix.needsUpdate = true;
        if (prints.instanceColor) prints.instanceColor.needsUpdate = true;
        laid[i] = [px, pz, wet.col];
        if (--wet.n <= 0) wet = null;
      }
    }
  };
}

export function mushroom(S, x, y, z, r = 0.5, col = '#e98f8f', power = 1) {
  const { girl, sfx } = S,
    g = new THREE.Group();
  g.position.set(x, y, z);
  S.root.add(g);
  const h = r * 0.9,
    [wx, wz] = S.at([x, z]);
  // folded card (Oscar, 2026-12-01: "make everything but the world itself paper style"; she bounces on it, so it is a thing
  // she stands on): a six-sided stem, a six-sided cap folded once, flat white dots glued on its faces
  const stem = mesh(facet(new THREE.CylinderGeometry(r * 0.3, r * 0.38, h, 6)), '#fbf5ea');
  stem.position.y = h / 2;
  g.add(stem);
  const cap = new THREE.Group();
  cap.position.y = h;
  cap.userData.live = true;
  g.add(cap);
  const domeGeo = facet(new THREE.SphereGeometry(r, 6, 2, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.62, 1)),
    dome = mesh(domeGeo, col);
  cap.add(dome);
  const under = mesh(new THREE.CircleGeometry(r, 6), '#f6e7c8', { side: THREE.DoubleSide });
  under.rotation.x = Math.PI / 2;
  cap.add(under);
  {
    // each dot on the face nearest its direction, lying flat on it
    const P = domeGeo.attributes.position,
      faces = [];
    for (let i = 0; i < P.count; i += 3) {
      const A = new THREE.Vector3().fromBufferAttribute(P, i),
        B = new THREE.Vector3().fromBufferAttribute(P, i + 1),
        Cc = new THREE.Vector3().fromBufferAttribute(P, i + 2),
        n = new THREE.Vector3().subVectors(B, A).cross(new THREE.Vector3().subVectors(Cc, A));
      if (n.lengthSq() < 1e-8) continue;
      faces.push({ c: A.add(B).add(Cc).divideScalar(3), n: n.normalize() });
    }
    const Z = new THREE.Vector3(0, 0, 1);
    for (const [a, e, q] of [
      [0.4, 0.5, 0.16],
      [2.2, 0.7, 0.12],
      [3.9, 0.45, 0.14],
      [5.3, 0.8, 0.1],
      [1.2, 1.15, 0.11]
    ]) {
      const want = new THREE.Vector3(Math.cos(a) * Math.sin(e), Math.cos(e) * 0.62, Math.sin(a) * Math.sin(e)),
        f = faces.reduce((best, f) =>
          f.c.distanceTo(want.clone().multiplyScalar(r)) < best.c.distanceTo(want.clone().multiplyScalar(r)) ? f : best
        );
      const d = mesh(new THREE.CircleGeometry(r * q, 6), '#fbf7ee');
      d.position.copy(f.c).addScaledVector(f.n, 0.006);
      d.quaternion.setFromUnitVectors(Z, f.n);
      cap.add(d);
    }
  }
  S.glue(cap);
  let squash = 0,
    cool = 0,
    bounces = 0,
    t = 0;
  const boing = () => {
    squash = 1;
    t = 0;
    sfx.boing();
  };
  return {
    obj: g,
    x: wx,
    z: wz,
    height: () => h + r * 0.62 * cap.scale.y,
    rebound: 0.77 + power * 0.21,
    land() {
      bounces++;
      cool = 0.6;
      boing();
    },
    state: () => ({ bounces }),
    step({ dt }) {
      cool -= dt;
      if (cool <= 0 && !S.playing() && Math.hypot(girl.x - wx, girl.z - wz) < r * 0.8) {
        cool = 0.55;
        bounces++;
        girl.hopV = 3.6 + power * 1.6;
        boing();
        S.confetti(wx, y + h + 0.2, wz, [col, '#fbf7ee'], 6, undefined, 1.6);
      }
      if (squash > 0.01) {
        t += dt;
        squash *= Math.exp(-dt * 5);
        const k = Math.sin(t * 22) * squash;
        cap.scale.set(1 + k * 0.18, 1 - k * 0.3, 1 + k * 0.18);
      } else cap.scale.set(1, 1, 1);
    }
  };
}

/* ---------------- the rainbow tree ---------------- */
/** The tree in the middle of the rainbow island: a pale trunk, a big round crown of cloud-white paper, and fruit in
 *  every colour of the rainbow hanging from it. A tap shakes it, and a rainbow fruit falls (one at a time: while one lies
 *  about, the tree only rustles). Given to the baby unicorn, the fruit makes her grow (paper.js growUni) */
export function rainbowTree(S, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  S.root.add(g);
  // cut from paper (Oscar, 2026-12-01: the trees paper style): a cream trunk under a crown of six pale lumps in the
  // rainbow's colours, the fruit hanging under its edge on little stalks. It turns to the camera as a figure does
  const PASTEL = ['#f8d3d8', '#fbe0c4', '#fbf0bc', '#d5efd2', '#cfe6f4', '#e2d8f4'];
  const crown = standCard(
    {
      w: 300,
      h: 330,
      draw(c) {
        piece(c, '#e8d9c4', C(150, 320, 150, 150, 18, 13), 0.6);
        ink(c, 'rgba(255,255,255,.3)', C(144, 310, 144, 170, 4, 3));
        BANDS.forEach((col, i) => {
          const fx = 50 + i * 40,
            fy = 176 + (i % 2) * 16;
          piece(c, '#7a5a3e', C(fx, fy - 30, fx, fy - 8, 1.8, 1.8), 0.3);
          piece(c, col, E(fx, fy, 13, 13), 0.7);
          ink(c, 'rgba(255,255,255,.45)', E(fx - 4, fy - 4, 4, 3));
        });
        [
          [150, 100, 90, 0],
          [72, 128, 64, 1],
          [228, 126, 66, 2],
          [112, 58, 58, 3],
          [192, 56, 60, 4],
          [150, 150, 56, 5]
        ].forEach(([cx, cy, r, i]) => {
          piece(c, PASTEL[i], E(cx, cy, r, r * 0.82), 0.9);
          ink(c, 'rgba(255,255,255,.35)', E(cx - r * 0.35, cy - r * 0.35, r * 0.25, r * 0.14, -0.4));
        });
      }
    },
    3.3
  );
  g.add(crown);
  S.solid({ x, z, r: 0.35 });
  let wob = 0,
    shakes = 0;
  S.tap(
    g,
    () => {
      wob = 1;
      shakes++;
      S.sfx.rustle();
      if (S.lying('regenboog') === 0) S.dropFrom('regenboog', x + 0.7, z + 0.6, y + 2.2);
    },
    'regenboogboom'
  );
  return {
    state: () => ({ shakes, fruit: S.lying('regenboog') }),
    step({ dt, time }) {
      if (wob > 0) {
        wob = Math.max(0, wob - dt * 1.6);
        crown.rotation.z = Math.sin(time * 22) * 0.06 * wob;
      }
      crown.userData.turn(S, g);
    }
  };
}
