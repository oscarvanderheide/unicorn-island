// The folding cake on the candy island's square, and the gummy bear who hides beside it (docs/islands/regenboog-party-plan.md,
// step 2 "The square"). The cake (lanterncake.js) lies flat on its foot, the lost star stuck in a dollop of icing on top.
//   the joke    a tap on the star or the cake: she goes to it and reaches. FWOOP, it shoots up, star and all, wobbles, and
//               sinks back with a sigh. As often as she likes; while it is going up and down a tap does nothing. A finger
//               pulling it up stretches and bends it like the paper lantern it is, and it springs back
//   the bear    huge, behind a lollipop far too thin. While she looks or walks his way he stands still with his eyes shut;
//               when she goes on he peeks out after her. After the first joke he giggles. A tap on him, or walking up to
//               him, and he is found: up go his arms, and he thinks of the star. Another tap and he lifts them onto the cake
//   up, down    a plain stand-in until the plan's step 3 (the high point) is built: the cake opens a layer at a time under
//               the girls and the baby, mamafly.js plays its film on top, and it folds up again under them
import { THREE, paper, slab, card, circlePts, whiteEdge } from './kit.js';
import { lanternCake } from './lanterncake.js';
import { GOMBEER } from './gummy.js';
import { LOLLY } from './sweetcards.js';
import { STAR } from './loststar.js';
import { bubbleOver } from './bubble.js';
import { come as sisterCome, run as goTo, home as sisterHome, mine as sisterMine } from './sister.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  mix = (a, b, k) => a + (b - a) * k,
  ease = k => ((k = clamp(k, 0, 1)), k * k * (3 - 2 * k));
// how big it is: as a joke on its foot, and as the cake they stand on (its layers then as high as the old cake's)
const SMALL = 0.276,
  BIG = 0.69,
  FOOT = 0.43,
  FOLDING = 2.95, // the joke, from the tap till it lies flat again
  LAYER = 1.75; // from one layer to the next on the way up
// the bear's drawings (gummy.js): eyes shut tight, looking, arms up
const SHUT = 8,
  LOOKS = 0,
  GLAD = 1;

