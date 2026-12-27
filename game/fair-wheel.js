// The big wheel in the garden's pond (docs/islands/regenboog-garden.md, "The big wheel"). Eight seats, no two alike (fair-wheel-seats.js).
//   a tap      they walk out on its planks and each hops into a seat of her own as it comes by, her sister and the unicorn too. Tapped on a
//              seat, she waits for that one. The picture goes up with her, over the fair and out to sea
//   riding     a tap on any seat and it does what it does; on the water, and a paint balloon flies there; anywhere else is a shove: faster, the seats
//              swing out, and low down they slap the water so that the flamingos flap. Over the top for the first time each seat shows by itself what it can
//   guests     three of the square come running and get in too (fair-wheel-guests.js)
// Left alone it slows down and lets them out one by one; a tap on the planks does that sooner.
import { THREE, card, circlePts, paper, slab, whiteEdge, edgeMat, inPoly, edgeDist } from './kit.js';
import { SPOTS } from './fair.js';
import { run } from './sister.js';
import { SEATS, seats, seatPlay } from './fair-wheel-seats.js';
import { wheelGuests } from './fair-wheel-guests.js';

const TAU = Math.PI * 2,
  R = 2.9,
  HUB = 3.5,
  PIER = 0.05; // (low: she steps onto it from the lawn)

