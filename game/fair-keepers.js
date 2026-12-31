// Who works on the fair's street (their drawings: fair-keepers-card.js). Like everything here they are blank and stock-still until the surprise.
//   panda   has the popcorn cart. Now and then it rolls down the street to somebody who likes popcorn: to the giraffe, to the kangaroo (whose
//           pouch is full again after it), and back to its own place by the elephant. It waits when somebody stands in its way.
//           A tap: pop, up it flies; pop, pop, far too much; and there stands the panda with all of it on its head, and shakes it off
//   sloth   hangs on the nearest string of lights and lights them one by one, hand over hand, as slowly as can be.
//           A tap: a wave, in his own time; a yawn, and the string sags with him; he falls asleep, and behind him all the lamps
//           go out, one after the other. He wakes with a start, and that once he is quick
//   at the unwrapping they are there too, and with them two who come from the jungle for it: the lion, and the parrot on his head.
//           The lion cheers as well as he can; the second time it is a roar, and his mane flies over his face
//   mole    lives in the tall house in front. When it smells popcorn down there it lets its basket down on a string, and up it goes again, full.
//           A tap: the basket comes down at once
import { THREE, card, paper, whiteEdge } from './kit.js';
import { partCard } from './cardfield.js';
import { BITS } from './fair-folk.js';
import { KEEPERS } from './fair-keepers-card.js';
import { HOUSES, SHOP } from './fair-street.js';
import { SPOTS } from './fair.js';
import { leap } from './fair-guests.js';

const HOME = [-5.9, 16.5],
  // where the cart goes: the way there, which way it looks then, for whom, and where that mouth is ([ahead, high])
  // (round behind the elephant: before her the cart would hide her)
  TOURS = [
    { way: [[-5.6, 14.6], [-3.4, 13.95], [-0.9, 14.0]], face: 1, who: 'giraf', mouth: [0.5, 2.15] }, // prettier-ignore
    { way: [[-5.6, 15.0], [-2.5, 15.2], [-2.0, 19.6], [-3.2, 21.5], [-4.6, 22.1]], face: -1, who: 'kangoeroe', mouth: [0.25, 0.75] } // prettier-ignore
  ],
  // the corn comes out here, seen from the middle of the card: ahead, high
  PAN = [0.46, 1.25],
  MOL = HOUSES[1];