/** x, z: the cake's middle; bear: [x, z] where he stands (the set's measure, on the ground at 0). mama(): mamafly.js */
export function foldingCake(S, x, z, bearAt, mama) {
  const { girl, sfx, root, gear } = S,
    me = {},
    [cx, cz] = S.at([x, z]),
    [bx, bz] = S.at(bearAt);
  const uni = () => (S.uni && !S.uni.away ? S.uni : null),
    sis = () => (sisterMine(S, me) ? S.zus() : null);

  /* ---------------- what is drawn ---------------- */
  const cake = lanternCake(),
    TOP = 0.035 + BIG * cake.height([1, 1, 1, 1]),
    R = 1.9 * BIG;
  cake.g.position.set(x, 0, z);
  // (it has a solid of its own, below, that grows with it)
  cake.g.userData.live = cake.g.userData.walkIn = true;
  root.add(cake.g);
  const foot = new THREE.Group();
  foot.userData.live = foot.userData.walkIn = true;
  foot.position.set(x, 0, z);
  for (const a of [0, Math.PI / 2]) {
    const leg = card(
      [
        [-0.6, 0],
        [0.6, 0],
        [0.34, FOOT],
        [-0.34, FOOT]
      ],
      0.05,
      paper('#fbf5ea'),
      whiteEdge
    );
    leg.rotation.y = a;
    foot.add(leg);
  }
  foot.add(slab(circlePts(1.19, 4, 50), FOOT + 0.035, 0.045, paper('#fbf5ea'), whiteEdge));
  root.add(foot);
  // the dollop of icing the star is stuck in, there without it too (it glows a little by itself, or its steps go grey in their own shade)
  const dollop = new THREE.Group(),
    cream = new THREE.MeshLambertMaterial({ color: '#fffaf2', emissive: '#fff0dc', emissiveIntensity: 0.45 });
  dollop.userData.live = dollop.userData.walkIn = true;
  for (const [r, y] of [
    [0.46, 0.1],
    [0.4, 0.18],
    [0.33, 0.27],
    [0.25, 0.36],
    [0.16, 0.45],
    [0.08, 0.53]
  ])
    dollop.add(slab(circlePts(r, 8, 24), y, 0.1, cream, cream));
  root.add(dollop);

  // (they stand on it: `of`)
  const solid = S.solid({ x, z, r: 0.95, of: ['girl', 'zus', 'unicorn'] }),
    // (the top she stands on, only while the cake stands tall)
    floor = S.floor(
      TOP,
      circlePts(R, 985, 32).map(([a, b]) => [a + x, b + z])
    );
  floor.off = true;

  const bear = S.figure('gombeer', { ...GOMBEER, size: 2.9 }),
    lolly = S.figure('gombeerlolly', { ...LOLLY, frames: 4, still: true, size: 4 });
  bear.x = bx;
  bear.z = bz;
  lolly.x = bx;
  lolly.z = bz + 0.36;
  lolly.thing = true;
  lolly.with = bear;
  bear.setFrame(SHUT);
  S.solid({ x: bearAt[0], z: bearAt[1], r: 0.72, of: ['gombeerlolly'] });
  const wish = bubbleOver(S, 'gedachte-gombeer-ster', STAR, 0, 1.5);

  /* ---------------- how it moves: a spring in every layer ---------------- */
  const ks = [0, 0, 0, 0],
    vs = [0, 0, 0, 0],
    rest = [0, 0, 0, 0];
  let state = 'flat', // 'flat' | 'lift' (going up) | 'up' | 'fold'
    pump = -1, // the joke: seconds since the cake was set off
    grab = null,
    lean = 0,
    vl = 0,
    size = SMALL,
    grown = 0,
    reach = 0,
    jokes = 0,
    time = 0,
    still = false;
  const later = [];
  const wait = (s, f) => later.push({ at: time + s, f });

  const springs = dt => {
    for (let i = 0; i < 4; i++) {
      if (grab) {
        // pulled by hand: every layer takes its share, the top one first
        const want = clamp(grab.k * 4 - (3 - i) * 0.55, 0, 1.12);
        vs[i] = 0;
        ks[i] += (want - ks[i]) * (1 - Math.exp(-16 * dt));
        rest[i] = 0;
        continue;
      }
      // (with them on it a layer opens softer than in the joke)
      const slow = pump > 1.2 || state === 'fold',
        w = slow ? 70 : state === 'lift' ? 26 : 210,
        c = slow ? 15 : state === 'lift' ? 6.5 : 9.5;
      vs[i] += (-w * (ks[i] - rest[i]) - c * vs[i]) * dt;
      ks[i] += vs[i] * dt;
      if (ks[i] < 0) {
        ks[i] = 0;
        vs[i] *= -0.25;
      }
      if (ks[i] > 1.13) {
        ks[i] = 1.13;
        vs[i] *= -0.3;
      }
    }
    if (grab) {
      lean += (grab.lean - lean) * (1 - Math.exp(-14 * dt));
      vl = 0;
    } else {
      vl += (-60 * lean - 3.2 * vl) * dt;
      lean += vl * dt;
    }
    size += (mix(SMALL, BIG, grown) - size) * (1 - Math.exp(-(grown ? 3 : 9) * dt));
  };
  const V = new THREE.Vector3();
  /** a spot on its top as it stands now, `a`, `b` steps from the middle, in the world's measure */
  const onIt = (a, b, up = 0) => V.set(a / size, cake.ice + up / size, b / size).applyMatrix4(cake.top.matrixWorld);
  const pose = () => {
    const s = clamp((size - SMALL) / (BIG - SMALL), 0, 1),
      down = 1 - ease(s * 1.6);
    foot.scale.y = Math.max(0.02, down);
    foot.visible = s < 0.6;
    cake.g.position.y = mix(0.035, FOOT + 0.035, down);
    cake.g.scale.setScalar(size);
    cake.pose(ks, lean);
    cake.g.updateWorldMatrix(true, true);
    const r = mix(0.95, 2.55, s);
    if (Math.abs(solid.r - r) > 0.01) solid.move(x, z, r);
    const [ex, ez] = S.at([0, 0]),
      p = onIt(0, state === 'flat' ? 0 : -0.88 * s);
    dollop.position.set(p.x - ex, p.y, p.z - ez);
    dollop.rotation.z = (lean * 10) / 7;
    dollop.scale.setScalar(0.69 * mix(0.62, 1, s));
  };
  pose();

  /* ---------------- the joke ---------------- */
  const busy = () => state !== 'flat' || pump >= 0 || !!grab || !!S.playing();
  const fwoop = () => {
    if (busy()) return;
    pump = 0;
    reach = 1.05;
    jokes++;
    vl += (Math.random() - 0.5) * 1.6;
    girl.hopV = 2.5;
    girl.view = 'side';
    girl.face = Math.sign(cx - girl.x) || 1;
    sfx.fwoop(1.15);
    const u = uni();
    if (u && Math.hypot(u.x - cx, u.z - cz) < 5) u.hopV = 2.4;
    wait(0.95, () => sfx.sigh());
    if (jokes === 1 || Math.random() < 0.4) wait(FOLDING - 0.4, giggle);
  };
  const reachFor = () => {
    if (state === 'up' && !S.playing()) return mama().again();
    if (busy()) return;
    // (from the side she is on, never in front of it)
    const s = girl.x > cx ? 1 : -1;
    S.walkThen(cx + s * 1.5, cz + 0.55, fwoop, 0.4);
  };
  S.tap(cake.g, reachFor, 'vouwtaart');
  S.tap(foot, reachFor);
  S.tap(dollop, reachFor);
  const pull = {
    start(px, py) {
      if (busy()) return false;
      pull.at = [px, py];
      return true;
    },
    move(px, py) {
      const dx = px - pull.at[0],
        dy = pull.at[1] - py;
      if (!grab && Math.hypot(dx, dy) < 8) return;
      grab = grab || {};
      grab.k = clamp((dy / innerHeight) * 2.3, 0, 1.25);
      grab.lean = clamp((-dx / innerHeight) * 2.6, -1, 1) * (0.25 + 0.75 * Math.min(1, grab.k * 1.4));
      const q = Math.floor(grab.k * 12);
      if (q !== grab.q) sfx.click();
      grab.q = q;
    },
    end() {
      if (!grab) return reachFor();
      const far = grab.k > 0.25;
      grab = null;
      if (far) sfx.boing();
    },
    cancel() {
      grab = null;
    }
  };
  for (const o of [cake.g, foot, dollop]) S.drag(o, pull);

  /* ---------------- the bear ---------------- */
  let found = false,
    bearAway = false,
    shake = 0,
    quiet = 9,
    was = 9,
    away = 0;
  const giggle = () => {
    shake = 1;
    quiet = 11 + Math.random() * 6;
    sfx.giggle();
  };
  // (out from the ear beside the lollipop, or the star in it hung behind that)
  const ear = { x: bx - 0.95, z: bz + 0.4, y: 0 };
  const think = () => gear.star === 'cake' && !wish.on() && wish.show(3.4, ear, 2.5, -1);
  const caught = () => {
    found = true;
    giggle();
    bear.hopV = 2;
    wait(0.9, think);
  };
  const askBear = () => {
    if (S.playing()) return;
    if (bearAway || state !== 'flat') {
      giggle();
      bear.hopV = 1.8;
      return;
    }
    if (!found) return caught();
    // (her baby waits where it fell, or the cake is still busy: he only laughs)
    if (uni()?.waits || pump >= 0 || grab) {
      giggle();
      bear.hopV = 1.6;
      return;
    }
    S.walkThen(bx - 1.55, bz + 0.95, lift, 0.5);
  };
  bear.onTap = lolly.onTap = askBear;
  const stepBear = dt => {
    if (bearAway) {
      shake = Math.max(0, shake - dt * 0.9);
      if (bear.frame !== GLAD) bear.setFrame(GLAD);
      bear.lean += (Math.sin(time * 2) * 0.04 - bear.lean) * Math.min(1, dt * 5);
      bear.lift = 0;
      lolly.lean = 0;
      return;
    }
    const d = Math.hypot(girl.x - bx, girl.z - bz),
      here = S.where() === 'regenboog' && d < 16,
      // (does she come his way, or look at him from near by)
      nears = girl.walking && was - d > dt * 0.35,
      sees = nears || (d < 5 && girl.view === 'side' && Math.sign(bx - girl.x) === girl.face);
    was = d;
    away = sees ? 0 : away + dt;
    shake = Math.max(0, shake - dt * 0.9);
    if (here && !S.playing()) {
      if (!found && d < 2.1) caught();
      // (away a good while: he hides again)
      else if (found && d > 9) found = false;
      quiet -= dt;
      if (quiet < 0 && !found && gear.star === 'cake') giggle();
    }
    const peeks = !found && away > 0.7,
      frame = found ? GLAD : peeks ? LOOKS : SHUT;
    if (bear.frame !== frame) bear.setFrame(frame);
    // (peeking he leans out from behind his lollipop, to the side she is on; found, all the way, to the cake's side)
    const out = found ? 0.17 : peeks ? (girl.x < bx ? 1 : -1) * 0.09 : 0;
    bear.lean += (out - bear.lean) * Math.min(1, dt * 5);
    bear.lift = Math.abs(Math.sin(shake * 18)) * 0.05 * Math.min(1, shake * 3);
    lolly.lean = Math.sin(shake * 24) * 0.045 * shake;
    wish.step(dt);
  };
  bear.lean = 0;

  /* ---------------- up on it, and down again ---------------- */
  // where each stands on its top, in steps from the middle: close together while it is small
  const SEAT = { girl: [-0.4, 0.1], zus: [0.4, 0.06], uni: [0.02, 0.42] },
    seat = who => {
      const k = mix(1, 1.8, clamp((size - SMALL) / (BIG - SMALL), 0, 1));
      return onIt(SEAT[who][0] * k, SEAT[who][1] * k);
    };
  let riders = [],
    t = 0,
    after = null;
  const riding = () => {
    const out = [{ who: 'girl', f: girl }],
      s = S.zus(),
      u = uni();
    if (s && s.out && s.owner && !s.leave) out.push({ who: 'zus', f: s });
    if (u && !u.waits && Math.hypot(u.x - cx, u.z - cz) < (state === 'lift' ? 99 : R)) out.push({ who: 'uni', f: u });
    return out;
  };
  const settle = f => {
    f.walking = f.strolling = false;
    f.poseName = null;
  };
  const put = (f, p, up = 0) => {
    f.x = p.x;
    f.z = p.z;
    f.floatY = f.y = p.y + up;
  };
  /** in an arc from where it was to p, k 0 .. 1 */
  const arc = (q, p, k) => {
    const e = ease(k);
    q.f.x = mix(q.from[0], p.x, e);
    q.f.z = mix(q.from[2], p.z, e);
    q.f.floatY = q.f.y = mix(q.from[1], p.y, k) + Math.sin(k * Math.PI) * 1.05;
  };
  const shot = {
    span: 11,
    tall: 9,
    rise: 0.18,
    riseTall: 0.24,
    ly: 1.0,
    fy: 0,
    fx: 1,
    fz: 1,
    lag: 1,
    min: 3,
    yaw: 0,
    dof: 0.2,
    range: 8
  };
  const heights = [0, 1, 2, 3, 4].map(n => 0.035 + BIG * cake.height([0, 1, 2, 3].map(i => (i < n ? 1 : 0))));
  const upToy = {
    cinema: true,
    look: [cx, cz],
    rate: 1.2,
    shot,
    step(dt) {
      t += dt;
      const u = uni();
      if (u) u.busy = true;
      if (upToy.ph === 'go') {
        // they gather at his feet
        let all = true;
        for (const q of riders) {
          if (!goTo(q.f, ...q.spot, dt, 2.6)) all = false;
          if (q.who === 'uni') q.f.strolling = q.f.walking;
        }
        if (!all && t < 9) return;
        upToy.ph = 'hop';
        t = 0;
        bear.hopV = 2.6;
        for (const q of riders) {
          settle(q.f);
          q.f.view = q.who === 'uni' ? 'side' : 'front';
          q.from = [q.f.x, q.f.y || 0, q.f.z];
        }
        return;
      }
      if (upToy.ph === 'hop') {
        let last = true;
        riders.forEach((q, i) => {
          const k = (t - 0.35 - i * 0.4) / 0.95;
          if (k < 0) return (last = false);
          if (!q.off) sfx.hop();
          q.off = true;
          if (k < 1) last = false;
          arc(q, seat(q.who), Math.min(1, k));
        });
        if (!last) return;
        upToy.ph = 'open';
        upToy.n = 0;
        t = LAYER - 0.9;
        return;
      }
      // a layer at a time, a breath in between; the first two seen from the ground, the last two from beside them
      const n = Math.floor(t / LAYER);
      if (n > upToy.n && upToy.n < 4) {
        rest[upToy.n] = 1;
        upToy.n++;
        grown = 1;
        vl += upToy.n % 2 ? 0.8 : -0.8;
        sfx.fwoop(0.7 + upToy.n * 0.12);
        bear.hopV = 1.8;
        const high = heights[upToy.n];
        if (upToy.n < 3) Object.assign(shot, { span: 13.5, ly: high * 0.55, rise: 0.03, riseTall: 0.06 });
        else Object.assign(shot, { span: 11.5, ly: high - 0.35, rise: 0.16, riseTall: 0.22 });
      }
      const fast = vs[0] + vs[1] + vs[2] + vs[3];
      for (const q of riders) {
        // (a layer that shoots up throws them a little into the air)
        if (fast > 2.5 && !(q.air > 0)) q.va = q.who === 'uni' ? 2.4 : 1.8;
        q.air = Math.max(0, (q.air || 0) + (q.va || 0) * dt);
        q.va = q.air > 0 ? (q.va || 0) - 11 * dt : 0;
        q.sit = () => put(q.f, seat(q.who), q.air);
        q.sit();
        if (q.who !== 'uni') q.f.poseName = t % LAYER < 1 && upToy.n ? 'up' : null;
      }
      if (t > LAYER * 4 + 2) {
        ks.fill(1);
        vs.fill(0);
        lean = vl = 0;
        size = BIG;
        state = 'up';
        pose();
        floor.off = false;
        for (const q of riders) {
          put(q.f, seat(q.who));
          settle(q.f);
          q.sit = null;
          q.f.floatY = undefined;
          q.f.y = TOP;
        }
        S.stopPlay();
        if (!mama().begin()) down(() => sisterHome(S, me, -1));
      }
    }
  };
  function lift() {
    if (busy()) return;
    wish.hide();
    state = 'lift';
    t = 0;
    upToy.ph = 'go';
    grown = 0;
    found = true;
    Object.assign(shot, { span: 11, ly: 1.0, rise: 0.18, riseTall: 0.24 });
    sfx.giggle();
    if (gear.star === 'cake' && !gear.babyFell) mama().evening();
    S.play(upToy);
    sisterCome(S, me, [bx - 0.9, bz + 2.3]);
    riders = riding();
    const SPOT = { girl: [bx - 1.6, bz + 0.95], zus: [bx - 0.6, bz + 1.5], uni: [bx - 2.0, bz + 2.0] };
    for (const q of riders) q.spot = SPOT[q.who];
  }
  // down: a breath up there, then it folds up under them, the top layer first, and they hop off
  const HOLD = 1.9,
    OFF = { girl: [cx - 1.0, cz + 2.5], zus: [cx - 2.0, cz + 2.2], uni: [cx + 0.4, cz + 2.7] };
  const downToy = {
    cinema: true,
    look: [cx - 1.4, cz],
    rate: 1.1,
    shot: { ...shot, span: 17, tall: 14, ly: 2.0, rise: 0.12, riseTall: 0.18 },
    step(dt) {
      t += dt;
      const u = uni();
      // (her baby too, where it fell: it does not come after her girl now)
      if (u) u.busy = true;
      if (downToy.ph === 'fold') {
        const k = t - HOLD;
        for (let i = 0; i < 4; i++) rest[i] = 1 - ease((k - (3 - i) * 0.75) / 1.5);
        grown = 1 - ease((k - 2.4) / 1.8);
        for (const at of [0, 1.4]) if (k >= at && k - dt < at) sfx.sigh();
        for (const q of riders) {
          // (from where each stood, to its place on the small top)
          q.sit = () => put(q.f, onIt(q.at[0], q.at[1]).clone().lerp(seat(q.who), ease(k / 2.2)));
          q.sit();
        }
        if (k < 4.6) return;
        downToy.ph = 'off';
        t = 0;
        downToy.shot.span = 12;
        downToy.shot.ly = 0.9;
        for (const q of riders) {
          q.sit = null;
          q.from = [q.f.x, q.f.y, q.f.z];
        }
        return;
      }
      let last = true;
      riders.forEach((q, i) => {
        const k = clamp((t - 0.2 - i * 0.35) / 0.95, 0, 1),
          [gx, gz] = OFF[q.who];
        if (k < 1) last = false;
        if (k > 0 && !q.off) sfx.hop();
        q.off = k > 0;
        if (k > 0) arc(q, { x: gx, y: S.heightAt(gx, gz) ?? 0, z: gz }, k);
        else put(q.f, seat(q.who));
      });
      if (!last) return;
      for (const q of riders) {
        settle(q.f);
        q.f.floatY = undefined;
      }
      state = 'flat';
      ks.fill(0);
      vs.fill(0);
      grown = 0;
      found = false;
      S.stopPlay();
      after?.();
      after = null;
    }
  };
  // at once tall: after the party it stays so (gear.babyFell), also in a game opened again
  function tall() {
    rest.fill(1);
    ks.fill(1);
    vs.fill(0);
    lean = vl = 0;
    grown = 1;
    size = BIG;
    state = 'up';
    pose();
    floor.off = false;
  }
  /** empty: the girls have left it another way (the train), it folds up by itself */
  function down(then, empty = false) {
    after = then;
    state = 'fold';
    floor.off = true;
    downToy.ph = 'fold';
    t = empty ? HOLD - 0.4 : 0;
    Object.assign(downToy.shot, { span: 17, ly: empty ? 1.2 : 2.0 });
    riders = empty ? [] : riding();
    for (const q of riders) {
      settle(q.f);
      // (the floor under them is gone from now on, and the first step down comes a frame later)
      q.f.floatY = q.f.y;
      q.off = false;
      q.at = [q.f.x - cx, q.f.z - cz];
      q.f.view = 'front';
    }
    S.play(downToy);
  }

  return {
    // what mamafly.js asks of the cake it plays on
    lifts: true,
    tiers: cake.tiers,
    bearHome: [bx, bz],
    /** he is somewhere else (the party): he neither hides nor lifts */
    bearOut(out) {
      bearAway = out;
      found = out;
    },
    top: [cx, TOP, cz],
    TOP,
    // (straight west, to the left of the picture and clear of the party table; Oscar 2026-12-19: not away from the castle)
    leap: Math.PI,
    onTop: (px, pz) => state === 'up' && Math.hypot(px - cx, pz - cz) < R - 0.05,
    starAt() {
      const s = clamp((size - SMALL) / (BIG - SMALL), 0, 1),
        p = onIt(0, state === 'flat' ? 0 : -0.88 * s, 0.17 + 0.1 * s);
      return [p.x, p.y, p.z + 0.02, mix(0.95, 1.5, s), (lean * 10) / 7];
    },
    down,
    tall,
    reachFor,
    bear,
    state: () => ({
      state,
      ph: state === 'lift' ? upToy.ph : state === 'fold' ? downToy.ph : null,
      open: upToy.n || 0,
      joke: pump,
      jokes,
      grabbed: !!grab,
      found,
      thinks: wish.on(),
      frame: bear.frame,
      ks: ks.map(k => +k.toFixed(2)),
      top: +onIt(0, 0).y.toFixed(2),
      riding: state === 'lift' || state === 'fold'
    }),
    step({ dt }) {
      time += dt;
      for (let i = later.length - 1; i >= 0; i--) if (time >= later[i].at) later.splice(i, 1)[0].f();
      {
        const f = mama().star.f;
        if (!f.onTap) S.drag(f.g, pull);
        f.onTap = reachFor;
        // (it goes up with the cake as fast as a paper lantern opens: watch.js)
        f.finger = pump >= 0 || !!grab || state === 'lift' || state === 'fold';
      }
      stepBear(dt);
      // (a game opened again with her on the tall cake: beside it)
      if (state === 'flat' && (gear.babyFell || gear.sawMama) && !S.playing()) tall();
      const inside = state === 'flat' ? 0.9 : state === 'up' ? 2.6 : 0;
      if (!S.playing() && !S.flying() && (girl.y || 0) < TOP - 1 && Math.hypot(girl.x - cx, girl.z - cz) < inside) {
        girl.x = OFF.girl[0];
        girl.z = cz + (state === 'up' ? 3.5 : 2.5);
      }
      if (reach > 0) {
        reach -= dt;
        const on = reach > 0 && !girl.walking && !S.playing();
        if (on) girl.poseName = 'up';
        else if (!S.playing()) {
          girl.poseName = null;
          reach = 0;
        }
      }
      if (pump >= 0) {
        // the layers go off one after the other from the bottom, stay a breath, and sink from the top down
        pump += dt;
        for (let i = 0; i < 4; i++) rest[i] = pump > i * 0.07 ? 1 - ease((pump - 0.85 - (3 - i) * 0.14) / 1.5) : 0;
        if (pump > FOLDING) {
          pump = -1;
          rest.fill(0);
        }
      } else if (state === 'flat') rest.fill(0);
      if (state === 'up') return;
      // (lying still it costs nothing)
      const moves =
        state !== 'flat' ||
        pump >= 0 ||
        grab ||
        Math.abs(lean) + Math.abs(vl) > 1e-3 ||
        ks.some(k => k > 1e-3) ||
        size > SMALL + 1e-3;
      if (!moves && still) {
        return;
      }
      still = !moves;
      const n = Math.max(1, Math.ceil(dt * 240));
      for (let i = 0; i < n; i++) springs(dt / n);
      pose();
      // (whoever stands on it goes with its top in the same frame)
      if (S.playing()) for (const q of riders) q.sit?.();
      // eyes behind the little doors blink, not all at once
      cake.tiers.forEach((q, i) =>
        q.doors.forEach((d, k) =>
          cake.look(i, k, (time * 0.9 + i * 1.7 + k * 2.3) % 4.1 < 0.14 ? 2 : (i * 3 + k) % 4 === 1 ? 1 : 0)
        )
      );
    }
  };
}
