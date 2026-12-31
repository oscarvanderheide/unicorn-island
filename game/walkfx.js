// Things that answer her just by walking past, like the forest's leaf piles (Oscar, 2026-12-19: "Dat je gewoon je hoeft er
// niet zoveel voor te doen ... In alle eilanden net weer wat anders"). He picked these from Claude's list that evening;
// how each one moves is Claude's. Nothing to finish, nothing counted: walk into it and it answers, then it settles.
//   flock(S, kind, spots, area, o)   little birds on the ground that keep out of her way: pigeons on the village square
//                                     fly up and land a few steps on; sandpipers on the beach run off on their legs
//   fluff(S, o)                      dandelion seeds: little paper parachutes that ride the wind a long way and come
//                                     down slowly wherever it takes them (the meadow's clocks, set-wei.js)
//   puffballs(S, spots)              little round puffballs in the forest's grass: step on one and *pof*, a cloud of
//                                     spores, and it squashes flat and slowly fills up again
//   fireflies(S, homes)              in the evening, soft lights drifting in the forest's rooms; stand still and they
//                                     come and dance round her
//   prints(S, o)                     footprints where she walks on sand or snow: hers, her sister's, the unicorn's
//                                     round hooves; on the beach they fade after a while, in the snow they stay long
//   bubbles(S, x, y, z)              now and then the fountain lets go of a few soap bubbles that drift about at her
//                                     height; walk into one or tap it and it pops
// Whoever walks counts: her, her unicorn on its own feet, her sister when she is out playing.
import { THREE, paper, card } from './kit.js';
import { ANIMALS2 } from './animals2.js';
import { E, S as SH, piece, ink } from './cut.js';

/** who is about on foot just now, in the world's measure */
export function movers(S) {
  const zus = S.zus?.();
  return [S.girl, S.riding?.() ? null : S.uni, zus && zus.out ? zus : null].filter(Boolean);
}

/**
 * A flock of `kind` (an ANIMALS2 drawing with frames stand, peck, and two of moving: the pigeon's wings, the sandpiper's
 * legs), one bird at each of `spots` (the set's measure). `area(x, z)` (the set's measure): may a bird stand there.
 * o.fly: they fly up and over (pigeons); else they run (sandpipers). o.shy: how close she may come before they go.
 *
 * Somebody may call a bird (the old man on the square, pigeonman.js): call(b, { at() its spot in the world [x, y, z], then:
 * 'eat' there on the ground for `secs`, or 'perch' there until off(b), delay, walk: on its feet, face, eat() at each peck }).
 * Busy eating or sitting it is tamer: only a tap, or somebody walking right up to it, sends it off.
 */
