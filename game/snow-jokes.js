// What the reindeer and the penguins of the snow island do when they are tapped, each its own (docs/characters-plan.md, section
// 3; Oscar, 2026-12-22: "Sounds nice, nice ideas"). One beat a tap, slow enough to see, and it ends by itself. The reindeer are
// wanderers (candy.js) and these are their `joke`s; the penguins keep their own ways (snow.js) and lend themselves to these.
import { closer } from './candy-jokes.js';
import { CARDS5, LAMPJES, lampjeAt } from './cards5.js';
import { THREE } from './kit.js';

const SNOW = ['#ffffff', '#dceaf2', '#eef4f9'];
// (five notes that sound well in any order, and the octave)
const NOTES = [523, 587, 659, 784, 880, 1047];

/** a soft round of light, thickest in its middle: lying on the snow, or round a lamp */
function light(color, r, add) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d'),
    q = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  q.addColorStop(0, 'rgba(255,255,255,1)');
  q.addColorStop(0.45, 'rgba(255,255,255,.55)');
  q.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = q;
  g.fillRect(0, 0, 64, 64);
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(r * 2, r * 2),
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(c),
      color,
      transparent: true,
      depthWrite: false,
      opacity: 0,
      blending: add ? THREE.AdditiveBlending : THREE.NormalBlending
    })
  );
  m.raycast = () => {};
  m.visible = false;
  m.userData.live = true;
  return m;
}
/** a point of a figure's card (the drawing's measure) on its paper */
const onCard = (f, x, y, z = 0.03) => [(x / f.w - 0.5) * f.W, (1 - y / f.h) * f.H, z];

/** While we look closely at one of the reindeer the others stand still, and whoever is in front of it goes a few steps aside.
 *  `busy(f)` says so every frame; `hold(f, me, dt)`: true while f has to; `legs(f, tick)`: its drawing then, or null */
const yard = { who: null, t: 0, steps: new Map() };
const busyNow = f => {
  yard.who = f;
  yard.t = performance.now();
};
const hold = (S, f, me, dt) => {
  yard.steps.set(f, false);
  const o = yard.who;
  if (!o || o === f || performance.now() - yard.t > 250 || f.perched) return false;
  me.follow(0);
  for (const q of [o, S.girl]) {
    const dx = f.x - q.x,
      dz = f.z - q.z;
    if (dz < -0.1 || dz > 3.2 || Math.abs(dx) > 1.7) continue;
    // (away from them both, or the other way when it cannot)
    const s = Math.sign(f.x - (o.x + S.girl.x) / 2) || 1;
    for (const k of [s, -s])
      if (S.move(f, k * 1.3 * dt, 0)) {
        f.face = k;
        yard.steps.set(f, true);
        break;
      }
    break;
  }
  return true;
};
const legs = (f, tick) => (yard.steps.get(f) ? 1 + (Math.floor(tick / 4) % 2) : null);

/** the first in Santa's row: its nose is a lamp. A tap and it is on, and it squints at it; tapped again it blinks. The nose is
 *  the red one the girl looks for (santa() in snow.js): before she has found it, it pushes and pushes, and only a spark comes */
export const lampNose = (S, evening) => (f, me) => {
  // (the lamp itself on top, or its own glow veils it)
  const core = new THREE.Mesh(
    new THREE.CircleGeometry(0.075, 20),
    new THREE.MeshBasicMaterial({ color: '#ff3b30', toneMapped: false, transparent: true, opacity: 0 })
  );
  core.position.set(...onCard(f, 222, 132, 0.05));
  core.raycast = () => {};
  core.visible = false;
  f.mesh.add(core);
  const halo = light('#ff5a5a', 0.33),
    pool = light('#ff6a5e', 1.7);
  halo.position.set(...onCard(f, 222, 132, 0.04));
  f.mesh.add(halo);
  pool.rotation.x = -Math.PI / 2;
  S.root.add(pool);
  const [ox, oz] = S.at([0, 0]);
  let mode = null, // look | push | pff (no nose yet); on | blink
    t = 0,
    glow = 0, // how bright now
    lit = 0; // seconds the lamp stays on
  const go = m => {
    mode = m;
    t = 0;
  };
  const has = () => S.gear.santaQuest === 'ready' || S.gear.santaQuest === 'delivered';
  const flash = () => mode === 'blink' && Math.floor(t / 0.24) % 2 === 0;
  return {
    state: () => ({ mode, lit: +lit.toFixed(1), glow: +glow.toFixed(2), nose: has() }),
    busy: () => !!mode,
    off() {
      mode = null;
      lit = glow = 0;
      f.lean = 0;
      halo.visible = pool.visible = core.visible = false;
    },
    tap() {
      if (mode && !(mode === 'on' && t > 0.5)) return;
      if (!has()) {
        me.aside();
        go('look');
        S.sfx.peep();
      } else if (lit > 0) {
        lit = 12;
        go('blink');
      } else {
        me.aside();
        lit = 12;
        go('on');
        S.sfx.click();
        S.sfx.note(784);
      }
    },
    /** a snowball hit it: with the red nose on it blinks (the happy hop's drawing has none); false: the plain hop */
    hit() {
      if (!has()) return false;
      lit = 12;
      go('blink');
      return true;
    },
    frame: tick =>
      mode === 'look' || mode === 'pff'
        ? 14
        : mode === 'push'
          ? 15
          : mode === 'on' || flash()
            ? 13
            : has()
              ? 10 + (f.walking ? 1 + (Math.floor(tick / 4) % 2) : legs(f, tick) || 0)
              : legs(f, tick),
    step(dt) {
      t += dt;
      const was = lit;
      lit = Math.max(0, lit - dt);
      if (was > 0 && !lit) S.sfx.click();
      const want = mode === 'blink' ? (flash() ? 1 : 0) : lit > 0 ? 1 : 0;
      glow += (want - glow) * Math.min(1, dt * 14);
      const eve = evening();
      halo.visible = pool.visible = core.visible = glow > 0.03 && f.g.visible;
      core.material.opacity = glow;
      halo.material.opacity = glow * (0.55 + 0.1 * eve);
      pool.material.opacity = glow * (0.3 + 0.3 * eve);
      pool.position.set(f.x - ox + f.face * 0.95, (f.y || 0) + 0.075, f.z - oz + 0.25);
      if (!mode) return hold(S, f, me, dt);
      busyNow(f);
      closer(S, f, { ly: 0.6, span: 5.8 });
      if (mode === 'on' && t > 1.7) {
        mode = null;
        me.follow(4);
      } else if (mode === 'blink') {
        if (flash() && Math.floor(t / 0.24) !== Math.floor((t - dt) / 0.24)) S.sfx.note(t < 1 ? 784 : 1047);
        if (t > 2.1) {
          mode = null;
          me.follow(4);
        }
      } else if (mode === 'look' && t > 1) {
        go('push');
        S.sfx.squeeze();
      } else if (mode === 'push') {
        f.lean = Math.sin(t * 38) * 0.018 * Math.min(1, t * 2);
        if (t > 1.3) {
          f.lean = 0;
          go('pff');
          S.sfx.puff();
          S.confetti(f.x + f.face * 0.72, (f.y || 0) + 0.85, f.z + 0.05, ['#ffd37a', '#ff8a5c'], 4, undefined, 1.1);
        }
      } else if (mode === 'pff' && t > 1.2) {
        mode = null;
        me.follow(3);
      }
      return !!mode;
    }
  };
};

