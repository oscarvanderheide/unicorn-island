// The big wheel in the garden's pond (docs/islands/regenboog-garden.md, "The big wheel"). Eight seats, no two alike (fair-wheel-seats.js).
//   a tap      at once it slows down and stands still within about three seconds, never faster than it went, with a seat at the bottom
//              (the one she tapped if that is just coming down). The girls and the unicorn walk out on its planks
//   getting in all three hop in at once: she into the seat at the bottom, the others into the ones beside it. Nothing else can be
//              played with before that
//   the guests three of the square come running (fair-wheel-guests.js). It does not wait for them: they stand at the planks' end and
//              each hops into an empty seat as it swings by
//   riding     off it goes. A tap on any seat and it does what it does; anywhere else is a shove: faster, the seats swing out, and low
//              down they slap the water so that the flamingos flap. Over the top for the first time each seat shows by itself what it can
//   getting out  left alone for a while, or a tap on the planks: it stands still within about three seconds, and then each gets out
//              as their seat comes down: first whoever is at the bottom, then the girls, then the guests
import { THREE, card, circlePts, paper, slab, whiteEdge, edgeMat } from './kit.js';
import { SPOTS } from './fair.js';
import { run } from './sister.js';
import { SEATS, seats, seatPlay } from './fair-wheel-seats.js';
import { wheelGuests } from './fair-wheel-guests.js';
import { coast } from './fair-play.js';

const TAU = Math.PI * 2,
  R = 2.9,
  HUB = 3.5,
  PIER = 0.05; // (low: she steps onto it from the lawn)