export function flock(S, kind, spots, area, o = {}) {
  const { sfx } = S,
    fly = !!o.fly,
    shy = o.shy || 1.2,
    [ox, oz] = S.at([0, 0]);
  // which drawing for what: standing, pecking (a crab: a claw up), going (wings or legs, two by turns), dug in
  const FR = o.frames || (fly ? { stand: 0, peck: 1, go: [2, 3] } : { stand: 0, peck: 3, go: [1, 2] });
  let seed = 9173 + spots.length * 31;
  const R = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  const birds = spots.map(([x, z], i) => {
    const f = S.figure(`${o.name || kind}${i + 1}`, o.spec || ANIMALS2[kind]),
      [wx, wz] = S.at([x, z]);
    f.x = wx;
    f.z = wz;
    f.face = R() < 0.5 ? -1 : 1;
    f.underfoot = true;
    const b = { f, mode: 'idle', t: R() * 3, peck: 0, from: null, to: null, dur: 1, wait: 0, arc: 1 };
    f.act = tick =>
      f.setFrame(
        b.mode === 'dug'
          ? FR.dug
          : (b.mode === 'go' && !b.called?.walk) || b.flap > 0
            ? FR.go[Math.floor(tick / (fly ? 2 : 1)) % 2]
            : b.peck > 0
              ? FR.peck
              : FR.stand
      );
    // (a pigeon is up the moment it is tapped)
    f.onTap = () => {
      if (kind === 'duif') S.sfx.pigeon?.();
      else if (calm <= 0 && S.audible(f.x, f.z)) {
        // They hop in place if there is no clear path along the shore.
        if (kind === 'strandloper') sfx.sandpiper();
        if (kind === 'krab') sfx.crab();
        calm = 1.5;
      }
      go(b, S.girl.x, S.girl.z, fly ? 0 : 1);
    };
    return b;
  });
  let flights = 0,
    calm = 0;
  /** may a bird come down at (x, z), the world's measure: in its area, on open ground, clear of everyone */
  const okAt = (x, z, me) =>
    area(x - ox, z - oz) &&
    S.free(x, z) &&
    !birds.some(q => q !== me && Math.hypot((q.to || q.f).x - x, (q.to || q.f).z - z) < 0.5) &&
    !S.myFigures().some(f => !birds.some(q => q.f === f) && f.g.visible && Math.hypot(f.x - x, f.z - z) < 0.7) &&
    !movers(S).some(f => Math.hypot(f.x - x, f.z - z) < shy + 0.4);
  /** off it goes, away from (sx, sz) */
  function go(b, sx, sz, delay = 0) {
    if (b.mode === 'go' || b.mode === 'lift') return;
    const f = b.f,
      // (from somebody's arm or hat it sets off at that height)
      high = b.mode === 'perch' ? f.y : undefined;
    b.order = null;
    b.flap = 0;
    b.off = high !== undefined;
    let ax = f.x - sx,
      az = f.z - sz;
    const l = Math.hypot(ax, az) || 1;
    ax /= l;
    az /= l;
    // (straight away from her first, then wider and wider round till there is room)
    for (let k = 0; k < 24; k++) {
      const turn = (R() - 0.5) * (0.6 + k * 0.22),
        d = fly ? 2.4 + R() * 2.6 : 1.4 + R() * 1.6,
        c = Math.cos(turn),
        s = Math.sin(turn),
        x = f.x + (ax * c - az * s) * d,
        z = f.z + (ax * s + az * c) * d;
      if (!okAt(x, z, b)) continue;
      b.from = { x: f.x, z: f.z, y: high };
      b.to = { x, z };
      b.dur = fly ? 0.7 + d * 0.28 : d / (o.speed || 2.6);
      b.arc = fly ? 0.7 + R() * 0.7 + d * 0.08 : 0;
      b.mode = 'lift';
      b.wait = delay;
      b.t = 0;
      b.peck = 0;
      return;
    }
    // (no room that way: a pigeon always flies, over her head to where one of them began, or else up and down again)
    if (fly) {
      const s = spots
          .map(q => S.at(q))
          .sort((p, q) => Math.hypot(q[0] - sx, q[1] - sz) - Math.hypot(p[0] - sx, p[1] - sz)),
        [x, z] = s.find(q => okAt(q[0], q[1], b)) || [f.x, f.z],
        d = Math.hypot(x - f.x, z - f.z);
      Object.assign(b, { from: { x: f.x, z: f.z, y: high }, to: { x, z }, dur: 0.9 + d * 0.28, arc: 1.2 + d * 0.08 });
      Object.assign(b, { mode: 'lift', wait: delay, t: 0, peck: 0 });
      return;
    }
    // (nowhere to go: a startled hop where it stands, one at a time: asked again every frame she is near, it rose into
    // the sky)
    if (!f.hopV && !f.hop) f.hopV = 1.6;
  }
  /** how far a flight swings towards us or away, so that it goes round who stands in its way (the man at o.post: [x, z], the
   *  set's measure; and her) and not through them. Asked once, as it sets off */
  const bow = b => {
    if (!o.post || b.called?.walk) return 0;
    const posts = [[S.girl.x, S.girl.z]];
    if (b.called?.then !== 'perch' && !b.off) posts.push(S.at(o.post));
    for (const [px, pz] of posts) {
      const dx = b.to.x - b.from.x,
        u = Math.abs(dx) < 0.05 ? -1 : (px - b.from.x) / dx;
      if (u < 0 || u > 1) continue;
      const past = b.from.z + (b.to.z - b.from.z) * u - pz;
      if (Math.abs(past) < 0.5) return ((past < 0 ? -0.6 : 0.6) - past) / Math.max(0.35, Math.sin(u * Math.PI));
    }
    return 0;
  };
  /** off to where it was called */
  const start = b => {
    b.off = false;
    const o = b.order,
      f = b.f,
      [x, y, z] = o.at(),
      d = Math.hypot(x - f.x, z - f.z);
    b.from = { x: f.x, z: f.z, y: f.y };
    b.to = { x, z };
    b.dur = o.walk ? Math.max(0.3, d / 0.9) : 0.75 + d * 0.24;
    b.arc = o.walk ? 0 : 0.45 + d * 0.1 + Math.max(0, f.y - y) * 0.3;
    b.mode = 'lift';
    b.wait = o.delay || 0;
    b.t = b.peck = b.flap = 0;
  };
  return {
    birds,
    /** see above. One in the air comes when it has landed */
    call(b, order) {
      b.order = order;
      if (b.mode !== 'go' && b.mode !== 'lift') start(b);
    },
    /** let it fly, away from (x, z), the world's measure */
    off: (b, x, z, delay = 0) => go(b, x, z, delay),
    state: () => ({ flights, at: birds.map(b => [+(b.f.x - ox).toFixed(2), +(b.f.z - oz).toFixed(2), b.mode, +(b.f.hop || 0).toFixed(2)]) }),
    /** (tests) startle them all from (x, z), the world's measure */
    scare(x, z) {
      for (const b of birds) go(b, x, z, R() * 0.2);
    },
    step({ dt }) {
      dt = Math.min(dt, 0.05);
      const who = movers(S);
      // (only near her: a flock on another island sits still)
      const near = birds.some(b => Math.hypot(b.f.x - S.girl.x, b.f.z - S.girl.z) < 14);
      if (!near) return;
      let off = 0;
      for (const b of birds) {
        const f = b.f;
        if (b.flap > 0) b.flap -= dt;
        if (b.mode === 'eat' || b.mode === 'perch') {
          const o = b.order,
            m = who.find(q => q !== S.uni && q.walking && Math.hypot(q.x - f.x, q.z - f.z) < (o.high ? 0.5 : 0.75));
          if (m) {
            go(b, m.x, m.z, 0);
            continue;
          }
          if (b.mode === 'perch') {
            const [x, y, z] = o.at();
            f.x = x;
            f.z = z;
            f.floatY = f.y = y;
          }
          b.t += dt;
          if (b.peck > 0) b.peck -= dt;
          else if ((b.next -= dt) <= 0) {
            b.peck = 0.3;
            b.next = b.mode === 'eat' ? 0.25 + R() * 0.5 : 1.5 + R() * 3;
            o.eat?.();
          }
          if (o.secs && b.t > o.secs) {
            b.mode = 'idle';
            b.order = null;
            b.t = 0.5 + R();
          }
        } else if (b.mode === 'idle') {
          f.with = null;
          if (b.order) {
            start(b);
            continue;
          }
          // she comes close: off it goes, and the ones beside it go with it a moment later
          const m = who.find(q => Math.hypot(q.x - f.x, q.z - f.z) < (q.walking ? shy : shy * 0.55));
          if (m) {
            go(b, m.x, m.z, 0);
            for (const q of birds)
              if (q !== b && q.mode === 'idle' && Math.hypot(q.f.x - f.x, q.f.z - f.z) < 1.6)
                go(q, m.x, m.z, 0.08 + R() * 0.3);
            continue;
          }
          // between: it pecks at the ground, turns about, shuffles a little
          b.t -= dt;
          if (b.peck > 0) b.peck -= dt;
          if (b.t <= 0) {
            b.t = 0.8 + R() * 2.2;
            const r = R();
            if (r < 0.5) b.peck = 0.35 + R() * 0.5;
            else if (r < 0.75) f.face = -f.face;
            else {
              const x = f.x + f.face * (0.12 + R() * 0.15),
                z = f.z + (R() - 0.5) * 0.15;
              if (okAt(x, z, b)) {
                b.from = { x: f.x, z: f.z };
                b.to = { x, z };
                b.mode = 'shuffle';
                b.dur = 0.35;
                b.t = 0;
              }
            }
          }
        } else if (b.mode === 'dug') {
          if ((b.t -= dt) <= 0 && !who.some(q => Math.hypot(q.x - f.x, q.z - f.z) < shy)) {
            b.mode = 'idle';
            b.t = 1 + R() * 2;
            f.hopV = 1.4;
            S.confetti(f.x, (f.y || 0) + 0.1, f.z + 0.05, o.dig, 5, undefined, 1.1);
          }
        } else if (b.mode === 'shuffle') {
          b.t += dt;
          const k = Math.min(1, b.t / b.dur);
          f.x = b.from.x + (b.to.x - b.from.x) * k;
          f.z = b.from.z + (b.to.z - b.from.z) * k;
          if (k >= 1) {
            b.mode = 'idle';
            b.to = null;
            b.t = 0.6 + R() * 1.5;
          }
        } else if (b.mode === 'lift') {
          if ((b.wait -= dt) > 0) continue;
          b.mode = 'go';
          b.t = 0;
          b.called = b.order;
          b.bow = bow(b);
          if (Math.abs(b.to.x - f.x) > 0.05) f.face = Math.sign(b.to.x - f.x);
          if (!b.called?.walk && S.audible(f.x, f.z)) off++;
        } else if (b.mode === 'go') {
          b.t += dt;
          const called = b.called;
          let toY;
          if (called) {
            // (where it is going may move a little: his arm)
            const [x, y, z] = called.at();
            b.to.x = x;
            b.to.z = z;
            toY = y;
          }
          const k = Math.min(1, b.t / b.dur),
            // (a bird: quick up, a glide, a soft landing; a runner: at one pace, a little slower at the end)
            e = fly ? k * k * (3 - 2 * k) : k * (1.25 - 0.25 * k);
          f.x = b.from.x + (b.to.x - b.from.x) * e;
          f.z = b.from.z + (b.to.z - b.from.z) * e + b.bow * Math.sin(k * Math.PI);
          if (fly) {
            const here = S.heightAt(f.x, f.z) ?? f.y ?? 0,
              y0 = b.from.y ?? here,
              g = b.from.y === undefined && toY === undefined ? here : y0 + ((toY ?? here) - y0) * e;
            f.floatY = f.y = g + b.arc * Math.sin(Math.min(1, k * 1.15) * Math.PI) ** 0.7;
          }
          if (k >= 1 && called) {
            b.called = null;
            // (called elsewhere meanwhile: on it goes from here)
            b.mode = b.order === called ? called.then : 'idle';
            b.to = null;
            b.t = 0;
            b.next = 0.15 + R() * 0.4;
            if (called.face) f.face = called.face;
            if (called.then === 'eat') f.floatY = undefined;
          } else if (k >= 1 && o.dig) {
            // (a crab: down into the sand where it stops, and up again a while later)
            b.mode = 'dug';
            b.to = null;
            b.t = 2.5 + R() * 3.5;
            S.confetti(f.x, (f.y || 0) + 0.1, f.z + 0.05, o.dig, 6, undefined, 1.2);
            if (S.audible(f.x, f.z)) S.sfx.rustle();
          } else if (k >= 1) {
            b.mode = 'idle';
            b.to = null;
            b.t = 0.5 + R() * 1.5;
            b.peck = fly ? 0 : 0.4;
            if (fly) {
              f.floatY = undefined;
              f.hopV = 0.6;
            }
          }
        }
      }
      if (off) {
        flights++;
        if (calm <= 0) {
          if (kind === 'strandloper') sfx.sandpiper();
          else if (kind === 'krab') sfx.crab();
          else if (fly) sfx.flutter();
          else sfx.peep();
          calm = fly ? 0.3 : 1.5;
        }
      }
      calm -= dt;
    }
  };
}

