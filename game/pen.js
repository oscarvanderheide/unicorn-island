// The village's pen: the babies of the rounds gone by live here (Oscar, 2026-12-03: "the pen outside should have the baby
// unicorns. not grown versions"). Every round of the story hatches a baby in a coat of her own (figures.js COATS); when the
// round ends and the girls are flown home, her baby walks out of the bedroom at night and from then on stands here, in the
// pen, while a new egg is dreamt of (paper.js toBed, gear.herd). Nothing here is counted: the pen is empty until the first
// round is over, and simply has more babies in it later. The last five are shown.
//   Each has a way of its own (docs/islands/dorp-characters-plan.md, round 4), and a place in the pen that goes with it. Both
//   belong to the foal: which one she is follows from her round, so she stays who and where she is when a new baby comes. The
//   sixth, who is as the first was, takes the first one's place.
//     copycat  does what her own unicorn does, a moment later; what the girl does when there is no unicorn. Tapped, it sways,
//              and she (or her unicorn) does that after it
//     hider    puts her head behind a neighbour, or behind a post, and is sure nobody sees her. Tapped or walked up to: found
//     jumper   gallops at the pole, brakes, thinks about it, and crawls under it
//     chaser   after her own tail, round and round, until she sits down with curls for eyes
//     sleeper  tickled, one leg kicks, then two, then all four in the air, and she sleeps on
//   Nothing starts by itself but looking at her, and the copying while she is near. The drawings: foals.js.
import { THREE, paper } from './kit.js';
import { FOALS, foalSpec, frameOf } from './foals.js';
import { WALK, FLOSS } from './figures.js';

const SHOWN = 5,
  SEE = 3.2, // how near she is when they look at her
  NEAR = 4.4, // ... and when the copycat copies
  LATE = 0.7; // seconds behind

/** which kind of foal each of a herd is (their rounds, oldest first): the round says it, so any five in a row are five
 *  different ones and nobody ever changes. (Two of a kind, in a herd made by hand: the later one takes a kind that is free) */
export function kindsOf(herd) {
  const taken = new Set();
  return herd.map(n => {
    let k = ((n % SHOWN) + SHOWN) % SHOWN;
    while (taken.has(k) && taken.size < SHOWN) k = (k + 1) % SHOWN;
    taken.add(k);
    return k;
  });
}

