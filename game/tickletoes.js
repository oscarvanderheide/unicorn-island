// The broad rock at the end of the village's stepping stones: her feet in the sea, and small fish that come and nibble her toes.
//   before     a few little fish swim round before the rock's low step; when she is near one leaps, so that she sees them
//   sits down  a tap on the fish or on the step, or simply walking on over the rock's edge
//   sits still the fish come to her toes, one after the other, and it tickles. Still for longer, and the small ones make room: a big
//              one comes up out of the deep and gives her toes one kiss. Up go her feet, and all the fish leap at once
//   kicks      a tap on her or on the water: a splash, and they are off. They come back, and each time one more dares to
// The fish swim just behind one wave of the paper sea (S.seaCrest), so its card hides their bellies: a back and a head come by, one behind
// the other and all the same way, and dip under at the end. Back they go under water, unseen: so they never swim through each other. Never in front of a wave: there they seem to hang over the water.
// The stick towards the sea is a kick too; any other way, and she stands on the rock again. A tap on the rock, a stone or the shore
// stands her up and walks her there.
// A rough tap on a stone, the rock or the water round it takes her there (tap(), asked by the set); once she is out on the stones, a
// tap on a stone is just a step.
import { THREE } from './kit.js';
import { kidPoints } from './kids.js';
import { fish as drawFish } from './people.js';

const DROPS = ['#cfeaf0', '#f6efe2', '#9ccfda'],
  COLORS = [
    ['#d9824a', '#f2a968', '#fbe3b8'],
    ['#6f9bc0', '#9cc3db', '#e3eff3'],
    ['#d0a03a', '#f0cb62', '#fbf0c4'],
    ['#c96f86', '#eda0b2', '#fae0e4']
  ],
  BIG = ['#4f8a8b', '#86bdb4', '#e6efd8'],
  WATER = -0.56,
  /** how long she sits still before the big one comes, and how long that takes */
  STILL = 8.5,
  KISS = 2.6,
  clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  soft = k => ((k = clamp(k, 0, 1)), k * k * (3 - 2 * k)),
  mix = (a, b, k) => a + (b - a) * k,
  card = col => ({ w: 106, h: 62, draw: g => drawFish(g, 55, 33, 1.08, 0, col), frames: 1 });

/** o (the set's own measure): { rim: [x, z] of the step's western edge, where she sits, y: its top, back: [x, z, y] where she stands up again on the rock,
 *  stones: [x, z, how wide, how deep] from the shore outward, the last the broad rock } */