/** a soap bubble: see-through, a rim that runs pink, mint and lilac, and a white glint (one picture for all of them) */
let bubbleTex = null;
function bubblePicture() {
  if (bubbleTex) return bubbleTex;
  const c = document.createElement('canvas'),
    n = 128,
    g = c.getContext('2d');
  c.width = c.height = n;
  const m = n / 2;
  g.fillStyle = 'rgba(236,244,250,.16)';
  g.beginPath();
  g.arc(m, m, m - 6, 0, Math.PI * 2);
  g.fill();
  const rim = g.createConicGradient(0.6, m, m);
  ['#f4a6c4', '#f2d38a', '#9ed9cf', '#bba6ea', '#f4a6c4'].forEach((col, i) => rim.addColorStop(i / 4, col));
  g.strokeStyle = rim;
  g.globalAlpha = 0.9;
  g.lineWidth = 7;
  g.beginPath();
  g.arc(m, m, m - 8, 0, Math.PI * 2);
  g.stroke();
  g.globalAlpha = 0.95;
  g.strokeStyle = '#fffdf8';
  g.lineWidth = 6;
  g.lineCap = 'round';
  g.beginPath();
  g.arc(m, m, m - 22, 3.6, 4.4);
  g.stroke();
  g.beginPath();
  g.arc(m - 26, m - 30, 4, 0, Math.PI * 2);
  g.fillStyle = '#fffdf8';
  g.fill();
  bubbleTex = new THREE.CanvasTexture(c);
  bubbleTex.colorSpace = THREE.SRGBColorSpace;
  return bubbleTex;
}