/** splash(n): something hits the water; `water`: the pond's outline (the set's measure) */
export function bigWheel(S, fair, splash, water) {
  const { girl, sfx, root } = S,
    [wx, wz] = SPOTS.wheel,
    END = wz + 0.35, // (the planks' end, just clear of the gondolas)
    SHORE = 10.15,
    live = (x, y, z) => {
      const g = new THREE.Group();
      g.userData.live = true;
      g.position.set(x, y, z);
      return g;
    };

  /* ---------------- the planks out to it ---------------- */
  for (let z = END; z < SHORE - 0.02; z += 0.32)
    root.add(
      slab(
        [
          [wx - 0.8, z],
          [wx + 0.8, z],
          [wx + 0.8, Math.min(z + 0.28, SHORE)],
          [wx - 0.8, Math.min(z + 0.28, SHORE)]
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
    cap = 9,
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
  let riders = [];
  const play = seatPlay(S, {
      water,
      at: cup,
      groups: [...cups.children],
      hop,
      tilt,
      race: () => (push = 1.9),
      splash: () => splash?.(++slaps)
    }),
    crowd = wheelGuests(S, fair, {
      wx,
      end: END,
      cup,
      taken: i => riders.some(r => r.c === i && !r.done),
      sag,
      tilt,
      hop
    });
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
    riders = [girl, ...(z && z.out && near(z) ? [z] : []), ...(u && near(u) ? [u] : [])].map((f, i) => ({
      f,
      i,
      c: -1,
      k: 0,
      off: 0,
      shown: false
    }));
    const [px, pz] = S.at([wx, END + 0.35]);
    let q = 0,
      calm = 0,
      leave = false,
      down = 0,
      high = 0,
      called = false,
      thrown = false;
    const toy = {
      name: 'kermisrad',
      rate: 1.5,
      look: S.at([wx, wz]),
      shot: {
        fx: 1,
        fz: 1,
        lag: 0.9,
        min: 4,
        span: 14.5,
        tall: 10.5,
        rise: 0.22,
        riseTall: 0.26,
        ly: 1.6,
        dof: 0.35,
        range: 5
      },
      touch(d, x, y) {
        if (riders[0].k < 1) return true;
        calm = 0;
        const i = under(x, y),
          [fx, fz] = floor(x, y);
        if (i >= 0) {
          if (crowd.has(i)) crowd.tap(i);
          play.trick(i);
        } else if (Math.abs(fx - wx) < 0.9 && fz > END && fz < SHORE + 1.6) leave = true;
        else if (inPoly(water, fx, fz) && edgeDist(water, fx, fz) > 0.4) play.toss(cup(riders[0].c), [fx, fz]);
        else shove();
        if (Math.random() < 0.3) sfx.giggle();
        return true;
      },
      step(dt, inp) {
        q += dt;
        calm += dt;
        if (inp?.y > 0.5 && riders[0].k >= 1) leave = true;
        if (called && calm > 24) leave = true;
        // (the basket throws one by itself every time it comes over the top: so there is something in the pond to wonder at)
        const b = SEATS.findIndex(([n]) => n === 'mand'),
          top = Math.sin(cup(b).a) > 0.92;
        if (called && top && !thrown) play.trick(b);
        thrown = top;
        const settled = riders.every(r => r.k >= 1 || r.done);
        // (gently while somebody gets in or out)
        cap = settled && !leave ? 9 : asked >= 0 && riders[0].c < 0 && cup(asked).togo > 1.3 ? 1.5 : 0.62;
        if (settled && !called && !leave) {
          called = true;
          calm = 0;
          crowd.call();
        }
        if (cap < 1) push = Math.max(0, push - dt * 1.5);
        for (const r of riders) {
          const f = r.f;
          if (f === u) u.busy = true;
          if (r.done) continue;
          if (r.c < 0) {
            // in line on the planks: each to the end when the one before her has hopped in
            const line = riders.filter(o => o.c < 0 && !o.done && o.i < r.i).length,
              there = run(f, px, pz + line * 0.95, dt, 3.4);
            if (leave) {
              r.done = true;
              f.walking = false;
              continue;
            }
            if (!there || line) continue;
            f.view = f === u ? 'side' : 'back';
            const own = r === riders[0] ? asked : -1,
              i = SEATS.findIndex(
                (_, k) =>
                  (own < 0 ? k !== asked || riders[0].c >= 0 : k === own) &&
                  cup(k).togo < 0.3 &&
                  !crowd.has(k) &&
                  !riders.some(o => o.c === k)
              );
            if (i < 0) continue;
            r.c = i;
            r.from = [f.x, f.z, (f.y || 0) + (f.lift || 0)];
            sfx.hop();
          }
          const c = cup(r.c),
            top = c.y > HUB + R * 0.8,
            up = f !== u && (top || w > 1.5),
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
          r.k = Math.min(1, r.k + dt / 0.5);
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
          // (the first time over the top it shows what it can, by itself)
          if (f !== u && !r.shown && r.k >= 1 && c.y > HUB + R * 0.55) {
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
          if (leave && settled && r.k >= 1 && c.togo < 0.3) {
            r.off = 0.01;
            r.out = [f.x, f.z, (f.y || 0) + (f.lift || 0)];
            r.to = S.at([wx + (down % 2 ? 0.35 : -0.2), END + 2.5 - down * 0.95]);
            down++;
            sfx.hop();
          }
        }
        // the picture goes up with her, but far less than she does: the pond with the paint in it stays in sight
        const h = riders[0].c < 0 ? 0.9 : cup(riders[0].c).y;
        // (and it stays down as long as she is in the lower half: on a phone lying down the planks, the way out, are only then in sight)
        toy.shot.ly = 1.4 + Math.max(0, h - 2.6) * 0.78;
        if (!riders.every(r => r.done)) return;
        cap = 9;
        S.stopPlay();
        if (u) u.busy = false;
        for (const { f } of riders) [f.poseName, f.lift, f.lean, f.walking] = [null, 0, 0, false];
        riders = [];
      }
    };
    S.play(toy);
  };
  const tapped = i => {
    if (fair.white()) return shove();
    const [x, z] = S.at([wx, END + 0.5]);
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
      push = Math.max(0, push - dt * 0.22);
      crowd.step(dt, S.playing()?.name === 'kermisrad' && riders.length && !riders.some(r => r.off || r.done), w);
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
      const want = load * Math.min(cap, (fair.white() ? 0 : S.playing()?.name === 'kermisrad' ? 0.55 : 0.3) + push);
      w += (want - w) * Math.min(1, dt * 1.6);
      out += (Math.max(0, w - 0.9) * 0.55 - out) * Math.min(1, dt * 2);
      const before = turn;
      turn += dt * w;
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
      riding: S.playing()?.name === 'kermisrad',
      at: S.playing() ? +(girl.lift || 0).toFixed(1) : 0,
      seat: riders[0]?.c ?? -1,
      guests: crowd.state(),
      ...play.state()
    }),
    ride,
    trick: play.trick,
    shove
  };
}
