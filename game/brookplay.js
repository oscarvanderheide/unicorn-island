// The pool in the village's brook, and everything that is thrown in it. Oscar, 2026-12-24: "i like throwing things in the brook.
// great idea. so we need some crates with things to throw in. we should also be able to throw in animals lol. they need to
// get out themselves." One thing to do, in any order, nothing to finish: what goes in the water answers at once, each in its own way.
//   the crates   flowers in one, stones, a rubber duck and a ball in the other (brookcards.js), beside the two of fruit
//                (fruitcrates.js). A tap: she takes it out and holds it up, and the next tap says
//                where to: the water, the kitchen's stove, or on her to put it down. A finger carries it: let go over the water it falls
//                in, anywhere else it lies there. What went in the water is in its crate again a while later
//   fruit        bobs along. A stone goes down with a great splash and rings. A flower gives the water its colour as long as it
//                floats, and two colours that meet mix as paint does. The duck squeaks, the ball bounces on the water
//   the water    a tap splashes, a finger drawn through it pulls everything along. What she holds goes in with a tap on it
//   the stream   takes it all along under the footbridge, down the little fall and out to sea; a finger takes things out again
//   the sandbank off its mouth (cove.js) catches what the stream brings: there it lies until she takes it and throws it in again
//   animals      see `swimmer`: a finger lifts one up and drops it in. Under it goes, up it comes, it paddles to its own bank,
//                climbs out, shakes itself dry, and walks back to where it was
import { THREE, inPoly } from './kit.js';
import { matOf } from './gifts.js';
import { holdOf, flowersIn } from './cardfield.js';
import { THINGS } from './things.js';
import { AFLOAT } from './brookcards.js';
import { ANIMALS } from './animals.js';
import { RACCOON } from './raccooncard.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  ease = k => k * k * (3 - 2 * k),
  rnd = (a, b) => a + Math.random() * (b - a);
const DROPS = ['#8fd0e0', '#c9ecf3', '#e6f6f9'];
// (what comes in from elsewhere: fruit, and any flower she holds)
const FRUIT = {
  appel: { D: THINGS.appel, size: 0.3, deep: 0.36, fast: 0.95, rolls: true },
  peer: { D: THINGS.peer, size: 0.32, deep: 0.36, fast: 0.9, rolls: true }
};

/** the brook's course by distance: at(d) = where it is and which way it goes; near(x, z) = [how far along, how far across (-1
 *  its north edge, 1 its south edge)] */
export function course(path, wide) {
  const P = [];
  let L = 0;
  // (a point every hand's width)
  for (let i = 1; i < path.length; i++) {
    const [ax, ay, az] = path[i - 1],
      [bx, by, bz] = path[i],
      l = Math.hypot(bx - ax, bz - az),
      n = Math.max(1, Math.ceil(l / 0.08));
    for (let k = i === 1 ? 0 : 1; k <= n; k++) {
      const u = k / n;
      P.push({ d: L + l * u, x: ax + (bx - ax) * u, y: ay + (by - ay) * u, z: az + (bz - az) * u });
    }
    L += l;
  }
  P.forEach((p, i) => {
    const a = P[Math.max(0, i - 3)],
      b = P[Math.min(P.length - 1, i + 3)],
      l = Math.hypot(b.x - a.x, b.z - a.z) || 1;
    p.ux = (b.x - a.x) / l;
    p.uz = (b.z - a.z) / l;
    p.half = wide(p.x, p.z) / 2;
  });
  const find = d => {
    let a = 0,
      b = P.length - 1;
    while (b - a > 1) {
      const m = (a + b) >> 1;
      P[m].d <= d ? (a = m) : (b = m);
    }
    return [P[a], P[b], clamp((d - P[a].d) / (P[b].d - P[a].d || 1), 0, 1)];
  };
  const mix = (a, b, k, q) => a[q] + (b[q] - a[q]) * k;
  return {
    P,
    L,
    at(d, v = 0) {
      const [a, b, k] = find(d),
        half = mix(a, b, k, 'half'),
        ux = mix(a, b, k, 'ux'),
        uz = mix(a, b, k, 'uz');
      return {
        x: mix(a, b, k, 'x') - uz * v * half,
        y: mix(a, b, k, 'y'),
        z: mix(a, b, k, 'z') + ux * v * half,
        ux,
        uz,
        half
      };
    },
    near(x, z) {
      let best = P[0],
        bd = 1e9;
      for (const p of P) {
        const d = (p.x - x) ** 2 + (p.z - z) ** 2;
        if (d < bd) [best, bd] = [p, d];
      }
      const along = (x - best.x) * best.ux + (z - best.z) * best.uz;
      return [best.d + along, (-(x - best.x) * best.uz + (z - best.z) * best.ux) / best.half];
    }
  };
}

/** the colours in the water: a sheet over the brook, `W` cells down its course and `H` across, carried along by the stream.
 *  Each cell holds how much paint is in it and what light that takes away, so that yellow and blue make green */
