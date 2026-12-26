// The swing ride (docs/islands/regenboog-swings.md). It stands anywhere: `swings(S, fair, [x, z])`, its free chairs to the south.
//   left alone   it stands still, three chairs free in front, and an ostrich, a guinea pig and a bat wait in theirs
//   a tap        she, her sister and her unicorn each hop into a chair, and it sets off slowly by itself
//   each tap     a push: faster, the roof climbs, the chairs fly out further; on somebody's chair it twirls that one round its own strings as well
//   the tune     is played by the chairs, a note for each that comes by the front: the faster it turns, the faster the tune
//   flat out     paper stars come down out of the night sky under the roof
// Nothing touched for a while, or a tap on herself: it slows down, stops with her chair in front, and they hop out.
// White, before the surprise: nobody in it, a tap sets it turning a little, three slow notes.
// How it is made: fair-swings-ride.js; who sits in it: fair-swings-cast.js.
import { theSwings, M } from './fair-swings-ride.js';
import { run } from './sister.js';
import { FIGS, babyPose } from './figures.js';

const TAU = Math.PI * 2,
  // as fast as it goes (radians a second), as slowly as it sets off, and what a tap adds
  FAST = 2.25,
  SLOW = 0.4,
  PUSH = 0.42,
  // untouched for so long it lets them out
  CALM = 8,
  // a tune of its own, one note for every chair that comes by
  TUNE = 'G4 C5 E5 G5 E5 C5 A4 D5 F5 A5 F5 D5 B4 D5 G5 F5 E5 C5 G4 E5 D5 B4 G4 D5'.split(' '),
  // their chairs: hers in front, the one on its right, the one on its left
  SEATS = [0, 1, 7],
  EIGHTH = TAU / M.chairs,
  // the unicorn's bottom in her drawing `swing` (figures.js): how far before the middle of it, how far above its foot
  UNI = (([x, y], { w, h, size }) => [((x - w / 2) * size) / h, ((h - y) * size) / h])([84, 183], FIGS.baby);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  smooth = k => k * k * (3 - 2 * k);

