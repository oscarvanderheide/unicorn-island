// The teacups on the garden's lawn (docs/islands/regenboog-townhall.md, "What moves"). A big round saucer that turns, four cups
// on it that each spin by themselves, and a teapot in the middle that blows bubbles: the harder the cups go, the more.
//   white      a tap: half a turn, three slow notes, and the cup she touched goes round once. Somebody in there giggles
//   a tap      at once it slows down and stands still within about three seconds, cups and all, never faster than it went. All three walk
//              to their cups (hers is the one she tapped) and hop in together; and only then it starts again
//   the bather in the fourth cup lives a capybara (fair-bather.js), up to its chest in hot tea, an orange on its head. It stays as calm
//              as can be: only the orange leaves its head when its cup flies round, and spins above it till it is over. A tap: it
//              ducks, the orange floats, and up it comes with its cheeks full and blows; the orange dances on the jet, higher with
//              every tap, and drops back on its head
//   riding     a tap on any cup spins that one harder; a finger drawn over it turns it that way; left and right turn her own.
//              Past the middle they have their arms up. When she is giddy, or for a tap beside the saucer, it slows down and stops, they get
//              out, and whoever has gone round too often walks in curls for a moment
//   the pot    a tap rattles its lid. All the cups flat out at once: off goes the lid, on a fountain of bubbles
// Nothing is saved.
import { THREE, card, slab, circlePts, paper, whiteEdge } from './kit.js';
import { partCard } from './cardfield.js';
import { BITS } from './fair-folk.js';
import {
  ROUND,
  GAY,
  PALE,
  CUPS,
  PALE_CUP,
  cupBack,
  cupFront,
  cupEar,
  potBody,
  potLid,
  potEar,
  potSpout
} from './fair-teaset.js';
import { SPOTS } from './fair.js';
import { BATHER, ORANGE, JET } from './fair-bather.js';
import { run } from './sister.js';
import { coast } from './fair-play.js';

const TAU = Math.PI * 2,
  CREAM = '#fff4e2',
  ROSE = '#e8798f',
  MINT = '#7fcabb',
  // the saucer: how far round, how high; the cups: how far from its middle, their rim, and the tea in them
  EDGE = 2.85,
  FLOOR = 0.24,
  R = 1.95,
  // the drawings' measure to the world's
  CUP = 178,
  POT = 164,
  RIM = FLOOR + 105 / CUP,
  FRONT = Math.PI / 2,
  // the pot's lid; and how far before and behind somebody in a cup its two cards stand
  TOP = 196 / POT,
  LAYER = 0.16,
  // spinning: as fast as it goes; from here on they have their arms up; so much of it and she is giddy
  MAX = 11,
  WILD = 4,
  GIDDY = 36;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  smooth = k => k * k * (3 - 2 * k),
  // an angle, 0 .. TAU
  round = a => ((a % TAU) + TAU) % TAU,
  // looks right or left, somewhere on its way round
  facing = a => (Math.sin(a) >= 0 ? 1 : -1);