/** S; `rope`: the string of lights (fair-street.js); `pop`: popcorn flies (fair-guests.js); `guest(name)`: a guest, { f, joy, act } */
export function keepers(S, fair, { rope, pop, guest }) {
  const { girl, sfx, root } = S,
    [ox, oz] = S.at([0, 0]);
  const make = (name, spec) => {
    const f = S.figure(name, spec),
      bare = fair.blank(spec);
    return { f, spec, bare, white: null };
  };
  const P = make('popcornpanda', KEEPERS.panda),
    L = make('luiaard', KEEPERS.luiaard),
    M = make('mol', { ...KEEPERS.mol, wrap: false });
  const near = (f, d = 11) => S.where() === 'regenboog' && Math.hypot(girl.x - f.x, girl.z - f.z) < d;
  const show = (f, n) => f.frame !== n && f.setFrame(n);

  /* ---------------- corn that is thrown to somebody: in an arc, from here to there ---------------- */
  const flying = Array.from({ length: 16 }, () => {
    const m = partCard(BITS.popcorn, 0.2);
    m.visible = false;
    m.userData.live = m.userData.walkIn = true;
    root.add(m);
    return { m, t: -1 };
  });
  /** from, to: functions that say [x, y, z] in the world; `then` when it is there */
  const toss = (from, to, wait, then, arc = 3.4) => {
    const b = flying.find(q => q.t < 0 && !q.wait);
    if (b) Object.assign(b, { t: 0, wait: wait + 0.001, from: from(), to, then, arc });
  };
  const fly = dt => {
    for (const b of flying) {
      if (b.wait > 0) {
        b.wait -= dt;
        if (b.wait <= 0) b.wait = 0;
        continue;
      }
      if (b.t < 0 || !b.to) continue;
      b.t += dt / 0.6;
      const k = Math.min(1, b.t),
        q = b.to();
      b.m.visible = k < 1;
      b.m.position.set(
        b.from[0] + (q[0] - b.from[0]) * k - ox,
        b.from[1] + (q[1] - b.from[1]) * k + b.arc * k * (1 - k),
        b.from[2] + (q[2] - b.from[2]) * k - oz + 0.06
      );
      b.m.rotation.z = -k * 6;
      if (k < 1) continue;
      b.t = -1;
      b.to = null;
      b.then?.();
    }
  };

  /* ---------------- the panda ---------------- */
  const p = P.f;
  let tour = null, // { stop, leg, back, serve } on its way
    next = 9,
    turn = 0,
    beat = 0,
    act = null, // a joke: [which, how long]
    roll = 0,
    held = 0;
  const aside = { t: 0, x: 0, z: 0 };
  const pan = () => [p.x + p.face * PAN[0], PAN[1], p.z + 0.1];
  [p.x, p.z] = S.at(HOME);
  p.face = 1;
  p.onTap = () => {
    if (P.white) return (sfx.knock(), void setTimeout(() => sfx.giggle(), 350));
    if (act) return void (act[1] = Math.max(act[1], act[0] === 2 ? 1.6 : 0.9));
    act = [beat, 0];
    beat = (beat + 1) % 3;
  };
  const burst = (n, up) => pop(...pan(), n, up);
  const joke = dt => {
    const was = act[1],
      t = (act[1] += dt),
      at = s => was < s && t >= s;
    if (act[0] === 0) {
      if (at(0.25)) burst(9, 3.6);
      if (at(1)) sfx.giggle();
      show(p, t < 0.25 ? 0 : t < 0.9 ? 3 : 6);
      return t < 1.7;
    }
    if (act[0] === 1) {
      for (const s of [0.2, 0.55, 0.85, 1.1, 1.3]) if (at(s)) burst(7, 4 + s);
      if (at(0.2)) sfx.boing();
      show(p, t < 0.2 ? 3 : 4);
      p.lean = Math.sin(t * 30) * 0.02;
      if (t < 2.2) return true;
      // (and all of it comes down on the panda: the next beat by itself)
      act = [2, 0];
      beat = 0;
      sfx.thud(0.4);
      return true;
    }
    show(p, 5);
    p.lean = t > 1.6 ? Math.sin(t * 34) * 0.07 : 0;
    if (at(0.7)) sfx.giggle();
    if (at(1.6)) sfx.rustle(0.7);
    if (at(2.1)) pop(p.x - p.face * 0.5, 1.3, p.z + 0.1, 14, 3);
    if (t > 2.1) show(p, 6);
    return t < 2.9;
  };
  /** it rolls towards [x, z] (the set's measure); true once there */
  const rollTo = ([x, z], dt) => {
    const [wx, wz] = S.at([x, z]),
      dx = wx - p.x,
      dz = wz - p.z,
      d = Math.hypot(dx, dz);
    if (d < 0.06) return true;
    // (somebody stands in its way: it waits)
    const [ux, uz] = [dx / d, dz / d],
      inWay = [girl, S.uni, S.zus()?.out && S.zus()].find(q => {
        if (!q || q.away) return false;
        const a = (q.x - p.x) * ux + (q.z - p.z) * uz,
          b = Math.abs((q.x - p.x) * uz - (q.z - p.z) * ux);
        return a > 0 && a < 1.7 && b < 0.4 + Math.abs(ux) * 0.1 + Math.abs(uz) * 0.8;
      });
    if (inWay && aside.t <= 0) {
      held += dt;
      show(p, 0);
      if (held > 1.6 && held - dt <= 1.6) {
        if (near(p, 6)) sfx.tick();
        p.hopV = 0.8;
      }
      // (she stays: round her, then, and not straight back at her)
      if (held > 2.6) {
        const s = Math.sign((inWay.x - p.x) * uz - (inWay.z - p.z) * ux) || 1;
        Object.assign(aside, { t: 1.9, x: -uz * s, z: ux * s });
        held = 0;
      }
      return false;
    }
    if (aside.t > 0) {
      aside.t -= dt;
      const w = aside.t > 0.9 ? 0.25 : 1;
      p.x += (aside.x * (1.2 - w) + ux * w) * 0.95 * dt;
      p.z += (aside.z * (1.2 - w) + uz * w) * 0.95 * dt;
      roll += dt;
      show(p, 1 + (Math.floor(roll / 0.32) % 2));
      // (the spot it was going to is where she stands: on to the next one)
      return Math.hypot(girl.x - wx, girl.z - wz) < 1.1 && d < 1.8 && aside.t <= 0;
    }
    held = 0;
    const v = Math.min(d, 1.05 * dt);
    p.x += ux * v;
    p.z += uz * v;
    if (Math.abs(ux) > 0.35) p.face = Math.sign(ux);
    roll += v;
    show(p, 1 + (Math.floor(roll / 0.32) % 2));
    return false;
  };
  const serve = (q, mouth) => {
    show(p, 3);
    sfx.pop();
    for (let i = 0; i < 5; i++)
      toss(
        pan,
        () => [q.f.x + q.f.face * mouth[0], mouth[1], q.f.z + 0.1],
        0.3 + i * 0.32,
        () => {
          if (near(q.f)) i < 4 ? sfx.tick() : sfx.gulp();
          q.joy = Math.max(q.joy, 0.7);
          if (i === 4) {
            q.f.hopV = 2;
            q.joy = 1.6;
          }
        }
      );
  };
  const work = dt => {
    // (while she plays with somebody they are at it: the corn goes there later)
    if (!tour) {
      p.face = 1;
      show(p, 0);
      if ((next -= dt) > 0 || M.on) return;
      // (she on stilts is crossing the street there: fair-life.js)
      if (fair.parts.crossing?.()) return;
      const s = TOURS[turn++ % TOURS.length];
      if (guest(s.who).way !== null) return;
      tour = { s, i: 0, back: false, t: 0 };
      return;
    }
    if (tour.wait > 0) {
      tour.wait -= dt;
      show(p, 0);
      return;
    }
    const { s } = tour;
    if (!tour.back) {
      if (tour.i < s.way.length) {
        if (rollTo(s.way[tour.i], dt)) tour.i++;
        return;
      }
      p.face = s.face;
      const was = tour.t;
      tour.t += dt;
      const q = guest(s.who);
      if (was < 0.5 && tour.t >= 0.5 && q.act.step && !q.act.state().on) {
        serve(q, s.mouth);
        // (her pouch is full again)
        if (s.who === 'kangoeroe') q.act.me.rest = 0;
      }
      if (tour.t < 0.5) show(p, 0);
      else if (tour.t > 2.6) show(p, 6);
      if (tour.t > 5) Object.assign(tour, { back: true, i: s.way.length - 2 });
      return;
    }
    if (tour.i >= 0) {
      if (rollTo(s.way[tour.i], dt)) tour.i--;
    } else if (rollTo(HOME, dt)) {
      tour = null;
      next = 24;
    }
  };

  /* ---------------- the mole in its window, and the basket on its string ---------------- */
  const m = M.f,
    [hx, hz, hr] = MOL,
    // (over the sill of the first floor, on the side of the gate)
    out = (u, v) => [hx + u * Math.cos(hr) + v * Math.sin(hr), hz - u * Math.sin(hr) + v * Math.cos(hr)],
    SILL = SHOP + 0.36,
    basket = [0, 1].map(k => {
      const q = partCard({ ...KEEPERS.mand, draw: g => KEEPERS.mand.draw(g, k) }, KEEPERS.mand.size);
      q.visible = false;
      q.userData.live = q.userData.walkIn = true;
      root.add(q);
      return q;
    }),
    string = card([[-0.012, -1], [0.012, -1], [0.012, 0], [-0.012, 0]], 0.012, paper('#5b4358'), whiteEdge); // prettier-ignore
  string.userData.live = string.userData.walkIn = true;
  string.visible = false;
  root.add(string);
  [m.x, m.z] = S.at(out(0.86, 0.22));
  m.floatY = m.y = SILL;
  // (its window is right beside the garden's gate: a finger just past it means the gate)
  m.reach = 0.02;
  m.face = 1;
  let calls = 0,
    wish = 14,
    bt = 0;
  const drop = S.at(out(0.86, 1.05));
  m.onTap = () => {
    if (P.white) return;
    if (M.on) return void (m.hopV = 1);
    if (!tour && !act && !lent) return start();
    // (the cart is out: he calls down for it, and the basket comes as soon as it is home)
    calls = 1.4;
    wish = 0;
    m.hopV = 2;
    sfx.squeak();
  };
  const start = () => {
    M.on = true;
    bt = 0;
  };
  const DOWN = 1.6,
    FILL = 3.6,
    UP = 5.2,
    EAT = 5.6;
  const mole = dt => {
    if (!M.on) {
      calls = Math.max(0, calls - dt);
      show(m, calls > 0 ? 2 : wish < 2.5 ? 1 : 0);
      if (!tour && !act && !lent && (wish -= dt) < 0) start();
      return;
    }
    const was = bt;
    bt += dt;
    const at = s => was < s && bt >= s,
      low = 0.95,
      k =
        bt < 0.8 ? 0 : bt < DOWN + 0.8 ? (bt - 0.8) / DOWN : bt < FILL ? 1 : 1 - Math.min(1, (bt - FILL) / (UP - FILL)),
      y = SILL + 0.1 + (low - SILL - 0.1) * k,
      full = bt > FILL - 0.5;
    if (at(0.3) && near(m)) sfx.squeak();
    if (at(DOWN + 0.8)) {
      // (the panda has seen it)
      show(p, 3);
      if (near(p)) sfx.pop();
      for (let i = 0; i < 4; i++)
        toss(
          pan,
          () => [drop[0], y + 0.25, drop[1]],
          i * 0.12,
          () => near(p) && sfx.tick(),
          6
        );
    }
    basket[0].visible = k > 0 && !full;
    basket[1].visible = k > 0 && full;
    string.visible = k > 0;
    for (const q of basket) q.position.set(drop[0] - ox, y, drop[1] - oz);
    string.position.set(drop[0] - ox, SILL + 0.2, drop[1] - oz);
    string.scale.y = Math.max(0.01, SILL + 0.2 - y - 0.4);
    show(m, bt < 0.8 ? 2 : bt < UP ? 2 : bt < EAT + 2.4 ? 3 : 4);
    if (bt > UP && bt < EAT + 2.4) m.lean = Math.sin(bt * 16) * 0.03;
    if (at(UP + 0.3) && near(m)) sfx.gulp();
    if (bt > EAT + 3.6) {
      M.on = false;
      m.lean = 0;
      wish = 22 + Math.random() * 8;
    }
  };

  /* ---------------- the sloth ---------------- */
  const l = L.f,
    lamps = rope.lamps;
  let u = 0.24,
    dir = 1,
    pause = 0,
    climb = 0,
    lb = 0,
    la = null, // his joke: [which, how long]
    rush = false,
    sag = 0;
  l.onTap = () => {
    if (P.white) return (sfx.knock(), void setTimeout(() => sfx.giggle(), 350));
    if (la || rush) return;
    la = [lb, 0];
    lb = (lb + 1) % 3;
  };
  const light = q => {
    if (q.on) return false;
    q.on = true;
    q.jig = 1;
    if (near(l, 14)) sfx.note(392 * 2 ** (Math.round(q.u * 12) / 12));
    return true;
  };
  const hang = dt => {
    const E = 0.09;
    let want = 0.16;
    if (la) {
      const was = la[1],
        t = (la[1] += dt),
        at = s => was < s && t >= s;
      if (la[0] === 0) {
        show(l, t < 0.7 ? 0 : 3 + (Math.floor((t - 0.7) / 0.75) % 2));
        if (t > 4.4) la = null;
      } else if (la[0] === 1) {
        // (he yawns so long that the whole string goes down with him; and up it jumps)
        show(l, t < 0.4 ? 0 : t < 2.6 ? 5 : 0);
        if (at(0.4)) sfx.sigh();
        want = t > 0.4 && t < 2.6 ? 1.75 : 0.16;
        if (at(2.6)) {
          sfx.boing();
          for (const q of lamps) q.jig = 1;
        }
        if (t > 3.6) la = null;
      } else {
        show(l, t < 0.8 ? 5 : t < 4.6 ? 6 : 0);
        if (at(0.1)) sfx.sigh();
        want = t > 0.8 && t < 4.6 ? 0.55 : 0.16;
        lamps.forEach((_, i) => {
          if (!at(1.4 + i * 0.2)) return;
          // (the farthest from him first)
          const far = lamps.filter(q => q.on).sort((a, b) => Math.abs(b.u - u) - Math.abs(a.u - u))[0];
          if (!far) return;
          far.on = false;
          sfx.note(784 / 2 ** (i / 12));
        });
        if (at(4.6)) {
          l.hopV = 2;
          sfx.squeak();
        }
        if (t > 5.1) {
          la = null;
          rush = true;
          dir = u > 0.5 ? 1 : -1;
        }
      }
    } else {
      const v = rush ? 0.42 : 0.011;
      if (pause > 0) {
        pause -= dt;
        show(l, 2);
      } else {
        const before = u;
        u += dir * v * dt;
        climb += v * dt * rope.long;
        show(l, Math.floor(climb / (rush ? 0.2 : 0.09)) % 2);
        for (const q of lamps) if ((before - q.u) * (u - q.u) <= 0 && light(q) && !rush) pause = 1.1;
        if (u < E || u > 1 - E) {
          u = Math.max(E, Math.min(1 - E, u));
          // (the last one at either end he reaches from where he is)
          light(dir > 0 ? lamps.at(-1) : lamps[0]);
          dir = -dir;
          if (rush && lamps.every(q => q.on)) {
            rush = false;
            pause = 2.5;
            for (const q of lamps) q.jig = 1;
            sfx.chime();
          }
        }
      }
    }
    sag += (want - sag) * Math.min(1, dt * (want > sag ? 1.6 : 6));
    rope.sag(u, sag);
    l.face = dir;
  };
  const place = () => {
    const [x, y, z] = rope.at(u);
    [l.x, l.z] = S.at([x, z + 0.06]);
    l.floatY = l.y = y - l.H * 0.93;
  };
  rope.sag(u, 0.16);
  place();

  /* ---------------- the unwrapping: everybody is there ---------------- */
  const [px, pz] = SPOTS.parcels,
    PANDA_AT = [px - 0.45, pz - 2.55],
    LION_AT = [px + 3.15, pz - 0.95],
    // (out by the doors, behind the camera)
    // (through the doors, and then home through the jungle: on a phone held upright a good stretch before the doors is in the picture)
    LION_OUT = [
      [-2.8, 31],
      [-10.5, 36.4]
    ],
    LION_IN = [2.4, 26.8],
    // how he cheers: [from when, which drawing]
    CHEERS = [
      [[0, 5], [0.5, 6], [1.1, 7], [2.2, 4]], // prettier-ignore
      [[0, 8], [0.7, 9], [1.9, 10], [2.7, 11], [2.85, 12], [3.0, 11], [3.15, 12], [3.3, 13], [5, 4]] // prettier-ignore
    ];
  let coming = null, // on their way to the parcels: { cart, lion }
    party = null, // null: not looked yet
    cheer = null, // [which time, how long]
    times = 0,
    bye = null, // the lion on his way out
    flown = -1;
  const lion = { f: null, joy: 0 };
  const fetch = is => {
    const L0 = fair.parts.lion,
      B = fair.parts.parrot;
    if (!L0?.f || !B?.f) return false;
    lion.f = L0.f;
    lion.bird = B.f;
    if (is) {
      L0.lend(true);
      B.lend(true);
      [lion.f.x, lion.f.z] = S.at(LION_AT);
      lion.f.face = -1;
      lion.f.setFrame(4);
      times = 0;
    }
    return true;
  };
  const guestsFromAfar = dt => {
    const f = lion.f,
      b = lion.bird;
    f.g.visible = true;
    b.g.visible = flown < 1.6;
    let n = bye || coming?.lion ? 13 : 4;
    if (cheer) {
      const was = cheer[1],
        t = (cheer[1] += dt),
        list = CHEERS[cheer[0]],
        at = s => was < s && t >= s;
      for (const [s, k] of list) if (t >= s) n = k;
      if (cheer[0] === 0 && at(0.5)) sfx.meow();
      if (cheer[0] === 1) {
        if (at(0.7)) {
          sfx.lion();
          b.hopV = 3;
          for (const q of [p, girl]) q.hopV = 2.2;
        }
        f.lean = t > 0.7 && t < 1.9 ? Math.sin(t * 60) * 0.015 : 0;
        if (at(3.3)) f.hopV = 1.4;
      }
      if (t > list.at(-1)[0]) cheer = null;
    }
    if (coming?.lion && coming.wait < 2.3 && leap(S, lion, ...S.at(LION_AT), dt)) {
      coming.lion = false;
      f.face = -1;
      f.hopV = 1.6;
    }
    if (bye) {
      const [x, z] = S.at(LION_OUT[bye.leg]);
      if ((bye.wait -= dt) <= 0 && leap(S, lion, x, z, dt) && ++bye.leg === LION_OUT.length) bye = null;
    }
    if (f.frame !== n) f.setFrame(n);
    // the parrot on his head; and when the lion goes he flies ahead, up and away
    if (flown < 0) {
      b.x = f.x + f.face * 0.12;
      b.z = f.z + 0.02;
      b.floatY = b.y = (f.y || 0) + (f.lift || 0) + (n === 8 || n === 9 ? 1.2 : 1.3);
      b.face = f.face;
      b.lean = f.lean;
      if (b.frame !== (cheer ? 4 + (Math.floor(cheer[1] / 0.13) % 2) : 0))
        b.setFrame(cheer ? 4 + (Math.floor(cheer[1] / 0.13) % 2) : 0);
      if (bye && bye.wait < 0.4) {
        flown = 0;
        if (near(b)) sfx.flutter();
      }
    } else if (flown < 1.6) {
      flown += dt;
      b.x += dt * 1.6;
      b.z += dt * 3.4;
      b.floatY = b.y = b.y + dt * 3;
      b.face = 1;
      b.lean = 0;
      b.setFrame(Math.floor(flown / 0.14) % 2);
    }
    if (!party && !bye && (flown < 0 || flown >= 1.6)) letGo();
  };
  const letGo = () => {
    fair.parts.lion.lend(false);
    fair.parts.parrot.lend(false);
    lion.f = null;
    flown = -1;
    cheer = null;
  };
  const gather = dt => {
    const is = fair.at() === 'party';
    if (is !== party) {
      // (the surprise: the cart is where it always is until they all come, and then it rolls; the lion trots in from the doors)
      if (is && fair.parts.staged === 'wait') return;
      if (is) {
        if (!fetch(true)) return;
        // (the cart only when the parcels are past: its place is between their two ways)
        coming = fair.parts.staged === 'come' ? { cart: true, lion: true, wait: 4.2 } : null;
        if (coming) [lion.f.x, lion.f.z] = S.at(LION_IN);
        else [p.x, p.z] = S.at(PANDA_AT);
        p.face = 1;
        tour = null;
        M.on = false;
        for (const q of lamps) q.on = true;
      } else if (party) {
        coming = null;
        // (home again: the cart rolls back once the guests are past, the lion goes out by the doors. She is gone already, or the game was opened here: they just are)
        const here = S.where() === 'regenboog' && Math.hypot(p.x - S.at(PANDA_AT)[0], p.z - S.at(PANDA_AT)[1]) < 1;
        tour = here ? { s: { way: [[-3.6, 18.3]] }, i: 0, back: true, t: 0, wait: 3.2 } : null;
        if (!here) [p.x, p.z] = S.at(HOME);
        if (here) bye = { wait: 1.4, leg: 0 };
        else if (lion.f) letGo();
        next = 14;
      }
      party = is;
    }
    if (lion.f) guestsFromAfar(dt);
  };
  /** a parcel is open: up goes the popcorn, over everybody's heads */
  const hurray = () => {
    if (!party) return;
    act = [1, 0];
    show(m, 4);
    m.hopV = 2;
    for (const q of lamps) q.jig = 1;
    if (lion.f) {
      cheer = [Math.min(1, times), 0];
      times++;
    }
  };

  let first = true,
    march = false,
    lent = false;
  /** the cart in the parade (fair-parade.js): lent for as long as it marches, and then it rolls home by itself */
  const cart = {
    f: p,
    free: () => !tour && !act && !M.on && !party && !lion.f,
    /** out of the picture for as long as it is lent (fair-square.js lend): no round, no joke; home again afterwards */
    lend(is) {
      lent = is;
      march = false;
      tour = act = null;
      M.on = false;
      // (the basket was down: up again with it)
      for (const q of [...basket, string]) q.visible = false;
      m.lean = 0;
      next = 30;
      [p.x, p.z] = S.at(HOME);
      p.lean = p.lift = 0;
      p.face = 1;
      show(p, 0);
      p.g.visible = !is;
    },
    march(is) {
      march = is;
      if (!is) {
        // (home round the west side or the east side of the middle, whichever it stands at)
        const [x, z] = [p.x - ox, p.z - oz];
        tour = { s: { way: z > 18 ? [[x < -3 ? -6.7 : 0.2, 17.2]] : [] }, i: z > 18 ? 0 : -1, back: true, t: 0 };
        next = 30;
      }
    },
    to(x, z, dt) {
      const d = Math.hypot(x - p.x, z - p.z);
      if (d < 0.05) return (show(p, 0), true);
      const v = Math.min(d, 1.9 * dt);
      if (Math.abs(x - p.x) > 0.2) p.face = Math.sign(x - p.x);
      p.x += ((x - p.x) / d) * v;
      p.z += ((z - p.z) / d) * v;
      roll += v;
      show(p, 1 + (Math.floor(roll / 0.32) % 2));
      return false;
    },
    pose: n => !act && show(p, 1 + n),
    pop: () => !act && burst(4, 3.2)
  };
  return {
    hurray,
    cart,
    step(dt) {
      const white = fair.white();
      for (const q of [P, L, M])
        {
          // (at the surprise each turns round as the colour comes past: fair-street.js reveal)
          const now = white && !(fair.coloured != null && q.f.z - oz >= fair.coloured);
          if (white && !now && q.white && !q.spin) q.spin = 0.001;
          if (q.spin) {
            q.spin = Math.min(1, q.spin + dt / 0.5);
            q.f.pose.rotation.y = q.spin < 0.5 ? q.spin * Math.PI : (q.spin - 1) * Math.PI;
          }
          if (q.white !== now && !(q.spin && q.spin < 0.5)) {
            q.white = now;
            q.f.become(now ? q.bare : q.spec);
            q.f.frame = null;
          }
          // (broken off halfway: straight again)
          if (q.spin && now) q.f.pose.rotation.y = 0;
          if (q.spin >= 1 || now) q.spin = 0;
        }
      // (nobody at the window while it is white)
      m.g.visible = !white;
      fly(dt);
      if (white) return;
      if (first) {
        first = false;
        // (some are still to be lit: he is not that quick)
        if (fair.at() !== 'party') lamps.forEach((q, i) => (q.on = i < 4 || i > 9));
      }
      gather(dt);
      const film = S.playing();
      if (lent) p.g.visible = false;
      else if (act) {
        if (!joke(dt)) {
          act = null;
          p.lean = 0;
        }
      } else if (march) next = 30;
      else if (party && coming?.cart) {
        if ((coming.wait -= dt) > 0) show(p, 6);
        else if (cart.to(...S.at(PANDA_AT), dt)) {
          coming.cart = false;
          p.face = 1;
        }
      } else if (party) show(p, 0);
      else if (!film) work(dt);
      if (party) show(m, act ? 4 : 0);
      else if (!film && !march) mole(dt);
      hang(dt);
      place();
    },
    figs: { panda: p, luiaard: l, mol: m },
    toys: {
      popcornkar: {
        state: () => ({
          party,
          lion: lion.f && [+(lion.f.x - ox).toFixed(1), +(lion.f.z - oz).toFixed(1)],
          bye: !!bye,
          at: [+(p.x - ox).toFixed(2), +(p.z - oz).toFixed(2)],
          tour: tour && { who: tour.s.who, i: tour.i, back: tour.back },
          act,
          next: +next.toFixed(1)
        }),
        go: () => (next = 0)
      },
      luiaard: { state: () => ({ u: +u.toFixed(3), act: la, rush, lit: lamps.filter(q => q.on).length }) },
      mol: { state: () => ({ on: !!M.on, t: +bt.toFixed(1), wish: +wish.toFixed(1) }), go: () => (wish = 0) }
    },
    spots: { popcornkar: [HOME[0], 0.9, HOME[1]] }
  };
}