export function swings(S, fair, [cx, cz]) {
  const { girl, sfx, root } = S,
    ride = theSwings(),
    { chairs } = ride,
    [wx, wz] = S.at([cx, cz]);

  /* ---------------- it and its blank twin ---------------- */
  const order = [];
  ride.root.traverse(o => order.push(o));
  const blank = fair.twin(ride.root),
    same = [];
  blank.traverse(o => same.push(o));
  const other = o => same[order.indexOf(o)],
    pairs = ride.moving().map(o => [o, other(o)]);
  other(ride.strings).instanceMatrix = ride.strings.instanceMatrix;
  for (const g of [ride.still, ride.tent, ...chairs.map(c => c.g)]) {
    const w = other(g);
    S.glue(g);
    S.glue(w);
  }
  for (const g of [ride.root, blank, ride.crew]) {
    g.position.set(cx, 0, cz);
    // (she stops at its floor, not at the chairs)
    g.userData.live = g.userData.walkIn = true;
    root.add(g);
  }
  S.solid({ x: cx, z: cz, r: M.floor + 0.1 });

  /* ---------------- how it turns ---------------- */
  let mode = 'still',
    turn = 0,
    w = 0,
    push = 0,
    out = 0,
    outV = 0,
    rise = 0,
    calm = 0,
    stopAt = null,
    t = 0,
    rides = 0,
    note = 0,
    whole = 0,
    top = 0;
  const twist = chairs.map(() => 0),
    twistV = chairs.map(() => 0);
  const heard = () => S.audible(wx, wz, 12);
  const go = (by = PUSH) => {
    push = Math.min(FAST - SLOW, push + by);
    calm = 0;
    if (mode !== 'go') {
      mode = 'go';
      stopAt = null;
    }
  };
  const stop = () => {
    if (mode === 'go') mode = 'stop';
  };
  /** chair `i` round and round its own strings */
  const twirl = i => {
    twistV[i] += (twistV[i] < 0 ? -1 : 1) * 13;
    sfx.whoosh();
  };
  /** where chair `i`'s seat is, in the world */
  const seat = i => {
    const p = chairs[i].sit;
    return [wx + p.x, p.y, wz + p.z];
  };
  const toCamera = (x, z) => {
    const [ax, az] = S.camAt();
    return Math.atan2(ax - x, az - z) * 0.85;
  };

  /* ---------------- she rides ---------------- */
  const beside = (i, far = 0.55) => {
    const a = i * EIGHTH;
    return [wx + Math.sin(a) * (M.floor + far), wz + Math.cos(a) * (M.floor + far)];
  };
  /** somebody on chair `q.i`: her seat on it, leaning as it does, seen from the side she is turned to */
  const sit = (q, dt) => {
    const f = q.f,
      [x0, , z0] = seat(q.i),
      p = ride.sitter(chairs[q.i], toCamera(x0, z0), twist[q.i]),
      // (the unicorn is only ever seen from the side; her card stands on its hooves, her bottom is further up)
      at = q.uni ? chairs[q.i].sit : p.at,
      [x, y, z] = [wx + at.x + (q.uni ? Math.cos(p.lean) * UNI[0] * -p.face + Math.sin(p.lean) * UNI[1] : 0), at.y, wz + at.z],
      foot = q.uni ? y - Math.cos(p.lean) * UNI[1] + Math.sin(p.lean) * UNI[0] * -p.face : y;
    q.k = Math.min(1, q.k + dt / 0.55);
    const e = smooth(q.k);
    f.walking = false;
    f.x = q.from[0] + (x - q.from[0]) * e;
    f.z = q.from[1] + (z - q.from[1]) * e;
    f.lift = q.from[2] + (foot - (f.y || 0) - q.from[2]) * e + Math.sin(q.k * Math.PI) * 0.45;
    f.lean = p.lean * e;
    if (q.uni) {
      f.view = 'side';
      uniPose = q.k < 0.55 ? null : out > 0.7 ? 'swing2' : 'swing';
    } else {
      f.poseName = q.k < 0.55 ? null : 'sit';
      f.view = q.k < 0.55 ? 'back' : p.view;
    }
    if (f.view === 'side') f.face = p.face;
  };
  /** her own drawings while she sits in it */
  let uniPose = null,
    uniAct = null;
  const dressUp = u => {
    if (uniAct) return;
    const act = u.act;
    uniAct = act || (() => {});
    u.act = (...a) => {
      if (S.playing()?.name !== 'zweefmolen') {
        // (over, or a film came in between: as she was)
        u.act = act;
        uniAct = uniPose = null;
        return act?.(...a);
      }
      return uniPose && !u.walking ? u.setFrame(babyPose(uniPose), 'side') : uniAct(...a);
    };
  };
  const getOn = () => {
    if (S.playing() || fair.white()) return;
    rides++;
    const z = S.zus(),
      u = S.uni,
      near = f => Math.hypot(f.x - girl.x, f.z - girl.z) < 9,
      them = [{ f: girl, i: SEATS[0] }];
    if (z && z.out && near(z)) them.push({ f: z });
    // (a grown unicorn does not fit in a chair: she watches)
    if (u && !u.away && u.g.visible && !S.gear.grown && near(u)) {
      them.push({ f: u, uni: true });
      dressUp(u);
    }
    const [her, ...two] = them;
    // (each to the side it comes from, so that they do not run through each other)
    two.sort((a, b) => b.f.x - a.f.x);
    two.forEach((q, i) => (q.i = SEATS[two.length > 1 ? 1 + i : q.f.x > girl.x ? 1 : 2]));
    let q0 = 0,
      off = false,
      leave = false;
    /** whose chair is under a finger; null beside them */
    const under = (px, py) => {
      let best = null,
        d0 = Infinity;
      const unit = Math.abs(S.onScreen(wx + 1, 2, wz)[0] - S.onScreen(wx, 2, wz)[0]);
      chairs.forEach((c, i) => {
        const [x, y, z1] = seat(i),
          [sx, sy] = S.onScreen(x, y + 0.3, z1),
          d = Math.hypot(px - sx, py - sy);
        if (d < d0) [d0, best] = [d, i];
      });
      return d0 < unit * 0.62 ? best : null;
    };
    const toy = {
      name: 'zweefmolen',
      rate: 1.5,
      look: S.at([cx, cz]),
      shot: { fx: 1, fz: 1, lag: 0.9, min: 4, span: 15.5, tall: 9.5, rise: 0.15, riseTall: 0.19, ly: 1.7, dof: 0.35, range: 6 },
      touch(d, px, py) {
        if (!off || leave) return true;
        if (d < 30) leave = true;
        else {
          const i = under(px, py);
          go();
          sfx.whoosh();
          if (i !== null && i !== her.i) twirl(i);
          if (Math.random() < 0.4) sfx.giggle();
        }
        return true;
      },
      step(dt, inp) {
        q0 += dt;
        if (off && !leave) {
          if (inp?.act) {
            go();
            sfx.whoosh();
          }
          if (inp?.y > 0.5 || calm > CALM) leave = true;
        }
        for (const q of them) {
          const f = q.f;
          if (q.done) continue;
          if (q.uni) f.busy = true;
          if (!q.from) {
            // to its own chair, all at the same time; it stands still for them
            const [x, z1] = beside(q.i);
            if (off || leave) {
              q.done = true;
              f.walking = false;
              if (q.uni) f.busy = false;
              continue;
            }
            if (mode !== 'still' || !run(f, x, z1, dt, 3.8)) continue;
            q.from = [f.x, f.z, f.lift || 0];
            q.k = 0;
            sfx.hop();
          }
          if (!q.to) {
            const was = q.k;
            sit(q, dt);
            if (was < 1 && q.k >= 1) q.uni ? sfx.neigh(1.1, 0.5) : sfx.giggle();
            if (leave && off && mode === 'still') {
              q.to = beside(q.i);
              q.at = [f.x, f.z, f.lift];
              q.o = 0;
              sfx.hop();
            }
            continue;
          }
          q.o = Math.min(1, q.o + dt / 0.55);
          if (q.uni) uniPose = null;
          f.poseName = null;
          f.view = q.uni ? 'side' : 'front';
          f.x = q.at[0] + (q.to[0] - q.at[0]) * q.o;
          f.z = q.at[1] + (q.to[1] - q.at[1]) * q.o;
          f.lift = q.at[2] * (1 - q.o) + Math.sin(q.o * Math.PI) * 0.4;
          f.lean = 0;
          if (q.o >= 1) {
            f.lift = 0;
            q.done = true;
          }
        }
        // (whoever is not there in time stays and watches)
        if (!off && her.k >= 1 && (them.every(q => q.k >= 1) || q0 > 5)) {
          off = true;
          sfx.chime();
          go(0.25);
        }
        if (leave) stop();
        // (lower as the roof climbs: that is how the night sky under it comes into the picture)
        toy.shot.ly = 1.7 + rise * 1.35;
        toy.shot.rise = 0.15 - rise * 0.13;
        toy.shot.riseTall = 0.19 - rise * 0.15;
        if (!them.every(q => q.done)) return;
        S.stopPlay();
        if (u) u.busy = false;
        for (const { f } of them) [f.poseName, f.lift, f.lean, f.walking] = [null, 0, 0, false];
      }
    };
    S.play(toy);
  };

  /* ---------------- taps ---------------- */
  const tapped = hit => {
    if (fair.white()) {
      if (mode === 'still') {
        go(0.7);
        note = 0;
        sfx.boing();
      }
      return;
    }
    // (the chair of somebody who sits there is that somebody)
    const p = hit?.point,
      whose = p && ride.riders.find(r => (([x, y, z]) => Math.hypot(p.x - x, p.y - y - 0.15, p.z - z) < 0.5)(seat(r.chair)));
    if (whose) return twirl(whose.chair);
    // (it answers at once, while she is still on her way)
    for (let i = 0; i < chairs.length; i++) twistV[i] += i % 2 ? 1.6 : -1.6;
    sfx.chime();
    const [x, z] = beside(SEATS[0]);
    S.walkThen(x, z, getOn, 0.8);
  };
  S.tap(ride.root, tapped, 'zweefmolen');
  S.tap(blank, tapped);
  for (const r of ride.riders) S.tap(r.g, () => twirl(r.chair), 'zweefmolen-' + r.D.name);

  return {
    step({ dt }) {
      t += dt;
      calm += dt;
      const white = fair.white();
      // (out of the picture, all of it, while she rides over the rails close behind it)
      const behind = girl.z < wz - 4.6 && fair.parts.ride?.on();
      ride.crew.visible = !white && !behind;
      if (behind) ride.root.visible = blank.visible = false;
      if (mode === 'go') {
        push = Math.max(0, push - dt * (white ? 0.3 : 0.1));
        w += (SLOW + push - w) * (1 - Math.exp(-dt * 1.3));
        // (nobody in it any more, a film took her away: it stops by itself)
        if (white ? push <= 0 : S.playing()?.name !== 'zweefmolen') mode = 'stop';
      } else if (mode === 'stop') {
        push = 0;
        if (stopAt === null) {
          if (w > 0.9) w = Math.max(0.9, w - dt * 1.25);
          // (her own chair in front; there is always enough way left to come to rest without a jerk)
          if (w <= 0.9) stopAt = Math.ceil((turn + 1.5) / TAU) * TAU;
        } else {
          const far = stopAt - turn;
          w += (Math.min(0.95, 0.1 + far * 0.7) - w) * (1 - Math.exp(-dt * 5));
          if (far < 0.012) {
            mode = 'still';
            turn = w = whole = 0;
            stopAt = null;
            if (heard()) sfx.chime();
          }
        }
      }
      turn += dt * w;
      if (stopAt !== null) turn = Math.min(turn, stopAt);
      // the chairs hang where the speed puts them, and swing there; the roof is slower
      const to = Math.atan(w * w * 0.52);
      outV += ((to - out) * 7 - outV * 2.6) * dt;
      out = Math.max(-0.12, out + outV * dt);
      rise += (clamp((w - 0.35) / (FAST - 0.55), 0, 1) - rise) * (1 - Math.exp(-dt * 1.5));
      for (let i = 0; i < twist.length; i++) {
        twistV[i] += (-twist[i] * 5 - twistV[i] * 0.9) * dt;
        twist[i] += twistV[i] * dt;
      }
      ride.pose({ turn, out, rise, tilt: 0.17 * rise * rise, round: -t * 0.8, twirl: twist, t, cam: (x, z) => toCamera(wx + x, wz + z) });
      for (const [a, b] of pairs) {
        b.position.copy(a.position);
        b.quaternion.copy(a.quaternion);
      }
      // the tune
      const n = Math.floor(turn / EIGHTH);
      if (n > whole && mode !== 'still') {
        if (heard() && (!white || n % 3 === 0)) sfx.tune(TUNE[note++ % TUNE.length], 'musicbox', 0.3, white ? 0.4 : 0.55);
      }
      whole = n;
      // flat out: stars from under the roof, a handful at a time
      top = w > FAST * 0.9 ? top + dt : 0;
      if (top > 0.5) {
        top = 0;
        const a = Math.random() * TAU;
        S.confetti(wx + Math.sin(a) * 1.1, M.down + M.climb - 0.1, wz + Math.cos(a) * 1.1, ['#fff6d0', '#ffe9a8', '#ffd36a'], 5, S.starGeo, 1.3);
      }
    },
    toys: {
      zweefmolen: {
        state: () => ({ at: [wx, wz], mode, w: +w.toFixed(2), out: +out.toFixed(2), rise: +rise.toFixed(2), rides, riding: S.playing()?.name === 'zweefmolen', turn: +turn.toFixed(2), her: +(girl.lift || 0).toFixed(2), twist: +Math.max(...twist.map(Math.abs)).toFixed(2) }),
        ride: getOn,
        push: () => go()
      }
    },
    spots: { zweefmolen: [cx, 1.4, cz + M.floor] }
  };
}
