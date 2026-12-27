// The broad rock at the end of the village's stepping stones: her feet in the sea, and small fish that come and nibble her toes.
//   before     a few little fish swim round before the rock's low step; when she is near one leaps, so that she sees them
//   sits down  a tap on the fish or on the step, or simply walking on over the rock's edge
//   sits still the fish come to her toes, one after the other, and it tickles. Still for longer, and the small ones make room: a big
//              one comes up out of the deep and gives her toes one kiss. Up go her feet, and all the fish leap at once
//   kicks      a tap on her or on the water: a splash, and they are off. They come back, and each time one more dares to
// The stick towards the sea is a kick too; any other way, or a tap beside her, and she stands on the rock again.
import { THREE } from './kit.js';
import { kidPoints } from './kids.js';
import { fish as drawFish } from './people.js';

const DROPS = ['#cfeaf0', '#f6efe2', '#9ccfda'],
  COLORS = [
    ['#d9824a', '#f2a968', '#fbe3b8'],
    ['#6f9bc0', '#9cc3db', '#e3eff3'],
    ['#d0a03a', '#f0cb62', '#fbf0c4'],
    ['#c96f86', '#eda0b2', '#fae0e4'],
    ['#6f9bc0', '#9cc3db', '#e3eff3'],
    ['#d9824a', '#f2a968', '#fbe3b8']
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

/** o (the set's own measure): { rim: [x, z] of the step's western edge, where she sits, y: its top, back: [x, z, y] where she stands up again on the rock } */
export function tickleToes(S, { rim, y, back }) {
  const { girl, sfx } = S,
    [rx, rz] = S.at(rim),
    [bx, bz] = S.at(back),
    by = back[2],
    SEA = rz + 0.06,
    // where they swim when nobody sits there
    POND = [rx - 0.75, WATER];
  const school = COLORS.map((col, i) => {
    const f = S.figure('teenvis' + i, { ...card(col), size: i % 2 ? 0.23 : 0.26, thing: true, critter: true });
    f.onTap = () => sitDown();
    return { f, i, x: POND[0], y: WATER, st: 'swim', t: 0, hop: 0, a: i * 2.4, z: SEA + 0.03 * i };
  });
  const big = S.figure('teenvis-groot', { ...card(BIG), size: 0.6, thing: true, critter: true });
  big.g.visible = false;
  let mode = null,
    t = 0,
    still = 0,
    crowd = 3,
    kick = 0,
    tickle = 0,
    nextTickle = 0,
    kiss = null,
    leapIn = 4,
    from = [0, 0, 0],
    bump = 0,
    held = false;
  const COUNT = { sits: 0, kicks: 0, tickles: 0, kisses: 0 };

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
    S.confetti(x, WATER + 0.12, SEA + 0.1, DROPS, n, S.circleGeo, hard);
    sfx.splash(clamp(hard / 5, 0.2, 0.6));
  };
  const flee = () => {
    for (const q of school) {
      if (q.st === 'away') continue;
      Object.assign(q, { st: 'flee', t: 0, x0: q.x, y0: q.y });
    }
  };
  const splashing = () => {
    if (mode !== 'sit' || kick > 0.25 || kiss) return;
    COUNT.kicks++;
    kick = 0.62;
    still = 0;
    tickle = 0;
    crowd = Math.min(COLORS.length, crowd + 1);
    splash(toes()[0] - 0.1, 16, 2.8);
    flee();
  };
  const toy = {
    rest: true,
    look: [rx + 0.1, rz],
    touch(d, cx, cy) {
      if (mode !== 'sit') return true;
      const p = S.groundAt(cx, cy);
      // (on her, or on the water before her)
      if (d < 44 || (p && p[0] < rx + 0.1 && Math.hypot(p[0] - rx, p[1] - rz) < 3.2)) {
        splashing();
        return true;
      }
      return false;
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
          S.confetti(toes()[0], WATER + 0.1, SEA + 0.1, DROPS, 7, S.circleGeo, 1.6);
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
          mode = 'off';
          t = 0;
          let_go();
          girl.floatY = girl.y = y;
          sfx.hop();
          return;
        }
        still += dt;
        kick = Math.max(0, kick - dt);
        tickle = Math.max(0, tickle - dt);
        // her feet: hanging still, kicking by turns, or drawn up from the tickling
        const beat = Math.floor(t * 9) % 2,
          up = kiss && kiss.t > 1.25,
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
        }
      }
    }
  };
  const sit = () => {
    if (S.playing() || S.flying()) return;
    from = [girl.x, girl.z, by];
    mode = 'on';
    held = true;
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
    const { f, i } = q;
    q.t += dt;
    let tilt = 0;
    if (q.hop > 0) {
      // a leap, nose first out and nose first in
      q.hop = Math.max(0, q.hop - dt / 0.75);
      const k = 1 - q.hop;
      f.face = q.way;
      q.x += q.way * dt * 0.7;
      q.y = WATER + Math.sin(k * Math.PI) * q.high;
      tilt = q.way * (0.8 - 1.6 * k);
      if (!q.hop) {
        splash(q.x, 4, 1.3);
        q.st = 'back';
        q.t = 0;
      }
    } else if (q.st === 'flee') {
      const k = q.t / 0.5;
      f.face = -1;
      q.x = q.x0 - 1.7 * soft(k) - i * 0.08 * k;
      q.y = mix(q.y0, WATER - 0.05, k) - Math.max(0, k - 0.6) * 0.9;
      if (k >= 1) Object.assign(q, { st: 'away', t: 0 });
    } else if (q.st === 'away') {
      if (q.t > 1.0 + i * 0.35) Object.assign(q, { st: 'back', t: 0, x: POND[0] - 1.2 });
    } else {
      // (to her toes, each at a place of its own round them; without her in a slow round)
      const eats = mode === 'sit' && i < crowd && still > 0.8 + i * 0.75 && !kiss,
        wide = kiss ? 1.25 : 0,
        [dx, dy] = [
          [-0.2, -0.03],
          [-0.31, -0.13],
          [-0.33, 0.06],
          [-0.52, -0.05],
          [-0.6, -0.17],
          [-0.62, 0.07]
        ][i],
        a = q.a + q.t * 0.7,
        to = eats
          ? [foot[0] + dx + 0.045 * Math.max(0, Math.sin(q.t * 9 + i * 2)), foot[1] + dy]
          : [POND[0] - wide + Math.cos(a) * 0.52 - (i > 2 ? 0.35 : 0), WATER + Math.sin(a) * 0.07 + (i % 3) * 0.035],
        gap = to[0] - q.x,
        k = 1 - Math.exp(-dt * (eats ? 3.2 : 2.2));
      if (Math.abs(gap) > 0.07) f.face = Math.sign(gap);
      else if (eats) f.face = 1;
      q.x += gap * k;
      q.y += (to[1] - q.y) * k;
      q.at = eats && Math.abs(gap) < 0.1;
      if (!eats) q.at = false;
      tilt = Math.sin(q.t * 6 + i) * 0.06;
    }
    f.g.visible = q.st !== 'away';
    f.x = q.x;
    f.z = q.z;
    f.floatY = f.y = q.y - 0.13;
    f.tilt = tilt;
  };
  const jump = (q, high) => Object.assign(q, { hop: 1, high, way: q.f.face || 1, at: false });

  return {
    sitDown,
    state: () => ({
      mode,
      ...COUNT,
      still: +still.toFixed(1),
      crowd,
      at: school.filter(q => q.at).length,
      big: !!kiss,
      laughs: !!girl.asleep,
      toes: toes()
    }),
    step({ dt }) {
      dt = Math.min(dt, 0.05);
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
      if (mode === 'sit') {
        if (!kiss && kick <= 0) {
          nextTickle -= dt;
          if (nextTickle <= 0 && school.some(q => q.at)) {
            COUNT.tickles++;
            tickle = 0.8;
            nextTickle = 2.6;
            sfx.giggle();
          }
          if (still > STILL) {
            kiss = { t: 0 };
            tickle = 0;
          }
        }
      } else {
        // one leaps now and then when she is about
        const d = Math.hypot(girl.x - rx, girl.z - rz);
        leapIn -= dt;
        if (leapIn < 0 && !mode) {
          leapIn = 3.5 + Math.random() * 4;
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
        big.x = mix(foot[0] - 1.7, foot[0] - 0.53, come) - go * 1.4;
        big.z = SEA + 0.22;
        big.floatY = big.y = mix(WATER - 0.95, foot[1] - 0.31, come) - go * 0.8;
        big.tilt = go > 0.15 ? 0.3 * go : 0.25 * (1 - come);
        if (k > 1.25 && !kiss.done) {
          kiss.done = true;
          COUNT.kisses++;
          sfx.pop();
          sfx.giggle();
          S.confetti(foot[0], y + 0.12, SEA + 0.25, ['#f4a6c4', '#e98f8f'], 5, S.heartGeo, 1.8);
          splash(foot[0] - 0.2, 14, 2.6);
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