/** the second: a string of little lights caught in its antlers. Every tap lights the next one, each its own colour and note;
 *  with all six on they play their tune, and later they go out one after the other */
export const fairyLights = S => (f, me) => {
  const lamps = LAMPJES.map(([, , c], i) => {
    const dot = new THREE.Mesh(
        new THREE.CircleGeometry(0.05, 14),
        new THREE.MeshBasicMaterial({ color: c, toneMapped: false })
      ),
      halo = light(c, 0.13);
    dot.raycast = () => {};
    dot.visible = false;
    f.mesh.add(dot, halo);
    return { i, dot, halo, on: false, k: 0 };
  });
  let still = 0, // it stands still for whoever is tapping
    rest = 0, // seconds until they start to go out
    tune = -1,
    taps = 0;
  const count = () => lamps.filter(l => l.on).length;
  const ring = i => {
    S.sfx.note(NOTES[i]);
    lamps[i].k = 1.7;
  };
  const draw = frame => {
    for (const l of lamps) {
      l.dot.visible = l.on;
      l.halo.visible = l.on || l.k > 0.05;
      const [x, y] = lampjeAt(l.i, frame),
        p = onCard(f, x, y, 0.04);
      l.dot.position.set(...p);
      // (its glow behind it: in front it made the bulb pale)
      l.halo.position.set(p[0], p[1], 0.03);
      l.dot.scale.setScalar(1 + 0.25 * Math.max(0, l.k - 1));
      l.halo.material.opacity = Math.min(0.8, 0.42 * l.k);
      l.halo.scale.setScalar(0.8 + 0.45 * l.k);
    }
  };
  const off = () => {
    still = rest = 0;
    tune = -1;
    for (const l of lamps) {
      l.on = false;
      l.k = 0;
    }
    draw(0);
  };
  return {
    off,
    state: () => ({ lit: count(), taps, tune: tune >= 0 }),
    busy: () => still > 0 || tune >= 0,
    /** up in the air before the sleigh: all of them on (the flight draws it itself, always drawing 4) */
    fly() {
      for (const l of lamps) {
        l.on = true;
        l.k = 1;
      }
      draw(4);
    },
    tap() {
      if (tune >= 0) return;
      taps++;
      if (!count()) me.aside();
      const n = lamps.find(l => !l.on);
      still = 2.4;
      rest = 14;
      if (n) {
        n.on = true;
        ring(n.i);
      }
      if (count() === lamps.length) tune = 0;
    },
    frame: tick => legs(f, tick),
    step(dt) {
      if (tune >= 0) {
        // (after the last one's own note: up and down once, each jumping up in brightness as it sounds)
        const was = tune,
          order = [0, 2, 4, 5, 3, 4, 2, 1, 3, 5];
        tune += dt;
        order.forEach((i, k) => {
          const at = 0.8 + k * 0.19;
          if (was < at && tune >= at) ring(i);
        });
        if (tune > 3.4) {
          tune = -1;
          rest = 9;
          f.hopV = 1.8;
          me.follow(4);
        }
      } else if (still > 0 && (still -= dt) <= 0) me.follow(3);
      if (rest > 0 && tune < 0 && (rest -= dt) <= 0) {
        const l = lamps.filter(q => q.on).pop();
        if (l) l.on = false;
        if (count()) rest = 0.45;
      }
      for (const l of lamps) l.k += ((l.on ? 1 : 0) - l.k) * Math.min(1, dt * 5);
      draw(f.frame <= 5 ? f.frame : 0);
      if (still > 0 || tune >= 0) {
        busyNow(f);
        closer(S, f, { ly: 0.75, span: 5.4 });
        return true;
      }
      return hold(S, f, me, dt);
    }
  };
};

/** the third: proudly onto the frozen puddle by the trough, and there its legs go four ways. It gets up very carefully.
 *  `ice`: { x, z, rx } in the world's measure */