/** soap bubbles from the top of a fountain at (x, y, z) (the set's measure; y: how high the water leaves it) */
export function bubbles(S, x, y, z, o = {}) {
  const [wx, wz] = S.at([x, z]),
    MAX = o.max || 7;
  let seed = 4242;
  const R = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  // (its rim and glint write depth, so the depth of field keeps them as sharp as she is; the clear middle is left out)
  const mat = new THREE.SpriteMaterial({ map: bubblePicture(), transparent: true, alphaTest: 0.3 });
  const all = [];
  let next = 1.5,
    pops = 0,
    blown = 0;
  const pop = (b, audible = true) => {
    b.s.visible = false;
    b.on = false;
    pops++;
    if (audible) S.sfx.bubblePop();
    S.confetti(b.x, b.y, b.z, ['#fffdf8', '#dff1f6', '#f6dbe8'], 5, undefined, 0.6);
  };
  // one more bubble, off towards `a` (radians round the fountain) at speed `sp`, after `delay`, from `out` off its middle
  const make = (a, sp, delay, out) => {
    let b = all.find(b => !b.on);
    if (!b) {
      const s = new THREE.Sprite(mat);
      s.userData.live = true;
      s.renderOrder = 3;
      S.world(s);
      const made = (b = { s });
      all.push(made);
      // a tap pops it (Oscar, 2026-12-23), with a finger's width round it: it is small, and it moves
      const mid = new THREE.Vector3();
      s.raycast = (rc, hits) => {
        if (!made.on || !s.visible) return;
        s.getWorldPosition(mid);
        // (a finger's width as everywhere, 24 points round its middle, however far back the camera stands)
        const far = rc.ray.origin.distanceTo(mid),
          point = (2 * far) / (rc.camera.projectionMatrix.elements[5] * innerHeight);
        if (rc.ray.distanceToPoint(mid) > Math.max(made.r, 24 * point)) return;
        hits.push({ distance: far, point: mid.clone(), object: s });
      };
      S.tapAdrift(s, () => pop(made));
    }
    Object.assign(b, {
      on: true,
      x: wx + Math.cos(a) * out,
      z: wz + Math.sin(a) * out,
      y: (S.heightAt(wx, wz) ?? 0) + y,
      vx: Math.cos(a) * sp,
      vz: Math.sin(a) * sp * 0.8,
      vy: 0.35 + R() * 0.25,
      r: 0.13 + R() * 0.11,
      age: 0,
      life: 9 + R() * 6,
      ph: R() * 6.283,
      delay,
      hover: 0.55 + R() * 0.6
    });
    b.s.visible = false;
    blown++;
  };
  return {
    /** a small puff of `n` bubbles over the side of the rim towards (dx, dz), the world's measure: a tap on the lip.
     *  `sp`: how fast they set off (a fast one drifts a few steps before it hovers) */
    puff(dx, dz, n = 4, sp = 0.5) {
      const a0 = Math.atan2(dz, dx);
      for (let k = 0; k < n && all.filter(b => b.on).length < MAX + 4; k++)
        make(a0 + (R() - 0.5) * (n > 1 ? 1.1 : 0.15), sp * (0.75 + R() * 0.5), k * 0.12, 0.55);
    },
    state: () => ({
      out: all.filter(b => b.on).length,
      pops,
      blown,
      at: all.filter(b => b.on).map(b => [b.x, b.y, b.z].map(v => +v.toFixed(2)))
    }),
    /** (tests) blow one now */
    blow() {
      next = 0;
    },
    step({ dt }) {
      dt = Math.min(dt, 0.05);
      const g = S.girl,
        near = Math.hypot(g.x - wx, g.z - wz) < 10;
      if (!near && !all.some(b => b.on)) return;
      // a few at a time, now and then, while she is about
      if (near && (next -= dt) <= 0) {
        next = 2.5 + R() * 3.5;
        const n = 1 + Math.floor(R() * 3);
        for (let k = 0; k < n && all.filter(b => b.on).length < MAX; k++)
          make(R() * Math.PI * 2, 0.25 + R() * 0.35, k * 0.25, 0.3);
      }
      const who = movers(S);
      for (const b of all) {
        if (!b.on) continue;
        if (b.delay > 0) {
          b.delay -= dt;
          continue;
        }
        b.age += dt;
        // up off the water a little, then it drifts and sinks slowly to about her height, wobbling as it goes
        b.vx *= Math.exp(-0.25 * dt);
        b.vz *= Math.exp(-0.25 * dt);
        b.x += (b.vx + 0.08 * Math.sin(b.age * 1.3 + b.ph)) * dt;
        b.z += b.vz * dt;
        const floor = S.heightAt(b.x, b.z);
        if (b.age < 0.7) b.y += b.vy * dt;
        else b.y += ((floor ?? b.y) + b.hover + 0.06 * Math.sin(b.age * 0.9 + b.ph) - b.y) * Math.min(1, 0.5 * dt);
        const grow = Math.min(1, b.age * 3),
          wob = 1 + 0.06 * Math.sin(b.age * 5 + b.ph);
        b.s.visible = true;
        b.s.position.set(b.x, b.y, b.z);
        b.s.scale.set(2 * b.r * grow * wob, (2 * b.r * grow) / wob, 1);
        // into her (or the unicorn, or her sister): pop. Old, or out over the water or past the edge: pop by itself
        const hit = who.some(
          f => Math.hypot(f.x - b.x, f.z - b.z) < 0.28 + b.r && b.y < (f.y || 0) + (f.H || 1.2) + 0.2
        );
        if (hit || b.age > b.life || floor === null) pop(b, hit && S.audible(b.x, b.z));
      }
    }
  };
}