function dyes(root, way, to, speedAt) {
  const W = 340,
    H = 18,
    N = W * H,
    amount = new Float32Array(N),
    dark = [0, 1, 2].map(() => new Float32Array(N)),
    next = new Float32Array(N),
    pix = new Uint8Array(N * 4),
    cell = to / W,
    grain = Float32Array.from({ length: N }, () => Math.random());
  const map = new THREE.DataTexture(pix, W, H, THREE.RGBAFormat);
  map.colorSpace = THREE.SRGBColorSpace;
  map.minFilter = map.magFilter = THREE.LinearFilter;
  const pos = [],
    uv = [],
    ix = [],
    n = Math.ceil(to / 0.12);
  for (let i = 0; i <= n; i++) {
    const d = (i / n) * to;
    for (const s of [-1, 1]) {
      const p = way.at(d, s * 0.98);
      pos.push(p.x, p.y + 0.012, p.z);
      uv.push(d / to, (s + 1) / 2);
    }
    if (i) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  const m = new THREE.Mesh(
    g,
    new THREE.MeshStandardMaterial({
      map,
      transparent: true,
      depthWrite: false,
      roughness: 0.95,
      side: THREE.DoubleSide
    })
  );
  m.receiveShadow = true;
  m.visible = false;
  m.userData.live = m.userData.walkIn = true;
  root.add(m);
  const flowAt = Array.from({ length: W }, (_, i) => speedAt((i + 0.5) * cell)),
    halfAt = Array.from({ length: W }, (_, i) => way.at((i + 0.5) * cell).half);
  let left = 0,
    total = 0,
    clock = 0;
  const me = {
    m,
    total: () => total,
    /** paint `rgb` (0 .. 1 each) round (d, v), `r` wide */
    blot(d, v, r, rgb, k) {
      const i0 = Math.floor((d - r) / cell),
        i1 = Math.ceil((d + r) / cell);
      for (let i = Math.max(0, i0); i <= Math.min(W - 1, i1); i++)
        for (let j = 0; j < H; j++) {
          const q = Math.hypot((i + 0.5) * cell - d, (((j + 0.5) / H) * 2 - 1 - v) * halfAt[i]) / r;
          if (q >= 1) continue;
          const a = k * (1 - q * q),
            c = j * W + i;
          amount[c] += a;
          for (let e = 0; e < 3; e++) dark[e][c] -= a * Math.log(clamp(rgb[e], 0.05, 1));
        }
      total = 1;
    },
    colourAt(d, v) {
      const c = clamp(Math.floor(((v + 1) / 2) * H), 0, H - 1) * W + clamp(Math.floor(d / cell), 0, W - 1);
      return [amount[c], ...dark.map(q => Math.exp(-q[c] / (amount[c] || 1)))];
    },
    /** pull: a finger in the water, { d, v, vd, vv } or null */
    step(dt, pull) {
      if (total < 1e-3) {
        m.visible = false;
        return;
      }
      left += dt;
      if (left < 1 / 30) return;
      dt = Math.min(left, 0.06);
      left = 0;
      clock += dt;
      const keep = Math.exp(-dt * 0.035);
      const from = new Float32Array(N),
        across = new Float32Array(N);
      for (let j = 0; j < H; j++) {
        const v = ((j + 0.5) / H) * 2 - 1;
        for (let i = 0; i < W; i++) {
          const d = (i + 0.5) * cell;
          let a = flowAt[i] * (1.12 - 0.4 * v * v),
            b = (Math.sin(d * 1.9 + clock * 0.35) + 0.6 * Math.sin(d * 4.3 - clock * 0.6)) * 0.085 * (1 - v * v);
          if (pull) {
            const q = Math.hypot(d - pull.d, (v - pull.v) * halfAt[i]);
            if (q < 0.9) {
              const k = Math.exp(-q * q * 5);
              a += pull.vd * k;
              b += pull.vv * k;
            }
          }
          from[j * W + i] = i - (a * dt) / cell;
          across[j * W + i] = clamp(j - (b * dt * H) / (2 * halfAt[i]), 0, H - 1.001);
        }
      }
      total = 0;
      for (const f of [amount, ...dark]) {
        for (let c = 0; c < N; c++) {
          const x = from[c],
            y = across[c];
          if (x < 0 || x > W - 1.001) {
            next[c] = 0;
            continue;
          }
          const i = Math.floor(x),
            j = Math.floor(y),
            p = x - i,
            q = y - j,
            e = j * W + i;
          next[c] = ((f[e] * (1 - p) + f[e + 1] * p) * (1 - q) + (f[e + W] * (1 - p) + f[e + W + 1] * p) * q) * keep;
        }
        f.set(next);
      }
      for (let c = 0; c < N; c++) {
        const a = amount[c];
        if (a > total) total = a;
        // (in three plain shades, like sheets of coloured paper on each other)
        const s = a + (grain[c] - 0.5) * 0.02,
          o = s < 0.05 ? 0 : s < 0.2 ? 0.42 : s < 0.5 ? 0.68 : 0.88;
        pix[c * 4 + 3] = o * 255;
        for (let e = 0; e < 3; e++) pix[c * 4 + e] = 255 * Math.exp(-dark[e][c] / (a || 1));
      }
      if (total < 0.02) {
        total = 0;
        amount.fill(0);
        dark.forEach(q => q.fill(0));
      }
      map.needsUpdate = true;
      m.visible = true;
    }
  };
  return me;
}

/** o: { path: the stream's course [[x, y, z], ...] out to sea, wide(x, z), green: how far along the water is coloured, y: the
 *  ground, pool: [x0, x1], crates: [{ x, z, w, has: [kinds] }], wash: { spots: [[x, z], ...] on the sandbank, y: its height, first: the kinds that lie there from the start }, fruit (loosefruit.js), bunch (props.js), boat, under: the decks } */
export function brookPlay(S, o) {
  const { sfx, girl } = S,
    { y, fruit, bunch } = o,
    [ox, oz] = S.at([0, 0]),
    way = course(o.path, o.wide),
    // (as much water goes through the wide part as through the narrow: there it goes slowly)
    speedAt = d => 0.8 * Math.min(1, (0.6 / way.at(d).half) ** 1.4),
    paint = dyes(S.root, way, way.near(...o.green)[0], speedAt),
    POOL = o.pool.map(x => way.near(x, way.P.reduce((a, p) => (Math.abs(p.x - x) < Math.abs(a.x - x) ? p : a)).z)[0]),
    COUNT = { thrown: 0, byHand: 0, animals: 0, out: 0, sea: 0, pokes: 0 };

  /* ---------------- rings on the water ---------------- */
  const ringGeo = new THREE.RingGeometry(0.86, 1, 40),
    rings = Array.from({ length: 14 }, () => {
      const m = new THREE.Mesh(
        ringGeo,
        new THREE.MeshBasicMaterial({ color: '#f4fbfc', transparent: true, depthWrite: false, opacity: 0 })
      );
      m.rotation.x = -Math.PI / 2;
      m.visible = false;
      m.userData.live = m.userData.walkIn = true;
      S.root.add(m);
      return { m, t: 9, wait: 0, r: 1, d: 0, v: 0 };
    });
  const ring = (d, v, r, wait = 0) => {
    const q = rings.reduce((a, b) => (b.t - b.wait > a.t - a.wait ? b : a));
    Object.assign(q, { t: 0, wait, r, d, v });
  };
  /** something comes down on the water; `k`: how hard, 0 .. 1.5 */
  const splash = (d, v, k) => {
    const p = way.at(d, v);
    ring(d, v, 0.3 + 0.5 * k);
    if (k > 0.45) ring(d, v, 0.25 + 0.4 * k, 0.16);
    if (k > 0.9) ring(d, v, 0.5 * k, 0.34);
    S.confetti(p.x + ox, p.y + 0.06, p.z + oz, DROPS, Math.round(5 + 16 * k), S.circleGeo, 1.1 + 1.5 * k);
    sfx.splash(0.25 + 0.6 * k);
  };

  /* ---------------- the things ---------------- */
  const things = [];
  /** where the finger points at height h: [x, z] in the set's measure, or null */
  const onPlane = (cx, cy, h) => {
    const g = S.groundAt(cx, cy),
      [kx, kz, ky] = S.camAt();
    if (!g || ky <= h) return null;
    const k = (ky - h) / (ky - (girl.y || 0));
    return [kx + (g[0] - kx) * k - ox, kz + (g[1] - kz) * k - oz];
  };
  /** is (x, z) over the water: [d, v] or null */
  const inWater = (x, z, more = 1.05) => {
    const [d, v] = way.near(x, z);
    return Math.abs(v) < more && d > 1.2 && d < way.L - 1.2 ? [d, v] : null;
  };
  const make = (kind, K, key) => {
    const t = {
        kind,
        K,
        key,
        st: 'gone',
        slot: null,
        x: 0,
        y: 0,
        z: 0,
        tilt: 0,
        t: 0,
        d: 0,
        v: 0,
        vd: 0,
        vv: 0,
        bob: 0,
        vb: 0
      },
      w = (K.size * K.D.w) / K.D.h,
      geo = new THREE.PlaneGeometry(w, K.size),
      m = new THREE.Mesh(geo, matOf(key, K.D, K.n || 0)),
      g = new THREE.Group();
    m.castShadow = true;
    // (a small thing is as wide to a finger as a finger is)
    const pad = new THREE.Mesh(
      new THREE.PlaneGeometry(Math.max(0.42, w), Math.max(0.42, K.size)),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })
    );
    pad.position.z = 0.01;
    g.add(m, pad);
    g.userData.live = g.userData.walkIn = true;
    g.visible = false;
    S.root.add(g);
    t.g = g;
    t.w = w;
    S.drag(g, finger(t));
    things.push(t);
    return t;
  };
  /** one of its kind that is nowhere just now */
  const spare = (kind, K, key) => things.find(t => t.key === key && t.st === 'gone') || make(kind, K, key);
  const place = t => {
    t.g.position.set(t.x, t.y + t.K.size / 2, t.z);
    t.g.rotation.z = t.tilt;
  };
  const goHome = t => {
    const q = t.slot;
    if (!q) {
      t.st = 'gone';
      t.g.visible = false;
      return;
    }
    Object.assign(t, { st: 'home', x: q.x, y: q.y, z: q.z, tilt: q.tilt, t: 0 });
    t.g.visible = true;
    place(t);
  };
  /** out of reach now; in its crate again after `secs` */
  const away = (t, secs) => {
    t.st = 'away';
    t.t = -secs;
    t.g.visible = false;
  };
  // (something that stands in the way of what is carried and thrown, the mud kitchen: { round(from, to): the points to go by,
  //  skin(ray, half): where a carried thing is held in front of it or over it, [x, y, z], or null })
  let block = null;
  /** where the finger holds something `half` its own height above its foot: [x, z, its foot's height] */
  const heldAt = (cx, cy, lift, half) => {
    const ray = h => onPlane(cx, cy, y + h),
      q = block && block.skin(ray, half);
    if (q) return q;
    const p = ray(lift);
    return p && [...p, y + lift - half];
  };
  /** through the air to (x, y, z), then `then` */
  const fly = (t, to, secs, up, then) => {
    Object.assign(t, {
      st: 'fly',
      t: 0,
      from: [t.x, t.y, t.z],
      to,
      secs,
      up,
      then,
      spin: t.K.clonk ? 0 : rnd(-1, 1) * 2.4,
      curve: null
    });
    const via = block ? block.round(t.from, to) : [];
    if (!via.length) return;
    // (round the kitchen, never through its wood)
    t.curve = new THREE.CatmullRomCurve3(
      [t.from, ...via, to].map(q => new THREE.Vector3(...q)),
      false,
      'centripetal'
    );
    t.secs += 0.22 * via.length;
    t.spin *= secs / t.secs;
  };
  /** there is always another: one of its kind takes its place in the crate (or in the kitchen's cupboard, K.kept; not on the
   *  stove, whose spots are `once`) */
  const another = t => {
    const slot = t.K.kept || (t.slot && !t.slot.once && !t.K.melts ? t.slot : null);
    if (!slot || things.some(q => q !== t && q.slot === slot)) return;
    const n = spare(t.kind, t.K, t.key);
    n.slot = slot;
    away(n, 3.5);
  };
  // (spots where a thing can be put down: the kitchen's stove. [(cx, cy) => a slot or null])
  const rests = [],
    resting = (cx, cy) => rests.reduce((q, f) => q || f(cx, cy), null);
  /** it goes to stand on `slot`, and what stood there makes room */
  const putOn = (t, slot, up = 0.25) => {
    const was = things.find(q => q !== t && q.slot === slot);
    if (was) leave(was);
    if (!t.K.kept && slot.once) another(t);
    t.slot = slot;
    fly(t, [slot.x, slot.y, slot.z], 0.35, up, () => {
      goHome(t);
      sfx.woodTap(0.8);
    });
    // (it comes down upright)
    t.spin = -t.tilt / 0.35;
  };
  /** it makes room: back into the cupboard if it came from there, else into the brook */
  const leave = t => {
    t.slot = null;
    if (t.K.kept && !things.some(q => q !== t && q.slot === t.K.kept)) putOn(t, t.K.kept, 0.4);
    else dropIn(t, ...aim(), 0.8, 1.1);
  };
  const intoWater = (t, d, v, hard = 0.7) => {
    COUNT.thrown++;
    Object.assign(t, {
      d,
      v: clamp(v, -0.8, 0.72),
      st: 'water',
      t: 0,
      vd: 0,
      vv: rnd(-0.1, 0.1),
      left: 1,
      under: 0,
      out: 0
    });
    if (t.K.clonk) {
      // plomp: a column of water, rings one after another, and it is gone
      splash(d, v, 1.4);
      const p = way.at(d, v);
      S.confetti(p.x + ox, p.y + 0.1, p.z + oz, DROPS, 14, S.circleGeo, 3.4);
      for (const q of things)
        if (q !== t && q.st === 'water') {
          const e = q.d - d,
            far = Math.hypot(e, (q.v - v) * p.half);
          if (far < 1.6) {
            q.vd += (Math.sign(e) * (1.6 - far)) / 1.6;
            q.vb += 1.6 * (1 - far / 1.6);
          }
        }
      return away(t, 5);
    }
    splash(d, v, t.K.airy ? 0.3 : hard);
    t.bob = -0.5 * t.K.size;
    t.vb = t.K.airy ? 2.6 : -0.4;
    if (t.K.squeaks) sfx.squeak();
    if (t.K.dye) paint.blot(d, t.v, 0.5, t.K.dye, 1.1);
    another(t);
    t.slot = null;
    // (so many afloat: the one furthest down the stream goes under)
    const wet = things.filter(q => q.st === 'water' && !q.under);
    if (wet.length > 18) wet.sort((a, b) => b.d - a.d)[0].under = 0.01;
  };
  const dropIn = (t, d, v, secs = 0.55, up = 0.7) => {
    const p = way.at(d, v);
    fly(t, [p.x, p.y - t.K.size * 0.3, p.z], secs, up, () => intoWater(t, d, v));
  };
  /** it comes down on the ground at (x, z), or back to where the finger took it when nobody can stand there */
  const land = (t, x, z) => {
    if (fruit && FRUIT[t.kind]) {
      // (fruit is the orchard's again: it rolls)
      const b = fruit.spare(t.kind, x + ox, z + oz, Math.max(0.05, t.y - y));
      if (S.free(x + ox, z + oz, y)) b.state = 'loose';
      else fruit.fly(b, 0, 1, 1.4, z + oz + 0.4);
      t.st = 'gone';
      t.g.visible = false;
      return;
    }
    const ok = S.free(x + ox, z + oz, y),
      [tx, tz] = ok ? [x, z] : t.was;
    fly(t, [tx, (S.heightAt(tx + ox, tz + oz) ?? y) + 0.01, tz], ok ? 0.25 : 0.5, ok ? 0 : 0.5, () => {
      if (t.K.melts && ok) t.slot = null;
      if (!ok && t.slot && Math.hypot(t.slot.x - tx, t.slot.z - tz) < 0.2) return goHome(t);
      if (!ok && inWater(tx, tz)) return intoWater(t, ...inWater(tx, tz), 0.4);
      t.st = 'lie';
      t.tilt = 0;
      t.K.squeaks ? sfx.squeak() : sfx.thud(0.4);
    });
  };
  /** the last wave lays it on the sandbank, on the spot that has been empty longest. All full: the one that lies there longest floats off */
  const ashore = [];
  const layDown = (t, spot) => {
    Object.assign(t, { st: 'lie', spot, tilt: (t.K.lays || 0.12) * 1.6, x: spot[0], y: o.wash.y - 0.03, z: spot[1] });
    t.g.scale.y = t.sq = 1;
    t.g.visible = true;
    place(t);
  };
  const washUp = t => {
    const here = q => q.st === 'lie' && q.spot && Math.hypot(q.x - q.spot[0], q.z - q.spot[1]) < 0.05,
      taken = ashore.filter(here);
    ashore.splice(0, ashore.length, ...taken);
    let spot = o.wash.spots.find(q => !taken.some(a => a.spot === q));
    if (!spot) {
      const old = ashore.shift();
      spot = old.spot;
      old.spot = null;
      fly(old, [spot[0] + 1.6, -0.9, spot[1] + 2.2], 1, 0.25, () => {
        old.st = 'gone';
        old.g.visible = false;
      });
    }
    COUNT.ashore = (COUNT.ashore || 0) + 1;
    ashore.push(t);
    t.spot = spot;
    sfx.splash(0.3);
    S.confetti(t.x + ox, t.y + 0.1, t.z + oz, DROPS, 7, S.circleGeo, 1.4);
    fly(t, [spot[0], o.wash.y - 0.03, spot[1]], 0.6, 0.3, () => {
      layDown(t, spot);
      t.K.squeaks ? sfx.squeak() : t.K.airy ? sfx.boing() : sfx.thud(0.3);
    });
    t.spin = 0;
  };
  /** a spot in the pool for her to throw at, from where she stands */
  const aim = () => {
    const [d] = way.near(girl.x - ox, girl.z - oz),
      in_ = d > POOL[0] - 2 && d < POOL[1] + 2;
    return [in_ ? clamp(d + rnd(-0.9, 0.7), POOL[0] + 0.6, POOL[1] - 0.6) : clamp(d, 1, way.L - 2), rnd(-0.6, 0.15)];
  };
  /** between her raised hands: where the bottom is of what she holds up (world) */
  const above = () => Math.max(S.hand().y - 0.1, (girl.y || 0) + (girl.H || 1.2) * 0.74);
  // (what she holds up over her head now: { drop(), toWater(d, v), toStove(slot): false when it does not belong there })
  let up = null,
    found = false; // (has anything been thrown in this visit? Then nobody needs to show it: brookAnimals)
  const letGo = me => {
    if (up !== me) return false;
    up = null;
    S.hands.free(me);
    girl.poseName = null;
    return true;
  };
  /** it goes over her head and stays there until a tap says where to: the water, the stove, or on her, to put it down */
  const holdUp = me => {
    S.hands.take(me, me.drop);
    up = me;
    girl.poseName = 'up';
    sfx.hop();
  };
  const raise = t => {
    // (off the stove its place there is free)
    if (t.slot && t.slot.once) t.slot = null;
    const from = t.st === 'home' ? t.slot : null;
    t.was = [t.x, t.z];
    girl.face = t.x + ox < girl.x ? -1 : 1;
    const me = {
      drop() {
        letGo(me);
        // (back into its crate if that is near, else in the grass at her feet)
        if (from && Math.hypot(from.x + ox - girl.x, from.z + oz - girl.z) < 4) putOn(t, from, 0.3);
        else land(t, girl.x - ox + girl.face * 0.4, girl.z - oz + 0.15);
      },
      toWater(d, v, secs, high) {
        letGo(me);
        dropIn(t, d, v, secs, high);
      },
      toStove(slot) {
        letGo(me);
        putOn(t, slot, 0.3);
      }
    };
    holdUp(me);
    fly(t, [girl.x - ox, above() + 0.1, girl.z - oz + 0.06], 0.4, 0.1, () => {
      t.st = 'held';
      t.t = 0;
    });
    t.spin = 0;
  };
  /** she walks up to it and takes it */
  const takeIt = t => {
    const go = () => {
      if (t.st !== 'home' && t.st !== 'lie') return;
      if (!fruit || !FRUIT[t.kind]) return raise(t);
      // (fruit is held as all fruit is, to eat or to give too: loosefruit.js)
      const b = fruit.spare(t.kind, t.x + ox, t.z + oz, Math.max(0, t.y - y));
      t.slot = null;
      t.st = 'gone';
      t.g.visible = false;
      fruit.take(b);
    };
    if (Math.hypot(girl.x - ox - t.x, girl.z - oz - t.z) < 1.5) go();
    else S.walkThen(t.x + ox, t.z + oz + (t.st !== 'home' ? 0.1 : 0.8), go, 1.1);
  };
  /** a prod: it dips and the water rings */
  const poke = t => {
    COUNT.pokes++;
    t.vb = t.K.airy ? 2.4 : -1.5;
    t.vd += rnd(-0.4, 0.8);
    t.vv += rnd(-0.6, 0.6);
    ring(t.d, t.v, 0.45);
    t.K.squeaks ? sfx.squeak() : t.K.airy ? sfx.boing() : sfx.splash(0.3);
    if (t.K.dye) paint.blot(t.d, t.v, 0.3, t.K.dye, 0.5);
  };
  /** where a carried thing would come down if the finger let go now: a flick carries it on */
  const flick = h => [h.x + clamp(h.vx * 0.22, -2.5, 2.5), h.z + clamp(h.vz * 0.22, -2.5, 2.5)];
  /** what a finger does with something it carries at height `lift`. it: { x, z } now; may(), take(), at(x, z), let(x, z), tap() */
  function carry(h) {
    let from = null,
      last = 0;
    const end = (cx, cy, tapped) => {
      const q = from;
      from = null;
      if (!q) return;
      if (!q.moved) return tapped && h.tap();
      h.let(...flick(h), cx, cy);
    };
    return {
      start(cx, cy) {
        if (S.playing() || S.flying() || !h.may(cx, cy)) return false;
        from = { cx, cy, moved: false };
        return true;
      },
      move(cx, cy) {
        if (!from || (!from.moved && Math.hypot(cx - from.cx, cy - from.cy) < 9)) return;
        if (!from.moved) {
          if (!h.may()) return void (from = null);
          from.moved = true;
          h.vx = h.vz = 0;
          last = performance.now();
          sfx.pop();
          h.take();
        }
        const p = heldAt(cx, cy, h.lift, h.half);
        if (!p) return;
        // (never out of her own neighbourhood: a finger near the sky is far away)
        const x = clamp(p[0], girl.x - ox - 9, girl.x - ox + 9),
          z = clamp(p[1], girl.z - oz - 6, girl.z - oz + 5),
          now = performance.now(),
          dt = Math.max(0.008, (now - last) / 1000),
          k = Math.min(1, dt * 14);
        if (h.x !== undefined && h.moved) {
          h.vx += ((x - h.x) / dt - h.vx) * k;
          h.vz += ((z - h.z) / dt - h.vz) * k;
        }
        h.moved = true;
        last = now;
        h.y = p[2];
        h.x = x;
        h.z = z;
      },
      end: (cx, cy) => {
        if (performance.now() - last > 120) h.vx = h.vz = 0;
        end(cx, cy, true);
        h.moved = false;
      },
      cancel: () => {
        h.vx = h.vz = 0;
        end(0, 0, false);
        h.moved = false;
      }
    };
  }
  function finger(t) {
    return carry(
      (t.h = {
        lift: 0.4 + t.K.size / 2,
        half: t.K.size / 2,
        y: y + 0.4,
        // (close together in a crate: the one nearest the finger)
        may(cx, cy) {
          if (!['home', 'lie', 'water'].includes(t.st) || (t.K.may && !t.K.may(t))) return false;
          if (cx === undefined || t.st !== 'home') return true;
          const far = q => {
            const [sx, sy] = S.onScreen(q.x + ox, q.y + q.K.size * 0.62, q.z + oz);
            return Math.hypot(sx - cx, sy - cy);
          };
          return !things.some(q => q !== t && q.st === 'home' && !(q.K.may && !q.K.may(q)) && far(q) < far(t));
        },
        take() {
          if (t.st === 'water') {
            COUNT.out++;
            splash(t.d, t.v, 0.25);
          }
          t.was = t.st === 'home' ? [t.slot.x, t.slot.z] : [t.x, t.z];
          t.h.x = t.x;
          t.h.z = t.z;
          t.st = 'finger';
        },
        let(x, z, cx, cy) {
          const w = inWater(x, z),
            rest = cx && resting(cx, cy);
          if (rest) putOn(t, rest);
          else if (w)
            ((found = true),
              dropIn(t, ...w, 0.3 + 0.12 * Math.hypot(x - t.x, z - t.z), 0.15 * Math.hypot(x - t.x, z - t.z)));
          else land(t, x, z);
        },
        tap: () =>
          t.st === 'water'
            ? poke(t)
            : t.slot && t.slot.once && t.st === 'home' && serve(t.slot)
              ? 0
              : t.K.tap && t.st === 'home'
                ? t.K.tap(t)
                : takeIt(t)
      })
    );
  }
  /** something of elsewhere goes in: a piece of fruit, a flower she held. From (x, y, z) to [d, v] */
  const send = (kind, K, key, from, d, v, secs, up) => {
    const t = spare(kind, K, key);
    [t.x, t.y, t.z] = from;
    t.g.visible = true;
    place(t);
    dropIn(t, d, v, secs, up);
    return t;
  };
  const sendFruit = (kind, from, d, v, secs, up) => send(kind, FRUIT[kind], 'beek|' + kind, from, d, v, secs, up);
  // (a flower of hers takes its own colour along: the strongest one in its drawing)
  const colours = new Map();
  const colourOf = (key, mat) => {
    if (!colours.has(key)) {
      const c = mat.map.image,
        px = c.getContext('2d').getImageData(0, 0, c.width, Math.round(c.height * 0.55)).data;
      const sum = [0, 0, 0, 1e-6];
      for (let i = 0; i < px.length; i += 28) {
        const [r, g, b, a] = [px[i], px[i + 1], px[i + 2], px[i + 3]],
          hi = Math.max(r, g, b),
          s = a > 200 && hi ? (hi - Math.min(r, g, b)) / hi : 0,
          k = g === hi ? 0 : s * s; // (not its leaves)
        sum[0] += r * k;
        sum[1] += g * k;
        sum[2] += b * k;
        sum[3] += k;
      }
      const c3 = sum.slice(0, 3).map(q => q / sum[3] / 255),
        top = Math.max(...c3, 0.01);
      colours.set(
        key,
        c3.map(q => clamp((q / top) ** 1.6, 0.12, 1))
      );
    }
    return colours.get(key);
  };
  const sendFlower = (kind, n, from, d, v, secs, high) => {
    const D = holdOf(kind);
    if (!D) return;
    const key = 'beek|' + kind + '|' + n,
      dye = colourOf(key, matOf(key, D, n));
    send(kind, { ...AFLOAT.roze, D, n, dye, size: 0.52 }, key, from, d, v, secs, high);
  };
  const holds = () => !!up || !!(fruit && fruit.holding()) || !!bunch.holds();
  /** what she has in her hands goes on that spot of the stove; false: they are empty (or hold flowers) */
  const serve = slot => {
    if (!up && !(fruit && fruit.holding())) return false;
    const go = () => {
      if (up) return void up.toStove(slot);
      const b = fruit.takeHeld();
      if (!b) return;
      const h = S.hand(),
        t = spare(b.kind, FRUIT[b.kind], 'beek|' + b.kind);
      fruit.gone(b);
      Object.assign(t, { x: h.x - ox, y: h.y - 0.1, z: h.z - oz + 0.05, tilt: 0, slot: null });
      t.g.visible = true;
      place(t);
      putOn(t, slot, 0.3);
    };
    if (Math.hypot(slot.x + ox - girl.x, slot.z + oz - girl.z) < 2.2) go();
    else S.walkThen(slot.stand[0] + ox, slot.stand[1] + oz, go, 0.6);
    return true;
  };
  /** what she has in her hands goes in at [d, v]; false: they are empty */
  const giveHeld = (d, v) => {
    if (!holds()) return false;
    // (from where she stands, however far: a longer throw)
    const p = way.at(d, v),
      far = Math.max(0, Math.hypot(p.x + ox - girl.x, p.z + oz - girl.z) - 3),
      secs = 0.6 + far * 0.07,
      high = 0.75 + far * 0.13,
      go = () => {
        const h = S.hand(),
          from = [h.x - ox, h.y, h.z - oz + 0.05];
        if (up) up.toWater(d, v, secs, high);
        else if (fruit && fruit.holding()) {
          const b = fruit.takeHeld(),
            kind = b.kind;
          fruit.gone(b);
          sendFruit(kind, from, d, v, secs, high);
        } else if (bunch.holds()) {
          const q = bunch.takeOut(),
            all = flowersIn(q.kind);
          if (all)
            all.forEach(([k, n], i) =>
              sendFlower(k, n, from, d + (i - 1) * 0.5, clamp(v + (i - 1) * 0.3, -0.7, 0.6), secs, high)
            );
          else sendFlower(q.kind, q.v || 0, from, d, v, secs, high);
        } else return;
        found = true;
        COUNT.byHand++;
        if (Math.abs(p.x + ox - girl.x) > 0.2) girl.face = p.x + ox < girl.x ? -1 : 1;
        girl.hopV = 2.2;
        sfx.swish(2);
      };
    go();
    return true;
  };

  /* ---------------- a finger on the water ---------------- */
  // (what stands before the water as the camera sees it: [x, y, z, wide, tall])
  const screens = [];
  let pull = null;
  {
    const pos = [],
      ix = [],
      // (with a sandbank at its mouth she stands beside its very end)
      to = way.L - (o.wash ? 0.4 : 3);
    for (let i = 0; i <= 90; i++) {
      for (const s of [-1, 1]) {
        const p = way.at((i / 90) * to, s);
        pos.push(p.x, p.y + 0.006, p.z);
      }
      if (i) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(ix);
    const m = new THREE.Mesh(
      g,
      new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false,
        colorWrite: false,
        side: THREE.DoubleSide
      })
    );
    m.userData.live = m.userData.walkIn = true;
    S.root.add(m);
    const where = (cx, cy) => {
      const p = onPlane(cx, cy, y - 0.2);
      return p && way.near(...p);
    };
    /** somebody stands in front of the water there, or the paper boat sails: the tap is theirs */
    const other = (cx, cy) => {
      const over = (x, h, z, w, tall) => {
        const [ax, ay] = S.onScreen(x - w / 2, h, z),
          [bx, by] = S.onScreen(x + w / 2, h + tall, z);
        return cx > ax && cx < bx && cy < ay && cy > by;
      };
      const b = o.boat && o.boat();
      if (b && over(b[0] + ox, b[1], b[2] + oz, 0.9, 0.5)) return true;
      if (screens.some(q => over(...q))) return true;
      return S.everyone().some(
        f =>
          f.g.visible &&
          Math.hypot(f.x - girl.x, f.z - girl.z) < 9 &&
          over(f.x, (f.y || 0) + (f.lift || 0), f.z, f.W * 0.8, f.H)
      );
    };
    let from = null;
    S.drag(m, {
      start(cx, cy) {
        if (S.playing() || S.flying()) return false;
        const p = where(cx, cy);
        if (!p || other(cx, cy)) return false;
        const q = way.at(...p);
        if (Math.hypot(q.x + ox - girl.x, q.z + oz - girl.z) > 11) return false;
        from = { cx, cy, p, t: performance.now() };
        return true;
      },
      move(cx, cy) {
        if (!from || (!pull && Math.hypot(cx - from.cx, cy - from.cy) < 7)) return;
        const p = where(cx, cy),
          now = performance.now(),
          dt = Math.max(0.01, (now - from.t) / 1000);
        if (!p) return;
        p[1] = clamp(p[1], -0.9, 0.9);
        const half = way.at(p[0]).half;
        pull = pull || { vd: 0, vv: 0, run: 0 };
        pull.vd = clamp(((p[0] - from.p[0]) / dt) * 0.8, -2.6, 2.6);
        pull.vv = clamp((((p[1] - from.p[1]) * half) / dt) * 0.8, -2, 2);
        pull.run += Math.hypot(p[0] - from.p[0], (p[1] - from.p[1]) * half);
        [pull.d, pull.v] = p;
        pull.t = 0;
        from.p = p;
        from.t = now;
        if (pull.run > 0.55) {
          pull.run = 0;
          ring(p[0], p[1], 0.35);
          sfx.splash(0.16);
        }
      },
      end() {
        const q = from;
        from = null;
        if (pull) return void (pull = null);
        if (!q || giveHeld(q.p[0], clamp(q.p[1], -0.7, 0.6))) return;
        COUNT.pokes++;
        splash(q.p[0], q.p[1], 0.45);
        for (const t of things) {
          const e = t.d - q.p[0];
          if (t.st === 'water' && Math.abs(e) < 1.1) {
            t.vd += Math.sign(e) * (1.1 - Math.abs(e)) * 0.9;
            t.vb += 0.9;
          }
        }
      },
      cancel() {
        from = pull = null;
      }
    });
  }

  /* ---------------- the crates ---------------- */
  for (const q of o.crates)
    q.has.forEach((kind, i) => {
      const n = q.has.length,
        back = i % 2 === 0,
        K = AFLOAT[kind],
        t = make(kind, K, 'beek|' + kind);
      // (the crate stands a little turned, by q.a)
      const along = ((i + 0.5) / n - 0.5) * (q.w - 0.12),
        out = (back ? -0.08 : 0.07) + i * 0.004,
        [ca, sa] = [Math.cos(q.a || 0), Math.sin(q.a || 0)];
      t.slot = {
        x: q.x + ca * along + sa * out,
        y: y + 0.09 + (back ? 0.07 : 0),
        z: q.z - sa * along + ca * out,
        tilt: K.lays ? Math.sin(i * 2.3) * 0.16 : 0
      };
      goHome(t);
    });
  // (fruit out of its own crate, or off the grass, under a finger or rolling: loosefruit.js)
  if (fruit) {
    let over = null,
      foot = 0.25;
    Object.assign(fruit.run, {
      at: [0, 0, 0],
      over(cx, cy) {
        const p = onPlane(cx, cy, y + 0.35),
          slot = resting(cx, cy);
        over = p && inWater(...p);
        // (before or over the kitchen, where it can be let go on the stove)
        const held = block && block.skin(h => onPlane(cx, cy, y + h), 0.12);
        foot = held ? held[2] - y : 0.25;
        if (slot || held) {
          over = { slot };
          const [x, z, h] = held || [slot.x, slot.z, slot.y];
          fruit.run.at = [x + ox, h, z + oz];
        } else if (over) {
          const q = way.at(...over);
          fruit.run.at = [q.x + ox, y + 0.35, q.z + oz];
        }
        return !!over;
      },
      bed: () => foot,
      enter(b) {
        const kind = b.kind;
        if (over.length === undefined && !over.slot) return false;
        fruit.gone(b);
        if (over.slot) {
          const t = spare(kind, FRUIT[kind], 'beek|' + kind);
          Object.assign(t, { x: b.x - ox, y: y + b.lift, z: b.z - oz, tilt: 0, slot: null });
          t.g.visible = true;
          place(t);
          putOn(t, over.slot, 0.05);
          return true;
        }
        sendFruit(kind, [b.x - ox, y + b.lift, b.z - oz], ...over, 0.3, 0);
        return true;
      },
      /** one that rolls over the bank */
      falls(b) {
        const w = inWater(b.x - ox + b.vx * 0.12, b.z - oz + b.vz * 0.12, 1.12);
        if (!w) return false;
        const kind = b.kind;
        fruit.gone(b);
        sendFruit(kind, [b.x - ox, y + b.lift, b.z - oz], w[0] + 0.1, clamp(w[1] * 0.6, -0.7, 0.6), 0.35, 0.2);
        return true;
      }
    });
  }

  // (two things lie on the sandbank already: that is what it is for)
  (o.wash?.first || []).forEach((kind, i) => {
    const t = make(kind, AFLOAT[kind], 'beek|' + kind);
    layDown(t, o.wash.spots[i]);
    ashore.push(t);
  });

  /* ---------------- animals ---------------- */
  const swimmers = [];
  let call = 0.9; // (seconds until the water calls again)
  /** An animal that can be thrown in. f: its figure. q: { frames: [standing, a step, a step], wet: the drawing it shakes
   *  itself in, wrings: the two drawings it wrings itself out in instead of shaking, heavy: 0 .. 1.5, deep: how much of it is under, sound(what: 'up' | 'in' | 'out' | 'dry'), may(): can it be
   *  lifted now, lift(): called as it is, done(): back on its feet and dry, home: [x, z] where it walks to then (world), or null }.
   *  From the finger on until it is home `f.aloft` is set: whatever else moves it keeps off */
  function swimmer(f, q) {
    const act = f.act,
      me = { f, q, st: null, t: 0, side: 1, trips: 0 };
    f.act = tick => {
      if (!me.st) return me.pose ? f.setFrame(me.pose(tick)) : act && act(tick);
      const [a, b, c] = q.frames,
        kick = Math.floor(tick / 1) % 2 ? b : c;
      f.setFrame(
        me.st === 'finger' || me.st === 'fly' || me.st === 'swim'
          ? kick
          : me.st === 'shake' && q.wrings
            ? q.wrings[Math.floor(me.t / 0.36) % 2]
            : me.st === 'climb' || me.st === 'drip' || me.st === 'shake'
              ? q.wet
              : me.st === 'after'
                ? (q.dry ?? a)
                : (me.st === 'walk' || me.st === 'show') && f.walking
                  ? Math.floor(tick / 2) % 2
                    ? b
                    : c
                  : a
      );
    };
    const free = () => {
      me.st = null;
      f.aloft = f.finger = false;
      f.fx = me.fx;
      f.tilt = 0;
      f.walking = false;
      delete f.floatY;
      q.done && q.done();
    };
    const toWater = (d, v, secs, up) => {
      const p = way.at(d, clamp(v, -0.6, 0.5));
      Object.assign(me, { st: 'fly', t: 0, from: [f.x, me.h, f.z], d, v: clamp(v, -0.6, 0.5), secs, up });
      me.to = [p.x + ox, p.y - f.H * 0.55, p.z + oz];
    };
    const lift = () => {
      const v = way.near(f.x - ox, f.z - oz)[1];
      me.side = v < 0 ? -1 : 1;
      me.was = [f.x, f.z];
      me.h = (f.y || 0) + (f.lift || 0);
      me.fx = f.fx;
      f.aloft = true;
      f.walking = false;
      f.fx = true; // (up in the air, wet or shaking it may be before and behind things: watch.js)
      f.lift = 0;
      me.st = 'finger';
      me.t = 0;
      q.lift && q.lift();
      q.sound('up');
    };
    const h = (me.hand = {
      lift: 0.35 + f.H * 0.5,
      half: f.H * 0.5,
      y: y + 0.35,
      may: () => (!me.st || me.st === 'walk') && f.g.visible && (me.st === 'walk' || !q.may || q.may()),
      take() {
        lift();
        h.x = f.x - ox;
        h.z = f.z - oz;
      },
      let(x, z) {
        const w = inWater(x, z);
        if (w) ((found = true), toWater(...w, 0.3 + 0.1 * Math.hypot(x + ox - f.x, z + oz - f.z), 0.15));
        else {
          const ok = S.free(x + ox, z + oz, y);
          Object.assign(me, {
            st: 'down',
            t: 0,
            from: [f.x, me.h, f.z],
            to: ok ? [x + ox, y, z + oz] : [me.was[0], y, me.was[1]]
          });
        }
      },
      tap() {
        if (q.throws && !me.st) {
          // (it waits for her where it is)
          me.called = 4;
          me.thrown();
        } else if (!me.st && f.onTap) f.onTap();
      }
    });
    S.drag(f.g, carry(h));
    /** she picks it up over her head, and there it kicks until she says where to */
    me.thrown = () =>
      S.walkThen(
        f.x + (girl.x < f.x ? -0.7 : 0.7),
        f.z + 0.05,
        () => {
          if (me.st || Math.hypot(girl.x - f.x, girl.z - f.z) > 1.6) return;
          const hold = {
            drop() {
              letGo(hold);
              if (me.st !== 'raise') return;
              const x = girl.x + girl.face * 0.6,
                z = girl.z + 0.1;
              Object.assign(me, {
                st: 'down',
                t: 0,
                from: [f.x, me.h, f.z],
                to: S.free(x, z, y) ? [x, y, z] : [girl.x, girl.y || 0, girl.z]
              });
            },
            toWater(d, v, secs, high) {
              letGo(hold);
              toWater(d, v, secs, high);
            },
            // (not an animal: it says so, and she keeps it)
            toStove() {
              q.sound('up');
              me.t = 0.5;
            }
          };
          lift();
          me.st = 'raise';
          me.from = [f.x, me.h, f.z];
          me.up = false;
          me.hold = hold;
          holdUp(hold);
        },
        0.75
      );
    // is (x, z) behind her or her unicorn, for who looks from the south
    const behind = (x, z) =>
      [girl, S.uni].some(w => w?.g?.visible && w.z > z - 0.2 && w.z < z + 3 && Math.abs(w.x - x) < 0.6 + f.W * 0.5);
    /** a clear spot on its bank to climb out on, here or a bit further along: { d, at }, or null. inSight: not behind her */
    const landing = inSight => {
      const half = way.at(me.d).half;
      for (let k = 0; k < 18; k++) {
        const d = me.d + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.35,
          b = way.at(d, me.side * (1 + 0.55 / half)),
          at = [b.x + ox, y, b.z + oz];
        if (S.free(at[0], at[2], y) && !(inSight && behind(at[0], at[2]))) return { d, at };
      }
      return null;
    };
    const shake = (n, v) => S.confetti(f.x, (f.y || 0) + f.H * 0.55, f.z, DROPS, n, S.circleGeo, v);
    /** one step on its way to `to` (world), v a second, round what stands between. ok(x, z): may it go on there now */
    me.go = (to, dt, v, ok) => {
      me.look = (me.look || 0) - dt;
      if (me.look <= 0 || !me.way) {
        me.way = S.wayFor(f, ...to) || [];
        me.look = 0.75;
      }
      while (me.way.length && Math.hypot(me.way[0][0] - f.x, me.way[0][1] - f.z) < 0.15) me.way.shift();
      const [nx, nz] = me.way.length > 1 ? me.way[0] : to,
        dx = nx - f.x,
        dz = nz - f.z,
        l = Math.hypot(dx, dz) || 1,
        s = Math.min(l, v * dt);
      if (ok && !ok(f.x + (dx / l) * s, f.z + (dz / l) * s)) return (f.walking = false);
      f.walking = S.move(f, (dx / l) * s, (dz / l) * s);
      if (Math.abs(dx) > 0.1) f.face = Math.sign(dx);
      return f.walking;
    };
    me.step = dt => {
      if (!me.st || me.st === 'show') return;
      me.t += dt;
      const t = me.t,
        water = me.d !== undefined ? way.at(me.d, me.v) : null;
      if (me.st === 'finger') {
        // (it hangs from the finger and swings)
        const k = Math.min(1, dt * 16),
          x0 = f.x;
        f.x += (h.x + ox - f.x) * k;
        f.z += (h.z + oz - f.z) * k;
        me.h += (h.y - me.h) * k;
        f.finger = true;
        f.tilt +=
          (clamp((x0 - f.x) / Math.max(dt, 0.004) / 9, -0.6, 0.6) + Math.sin(t * 9) * 0.07 - f.tilt) *
          Math.min(1, dt * 9);
      } else if (me.st === 'raise') {
        // (up onto her hands, and there it lies kicking for a good moment)
        const k = ease(Math.min(1, t / 0.5)),
          top = above();
        f.finger = true;
        f.x = me.from[0] + (girl.x - me.from[0]) * k;
        f.z = me.from[2] + (girl.z + 0.05 - me.from[2]) * k;
        me.h = me.from[1] + (top - me.from[1]) * k + Math.sin(k * Math.PI) * 0.1;
        f.tilt = Math.sin(t * 13) * 0.07 * k;
        // (carried far from its lawn it wants down)
        if (Math.hypot(girl.x - me.was[0], girl.z - me.was[1]) > 14) me.hold.drop();
      } else if (me.st === 'fly' || me.st === 'down') {
        const T = me.st === 'fly' ? me.secs : 0.28,
          k = Math.min(1, t / T);
        f.finger = true;
        f.x = me.from[0] + (me.to[0] - me.from[0]) * k;
        f.z = me.from[2] + (me.to[2] - me.from[2]) * k;
        me.h = me.from[1] + (me.to[1] - me.from[1]) * k * k + (me.st === 'fly' ? Math.sin(k * Math.PI) * me.up : 0);
        f.tilt += (0 - f.tilt) * k;
        if (k >= 1) {
          if (me.st === 'down') {
            sfx.thud(0.5);
            f.hopV = 2;
            // (put down on the grass: from there it walks home)
            me.st = 'walk';
            me.t = 0;
          } else {
            me.st = 'swim';
            me.t = 0;
            me.trips++;
            me.goal = null;
            COUNT.animals++;
            splash(me.d, me.v, 0.8 + q.heavy * 0.5);
            shake(Math.round(8 + 16 * q.heavy), 2 + q.heavy);
            me.sunk = 1.15;
            me.vs = 0;
            q.sound('in');
            for (const o of things) if (o.st === 'water' && Math.abs(o.d - me.d) < 1.8) o.vb += 1.2 + q.heavy;
          }
        }
      } else if (me.st === 'swim') {
        // under, up like a cork, a look round; then it paddles to its own bank
        const deep = t < 0.45 ? 1.15 : q.deep;
        me.vs += (deep - me.sunk) * 70 * dt;
        me.vs *= Math.exp(-dt * 5.5);
        me.sunk += me.vs * dt;
        if (t > 0.45 && !me.up) {
          me.up = true;
          ring(me.d, me.v, 0.6);
          shake(8, 1.6);
          sfx.splash(0.4);
        }
        if (t > 1.1) {
          me.v += ((me.side * 0.62) / water.half) * dt;
          // (on its way over it swims to where she can see it dry itself, not behind her or her unicorn)
          me.goal ??= (landing(true) || { d: me.d }).d;
          const off = me.goal - me.d;
          me.d += Math.sign(off) * Math.min(Math.abs(off), 1.1 * dt);
          f.face = (Math.abs(off) > 0.1 ? Math.sign(off) : 1) * (water.ux >= 0 ? 1 : -1);
          if (Math.floor(t * 2.2) !== Math.floor((t - dt) * 2.2)) ring(me.d, me.v, 0.4);
        } else me.d += speedAt(me.d) * 0.6 * dt;
        const p = way.at(me.d, me.v);
        f.x = p.x + ox;
        f.z = p.z + oz;
        f.finger = true;
        me.h = p.y - f.H * me.sunk + Math.sin(t * 7) * 0.02;
        f.tilt = Math.sin(t * 6) * 0.07;
        if (me.v * me.side > 1 - (0.1 + f.W * 0.12) / p.half) {
          const at = landing(true)?.at || landing(false)?.at;
          if (at) {
            me.st = 'climb';
            me.t = 0;
            me.from = [f.x, me.h, f.z];
            me.to = at;
            sfx.splash(0.3);
          } else me.v = me.side * 0.6;
        }
        if (me.st === 'climb') me.up = false;
      } else if (me.st === 'climb') {
        // front paws on the edge, a heave, and it stands on the grass
        const k = Math.min(1, t / 0.55),
          e = ease(k);
        f.finger = true;
        f.x = me.from[0] + (me.to[0] - me.from[0]) * e;
        f.z = me.from[2] + (me.to[2] - me.from[2]) * e;
        me.h = me.from[1] + (me.to[1] - me.from[1]) * Math.min(1, e * 1.25) + Math.sin(k * Math.PI) * 0.16;
        f.tilt = -f.face * Math.sin(k * Math.PI) * 0.35;
        if (k >= 1) {
          me.st = 'drip';
          me.t = 0;
          q.sound('out');
        }
      } else if (me.st === 'drip') {
        f.finger = false;
        f.tilt = 0;
        me.h = y;
        if (Math.random() < dt * 9) S.confetti(f.x + rnd(-0.2, 0.2), f.y + f.H * 0.3, f.z, DROPS, 1, S.circleGeo, 0.3);
        if (t > 0.6) {
          me.st = 'shake';
          me.t = 0;
        }
      } else if (me.st === 'shake' && q.wrings) {
        // (each twist and the water runs out of its tail, before it)
        if (t < 1.75) {
          const k = (t / 0.36) % 1;
          if (Math.floor(t / 0.36) !== Math.floor((t - dt) / 0.36)) sfx.splash(0.16);
          if (k < 0.7 && Math.random() < dt * 34)
            S.confetti(f.x + f.face * f.W * 0.2, f.y + f.H * 0.3, f.z + 0.03, DROPS, 1, S.circleGeo, 0.45);
        } else {
          shake(12, 2.2);
          q.sound('dry');
          me.st = 'after';
          me.t = 0;
        }
      } else if (me.st === 'shake') {
        const k = Math.sin(Math.min(1, t / 1.0) * Math.PI);
        f.tilt = Math.sin(t * 46) * 0.13 * k;
        if (Math.floor(t * 9) !== Math.floor((t - dt) * 9) && t < 0.95) shake(5, 2.4);
        if (t > 1.05) {
          f.tilt = 0;
          q.sound('dry');
          me.st = 'after';
          me.t = 0;
        }
      } else if (me.st === 'after') {
        if (!q.after || q.after(t, dt)) {
          me.st = 'walk';
          me.t = 0;
        }
      } else if (me.st === 'walk') {
        delete f.floatY;
        f.finger = false;
        const to = q.home;
        if (!to || Math.hypot(to[0] - f.x, to[1] - f.z) < 0.15 || t > 25) return free();
        me.go(to, dt, 1.1);
        return;
      }
      f.floatY = me.h;
    };
    swimmers.push(me);
    return me;
  }

  /* ---------------- frame by frame ---------------- */
  return {
    swimmer,
    /** one more kind of thing, nowhere yet (the mud kitchen's cakes) */
    add: make,
    /** it hops out of somewhere, [x, y, z], onto `slot` { x, y, z, tilt }, and waits there to be taken */
    pop(t, [x, y0, z], slot) {
      Object.assign(t, { x, y: y0, z, tilt: 0, pop: 0.3 });
      t.g.visible = true;
      place(t);
      fly(t, [slot.x, slot.y, slot.z], 0.5, 0.55, () => {
        t.slot = slot;
        goHome(t);
        sfx.thud(0.5);
      });
      t.spin = 0;
    },
    putOn,
    leave,
    goHome,
    place,
    rests,
    standsInTheWay: q => (block = q),
    /** what stands on (or is on its way to) a slot */
    on: slot => things.find(t => t.slot === slot),
    holds,
    serve,
    found: () => found,
    speedAt,
    pull: () => pull,
    /** a piece of fruit goes in by itself, from (x, y, z) */
    fallsIn: (kind, from) =>
      sendFruit(kind, from, clamp(way.near(from[0], from[2])[0], POOL[0], POOL[1]), 0.1, 0.8, 1.0),
    screens,
    /** is (x, z) in it */
    inWater: (x, z) => !!inWater(x, z),
    state: () => ({
      ...COUNT,
      afloat: things.filter(t => t.st === 'water').map(t => t.kind),
      lying: things.filter(t => t.st === 'lie').map(t => t.kind),
      home: things.filter(t => t.st === 'home').length,
      at: things
        .filter(t => t.g.visible)
        .map(t => [t.kind, t.st, +t.x.toFixed(2), +(t.y + t.K.size / 2).toFixed(2), +t.z.toFixed(2)]),
      paint: +paint.total().toFixed(2),
      hues: [...Array(9)].map((_, i) =>
        paint.colourAt(POOL[0] + ((POOL[1] - POOL[0]) * (i + 0.5)) / 9, -0.15).map(q => +q.toFixed(2))
      ),
      animals: swimmers.map(q => [q.f.name, q.st, +q.f.x.toFixed(2), +q.f.z.toFixed(2), q.trips])
    }),
    /** (for tests) the water's colour at (x, z) */
    colourAt: (x, z) => paint.colourAt(...way.near(x, z)),
    step({ dt, tick }) {
      dt = Math.min(dt, 0.05);
      for (const q of swimmers) q.step(dt);
      if (up) {
        // (her hands were wanted by something that asked nobody, a toy, a flight: it goes down)
        if (!S.hands.busy(null) || S.playing() || S.flying()) up.drop();
        else girl.poseName = 'up';
      }
      // with something in her hands beside the pool the water jumps up at her: here, in here
      if (holds() && !S.playing()) {
        const [d, v] = way.near(girl.x - ox, girl.z - oz),
          p = way.at(d, v);
        call -= dt;
        if (call <= 0 && d > POOL[0] - 1.5 && d < POOL[1] + 1.5 && (Math.abs(v) - 1) * p.half < 4.5) {
          call = 1.5;
          const e = clamp(d + rnd(-0.9, 0.9), POOL[0], POOL[1]),
            w = Math.sign(v) * rnd(-0.1, 0.35),
            q = way.at(e, w);
          ring(e, w, 0.75);
          S.confetti(q.x + ox, q.y + 0.05, q.z + oz, DROPS, 6, S.circleGeo, 2.1);
          sfx.splash(0.12);
        }
      } else call = 0.9;
      paint.step(dt, pull);
      if (pull && (pull.t += dt) > 0.08) pull.vd = pull.vv = 0;
      for (const r of rings) {
        r.t += dt;
        const k = (r.t - r.wait) / 1.1;
        r.m.visible = k > 0 && k < 1;
        if (!r.m.visible) continue;
        r.d += speedAt(r.d) * dt;
        const p = way.at(r.d, r.v);
        r.m.position.set(p.x, p.y + 0.02, p.z);
        r.m.scale.setScalar(r.r * (0.15 + 0.85 * (1 - (1 - k) ** 2)));
        r.m.material.opacity = 0.85 * (1 - k);
      }
      for (const t of things) {
        const K = t.K;
        // (left lying in the grass with her far off: back in its crate)
        if (t.st === 'lie' && t.slot && Math.hypot(t.x + ox - girl.x, t.z + oz - girl.z) > 16) goHome(t);
        if (t.st === 'gone' || t.st === 'home' || t.st === 'lie') continue;
        t.t += dt;
        if (t.st === 'away') {
          if (t.t >= 0) {
            goHome(t);
            t.pop = 0;
          }
          continue;
        }
        if (t.st === 'finger') {
          const k = Math.min(1, dt * 18),
            x0 = t.x;
          t.x += (t.h.x - t.x) * k;
          t.z += (t.h.z - t.z) * k;
          t.y += (t.h.y - t.y) * k;
          t.tilt += (clamp((x0 - t.x) * 3, -0.5, 0.5) - t.tilt) * Math.min(1, dt * 9);
        } else if (t.st === 'held') {
          t.x = girl.x - ox;
          t.z = girl.z - oz + 0.06;
          t.y += (above() + 0.1 - t.y) * Math.min(1, dt * 14);
          t.tilt += (Math.sin(t.t * 5) * 0.06 - t.tilt) * Math.min(1, dt * 9);
        } else if (t.st === 'fly') {
          const k = Math.min(1, t.t / t.secs);
          if (t.curve) {
            const p = t.curve.getPointAt(ease(k));
            [t.x, t.y, t.z] = [p.x, p.y, p.z];
          } else {
            t.x = t.from[0] + (t.to[0] - t.from[0]) * k;
            t.z = t.from[2] + (t.to[2] - t.from[2]) * k;
            t.y = t.from[1] + (t.to[1] - t.from[1]) * k * k + Math.sin(k * Math.PI) * t.up;
          }
          t.tilt += t.spin * dt;
          if (k >= 1) t.then();
        } else if (t.st === 'water') {
          if (pull) {
            const q = Math.hypot(t.d - pull.d, (t.v - pull.v) * way.at(t.d).half);
            if (q < 0.8) {
              const k = Math.min(1, dt * 9) * (1 - q / 0.8);
              t.vd += (pull.vd - t.vd) * k;
              t.vv += (pull.vv - t.vv) * k;
            }
          }
          const p0 = way.at(t.d, t.v),
            narrow = p0.half < 0.6;
          t.vd *= Math.exp(-dt * 1.7);
          t.vv *= Math.exp(-dt * 1.7);
          t.d += (speedAt(t.d) * K.fast * (1.1 - 0.35 * t.v * t.v) + t.vd) * dt;
          t.v += ((t.vv + Math.sin(t.d * 1.9 + tick * 0.01) * 0.05) / p0.half) * dt;
          // (it does not lie against a bank: the near one hides it)
          const hi = narrow ? 0.25 : 0.4,
            lo = narrow ? -0.35 : -0.78;
          if (t.v > hi) t.v += (hi - t.v) * Math.min(1, dt * 3);
          if (t.v < lo) t.v += (lo - t.v) * Math.min(1, dt * 3);
          t.d = Math.max(0.3, t.d);
          t.vb += (-t.bob * 55 - t.vb * 3.2) * dt;
          t.bob += t.vb * dt;
          const p = way.at(Math.min(t.d, way.L), t.v);
          t.x = p.x;
          t.z = p.z;
          // (down the fall it goes with a splash)
          if (t.lastY !== undefined && p.y < t.lastY - 0.02 && !t.fell) {
            t.fell = true;
            ring(t.d + 0.2, t.v, 0.5);
            sfx.splash(0.35);
          }
          t.lastY = p.y;
          const under = (o.under || []).some(q => inPoly(q, p.x, p.z)),
            tall = K.size * (1 - K.deep),
            flat = under && tall > 0.2 ? 0.2 / tall : 1;
          t.sq = (t.sq ?? 1) + (flat - (t.sq ?? 1)) * Math.min(1, dt * 9);
          t.g.scale.y = t.sq;
          t.y =
            p.y -
            K.size * K.deep * t.sq +
            t.bob * 0.35 +
            Math.sin(tick * 0.07 + t.d) * 0.012 -
            (K.size * (1 - t.sq)) / 2;
          if (K.rolls) t.tilt -= ((speedAt(t.d) * 0.5 + t.vd) * dt) / K.size;
          else
            t.tilt +=
              ((K.lays || 0) + Math.sin(tick * 0.045 + t.d * 2) * 0.13 - t.vv * 0.3 - t.tilt) * Math.min(1, dt * 4);
          if (K.dye && t.left > 0) {
            t.left -= dt / 22;
            paint.blot(t.d, t.v, 0.3, K.dye, dt * 1.3 * Math.min(1, t.left * 2));
          }
          if (t.d >= way.L && o.wash && !t.under) washUp(t);
          else if (t.d >= way.L) {
            // out at sea it bobs a moment and goes under
            t.out = (t.out || 0) + dt;
            t.y -= Math.max(0, t.out - 1.5) * 0.4;
            if (t.out > 3) {
              COUNT.sea++;
              t.st = 'gone';
              t.g.visible = false;
            }
          }
          if (K.melts && !t.under) {
            // (mud: it crumbles away in the water)
            t.g.scale.x = Math.max(0.4, 1 - t.t * 0.06);
            t.sq *= 1 - dt * 0.05;
            if (t.t > 8) t.under = 0.01;
          }
          if (t.under) {
            t.under += dt;
            t.y -= t.under * 0.6;
            if (t.under > 1) {
              t.st = 'gone';
              t.g.visible = false;
            }
          }
        }
        if (t.st !== 'water') {
          t.g.scale.y = 1;
          t.sq = 1;
          t.fell = false;
          t.lastY = undefined;
        }
        place(t);
      }
      for (const t of things)
        if (t.pop !== undefined && t.pop < 1) {
          t.pop = Math.min(1, t.pop + dt * 3);
          t.g.scale.setScalar(Math.max(0.02, t.pop * (1 + 0.25 * Math.sin(t.pop * Math.PI))));
        }
      // (two things are not in one spot)
      const wet = things.filter(t => t.st === 'water');
      for (let i = 0; i < wet.length; i++)
        for (let j = i + 1; j < wet.length; j++) {
          const a = wet[i],
            b = wet[j],
            half = way.at(a.d).half,
            dd = b.d - a.d,
            dv = (b.v - a.v) * half,
            l = Math.hypot(dd, dv) || 1e-3,
            far = (a.w + b.w) * 0.55;
          if (l > far) continue;
          const k = ((far - l) / l / 2) * Math.min(1, dt * 6);
          a.d -= dd * k;
          b.d += dd * k;
          a.v -= (dv * k) / half;
          b.v += (dv * k) / half;
        }
    }
  };
}