export const slippery = (S, ice) => (f, me) => {
  let mode = null, // to | wobble | flat | up | down | up2 | tip
    t = 0,
    tx = 0,
    turns = 0,
    falls = 0,
    pace = false, // it is walking (candy.js puts `f.walking` off while it does this)
    dir = 1;
  const go = m => {
    mode = m;
    t = 0;
  };
  const clear = x =>
    [S.girl, S.uni].every(q => !q || q.away || !q.g.visible || Math.abs(q.z - ice.z) > 0.8 || Math.abs(q.x - x) > 1.5);
  return {
    state: () => ({ mode, falls, turns }),
    busy: () => !!mode,
    off() {
      mode = null;
      f.lean = 0;
    },
    tap() {
      if (mode === 'flat' && turns < 5) {
        // (a push while it lies there: round it goes once more)
        turns++;
        t = Math.min(t, 0.4);
        S.sfx.swish(2);
        return;
      }
      if (mode) return;
      const at = [0, 0.35, -0.35].map(d => ice.x + d).find(clear);
      if (at === undefined || Math.hypot(ice.x - f.x, ice.z - f.z) > 7) return me.hum();
      tx = at;
      turns = 1;
      go('to');
      S.sfx.peep();
    },
    frame: tick =>
      !mode
        ? legs(f, tick)
        : mode === 'to'
          ? pace
            ? 1 + (Math.floor(tick / 4) % 2)
            : 0
          : mode === 'wobble'
            ? Math.floor(t / 0.14) % 2
              ? 9
              : 6
            : mode === 'flat' || mode === 'down'
              ? 7
              : mode === 'up' || mode === 'up2'
                ? 8
                : 9,
    step(dt) {
      if (!mode) return hold(S, f, me, dt);
      t += dt;
      busyNow(f);
      closer(S, mode === 'to' ? { x: (f.x + ice.x) / 2, z: ice.z } : f, { ly: 0.4, span: 6, reach: 7 });
      if (mode === 'to') {
        const dx = tx - f.x,
          dz = ice.z - f.z,
          d = Math.hypot(dx, dz);
        if (d > 0.08) {
          const s = Math.min(d, 1.05 * dt);
          pace = S.move(f, (dx / d) * s, (dz / d) * s);
          if (Math.abs(dx) > 0.05) dir = f.face = Math.sign(dx);
        } else pace = false;
        if (d <= 0.08) {
          go('wobble');
          S.sfx.squeeze();
        } else if (t > 9 || (!pace && t > 0.3)) {
          mode = null;
          me.hum();
        }
        return !!mode;
      }
      f.walking = false;
      if (mode === 'wobble') {
        f.lean = Math.sin(t * 20) * 0.05;
        if (t > 0.95) {
          f.lean = 0;
          go('flat');
          falls++;
          S.sfx.thud();
          S.confetti(f.x, (f.y || 0) + 0.1, f.z + 0.1, SNOW, 12, undefined, 1.9);
        }
      } else if (mode === 'flat') {
        // (and round it goes on its belly, slower and slower)
        const k = Math.floor(3.2 * (1 - Math.exp(-2.2 * t)) + 0.2);
        f.face = k % 2 ? -dir : dir;
        if (t > 2.1) {
          f.face = dir;
          go('up');
          S.sfx.creak ? S.sfx.creak() : S.sfx.squeeze();
        }
      } else if (mode === 'up' && t > 1.1) {
        go('down');
        S.sfx.thud(0.6);
        S.confetti(f.x + f.face * 0.4, (f.y || 0) + 0.08, f.z + 0.1, SNOW, 5, undefined, 1.2);
      } else if (mode === 'down' && t > 0.9) go('up2');
      else if (mode === 'up2' && t > 1.2) go('tip');
      else if (mode === 'tip') {
        // on tiptoe off the ice, a tiny step at a time
        f.lean = Math.sin(t * 9) * 0.025;
        const step = Math.floor(t / 0.28) !== Math.floor((t - dt) / 0.28);
        if (step) S.sfx.tick();
        S.move(f, f.face * 0.5 * dt, 0.12 * dt);
        if (t > 2.6) {
          f.lean = 0;
          mode = null;
          f.hopV = 1.6;
          S.sfx.peep();
          me.follow(3);
        }
      }
      return !!mode;
    }
  };
};