/** dandelion seeds on the wind: `emit(x, y, z, n)` (the world's measure) lets n go from a clock's head. o.wind: [x, z],
 *  which way the wind blows and how hard */
export function fluff(S, o = {}) {
  const MAX = o.max || 160,
    [wx, wz] = o.wind || [0.45, -0.12];
  let seed = 777;
  const R = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  // a seed: a fan of white threads on a thin stalk, cut as one little card
  const shape = [
    [0.004, -0.05],
    [0.004, -0.002],
    ...Array.from({ length: 7 }, (_, k) => {
      const a = 0.3 + (k / 6) * (Math.PI - 0.6);
      return [Math.cos(a) * 0.036, Math.sin(a) * 0.026 + 0.002];
    }),
    [-0.004, -0.002],
    [-0.004, -0.05]
  ];
  const geo = card(shape, 0.002, paper('#fbf7ee')).geometry,
    m = paper('#fbf7ee', { side: THREE.DoubleSide }),
    im = new THREE.InstancedMesh(geo, [m, m], MAX);
  im.userData.live = true;
  im.castShadow = false;
  im.frustumCulled = false;
  im.count = 0;
  S.world(im);
  const all = [],
    o3 = new THREE.Object3D();
  let out = 0;
  return {
    state: () => ({ afloat: all.length, out }),
    emit(x, y, z, n = 14) {
      for (let k = 0; k < n && all.length < MAX; k++) {
        const a = R() * 6.283,
          sp = 0.2 + R() * 0.5;
        all.push({
          x: x + Math.cos(a) * 0.08,
          y: y + (R() - 0.5) * 0.08,
          z: z + Math.sin(a) * 0.06,
          vx: Math.cos(a) * sp,
          vz: Math.sin(a) * sp * 0.7,
          vy: 0.5 + R() * 0.6,
          age: 0,
          life: 7 + R() * 7,
          ph: R() * 6.283,
          gust: 0.6 + R() * 0.8,
          ry: R() * 6.283
        });
        out++;
      }
    },
    step({ dt }) {
      if (!all.length) return;
      dt = Math.min(dt, 0.05);
      for (let i = all.length - 1; i >= 0; i--) {
        const p = all[i];
        p.age += dt;
        // it rises on the puff, then the wind has it: drifting, lifting now and then, sinking slowly
        p.vx += ((wx * p.gust - p.vx) * 0.6 + 0.08 * Math.sin(p.age * 0.8 + p.ph)) * dt;
        p.vz += ((wz * p.gust - p.vz) * 0.6 + 0.06 * Math.cos(p.age * 0.7 + p.ph)) * dt;
        p.vy += (-0.09 - p.vy) * 0.9 * dt + 0.05 * Math.sin(p.age * 1.1 + p.ph) * dt;
        p.x += p.vx * dt;
        p.z += p.vz * dt;
        p.y += p.vy * dt;
        p.ry += dt * 0.6;
        const floor = S.heightAt(p.x, p.z);
        if (p.age > p.life || (floor !== null && p.y < floor + 0.03) || (floor === null && p.y < -0.5))
          all.splice(i, 1);
      }
      im.count = all.length;
      all.forEach((p, i) => {
        const fade = Math.min(1, (p.life - p.age) * 1.5);
        o3.position.set(p.x, p.y, p.z);
        o3.rotation.set(0.2 * Math.sin(p.age * 2 + p.ph), p.ry, 0.25 * Math.sin(p.age * 1.7 + p.ph));
        o3.scale.setScalar(1.7 * fade);
        o3.updateMatrix();
        im.setMatrixAt(i, o3.matrix);
      });
      im.instanceMatrix.needsUpdate = true;
    }
  };
}

// a puffball: a round cream ball with a dimple at its top and brown freckles, on a little skirt of moss. 0 round, 1 squashed
// flat after a puff
const PUFFBALL = {
  w: 120,
  h: 100,
  size: 0.36,
  frames: 2,
  thing: true,
  draw(g, f) {
    piece(
      g,
      '#86a466',
      SH([
        [10, 90],
        [30, 76],
        [60, 80],
        [92, 74],
        [110, 90]
      ]),
      0.3
    );
    if (f === 1) {
      piece(
        g,
        '#E9DFC6',
        SH([
          [22, 88],
          [30, 70],
          [60, 64],
          [92, 70],
          [98, 88]
        ])
      );
      ink(g, '#CDBD98', E(60, 72, 14, 4));
      for (const [x, y] of [
        [40, 80],
        [78, 79],
        [58, 84]
      ])
        ink(g, '#B79E74', E(x, y, 2.4, 1.6));
      return;
    }
    piece(
      g,
      '#F1E8D2',
      SH([
        [22, 88],
        [18, 50],
        [40, 22],
        [80, 22],
        [102, 50],
        [98, 88]
      ])
    );
    ink(g, '#E2D6C1', E(76, 62, 18, 22));
    ink(g, '#CDBD98', E(60, 26, 7, 3));
    for (const [x, y] of [
      [42, 44],
      [70, 38],
      [54, 62],
      [84, 56],
      [36, 70],
      [66, 78]
    ])
      ink(g, '#A98C5E', E(x, y, 2.6, 2.2));
  }
};