/** splash(n): something hits the water */
export function bigWheel(S, fair, splash) {
  const { girl, sfx, root } = S,
    [wx, wz] = SPOTS.wheel,
    END = wz + 0.35, // (the planks' end, just clear of the gondolas)
    SHORE = 10.15,
    FOOT = 10.56,
    live = (x, y, z) => {
      const g = new THREE.Group();
      g.userData.live = true;
      g.position.set(x, y, z);
      return g;
    };

  /* ---------------- the planks out to it ---------------- */
  // (they run on up onto the round end of the path, which comes this far at their corners: no strip of grass between)
  for (let z = END; z < FOOT - 0.02; z += 0.32)
    root.add(
      slab(
        [
          [wx - 0.8, z],
          [wx + 0.8, z],
          [wx + 0.8, Math.min(z + 0.28, FOOT)],
          [wx - 0.8, Math.min(z + 0.28, FOOT)]
        ],
        PIER,
        0.03,
        paper('#d9a86c'),
        edgeMat
      )
    );

  /* ---------------- the wheel: its legs behind it, so they hide nobody ---------------- */
  const legs = new THREE.Group();
  for (const s of [-1, 1])
    legs.add(
      card(
        [
          [s * 1.75, 0],
          [s * 1.35, 0],
          [-s * 0.1, HUB + 0.1],
          [s * 0.2, HUB + 0.1]
        ],
        0.12,
        paper('#6f9fd8'),
        whiteEdge
      )
    );
  legs.position.set(wx, 0, wz - 0.62);
  const wheel = live(wx, HUB, wz - 0.42),
    rim = new THREE.Mesh(new THREE.TorusGeometry(R, 0.08, 6, 48), paper('#f2ca62'));
  rim.castShadow = true;
  wheel.add(rim);
  for (let i = 0; i < 4; i++) {
    const s = card(
      [
        [-R, -0.045],
        [R, -0.045],
        [R, 0.045],
        [-R, 0.045]
      ],
      0.05,
      paper('#f7dc8c'),
      whiteEdge
    );
    s.rotation.z = (i * Math.PI) / 4;
    wheel.add(s);
  }
  wheel.add(card(circlePts(0.34, 880), 0.16, paper('#e9739a'), whiteEdge));
  // (lamps round the rim, between the gondolas)
  const glow = paper('#ffeeb0', { extra: { emissive: '#ffd36a', emissiveIntensity: 0.8 } });
  for (let i = 0; i < 16; i++) {
    const a = ((i + 0.5) / 16) * TAU,
      b = card(circlePts(0.1, 3 + i, 10), 0.05, glow, whiteEdge);
    b.position.set(Math.cos(a) * R, Math.sin(a) * R, 0.1);
    wheel.add(b);
  }
  // (the gondolas hang straight down whichever way the wheel stands: they are moved, not turned)
  const cups = live(wx, HUB, wz - 0.15);
  cups.add(...seats());
  const pairs = [legs, wheel, cups].map(g => [g, fair.twin(g)]);
  for (const p of pairs) root.add(...p);

  let turn = 0,
    w = 0,
    push = 0,
    out = 0, // how far the gondolas swing out
    t = 0,
    rides = 0,
    slaps = 0,
    // line: they stand in line; board: one by one they get in; ride; out: one by one they get out
    phase = null,
    aim = -1, // the seat it brings down, to stop there
    still = 0, // how long it has stood there
    pause = 0, // a breath before it turns on to the next one getting out
    halt = null, // coming to rest after a tap: { go: its coast, until: how long it waits for her there }
    asked = -1; // the seat she tapped, to get into
  const none = () => SEATS.map(() => 0),
    lift = none(), // a seat that hops: how high, how fast
    leaps = none(),
    sag = none(), // how far it hangs lower than it should
    tilt = none();
  /** where seat `i` hangs: the middle of its rim, in the world, how it leans, and how far it has still to go to the bottom (0 .. TAU) */
  const cup = i => {
    const a = turn + (i * TAU) / 8,
      [x, z] = S.at([wx + Math.cos(a) * R, wz - 0.2]);
    return {
      x: x + swing(i) * 0.4,
      y: HUB + Math.sin(a) * R + lift[i] - sag[i],
      z,
      a,
      lean: swing(i) + tilt[i],
      togo: (((-Math.PI / 2 - a) % TAU) + TAU) % TAU
    };
  };
  const swing = i => Math.sin(t * 1.6 + i) * 0.05 + out * 0.5;
  const shove = () => {
    push = Math.min(1.9, push + 0.5);
    sfx.ratchet();
  };
  const hop = (i, v) => (leaps[i] = v);
  // the guests' line: the first at the wheel, the next where the planks begin, the third on the bank, far enough apart that
  // nobody hides anybody
  const LINE = [
      [wx, END + 0.35],
      [wx - 0.5, 10.7],
      [wx - 2.5, 11.3]
    ],
    spot = n => LINE[Math.min(n, LINE.length - 1)];
  // where the three wait to hop in all at once, and which seat each takes, seen from the one at the bottom: she the bottom one,
  // her sister the one to its left, the unicorn the one to its right, so that no two cross
  const BY = [
      [0, END + 0.35],
      [-0.55, END + 0.85],
      [0.55, END + 1.3]
    ],
    SIDE = [0, 7, 1];
  let riders = [],
    quit = null;
  const play = seatPlay(S, { at: cup, groups: [...cups.children], hop, tilt, race: () => (push = 1.9) }),
    crowd = wheelGuests(S, fair, { wx, cup, spot, sag, tilt, hop }),
    onIt = () => S.playing()?.name === 'kermisrad',
    seated = r => r.c >= 0 && !r.off && !r.done;
  /** of these seats the one that gets down first (not one that is all but there: it could not stop in time) */
  const first = list => {
    const far = i => (cup(i).togo < (w > 0.05 ? 0.25 : -1) ? 9 : cup(i).togo > TAU - 0.06 ? 0 : cup(i).togo);
    return list.sort((a, b) => far(a) - far(b))[0] ?? -1;
  };
  const bring = i => {
    if (i === aim || halt?.go) return;
    aim = i;
    still = 0;
    pause = phase === 'board' ? 0 : 0.5;
  };
  /** it hangs down there and has stood still for a moment */
  const brought = () => aim >= 0 && w === 0 && still > 0.22;
  /** a tap: stop within about three seconds, no faster than it goes, with a seat down at the bottom: one of the first of
   *  these lists that has one getting there in that time. Turning too slowly for any (the elephant aboard), it just stops,
   *  and brings a seat from there */
  const stop = (wait, ...lists) => {
    const v = Math.max(w, 0.05),
      far = i => cup(i).togo,
      i = lists
        // (turning fast it takes a longer way, or the stop is a jerk)
        .map(l => l.find(i => far(i) >= v * (v > 0.6 ? 0.8 : 0.3) && far(i) <= v * 2.9))
        .find(i => i !== undefined);
    aim = i ?? -1;
    still = 0;
    push = 0;
    halt = { go: coast(v, i === undefined ? v * 1.2 : far(i)), until: wait };
  };
  const all = SEATS.map((_, i) => i),
    middle = i => ![i, (i + 7) % 8, (i + 1) % 8].some(j => crowd.has(j)),
    /** (from a tap on the wheel: an empty seat, the one she tapped if it is just coming down) */
    halting = (want, wait) => {
      // (one with an empty seat on either side, for the other two)
      const free = all.filter(middle);
      stop(wait, free.includes(want) ? [want] : [], free);
    };
  /** which seat is under the finger, by how near its middle is: -1 for none */
  const under = (px, py) => {
    const c = S.at([wx, wz]),
      far = Math.abs(S.onScreen(c[0] + 0.85, HUB, c[1])[0] - S.onScreen(c[0], HUB, c[1])[0]);
    let best = -1,
      d = far;
    for (let i = 0; i < 8; i++) {
      const q = cup(i),
        [x, y] = S.onScreen(q.x, q.y + 0.05, q.z),
        e = Math.hypot(x - px, y - py);
      if (e < d) [best, d] = [i, e];
    }
    return best;
  };
  /** the spot on the floor under the finger, in the set's measure */
  const floor = (px, py) => {
    const { from, to } = S.fingerRay(px, py),
      k = -from[1] / to[1],
      [ox, oz] = S.at([0, 0]);
    return k > 0 ? [from[0] + to[0] * k - ox, from[2] + to[2] * k - oz] : [99, 99];
  };

  const ride = (want = -1) => {
    if (S.playing()) return;
    asked = typeof want === 'number' ? want : -1;
    rides++;
    const z = S.zus(),
      u = S.uni && !S.uni.away ? S.uni : null,
      near = f => Math.hypot(f.x - girl.x, f.z - girl.z) < 9;
    // (`c` the seat, -1: still in line; `k` how far into it, `off` how far out of it; `there`: at its place in the line)
    // (`i` 0 she, 1 her sister, 2 the unicorn: its place beside the planks' end and its side)
    riders = [girl, z && z.out && near(z) ? z : null, u && near(u) ? u : null].flatMap((f, i) => !f ? [] : [{
      f,
      i,
      c: -1,
      k: 0,
      off: 0,
      there: false,
      shown: false,
      done: false
    }]);
    let q = 0,
      calm = 0,
      down = 0,
      rest = 0,
      high = 0;
    phase = 'line';
    // (stopped already by the tap; else now)
    if (!halt) halting(asked);
    halt.until = Infinity;
    crowd.call();
    const waiting = () => riders.filter(r => r.c < 0 && !r.done);
    const leave = () => {
      // (whoever still stands in the line does not get in any more)
      for (const r of waiting()) {
        r.done = true;
        r.f.walking = false;
      }
      crowd.dismiss();
      phase = 'out';
      // (at once, with somebody who sits down at the bottom: one of the girls if that can be)
      const ours = riders.filter(seated).map(r => r.c),
        taken = [...ours, ...crowd.seated().map(g => g.c)];
      halt = null;
      aim = -1;
      // (if none of them can be down in time, it stops all the same, and goes on to them from there)
      // (of the girls' seats the one that gets down first: the others then follow close behind it)
      ours.sort((a, b) => cup(a).togo - cup(b).togo);
      if (taken.length) stop(Infinity, ours, taken, all);
    };
    const toy = {
      name: 'kermisrad',
      rate: 1.5,
      look: S.at([wx, wz + 1.6]),
      shot: {
        fx: 1,
        fz: 1,
        lag: 0.9,
        min: 4,
        span: 16.5,
        tall: 11.5,
        rise: 0.22,
        riseTall: 0.26,
        ly: 1,
        dof: 0.35,
        range: 5
      },
      get off() {
        return phase === 'ride' ? leave : null;
      },
      tip: {},
      touch(d, x, y) {
        calm = 0;
        if (phase !== 'ride') {
          // (not yet: whoever is under the finger hops, they can hardly wait)
          const all = [...waiting().map(r => r.f), ...crowd.line().map(g => g.q.f)],
            far = f => (([a, b]) => Math.hypot(a - x, b - y))(S.onScreen(f.x, 0.6, f.z)),
            f = all.sort((a, b) => far(a) - far(b))[0];
          if (f && phase !== 'out') f.hopV = 2.4;
          sfx.giggle();
          return true;
        }
        const i = under(x, y),
          [fx, fz] = floor(x, y);
        if (i >= 0) {
          if (crowd.has(i)) crowd.tap(i);
          play.trick(i);
        } else if (Math.abs(fx - wx) < 0.9 && fz > END && fz < SHORE + 1.6) leave();
        else shove();
        if (Math.random() < 0.3) sfx.giggle();
        return true;
      },
      step(dt, inp) {
        q += dt;
        if (phase === 'ride') calm += dt;
        if (phase !== 'out' && ((inp?.y > 0.5 && q > 1) || calm > 26)) leave();
        // the line: whoever is in front has place 0
        crowd.line().forEach((m, n) => (m.place = n));
        const hopping = riders.some(r => (r.c >= 0 && r.k < 1) || (r.off && !r.done)) || crowd.busy();
        if (phase === 'line') {
          // (the girls and the unicorn beside the planks' end, or it has taken too long. Nobody waits for the guests)
          rest = waiting().every(r => r.there) || q > 11 ? rest + dt : 0;
          if (rest > 0.2) {
            for (const r of waiting())
              if (!r.there) {
                r.done = true;
                r.f.walking = false;
              }
            phase = 'board';
            rest = 0;
            // (stopped, or nearly: else it brings a seat from here)
            if (!halt?.go) halt = null;
          }
        } else if (phase === 'board') {
          const todo = waiting();
          if (todo.length) {
            if (aim < 0 || !middle(aim)) bring(first(all.filter(middle)));
            if (brought()) {
              // (all at once)
              for (const r of todo) {
                r.c = (aim + SIDE[r.i]) % 8;
                r.from = [r.f.x, r.f.z, (r.f.y || 0) + (r.f.lift || 0)];
              }
              sfx.hop();
              rest = 0;
            }
          } else if (hopping) rest = 0;
          else if ((rest += dt) > 0.6) {
            // (all in: a moment, and off it goes)
            phase = 'ride';
            halt = null;
            aim = -1;
            calm = 0;
            sfx.chime();
            sfx.cheer();
          }
        } else if (phase === 'ride') {
          // the guests hop into an empty seat as it swings by the bottom: it does not stop for them
          const m = crowd.line()[0];
          if (m?.there && w > 0.15 && w < 0.9 && !crowd.busy()) {
            const i = all.find(
              i => !crowd.has(i) && !riders.some(r => r.c === i) && cup(i).togo > w * 0.2 && cup(i).togo < w * 0.6
            );
            if (i !== undefined) crowd.board(m, i);
          }
        } else if (phase === 'out' && !hopping) {
          // whoever the stop brought down gets out, a girl or a guest; from there the girls first
          const left = riders.filter(seated),
            guests = crowd.seated();
          if (left.length) {
            const taken = [...left.map(r => r.c), ...guests.map(g => g.c)];
            if (!taken.includes(aim)) bring(first(left.map(r => r.c)));
            const r = left.find(r => r.c === aim),
              g = guests.find(g => g.c === aim);
            if (brought() && r) {
              r.off = 0.01;
              r.out = [r.f.x, r.f.z, (r.f.y || 0) + (r.f.lift || 0)];
              r.to = S.at([wx + (down % 2 ? 0.35 : -0.2), END + 2.5 - down * 0.95]);
              down++;
              sfx.hop();
            } else if (brought() && g) crowd.off(g);
          }
        }
        for (const r of riders) {
          const f = r.f;
          if (f === u) u.busy = true;
          if (r.done) continue;
          if (r.c < 0) {
            r.there = run(f, ...S.at([wx + BY[r.i][0], BY[r.i][1]]), dt, 3.4);
            // (her sister looks back at who comes running)
            if (r.there)
              f.view =
                f === u ? 'side' : r.i && phase === 'line' && !crowd.line().every(g => g.there) ? 'front' : 'back';
            continue;
          }
          const c = cup(r.c),
            top = c.y > HUB + R * 0.8,
            up = f !== u && phase === 'ride' && (top || w > 1.5),
            // (she sits on its bench, or stands in it with her arms up)
            sit = c.y - (f === u || up ? 0.3 : 0.24);
          if (r.off) {
            r.off = Math.min(1, r.off + dt / 0.55);
            const e = r.off;
            f.poseName = null;
            f.x = r.out[0] + (r.to[0] - r.out[0]) * e;
            f.z = r.out[1] + (r.to[1] - r.out[1]) * e;
            f.lift = (r.out[2] - (f.y || 0)) * (1 - e) + Math.sin(e * Math.PI) * 0.4;
            f.view = f === u ? 'side' : 'front';
            if (e >= 1) {
              f.lift = 0;
              f.lean = 0;
              r.done = true;
              if (f === u) sfx.neigh(1.2, 0.5);
              else sfx.giggle();
            }
            continue;
          }
          const was = r.k;
          r.k = Math.min(1, r.k + dt / 0.55);
          const e = r.k * r.k * (3 - 2 * r.k);
          f.walking = false;
          // (her feet go along with the floor of the gondola as it swings)
          f.x = r.from[0] + (c.x + Math.sin(c.lean) * 0.36 - r.from[0]) * e;
          f.z = r.from[1] + (c.z - r.from[1]) * e;
          f.lift = r.from[2] + (sit - r.from[2]) * e + Math.sin(r.k * Math.PI) * 0.35 - (f.y || 0);
          f.lean = c.lean;
          f.view = f === u ? 'side' : 'front';
          // (arms up over the top, and all the way round when it goes fast)
          if (f !== u) f.poseName = r.k < 0.6 ? null : up ? 'up' : 'sit';
          if (was < 1 && r.k >= 1) {
            if (f === u) sfx.neigh(1.1, 0.5);
            else sfx.giggle();
          }
          if (phase !== 'ride') continue;
          // (the first time over the top it shows what it can, by itself)
          if (f !== u && !r.shown && c.y > HUB + R * 0.55) {
            r.shown = true;
            play.trick(r.c);
          }
          if (r === riders[0]) {
            if (top && !high) {
              high = 1;
              sfx.chime();
              S.confetti(f.x, c.y + 1.2, f.z, ['#fff6d0', '#ffe9a8', '#fbf5ea'], 10, S.starGeo, 1.6);
            }
            if (c.y < HUB) high = 0;
          }
        }
        // the picture. While they get in: the line and the wheel both. Then it goes up with her, but far less than she does, and stays down
        // as long as she is in the lower half: on a phone lying down the planks, the way out, are only then in sight
        const h = riders[0].c < 0 ? 0.6 : cup(riders[0].c).y,
          early = phase === 'line' || phase === 'board';
        toy.look = S.at([wx, early ? wz + 1.6 : wz]);
        toy.shot.span = early ? 16.5 : 14.5;
        toy.shot.tall = early ? 11.5 : 10.5;
        toy.shot.ly = early ? 1 + Math.max(0, h - 2) * 0.45 : 1.4 + Math.max(0, h - 2.6) * 0.78;
        if (!riders.every(r => r.done)) return;
        phase = null;
        halt = null;
        aim = -1;
        S.stopPlay();
        if (u) u.busy = false;
        for (const { f } of riders) [f.poseName, f.lift, f.lean, f.walking] = [null, 0, 0, false];
        riders = [];
      }
    };
    quit = leave;
    S.play(toy);
  };
  const tapped = i => {
    if (fair.white()) return shove();
    const [x, z] = S.at([wx, END + 0.5]);
    // (it begins to stop at the tap, and waits there for her)
    if (!S.playing() && !halt) halting(i, 9);
    S.walkThen(x, z, () => ride(i), 0.9);
  };
  for (const [a, b] of pairs.slice(0, 2)) {
    S.tap(a, () => tapped(-1), a === wheel ? 'reuzenrad' : undefined);
    S.tap(b, () => tapped(-1));
  }
  for (const g of pairs[2]) g.children.forEach((c, i) => S.tap(c, () => tapped(i)));

  return {
    /** the way out over the pond that stays open: [x0, x1, z where it ends] (the set's measure) */
    planks: [wx - 0.8, wx + 0.8, END],
    step({ dt }) {
      t += dt;
      // still while the fair is white, a tap gives it a shove then too
      push = Math.max(0, push - dt * (phase && phase !== 'ride' ? 1.5 : 0.22));
      // (a film or the story book took her out of it)
      if (phase && !onIt()) {
        phase = null;
        aim = -1;
        riders = [];
        halt = null;
        crowd.dismiss();
      }
      // (she went somewhere else after all)
      if (halt && !phase && (fair.white() || (halt.until -= dt) < 0)) {
        halt = null;
        aim = -1;
      }
      // the girls are out: the guests too, one by one
      if (!phase && !halt) {
        const left = crowd.seated();
        if (!left.length) aim = -1;
        else if (!crowd.busy()) {
          if (!left.some(g => g.c === aim)) bring(first(left.map(g => g.c)));
          const g = left.find(g => g.c === aim);
          if (brought() && g) crowd.off(g);
        }
      }
      crowd.step(dt, phase === 'ride');
      for (let i = 0; i < 8; i++) {
        if (!lift[i] && !leaps[i]) continue;
        leaps[i] -= lift[i] * 60 * dt + leaps[i] * 3 * dt;
        lift[i] += leaps[i] * dt;
        if (Math.abs(lift[i]) < 0.004 && Math.abs(leaps[i]) < 0.05) lift[i] = leaps[i] = 0;
      }
      if (!fair.white()) play.step(dt);
      // (the elephant weighs something)
      const h = crowd.heavy(),
        load = h < 0 ? 1 : 1 - 0.5 * Math.cos(turn + (h * TAU) / 8);
      const before = turn;
      if (halt?.go) {
        const k = halt.go(dt);
        w = k.v;
        turn += k.by;
        if (k.done) halt.go = null;
        still = 0;
      } else if (halt || aim >= 0 || phase === 'board' || phase === 'out') {
        // to the seat it brings, and there it stops
        const far = aim < 0 ? 0 : cup(aim).togo,
          at = aim < 0 || far < 0.004 || far > TAU - 0.06;
        // (getting in it is brisk; to let somebody out it starts softly and goes no faster than a ride)
        const calm = phase !== 'board';
        pause = Math.max(0, pause - dt);
        const to = at || pause ? 0 : Math.min(calm ? 0.7 : 1.2, 0.1 + far * 2.2);
        w += (to - w) * Math.min(1, dt * (aim < 0 ? 4 : calm && to > w ? 2 : 7));
        if (aim >= 0) turn += at || pause ? 0 : Math.min(dt * w, far);
        else turn += dt * w;
        if (at && (aim >= 0 || w < 0.03)) w = 0;
        still = at ? still + dt : 0;
      } else {
        w += (load * ((fair.white() ? 0 : phase === 'ride' ? 0.55 : 0.3) + push) - w) * Math.min(1, dt * 1.6);
        turn += dt * w;
      }
      out += (Math.max(0, w - 0.9) * 0.55 - out) * Math.min(1, dt * 2);
      for (const g of pairs[1]) g.rotation.z = turn;
      for (const g of pairs[2])
        g.children.forEach((c, i) => {
          const a = turn + (i * TAU) / 8;
          c.position.set(Math.cos(a) * R + swing(i) * 0.4, Math.sin(a) * R + lift[i] - sag[i], 0);
          c.rotation.z = swing(i) + tilt[i];
        });
      // fast: whichever gondola comes by the bottom slaps the water
      const eighth = v => Math.floor((v + Math.PI / 2) / (TAU / 8));
      if (w > 1.25 && eighth(turn) !== eighth(before)) {
        slaps++;
        sfx.splash(0.4);
        const [x, z] = S.at([wx, wz - 0.1]);
        S.confetti(x + 0.3, 0.2, z, ['#cfeaf0', '#ffffff', '#8fd0e0'], 9, undefined, 1.6 + w * 0.5);
        splash?.(slaps);
      }
    },
    state: () => ({
      turn: +turn.toFixed(1),
      w: +w.toFixed(2),
      rides,
      slaps,
      phase,
      riding: onIt(),
      at: S.playing() ? +(girl.lift || 0).toFixed(1) : 0,
      seat: riders[0]?.c ?? -1,
      guests: crowd.state(),
      ...play.state()
    }),
    ride,
    leave: () => quit?.(),
    trick: play.trick,
    shove
  };
}
