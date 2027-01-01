// The lane of sleeping pines, from the harpist's glade to the old beech's clearing. His tune opens the way
// (boswake.js), but it wakes none of them: thirteen sleep slumped right across the way from the glade's way out, so there is no way through to be seen, left and
// right in turn like the teeth of a zip, close enough to make one long roof. Each stands up only when the girls are right before it, with the next notes of his tune and
// its bluebells opening beside it, and the last finishes the tune where the clearing opens. They stay up for good, kept pair by pair in the save (gear.forestLane), so stopping halfway loses nothing.
// Her sister walks along behind her, and at the end runs ahead to the beech.
// The camera follows the way's own bends: on the first walk low and close behind them, looking up at the trees; once all
// of them stand, from the same side but higher, both ways, so no tree ever stands before her and it never swings round.
// While it sleeps the lane lies in the dark. Every pine that stands up is lit from within, and little lights rise out of the
// grass into its crown and stay there: behind them a lit lane, before them the dark. With the last one a shiver
// runs down all the pines, every light flies over the girls' heads into the old beech, and the day comes back.
import { soloPlaying } from './music.js';
import { THREE } from './kit.js';
import { come, run, home, mine } from './sister.js';

const smooth = k => {
  const q = Math.max(0, Math.min(1, k));
  return q * q * (3 - 2 * q);
};
/** the two ways of looking down the lane: D steps back and H above her feet (set-bos.js keeps the wood low by them) */
export const LANECAMS = [
  { D: 6, H: 2.3 },
  { D: 8.4, H: 6 }
];
const FIRST = { fx: 1, fz: 1, lag: 1, span: 6.1, tall: 5, rise: 0.17, riseTall: 0.26, ly: 0.78, min: 6, dof: 0.7, range: 2, glide: 2.8 },
  AFTER = { fx: 1, fz: 1, lag: 1, span: 9.2, tall: 6.6, rise: 0.72, riseTall: 0.76, ly: 0.1, min: 7, dof: 1, range: 1, glide: 1.6 };

// how far the pines stand from the way's middle: their crowns just meet over it, and awake they leave the view open
const WIDE = 1.5,
  PAIRS = 13,
  // (they end this far before the clearing: nearer, they stood before the ways to the cave and the treehouse)
  SHORT = 5,
  // how close she comes before one stands up: just in time to be out of her way
  NEAR = 1.75;
/** the lane along `line` (the set's measure), from `s0` steps along it (the first pair) to `s1` (the clearing's edge):
 *  at(s) a point of it, on in a straight line before its start; yaw(s) the way to look along it from behind; find(x, z)
 *  how far along it that is and how far off it; pairs: where the pairs stand, the first at s0 */