/** puffballs at `spots` (the set's measure): walk onto one, or tap it, and it puffs a cloud of spores */
export function puffballs(S, spots) {
  const [ox, oz] = S.at([0, 0]);
  let seed = 3131;
  const R = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  // the cloud: soft round bits of brownish paper that swell, rise and shrink away
  const MAX = 90,
    geo = new THREE.CircleGeometry(0.06, 10),
    mat = paper('#b8a47a', { side: THREE.DoubleSide }),
    im = new THREE.InstancedMesh(geo, mat, MAX);
  im.userData.live = true;
  im.castShadow = false;
  im.frustumCulled = false;
  im.count = 0;
  S.world(im);
  const motes = [],
    o3 = new THREE.Object3D();
  let puffs = 0,
    calm = 0;
  const balls = spots.map(([x, z], i) => {
    const f = S.figure('stuifzwam' + (i + 1), PUFFBALL);
    [f.x, f.z] = S.at([x, z]);
    f.face = i % 2 ? -1 : 1;
    f.underfoot = true;
    const b = { f, flat: 0 };
    f.act = () => f.setFrame(b.flat > 0 ? 1 : 0);
    f.onTap = () => puff(b);
    return b;
  });
  function puff(b) {
    if (b.flat > 0) return;
    b.flat = 2.2 + R();
    puffs++;
    if (calm <= 0) {
      S.sfx.puff();
      calm = 0.25;
    }
    const f = b.f,
      y = (S.heightAt(f.x, f.z) ?? f.y ?? 0) + 0.1;
    for (let k = 0; k < 16 && motes.length < MAX; k++) {
      const a = R() * 6.283,
        sp = 0.2 + R() * 0.5;
      motes.push({
        x: f.x,
        y,
        z: f.z,
        vx: Math.cos(a) * sp,
        vz: Math.sin(a) * sp * 0.6,
        vy: 0.5 + R() * 0.7,
        age: 0,
        life: 1.6 + R() * 1.2,
        s: 0.6 + R() * 0.8
      });
    }
  }
  return {
    state: () => ({ puffs, flat: balls.filter(b => b.flat > 0).length, at: balls.map(b => [b.f.x, b.f.z]) }),
    /** (tests) puffball i puffs now */
    puff: i => puff(balls[i]),
    step({ dt }) {
      dt = Math.min(dt, 0.05);
      calm -= dt;
      if (Math.hypot(balls[0].f.x - S.girl.x, balls[0].f.z - S.girl.z) > 40 && !motes.length) return;
      const who = movers(S);
      for (const b of balls) {
        if (b.flat > 0) {
          b.flat -= dt;
          continue;
        }
        if (who.some(q => q.walking && Math.hypot(q.x - b.f.x, q.z - b.f.z) < 0.3)) puff(b);
      }
      for (let i = motes.length - 1; i >= 0; i--) {
        const m = motes[i];
        m.age += dt;
        m.vx *= Math.exp(-2.5 * dt);
        m.vz *= Math.exp(-2.5 * dt);
        m.vy = m.vy * Math.exp(-2.2 * dt) + 0.05 * dt;
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        m.z += m.vz * dt;
        if (m.age > m.life) motes.splice(i, 1);
      }
      im.count = motes.length;
      const [cx, cz, cy] = S.camAt();
      motes.forEach((m, i) => {
        const k = m.age / m.life,
          sc = m.s * (0.6 + 1.6 * Math.min(1, k * 3)) * (1 - k * k);
        o3.position.set(m.x, m.y, m.z);
        o3.lookAt(cx, cy, cz);
        o3.scale.setScalar(Math.max(0.001, sc));
        o3.updateMatrix();
        im.setMatrixAt(i, o3.matrix);
      });
      im.instanceMatrix.needsUpdate = true;
    }
  };
}

/** a firefly's light: a warm yellow-green dot with a soft glow round it */
let glowTex = null;
function fireflyPicture() {
  if (glowTex) return glowTex;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d'),
    r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,230,1)');
  r.addColorStop(0.15, 'rgba(240,250,160,.95)');
  r.addColorStop(0.4, 'rgba(210,240,120,.3)');
  r.addColorStop(1, 'rgba(200,240,120,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  glowTex = new THREE.CanvasTexture(c);
  glowTex.colorSpace = THREE.SRGBColorSpace;
  return glowTex;
}

/** fireflies in the evening, n about each of `homes` ([x, z, r], the set's measure): they drift over the grass there;
 *  when she stands still near them a while, they come and circle round her, and go home when she walks on */