/* ---------------- the penguins ---------------- */
// `P`: { flock (snow.js's own records), mother, chick, out(): the mother and her chick are outdoors, walkTo(p, x, z, dt, speed),
// camp: [x, z] the middle of their camp, near: its size }. A penguin with a `joke` is left alone by snow.js until it is null.
export function penguinJokes(S, P) {
  const { girl, sfx } = S,
    { flock, mother, chick, walkTo } = P,
    [bowler, giver, shadow] = flock;
  const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z),
    uniHere = () => S.uni && !S.uni.away && S.uni.g.visible && !S.riding(),
    free = p => !p.inside && !p.joke && !p.f.perched;
  /** back to its own ways */
  const done = (p, wait = 0.8) => {
    p.joke = null;
    p.pose = null;
    p.mode = 'wait';
    p.t = 0;
    p.wait = wait;
    p.path = null;
    p.f.walking = false;
    p.f.lean = 0;
    p.f.with = null;
    p.f.floatY = undefined;
  };
  const set = (p, joke, pose = null) => {
    p.joke = joke;
    p.pose = pose;
    p.t = 0;
    p.stuck = 0;
    p.path = null;
  };
  /** to x, z round what stands in the way; true when it is there (or cannot get any further) */
  const travel = (p, x, z, dt, v) => {
    p.look = (p.look || 0) - dt;
    if (!p.path || p.look <= 0) {
      p.path = [...S.way(p.f, x, z), [x, z]];
      p.look = 2.5;
    }
    if (walkTo(p, ...p.path[0], dt, v)) p.path.shift();
    return !p.path.length;
  };
  /** home round what stands in the way; true when it is there */
  const goHome = (p, dt) => {
    if (far(p.f, { x: P.camp[0], z: P.camp[1] }) < P.near) return true;
    if (travel(p, ...P.camp, dt, 1.3)) p.path = null;
    // (out of her sight and still not there: it is home)
    if (p.t > 30 && far(p.f, girl) > 13) {
      [p.f.x, p.f.z] = P.camp;
      return true;
    }
    return false;
  };

  /* the first: into the others on its belly, like a ball into skittles */
  let game = null; // { phase, t, x, z, dir, pins: [{ p, at, v, down, up }], v }
  let strikes = 0;
  function lane(pins) {
    const cx = pins.reduce((n, p) => n + p.f.x, 0) / pins.length,
      cz = pins.reduce((n, p) => n + p.f.z, 0) / pins.length;
    let best = null;
    for (let z = P.camp[1] - 0.6; z <= P.camp[1] + 1.3; z += 0.3)
      for (let x = P.camp[0] - 3; x <= P.camp[0] + 3; x += 0.4)
        for (const dir of [1, -1]) {
          const ends = [x - dir * 3, x + dir * 2.4];
          let ok = true;
          for (let q = Math.min(...ends); ok && q <= Math.max(...ends); q += 0.35)
            ok =
              S.heightAt(q, z) !== null &&
              S.free(q, z, S.heightAt(q, z)) &&
              [girl, uniHere() ? S.uni : null].every(g => !g || Math.abs(g.z - z) > 0.6 || Math.abs(g.x - q) > 0.7);
          if (!ok) continue;
          // (near them all, and nobody big in front of it as we look)
          const hid = [girl, uniHere() ? S.uni : null].some(
              g => g && g.z > z - 0.2 && g.z < z + 3.4 && (g.x - x) * dir > -1.1 && (g.x - x) * dir < 3.4
            ),
            cost =
              Math.hypot(x - cx, z - cz) +
              Math.hypot(x - dir * 3 - bowler.f.x, z - bowler.f.z) * 0.6 +
              (hid ? 9 : 0) +
              Math.abs(x - girl.x) * 0.2;
          if (!best || cost < best.cost) best = { cost, x, z, dir };
        }
    return best;
  }
  const SPOTS = [
    [0, 0],
    [0.62, -0.34],
    [0.62, 0.34],
    [1.24, 0]
  ];
  function bowl() {
    // (a peep at the igloo's door: whoever is inside comes out for it)
    P.call();
    const pins = flock.filter(
      p => p !== bowler && free(p) && far(p.f, bowler.f) < 7 && ((p !== mother && p !== chick) || P.out())
    );
    if (!pins.length) return false;
    const l = lane(pins);
    if (!l) return false;
    pins.sort((a, b) => (a.f.x - b.f.x) * l.dir);
    game = {
      ...l,
      phase: 'gather',
      t: 0,
      v: 0,
      pins: pins.map((p, i) => ({
        p,
        at: [l.x + SPOTS[i][0] * l.dir, l.z + SPOTS[i][1]],
        v: null,
        down: -1,
        up: false
      }))
    };
    set(bowler, 'bowl', 3);
    for (const q of game.pins) set(q.p, 'pin');
    sfx.peep();
    setTimeout(() => sfx.peep(), 160);
    return true;
  }
  // up again they stand in a row, the bowler among them: a hop each to its place, as far as there is room
  function line(g) {
    const all = [bowler, ...g.pins.map(q => q.p)].sort((a, c) => a.f.x - c.f.x),
      mid = all.reduce((n, p) => n + p.f.x, 0) / all.length;
    all.forEach((p, i) => (p.slot = mid + (i - (all.length - 1) / 2) * 0.68));
    g.row = all;
    g.n = 0;
  }
  const endGame = () => {
    if (!game) return;
    for (const q of game.pins) if (q.p.joke === 'pin') done(q.p, 1 + Math.random() * 2);
    if (bowler.joke === 'bowl') done(bowler, 1.2);
    game = null;
  };
  function stepGame(dt) {
    const g = game,
      b = bowler.f;
    g.t += dt;
    g.pins = g.pins.filter(q => q.p.joke === 'pin');
    if (!g.pins.length || S.playing()) return endGame();
    closer(S, { x: g.x + (g.phase === 'gather' ? -0.6 : 0.3) * g.dir, z: g.z }, { span: 7.2, ly: 0.3, reach: 8 });
    if (g.phase === 'gather') {
      // everybody waddles to its place, and turns to look
      let all = true;
      for (const q of g.pins) {
        if (q.there) continue;
        if (Math.hypot(q.at[0] - q.p.f.x, q.at[1] - q.p.f.z) < 0.14 || travel(q.p, ...q.at, dt, 1.2)) {
          q.there = true;
          q.p.f.walking = false;
          q.p.f.face = -g.dir;
        } else all = false;
      }
      if (g.t > 0.5) {
        bowler.pose = null;
        if (!g.set && travel(bowler, g.x - g.dir * 2.9, g.z, dt, 1.4)) {
          g.set = true;
          b.walking = false;
          b.face = g.dir;
        }
      }
      if ((all && g.set) || g.t > 8) {
        // (who could not get there is let off)
        for (const q of g.pins) if (Math.hypot(q.at[0] - q.p.f.x, q.at[1] - q.p.f.z) > 0.3) done(q.p);
        g.pins = g.pins.filter(q => q.p.joke === 'pin');
        if (!g.pins.length || Math.abs(b.z - g.z) > 0.3) return endGame();
        b.face = g.dir;
        g.phase = 'ready';
        g.t = 0;
        bowler.pose = 3;
        b.hopV = 1.8;
        sfx.peep();
      }
    } else if (g.phase === 'ready') {
      if (g.t > 0.8) {
        g.phase = 'roll';
        g.t = 0;
        g.v = 4.3;
        bowler.pose = 4;
        sfx.swish(3);
      }
    } else if (g.phase === 'roll') {
      g.v *= Math.exp(-0.75 * dt);
      if (!S.move(b, g.dir * g.v * dt, 0)) g.v = 0;
      if (Math.random() < dt * 14) S.confetti(b.x - g.dir * 0.4, (b.y || 0) + 0.05, b.z, SNOW, 1, undefined, 0.9);
      if (g.v < 0.7) g.v = 0;
      if (!g.v) {
        g.phase = 'lie';
        g.t = 0;
      }
    } else if (g.phase === 'lie') {
      if (g.t > 1.5) {
        g.phase = 'stand';
        g.t = 0;
        line(g);
      }
    } else if (g.phase === 'stand') {
      // up again, one after the other along the row
      for (const p of g.row.slice(0, g.n)) {
        const dx = p.slot - p.f.x,
          dz = g.z - p.f.z,
          d = Math.hypot(dx, dz);
        if (d > 0.02) S.move(p.f, (dx / d) * Math.min(d, 1.9 * dt), (dz / d) * Math.min(d, 1.9 * dt));
      }
      if (g.t > 0.42 && g.n < g.row.length) {
        const p = g.row[g.n++],
          q = g.pins.find(o => o.p === p);
        g.t = 0;
        if (q) q.up = true;
        p.pose = null;
        p.f.hopV = 2.6;
        p.f.face = Math.sign(girl.x - p.f.x) || 1;
        sfx.note(NOTES[g.n]);
      } else if (g.t > 0.9) {
        g.phase = 'cheer';
        g.t = 0;
        for (const p of g.row) {
          p.pose = 3;
          p.f.hopV = 2;
        }
        strikes++;
        sfx.peep();
        setTimeout(() => sfx.peep(), 130);
        setTimeout(() => sfx.peep(), 260);
      }
    } else if (g.t > 1) return endGame();
    for (const q of g.pins) {
      const f = q.p.f;
      if (g.phase === 'roll' && q.down < 0 && (f.x - b.x) * g.dir < 0.5) {
        q.down = 0;
        q.p.pose = 6;
        f.face = -g.dir;
        f.hopV = 2.6 + Math.random();
        // (who stands further back flies further: they lie apart, not in a heap)
        q.v = [g.dir * (0.9 + g.pins.indexOf(q) * 0.85), (q.at[1] - g.z) * 2.6];
        g.v *= 0.92;
        sfx.thud(0.7);
        sfx.note(NOTES[5 - Math.min(5, g.pins.indexOf(q) * 1)]);
        S.confetti(f.x, (f.y || 0) + 0.2, f.z, SNOW, 6, undefined, 1.6);
      }
      if (q.down >= 0 && !q.up) {
        q.down += dt;
        S.move(f, q.v[0] * dt, q.v[1] * dt);
        q.v[0] *= Math.exp(-2.4 * dt);
        q.v[1] *= Math.exp(-2.4 * dt);
      }
    }
  }

  /* the second: its prettiest pebble, for her. The next one is a bigger one */
  const stone = S.figure('kiezel', CARDS5.kiezel),
    SIZE = [0.2, 0.32, 0.52],
    me = {};
  stone.thing = true;
  stone.g.visible = false;
  let where = null, // null: not there | beak | ground | hands
    size = 0,
    gifts = 0,
    fly = null; // { from, t }: on its way from one place to the next
  const leap = () => (fly = { from: [stone.x, stone.y || 0, stone.z], t: 0 });
  const scale = () => SIZE[size] / CARDS5.kiezel.size;
  let spot = [0, 0]; // where it lies
  const lay = (x, z) => {
    leap();
    where = 'ground';
    spot = [x, z];
    stone.tilt = 0;
  };
  const putDown = () => {
    if (where !== 'hands') return;
    if (girl.poseName === 'hold') girl.poseName = null;
    const free = [
      [girl.x + girl.face * 0.6, girl.z + 0.15],
      [girl.x - girl.face * 0.6, girl.z + 0.15],
      [girl.x, girl.z + 0.4]
    ].find(([x, z]) => S.heightAt(x, z) !== null && Math.abs(S.heightAt(x, z) - (girl.y || 0)) < 0.5);
    if (!free || S.where() !== 'sneeuw') where = null;
    else lay(...free);
    sfx.thud(0.6);
  };
  const pickUp = () => {
    if (where !== 'ground' || S.playing()) return;
    // (something else in her hands: that stays there, and the pebble where it lies)
    if (S.hands.busy(me)) {
      stone.hopV = 1.4;
      return sfx.peep();
    }
    leap();
    where = 'hands';
    S.hands.take(me, putDown);
    sfx.hop();
    if (giver.joke === 'offer') {
      gifts++;
      set(giver, 'proud', 7);
      giver.f.hopV = 1.8;
      sfx.peep();
      setTimeout(() => sfx.peep(), 170);
    }
  };
  stone.onTap = () => {
    if (where === 'hands') {
      S.hands.free(me);
      putDown();
    } else if (where === 'ground' && !S.playing()) S.walkThen(stone.x - girl.face * 0.1, stone.z + 0.1, pickUp, 0.9);
  };
  const wants = to =>
    where === 'hands' && flock.some(p => p.f === to && !p.inside && !p.f.perched && (!p.joke || p === giver));
  S.offer(
    to => {
      if (!wants(to)) return null;
      const p = flock.find(q => q.f === to);
      S.hands.free(me);
      if (girl.poseName === 'hold') girl.poseName = null;
      to.face = Math.sign(girl.x - to.x) || 1;
      lay(to.x + to.face * 0.42, to.z + 0.1);
      set(p, 'proud', 7);
      to.hopV = 1.8;
      sfx.peep();
      setTimeout(() => sfx.peep(), 170);
      return 'kiezel';
    },
    to => (wants(to) ? 'kiezel' : null)
  );
  function stepGift(p, dt) {
    const f = p.f;
    if (p.joke === 'dig') {
      closer(S, f, { span: 5.4 });
      p.pose = Math.floor(p.t / 0.22) % 2 ? 5 : 0;
      if (Math.floor(p.t / 0.44) !== Math.floor((p.t - dt) / 0.44)) {
        sfx.rustle();
        S.confetti(f.x + f.face * 0.35, (f.y || 0) + 0.08, f.z + 0.05, SNOW, 5, undefined, 1.3);
      }
      if (p.t > 1.3) {
        set(p, 'bring');
        where = 'beak';
        sfx.note(880);
      }
    } else if (p.joke === 'bring') {
      closer(S, f, { span: 5.8 });
      const side = f.x < girl.x ? -1 : 1,
        tx = girl.x + side * 0.95,
        tz = girl.z + 0.12;
      if (far(f, girl) > 7 || p.t > 12) {
        // (she walked off: it keeps it)
        where = null;
        return done(p);
      }
      if (Math.hypot(tx - f.x, tz - f.z) < 0.13 || walkTo(p, tx, tz, dt, size === 2 ? 0.75 : 1.05)) {
        f.face = Math.sign(girl.x - f.x) || 1;
        lay(f.x + f.face * 0.45, f.z + 0.12);
        sfx.thud(0.5);
        set(p, 'offer', 8);
      }
    } else if (p.joke === 'offer') {
      // it looks up at her, and nudges it a little nearer when she does not see it
      if (p.t < 5) closer(S, f, { span: 5.2 });
      f.face = Math.sign(girl.x - f.x) || f.face;
      if (where !== 'ground') return done(p);
      if (p.t > 5 && p.t - dt <= 5) {
        f.hopV = 1.4;
        sfx.peep();
      }
      if (p.t > 14 || far(f, girl) > 5) done(p);
    } else if (p.joke === 'proud') {
      closer(S, f, { span: 5.2 });
      if (p.t > 1.1 && p.t - dt <= 1.1) f.hopV = 1.2;
      if (p.t > 2.6) done(p, 0.4);
    }
  }
  function stepStone(dt) {
    if (!where) {
      // (out of sight it is already with the penguin that is going to bring it)
      stone.x = giver.f.x;
      stone.z = giver.f.z;
      stone.floatY = stone.y = giver.f.y || 0;
    }
    if (where === 'ground') {
      [stone.x, stone.z] = spot;
      stone.floatY = stone.y = S.heightAt(...spot) ?? 0;
    }
    if (where === 'hands') {
      if (S.where() !== 'sneeuw' && !S.playing()) {
        S.hands.free(me);
        if (girl.poseName === 'hold') girl.poseName = null;
        where = null;
      } else if (!S.playing()) {
        girl.poseName = 'hold';
        const h = S.hand();
        stone.x = h.x + girl.face * 0.04;
        stone.z = h.z + 0.05;
        stone.floatY = stone.y = h.y - SIZE[size] * 0.45;
      }
    } else if (where === 'beak') {
      const f = giver.f;
      if (giver.joke !== 'bring') where = null;
      else if (size === 2) {
        // (too big for its beak: it rolls it along before it)
        stone.x = f.x + f.face * 0.55;
        stone.z = f.z + 0.03;
        stone.floatY = stone.y = f.y || 0;
        stone.tilt = -f.x * 2.6 * f.face;
      } else {
        stone.x = f.x + f.face * (0.24 + SIZE[size] * 0.32);
        stone.z = f.z + 0.03;
        stone.floatY = stone.y = (f.y || 0) + f.H * 0.6 - SIZE[size] * 0.5 + (f.frame === 1 ? 0.02 : 0);
      }
    }
    if (fly && where) {
      // (a little arc from where it was to where it is now)
      const k = Math.min(1, (fly.t += dt) / 0.3),
        [x, y, z] = fly.from;
      stone.x = x + (stone.x - x) * k;
      stone.z = z + (stone.z - z) * k;
      stone.floatY = stone.y = y + ((stone.y || 0) - y) * k + Math.sin(k * Math.PI) * 0.14;
      if (k >= 1) fly = null;
    } else fly = null;
    stone.setFrame(size);
    stone.g.visible = !!where && !(where === 'hands' && S.playing());
    stone.g.scale.setScalar(scale());
  }

  /* the third: right behind her in her steps; when she stops it only happens to be standing there */
  let trail = [],
    stops = 0,
    caught = 0;
  const leader = () => (uniHere() && far(S.uni, girl) < 3.5 ? S.uni : girl);
  function stepShadow(p, dt, tick) {
    const f = p.f,
      l = leader();
    if (p.lead !== l) {
      p.lead = l;
      trail = [[l.x, l.z]];
    }
    const end = trail[trail.length - 1];
    if (Math.hypot(l.x - end[0], l.z - end[1]) > 0.1) trail.push([l.x, l.z]);
    p.time += dt;
    const out =
      S.playing() ||
      S.riding() ||
      S.where() !== 'sneeuw' ||
      Math.hypot(l.x - P.camp[0], l.z - P.camp[1]) > 13 ||
      far(f, l) > 6 ||
      p.time > 50 ||
      Math.abs((l.y || 0) - (f.y || 0)) > 0.6;
    if (out) {
      set(p, 'home');
      f.hopV = 1.4;
      sfx.peep();
      return;
    }
    const gap = l === girl ? 0.85 : 1.35;
    // how far it is behind her along the way she came
    let way = 0,
      at = [l.x, l.z],
      to = null;
    for (let i = trail.length - 1; i >= 0; i--) {
      const s = Math.hypot(trail[i][0] - at[0], trail[i][1] - at[1]);
      if (way + s >= gap && s > 0) {
        const k = (gap - way) / s;
        to = [at[0] + (trail[i][0] - at[0]) * k, at[1] + (trail[i][1] - at[1]) * k];
        trail = trail.slice(Math.max(0, i - 40));
        break;
      }
      way += s;
      at = trail[i];
    }
    if (!to) {
      // (just joined, or she has hardly moved: beside where she looks away from)
      const s = Math.sign(f.x - l.x) || -1;
      to = [l.x + s * gap, l.z];
    }
    const dx = to[0] - f.x,
      dz = to[1] - f.z,
      d = Math.hypot(dx, dz),
      moving = l.walking;
    if (d > (moving ? 0.05 : 0.22) && !(p.pose === 8 && !moving)) {
      p.pose = null;
      const v = Math.min(d, Math.min(3.4, 1.1 + d * 2.4) * dt);
      f.walking = S.move(f, (dx / d) * v, (dz / d) * v);
      if (Math.abs(dx) > 0.03) f.face = Math.sign(dx);
      if (!f.walking && (p.stuck += dt) > 2) set(p, 'home');
      else if (f.walking) p.stuck = 0;
      p.stood = 0;
      p.tick = tick;
    } else {
      f.walking = false;
      p.stood += dt;
      if (!moving && p.stood > 0.18 && p.pose !== 8) {
        p.pose = 8;
        stops++;
        sfx.whistle ? sfx.whistle(0.5) : sfx.peep();
      }
      // (it peeks whether she still looks)
      if (p.pose === 8 && p.stood > 4 && p.stood < 4.7) p.glance = true;
      else {
        p.glance = false;
        if (p.stood > 5) p.stood = 0.3;
      }
    }
  }

  /* the mother and her chick: it climbs on her feet, and is walked along on them; tapped itself, it tries the same with the girl's */
  let ride = null, // { on: figure, mum, phase: to | up | on | off, t }
    rides = 0;
  function climb(mum) {
    if (ride || !P.out() || chick.joke || (mum && !free(mother))) return false;
    if (!mum && (far(chick.f, girl) > 5 || S.playing() || S.riding())) return false;
    ride = { on: mum ? mother.f : girl, mum, phase: 'to', t: 0 };
    set(chick, 'ride');
    if (mum) set(mother, 'carry');
    sfx.peep();
    return true;
  }
  const feet = h => {
    const side = h.view === 'back' ? -1 : 1,
      turned = h === girl && h.view !== 'side' ? 0 : 1;
    return [h.x + h.face * (h === girl ? 0.13 : 0.17) * turned, h.z + 0.05 * side];
  };
  /** whoever stands idle in front of the one we look at closely goes a step aside */
  function makeRoom() {
    const f = game ? null : ride && ride.mum ? mother.f : giver.joke && giver.joke !== 'home' ? giver.f : null;
    if (!f) return;
    for (const p of flock) {
      if (!free(p) || p.f === f || p.mode !== 'wait' || (ride && p === chick)) continue;
      const dx = p.f.x - f.x,
        dz = p.f.z - f.z;
      if (dz < -0.35 || dz > 3 || Math.abs(dx) > 1) continue;
      const to = [dx < 0 ? -1 : 1, dx < 0 ? 1 : -1]
        .map(s => [f.x + s * 1.7, p.f.z])
        .find(([x, z]) => S.heightAt(x, z) !== null && S.free(x, z, S.heightAt(x, z)));
      if (!to) continue;
      p.mode = 'walk';
      p.goal = to;
      p.t = 0;
      p.stuck = 0;
    }
  }
  function stepRide(dt, tick) {
    const r = ride,
      c = chick.f,
      h = r.on;
    r.t += dt;
    const off = () => {
      if (r.phase === 'on' || r.phase === 'up') {
        c.x = h.x + h.face * 0.3;
        c.z = h.z + 0.12;
        c.hopV = 1.8;
        sfx.peep();
      }
      const away = Math.hypot(c.x - P.camp[0], c.z - P.camp[1]) > P.near;
      done(chick);
      if (away) set(chick, 'home');
      if (r.mum) done(mother);
      ride = null;
    };
    if (chick.joke !== 'ride' || (r.mum && mother.joke !== 'carry')) return off();
    if (
      !r.mum &&
      (S.playing() || S.riding() || S.where() !== 'sneeuw' || Math.hypot(girl.x - P.camp[0], girl.z - P.camp[1]) > 14)
    )
      return off();
    const [fx, fz] = feet(h);
    if (r.phase === 'to') {
      closer(S, r.mum ? h : c, { span: 5.4 });
      if (r.mum) h.walking = false;
      const dx = fx - c.x,
        dz = fz + 0.08 - c.z,
        d = Math.hypot(dx, dz);
      if (d < 0.32) {
        r.phase = 'up';
        r.t = 0;
        r.from = [c.x, c.z];
        c.walking = false;
        sfx.hop();
      } else {
        walkTo(chick, fx, fz + 0.08, dt, 1.35);
        if (r.t > 8) return off();
      }
      return;
    }
    // on her feet: it stands there, and goes where they go
    c.with = h;
    c.walking = false;
    const k = r.phase === 'up' ? Math.min(1, r.t / 0.32) : 1,
      base = (h.y || 0) + (h.hop || 0) + 0.06;
    c.x = r.phase === 'up' ? r.from[0] + (fx - r.from[0]) * k : fx;
    c.z = r.phase === 'up' ? r.from[1] + (fz - r.from[1]) * k : fz;
    c.floatY = c.y = base + (r.phase === 'up' ? Math.sin(k * Math.PI) * 0.22 : 0);
    c.face = h.face;
    c.lean = (h.lean || 0) + (h.walking ? Math.sin(tick * 0.8) * 0.07 : 0);
    if (r.phase === 'up') {
      chick.pose = 3;
      if (k >= 1) {
        r.phase = 'on';
        r.t = 0;
        rides++;
        r.walked = 0;
        sfx.peep();
      }
      return;
    }
    chick.pose = r.t < 0.8 || (h.walking && r.t % 5 < 0.8) ? 3 : 0;
    if (r.mum) {
      // a slow, careful round with it
      closer(S, h, { span: 5.6 });
      if (r.t < 0.9) return;
      if (!r.goal) {
        // (to the side where she does not stand: round her it would go right past her skirt)
        const clear = s =>
            [0.5, 1, 1.5].every(q => {
              const x = h.x + s * q,
                z = h.z + 0.9;
              return (
                S.heightAt(x, z) !== null &&
                S.free(x, z, S.heightAt(x, z)) &&
                [girl, uniHere() ? S.uni : null].every(g => !g || Math.hypot(g.x - x, g.z - z) > 0.8)
              );
            }),
          away = Math.sign(h.x - girl.x) || 1,
          s = clear(away) ? away : clear(-away) ? -away : 0;
        // (first a step clear of the doorway, then along the front of the igloo and back; only where there is room)
        r.goal = [
          [h.x + s * 0.25, h.z + 0.75],
          [h.x + s * 1.5, h.z + 0.95],
          [h.x + s * 0.5, h.z + 1.05]
        ].filter(
          ([x, z]) =>
            S.heightAt(x, z) !== null && S.free(x, z, S.heightAt(x, z)) && Math.hypot(girl.x - x, girl.z - z) > 0.7
        );
      }
      if (r.goal.length && travel(mother, ...r.goal[0], dt, 0.5)) {
        r.goal.shift();
        mother.path = null;
      }
      if (!r.goal.length || r.t > 10) {
        h.walking = false;
        off();
      }
    } else {
      if (girl.walking) r.walked += dt;
      if (r.t < 1.6) closer(S, girl, { span: 5.2 });
      if (r.t > (r.walked > 0.5 ? 18 : 12)) off();
    }
  }

  const api = {
    /** her tap on penguin p: true if it has something of its own to do */
    tap(p) {
      if (p.joke === 'follow') {
        // caught! It was only looking at the sky. The second time it gives up, and goes home
        p.pose = 8;
        p.f.hopV = 1.8;
        p.stood = 0.3;
        sfx.peep();
        if (++p.caught > 1) set(p, 'home');
        caught++;
        return true;
      }
      if (p.joke === 'offer') {
        if (far(p.f, girl) < 1.6) pickUp();
        else stone.onTap();
        return true;
      }
      if (p.joke === 'ride' && ride && ride.phase === 'on') {
        ride.t = 99;
        return true;
      }
      if (p.joke) {
        sfx.peep();
        return true;
      }
      if (p.mode === 'slide' && !p.f.perched) {
        // (on its belly just now: it answers, and does it as soon as it is up)
        p.asked = true;
        sfx.peep();
        return true;
      }
      if (p.f.perched || p.mode === 'flap') return false;
      if (p === bowler) return !game && bowl();
      if (p === giver) {
        if (where === 'hands' || far(p.f, girl) > 7) return false;
        if (where === 'ground') where = null;
        if (gifts) size = gifts % 3;
        set(p, 'dig');
        p.f.walking = false;
        return true;
      }
      if (p === shadow) {
        if (S.playing() || S.riding() || far(p.f, girl) > 8) return false;
        set(p, 'follow');
        p.time = 0;
        p.stood = 0;
        p.caught = 0;
        p.lead = null;
        p.f.hopV = 1.4;
        sfx.peep();
        return true;
      }
      return climb(p === mother);
    },
    /** she picked it up, or put it somewhere */
    drop(p) {
      p.asked = false;
      if (p.joke) done(p);
      if (p === bowler) endGame();
    },
    /** its drawing now, or null: its own ways' */
    frame: p => (p.joke ? (p.glance ? 0 : p.pose) : null),
    state: () => ({
      game: game?.phase || null,
      pins: game?.pins.length || 0,
      strikes,
      pebble: where,
      size,
      gifts,
      follows: shadow.joke === 'follow',
      stops,
      caught,
      ride: ride && ride.phase + (ride.mum ? ' mother' : ' girl'),
      rides,
      jokes: flock.map(p => p.joke)
    }),
    busy: p => !!p.joke,
    /** a close look at one of them is on: the others stay where they are, out of the front of the picture */
    looking: () =>
      !!game || (!!ride && (ride.mum || ride.t < 2)) || ['dig', 'bring', 'offer', 'proud'].includes(giver.joke),
    step({ dt, tick }) {
      if (game) stepGame(dt);
      for (const p of flock)
        if (p.asked && p.mode !== 'slide') {
          p.asked = false;
          if (!p.joke && !p.inside && S.gear.santaQuest !== 'search') api.tap(p);
        }
      makeRoom();
      for (const p of flock) {
        if (!p.joke || p.f.perched) continue;
        p.t += dt;
        if (p === giver && p.joke !== 'pin' && p.joke !== 'home') stepGift(p, dt);
        else if (p.joke === 'proud') stepGift(p, dt);
        else if (p.joke === 'follow') stepShadow(p, dt, tick);
        else if (p.joke === 'home' && goHome(p, dt)) done(p);
      }
      if (ride) stepRide(dt, tick || 0);
      stepStone(dt);
    }
  };
  return api;
}
