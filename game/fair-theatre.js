// The theatre in the fair's town hall (docs/islands/regenboog-theatre.md): the guests of the fair play what the two sisters did.
// Rough version. Until the surprise is over nothing shows of it; then the house grows, its front folds aside (fair-townhall.js), and there is a curtain
// with lamps under the clock, at the end of the street.
//   a tap on the curtain  the clock strikes, whoever plays runs in behind it, and the scene that waits there plays, a few seconds; then the curtain
//                         falls, a bump and a rattle, and it opens on the next
//   after the last one    they bow, the curtain shuts, and a tap begins again
// She can walk off at any moment: the curtain falls, the guests go back to the street, and the play goes on with the same scene next time. They are only
// gone from the street (`fair.parts.square.lend`) while the picture is the stage's own, which shows nothing of the street.
// How it is made: fair-theatre-front.js; the scenes: fair-theatre-play.js.
import { THREE, paper } from './kit.js';
import { SPOTS } from './fair.js';
import { leap } from './fair-guests.js';
import { run, come, mine, home } from './sister.js';
import { thePlay, put, box, disc, ramp, carrotCard } from './fair-theatre-play.js';
import { SAMPLE } from './paperworks.js';
import { theFront, FLOOR, EDGE } from './fair-theatre-front.js';

/** the middle of the boards, in the set's measure, and how large all of it is: as the house it stands in (its floor at the height of the highest step) */
const K = 0.9,
  [X, HZ] = SPOTS.hall,
  Z = HZ - 1.1,
  LOW = -0.036,
  // where the picture is the stage's own: [x0, z0, x1, z1]
  ZONE = [-7.6, 3, 1.6, 13],
  // [middle, long]
  LOGS = [
    [-5.75, 11.5, 1.7],
    [-0.25, 11.5, 1.7]
  ],
  // the house grows and opens: how long after they are together again, and how long it takes
  LATER = 5,
  GROW = 3.4,
  CALL = 1.7,
  // how long the curtain takes, how long it stays shut, and the breath after a scene
  DRAW = 0.9,
  SHUT = 1.7,
  REST = 0.9;

