// The theatre in the fair's jungle (docs/islands/regenboog-theatre.md): the guests of the fair play what the two sisters did.
// Until the surprise nothing shows of it, the wood stands there (fair-jungle.js, `fair.parts.jungle.stage()`); after it a path with two lanterns
// leads there from the great doors.
//   a tap on the stage   the scene that waits there plays, a few seconds; then the curtain falls, a bump and a rattle, and it opens on the next
//   after the last one   they bow, the curtain shuts, and a tap begins again
// She can walk off at any moment: the play has its own clock and waits where it was. The guests are borrowed from the street for as
// long as she is on this side (`fair.parts.square.lend`), the lion and the parrot from the jungle.
// How it is made: fair-theatre-front.js; the scenes: fair-theatre-play.js.
import { THREE, slab, blob, paper, whiteEdge, ribbon, facet } from './kit.js';
import { run, come, mine, home } from './sister.js';
import { thePlay, put, box, disc, ramp, carrotCard } from './fair-theatre-play.js';
import { SAMPLE } from './paperworks.js';
import { theFront, FLOOR, EDGE } from './fair-theatre-front.js';

/** the middle of the boards, in the set's measure */
export const STAGE = [11, 32.6];
const [X, Z] = STAGE,
  LAMPS = [
    [1.3, 31.55],
    [5.0, 32.55]
  ],
  // [middle, long]
  LOGS = [
    [8.1, 36.6, 2.5],
    [13.9, 36.6, 2.5],
    [7.6, 38.1, 2.3],
    [14.4, 38.1, 2.3]
  ],
  WAY = [
    [-2.2, 31.0],
    [-0.6, 32.0],
    [1.6, 32.7],
    [4.0, 33.3],
    [6.4, 34.7],
    [8.0, 35.6]
  ],
  // how long the curtain takes, how long it stays shut, and the breath after a scene
  DRAW = 0.9,
  SHUT = 1.7,
  REST = 0.9;