export function teacups(S, fair) {
  const { girl, sfx, root } = S,
    [cx, cz] = SPOTS.carousel,
    [wx, wz] = S.at([cx, cz]);

  /** the coloured one and its blank one, turned and moved together */
  const both = g => {
    const w = fair.twin(g);
    root.add(g, w);
    S.glue(g);
    S.glue(w);
    return [g, w];
  };

  /* ---------------- the saucer, with a scalloped edge and little lamps ---------------- */
  const dish = new THREE.Group();
  dish.add(slab(circlePts(EDGE, 841, 40), FLOOR, 0.05, paper(CREAM), whiteEdge));
  dish.add(slab(circlePts(2.56, 843, 40), FLOOR + 0.012, 0.012, paper(MINT), whiteEdge));
  dish.add(slab(circlePts(1.1, 844, 32), FLOOR + 0.024, 0.012, paper(CREAM), whiteEdge));
  for (let i = 0, n = 20; i < n; i++) {
    const s = new THREE.Group(),
      h = EDGE * Math.tan(Math.PI / n),
      hem = card(
        [
          [-h, 0],
          [-h, -0.09],
          [-h * 0.6, -0.19],
          [0, -0.225],
          [h * 0.6, -0.19],
          [h, -0.09],
          [h, 0]
        ],
        0.04,
        paper(i % 2 ? ROSE : CREAM),
        whiteEdge
      ),
      lamp = card(
        circlePts(0.075, 5 + i, 10),
        0.03,
        paper('#ffeeb0', { extra: { emissive: '#ffd36a', emissiveIntensity: 0.8 } }),
        whiteEdge
      );
    hem.position.set(0, FLOOR, EDGE - 0.02);
    lamp.position.set(h, FLOOR - 0.05, EDGE + 0.03);
    s.add(hem, lamp);
    s.rotation.y = (i / n) * TAU;
    dish.add(s);
  }
  /* ---------------- cups and pot: flat cards, one behind the other, that turn to the camera as everybody does. What makes them
     go round: the dots, in steps, and an ear (and a spout) that slides past in front and behind ---------------- */
  /** one of them, in colour or blank. `parts` { name: [cards], ... } on the group, all of them hidden */
  const build = specs => {
    const g = new THREE.Group(),
      parts = {};
    for (const [name, list, k] of specs)
      parts[name] = list.map(spec => {
        const m = partCard(spec, spec.h / k);
        m.visible = false;
        g.add(m);
        return m;
      });
    g.userData.live = g.userData.tapWhenVisible = true;
    root.add(g);
    return { g, parts };
  };
  const steps = fn => Array.from({ length: ROUND }, (_, f) => fn(f));
  const cupSet = (c, cols, dot) =>
      build([
        ['back', [cupBack(c, cols)], CUP],
        ['front', steps(f => cupFront(c, cols, dot, f)), CUP],
        ['ear', [cupEar(cols[0])], CUP]
      ]),
    potSet = c =>
      build([
        ['body', steps(f => potBody(c, f)), POT],
        ['lid', [potLid(c)], POT],
        ['ear', [potEar(c)], POT],
        ['spout', [potSpout(c)], POT]
      ]);
  /** an ear or a spout at `a` (0: in front): `far` from the middle, its foot `y` high; edge on it is still a strip of card */
  const slide = (m, a, far, wide, y, deep) => {
    const s = Math.sin(a),
      k = Math.cos(a),
      flip = Math.sign(s) || 1;
    m.visible = true;
    m.position.set(s * (far + wide * Math.abs(s)), y - k * 0.045, k > 0 ? deep : -deep);
    m.scale.x = flip * Math.max(0.24, Math.abs(s));
  };
  /** which of the drawings: an eighth of a turn, in ROUND steps */
  const step5 = a => Math.floor((round(a) / (TAU / 8)) * ROUND) % ROUND;
  const only = (list, n) => list.forEach((m, i) => (m.visible = i === n));
  const toCamera = g => {
    const [ax, az] = S.camAt(),
      [gx, gz] = S.at([g.position.x, g.position.z]);
    g.rotation.y = Math.atan2(ax - gx, az - gz) * 0.85;
  };

  const cups = CUPS.map((cols, i) => ({
    sets: [cupSet(GAY, cols, GAY.rim), cupSet(PALE, PALE_CUP, PALE.potDots)],
    // (`a` its place on the saucer, `ang` how far it has gone round by itself, `w` how fast, `who` sits in it)
    a: (i / 4) * TAU + 0.4,
    ang: i * 1.3,
    w: 0,
    who: null
  }));
  const pots = [potSet(GAY), potSet(PALE)],
    dishes = both(dish);
  for (const d of dishes) d.position.set(cx, 0, cz);
  S.solid({ x: cx, z: cz, r: EDGE - 0.05 });

  /* ---------------- bubbles out of the spout: they drift up; a tap, or time, and one bursts ---------------- */
  const [ox, oz] = S.at([0, 0]);
  const bubbles = Array.from({ length: 14 }, () => {
    const m = partCard(BITS.bel, 1);
    m.visible = false;
    m.userData.walkIn = true;
    root.add(m);
    return { m, on: false };
  });
  const burst = b => {
    if (!b.on) return;
    b.on = b.m.visible = false;
    if (S.audible(b.x, b.z, 9)) sfx.pop();
  };
  const blow = (x, y, z, up = 0.5, out = 0.4) => {
    const b = bubbles.find(q => !q.on);
    if (!b) return;
    const a = Math.random() * TAU;
    Object.assign(b, {
      on: true,
      t: 0,
      x,
      y,
      z,
      up,
      r: 0.13 + Math.random() * 0.2,
      dx: Math.cos(a) * out,
      dz: Math.sin(a) * out * 0.5,
      life: 2 + Math.random() * 2.4
    });
    b.m.visible = true;
  };
  for (const b of bubbles) S.tap(b.m, () => burst(b));

  /* ---------------- how it goes round ---------------- */
  let turn = 0,
    speed = 0,
    // coming to rest after a tap ({ go: its coast, until: how long it waits for her there }); null: it goes as it likes
    halt = null,
    push = 0,
    notes = 0,
    rides = 0,
    owed = 0,
    lidY = 0,
    lidV = 0,
    rattle = 0,
    popped = 0,
    // the ride: { does: 'in' | 'go' | 'slow' | 'out', her }
    on = null;
  const place = c => c.a - turn,
    spot = (th, r) => S.at([cx + Math.cos(th) * r, cz + Math.sin(th) * r]);
  const whirl = (c, by) => {
    c.w = clamp(c.w + (c.w < 0 ? -by : by), -MAX, MAX);
  };
  /** how far from right behind the pot the nearest cup is, once the saucer has turned `by` further */
  const clear = by => {
    const a = round(place(cups[0]) - by - FRONT) % (Math.PI / 2);
    return Math.min(a, Math.PI / 2 - a);
  };
  /** stop, within about three seconds and no faster than it goes: where no cup is right behind the pot and, if it can, with
   *  cup `c` on the near side */
  const stop = (c, wait = 1) => {
    const v = Math.max(speed, 0.05);
    let best = 0,
      score = -Infinity;
    for (let d = v * 0.5; d <= v * 2.7; d += v * 0.05) {
      const s = Math.min(clear(d), 0.36) * 10 + (c && Math.sin(place(c) - d) > 0.3 ? 1 : 0) - d / v / 20;
      if (s > score) [best, score] = [d, s];
    }
    halt = { go: coast(v, best), left: best, until: wait };
  };
  const lidUp = v => {
    if (lidY > 0.02) return;
    lidV = v;
    sfx.boing();
  };
  const tapPot = () => {
    if (fair.white()) return tapWhite(cups[0]);
    rattle = 0.7;
    sfx.knock();
    owed += 4;
    if (Math.random() < 0.4) lidUp(3.2);
  };

  /* ---------------- somebody gets in, sits in it, and gets out. Each of them has a place beside the saucer, `th` ---------------- */
  const sit = (c, q, dt) => {
    const f = q.f,
      [x, z] = spot(place(c), R),
      fast = Math.abs(c.w);
    q.k = Math.min(1, q.k + dt / 0.55);
    const e = smooth(q.k);
    f.x = q.from[0] + (x - q.from[0]) * e;
    f.z = q.from[1] + (z - q.from[1]) * e;
    f.lift = q.deep * e + Math.sin(q.k * Math.PI) * 0.65;
    f.walking = false;
    q.giddy = (q.giddy || 0) + Math.max(0, fast - 3) * dt;
    if (q.k < 0.6) return;
    f.lean = Math.sin(q.t * 9) * Math.min(0.14, fast * 0.014);
    if (q.kind === 'kid') {
      // (four drawings of her, one after the other: that is how somebody of paper goes round)
      const s = Math.sin(c.ang),
        k = Math.cos(c.ang);
      f.view = k > 0.7 ? 'front' : k < -0.7 ? 'back' : 'side';
      if (f.view === 'side') f.face = Math.sign(s) || 1;
      f.poseName = fast > WILD ? 'up' : null;
    } else if (q.kind === 'uni') {
      f.view = 'side';
      f.face = facing(c.ang);
    }
  };
  /** out again to its place beside the saucer; true once there, and steady on its feet */
  const out = (q, dt) => {
    const f = q.f,
      [x, z] = spot(q.th, EDGE + 0.5);
    f.yaw = null;
    f.poseName = null;
    if (q.off < 1) {
      if (!q.off) {
        q.from = [f.x, f.z];
        q.high = f.lift;
        sfx.hop();
      }
      q.off = Math.min(1, q.off + dt / 0.5);
      f.x = q.from[0] + (x - q.from[0]) * q.off;
      f.z = q.from[1] + (z - q.from[1]) * q.off;
      f.lift = q.high * (1 - q.off) + Math.sin(q.off * Math.PI) * 0.45;
      f.view = q.kind === 'kid' ? 'front' : 'side';
      f.lean = 0;
      q.reel = 0;
      return false;
    }
    f.lift = 0;
    // (too often round: in curls, and the head goes on turning for a while)
    const long = q.giddy > GIDDY * 0.5 ? 2.4 : 0;
    q.reel += dt;
    const u = Math.min(1, long ? q.reel / long : 1),
      s = Math.sin(u * Math.PI);
    f.x = x + Math.sin(q.reel * 4.2) * 0.42 * s;
    f.z = z + (1 - Math.cos(q.reel * 4.2)) * 0.16 * s;
    f.lean = Math.sin(q.reel * 5.3) * 0.3 * s;
    if (long && q.kind === 'kid') {
      const v = Math.floor(q.reel / 0.22) % 4;
      f.view = u >= 1 || !(v % 2) ? 'front' : 'side';
      f.face = v === 1 ? 1 : -1;
    }
    f.walking = u < 1;
    if (u < 1) return false;
    f.lean = 0;
    f.walking = false;
    return true;
  };
  const into = (c, q) => {
    c.who = q;
    q.cup = c;
    q.k = 0;
    q.off = 0;
    q.giddy = 0;
    q.from = [q.f.x, q.f.z];
    q.f.yaw = null;
    sfx.hop();
  };

  /* ---------------- who lives in the last cup, in its hot bath ---------------- */
  const bath = S.figure('kermiscapibara', BATHER),
    orange = partCard(ORANGE, 0.27),
    jets = [0, 1].map(f => partCard(JET(f), 0.75)),
    // (`does`: calm, look, sink, under, up, blow, land; `t` for how long; `high` the jet; `fly` how far the orange is off its head)
    hot = {
      kind: 'bath',
      f: bath,
      k: 1,
      off: 0,
      does: 'calm',
      t: 0,
      face: 1,
      high: 0,
      goal: 0,
      long: 0,
      fly: 0,
      spin: 0,
      from: [0, 0]
    },
    tub = cups[3],
    // (above the cup's foot: how high it sits, the top of its head, the tea, its lips; and how far its lips are from the middle)
    SITS = 0.36,
    HEAD = 1.19,
    TEA = 0.6,
    LIPS = 0.86,
    AHEAD = 0.44;
  tub.who = hot;
  bath.reach = 0.4;
  for (const m of [orange, ...jets]) {
    m.userData.live = m.userData.walkIn = m.userData.tapWhenVisible = true;
    m.visible = false;
    root.add(m);
  }
  const goes = does => {
    hot.does = does;
    hot.t = 0;
  };
  const dip = () => {
    if (hot.does === 'calm') {
      hot.face = facing(tub.ang);
      goes('look');
      sfx.pop();
    } else if (hot.does === 'under') hot.t = 9;
    else if (hot.does === 'blow') {
      // (every tap a harder one)
      hot.goal = Math.min(2.6, hot.goal + 0.5);
      hot.long = Math.min(4, hot.t + 1.5);
      sfx.splash(0.6);
    }
  };
  const stepBath = (dt, white) => {
    const q = hot,
      f = bath,
      c = tub,
      fast = Math.abs(c.w),
      was = q.t,
      [x, z] = spot(place(c), R);
    q.t += dt;
    f.g.visible = !white && q.does !== 'under';
    orange.visible = !white;
    for (const m of jets) m.visible = false;
    if (white) return goes('calm');
    [f.x, f.z] = [x, z];
    let frame = 1,
      up = SITS,
      // the orange: how far ahead of the middle, how high its foot
      ahead = 0,
      high = HEAD;
    if (q.does === 'calm') {
      const k = Math.cos(c.ang);
      // (from the side as long as can be: that is how one knows it)
      frame = k > 0.88 ? 3 : k < -0.88 ? 4 : 0;
      q.face = frame ? 1 : facing(c.ang);
      // (its cup flies round: the orange stays behind in the air, turning; and settles again)
      q.fly += ((fast > WILD ? 1 : 0) - q.fly) * Math.min(1, dt * (fast > WILD ? 6 : 4));
      if (q.fly > 0.3) q.spin -= c.w * dt * 1.3;
      else q.spin -= Math.atan2(Math.sin(q.spin), Math.cos(q.spin)) * Math.min(1, dt * 12);
      high += q.fly * (0.2 + 0.07 * Math.sin(q.t * 11));
    } else if (q.does === 'look') {
      if (q.t > 0.35) goes('sink');
    } else if (q.does === 'sink') {
      const k = Math.min(1, q.t / 0.3);
      frame = 2;
      up = SITS - 0.62 * k * k;
      ahead = AHEAD * 0.8 * k;
      high = Math.max(TEA, HEAD - 0.62 * k * k);
      if (k >= 1) {
        goes('under');
        sfx.blub();
      }
    } else if (q.does === 'under') {
      ahead = AHEAD * 0.8;
      high = TEA + Math.sin(q.t * 7) * 0.025;
      if (Math.floor(was / 0.4) !== Math.floor(q.t / 0.4)) {
        sfx.blub();
        blow(x - q.face * 0.12, FLOOR + 0.75, z + 0.05, 0.35, 0.15);
      }
      if (q.t > 1.5) {
        goes('up');
        sfx.splash();
        S.confetti(x, FLOOR + 0.8, z + 0.1, ['#f1cba0', '#fbe8cf', '#d99a6c'], 12, S.circleGeo, 1.8);
      }
    } else if (q.does === 'up') {
      const k = Math.min(1, q.t / 0.22);
      frame = 2;
      up = SITS - 0.62 * (1 - k) + Math.sin(k * Math.PI) * 0.08;
      ahead = AHEAD * (0.8 + 0.2 * k);
      high = TEA + (LIPS - TEA) * k;
      if (k >= 1) {
        goes('blow');
        Object.assign(q, { high: 0, goal: 1, long: 2 });
        sfx.splash(0.7);
      }
    } else if (q.does === 'blow') {
      frame = 2;
      const done = q.t > q.long;
      q.high += ((done ? 0 : q.goal) - q.high) * Math.min(1, dt * (done ? 14 : 8));
      const m = jets[Math.floor(q.t / 0.11) % 2],
        tall = Math.max(0.05, q.high);
      m.visible = true;
      m.scale.set(q.face * (0.9 + 0.1 * tall), tall, 1);
      m.position.set(x - ox + q.face * AHEAD, FLOOR + LIPS, z - oz + 0.05);
      m.rotation.y = orange.rotation.y;
      ahead = AHEAD;
      high = LIPS + 0.6 * tall + Math.sin(q.t * 13) * 0.035;
      q.spin -= q.face * dt * 5;
      if (Math.random() < dt * 9)
        S.confetti(x + q.face * AHEAD, FLOOR + high, z + 0.1, ['#f1cba0', '#fbe8cf'], 1, S.circleGeo, 1.2);
      if (done && q.high < 0.5) {
        q.from = [ahead, high];
        goes('land');
      }
    } else {
      // (the last puff flips it over, back where it belongs)
      const k = Math.min(1, q.t / 0.45);
      frame = q.t < 0.2 ? 2 : 1;
      ahead = q.from[0] * (1 - k);
      high = q.from[1] + (HEAD - q.from[1]) * k + Math.sin(k * Math.PI) * 0.45;
      q.spin += (0 - Math.atan2(Math.sin(q.spin), Math.cos(q.spin)) * 0.2) * k;
      if (k >= 1 && was < 0.45) {
        f.hopV = 0.6;
        sfx.knock();
      }
      if (q.t > 1.3) goes('calm');
    }
    if (f.frame !== frame) f.setFrame(frame);
    f.face = q.face;
    f.lift = FLOOR + up;
    f.lean = 0;
    const [ax, az] = S.camAt();
    orange.rotation.set(0, Math.atan2(ax - x, az - z) * 0.85, 0);
    orange.position.set(x - ox + q.face * ahead, FLOOR + high, z - oz + 0.07);
    // (about its middle)
    orange.rotation.z = q.spin;
    orange.position.x += Math.sin(q.spin) * 0.12;
    orange.position.y += (1 - Math.cos(q.spin)) * 0.12;
  };
  bath.onTap = () => tapCup(tub);
  for (const m of [orange, ...jets]) S.tap(m, () => tapCup(tub));

  /* ---------------- she rides ---------------- */
  const ride = c => {
    if (S.playing()) return;
    rides++;
    const z = S.zus(),
      u = S.uni,
      her = { kind: 'kid', f: girl, deep: 0.43, t: 0, k: 0 },
      them = [her];
    if (z && z.out && Math.hypot(z.x - girl.x, z.z - girl.z) < 9)
      them.push({ kind: 'kid', f: z, deep: 0.36, t: 0, k: 0 });
    if (u && !u.away && u.g.visible && Math.hypot(u.x - girl.x, u.z - girl.z) < 9)
      them.push({ kind: 'uni', f: u, deep: clamp(RIM + 0.84 - (u.H || 1.1), 0.3, 0.6), t: 0, k: 0 });
    let t = 0,
      rest = 0;
    on = { does: 'in', her, leave: () => leave() };
    // (stopped already by the tap; else now)
    if (!halt) stop(c);
    halt.until = Infinity;
    // where each cup comes to stand; her own is the one she tapped, or the nearest; the others' so that nobody's way crosses another's:
    // round the saucer they stand in the same order as their cups, with `at` counted from the back, the way round that nobody takes
    const at = th => round(th + Math.PI / 2),
      stands = q => at(Math.atan2(q.f.z - wz, q.f.x - wx)),
      final = q => place(q) - halt.left,
      free = cups.filter(q => !q.who);
    her.mine = c && !c.who ? c : free.slice().sort((a, b) => Math.sin(final(b)) - Math.sin(final(a)))[0];
    const others = them.slice(1),
      rest2 = free.filter(q => q !== her.mine).map(q => [q, at(final(q))]);
    let best = null,
      least = Infinity;
    const pick = (got, left2) => {
      if (got.length === others.length) {
        const all = [[her, at(final(her.mine))], ...others.map((q, i) => [q, got[i][1]])];
        let cost = 0;
        for (const [q, a] of all) cost += Math.abs(a - stands(q));
        for (const [q, a] of all)
          for (const [o, b] of all) if (q !== o && (stands(q) - stands(o)) * (a - b) < 0) cost += 20;
        if (cost < least) [best, least] = [got, cost];
        return;
      }
      for (const x of left2)
        pick(
          [...got, x],
          left2.filter(y => y !== x)
        );
    };
    pick([], rest2);
    others.forEach((q, i) => (q.mine = best[i][0]));
    for (const q of them) q.to = spot(final(q.mine), EDGE + 0.5);
    const goOn = does => {
      on.does = does;
      rest = 0;
    };
    const leave = () => {
      if (on.does !== 'go') return;
      goOn('slow');
      stop(her.cup, Infinity);
    };
    /** the cup under a finger; the pot; or null, beside the saucer */
    const under = (px, py) => {
      const near = cups.map(c => {
        const [x, z] = spot(place(c), R),
          [sx, sy] = S.onScreen(x, 0.8, z);
        return [Math.hypot(px - sx, (py - sy) * 1.1), c];
      });
      near.sort((a, b) => a[0] - b[0]);
      const [mx, my] = S.onScreen(wx, FLOOR, wz),
        [ex] = S.onScreen(wx + EDGE, FLOOR, wz),
        [px0, py0] = S.onScreen(wx, 1.5, wz),
        unit = Math.abs(ex - mx);
      if (Math.hypot(px - px0, py - py0) < unit * 0.24 && near[0][0] > unit * 0.2) return 'pot';
      if (near[0][0] < unit * 0.4 || Math.hypot((px - mx) / (unit * 1.02), (py - my) / (unit * 0.62)) < 1)
        return near[0][1];
      return null;
    };
    S.play({
      name: 'theekopjes',
      rate: 1.6,
      look: S.at([cx, cz + 1.4]),
      shot: { fx: 1, fz: 1, lag: 0.9, min: 5, rise: 0.4, ly: 0.75, span: 9.2 },
      get off() {
        return on.does === 'go' ? leave : null;
      },
      tip: {},
      touch(d, px, py) {
        const c = under(px, py);
        if (c === 'pot') tapPot();
        else if (!c) {
          // (beside the cups: her own one then. Out she gets by the button)
          if (on.does === 'go') whirl(her.cup, 2.6);
          sfx.chime();
        } else {
          if (c === tub) dip();
          // (not before everybody sits: a giggle, and that is all)
          if (on.does !== 'go') {
            sfx.giggle();
            return true;
          }
          // (a push at once, the way it goes; and the finger may take it further, or turn it back)
          let x = px,
            far = 0;
          whirl(c, 2.6);
          sfx.chime();
          if (Math.random() < 0.4) sfx.giggle();
          const [mx] = S.onScreen(wx, 1, wz),
            [ex] = S.onScreen(wx + 1, 1, wz),
            unit = Math.abs(ex - mx) || 60;
          return {
            move(nx) {
              const by = (nx - x) / (unit * 0.7);
              if (far < 0.25 && far + Math.abs(by) >= 0.25 && Math.sign(by) !== Math.sign(c.w)) c.w *= -0.2;
              far += Math.abs(by);
              x = nx;
              c.w = clamp(c.w + by * 2.6, -MAX, MAX);
            },
            end() {}
          };
        }
        return true;
      },
      step(dt, inp) {
        t += dt;
        // (while they get in and out: the line before the saucer as well)
        S.playing().shot.span = on.does === 'go' || on.does === 'slow' ? 9.2 : 11;
        const mine = her.cup;
        if (inp && on.does === 'go') {
          if (inp.act) whirl(mine, 2.6);
          if (inp.x) mine.w = clamp(mine.w + inp.x * 7 * dt, -MAX, MAX);
          if (inp.y > 0.5) leave();
        }
        if (on.does === 'go' && (rest += dt) > 34) leave();
        if (her.giddy > GIDDY) leave();
        // (away from it with the stick while nobody has got in yet)
        if (inp?.y > 0.5 && t > 1 && on.does === 'in' && them.every(q => !q.cup)) for (const q of them) q.done = true;
        const calm = !halt?.go && Math.abs(speed) < 0.01 && cups.every(c => Math.abs(c.w) < 0.12);
        if (on.does === 'in') {
          // (all at the same time: once everybody stands by their cup and nothing moves, they hop in together)
          if (calm && them.every(q => !q.cup && !q.done && (q.there || t > 7))) for (const q of them) into(q.mine, q);
          else if (them.every(q => q.cup && q.k >= 1) && (rest += dt) > 0.8) {
            goOn('go');
            halt = null;
            sfx.chime();
            sfx.cheer();
          }
        } else if (on.does === 'slow' && calm && (rest += dt) > 0.3) goOn('out');
        them.forEach((q, i) => {
          const f = q.f;
          if (q.done) return;
          q.t += dt;
          if (q.kind === 'uni') f.busy = true;
          if (!q.cup) {
            q.there = run(f, ...q.to, dt, 3.4);
            if (q.there) f.view = q.kind === 'uni' ? 'side' : 'back';
            return;
          }
          if (on.does === 'out') {
            q.th ??= place(q.cup);
            // (one after the other)
            if (!q.off && i && !(them[i - 1].off > 0.6)) return sit(q.cup, q, dt);
            q.cup.who = null;
            if (out(q, dt)) {
              q.done = true;
              if (q.kind === 'uni') f.busy = false;
              if (q === her && q.giddy > GIDDY * 0.5) sfx.giggle();
            }
          } else sit(q.cup, q, dt);
        });
        if (!them.every(q => q.done)) return;
        on = null;
        halt = null;
        S.stopPlay();
        for (const { f } of them) [f.yaw, f.poseName, f.lift, f.lean, f.walking] = [null, null, 0, 0, false];
      }
    });
  };
  const tapWhite = c => {
    if (push > 0.05) return;
    push = 1;
    notes = 3;
    c.w = 5;
    sfx.boing();
    setTimeout(() => sfx.giggle(), 1100);
  };
  const tapCup = c => {
    if (fair.white()) return tapWhite(c);
    if (c === tub) return dip();
    sfx.knock();
    if (S.playing()) return;
    // (it begins to stop at the tap, and waits there for her)
    if (!halt) stop(c, 9);
    const [x, z] = spot(FRONT, EDGE + 0.5);
    S.walkThen(x, z, () => ride(c), 0.7);
  };
  for (const c of cups)
    for (const { g } of c.sets) S.tap(g, () => tapCup(c), g === c.sets[0].g ? 'theekopje' : undefined);
  // (the saucer itself: into the cup nearest to the front)
  for (const g of dishes)
    S.tap(
      g,
      () => tapCup(cups.filter(c => !c.who).sort((a, b) => Math.sin(place(b)) - Math.sin(place(a)))[0] || cups[0]),
      g === dish ? 'theekopjes' : undefined
    );
  for (const { g } of pots) S.tap(g, tapPot, g === pots[0].g ? 'theepot' : undefined);

  return {
    ride,
    step(dt) {
      const white = fair.white();
      // the saucer: slowly by itself; to the front for her, and still while they get in; and round
      const was = push;
      push = Math.max(0, push - dt * 0.42);
      if (white && notes && Math.floor(was * 3) !== Math.floor(push * 3)) sfx.note([523, 440, 349][3 - notes--]);
      // (a film or the story book took her out of it)
      if (on && S.playing()?.name !== 'theekopjes') {
        for (const c of cups) if (c !== tub) c.who = null;
        on = null;
        halt = null;
      }
      // (she went somewhere else after all)
      if (halt && !on && (white || (halt.until -= dt) < 0)) halt = null;
      if (halt) {
        const k = halt.go?.(dt);
        speed = k?.v ?? 0;
        turn += k?.by ?? 0;
        halt.left -= k?.by ?? 0;
        if (k?.done) halt.go = null;
      } else {
        const does = on?.does ?? 'line',
          goal = white ? push * 2.6 : does === 'go' ? 0.75 : does === 'line' ? 0.22 : 0;
        speed += (goal - speed) * Math.min(1, dt * (does === 'go' ? 1.2 : 3));
        turn += speed * dt;
      }
      for (const g of dishes) g.rotation.y = turn;
      const now = white ? 1 : 0;
      let sum = 0;
      for (const c of cups) {
        const th = place(c),
          still = halt && on?.does !== 'go',
          rest = white || still ? 0 : on?.does === 'go' ? 0.9 : 0.35,
          slow = still ? 1.6 : white ? 1.4 : 0.32;
        c.w += ((c.w < 0 ? -rest : rest) - c.w) * (1 - Math.exp(-dt * slow));
        c.ang += c.w * dt;
        sum += Math.abs(c.w);
        // (with it in the same frame, or whoever sits in it lags behind and through its card)
        if (c.who && c.who.k >= 1 && !c.who.off) [c.who.f.x, c.who.f.z] = spot(th, R);
        c.sets.forEach(({ g, parts }, i) => {
          g.visible = i === now;
          if (!g.visible) return;
          g.position.set(cx + Math.cos(th) * R, FLOOR, cz + Math.sin(th) * R);
          toCamera(g);
          only(parts.back, 0);
          parts.back[0].position.z = -LAYER;
          only(parts.front, step5(c.ang));
          for (const m of parts.front) m.position.z = LAYER;
          slide(parts.ear[0], c.ang, 0.45, 0.22, 0.3, LAYER + 0.04);
        });
      }
      stepBath(dt, white);
      // the pot: bubbles as hard as the cups go; and its lid
      const spout = turn + 1.1,
        there = S.where() === 'regenboog';
      if (!white && there) {
        owed += Math.max(0, sum - 5) * 0.09 * dt;
        if (owed >= 1) {
          owed = Math.min(6, owed) - Math.min(1, dt * 8);
          if (Math.random() < dt * 8) blow(wx + Math.sin(spout) * 1.35, FLOOR + 1.62, wz + 0.2);
        }
        if (sum > WILD * 5 && !popped) {
          popped = 7;
          lidUp(6.2);
          for (let i = 0; i < 9; i++) blow(wx, FLOOR + TOP + 0.2 + Math.random() * 0.5, wz, 0.9 + Math.random(), 1.3);
          sfx.giggle();
        }
      }
      popped = Math.max(0, popped - dt);
      rattle = Math.max(rattle - dt, !white && sum > 18 ? 0.2 : 0, 0);
      if (lidV || lidY) {
        lidV -= 9 * dt;
        lidY += lidV * dt;
        if (lidY <= 0) {
          lidY = lidV = 0;
          sfx.knock();
        }
      }
      pots.forEach(({ g, parts }, i) => {
        g.visible = i === now;
        if (!g.visible) return;
        g.position.set(cx, FLOOR, cz);
        toCamera(g);
        only(parts.body, step5(turn));
        slide(parts.ear[0], spout + Math.PI, 0.42, 0.35, 0.38, 0.05);
        slide(parts.spout[0], spout, 0.38, 0.43, 0.48, 0.06);
        const lid = parts.lid[0];
        lid.visible = true;
        lid.position.set(0, TOP + lidY + (rattle ? Math.abs(Math.sin(rattle * 38)) * 0.05 : 0), 0.03);
        lid.rotation.z = (rattle ? Math.sin(rattle * 30) * 0.08 : 0) + lidY * 0.35;
      });
      for (const b of bubbles) {
        if (!b.on) continue;
        b.t += dt;
        b.x += (b.dx + Math.sin(b.t * 1.7) * 0.2) * dt;
        b.y += b.up * dt;
        b.up += (0.42 - b.up) * dt;
        b.z += b.dz * dt;
        b.m.scale.setScalar(Math.max(0.01, b.r * 2 * Math.min(1, b.t * 4)));
        b.m.position.set(b.x - ox, b.y, b.z - oz);
        if (b.t > b.life) burst(b);
      }
    },
    /** (nobody of the garden's own rides along) */
    has: () => false,
    toy: {
      state: () => ({
        rides,
        going: S.playing()?.name === 'theekopjes',
        does: on?.does ?? null,
        speed: +speed.toFixed(2),
        turn: +turn.toFixed(2),
        cups: cups.map(c => ({
          w: +c.w.toFixed(1),
          who: c.who?.kind ?? null,
          at: S.onScreen(...(([x, z]) => [x, 0.8, z])(spot(place(c), R))).map(Math.round)
        })),
        giddy: +(on?.her?.giddy ?? 0).toFixed(1),
        bath: hot.does,
        lid: +lidY.toFixed(2),
        bubbles: bubbles.filter(b => b.on).length
      }),
      ride: () => ride(null),
      leave: () => on?.leave()
    }
  };
}