export function fireflies(S, homes, n = 5) {
  let seed = 5151;
  const R = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  const mat = new THREE.SpriteMaterial({
    map: fireflyPicture(),
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const flies = [];
  for (const [hx, hz, hr] of homes) {
    const [wx, wz] = S.at([hx, hz]);
    for (let i = 0; i < n; i++) {
      const s = new THREE.Sprite(mat);
      s.userData.live = true;
      s.visible = false;
      S.world(s);
      flies.push({
        s,
        hx: wx,
        hz: wz,
        hr,
        x: wx + (R() - 0.5) * hr,
        z: wz + (R() - 0.5) * hr,
        y: 0.5 + R(),
        ph: R() * 6.283,
        sp: 0.5 + R() * 0.6,
        k: 0,
        near: 0
      });
    }
  }
  let still = 0,
    lit = 0,
    clock = 0;
  return {
    state: () => ({
      lit: flies.filter(f => f.s.visible).length,
      round: flies.filter(f => f.k > 0.5).length,
      still: +still.toFixed(1)
    }),
    /** (tests) as if she had stood still a while */
    wait(secs = 3) {
      still = secs;
    },
    step({ dt, eve }) {
      dt = Math.min(dt, 0.05);
      clock += dt;
      lit += ((eve > 0.5 ? 1 : 0) - lit) * Math.min(1, dt * 0.8);
      const g = S.girl,
        anyNear = flies.some(f => Math.abs(f.hx - g.x) < 20 && Math.abs(f.hz - g.z) < 20);
      if (lit < 0.02 || !anyNear) {
        if (flies[0].s.visible) for (const f of flies) f.s.visible = false;
        return;
      }
      still = g.walking || S.playing() ? 0 : still + dt;
      const gy = S.heightAt(g.x, g.z) ?? g.y ?? 0;
      for (const f of flies) {
        // (to her when she has stood still a moment and it is not far; home again as soon as she walks)
        const d = Math.hypot(f.hx - g.x, f.hz - g.z);
        f.k += ((still > 1.5 && d < f.hr + 4 ? 1 : 0) - f.k) * Math.min(1, dt * 0.7);
        const t = clock * f.sp + f.ph,
          // wandering about its home: slow loops that never repeat quite
          wx = f.hx + Math.sin(t * 0.7) * f.hr * 0.5 + Math.sin(t * 1.9 + 1) * 0.3,
          wz = f.hz + Math.cos(t * 0.5) * f.hr * 0.4 + Math.cos(t * 1.7) * 0.25,
          wy = (S.heightAt(wx, wz) ?? 0) + 0.6 + 0.4 * Math.sin(t * 1.3),
          // round her: a ring at about her shoulders, each its own speed
          ra = t * 0.9,
          rr = 0.55 + 0.25 * Math.sin(t * 1.1),
          rx = g.x + Math.cos(ra) * rr,
          rz = g.z + Math.sin(ra) * rr * 0.8,
          ry = gy + 0.9 + 0.35 * Math.sin(t * 1.6);
        const tx = wx + (rx - wx) * f.k,
          tz = wz + (rz - wz) * f.k,
          ty = wy + (ry - wy) * f.k;
        f.x += (tx - f.x) * Math.min(1, dt * 1.6);
        f.z += (tz - f.z) * Math.min(1, dt * 1.6);
        f.y += (ty - f.y) * Math.min(1, dt * 1.6);
        // each blinks in its own slow rhythm
        const blink = 0.55 + 0.45 * Math.sin(clock * (1.3 + f.sp) + f.ph * 3);
        f.s.visible = true;
        f.s.position.set(f.x, f.y, f.z);
        f.s.scale.setScalar(0.32 * blink * lit);
      }
    }
  };
}

/** footprints. o: { on(x, z): may a print lie here (the set's measure), col: the print's colour, ground: the colour it
 *  fades to, life: seconds before it is gone, deep: bigger, sunk prints (snow), max, walker: only this figure, lift: above grass,
 *  muddy: { in(x, z), steps }: only who comes out of the mud leaves prints, each fainter than the last, and none in it } */
export function prints(S, o) {
  const MAX = o.max || 220,
    life = o.life || 30,
    deep = !!o.deep,
    [ox, oz] = S.at([0, 0]);
  // (where she leaves prints her steps are heard too)
  if (!o.muddy && !o.walker) S.tread?.(deep ? 'snow' : 'sand', o.on);
  // a shoe print: a rounded sole and a heel; a hoof: a little horseshoe-round
  const sole = [];
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * Math.PI * 2;
    sole.push([Math.cos(a) * 0.045, Math.sin(a) * (Math.sin(a) > 0 ? 0.075 : 0.06) + 0.01]);
  }
  const hoof = [];
  for (let k = 0; k < 16; k++) {
    const a = 0.5 + (k / 15) * (Math.PI * 2 - 1.0);
    hoof.push([Math.sin(a) * 0.055, -Math.cos(a) * 0.055]);
  }
  for (let k = 15; k >= 0; k--) {
    const a = 0.5 + (k / 15) * (Math.PI * 2 - 1.0);
    hoof.push([Math.sin(a) * 0.028, -Math.cos(a) * 0.028 + 0.012]);
  }
  const flat = pts => {
    const g = new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))));
    g.rotateX(-Math.PI / 2);
    return g;
  };
  // (a plain matte material: each print's own colour, fading into the ground's, is its instance colour)
  const mat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95 }),
    make = geo => {
      const im = new THREE.InstancedMesh(geo, mat, MAX);
      im.userData.live = true;
      im.receiveShadow = true;
      im.castShadow = false;
      im.frustumCulled = false;
      im.count = 0;
      im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 3), 3);
      S.world(im);
      return im;
    };
  // (a ball's: where it was pressed flat, and a ring round it where the sand was pushed up)
  const round = () => {
    const disc = (r, hole) => {
        const s = new THREE.Shape();
        s.absarc(0, 0, r, 0, Math.PI * 2);
        if (hole) s.holes.push(new THREE.Path().absarc(0, 0, hole, 0, Math.PI * 2, true));
        return s;
      },
      g = new THREE.ShapeGeometry([disc(0.115), disc(0.165, 0.138)], 20);
    g.rotateX(-Math.PI / 2);
    return g;
  };
  const kinds = [make(flat(sole)), make(flat(hoof))];
  if (o.ball) kinds.push(make(round()));
  const col = new THREE.Color(o.col),
    ground = new THREE.Color(o.ground),
    c = new THREE.Color(),
    o3 = new THREE.Object3D();
  const lists = kinds.map(() => []),
    last = new Map();
  // (how many muddy steps each still has in its feet)
  const mud = new Map();
  let made = 0;
  const put = (list, x, y, z, a, side, dry = 0, size = 0) => {
    if (list.length >= MAX) list.shift();
    list.push({ x, y, z, a, side, dry, size, age: 0, color: o.tint?.() ?? col });
    made++;
  };
  let dirty = false;
  return {
    // (a set may say where a print is no longer: dug up, or under a heap of sand)
    gone: null,
    list: () => lists.flat().map(p => ({ x: p.x, z: p.z, dry: p.dry })),
    state: () => ({ feet: lists[0].length, hooves: lists[1].length, balls: lists[2]?.length, made }),
    /** a ball comes down here (the world's measure), `hard` 0 .. 1: the harder, the wider its print */
    ball(x, z, hard = 0.5) {
      const h = S.heightAt(x, z);
      if (!lists[2] || h === null || !o.on(x - ox, z - oz)) return;
      // (on the very same spot again: one print, a fresh one)
      const at = lists[2].findIndex(p => Math.hypot(p.x - x, p.z - z) < 0.09);
      const size = Math.max(0.7 + 0.5 * hard, at < 0 ? 0 : lists[2].splice(at, 1)[0].size);
      put(lists[2], x, h + (o.lift ?? 0.004) + (made % 4) * 0.0005, z, 0, 0, 0, size);
      dirty = true;
    },
    step({ dt }) {
      dt = Math.min(dt, 0.05);
      const zus = S.zus?.();
      for (const f of o.walker ? [o.walker] : [S.girl, S.riding?.() ? null : S.uni, zus && zus.out ? zus : null]) {
        if (!f) continue;
        const was = last.get(f);
        if (!f.walking || (f.lift || 0) > 0.05 || f.hop > 0.05) {
          if (!f.walking) last.delete(f);
          continue;
        }
        const x = f.x,
          z = f.z;
        if (!was) {
          last.set(f, { x, z, n: 0 });
          continue;
        }
        const d = Math.hypot(x - was.x, z - was.z),
          uni = f === S.uni,
          // (muddy prints are larger, so they lie further apart)
          stride = o.muddy ? (uni ? 0.29 : 0.36) : uni ? 0.22 : deep ? 0.3 : 0.27;
        if (d > 1.5) {
          last.set(f, { x, z, n: 0 });
          continue;
        }
        if (d < stride) continue;
        const a = Math.atan2(x - was.x, z - was.z),
          side = was.n % 2 ? 1 : -1,
          w = uni ? 0.09 : o.muddy ? 0.09 : 0.065;
        was.x = x;
        was.z = z;
        was.n++;
        const px = x + Math.cos(a) * side * w,
          pz = z - Math.sin(a) * side * w,
          h = S.heightAt(px, pz);
        let dry = 0;
        if (o.muddy) {
          if (o.muddy.in(px - ox, pz - oz)) {
            mud.set(f, o.muddy.steps);
            continue;
          }
          const left = mud.get(f) || 0;
          if (!left) continue;
          mud.set(f, left - 1);
          dry = 1 - left / o.muddy.steps;
        }
        if (h === null || !o.on(px - ox, pz - oz)) continue;
        // (in the saddle it is her unicorn that gets muddy)
        put(lists[uni || (o.muddy && f === S.girl && S.riding?.()) ? 1 : 0], px, h + (o.lift ?? 0.004), pz, a, side, dry);
        dirty = true;
      }
      // they fade, slowly, into the ground's own colour
      for (const list of lists)
        for (let i = list.length - 1; i >= 0; i--) {
          const p = list[i];
          p.age += dt;
          if (p.age > life || this.gone?.(p.x, p.z)) {
            list.splice(i, 1);
            dirty = true;
          } else if (p.age > life * 0.6) dirty = true;
        }
      if (!dirty) return;
      dirty = false;
      kinds.forEach((im, k) => {
        const list = lists[k];
        im.count = list.length;
        list.forEach((p, i) => {
          const old = Math.max(0, (p.age - life * 0.6) / (life * 0.4)),
            // (the first half stays nearly as dark as the mud, only the last few go pale)
            worn = p.dry ** 3,
            fade = old + (1 - old) * worn * 0.75;
          o3.position.set(p.x, p.y, p.z);
          o3.rotation.set(0, p.a, 0);
          // (mud goes by wearing away as well: not all the ground it lies on has one colour)
          o3.scale.setScalar(p.size || (deep ? 1.7 : 1.35) * (o.muddy ? Math.max(0.01, 1.75 - worn * 0.6) * (1 - old) : 1));
          o3.updateMatrix();
          im.setMatrixAt(i, o3.matrix);
          c.copy(p.color).lerp(ground, fade);
          im.setColorAt(i, c);
        });
        im.instanceMatrix.needsUpdate = true;
        if (im.instanceColor) im.instanceColor.needsUpdate = true;
      });
    }
  };
}