/* ---------------- who can be thrown in ---------------- */
/** the raccoon and the hen of the orchard, and the village's dog */
export function brookAnimals(S, brook, { raccoon, hen, dog, crates }) {
  const { sfx, girl } = S,
    out = [];
  const animal = (name, spec, [x, z], q) => {
    const f = S.figure(name, spec),
      [wx, wz] = S.at([x, z]);
    f.x = wx;
    f.z = wz;
    const me = brook.swimmer(f, { ...q(f), throws: true, home: [wx, wz] });
    out.push({ f, me });
    return { f, me };
  };
  // the raccoon: soaked it is a thin little thing; it sits down, wrings its tail out like a cloth, and the tail springs out enormous
  const racky = animal('wasbeer', RACCOON.wasbeer, raccoon, f => ({
    frames: [0, 1, 2],
    wet: 4,
    wrings: [5, 6],
    dry: 3,
    heavy: 0.8,
    deep: 0.36,
    sound: k => (k === 'dry' ? (sfx.boing(), (f.hopV = 3)) : k === 'up' || k === 'out' ? sfx.churr() : 0),
    after: t => t > 1.8
  }));
  // the hen: she will have none of it, and says so
  const henny = animal('boomgaardkip', ANIMALS.kip, hen, f => {
    let said = 0;
    return {
      frames: [0, 1, 2],
      wet: 0,
      heavy: 0.2,
      deep: 0.3,
      sound(k) {
        sfx.cluck();
        if (k === 'in') S.confetti(f.x, f.y + 0.5, f.z, ['#fbf7ee', '#f6efe2', '#fffdf8'], 9, undefined, 1.8, true);
        said = 0;
      },
      after(t) {
        f.face = girl.x < f.x ? -1 : 1;
        if (said < 3 && t > said * 0.42) {
          said++;
          f.hopV = 2.6;
          sfx.cluck();
        }
        return t > 1.5;
      }
    };
  });
  // the dog, wherever it is: it loves it, and shakes itself dry all over her
  const f = dog.f;
  let barked = 0;
  brook.swimmer(f, {
    frames: [0, 1, 2],
    wet: 0,
    dry: 3,
    heavy: 0.6,
    deep: 0.36,
    may: dog.loan.may,
    lift: dog.loan.lift,
    done: dog.loan.done,
    home: null,
    sound(k) {
      if (k === 'up') sfx.yip();
      if (k === 'out') sfx.bark();
      if (k === 'dry') {
        barked = 0;
        if (Math.hypot(girl.x - f.x, girl.z - f.z) < 2.6 && !S.playing()) {
          girl.hopV = 2.4;
          S.confetti(girl.x, (girl.y || 0) + 0.8, girl.z, DROPS, 12, S.circleGeo, 1.6);
        }
      }
    },
    after(t) {
      f.face = girl.x < f.x ? -1 : 1;
      if (barked < 2 && t > 0.2 + barked * 0.35) {
        barked++;
        f.hopV = 2.6;
        sfx.bark();
      }
      return t > 1.1;
    }
  });
  /* Left alone the two potter about round the kitchen and the crates, never further: from one of their spots to another, a stop at
     each. The raccoon washes its paws where the water is (`wash`), and looks about elsewhere; the hen goes a few steps at a time
     and pecks in the grass. They keep off the girl, the unicorn and each other, and one that is tapped waits for her */
  const potter = ({ f, me }, spots, { v, stop, pecks }) => {
    const P = spots.map(([x, z, wash]) => ({ to: S.at([x, z]), wash }));
    let at = 0,
      wait = rnd(0.5, 2.5),
      far = 0,
      doing = null,
      t = 0,
      stuck = 0;
    const others = () => [girl, S.uni, ...out.map(o => o.f)].filter(o => o && o !== f && o.g.visible && !o.away),
      close = (o, x, z) => Math.abs(o.z - z) < 0.5 && Math.abs(o.x - x) < (o.W + f.W) * 0.42,
      ok = (x, z) =>
        !others().some(o => close(o, x, z) && Math.hypot(o.x - x, o.z - z) < Math.hypot(o.x - f.x, o.z - f.z)),
      next = () => {
        const free = P.map((p, i) => i).filter(i => i !== at && !others().some(o => close(o, ...P[i].to)));
        if (free.length) at = free[Math.floor(Math.random() * free.length)];
        me.way = null;
        doing = 'go';
        stuck = 0;
      },
      rest = (what, secs) => {
        doing = what;
        wait = secs;
        t = 0;
        f.walking = false;
      };
    me.pose = tick =>
      f.walking
        ? 1 + (Math.floor(tick / 2) % 2)
        : doing === 'peck' && t % 0.75 > 0.35
          ? 4
          : doing === 'wash' && t > 0.4 && wait > 0.3
            ? 7 + (Math.floor(tick / 3) % 2)
            : 0;
    return dt => {
      if (me.st || f.aloft || f.perched) {
        // (thrown, carried or showing the apples: afterwards it starts anew from where it is)
        if (doing) rest(null, rnd(1.5, 3));
        return;
      }
      if (me.called > 0) {
        me.called -= dt;
        rest(null, 1);
        f.face = girl.x < f.x ? -1 : 1;
        return;
      }
      t += dt;
      if (doing !== 'go') {
        f.walking = false;
        wait -= dt;
        if (doing === 'wash' && t > 0.4 && Math.random() < dt * 5)
          S.confetti(f.x + f.face * f.W * 0.22, f.y + f.H * 0.22, f.z + 0.03, DROPS, 1, S.circleGeo, 0.5);
        // (halfway a stop it looks the other way)
        if (doing === 'look' && t > stop[0] * 0.6 && t - dt <= stop[0] * 0.6) f.face = -f.face;
        if (wait > 0) return;
        // (the hen's few steps: on to where she was going)
        if (doing === 'peck' && Math.hypot(P[at].to[0] - f.x, P[at].to[1] - f.z) > 0.2) doing = 'go';
        else next();
        far = 0;
        return;
      }
      const { to, wash } = P[at];
      if (Math.hypot(to[0] - f.x, to[1] - f.z) < 0.15)
        return rest(wash ? 'wash' : pecks ? 'peck' : 'look', rnd(...(wash ? [3.5, 5.5] : stop)));
      if (me.go(to, dt, v, ok)) {
        stuck = 0;
        far += v * dt;
        if (pecks && far > 0.9) rest('peck', 0.75 * (1 + Math.floor(Math.random() * 3)));
      } else if ((stuck += dt) > 0.6) rest(pecks ? 'peck' : 'look', rnd(...stop));
    };
  };
  const about = [
    potter(
      racky,
      [
        [-8.4, 12.3],
        [-9.35, 11.75],
        [-6.35, 9.5, true],
        [-2.95, 9.9, true],
        [-6.7, 12.5]
      ],
      { v: 0.75, stop: [2.5, 4.5] }
    ),
    potter(
      henny,
      [
        [-5.7, 11.9],
        [-7.4, 11.55],
        [-4.2, 12.3],
        [-6.4, 10.9],
        [-8.0, 12.9]
      ],
      { v: 0.6, stop: [1.5, 3.7], pecks: true }
    )
  ];
  /* The hen shows what the brook is for: with a girl near who has not thrown anything in yet, she walks up to the apple crate,
     pecks, and one flies out and into the water. Now and then again, until a girl has done it herself */
  let wait = 3,
    shows = 0,
    act = null;
  const [bx, bz] = S.at(crates.beside);
  const show = dt => {
    const { f, me } = henny;
    if (!act) {
      const far = Math.hypot(girl.x - bx, girl.z - bz);
      if (me.st || brook.found() || brook.holds() || shows > 3 || S.playing() || S.flying() || far > 8 || far < 0.8)
        return;
      wait -= dt;
      if (wait > 0) return;
      wait = 22;
      shows++;
      me.fx = f.fx;
      me.st = 'show';
      act = { t: 0, pecks: 0, there: false };
    }
    const a = act;
    a.t += dt;
    if (!a.there) {
      const dx = bx - f.x,
        dz = bz - f.z,
        l = Math.hypot(dx, dz) || 1,
        s = Math.min(l, 1.1 * dt);
      f.walking = S.move(f, (dx / l) * s, (dz / l) * s);
      if (Math.abs(dx) > 0.1) f.face = Math.sign(dx);
      if (l > 0.12 && a.t < 5) return;
      a.there = l <= 0.12;
      a.t = 0;
      f.walking = false;
      // (somebody in the way: another time)
      if (a.there) return;
      act = null;
      me.st = 'walk';
      me.t = 0;
      return;
    }
    if (a.pecks < 3 && a.t > 0.35 + a.pecks * 0.5) {
      a.pecks++;
      f.hopV = 2.2;
      sfx.cluck();
      if (a.pecks === 3) {
        const q = crates.knock();
        if (q) brook.fallsIn(q.kind, q.at);
      } else sfx.woodTap(0.4);
    }
    if (a.t < 3.1) return;
    act = null;
    me.st = 'walk';
    me.t = 0;
  };
  return {
    figs: out.map(o => o.f),
    step({ dt }) {
      show(Math.min(dt, 0.05));
      for (const go of about) go(Math.min(dt, 0.05));
    }
  };
}