export function lanePath(line, s0, s1) {
  const legs = line.slice(1).map((p, i) => {
    const a = line[i],
      l = Math.hypot(p[0] - a[0], p[1] - a[1]);
    return { a, l, d: [(p[0] - a[0]) / l, (p[1] - a[1]) / l] };
  });
  const at = s => {
    let q = legs[0];
    for (const leg of legs) {
      q = leg;
      if (s <= leg.l) break;
      if (leg !== legs.at(-1)) s -= leg.l;
    }
    return [q.a[0] + q.d[0] * s, q.a[1] + q.d[1] * s];
  };
  const yaw = s => {
    // (the way she walks right there: seen from right behind her, never across the inside of the curve)
    const p = at(s + 1.5),
      b = at(s - 1.5);
    return Math.atan2(b[0] - p[0], b[1] - p[1]);
  };
  const find = (x, z) => {
    let s = 0,
      near = 1e9,
      sum = 0;
    for (const { a, l, d } of legs) {
      const k = Math.max(0, Math.min(l, (x - a[0]) * d[0] + (z - a[1]) * d[1])),
        dx = a[0] + d[0] * k - x,
        dz = a[1] + d[1] * k - z,
        off = Math.sqrt(dx * dx + dz * dz);
      if (off < near) {
        near = off;
        s = sum + k;
      }
      sum += l;
    }
    return { s, off: near };
  };
  // (one tree at a time, left and right in turn, as the teeth of a zip)
  const pairs = Array.from({ length: PAIRS }, (_, k) => {
    const s = s0 + ((s1 - SHORT - s0) * k) / (PAIRS - 1),
      p = at(s),
      q = at(s - 0.4),
      l = Math.hypot(p[0] - q[0], p[1] - q[1]),
      d = [(p[0] - q[0]) / l, (p[1] - q[1]) / l],
      side = k % 2 ? 1 : -1;
    return { s, trees: [[p[0] - d[1] * WIDE * side, p[1] + d[0] * WIDE * side]] };
  });
  // once they stand she is looked down on from behind, and along a bend a pine came between: for every bit of the way the
  // look nearest to along it that no pine of the lane stands in, smoothed so the camera glides
  const STEP = 0.25,
    looks = [];
  for (let s = s0 - 1; s <= s1 + 2.5; s += STEP) {
    const p = at(s),
      y0 = yaw(s);
    let best = [1e9, y0];
    for (let k = -3; k <= 3; k++) {
      const y = y0 + k * 0.05,
        u = [Math.sin(y), Math.cos(y)];
      let cost = (k * 0.05) ** 2;
      for (const q of pairs)
        for (const t of q.trees) {
          const dx = t[0] - p[0],
            dz = t[1] - p[1],
            deep = dx * u[0] + dz * u[1],
            // (how wide the pine still is where the line to her passes it)
            wide = 0.95 * (1 - (0.3 + deep * 0.72) / 2.85);
          if (deep > 0 && wide > 0) cost += 3 * Math.max(0, wide + 0.45 - Math.abs(dx * u[1] - dz * u[0])) ** 2;
        }
      if (cost < best[0]) best = [cost, y];
    }
    looks.push(best[1]);
  }
  const even = looks.map((_, i) => {
    const near = looks.slice(Math.max(0, i - 3), i + 4);
    return near.reduce((a, b) => a + b, 0) / near.length;
  });
  const clear = s => {
    const k = Math.max(0, Math.min(even.length - 1.001, (s - s0 + 1) / STEP)),
      i = Math.floor(k);
    return even[i] + (even[i + 1] - even[i]) * (k - i);
  };
  return { at, yaw, clear, find, pairs, s0, s1 };
}

const UP = 7,
  DARK = 0.82,
  LIGHTS = 7;
/** a warm light: a small bright heart in a wide soft glow */
function warmLight() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d'),
    l = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  l.addColorStop(0, 'rgba(255,255,240,1)');
  l.addColorStop(0.16, 'rgba(255,226,140,1)');
  l.addColorStop(0.34, 'rgba(255,184,80,.38)');
  l.addColorStop(1, 'rgba(255,160,60,0)');
  g.fillStyle = l;
  g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