export function tickleToes(S, { rim, y, back, stones }) {
  const { girl, sfx } = S,
    [rx, rz] = S.at(rim),
    [bx, bz] = S.at(back),
    by = back[2],
    // (the wave they swim behind, and what splashes, before it)
    WAVE = S.seaCrest(rx - 0.5, rz)?.z ?? rz + 0.1,
    SEA = WAVE + 0.05,
    crest = x => S.seaCrest(x, WAVE)?.y ?? WATER,
    // where they come up when nobody sits there, how long the stretch is, and how many seconds they take for it
    FAR = rx - 2.8,
    LONG = 3.1,
    ROUND = 11;
  const school = COLORS.map((col, i) => {
    const f = S.figure('teenvis' + i, { ...card(col), size: i % 2 ? 0.4 : 0.45, thing: true, critter: true });
    f.onTap = () => sitDown();
    // (no shadow on the water behind it: that lifts it out of the sea)
    f.mesh.castShadow = false;
    // (up: how far its middle is above the crest)
    return { f, i, x: FAR, up: -0.34, st: 'swim', t: 0, hop: 0, a: i / COLORS.length, half: f.H / 2, z: WAVE - 0.095 + 0.013 * i };
  });
  // two more beside the stepping stones, in the picture already from the shore: they say that fish live here
  // [from x, to x, z] (the set's measure), each along one wave
  const scouts = [
    [-20.9, -19.2, 15.4],
    [-21.6, -20.0, 15.9]
  ].map(([x0, x1, z], i) => {
    const f = S.figure('stapvis' + i, { ...card(COLORS[(i + 2) % COLORS.length]), size: 0.42, thing: true, critter: true });
    f.onTap = () => sitDown();
    f.mesh.castShadow = false;
    const [ax, az] = S.at([x0, z]);
    return { f, x0: ax, x1: S.at([x1, z])[0], az, wave: null, a: i * 0.5, up: -0.36, hop: 0, next: 1 + i * 1.6, half: f.H / 2 };
  });
  /** along its wave with its back out, under at the end, back to the start unseen; a leap now and then while she is near */
  const patrol = (q, dt) => {
    const { f } = q;
    // (its wave, once the sea is there: the sea is built after the set)
    q.wave ??= S.seaCrest(q.x0, q.az)?.z ?? null;
    if (q.wave === null) return void (f.g.visible = false);
    q.a = (q.a + dt / 7) % 1;
    const x = mix(q.x0, q.x1, q.a),
      crestY = S.seaCrest(x, q.wave)?.y ?? WATER,
      deep = q.a > 0.88 || q.a < 0.08;
    q.next -= dt;
    if (near && q.next <= 0 && q.a > 0.2 && q.a < 0.7) {
      q.hop = 1;
      q.next = 3 + Math.random() * 3;
    }
    q.up += ((deep ? -0.36 : (near ? 0.07 : 0.02) + Math.sin(t * 2.6 + q.a * 9) * 0.035) - q.up) * (1 - Math.exp(-dt * 5));
    let up = q.up,
      tilt = 0;
    if (q.hop > 0) {
      q.hop = Math.max(0, q.hop - dt / 0.8);
      const k = 1 - q.hop;
      up += Math.sin(k * Math.PI) * 0.55;
      tilt = 0.9 - 1.8 * k;
      if (!q.hop) S.confetti(x, crestY + 0.05, q.wave + 0.05, DROPS, 5, S.circleGeo, 1.3);
    }
    f.face = 1;
    f.g.visible = up > -0.27;
    f.x = x;
    f.z = q.wave - 0.095;
    f.floatY = f.y = crestY + up - q.half;
    f.tilt = tilt;
  };
  // whose turn it is at her toes: the first one nibbles, the others wait behind it
  const order = school.map(q => q.i);
  const big = S.figure('teenvis-groot', { ...card(BIG), size: 0.66, thing: true, critter: true });
  big.mesh.castShadow = false;
  big.g.visible = false;
  let mode = null,
    t = 0,
    still = 0,
    crowd = 2,
    kick = 0,
    tickle = 0,
    nextTickle = 0,
    turnIn = 0,
    kiss = null,
    leapIn = 4,
    near = false,
    from = [0, 0, 0],
    bump = 0,
    held = false,
    then = null,
    onward = null;
  const COUNT = { sits: 0, kicks: 0, tickles: 0, kisses: 0 };

  /* ---- where a finger means the fish ---- */
  const PATH = stones.map(([x, z]) => S.at([x, z])),
    [mx, mz] = PATH.at(-1),
    // (the sand's edge: nearer the land than this is a tap on the shore)
    SHORE = S.at([0, 14.0])[1];
  /** how far (x, z) is from the row of stepping stones */
  const fromRow = (x, z) =>
    Math.min(
      ...PATH.slice(1).map(([bx2, bz2], i) => {
        const [ax, az] = PATH[i],
          dx = bx2 - ax,
          dz = bz2 - az,
          k = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1);
        return Math.hypot(x - ax - dx * k, z - az - dz * k);
      })
    );
  /** the broad rock, its step and the water round it, where the fish swim: wider to the west, where they are */
  const onRock = (x, z) => ((x - mx) / (x < mx ? 3.6 : 1.6)) ** 2 + ((z - mz) / (z < mz ? 1.15 : 1.9)) ** 2 < 1;
  const onStones = (x, z) => z > SHORE && fromRow(x, z) < 0.85;
  /** she is out on the stones or the rock: there a tap on a stone is a step, back to the shore */
  const outThere = () =>
    Math.abs((girl.y || 0) - by) < 0.5 &&
    ((girl.z > SHORE && fromRow(girl.x, girl.z) < 0.6) || Math.hypot(girl.x - bx, girl.z - bz) < 1.3);

  /** her drawing with the spot she sits on at (px, py) */
  const seat = (pose, px, py, lean = 0) => {
    const u = girl.H / girl.h,
      p = kidPoints(girl.kid, 'side', pose).bar;
    girl.view = 'side';
    girl.face = -1;
    girl.sink = (girl.h - p[1]) * u;
    girl.pose.position.x = (p[0] / girl.w - 0.5) * girl.W;
    girl.x = px;
    girl.z = rz;
    girl.floatY = girl.y = y;
    girl.lift = py - y;
    girl.lean = lean;
    girl.walking = false;
    if (girl.poseName !== pose) {
      girl.poseName = pose;
      girl.drawNow();
    }
    girl.pose.position.y = -girl.sink;
  };
  const let_go = () => {
    girl.sink = girl.lean = girl.lift = 0;
    girl.pose.position.x = 0;
    girl.floatY = undefined;
    girl.poseName = null;
    girl.asleep = false;
    girl.eyes = 'open';
    girl.drawNow();
  };
  /** her toes, in the world */
  const toes = () => {
    const u = girl.H / girl.h,
      p = kidPoints(girl.kid, 'side', 'rekZ'),
      foot = p.foot;
    return [rx - (foot[0] - p.bar[0]) * u, y - (foot[1] - p.bar[1]) * u];
  };
  const splash = (x, n, hard) => {
    S.confetti(x, crest(x) + 0.05, SEA, DROPS, n, S.circleGeo, hard);
    sfx.splash(clamp(hard / 5, 0.2, 0.6));
  };
  const flee = () => {
    for (const q of school) {
      if (q.st === 'away') continue;
      Object.assign(q, { st: 'flee', t: 0, x0: q.x, up0: q.up });
    }
  };
  const splashing = () => {
    // (not while the big one comes for its kiss; as it goes down again she may)
    if (mode !== 'sit' || kick > 0.25 || (kiss && kiss.t < 1.7)) return;
    COUNT.kicks++;
    kick = 0.62;
    still = 0;
    tickle = 0;
    crowd = Math.min(COLORS.length, crowd + 1);
    splash(toes()[0] - 0.1, 16, 2.8);
    flee();
  };
  const stand = () => {
    mode = 'off';
    t = 0;
    let_go();
    girl.floatY = girl.y = y;
    sfx.hop();
  };
  const toy = {
    rest: true,
    look: [rx + 0.1, rz],
    get off() {
      return mode === 'sit' && !kiss ? stand : null;
    },
    tip: {},
    touch(d, cx, cy) {
      if (mode !== 'sit') return true;
      const p = S.groundAt(cx, cy);
      // (on her, or on the water before her)
      if (d < 44 || (p && p[0] < rx + 0.1 && (onRock(p[0], p[1]) || Math.hypot(p[0] - rx, p[1] - rz) < 3.2))) {
        splashing();
        return true;
      }
      // (anywhere else: up, and off to there; not while the big one kisses her toes)
      if (!p || kiss) return false;
      stand();
      then = p;
      return true;
    },
    step(dt, inp) {
      t += dt;
      if (mode === 'on') {
        // from the rock down onto its step, in one low hop
        const k = Math.min(1, t / 0.42);
        girl.poseName = null;
        if (k < 0.6) {
          girl.face = -1;
          girl.view = 'side';
          girl.floatY = girl.y = y;
          girl.x = mix(from[0], rx + 0.12, k);
          girl.z = mix(from[1], rz, k);
          girl.lift = mix(from[2] - y, 0, k) + Math.sin(k * Math.PI) * 0.3;
        } else seat('rekZ', mix(from[0], rx, soft(k)), y + (1 - k) * 0.3);
        if (k >= 1) {
          mode = 'sit';
          still = kick = tickle = 0;
          nextTickle = 0;
          COUNT.sits++;
          sfx.splash(0.25);
          S.confetti(toes()[0], crest(toes()[0]) + 0.05, SEA, DROPS, 7, S.circleGeo, 1.6);
        }
        return;
      }
      if (mode === 'sit') {
        if (inp.act) splashing();
        else if (!inp.x && !inp.y) held = false;
        else if (held) {
          // (the stick that walked her over the edge is still down: only a new push counts)
        } else if (inp.x < -0.5) splashing();
        else if (!kiss) {
          stand();
          return;
        }
        still += dt;
        kick = Math.max(0, kick - dt);
        tickle = Math.max(0, tickle - dt);
        // her feet: hanging still, kicking by turns, or drawn up from the tickling
        const beat = Math.floor(t * 9) % 2,
          up = kiss && kiss.t > 1.25 && kick <= 0,
          pose = up ? 'rekZ3' : kick > 0 ? (beat ? 'rekZ1' : 'rekZ2') : tickle > 0 ? (beat ? 'rekZ2' : 'rekZ') : 'rekZ',
          laughs = up || tickle > 0;
        // (laughing with her eyes shut: paper.js opens them again on every tick unless she is `asleep`)
        if (!!girl.asleep !== laughs) {
          girl.asleep = laughs;
          girl.eyes = laughs ? 'shut' : 'open';
          girl.poseName = null;
        }
        seat(pose, rx, y, up ? 0.16 : tickle > 0 ? Math.sin(t * 24) * 0.025 : 0);
        return;
      }
      if (mode === 'off') {
        const k = Math.min(1, t / 0.36);
        girl.x = mix(rx + 0.1, bx, k);
        girl.z = mix(rz, bz, k);
        girl.y = girl.floatY = y;
        girl.lift = mix(0, by - y, k) + Math.sin(k * Math.PI) * 0.28;
        if (k >= 1) {
          girl.lift = 0;
          girl.floatY = undefined;
          girl.y = by;
          mode = null;
          S.stopPlay();
          // (from the set's own step: a walk begun in here the stage throws away as the play ends)
          onward = then;
          then = null;
        }
      }
    }
  };
  const sit = () => {
    if (S.playing() || S.flying()) return;
    from = [girl.x, girl.z, by];
    mode = 'on';
    held = true;
    then = null;
    t = 0;
    S.play(toy);
  };
  function sitDown() {
    if (mode === 'sit') return splashing();
    if (S.playing() || S.flying()) return;
    S.walkThen(bx, bz, sit, 0.5);
  }
  // (a finger needs more than small fish: the step and the water before it)
  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(2.0, 0.5, 0.7),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })
  );
  pad.position.set(rim[0] - 0.55, y - 0.05, rim[1]);
  pad.userData.live = pad.userData.walkIn = true;
  S.root.add(pad);
  S.tap(pad, sitDown);

  /** one fish, one frame */
  const swim = (q, dt, foot) => {
    const { f, i } = q,
      was = q.up;
    q.t += dt;
    // (its place in the row goes on whatever it does, so no two ever end up in the same one)
    q.a = (q.a + dt / ROUND) % 1;
    let tilt = null;
    if (q.hop > 0) {
      // a leap, nose first out and nose first in
      q.hop = Math.max(0, q.hop - dt / 0.8);
      const k = 1 - q.hop;
      f.face = q.way;
      q.x += q.way * dt * 0.7;
      q.up = Math.sin(k * Math.PI) * (q.high + 0.3) - 0.3;
      tilt = q.way * (0.9 - 1.8 * k);
      if (!q.hop) {
        splash(q.x, 5, 1.3);
        q.st = 'back';
        q.t = 0;
      }
    } else if (q.st === 'flee') {
      // (round and under, all at once)
      const k = q.t / 0.5;
      f.face = -1;
      q.x = q.x0 - 1.5 * soft(k) - i * 0.08 * k;
      q.up = mix(q.up0, -0.34, soft(k * 1.3));
      if (k >= 1) Object.assign(q, { st: 'away', t: 0 });
    } else if (q.st === 'away') {
      q.up = -0.34;
      if (q.t > 1.0 + i * 0.35) Object.assign(q, { st: 'back', t: 0, x: FAR + 1 });
    } else {
      const place = order.indexOf(i),
        eats = mode === 'sit' && place < crowd && still > 0.8 + place * 0.6 && !kiss;
      q.at = false;
      if (eats) {
        // to its place before her toes: under water on the way there, then its head comes up
        const to = foot[0] - 0.25 - place * 0.52,
          gap = to - q.x,
          there = Math.abs(gap) < 0.12,
          nib = place ? 0 : Math.max(0, Math.sin(q.t * 9));
        if (Math.abs(gap) > 0.25) f.face = Math.sign(gap);
        else f.face = 1;
        q.x += clamp(gap * (1 - Math.exp(-dt * 4)), -dt * 1.6, dt * 1.6) + (there ? nib * dt * 0.25 : 0);
        q.up += ((there ? 0.0 + nib * 0.05 + Math.sin(q.t * 2.2 + i) * 0.03 : -0.3) - q.up) * (1 - Math.exp(-dt * 5));
        if (there) tilt = place ? 0.12 : 0.3 + nib * 0.12;
        q.at = there && q.up > -0.12;
      } else {
        // along the wave with its back out, each its own stretch behind the one before; under at the end, and up again at the start
        // (further out while she sits there: the water before her toes is for whoever's turn it is)
        const to = FAR - (mode === 'sit' ? 2.1 : 0) + q.a * LONG,
          gap = to - q.x,
          deep = Math.abs(gap) > 0.35 || q.a > 0.9 || q.a < 0.04;
        // (far from its place, from her toes or from the other end: there under water)
        if (q.up < -0.3 && Math.abs(gap) > 0.35) q.x = to;
        else q.x += clamp(gap * (1 - Math.exp(-dt * 3)), -dt * 0.9, dt * 0.9);
        q.up += ((deep ? -0.36 : (near ? 0.07 : 0.02) + Math.sin(q.t * 2.6 + i * 2) * 0.035) - q.up) * (1 - Math.exp(-dt * 5));
        if (q.up < -0.25) f.face = 1;
      }
    }
    // (nose up as it comes up, down as it goes under)
    q.tip = (q.tip || 0) + (clamp(((q.up - was) / Math.max(dt, 0.004)) * 0.7, -0.6, 0.6) - (q.tip || 0)) * Math.min(1, dt * 8);
    f.g.visible = q.up > -0.27;
    f.x = q.x;
    f.z = q.z;
    f.floatY = f.y = crest(q.x) + q.up - q.half;
    f.tilt = tilt ?? f.face * q.tip;
  };
  const jump = (q, high) => Object.assign(q, { hop: 1, high, way: q.f.face || 1, at: false });

  return {
    sitDown,
    /** a tap on the ground or the water (the world's measure): true if it meant the fish */
    tap(x, z) {
      if (S.playing() || S.flying()) return false;
      // (out there, a stone under the finger is a step, also where it lies close to the rock)
      const out = outThere();
      if (out && PATH.slice(0, -1).some(([px, pz]) => Math.hypot(x - px, z - pz) < 0.55)) return false;
      if (!(onRock(x, z) || (onStones(x, z) && !out))) return false;
      sitDown();
      return true;
    },
    state: () => ({
      mode,
      ...COUNT,
      still: +still.toFixed(1),
      crowd,
      at: school.filter(q => q.at).length,
      big: !!kiss,
      laughs: !!girl.asleep,
      toes: toes(),
      crest: [WAVE, crest(toes()[0])],
      ups: school.map(q => +q.up.toFixed(2))
    }),
    step({ dt }) {
      dt = Math.min(dt, 0.05);
      if (onward && !S.playing()) {
        S.walkThen(onward[0], onward[1], () => {});
        onward = null;
      }
      // (taken off it by something else)
      if (mode && S.playing() !== toy) {
        let_go();
        mode = null;
        kiss = null;
        big.g.visible = false;
      }
      // (her unicorn keeps to the middle of the rock meanwhile, also when she rode here: else it stands where she gets up again)
      const u = S.uni;
      if (mode && u && !u.lift && !u.away && Math.hypot(u.x - bx, u.z - bz) < 1.6) {
        const far = bx + 1.0 - u.x;
        if (far < 0.25 || mode === 'sit') u.stay = 2;
        if (mode === 'sit' && far > 0.05) {
          u.x += Math.min(far, dt * 1.1);
          u.z += (bz - 0.15 - u.z) * Math.min(1, dt * 2);
          u.face = 1;
          u.walking = true;
        } else if (mode === 'sit') {
          u.face = -1;
          u.walking = false;
        }
      }
      const foot = toes();
      for (const q of school) swim(q, dt, foot);
      for (const q of scouts) patrol(q, dt);
      if (mode === 'sit') {
        if (!kiss && kick <= 0) {
          nextTickle -= dt;
          if (nextTickle <= 0 && school[order[0]].at) {
            COUNT.tickles++;
            tickle = 0.8;
            nextTickle = 2.3;
            turnIn = 1.0;
            sfx.giggle();
          }
          // (it has had its turn: under, and to the back of the row)
          if (turnIn > 0 && (turnIn -= dt) <= 0) order.splice(crowd - 1, 0, order.shift());
          if (still > STILL) {
            kiss = { t: 0 };
            tickle = 0;
          }
        }
      } else {
        // one leaps now and then when she is about
        const d = Math.hypot(girl.x - rx, girl.z - rz);
        // (as she comes near, one leaps at once)
        if (!near && d < 7) leapIn = Math.min(leapIn, 0.2);
        near = d < 7;
        leapIn -= dt;
        if (leapIn < 0 && !mode) {
          leapIn = 2.5 + Math.random() * 3;
          const q = school[Math.floor(Math.random() * 3)];
          if (d < 9 && !S.playing() && q.st !== 'away') {
            jump(q, 0.5);
            if (d < 5) sfx.splash(0.12);
          }
        }
        // walking on over the edge of the rock: she sits down
        const p = S.pushing(),
          on =
            !S.playing() &&
            !S.flying() &&
            Math.abs((girl.y || 0) - by) < 0.1 &&
            Math.hypot(girl.x - bx, girl.z - bz) < 0.6 &&
            p[0] < -0.6;
        bump = on ? bump + dt : 0;
        if (bump > 0.25) {
          bump = 0;
          sit();
        }
      }
      if (kiss) {
        // the big one: up from below on the left, slowly to her toes, a kiss, and down again
        kiss.t += dt;
        const k = kiss.t,
          come = soft(k / 1.2),
          go = soft((k - 1.45) / 0.9);
        big.g.visible = true;
        big.face = go > 0.15 ? -1 : 1;
        big.x = mix(foot[0] - 1.7, foot[0] - 0.46, come) - go * 1.4;
        big.z = WAVE - 0.03;
        big.floatY = big.y = crest(big.x) + mix(-0.45, 0.1, come) - go * 0.6 - big.H / 2;
        big.tilt = go > 0.15 ? 0.3 * go : 0.25 * (1 - come);
        if (k > 1.25 && !kiss.done) {
          kiss.done = true;
          COUNT.kisses++;
          sfx.pop();
          sfx.giggle();
          S.confetti(foot[0], y + 0.12, SEA, ['#f4a6c4', '#e98f8f'], 5, S.heartGeo, 1.8);
          splash(foot[0] - 0.3, 14, 2.6);
          school.forEach((q, i) => q.st !== 'away' && jump(q, 0.55 + (i % 3) * 0.16));
        }
        if (k > KISS) {
          kiss = null;
          still = 0;
          nextTickle = 1.5;
          big.g.visible = false;
        }
      }
    }
  };
}