export function theatre(S, fair) {
  const { girl, sfx, root } = S,
    open = () => fair.past('ribbon') && !fair.white();

  /* ---------------- what stands there ---------------- */
  const front = theFront({ bare: true }),
    house = front.root;
  house.position.set(X, LOW, Z);
  house.scale.setScalar(K);
  house.userData.live = house.userData.walkIn = true;
  S.glue(front.still);
  root.add(house);
  const play = thePlay({
    ...Object.fromEntries(['splash', 'sniff', 'sneeze', 'whoosh', 'thud', 'giggle', 'rumble', 'lion', 'pop', 'boing', 'rattle', 'knock', 'clap', 'cheer', 'chime', 'flutter', 'squeak', 'rustle', 'heart', 'hop', 'bonk'].map(k => [k, (...a) => near() && sfx[k]?.(...a)])),
    // (the hippo's horn has rolled down the steps)
    carrot: () => (carrot.lies = true),
    confetti: (x, y, z, ...a) => near() && S.confetti(...(([wx, wz]) => [wx, (y + FLOOR) * K, wz])(S.at([X + x * K, Z + z * K])), ...a)
  }, () => (fair.prints().length ? fair.prints() : SAMPLE));
  play.root.position.y = FLOOR;
  house.add(play.root);
  for (const { g } of play.scenes) {
    g.visible = true;
    S.glue(g);
    g.visible = false;
  }

  // two benches, left and right of the way up to it
  const ground = new THREE.Group();
  ground.userData.live = true;
  root.add(ground);
  const logs = LOGS.map(([x, z, w]) => {
    const log = new THREE.Group();
    log.userData.live = true;
    log.position.set(x, 0, z);
    ground.add(log);
    put(log, box(-w / 2, 0, w / 2, 0.08), '#cc4f55', 0, 0.36, 0, 0.44);
    for (const s of [-1, 1]) put(log, box(-0.06, 0, 0.06, 0.36), '#a8734a', s * (w / 2 - 0.2), 0, 0, 0.36);
    S.glue(log);
    return log;
  });
  const stops = LOGS.map(([x, z, w]) => {
    const q = S.wall(x, z, w / 2, 0.25);
    return { w: q, hx: q[2], hz: q[3] };
  });

  /* ---------------- the play ---------------- */
  const [ox, oz] = S.at([0, 0]),
    here = () => S.where() === 'regenboog' && open(),
    near = () => here() && Math.hypot(girl.x - ox - X, girl.z - oz - HZ - 2) < 9,
    // (the picture is the stage's)
    before = () => here() && !S.flying?.() && girl.x - ox > ZONE[0] && girl.x - ox < ZONE[2] && girl.z - oz > ZONE[1] && girl.z - oz < ZONE[3];
  /* the carrot at the foot of the steps: the real unicorn eats it */
  const carrot = { m: carrotCard(), lies: false, eats: -1 };
  carrot.m.userData.live = carrot.m.userData.walkIn = true;
  carrot.m.rotation.z = Math.PI / 2;
  ground.add(carrot.m);
  const CX = X + 0.7,
    CZ = HZ + 2.7;
  const eat = dt => {
    const u = S.uni;
    carrot.m.visible = carrot.lies;
    if (!carrot.lies) return;
    const k = Math.max(0, carrot.eats);
    // (three bites, from the thick end)
    const left = 1 - 0.3 * Math.min(3, Math.floor(k / 0.45));
    carrot.m.scale.set(1, left, 1);
    carrot.m.position.set(CX - 0.33 * (1 - left), 0.13, CZ);
    if (!u || u.away || S.riding?.() || S.flying?.() || S.playing() || !near()) {
      if (carrot.held) carrot.held = u.busy = false;
      carrot.eats = -1;
      return;
    }
    if (!carrot.held && u.busy) return;
    carrot.held = u.busy = true;
    if (carrot.eats < 0) {
      if (run(u, ...S.at([CX + 0.85, CZ + 0.06]), dt, 2.6)) {
        carrot.eats = 0;
        u.walking = false;
        u.view = 'side';
        u.face = -1;
      }
      return;
    }
    const was = carrot.eats;
    carrot.eats += dt;
    u.view = 'side';
    u.face = -1;
    u.lean = 0.1 + 0.05 * Math.sin(carrot.eats * 14);
    if (Math.floor(was / 0.45) !== Math.floor(carrot.eats / 0.45)) sfx.munch();
    if (carrot.eats > 1.5) {
      carrot.lies = carrot.held = u.busy = false;
      carrot.eats = -1;
      u.lean = 0;
      u.hopV = 2;
      sfx.yum();
    }
  };

  /* on the logs: her sister sits down as soon as they are there, the girl when she taps one. In front of it, as it is seen from here, so that
     nobody ever stands in it */
  const SEAT = 0.34,
    me = {},
    // (a hop onto it, and a hop off: how far on, 0 to 1)
    onLog = new Map(),
    hop = (q, k) => {
      onLog.set(q, k);
      q.lift = SEAT * k + Math.sin(k * Math.PI) * 0.22;
    },
    bottom = (q, dt) => {
      const k = Math.min(1, (onLog.get(q) || 0) + dt / 0.32);
      hop(q, k);
      q.view = 'back';
      if (k > 0.5) q.poseName = 'sit';
    },
    up = q => {
      if (q.poseName === 'sit') q.poseName = null;
    },
    down = dt => {
      for (const [q, k] of onLog) {
        if (q === girl ? mySeat !== null : seated) continue;
        if (S.playing() || S.riding?.() || k <= 0) {
          q.lift = 0;
          onLog.delete(q);
        } else hop(q, Math.max(0, k - dt / 0.28));
      }
    };
  let sits = false,
    seated = false,
    mySeat = null;
  /** is the picture the stage's own? (The square's lies round it, and a shot holds on to her: so that one asks. A step to and fro on the line changes nothing) */
  let front2 = false;
  fair.parts.theatre = { sits: () => sits, front: () => front2 };
  const sister = dt => {
    const z = S.zus(),
      gx = girl.x - ox,
      gz = girl.z - oz,
      want = z && z.out && !z.leave && before() && !S.playing() && gz > (sits ? 8 : 8.8);
    if (sits && (!want || !mine(S, me))) {
      seated = false;
      if (mine(S, me)) {
        // (first off the log, then after her)
        up(z);
        if (onLog.has(z)) return;
        // (while she runs along anyway, fair-along.js has her again at once)
        home(S, me, -1);
      } else onLog.delete(z);
      sits = false;
    }
    if (!want) return;
    if (!sits) {
      if (!come(S, me, [z.x, z.z])) return;
      sits = true;
      seated = false;
    }
    if (seated) return bottom(z, dt);
    // (on the log the girl is not at)
    const [x, y] = LOGS[mySeat === 1 || (mySeat === null && gx > X) ? 0 : 1];
    if (run(z, ...S.at([x + (x > X ? -0.4 : 0.4), y + 0.5]), dt, 3)) {
      seated = true;
    }
  };
  const sit = i => () => {
    if (S.playing() || S.riding?.() || !open()) return;
    const [x, z] = LOGS[i];
    // (beside her sister when that is her log)
    S.walkThen(...S.at([x + (x > X ? 0.4 : -0.4), z + 0.5]), () => {
      mySeat = i;
      sfx.hop();
    }, 0.12);
  };

  let n = 0,
    // 'shut' (until the first tap), 'calls' (the clock strikes, and they run in), 'opens', 'waits', 'plays', 'rests', 'closes', 'between'
    does = 'shut',
    t = 0,
    clock = 0,
    then = false, // it plays at once when the curtain is open
    lent = false;
  const count = () => play.scenes.length,
    // (the star only once it is hers)
    after = k => ((k + 1) % count()) + (play.scenes[(k + 1) % count()].name === 'ster' && !fair.past('done') ? 1 : 0),
    go = (what, from = 0) => {
      does = what;
      t = from;
    };
  const tapped = () => {
    if (!open() || S.playing()) return;
    if (does === 'shut') {
      then = true;
      go('calls');
      fair.parts.hall.strike();
    } else if (does === 'waits') go('plays');
    else if (does === 'opens') then = true;
  };
  const onTap = () => {
    if (S.playing() || !open()) return;
    if (before()) return tapped();
    S.walkThen(...S.at([X - 0.2, HZ + 4.4]), tapped, 0.8);
  };
  S.tap(house, onTap, 'toneel');
  logs.forEach((log, i) => S.tap(log, sit(i), 'boomstam-' + i));

  /* behind the shut curtain they are getting ready: feet to and fro under it, and somebody has a look */
  const feet = ['#8d7fa0', '#e8798f', '#d08a4a'].map((c, i) => {
    const g = new THREE.Group();
    g.userData.live = true;
    house.add(g);
    const two = [-1, 1].map(s => {
      const f = put(g, disc(0.1, 0, 0, 14), c, s * 0.11, 0, 0, 0.04);
      f.scale.y = 0.65;
      return f;
    });
    return { g, two, i };
  });
  // (only who is not on the street as well)
  const LOOKS = ['lion', 'lion', 'lion'],
    busyBehind = is => {
      for (const { g, two, i } of feet) {
        const p = clock * (0.55 + i * 0.13) + i * 2,
          x = Math.sin(p) * 1.9;
        g.visible = is;
        g.position.set(x, FLOOR + 0.07, 0.98 + i * 0.03);
        two.forEach((f, k) => (f.position.y = 0.05 * Math.max(0, Math.sin(clock * 13 + k * Math.PI)) * Math.min(1, Math.abs(Math.cos(p)) * 3)));
      }
      // (now and then, for a second and a half)
      const c = clock % 5,
        k = is ? ramp(c, 2.6, 2.9) * (1 - ramp(c, 4.2, 4.5)) : 0;
      if (k > 0) play.peep(LOOKS[Math.floor(clock / 5) % 3], k);
      return k * 0.42;
    };

  /* the parrot at the corner of the stage; he knows how it goes, and laughs before the joke */
  const JOKES = [2.6, 4.6, 3.0, 1.2, 6.2, 5.2, 2.5];
  let bird = null;
  const prompter = dt => {
    const P = fair.parts.parrot;
    if (lent && !bird && P?.f) {
      P.lend(true);
      bird = { f: P.f, t: 0 };
      if (near()) sfx.flutter();
    } else if (!lent && bird) {
      bird = null;
      fair.parts.parrot.lend(false);
    }
    if (!bird) return;
    const { f } = bird,
      [bx, bz] = S.at([X + 1.5, HZ + 0.35]),
      k = Math.min(1, (bird.t += dt) / 1.3),
      e = k * k * (3 - 2 * k),
      laughs = does === 'plays' && t > JOKES[n] - 0.5 && t < JOKES[n] + 0.7;
    f.g.visible = open();
    f.x = bx - 5.5 * (1 - e);
    f.z = bz;
    f.floatY = f.y = 0.62 + 1.4 * (1 - e) + (laughs ? 0.05 * Math.abs(Math.sin(clock * 16)) : 0);
    f.face = k < 1 ? 1 : -1;
    f.lean = laughs ? Math.sin(clock * 16) * 0.08 : 0;
    const d = k < 1 ? Math.floor(clock / 0.14) % 2 : laughs ? 4 + (Math.floor(clock / 0.13) % 2) : clock % 4 < 0.5 ? 3 : 0;
    if (f.frame !== d) f.setFrame(d);
  };

  const step = dt => {
    clock += dt;
    const was = t;
    t += dt;
    const at = s => was < s && t >= s;
    let k = 1;
    if (does === 'shut') k = 0;
    if (does === 'calls') {
      k = 0;
      if (t > CALL) {
        go('opens');
        sfx.whoosh();
        sfx.chime();
      }
    }
    if (does === 'opens') {
      k = ramp(t, 0, DRAW);
      if (t > DRAW + 0.35) {
        go(then ? 'plays' : 'waits');
        then = false;
      }
    } else if (does === 'plays') {
      if (t > play.scenes[n].long) go('rests');
    } else if (does === 'rests') {
      if (t > REST) {
        go('closes');
        if (near()) sfx.whoosh();
      }
    } else if (does === 'closes') {
      k = 1 - ramp(t, 0, DRAW);
      if (t > DRAW) {
        n = after(n);
        go(n ? 'between' : 'shut');
      }
    } else if (does === 'between') {
      k = 0;
      if (near()) {
        if (at(0.25)) sfx.thud(0.5);
        if (at(0.6)) sfx.rattle();
        if (at(1.15)) sfx.knock();
      }
      if (t > SHUT) {
        go('opens');
        if (near()) sfx.whoosh();
      }
    }
    if (does === 'plays' && at(JOKES[n] - 0.45) && near()) sfx.giggle();
    const long = play.scenes[n].long;
    // (shut: nothing of the scene shows through the gap)
    play.pose(does === 'shut' || does === 'calls' ? -1 : n, does === 'plays' ? Math.min(t, long) : does === 'rests' || does === 'closes' ? long : 0);
    const peep = busyBehind(does === 'shut' || does === 'calls');
    front.curtain(k, { peep, sway: clock, push: does === 'between' ? [Math.sin(t * 3.1) * 1.5, 0.14 * Math.max(0, Math.sin(t * 7))] : null });
  };

  /* the house grows, once, while she is there to see it; opened later it simply is so */
  let grown = null,
    late = 0;
  const grow = dt => {
    if (!open()) return (grown = 0);
    if (grown === null) return (grown = 1);
    if (grown >= 1) return 1;
    const onStreet = here() && girl.x - ox > -9.5 && girl.z - oz < 26;
    if (!onStreet) return (grown = 1);
    if (S.playing() || (late += dt) < LATER) return grown;
    if (!grown) {
      fair.parts.hall.strike();
      sfx.rumble?.();
    }
    return (grown = Math.min(1, grown + dt / GROW));
  };
  /* the hippo dances before the cake shop, in the stage's own picture: she runs in by herself, up the steps, and back again */
  let hippo = null;
  const hippoIn = dt => {
    hippo ||= fair.parts.square.borrow('nijlpaard');
    if (hippo) leap(S, hippo, ...S.at([X - 1.9, HZ + 2.1]), dt);
  };
  const hippoOut = () => {
    if (hippo) hippo.way = 0;
    hippo = null;
  };

  return {
    step({ dt }) {
      const is = open(),
        up = grow(dt);
      fair.parts.hall.open(up);
      ground.visible = up >= 1;
      house.visible = up > 0.45;
      for (const { w, hx, hz } of stops) {
        w[2] = up >= 1 ? hx : -9;
        w[3] = up >= 1 ? hz : -9;
      }
      const here2 = before() && up >= 1;
      front2 = here2 && girl.z - oz < (front2 ? ZONE[3] : ZONE[3] - 0.5);
      if (!here2 && does !== 'shut') {
        // (she walks off: shut it is, and it waits with this scene)
        go('shut');
        then = false;
        hippoOut();
      }
      if (does === 'calls' && here2) hippoIn(dt);
      const want = here2 && does !== 'shut' && does !== 'calls';
      if (want !== lent) {
        lent = want;
        if (lent) hippoOut();
        fair.parts.lion?.lend(lent);
      }
      // (every frame: the street ends it by itself when the story goes on)
      fair.parts.square?.lend?.(lent);
      if (lent && fair.parts.lion) fair.parts.lion.f.g.visible = false;
      if (mySeat !== null) {
        if (girl.walking || S.playing() || S.riding?.() || !is) {
          mySeat = null;
          up(girl);
        } else bottom(girl, dt);
      }
      sister(dt);
      down(dt);
      if (is && here() && girl.z - oz < 27) step(dt);
      if (here2) eat(dt);
      prompter(dt);
    },
    toys: {
      toneel: {
        state: () => ({ open: open(), n, does, t: +t.toFixed(2), lent, sits: seated, mine: mySeat, carrot: carrot.lies, of: count(), at: [ox + X, 2, oz + HZ], grown }),
        tap: tapped,
        /** the house shut again, to see it open */
        again: () => {
          grown = 0;
          late = LATER;
        },
        go: (k, what = 'waits') => {
          n = k;
          go(what);
        }
      }
    },
    spots: { toneel: [X, 2, HZ] },
    shots: [
      {
        // from just this side of the strings of lights over the street: closer by than any other picture here, through a wider lens
        name: 'toneel',
        zone: ZONE,
        when: () => front2 && innerWidth > innerHeight,
        pad: 0,
        ax: X,
        az: 10.7,
        fx: 0.2,
        fz: 0.1,
        lag: 0.8,
        dist: 9.5,
        fov: 28.5,
        span: 13,
        rise: 0.08,
        ly: 1.84,
        fy: 1,
        dof: 0.4,
        range: 5
      },
      {
        name: 'toneel-op',
        zone: ZONE,
        when: () => front2 && innerWidth <= innerHeight,
        pad: 0,
        ax: X,
        az: 10.6,
        fx: 0.25,
        fz: 0.4,
        lag: 0.8,
        tall: 7.6,
        riseTall: 0.26,
        ly: 2.3,
        fy: 1,
        dof: 0.4,
        range: 5
      }
    ]
  };
}