export function theatre(S, fair) {
  const { girl, sfx, root } = S,
    jungle = fair.parts.jungle,
    open = jungle.stage;

  /* ---------------- what stands there ---------------- */
  const front = theFront(),
    house = front.root;
  house.position.set(X, 0, Z);
  house.userData.live = house.userData.walkIn = true;
  S.glue(front.still);
  // (it goes down with the wood when she is behind the wall)
  jungle.wood.add(house);
  const play = thePlay({
    ...Object.fromEntries(['splash', 'sniff', 'sneeze', 'whoosh', 'thud', 'giggle', 'rumble', 'lion', 'pop', 'boing', 'rattle', 'knock', 'clap', 'cheer', 'chime', 'flutter', 'squeak', 'rustle', 'heart', 'hop', 'bonk'].map(k => [k, (...a) => near() && sfx[k]?.(...a)])),
    // (the hippo's horn has rolled down the steps)
    carrot: () => (carrot.lies = true),
    confetti: (x, y, z, ...a) => near() && S.confetti(...(([wx, wz]) => [wx, y + FLOOR, wz])(S.at([X + x, Z + z])), ...a)
  }, () => (fair.prints().length ? fair.prints() : SAMPLE));
  play.root.position.y = FLOOR;
  house.add(play.root);
  for (const { g } of play.scenes) {
    g.visible = true;
    S.glue(g);
    g.visible = false;
  }

  // the clearing with its logs, and the path with the lanterns
  const ground = new THREE.Group();
  ground.userData.live = true;
  root.add(ground);
  const sand = paper('#e5c48e');
  ground.add(slab(ribbon(WAY, 1.35, 77), 0.032, 0.02, sand, whiteEdge));
  ground.add(slab(blob(X, 36.6, 5.3, 3.35, 33, 60, 0.035), 0.036, 0.02, sand, whiteEdge));
  for (const [x, z] of LAMPS) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    put(g, box(-0.05, 0, 0.05, 2.3), '#4a3550', 0, 0, 0, 0.1);
    put(g, [[-0.17, 0], [0.17, 0], [0.22, 0.42], [-0.22, 0.42]], paper('#ffe3a0', { extra: { emissive: '#ffc050', emissiveIntensity: 0.95 } }), 0, 2.25, 0, 0.3); // prettier-ignore
    put(g, [[-0.3, 0], [0.3, 0], [0, 0.26]], '#4a3550', 0, 2.67, 0, 0.32); // prettier-ignore
    put(g, box(-0.16, 0, 0.16, 0.08), '#4a3550', 0, 0.02, 0, 0.3);
    ground.add(g);
  }
  const logs = LOGS.map(([x, z, w]) => {
    const log = new THREE.Group();
    log.userData.live = true;
    ground.add(log);
    const bark = facet(new THREE.CylinderGeometry(0.25, 0.25, w, 8, 1, true)),
      m = new THREE.Mesh(bark, paper('#a8734a'));
    m.rotation.set(0, 0, Math.PI / 2);
    m.position.set(x, 0.24, z);
    m.castShadow = m.receiveShadow = true;
    log.add(m);
    const end = Array.from({ length: 8 }, (_, i) => [Math.cos(((i + 0.5) * Math.PI) / 4) * 0.25, Math.sin(((i + 0.5) * Math.PI) / 4) * 0.25]);
    for (const s of [-1, 1]) {
      const e = put(log, end, '#e8c795', x + (s * w) / 2, 0.24, z, 0.03);
      e.rotation.y = Math.PI / 2;
    }
    S.glue(log);
    return log;
  });
  S.glue(ground);
  // (all of it only while it is open: `x0, z0, x1, z1`)
  const stops = [
    [X - 3.5, 31.3, X + 3.5, Z + EDGE],
    [X - 0.9, Z + EDGE, X + 0.9, Z + EDGE + 0.62],
    ...LOGS.map(([x, z, w]) => [x - w / 2, z - 0.25, x + w / 2, z + 0.25]),
    ...LAMPS.map(([x, z]) => [x - 0.1, z - 0.1, x + 0.1, z + 0.1])
  ].map(([x0, z0, x1, z1]) => {
    const w = S.wall((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2);
    return { w, hx: w[2], hz: w[3] };
  });

  /* ---------------- the play ---------------- */
  const [ox, oz] = S.at([0, 0]),
    here = () => S.where() === 'regenboog' && open(),
    near = () => here() && Math.hypot(girl.x - ox - X, girl.z - oz - Z - 2) < 9;
  /* the carrot at the foot of the steps: the real unicorn eats it */
  const carrot = { m: carrotCard(), lies: false, eats: -1 };
  carrot.m.userData.live = carrot.m.userData.walkIn = true;
  carrot.m.rotation.z = Math.PI / 2;
  ground.add(carrot.m);
  const CX = X + 0.7,
    CZ = Z + 2.25;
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
  const SEAT = 0.4,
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
  fair.parts.theatre = { sits: () => sits };
  const sister = dt => {
    const z = S.zus(),
      gx = girl.x - ox,
      gz = girl.z - oz,
      want = z && z.out && !z.leave && here() && !S.playing() && !S.flying?.() && gx > (sits ? 6.6 : 7.6) && gz > 34.2;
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
    const [x, y] = LOGS[mySeat === 1 || (!mySeat && gx > 12.4) ? 0 : 1];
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
    // 'shut' (they are behind the curtain, until the first tap), 'opens', 'waits', 'plays', 'rests', 'closes', 'between'
    does = 'shut',
    t = 0,
    clock = 0,
    then = false, // it plays at once when the curtain is open
    lent = false,
    under = 0;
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
      go('opens');
      sfx.whoosh();
      sfx.chime();
    } else if (does === 'waits') go('plays');
    else if (does === 'opens') then = true;
  };
  const onTap = () => {
    if (S.playing() || !open()) return;
    if (near()) return tapped();
    S.walkThen(...S.at([X - 0.2, Z + 3.0]), tapped, 0.8);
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
  const LOOKS = ['elephant', 'panda', 'lion'],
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

  /* the parrot on top of the bow; he knows how it goes, and laughs before the joke */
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
      [bx, bz] = S.at([X + 1.15, Z + 1.3]),
      k = Math.min(1, (bird.t += dt) / 1.3),
      e = k * k * (3 - 2 * k),
      laughs = does === 'plays' && t > JOKES[n] - 0.5 && t < JOKES[n] + 0.7;
    f.g.visible = open();
    f.x = bx - 5.5 * (1 - e);
    f.z = bz;
    f.floatY = f.y = 5.72 + 1.4 * (1 - e) + (laughs ? 0.05 * Math.abs(Math.sin(clock * 16)) : 0);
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
    play.pose(does === 'shut' ? -1 : n, does === 'plays' ? Math.min(t, long) : does === 'rests' || does === 'closes' ? long : 0);
    const peep = busyBehind(does === 'shut');
    front.curtain(k, { peep, sway: clock, push: does === 'between' ? [Math.sin(t * 3.1) * 1.5, 0.14 * Math.max(0, Math.sin(t * 7))] : null });
  };

  return {
    step({ dt }) {
      const is = open();
      // (from the boat on its rails she would look at its bare back: it goes down with the high trees, fair-doors.js)
      under += ((fair.parts.ride?.on() ? 1 : 0) - under) * Math.min(1, dt * 5);
      house.position.y = -7 * under;
      ground.visible = is;
      house.visible = is && under < 0.99;
      for (const { w, hx, hz } of stops) {
        w[2] = is ? hx : -9;
        w[3] = is ? hz : -9;
      }
      const here2 = here() && girl.z - oz > 28 && !S.flying?.();
      // (they come over while she is on the path, and are back in the street when she is)
      const want = here2 && girl.x - ox > (lent ? 4.7 : 5.2);
      if (want !== lent) {
        lent = want;
        fair.parts.lion?.lend(lent);
      }
      // (every frame: the street ends it by itself when the story goes on)
      fair.parts.square?.lend?.(lent);
      // (he sleeps behind the scenery until it is his turn)
      if (lent && fair.parts.lion) fair.parts.lion.f.g.visible = false;
      if (mySeat !== null) {
        if (girl.walking || S.playing() || S.riding?.() || !is) {
          mySeat = null;
          up(girl);
        } else bottom(girl, dt);
      }
      sister(dt);
      down(dt);
      if (is && here2) {
        step(dt);
        eat(dt);
      }
      prompter(dt);
    },
    toys: {
      toneel: {
        state: () => ({ open: open(), n, does, t: +t.toFixed(2), lent, sits: seated, mine: mySeat, carrot: carrot.lies, of: count(), at: [ox + X, 2, oz + Z + 1] }),
        tap: tapped,
        go: (k, what = 'waits') => {
          n = k;
          go(what);
        }
      }
    },
    spots: { toneel: [X, 2, Z + 1] },
    shots: [
      {
        name: 'toneel',
        zone: [4.6, 27, 26, 45],
        when: open,
        ax: X,
        az: 35.2,
        fx: 0.3,
        fz: 0.75,
        lag: 0.7,
        span: 17,
        tall: 9.5,
        rise: 0.2,
        riseTall: 0.26,
        ly: 2.45,
        fy: 1,
        dof: 0.4,
        range: 5
      }
    ]
  };
}
