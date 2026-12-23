// The hopscotch in the candy island's east bend (Oscar, 2026-12-23: "maybe we can have hopscotch somewhere else. i think candy
// island would be a great fit"). The big marshmallows that lay there in a square, squeaking underfoot (his pick of
// 2026-12-19, "spekkies-tegels, klinkt leuk"), lie in a row now: one, one, two, one, two, and a round peppermint one.
//   a tap on one   it squashes at once, and she hops there square by square: on one leg on a single one, on two feet on a
//                  pair. Each has its own note. A tap while she hops only changes where she is going; any order is good
//   the round one  throws her up high, and a wave runs back down the row
//   walking over   as before: down with a squeak, and up again
// She is only taken over while she is in the air. On a square she simply stands there, so a tap beside it walks her off.
//   the girl       it is her hopscotch, and she is bad at it. She hops along on her own spot when somebody else goes. Now and
//                  then she tries, wobbles and steps off. A tap (Claude's joke): she wobbles, falls on her bottom, and
//                  the marshmallow sticks to it. There is a hole in the row; where has it gone? She turns round and round after
//                  it (a tap: round once more), sits down in the hole, and there it is again
import { THREE, paper, slab, circlePts } from './kit.js';
import { drawKid, kidPoints } from './kids.js';
import { WALK } from './cut.js';
import { movers } from './walkfx.js';

const EXTRA = [
    ['hink', 0],
    ['hink', 1],
    ['sit', 0],
    ['whee', 0],
    ['think', 0],
    ['up', 0]
  ],
  [HOP, TIP, SIT, WHEE, THINK, UP] = EXTRA.map((_, i) => WALK + 1 + i),
  LOOK = { skin: 'bruin', hair: 'roze', style: 'twee' },
  CHILD = {
    w: 200,
    h: 240,
    draw: (g, f) => {
      const [pose, n] = f > WALK ? EXTRA[f - WALK - 1] : f ? ['walk', f] : ['stand', 0];
      drawKid(g, 'anna', { pose, f: n, look: LOOK, wear: { dress: 'jurkgeel' } });
    },
    frames: WALK + 1 + EXTRA.length,
    still: true,
    size: 1.12
  };
const SIZE = 0.8,
  TALL = 0.2,
  STEP = 0.86,
  ROUND = 0.6,
  // how many lie side by side in each column; the last is the round one
  ROW = [1, 1, 2, 1, 2, 1],
  LAST = ROW.length - 1,
  STUCK = 3, // the one that sticks to her
  NOTES = [523, 587, 659, 784, 880, 1047];

/** the row starts at (x, z), the set's measure, and runs east; the child's own place is at `home`, before the first
 *  one; `pony` is where her unicorn stands and looks on, off the squares */
