// Things that answer her just by walking past, like the forest's leaf piles (Oscar, 2026-12-19: "Dat je gewoon je hoeft er
// niet zoveel voor te doen ... In alle eilanden net weer wat anders"). He picked these from Claude's list that evening;
// how each one moves is Claude's. Nothing to finish, nothing counted: walk into it and it answers, then it settles.
//   flock(S, kind, spots, area, o)   little birds on the ground that keep out of her way: pigeons on the village square
//                                     fly up and land a few steps on; sandpipers on the beach run off on their legs
//   fluff(S, o)                      dandelion seeds: little paper parachutes that ride the wind a long way and come
//                                     down slowly wherever it takes them (the meadow's clocks, set-wei.js)
//   bubbles(S, x, y, z)              now and then the fountain lets go of a few soap bubbles that drift about at her
//                                     height; walk into one and it pops
// Whoever walks counts: her, her unicorn on its own feet, her sister when she is out playing.
import { THREE, paper, card } from './kit.js';
import { ANIMALS2 } from './animals2.js';

/** who is about on foot just now, in the world's measure */
export function movers(S) {
  const zus = S.zus?.();
  return [S.girl, S.riding?.() ? null : S.uni, zus && zus.out ? zus : null].filter(Boolean);
}

/**
 * A flock of `kind` (an ANIMALS2 drawing with frames stand, peck, and two of moving: the pigeon's wings, the sandpiper's
 * legs), one bird at each of `spots` (the set's measure). `area(x, z)` (the set's measure): may a bird stand there.
 * o.fly: they fly up and over (pigeons); else they run (sandpipers). o.shy: how close she may come before they go.
 */
export function flock(S, kind, spots, area, o = {}) {
  const { sfx } = S,
    fly = !!o.fly,
    shy = o.shy || 1.2,
    [ox, oz] = S.at([0, 0]);
  let seed = 9173 + spots.length * 31;
  const R = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  const birds = spots.map(([x, z], i) => {
    const f = S.figure(`${kind}${i + 1}`, ANIMALS2[kind]),
      [wx, wz] = S.at([x, z]);
    f.x = wx;
    f.z = wz;
    f.face = R() < 0.5 ? -1 : 1;
    const b = { f, mode: 'idle', t: R() * 3, peck: 0, from: null, to: null, dur: 1, wait: 0, arc: 1 };
    f.act = tick =>
      f.setFrame(
        b.mode === 'go'
          ? fly
            ? 2 + (Math.floor(tick / 2) % 2)
            : 1 + (Math.floor(tick / 1) % 2)
          : b.peck > 0
            ? fly
              ? 1
              : 3
            : 0
      );
    f.onTap = () => go(b, S.girl.x, S.girl.z, 1);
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
    const f = b.f;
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
      b.from = { x: f.x, z: f.z };
      b.to = { x, z };
      b.dur = fly ? 0.7 + d * 0.28 : d / 2.6;
      b.arc = fly ? 0.7 + R() * 0.7 + d * 0.08 : 0;
      b.mode = 'lift';
      b.wait = delay;
      b.t = 0;
      b.peck = 0;
      return;
    }
    // (nowhere to go: a startled hop where it stands)
    f.hopV = 1.6;
  }
  return {
    birds,
    state: () => ({ flights, at: birds.map(b => [+(b.f.x - ox).toFixed(2), +(b.f.z - oz).toFixed(2), b.mode]) }),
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
        if (b.mode === 'idle') {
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
          if (Math.abs(b.to.x - f.x) > 0.05) f.face = Math.sign(b.to.x - f.x);
          off++;
        } else if (b.mode === 'go') {
          b.t += dt;
          const k = Math.min(1, b.t / b.dur),
            // (a bird: quick up, a glide, a soft landing; a runner: at one pace, a little slower at the end)
            e = fly ? k * k * (3 - 2 * k) : k * (1.25 - 0.25 * k);
          f.x = b.from.x + (b.to.x - b.from.x) * e;
          f.z = b.from.z + (b.to.z - b.from.z) * e;
          if (fly) {
            const g = S.heightAt(f.x, f.z) ?? f.y ?? 0;
            f.floatY = f.y = g + b.arc * Math.sin(Math.min(1, k * 1.15) * Math.PI) ** 0.7;
          }
          if (k >= 1) {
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
        if ((calm -= dt) <= 0 || off > 1) {
          fly ? sfx.flutter() : sfx.peep();
          calm = 0.3;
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
  const pop = b => {
    b.s.visible = false;
    b.on = false;
    pops++;
    S.sfx.pop();
    S.confetti(b.x, b.y, b.z, ['#fffdf8', '#dff1f6', '#f6dbe8'], 5, undefined, 0.6);
  };
  return {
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
        for (let k = 0; k < n && all.filter(b => b.on).length < MAX; k++) {
          let b = all.find(b => !b.on);
          if (!b) {
            const s = new THREE.Sprite(mat);
            s.userData.live = true;
            s.renderOrder = 3;
            S.world(s);
            all.push((b = { s }));
          }
          const a = R() * Math.PI * 2,
            sp = 0.25 + R() * 0.35;
          Object.assign(b, {
            on: true,
            x: wx + Math.cos(a) * 0.3,
            z: wz + Math.sin(a) * 0.3,
            y: (S.heightAt(wx, wz) ?? 0) + y,
            vx: Math.cos(a) * sp,
            vz: Math.sin(a) * sp * 0.8,
            vy: 0.35 + R() * 0.25,
            r: 0.13 + R() * 0.11,
            age: 0,
            life: 9 + R() * 6,
            ph: R() * 6.283,
            delay: k * 0.25,
            hover: 0.55 + R() * 0.6
          });
          b.s.visible = false;
          blown++;
        }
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
        if (hit || b.age > b.life || floor === null) pop(b);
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