/** the lane's lights, all in one draw: `n` pines with LIGHTS each. put(i, x, y, z, k): where one is and how bright */
function laneLights(S, n) {
  const N = n * LIGHTS,
    geo = new THREE.BufferGeometry(),
    at = new THREE.BufferAttribute(new Float32Array(N * 3), 3),
    col = new THREE.BufferAttribute(new Float32Array(N * 3), 3);
  geo.setAttribute('position', at);
  geo.setAttribute('color', col);
  const dots = new THREE.Points(
    geo,
    new THREE.PointsMaterial({
      map: warmLight(),
      size: 0.62,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
  dots.frustumCulled = false;
  dots.userData.live = true;
  dots.visible = false;
  S.world(dots);
  return {
    dots,
    put(i, x, y, z, k) {
      at.setXYZ(i, x, y, z);
      col.setXYZ(i, k * 1.5, k * 1.35, k * 1.1);
    },
    show(on) {
      dots.visible = on;
      at.needsUpdate = col.needsUpdate = true;
    }
  };
}

// what each pair sounds as it stands up: his tune (boswake.js), a few notes further every time
const TUNE = ['G4', 'B4', 'D5', 'B4', 'G5', 'D5', 'E5', 'B4', 'D5', 'G4', 'B4', 'D5', 'G5:2 D5 B4 G4:2'];

/** o: { path (lanePath), spec (the sleeping pine's drawing), ground(x, z), gateOpen(): his tune has opened the way,
 *  opened(i): a pair stands up (its bluebells), arrive(): her sister runs ahead to the beech, beech: where it stands } */
export function sleepLane(S, o) {
  const { girl, sfx } = S,
    { path } = o,
    STORY = !new URLSearchParams(location.search).has('set'),
    ALL = path.pairs.map((_, i) => i);
  const asleepStage = () => STORY && (S.quest.stage === 'dream' || S.quest.stage === 'zoek');
  let clock = 0,
    laid = false;
  const pairs = path.pairs.map(({ s, trees }, i) => {
    const yaw = path.yaw(s),
      q = { s, i, state: 'asleep', t: 0, trees: [] };
    q.trees = trees.map(([x, z], k) => {
      const f = S.figure(`laanden${i}-${k}`, o.spec);
      [f.x, f.z] = S.at([x, z]);
      f.y = o.ground(x, z);
      // (square to the way and never turning, like the first pair, so the two crowns do not cut through each other)
      f.yaw = yaw;
      const t = { f, x, z, k, wob: 0, pose: 0 };
      S.solid({ x, z, r: 0.26 });
      f.onTap = () => {
        t.wob = 1;
        sfx.rustle();
        if (q.state === 'asleep') sfx.tune('A2:.6', 'guitar', 0.38, 0.4);
        return q.state === 'asleep' ? null : 'on';
      };
      f.act = () => {
        f.setFrame(t.pose);
        f.tilt = Math.sin(t.wob * 14) * 0.035 * t.wob;
      };
      return t;
    });
    // each bows over the way, towards the other: which is on the left as the lane is looked along
    const [a] = q.trees,
      p = path.at(s),
      left = (a.x - p[0]) * Math.cos(yaw) - (a.z - p[1]) * Math.sin(yaw) < 0;
    a.f.face = left ? 1 : -1;
    return q;
  });
  // (their crowns meet over the way: one drawing against the next, meant)
  pairs.forEach((q, i) => i && (q.trees[0].f.with = pairs[i - 1].trees[0].f));
  const stand = (q, up) => {
    q.state = up ? 'awake' : 'asleep';
    for (const t of q.trees) {
      t.pose = up ? UP : 0;
      if (!up) t.f.yaw = path.yaw(q.s);
    }
  };
  const done = () => pairs.every(q => q.state !== 'asleep');
  /** as the save has it */
  function lay() {
    const up = asleepStage() ? S.gear.forestLane || [] : ALL;
    pairs.forEach(q => stand(q, up.includes(q.i)));
  }
  /* the dark, the lit pines and their lights */
  const lights = laneLights(S, pairs.length),
    seeds = Array.from({ length: pairs.length * LIGHTS }, (_, i) => Math.abs(Math.sin(i * 12.9898 + 4.1) * 43758.5453) % 1);
  let dark = 0,
    end = -1; // (seconds since the last pine woke; -1: not yet, or long over)
  function glow(dt, there) {
    const asleep = !done();
    if (end >= 0 && (end += dt) > 9) end = -1;
    // (the day waits until the lights are in the beech)
    const night = asleep ? there : end >= 0 && end < 3.6;
    dark += ((night ? DARK : 0) - dark) * Math.min(1, dt * (asleep ? 1.8 : 0.9));
    if (dark > 0.01) S.gloom(dark);
    const on = asleep || end >= 0;
    for (const q of pairs) {
      const m = q.trees[0].f.mat,
        // (its light swells as it stretches, then stays; with the day it goes out)
        k = q.state === 'asleep' || !on ? 0 : smooth(q.t / 0.8) * (dark / DARK) * (0.42 + 0.35 * Math.exp(-(((q.t - 0.9) / 0.5) ** 2)));
      if (m.emissiveMap !== m.map && (on || m.emissiveMap)) {
        if (!m.emissiveMap) m.needsUpdate = true;
        m.emissiveMap = m.map;
      }
      m.emissive.set('#ffe9b0');
      m.emissiveIntensity = k;
    }
    if (!on) {
      if (lights.dots.visible) lights.show(false);
      return;
    }
    const [bx, bz] = S.at(o.beech);
    pairs.forEach((q, i) => {
      const { f } = q.trees[0],
        [rx, rz] = [Math.cos(f.yaw), -Math.sin(f.yaw)],
        [nx, nz] = [Math.sin(f.yaw), Math.cos(f.yaw)];
      for (let j = 0; j < LIGHTS; j++) {
        const id = i * LIGHTS + j,
          r = seeds[id],
          up = q.state === 'asleep' ? 0 : smooth((q.t - 0.1 - j * 0.09) / 1.1);
        if (!up) {
          lights.put(id, f.x, -5, f.z, 0);
          continue;
        }
        // (a place in the crown, higher ones nearer the trunk; it winds up to it out of the grass)
        const h = 0.75 + (j / (LIGHTS - 1)) * 1.75,
          side = (j % 2 ? 1 : -1) * (1.02 - h * 0.34) * (0.45 + 0.55 * r),
          wind = (1 - up) * (0.5 + r),
          a = up * 7 + r * 6.3,
          u = side * up + Math.cos(a) * wind;
        let x = f.x + rx * u + nx * (0.14 + Math.sin(a) * wind * 0.5),
          y = f.y + 0.1 + h * up,
          z = f.z + rz * u + nz * (0.14 + Math.sin(a) * wind * 0.5),
          k = Math.min(1, up * 4) * (0.62 + 0.38 * Math.sin(clock * (2 + r * 2) + r * 40));
        // the end: over their heads and into the beech, the nearest first; there they twinkle out
        const go = end < 0 ? 0 : smooth((end - 0.9 - (pairs.length - 1 - i) * 0.06 - r * 0.4) / 2);
        if (go) {
          const b = r * 6.3 + j,
            tx = bx + Math.cos(b) * (0.5 + 1.5 * seeds[(id + 5) % seeds.length]),
            ty = 2.5 + 1.5 * seeds[(id + 9) % seeds.length],
            tz = bz + 0.7,
            mx = girl.x + Math.cos(b) * 0.9,
            mz = girl.z + Math.sin(b) * 0.7,
            my = 1.9 + 0.5 * r,
            c0 = (1 - go) ** 2,
            c1 = 2 * go * (1 - go),
            c2 = go * go;
          x = x * c0 + mx * c1 + tx * c2;
          y = y * c0 + my * c1 + ty * c2;
          z = z * c0 + mz * c1 + tz * c2;
          k *= 1 - smooth((end - 6 - r * 1.5) / 1.4);
        }
        lights.put(id, x, y, z, k);
      }
    });
    lights.show(true);
  }
  function wakePair(q) {
    q.state = 'waking';
    q.t = 0;
    S.gear.forestLane = [...new Set([...(S.gear.forestLane || []), q.i])];
    S.save();
    if (!soloPlaying('harp')) {
      sfx.tune(TUNE[q.i], 'harp', 0.42, 0.9);
      sfx.tune(TUNE[q.i], 'musicbox', 0.5, 0.35);
    }
    o.opened(q.i);
    // (the last one: a shiver down the whole lane, and its lights go)
    if (done()) {
      end = 0;
      for (const p of pairs) p.shake = 0.7 + (pairs.length - 1 - p.i) * 0.07;
    }
  }

  /* her sister, a step behind on the other side of the way */
  const me = {};
  let goal = null,
    joined = false;
  function follow(her, dt) {
    const z = S.zus();
    if (!joined) {
      const [x, y] = path.at(her.s - 5);
      if (!come(S, me, S.at([x, y]))) return;
      joined = true;
      goal = null;
    }
    if (!mine(S, me)) {
      joined = false;
      return;
    }
    const s = her.s - 0.85,
      p = path.at(s),
      yaw = path.yaw(s),
      to = S.at([p[0] + Math.cos(yaw) * 0.42, p[1] - Math.sin(yaw) * 0.42]),
      dx = to[0] - z.x,
      dz = to[1] - z.z,
      d = Math.hypot(dx, dz);
    if (d > 2.2) {
      // (still on her way here: round what stands between)
      if (!goal || Math.hypot(goal[0] - to[0], goal[1] - to[1]) > 1.2) goal = to;
      run(z, goal[0], goal[1], dt, 3.6);
      return;
    }
    goal = null;
    z.way = null;
    const go = d < 0.12 ? 0 : Math.min(d, dt * Math.min(3.4, 0.8 + d * 3));
    z.walking = go > dt * 0.3;
    if (!z.walking) return;
    z.x += (dx / d) * go;
    z.z += (dz / d) * go;
    const across = dx * Math.cos(yaw) - dz * Math.sin(yaw),
      near = dx * Math.sin(yaw) + dz * Math.cos(yaw);
    if (Math.abs(across) > Math.abs(near) * 1.4) {
      z.view = 'side';
      z.face = Math.sign(across);
    } else z.view = near > 0 ? 'front' : 'back';
  }

  return {
    /** is pair i up (or standing up) */
    up: i => pairs[i].state !== 'asleep',
    /** the first two pines, at the glade's way out */
    gate: [pairs[0].trees[0], pairs[1].trees[0]],
    done,
    lay,
    wakeAll() {
      S.gear.forestLane = ALL;
      pairs.forEach(q => stand(q, true));
    },
    state: () => ({ pairs: pairs.map(q => q.state), sister: joined && mine(S, me) }),
    /** a tap while she is on the lane: the camera looks along it, so a tap above her feet is on, one below is back, whatever
     *  is under the finger (the pines took the taps, and little ground shows between them). `p`: the ground there (the
     *  world's measure) or null; `up`: is it above her on the picture;
     *  `fig`: what is drawn under the finger. Where she goes, or null: not the lane's */
    steer(p, up, fig) {
      if (S.where() !== 'bos' || !o.gateOpen()) return null;
      const [ox, oz] = S.at([0, 0]),
        her = path.find(girl.x - ox, girl.z - oz),
        to = p && path.find(p.x - ox, p.z - oz),
        on = to && to.off < 2.2,
        least = done() ? 0.8 : 3;
      // (still in the glade: a tap on the lane's pines, or on the way between them, takes her in)
      const [gx, gz] = path.at(path.s0),
        last = path.pairs.at(-1).s;
      // (away from the lane a pine that stands lets the tap through to the ground behind it: from the clearing they stand
      // before the ways to the cave and the treehouse, and a tap there only shook them)
      const inLane = her.off < 1.4 && her.s > path.s0 - 0.5 && her.s < last + 1.5;
      if (!inLane && p && fig && done() && pairs.some(q => q.trees.some(t => t.f === fig))) return [p.x, p.z];
      if (her.s < path.s0 && Math.hypot(girl.x - ox - gx, girl.z - oz - gz) < 6) {
        const pine = fig && pairs.some(q => q.trees.some(t => t.f === fig));
        return up && (pine || (!fig && on && to.s > path.s0 - 0.3)) ? S.at(path.at(path.s0 + 2)) : null;
      }
      // (on the clearing where the way comes out: a tap on its mouth, below her on the picture, takes her well into it)
      if (!up && !inLane && done() && on && her.off < 3 && her.s > last && to.s < her.s - 0.4) return S.at(path.at(Math.min(to.s, her.s - 4)));
      if (her.off > 1.4 || her.s < path.s0 || her.s > last + (up ? 0.9 : 1.5)) return null;
      if (!up && her.s < path.s0 + 0.6) return null;
      const s = up
        ? Math.min(path.s1 + 0.6, Math.max(her.s + least, on ? Math.min(her.s + 6, to.s) : her.s + 5))
        : Math.max(path.s0 - 1.8, Math.min(her.s - 3, on ? Math.max(her.s - 6, to.s) : her.s - 4));
      return S.at(path.at(s));
    },
    step(dt) {
      clock += dt;
      if (!laid) {
        laid = true;
        lay();
      }
      if (S.where() !== 'bos') return;
      const [ox, oz] = S.at([0, 0]),
        her = path.find(girl.x - ox, girl.z - oz),
        there = her.off < 1.5 && !S.playing(),
        wasDone = done();
      // (the first time they go slowly: there is something to look at)
      if (there && o.gateOpen() && !wasDone && her.s > path.s0 - 1.4) S.slow(0.62);
      if (there && o.gateOpen())
        for (const q of pairs) if (q.state === 'asleep' && Math.abs(her.s - q.s) < NEAR) wakePair(q);
      for (const q of pairs) {
        const t0 = q.t;
        q.t += dt;
        const at = t => t0 < t && q.t >= t;
        for (const t of q.trees) {
          t.wob = Math.max(0, t.wob - dt * 0.8);
          const late = t.k * 0.15;
          if (q.state === 'asleep') t.pose = Math.floor((clock + q.i * 0.9 + t.k * 1.3) / 1.7) % 2;
          else if (q.state === 'waking') {
            // (slowly out of its bow, a stretch a little too far back, and upright)
            const step = [0.04, 0.17, 0.3, 0.43, 0.58, 0.95].filter(k => q.t >= k + late).length;
            if (step) t.pose = Math.min(UP, 1 + step);
            if (at(0.3 + late)) sfx.rustle();
            if (at(0.95 + late)) t.wob = 0.5;
          }
          if (q.shake > 0 && (q.shake -= dt) <= 0) {
            t.wob = 0.9;
            if (q.i % 4 === 0) sfx.rustle();
          }
        }
        // (standing, they turn after the camera like the wood's other trees; asleep they are square to the way)
        if (q.state !== 'asleep') {
          const [cx, cz] = S.camAt();
          for (const { f } of q.trees)
            f.yaw += (Math.atan2(cx - f.x, cz - f.z) * 0.85 - f.yaw) * Math.min(1, dt * (q.state === 'waking' ? 1 : 3));
        }
        if (q.state !== 'waking') continue;
        if (q.t > 1.3) q.state = 'awake';
      }
      glow(dt, there && her.s > path.s0 - 1.2);
      // her sister joins her as she comes to the first pair, and at the end runs ahead: come and play
      if (!wasDone && o.gateOpen() && there && her.s > path.s0 - 1.6) follow(her, dt);
      else if (joined) {
        if (done() && mine(S, me)) {
          if (her.s > path.s1 - 1.4) {
            joined = false;
            o.arrive();
          } else if (there && her.s > path.s0 - 0.5) follow(her, dt);
          else {
            joined = false;
            home(S, me, 1);
          }
        } else if (!there || her.s < path.s0 - 2.4) {
          joined = false;
          if (mine(S, me)) home(S, me, 1);
        }
      }
      // the camera, along the way's own bends; towards the clearing it comes round to how that is looked at
      if (there && o.gateOpen() && her.s > path.s0 - 1.5 && her.s < path.pairs.at(-1).s + (wasDone ? 4.8 : 3.2)) {
        const last = path.pairs.at(-1).s;
        // (first up over the last pair, then round once she is out of them: turning earlier she was behind the last pine)
        const up = smooth((her.s - last - 0.3) / 1.3),
          from = pairs.at(-1).state === 'awake' && done() ? AFTER : FIRST,
          // (awake they leave the view open: then it takes its time, over three of her steps, at both ends)
          round = from === AFTER ? smooth((her.s - last - 1.5) / 3.1) : smooth((her.s - last - 1.7) / 1.5),
          into = from === AFTER ? smooth((her.s - path.s0 + 1.5) / 3) : 1;
        S.lens({
          ...from,
          rise: from.rise + (0.6 - from.rise) * up,
          riseTall: from.riseTall + (0.66 - from.riseTall) * up,
          span: from.span + (8.6 - from.span) * up,
          ly: from.ly + (0.4 - from.ly) * up,
          yaw: (from === AFTER ? path.clear(her.s) : path.yaw(her.s)) * (1 - round) * into - 0.08 * round
        });
      }
    }
  };
}