/** [x0, z0, x1, z1]: the pen in the set's measure, its gate between g0 and g1 on the south side; y: the ground */
export function pen(S, [x0, z0, x1, z1], [g0], y) {
  const { girl, uni, sfx } = S,
    W = (x, z) => S.at([x, z]),
    mid = W((x0 + x1) / 2, (z0 + z1) / 2),
    LANE = z0 + 0.55,
    BAR = (x0 + x1) / 2 + 0.1;
  // where each has her place: a low one and the copycat (room round it) in front on either side of the gate, two behind them,
  // and at the back the jumper's lane from rail to rail, the pole in the middle, seen through the gap between the others
  const HOME = {
    copycat: W(x0 + 0.95, z1 - 0.7),
    sleeper: W(x1 - 0.68, z1 - 0.85),
    hider: W(x0 + 1.38, z1 - 1.58),
    chaser: W(x1 - 1.32, z1 - 1.6),
    jumper: W(x0 + 0.7, LANE)
  };
  const FAR = W(x1 - 0.7, LANE)[0],
    LEFT = HOME.jumper[0],
    [bx, bz] = W(BAR, LANE);

  /* ---- the jump: two posts and a striped pole, set a little slantwise, low enough for a foal who meant to jump it ---- */
  const BAR_Y = 0.54,
    HALF = 0.5,
    SLANT = 0.42, // (its far end more to the right, so that from the front it is seen as a jump and not as one post)
    ux = Math.sin(SLANT),
    uz = -Math.cos(SLANT),
    jump = new THREE.Group(),
    pole = new THREE.Group(),
    bars = []; // its solids, and where each belongs
  const NAMED = ['veulen0', 'veulen1', 'veulen2', 'veulen3', 'veulen4'];
  const bar = (s, r) => {
    const x = BAR + ux * HALF * s,
      z = LANE + uz * HALF * s;
    bars.push([S.solid({ x, z, r, of: NAMED }), x, z, r]);
  };
  // (not glued to the set: it comes and goes, and the pole rattles)
  jump.userData.live = true;
  // (nor does a finger nearby, or a controller's button, find it while it is away)
  jump.userData.tapWhenVisible = true;
  for (const s of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.74, 0.08), paper('#8d6a48'));
    post.position.set(ux * HALF * s, 0.37, uz * HALF * s);
    jump.add(post);
    bar(s, 0.12);
  }
  // (and she walks round the pole herself)
  for (const s of [-0.5, 0, 0.5]) bar(s, 0.18);
  const N = 6,
    L = (HALF * 2 + 0.16) / N;
  for (let i = 0; i < N; i++) {
    const bit = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, L, 8), paper(i % 2 ? '#fcf8f1' : '#e98fb0'));
    bit.rotation.x = Math.PI / 2;
    bit.position.z = (i - (N - 1) / 2) * L;
    pole.add(bit);
  }
  pole.rotation.y = Math.PI - SLANT;
  pole.position.y = BAR_Y;
  jump.add(pole);
  jump.position.set(BAR, y, LANE);
  jump.traverse(m => (m.castShadow = m.receiveShadow = true));
  S.root.add(jump);
  /** the jump is there only once a foal lives in the pen: in the first round nobody could use it (Oscar, 2026-12-23) */
  const setJump = on => {
    jump.visible = on;
    for (const [o, x, z, r] of bars) on ? o.move(x, z, r) : o.move(999, 999, 0.01);
  };
  let rattle = 0;
  // (touched, or just missed by a back: it jumps in its cups)
  const knock = (v = 1) => {
    rattle = 0.5 * v;
    heard(jumperF(), 'bonk', 0.25 * v);
  };
  S.tap && S.tap(jump, () => knock());

  const foals = FOALS.map((kind, i) => {
    const f = S.figure('veulen' + i, foalSpec(i, kind)),
      [hx, hz] = HOME[kind];
    f.x = hx;
    f.z = hz;
    f.face = hx < mid[0] ? 1 : -1;
    f.g.visible = false;
    // (she sleeps all day: the unicorn tiptoes by her (unipet.js))
    f.naps = kind === 'sleeper';
    const q = {
      kind,
      f,
      hx,
      hz,
      n: -1,
      act: null,
      t: 0,
      show: 0,
      view: 'side',
      hold: 0,
      side: 1,
      level: 0,
      ox: 0,
      oz: 0
    };
    f.act = () => {
      f.setFrame(q.show, q.view);
    };
    f.onTap = () => tap(q);
    return q;
  });
  // she walks round them, wherever they are; but nobody is ever shut in: a foal who comes to stand where somebody is, is not
  // solid until they have gone
  const NAMES = foals.map(q => q.f.name),
    [ox, oz] = W(0, 0);
  for (const q of foals) q.solid = S.solid({ x: 999, z: 999, r: 0.01, of: NAMES });
  const solid = () => {
    for (const q of foals) {
      const f = q.f,
        on = f.g.visible && !others().some(w => Math.hypot(w.x - f.x, w.z - f.z) < 0.64);
      on ? q.solid.move(f.x - ox, f.z - oz, 0.4) : q.solid.move(999, 999, 0.01);
    }
  };
  const by = k => foals[FOALS.indexOf(k)],
    jumperF = () => by('jumper').f,
    pose = (q, name) => {
      q.show = frameOf(q.kind, name);
      q.view = 'side';
    },
    stand = q => {
      q.show = 0;
      q.view = 'side';
    };
  let shown = null,
    clock = 0,
    greeted = false,
    hellos = []; // [foal, seconds to wait]: a soft hello to her own baby
  const seen = [], // what the one the copycat copies did, the last second or so
    counts = {}; // (for tests)
  const count = k => (counts[k] = (counts[k] || 0) + 1);
  /** a sound of theirs, softer from further away, and none from far off */
  function heard(f, name, v = 1, p = null) {
    const d = Math.hypot(girl.x - f.x, girl.z - f.z);
    if (d > 6.5 || !sfx[name]) return;
    const w = v * Math.min(1, (6.5 - d) / 3.5);
    p === null ? sfx[name](w) : sfx[name](p, w);
  }
  const voice = q => 1.12 + 0.05 * FOALS.indexOf(q.kind) + 0.03 * (q.n % 3);
  const say = (q, v = 0.6, p = 1) => heard(q.f, 'neigh', v, voice(q) * p);
  const puff = (f, dx = 0, n = 5) =>
    S.confetti(f.x + dx, f.y + 0.05, f.z + 0.06, ['#cfd39a', '#b9c07c', '#e6dfb8'], n, undefined, 0.9);
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const others = () => [girl, uni.g.visible && !uni.away ? uni : null].filter(Boolean);
  /** is somebody (the girl, her unicorn, a foal who is not `but`) in the way between a and b, on foot? */
  const inWay = (q, ax, bx2, z, but = null, room = 0.42) =>
    [...others(), ...foals.filter(p => p !== q && p !== but && p.f.g.visible).map(p => p.f)].some(
      w =>
        Math.abs(w.z - z) < room &&
        w.x > Math.min(ax, bx2) - 0.5 &&
        w.x < Math.max(ax, bx2) + 0.5 &&
        (w.y || 0) < y + 0.7
    );
  /** walking there in small steps: true once there (`v`: steps a second) */
  const go = (q, x, z, dt, v = 0.9) => {
    const f = q.f,
      dx = x - f.x,
      dz = z - f.z,
      d = Math.hypot(dx, dz);
    if (d < 0.02) {
      f.x = x;
      f.z = z;
      stand(q);
      return true;
    }
    // (the girl or her unicorn right in front of her: she waits a moment for them to go, and then squeezes past)
    const ahead = others().some(w => {
      const ex = w.x - f.x,
        ez = w.z - f.z;
      return (
        Math.abs(ez) < 0.4 &&
        Math.hypot(ex, ez) < 0.95 &&
        Math.hypot(ex, ez) > 0.6 &&
        ex * dx + ez * dz > 0 &&
        (w.y || 0) < y + 0.7
      );
    });
    if (ahead && (q.waits = (q.waits || 0) + dt) < 4) {
      stand(q);
      return false;
    }
    if (!ahead) q.waits = 0;
    const st = Math.min(d, v * dt);
    f.x += (dx / d) * st;
    f.z += (dz / d) * st;
    if (Math.abs(dx) > 0.05) f.face = Math.sign(dx);
    q.show = 1 + (Math.floor(clock * 15) % WALK);
    q.view = 'side';
    return false;
  };
  const atHome = q => Math.hypot(q.f.x - q.hx, q.f.z - q.hz) < 0.03;
  const next = (q, act) => {
    q.act = act;
    q.t = 0;
    q.once = false;
  };
  /** done: she is herself again, and walks back to her place if she is not there */
  const over = q => {
    q.f.lean = 0;
    if (q.by) {
      q.by.hold = 0;
      q.left = q.by;
      q.by = null;
    }
    stand(q);
    next(q, null);
  };

  /* ---------------- a tap ---------------- */
  function tap(q) {
    // (somebody hides behind this one: found!)
    if (q.hold > 0) {
      const h = by('hider');
      if (h.by === q && (h.act === 'hide' || h.act === 'peep')) next(h, 'found');
      return;
    }
    if (q.kind === 'sleeper') return tickle(q);
    if (q.act === 'hide' || q.act === 'peep') return next(q, 'found');
    if (q.act || q.f.taking) return;
    if (!atHome(q) && q.kind !== 'copycat') return;
    count(q.kind);
    if (q.kind === 'hider') toHide(q);
    else if (q.kind === 'jumper') next(q, 'look');
    else if (q.kind === 'chaser') next(q, 'spot');
    else next(q, 'sway');
  }

  /* ---- the hider ---- */
  const toHide = q => {
    // behind the chaser if she stands there quietly, else the copycat, else the jumper; else behind the gate's post
    for (const k of ['chaser', 'copycat']) {
      const p = by(k);
      if (!p.f.g.visible || p.act || p.f.taking || (k !== 'copycat' && !atHome(p))) continue;
      const side = q.f.x < p.f.x ? 1 : -1, // (which way she looks when she is there)
        x = p.f.x - side * 0.5,
        z = p.f.z - 0.17;
      if (inWay(q, q.f.x, x, z, p) || inWay(q, q.f.x, x, (z + q.f.z) / 2, p)) continue;
      q.by = p;
      p.hold = 9;
      q.f.with = p.f;
      p.f.with = q.f;
      // (she lets it: her back to the one who hides behind it)
      stand(p);
      p.f.face = side;
      p.f.lean = 0;
      q.at = [x, z, side];
      return next(q, 'steal');
    }
    const [px, pz] = W(g0, z1),
      x = px - 0.3,
      z = pz - 0.2;
    // (alone, or nobody free: a post is behind enough. And with somebody standing there: her own two shut eyes are)
    q.at = inWay(q, q.f.x, x, z) ? null : [x, z, 1];
    next(q, q.at ? 'steal' : 'hide');
  };
  const hider = (q, dt) => {
    const { f, t } = q;
    // (she walks right up to where the hider is: found!)
    if ((q.act === 'hide' || q.act === 'peep') && others().some(w => dist(w, f) < 0.75 && (w.y || 0) < y + 0.7))
      return next(q, 'found');
    if (q.act === 'steal') {
      if (go(q, q.at[0], q.at[1], dt, 1.05)) {
        f.face = q.at[2];
        next(q, 'hide');
      } else if (t > 6) next(q, 'found');
    } else if (q.act === 'hide') {
      // quite still, but for the tail
      pose(q, t > 0.7 && Math.floor(t * 3) % 4 === 1 ? 'hide2' : 'hide');
      if (t > 3 && !q.peeped) {
        q.peeped = true;
        next(q, 'peep');
      } else if (t > 1.8 && q.peeped) next(q, 'found');
    } else if (q.act === 'peep') {
      // is she still looking? then quickly down again
      pose(q, 'peek');
      if (t > 0.75) next(q, 'hide');
    } else if (q.act === 'found') {
      if (!q.once) {
        q.once = true;
        say(q, 0.7, 1.15);
      }
      pose(q, 'peek');
      if (t > 0.7) {
        q.peeped = false;
        over(q);
      }
    }
  };

  /* ---- the jumper: from the end of the lane where she is to the other ---- */
  const jumper = (q, dt) => {
    const { f, t } = q,
      dir = f.x < bx ? 1 : -1,
      stop = bx - dir * 0.6;
    if (q.act === 'look') {
      // the pole; a hoof scrapes the grass
      f.face = dir;
      if (!q.once && inWay(q, f.x, bx + dir * 0.9, bz) && t < 3) {
        // (somebody stands in her lane: she waits a moment)
        stand(q);
        q.wait = true;
        return;
      }
      if (q.wait && t >= 3) {
        q.wait = false;
        return over(q);
      }
      if (q.wait) {
        q.wait = false;
        q.t = 0;
        return;
      }
      if (t < 0.35) stand(q);
      else {
        q.once = true;
        const k = Math.floor((t - 0.35) / 0.17);
        if (k % 2 === 0) pose(q, 'gallop');
        else stand(q);
        f.lean = dir * 0.05;
        if (k !== q.k && k % 2 === 0) puff(f, -dir * 0.1, 3);
        q.k = k;
        if (k >= 5) next(q, 'run');
      }
    } else if (q.act === 'run') {
      const k = Math.floor(t / 0.13);
      pose(q, k % 2 ? 'gallop' : 'gallop2');
      f.lean = 0;
      f.x += dir * Math.min(1, 0.4 + t * 2) * 2.3 * dt;
      if (k !== q.k && k % 2 === 0) heard(f, 'thud', 0.16);
      q.k = k;
      if ((f.x - stop) * dir >= -0.14 || (t > 0.3 && inWay(q, f.x, f.x + dir * 0.5, bz))) next(q, 'brake');
    } else if (q.act === 'brake') {
      // all four hooves dug in, and there it is, right before her nose
      pose(q, 'brake');
      if (!q.once) {
        q.once = true;
        q.from = f.x;
        q.short = (stop - f.x) * dir > 0.3;
        puff(f, dir * 0.3, 9);
        heard(f, 'swish', 1.4);
      }
      if (!q.short) f.x = q.from + (stop - q.from) * Math.min(1, t / 0.18);
      f.lean = t < 0.3 ? dir * 0.07 : 0;
      if (t > 1.05) next(q, 'think');
    } else if (q.act === 'think') {
      // she looks at her, she looks at the pole
      stand(q);
      f.face = t < 0.75 ? (girl.x < f.x ? -1 : 1) : dir;
      if (t > 1.25) {
        if (q.short || inWay(q, f.x, bx + dir * 1.1, bz)) {
          if (t < 4 && !q.short) return;
          return over(q);
        }
        q.dir = dir;
        next(q, 'under');
      }
    } else if (q.act === 'under') {
      f.face = q.dir;
      const k = Math.floor(t / 0.26);
      pose(q, k % 2 ? 'crawl2' : 'crawl');
      // (a pull at every other drawing, like a caterpillar)
      f.x += q.dir * (k % 2 ? 0.95 : 0.3) * dt;
      if (!q.once && (f.x - bx) * q.dir > -0.02) {
        q.once = true;
        knock(0.7);
      }
      if ((f.x - bx) * q.dir > 0.62) {
        q.hx = q.dir > 0 ? FAR : LEFT;
        next(q, 'proud');
      }
    } else if (q.act === 'proud') {
      // up again on the other side, as if she had jumped it
      if (!go(q, q.hx, q.hz, dt, 0.9)) q.t = 0;
      else {
        f.face = girl.x < f.x ? -1 : 1;
        f.lean = f.face * 0.12;
        if (!q.once) {
          q.once = true;
          say(q, 0.8);
        }
        if (t > 0.9) over(q);
      }
    }
  };

  /* ---- the tail chaser ---- */
  const TURN = ['side', 'back', 'side', 'front'],
    TURNS = 13;
  const chaser = (q, dt) => {
    const { f, t } = q;
    if (q.act === 'spot') {
      // what is that, there behind her?
      pose(q, 'chase');
      f.lean = t > 0.45 && t < 0.6 ? f.face * 0.06 : 0;
      if (t > 0.8) {
        q.k = 0;
        q.a0 = f.face;
        next(q, 'round');
      }
    } else if (q.act === 'round') {
      // quarter turns, quicker and quicker
      const wait = Math.max(0.095, 0.24 - q.k * 0.02);
      if (t > wait) {
        q.t = 0;
        q.k++;
        const v = TURN[q.k % 4];
        if (v === 'side') {
          f.face = q.k % 4 === 0 ? q.a0 : -q.a0;
          pose(q, 'chase');
          heard(f, 'swish', 0.6);
        } else {
          q.show = 0;
          q.view = v;
        }
        const a = (q.k / 4) * Math.PI * 2;
        f.x = q.hx + Math.sin(a) * 0.09;
        f.z = q.hz + (1 - Math.cos(a)) * 0.05;
        if (q.k % 3 === 0) puff(f, 0, 3);
        if (q.k >= TURNS) {
          f.x = q.hx;
          f.z = q.hz;
          f.face = q.a0;
          next(q, 'dizzy');
        }
      }
    } else if (q.act === 'dizzy') {
      // plop, and the pen goes on turning
      if (!q.once) {
        q.once = true;
        heard(f, 'thud', 0.45);
        puff(f, -f.face * 0.2, 7);
      }
      const s = Math.sin(t * 4.2);
      pose(q, s > 0 ? 'dizzy' : 'dizzy2');
      f.lean = s * 0.1 * Math.max(0, 1 - t / 3.4);
      if (t > 3) next(q, 'up');
    } else if (q.act === 'up') {
      stand(q);
      f.lean = Math.sin(t * 22) * 0.1 * Math.max(0, 1 - t / 0.6);
      if (t > 0.6) over(q);
    }
  };

  /* ---- the sleeper ---- */
  const tickle = q => {
    if (q.f.taking || q.act === 'down') return;
    q.level = Math.min(3, q.level + 1);
    count('tickle' + q.level);
    next(q, 'kick');
    say(q, 0.35 + q.level * 0.1, 1.25 + q.level * 0.08);
  };
  const sleeper = (q, dt) => {
    const { t } = q;
    if (!q.act) {
      pose(q, 'sleep');
      // (a while not tickled: it begins with one leg again)
      if (t > 3.5) q.level = 0;
      return;
    }
    const four = q.level === 3,
      name = ['', 'one', 'two', 'four'][q.level],
      long = four ? 2.1 : 1.15;
    const k = Math.floor(t / (four ? 0.14 : 0.12));
    // (kicking, and slower at the end)
    if (t < long) pose(q, k % 2 ? name + '2' : name);
    else pose(q, four && t < long + 0.5 ? 'four' : 'sleep');
    q.f.lean = four && t < long ? (k % 2 ? 0.05 : -0.05) : 0;
    if (t > long + 0.5) {
      q.f.lean = 0;
      next(q, null);
    }
  };

  /* ---- the copycat ---- */
  const leader = () => (uni.g.visible && !uni.away ? uni : girl);
  const FLOSS_ON = 0.14;
  const copycat = (q, dt) => {
    const f = q.f,
      l = leader(),
      home = { x: q.hx, z: q.hz };
    // (what she does is written down, and done again a moment later)
    const flying = (l.lift || 0) > 0.5 || (l.y || 0) > y + 1.2,
      close = dist(home, l) < NEAR && !flying;
    if (q.who !== l || !close) seen.length = 0;
    q.who = l;
    if (close)
      seen.push({
        at: clock,
        x: l.x,
        z: l.z,
        frame: l.frame,
        view: l.view,
        face: l.face,
        hop: l.hop > 0,
        walking: !!l.walking,
        sway: l.poseName === 'floss' ? ((l.flossClock || 0) * 12) % FLOSS : l === uni && l.lean ? l.lean : null,
        floss: l.poseName === 'floss'
      });
    if (q.act === 'sway') {
      // her turn to show something: she leans left and right; and then whoever she copies does it after her
      const k = Math.sin((q.t / 1.1) * Math.PI * 2);
      stand(q);
      f.face = l.x < f.x ? -1 : 1;
      f.lean = k * 0.2;
      if (!q.once) {
        q.once = true;
        say(q, 0.6);
      }
      if (q.t > 1.1) {
        f.lean = 0;
        q.show2 = close && !S.playing() && !S.riding() && !l.walking ? { l, t: -0.35 } : null;
        over(q);
        q.deaf = clock + 2.4; // (and she does not copy that again: it would never end)
      }
      return;
    }
    // (she comes with something in her hands: then she stands still for it)
    const gets = dist(f, girl) < 1.5 && S.hands.busy(null);
    if (q.hold > 0 || gets || !close || clock < (q.deaf || 0)) {
      seen.length = q.hold > 0 || gets || clock < (q.deaf || 0) ? 0 : seen.length;
      q.jumped = false;
      f.lean = 0;
      if (q.hold > 0 || atHome(q) || go(q, q.hx, q.hz, dt, 0.5)) {
        stand(q);
        if (q.hold <= 0 && dist(f, girl) < SEE + 1) f.face = girl.x < f.x ? -1 : 1;
      }
      return;
    }
    let was = null;
    while (seen.length > 1 && seen[1].at <= clock - LATE) was = seen.shift();
    const now = seen[0];
    if (!now || now.at > clock - LATE) return;
    if (was) {
      // her steps, half as big, inside her own bit of the pen (at its edge she marks time)
      f.x = Math.max(q.hx - 0.26, Math.min(q.hx + 0.34, f.x + (now.x - was.x) * 0.5));
      f.z = Math.max(q.hz - 0.14, Math.min(q.hz + 0.1, f.z + (now.z - was.z) * 0.5));
    }
    q.show = now.walking && now.frame <= WALK ? now.frame : 0;
    q.view = now.floss || now.view === 'front' ? 'front' : now.view === 'back' ? 'back' : 'side';
    f.face = now.face;
    // (the girl's dance, as far as four legs can; and a lean of her unicorn's)
    f.lean = now.floss ? Math.sin(((now.sway + 0.5) / FLOSS) * Math.PI * 2) * FLOSS_ON : now.sway || 0;
    if (now.hop && !q.jumped) {
      f.hopV = 2.6;
      count('copyhop');
    }
    q.jumped = now.hop;
    if (now.floss) count('copyfloss');
    if (now.walking) count('copywalk');
  };
  /** whoever she copies does her sway after her */
  const answer = (q, dt) => {
    const a = q.show2;
    if (!a) return;
    a.t += dt;
    if (a.t < 0) return;
    if (a.l === girl) {
      // (the girl has a dance of her own for it)
      if (!girl.poseName) girl.flossT = Math.max(girl.flossT || 0, FLOSS / 12);
      count('girlafter');
      q.show2 = null;
      return;
    }
    const stop = a.t > 1.1 || a.l.walking || a.l.playful || S.riding() || S.playing();
    // (and not while the unicorn does something of its own: unipet.js)
    if (!a.l.playful) a.l.lean = stop ? 0 : Math.sin((a.t / 1.1) * Math.PI * 2) * 0.18;
    if (stop) {
      count('uniafter');
      q.show2 = null;
    }
  };

  const DO = { hider, jumper, chaser, sleeper, copycat };
  /** who is there: the last of the herd, each in the place of her kind */
  const fill = () => {
    const herd = (S.gear.herd || []).slice(-SHOWN),
      key = herd.join(',');
    if (key === shown) return;
    shown = key;
    setJump(herd.length > 0);
    const kinds = kindsOf(herd);
    foals.forEach((q, i) => {
      const at = kinds.indexOf(i),
        n = at < 0 ? -1 : herd[at];
      if (n >= 0 && q.n !== n) q.f.become(foalSpec(n, q.kind));
      q.n = n;
      q.f.coatOf = n;
      if (q.act || q.by) over(q);
      q.f.g.visible = n >= 0;
    });
  };
  fill();
  return {
    figs: foals.map(q => q.f),
    tap: k => tap(by(k)),
    state: () => ({
      herd: foals.filter(q => q.f.g.visible).map(q => [q.kind, q.n]),
      acts: Object.fromEntries(foals.map(q => [q.kind, q.act])),
      home: Object.fromEntries(foals.map(q => [q.kind, atHome(q)])),
      frames: Object.fromEntries(foals.map(q => [q.kind, q.f.frame])),
      behind: by('hider').by ? by('hider').by.kind : by('hider').at ? 'post' : null,
      hellos: hellos.length,
      counts: { ...counts }
    }),
    step({ dt }) {
      fill();
      if (rattle > 0) {
        rattle = Math.max(0, rattle - dt);
        pole.position.y = BAR_Y + Math.abs(Math.sin(rattle * 30)) * 0.05 * rattle * 2;
      }
      if (!shown) return;
      clock += dt;
      for (const q of foals) {
        const f = q.f;
        if (!f.g.visible) continue;
        q.t += dt;
        if (f.taking) {
          // (something was given to her: up on her feet for it, whatever she was doing)
          if (q.act || q.by) {
            over(q);
            q.level = 0;
          }
          q.t = 0;
          q.show = 0;
          q.view = 'side';
          continue;
        }
        if (q.kind === 'copycat') {
          copycat(q, dt);
          answer(q, dt);
        } else if (q.act || q.kind === 'sleeper') DO[q.kind](q, dt);
        else if (q.hold > 0) stand(q);
        else if (atHome(q) || go(q, q.hx, q.hz, dt)) {
          stand(q);
          if (q.left) q.left = q.left.f.with = f.with = null;
          if (dist(f, girl) < SEE) f.face = girl.x < f.x ? -1 : 1;
        }
      }
      solid();
      // her own baby comes up to the fence: a soft hello from each who is awake, once each time she comes, and she says it back
      for (const h of hellos) h[1] -= dt;
      for (const [q] of hellos.filter(h => h[1] <= 0)) q === uni ? sfx.neigh(1, 0.7) : say(q, 0.4);
      hellos = hellos.filter(h => h[1] > 0);
      const m = { x: mid[0], z: mid[1] },
        near = uni.g.visible && !uni.away && dist(m, uni) < 4.2;
      if (near && !greeted) {
        greeted = true;
        const up = foals.filter(q => q.f.g.visible && q.kind !== 'sleeper');
        hellos = up.map((q, j) => [q, 0.3 + 0.45 * j]);
        if (up.length) hellos.push([uni, 0.6 + 0.45 * up.length]);
        count('hello');
      } else if (!uni.g.visible || dist(m, uni) > 6) greeted = false;
    }
  };
}