export function hopscotch(S, x, z, home, pony) {
  const { girl, sfx } = S,
    [ox, oz] = S.at([0, 0]);
  /* ---------------- the marshmallows ---------------- */
  // a pillow: a square with round corners
  const square = [];
  for (let k = 0; k < 4; k++)
    for (let j = 0; j <= 4; j++) {
      const a = (k + j / 4) * (Math.PI / 2),
        c = SIZE / 2 - 0.15;
      square.push([(k === 0 || k === 3 ? c : -c) + Math.cos(a) * 0.15, (k < 2 ? c : -c) + Math.sin(a) * 0.15]);
    }
  const PINK = ['#f7b8cf', '#e99ab6'],
    WHITE = ['#fbf3ea', '#eadfd0'],
    tiles = [],
    cols = ROW.map((n, i) => {
      const cx = x + i * STEP + (i === LAST ? 0.2 : 0),
        col = { i, x: cx + ox, z: z + oz, tiles: [] };
      for (let j = 0; j < n; j++) {
        const g = new THREE.Group(),
          [top, side] = i === LAST || i % 2 ? WHITE : PINK,
          tz = z + (n > 1 ? (j - 0.5) * STEP : 0);
        g.add(slab(i === LAST ? circlePts(ROUND, 71, 40) : square, TALL, TALL, paper(top), paper(side)));
        if (i === LAST)
          // the peppermint's bent stripes
          for (let q = 0; q < 6; q++) {
            const a0 = (q / 6) * Math.PI * 2,
              edge = d => [0.16, 0.3, 0.44, 0.57].map(r => [r, a0 + d + r * 1.1]),
              pts = [...edge(0), ...edge(0.52).reverse()].map(([r, a]) => [Math.cos(a) * r, Math.sin(a) * r]);
            g.add(slab(pts, TALL + 0.012, 0.012, paper('#ee7fa4'), paper('#ee7fa4')));
          }
        const rest = [cx, tz, i === LAST ? 0 : (((i * 7 + j * 3) % 5) - 2) * 0.035];
        g.position.set(rest[0], 0, rest[1]);
        g.rotation.y = rest[2];
        g.userData.live = true;
        S.root.add(g);
        const t = {
          g,
          col,
          rest,
          wx: cx + ox,
          wz: tz + oz,
          half: i === LAST ? ROUND : SIZE / 2,
          k: 0,
          v: 0,
          on: false,
          off: false
        };
        S.tap(g, () => ask(i, t));
        tiles.push(t);
        col.tiles.push(t);
      }
      return col;
    });
  const under = f =>
    tiles.find(t => !t.off && Math.abs(f.x - t.wx) < t.half * 1.08 && Math.abs(f.z - t.wz) < t.half * 1.08);
  const topOf = t => TALL * Math.max(0.3, 1 + t.k),
    // (a column's top: the ground where its marshmallow is gone)
    height = c => (c.tiles[0].off ? 0 : topOf(c.tiles[0]));
  const press = (c, v = 3.4) => c.tiles.forEach(t => (t.v -= v));

  /* ---------------- her hops ---------------- */
  let goal = null, // the column she is on her way to
    flight = null,
    holds = 0, // how long she still stands on one leg
    waves = [],
    hops = 0,
    rounds = 0;
  const here = () => {
    const t = under(girl);
    if (t) return t.col.i;
    // (in the hole)
    const c = cols[STUCK];
    return Math.abs(girl.x - c.x) < 0.25 && Math.abs(girl.z - c.z) < 0.25 ? STUCK : -1;
  };
  const taken = c => Math.hypot(kid.x - c.x, (kid.z - c.z) * 1.2) < 0.75;
  const launch = c => {
    flight = { c, x: girl.x, z: girl.z, h: (rise.get(girl) || 0) + (girl.hop || 0), t: 0 };
    const d = Math.hypot(c.x - girl.x, c.z - girl.z);
    flight.dur = d < 0.1 ? 0.42 : 0.3 + 0.1 * d;
    flight.up = 0.34 + 0.08 * d;
    if (Math.abs(c.x - girl.x) > 0.05) girl.face = c.x < girl.x ? -1 : 1;
    girl.view = 'side';
    girl.walking = false;
    S.play(toy);
    girl.hop = girl.hopV = 0;
    girl.lift = flight.h;
    girl.poseName = c.tiles.length > 1 || c.i === LAST ? 'up' : 'hink';
    sfx.hop();
  };
  /** the next hop on her way, if nobody is standing there */
  const on = () => {
    if (goal === null || flight) return;
    const at = here(),
      next = at < 0 ? goal : at + Math.sign(goal - at);
    if (!taken(cols[next])) launch(cols[next]);
  };
  function ask(i, t) {
    // it answers at once, wherever she is
    if (t) t.v -= 3.6;
    sfx.squeak();
    if (S.playing() && S.playing() !== toy) return;
    goal = i;
    if (flight) return;
    const c = cols[i];
    if (here() >= 0 || Math.hypot(c.x - girl.x, c.z - girl.z) < 1.9) return on();
    // (from further off she walks up to it first)
    const to = i;
    goal = null;
    S.walkThen(
      c.x,
      c.z + (c.tiles.length > 1 ? 1.35 : 1.05),
      () => {
        if (S.playing()) return;
        goal = to;
        on();
      },
      0.7
    );
  }
  const land = c => {
    flight = null;
    hops++;
    const there = goal === c.i;
    S.stopPlay();
    if (c.tiles[0].off) sfx.thud(0.5);
    else {
      press(c);
      c.tiles.forEach(t => (t.on = true));
      sfx.note(NOTES[c.i]);
      S.confetti(c.x, 0.2, c.z + 0.2, ['#f7b8cf', '#fff6ee'], 3, S.circleGeo, 0.9);
    }
    rise.set(girl, height(c));
    alongside = 0.22;
    if (!there) return on();
    goal = null;
    if (c.i === LAST) {
      // up she goes, and the wave runs back
      rounds++;
      girl.hopV = 5;
      sfx.boing();
      S.confetti(c.x, 0.5, c.z, ['#f7b8cf', '#fff6ee', '#d9b8ec', '#f2c65c'], 14, S.starGeo, 2.2);
      waves = cols.slice(0, LAST).map((q, k) => ({ c: q, t: 0.16 + (LAST - 1 - k) * 0.11 }));
      girl.poseName = 'up';
      holds = 0.75;
      alongside = 0;
      cheers = 1.1;
    } else if (c.tiles.length === 1) {
      girl.poseName = 'hink';
      holds = 0.7;
    }
  };
  const toy = {
    // (a tap while she is in the air: another goal; beside the row: this hop is the last)
    touch(d, sx, sy) {
      let best = null,
        bd = 1;
      for (const t of tiles) {
        const [px, py] = S.onScreen(t.wx, t.off ? 0 : TALL, t.wz),
          q = Math.max(Math.abs(px - sx) / 38, Math.abs(py - sy) / 24);
        if (q < bd) {
          bd = q;
          best = t;
        }
      }
      if (best) ask(best.col.i, best);
      else goal = flight ? flight.c.i : null;
      return true;
    },
    step(dt) {
      const a = flight;
      if (!a) return S.stopPlay();
      a.t += dt;
      const k = Math.min(1, a.t / a.dur);
      girl.x = a.x + (a.c.x - a.x) * k;
      girl.z = a.z + (a.c.z - a.z) * k;
      girl.lift = a.h + (height(a.c) - a.h) * k + a.up * 4 * k * (1 - k);
      if (k === 1) land(a.c);
    }
  };

  /* ---------------- the child ---------------- */
  const kid = S.figure('hinkelkind', CHILD),
    HOME = [home[0] + ox, home[1] + oz],
    // (she walks back along the row's far side)
    LANE = z - 1.3 + oz,
    sitDown = (1 - (kidPoints('anna', 'side', 'sit').seat[1] + 4) / 240) * kid.H,
    body = S.solid({ x: home[0], z: home[1], r: 0.28, of: ['hinkelkind'] });
  [kid.x, kid.z] = HOME;
  kid.floatY = 0;
  let run = null, // what she is at: a little film of her own, a step a frame
    show = 0, // which drawing
    alongside = -1, // she hops along with the other's hop, a moment later
    cheers = 0,
    rest = 5,
    spins = 0, // rounds she still turns
    falls = 0,
    loud = false, // (her own tries are heard only from close by)
    carry = null, // the marshmallow on her bottom
    phase = null;
  const near = d => Math.hypot(girl.x - kid.x, girl.z - kid.z) < d,
    heard = (name, ...a) => (loud || near(3.5)) && sfx[name](...a),
    others = () => movers(S).filter(f => !f.away),
    clear = (...is) =>
      !flight &&
      goal === null &&
      !is.some(i => others().some(f => Math.abs(f.x - cols[i].x) < 0.7 && Math.abs(f.z - cols[i].z) < 0.8));
  function* wait(s) {
    for (let t = 0; t < s; t += yield);
  }
  function* hopTo(tx, tz, h1, drawing, dur = 0.42, up = 0.24) {
    const [x0, z0, h0] = [kid.x, kid.z, kid.floatY];
    if (Math.abs(tx - x0) > 0.05) kid.face = tx < x0 ? -1 : 1;
    show = drawing;
    for (let t = 0; t < dur;) {
      t += yield;
      const k = Math.min(1, t / dur);
      kid.x = x0 + (tx - x0) * k;
      kid.z = z0 + (tz - z0) * k;
      kid.floatY = kid.y = h0 + (h1 - h0) * k + up * 4 * k * (1 - k);
    }
  }
  function* hopOn(i, drawing = HOP, dur, up) {
    const c = cols[i];
    yield* hopTo(c.x, c.z, height(c), drawing, dur, up);
    if (c.tiles[0].off) return;
    press(c, 2.8);
    heard('squeak');
  }
  function* walkTo(tx, tz) {
    let held = 0;
    for (let n = 0; ; n++) {
      const dt = yield,
        dx = tx - kid.x,
        dz = tz - kid.z,
        d = Math.hypot(dx, dz);
      if (d < 0.03) break;
      // (somebody in her way: she waits a little)
      const inWay = others().some(f => Math.hypot(f.x - kid.x - (dx / d) * 0.4, f.z - kid.z - (dz / d) * 0.4) < 0.4);
      if (inWay && held < 1.6) {
        held += dt;
        show = 0;
        continue;
      }
      const v = Math.min(d, 1.3 * dt);
      kid.x += (dx / d) * v;
      kid.z += (dz / d) * v;
      if (Math.abs(dx) > 0.05) kid.face = Math.sign(dx);
      show = 1 + (Math.floor((kid.steps = (kid.steps || 0) + v) * 13) % WALK);
    }
    show = 0;
  }
  /** on one leg, her arms going, tipping further and further */
  function* wobble(s) {
    for (let t = 0; t < s;) {
      t += yield;
      show = Math.floor(t / 0.17) % 2 ? TIP : HOP;
      kid.lean = Math.sin((t / 0.34) * Math.PI) * 0.2 * Math.min(1, 0.3 + t / s);
    }
    kid.lean = 0;
  }
  function* goHome() {
    yield* hopTo(kid.x, LANE, 0, 0, 0.4, 0.15);
    yield* walkTo(HOME[0], LANE);
    yield* walkTo(...HOME);
    kid.face = 1;
  }
  /** she tries it by herself, and gets as far as the pair */
  function* attempt() {
    loud = false;
    for (const i of [0, 1]) {
      yield* hopOn(i);
      yield* wait(0.25);
    }
    yield* wobble(0.9);
    yield* goHome();
  }
  function* tumble() {
    // (somebody is on the row: she shows it on her own spot)
    loud = true;
    yield* wobble(1.1);
    show = WHEE;
    yield* hopTo(kid.x, kid.z, 0, WHEE, 0.3, 0.2);
    kid.sink = sitDown;
    heard('thud', 0.7);
    heard('giggle');
    yield* wait(1.2);
    kid.sink = 0;
    show = 0;
  }
  function* stuck() {
    loud = true;
    phase = 'hop';
    const t = cols[STUCK].tiles[0];
    for (const i of [0, 1, 2]) {
      yield* hopOn(i, i === 2 ? 0 : HOP);
      yield* wait(0.16);
    }
    phase = 'wobble';
    yield* hopOn(STUCK);
    yield* wobble(1.3);
    // down on her bottom, deep into it
    kid.sink = sitDown;
    yield* hopOn(STUCK, WHEE, 0.34, 0.2);
    press(cols[STUCK], 3);
    heard('squeeze');
    falls++;
    phase = 'sits';
    for (let s = 0; s < 1.1; s += yield) kid.floatY = kid.y = height(cols[STUCK]);
    show = SIT;
    yield* wait(0.4);
    // up again, and it comes along
    t.off = true;
    t.k = t.v = 0;
    carry = t;
    kid.sink = 0;
    kid.floatY = kid.y = 0;
    show = 0;
    heard('pop');
    yield* hopTo(cols[STUCK].x + 0.05, LANE, 0, 0, 0.5, 0.2);
    phase = 'looks';
    kid.face = 1;
    show = THINK;
    heard('hum', 1.6);
    yield* wait(1.3);
    // where is it? round and round after it, until she has had enough and the hole is free
    phase = 'turns';
    spins = 2;
    while (spins > 0 || !clear(STUCK)) {
      for (let q = 0; q < 2; q++) {
        kid.face = -kid.face;
        show = 0;
        heard('swish', 1);
        yield* hopTo(kid.x, kid.z, 0, 0, 0.2, 0.05);
        yield* wait(spins > 2 ? 0.12 : 0.3);
      }
      spins = Math.max(0, spins - 1);
    }
    show = THINK;
    yield* wait(0.7);
    // she sits down in the hole for a rest, and there it is again
    phase = 'back';
    kid.face = 1;
    yield* hopTo(cols[STUCK].x, cols[STUCK].z, TALL, WHEE, 0.5, 0.35);
    kid.sink = sitDown;
    carry = null;
    t.off = false;
    t.g.position.set(t.rest[0], 0, t.rest[1]);
    t.g.rotation.set(0, t.rest[2], 0);
    press(cols[STUCK], 3);
    heard('squeak');
    heard('boing');
    for (let s = 0; s < 0.9; s += yield) kid.floatY = kid.y = height(cols[STUCK]);
    kid.sink = 0;
    yield* hopTo(kid.x, kid.z, TALL, UP, 0.4, 0.3);
    heard('giggle');
    yield* wait(0.8);
    yield* goHome();
  }
  kid.onTap = () => {
    if (phase === 'turns' || phase === 'looks') {
      spins = Math.min(5, spins + 2);
      return sfx.giggle();
    }
    if (phase || (run && loud)) return;
    // (in the middle of a try of her own, on the row: that one becomes the joke once she is home)
    if (run) return void (want = true);
    start();
  };
  let want = false;
  const start = () => {
    want = false;
    run = clear(0, 1, 2, 3) ? stuck() : tumble();
    run.next();
  };
  kid.act = () => kid.setFrame(show);

  /* ---------------- her unicorn ---------------- */
  // (at her heels it stood on the squares, before her and the child: while she hops it looks on from beside the row)
  let aside = false,
    bored = 0;
  const lookOn = dt => {
    const u = S.uni,
      hopping = flight || here() >= 0;
    bored = hopping ? 0 : bored + dt;
    if (!u || u.away || u.perched || S.riding() || (S.playing() && S.playing() !== toy)) return void (aside = false);
    if (hopping) aside = true;
    if (!aside) return;
    if (bored > 0.5) {
      aside = u.busy = false;
      return;
    }
    u.busy = true;
    const dx = pony[0] + ox - u.x,
      dz = pony[1] + oz - u.z,
      d = Math.hypot(dx, dz),
      v = Math.min(d, 2.4 * dt);
    u.walking = d > 0.05;
    if (u.walking) {
      S.move(u, (dx / d) * v, (dz / d) * v);
      if (Math.abs(dx) > 0.1) u.face = Math.sign(dx);
    } else {
      u.view = 'side';
      u.face = girl.x < u.x ? -1 : 1;
    }
  };

  /* ---------------- every frame ---------------- */
  // how far each who walks here stands above the ground, on a marshmallow
  const rise = new Map();
  let busy = false;
  return {
    kid,
    toy,
    tapKid: () => kid.onTap(),
    state: () => ({
      at: here(),
      goal,
      flying: !!flight,
      hops,
      rounds,
      falls,
      phase,
      trying: !!run,
      stuck: !!carry,
      kid: [kid.x, kid.z],
      targets: cols.map(c => S.onScreen(c.tiles[0].wx, c.tiles[0].off ? 0 : TALL, c.tiles[0].wz)),
      tiles: tiles.map(t => [t.wx, t.wz]),
      down: tiles.filter(t => t.k < -0.2).length
    }),
    step({ dt }) {
      dt = Math.min(dt, 0.05);
      const close = Math.hypot(girl.x - cols[2].x, girl.z - cols[2].z) < 14;
      if (!close && !busy && !run) return;
      busy = false;

      /* the child */
      if (run) {
        if (run.next(dt).done) {
          run = null;
          phase = null;
          loud = false;
          kid.lean = 0;
          show = 0;
          rest = 7 + (falls % 3) * 2;
          if (want) start();
        }
      } else {
        if (alongside >= 0 && (alongside -= dt) < 0) {
          kid.hopV = 2.2;
          show = HOP;
          kid.till = 0.45;
        }
        if (cheers > 0) {
          if (cheers === 1.1) {
            kid.hopV = 3;
            sfx.giggle();
          }
          cheers -= dt;
          show = UP;
          kid.till = 0.1;
        } else if (kid.till > 0 && (kid.till -= dt) <= 0) show = 0;
        // (she looks at whoever is playing; near, she has a try herself now and then)
        if (Math.abs(girl.x - kid.x) > 0.4 && near(8)) kid.face = girl.x < kid.x ? -1 : 1;
        if (near(8) && !S.playing() && clear(0, 1, 2)) rest -= dt;
        if (rest <= 0) {
          run = attempt();
          run.next();
        }
      }
      body.move(kid.x - ox, kid.z - oz, run ? 0 : 0.28);
      if (carry) {
        // stood on its edge against her bottom, on whichever side that is
        const f = kid.face;
        carry.g.position.set(kid.x - ox - f * (0.2 + TALL), kid.y + 0.42 + (kid.hop || 0), kid.z - oz + 0.03);
        carry.g.rotation.set(0, f * 0.45, -f * (Math.PI / 2 - 0.12), 'YZX');
      }

      /* her */
      lookOn(dt);
      if (holds > 0 && !flight) {
        holds -= dt;
        if (holds <= 0 || girl.walking) {
          holds = 0;
          if (girl.poseName === 'hink' || girl.poseName === 'up') girl.poseName = null;
        }
      }
      // (she was waiting for the square to come free; or she has walked off)
      if (goal !== null && !flight) {
        if (girl.walking || S.playing()) goal = null;
        else on();
      }

      /* the marshmallows */
      for (const w of waves)
        if ((w.t -= dt) <= 0) {
          w.c.tiles.forEach(t => (t.v += 5));
          sfx.note(NOTES[w.c.i]);
        }
      waves = waves.filter(w => w.t > 0);
      const who = others().filter(f => !(f === girl && flight) && !((f.lift || 0) > 0.3));
      for (const t of tiles) {
        if (t.off) {
          t.g.scale.set(1, 1, 1);
          busy = true;
          continue;
        }
        const stood = who.some(
            f => under(f)?.col === t.col && (under(f) === t || (f === girl && Math.abs(girl.z - t.col.z) < 0.2))
          ),
          kidOn = kid.floatY > 0.02 && Math.hypot(kid.x - t.col.x, kid.z - t.col.z) < 0.3;
        if (stood && !t.on) {
          // stepped on: down it goes with a squeak
          t.v -= 3.2;
          sfx.squeak();
        }
        t.on = stood;
        // a soft spring, pressed down while someone stands on it; it puffs up again with a wobble
        const to = stood || kidOn ? -0.45 : 0;
        t.v += ((to - t.k) * 60 - t.v * 7) * dt;
        t.k += t.v * dt;
        if (!to && Math.abs(t.k) < 0.002 && Math.abs(t.v) < 0.01) t.k = t.v = 0;
        else busy = true;
        const wide = 1 + Math.max(0, -t.k) * 0.1 - Math.max(0, t.k) * 0.1;
        t.g.scale.set(wide, Math.max(0.3, 1 + t.k), wide);
      }
      // whoever is on one stands on it, not in it (only the drawing is lifted: the stage puts it back every frame)
      for (const f of others()) {
        const t = f === girl && flight ? null : under(f),
          was = rise.get(f) || 0,
          to = t ? topOf(t) : 0,
          now = f === girl && flight ? 0 : was + (to - was) * Math.min(1, dt * 22);
        rise.set(f, now < 0.002 ? 0 : now);
        if (now > 0.002) {
          f.g.position.y += now;
          if (f === S.uni && S.riding()) girl.g.position.y += now;
        }
      }
    }
  };
}
