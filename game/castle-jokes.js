// What the castle island's characters do when they are tapped, each its own (docs/characters-plan.md, section 4; Oscar, 2026-12-22:
// "Sounds nice, nice ideas"). One beat a tap, slow enough to see, and it ends by itself; a tap while one is going on is kept until
// it is over. None of them needs the unicorn.
import { THREE, paper } from './kit.js';
import { PEOPLE2 } from './people2.js';
import { ANIMALS2 } from './animals2.js';
import { CASTLECARDS } from './castlecards.js';
import { closer, bubbleGum } from './candy-jokes.js';
import { glued } from './gifts.js';
import { HATS } from './pondfolk.js';

const near = (f, girl, r) => Math.hypot(f.x - girl.x, f.z - girl.z) < r;

/** The castle's rose keeper by the roses at the gate (Oscar, 2026-12-02: "we could use another animal and person to interact with
 *  in the castle courtyard"; not the village's gardener, asleep in his wheelbarrow: she is awake), and beside her a rose bush of
 *  her own in a pot. Every tap, on her or on the bush, and she clips it: a ball, a heart, a unicorn, and then one snip too many: a
 *  single leaf. The next tap she waters it, and it grows back (the first time, a coin).
 *  x, z: where she stands; the bush is at bx, bz, west of her (the set's measure) */
export function roseKeeper(S, x, z, bx, bz) {
  const { girl, sfx } = S,
    put = (name, spec, px, pz, r) => {
      const q = S.figure(name, spec);
      [q.x, q.z] = S.at([px, pz]);
      S.solid({ x: px, z: pz, r });
      return q;
    },
    f = put('tuinier', PEOPLE2.tuinier, x, z, 0.34),
    b = put('rozenstruik', CASTLECARDS.struik, bx, bz, 0.3),
    home = f.x,
    GREEN = ['#7fa865', '#6b9355', '#98bd7a'],
    WILD = 0,
    UNI = 3,
    LEAF = 4,
    HALF = 5;
  // (the pot stands: a tap or a tune does not make it hop)
  b.thing = true;
  let mode = null, // 'clip', 'proud', 'oh', 'water', 'glad'
    t = 0,
    shape = WILD,
    more = 0,
    waters = 0,
    clips = 0,
    left = 0,
    end = 0,
    stay = 0;
  const go = m => {
    mode = m;
    t = 0;
  };
  const start = () => {
    left = 0;
    if (shape === LEAF) {
      go('water');
      waters++;
      sfx.splash();
    } else {
      go('clip');
      clips++;
      // (the last time she goes on far too long)
      end = shape === UNI ? 3.0 : 1.5;
      sfx.click();
    }
  };
  const tap = () => {
    if (mode) more = 1;
    else start();
  };
  /** close by, the two of them with her beside them */
  const view = () => closer(S, b, { ax: b.x + 0.35, span: 6.8, tall: 5.4, ly: 1.45, rise: 0.17, dof: 0.35, side: 4 });
  f.onTap = tap;
  b.onTap = tap;
  /** cut leaves flying off it, at a height of the bush */
  const fly = (n, up, h = 1.0) => S.confetti(b.x, (b.y || 0) + h, b.z + 0.08, GREEN, n, S.circleGeo, up);
  f.act = () =>
    f.setFrame(
      mode === 'clip'
        ? 3 + (Math.floor(t / (end > 2 && t > 1.2 ? 0.11 : 0.17)) % 2)
        : mode === 'oh'
          ? 5
          : mode === 'water'
            ? 1
            : mode === 'proud' || mode === 'glad'
              ? 2
              : 0
    );
  b.act = () => b.setFrame(mode === 'water' && t > 1.3 && t < 2.1 ? HALF : shape);
  return {
    f,
    state: () => ({ frame: f.frame, mode, shape, waters, clips, kept: more }),
    step({ dt }) {
      if (!mode) {
        b.lean = 0;
        // (the picture waits a moment for her next tap; when she walks on it goes along)
        stay = girl.walking ? 0 : Math.max(0, stay - dt);
        if (stay) view();
        if (more) {
          more = 0;
          start();
          return;
        }
        if (near(f, girl, 2.6)) f.face = girl.x < f.x ? -1 : 1;
        // (left with its one leaf, or in a shape: once she is well away it has grown wild again)
        left = near(b, girl, 9) ? 0 : left + dt;
        if (left > 30) shape = WILD;
        return;
      }
      const was = t,
        at = s => was < s && t >= s;
      t += dt;
      f.face = b.x < f.x ? -1 : 1;
      // (to water it she steps up to the pot, and back)
      if (mode === 'water' && at(0.05)) f.hopV = 1;
      if (mode === 'glad' && at(0.3)) f.hopV = 1;
      const to = mode === 'water' || (mode === 'glad' && t < 0.3) ? 0.42 : 0,
        d = home - to - f.x;
      f.x += Math.sign(d) * Math.min(Math.abs(d), dt * 1.8);
      view();
      stay = 2.5;
      if (mode === 'clip') {
        const beat = end > 2 && t > 1.2 ? 0.22 : 0.34;
        b.lean = Math.sin(t * 24) * 0.02;
        if (Math.floor(t / beat) !== Math.floor(was / beat)) {
          sfx.click();
          fly(4, 1.5, 0.75 + (clips % 3) * 0.2 + Math.random() * 0.4);
        }
        // (the new shape comes out from behind a cloud of its own leaves)
        if (at(end - 0.25)) {
          sfx.rustle();
          fly(end > 2 ? 42 : 24, 2.2, 0.95);
        }
        if (at(end - 0.08)) shape++;
        if (t > end) {
          b.lean = 0;
          if (shape === LEAF) {
            go('oh');
            sfx.nope();
          } else {
            go('proud');
            sfx.chime();
          }
        }
      } else if (mode === 'water') {
        // drops from the rose of her can
        if (Math.floor(t * 6) !== Math.floor(was * 6))
          S.confetti(f.x + f.face * 0.56, f.y + 0.45, f.z + 0.05, ['#8fc3e0', '#cfeaf0'], 2, undefined, 0.5);
        if (at(1.3)) sfx.pop();
        if (at(2.1)) {
          shape = WILD;
          sfx.pop();
          S.confetti(b.x, (b.y || 0) + 1, b.z + 0.05, ['#f4a6c4', '#f8dde4', '#fff3c4'], 12, S.starGeo, 1.6);
          S.coins.reward('rozen-water', f.x, f.y + 1.9, f.z);
        }
        if (t > 2.8) go('glad');
      } else if (t > { proud: 1.4, oh: 1.9, glad: 1.2 }[mode]) go(null);
      // (it comes up with a little bounce when it has just changed)
      const since =
          mode === 'proud' || mode === 'oh'
            ? t + 0.08
            : mode === 'water'
              ? Math.max(t - 2.1, t < 2.1 ? t - 1.3 : -1)
              : 9,
        k = since >= 0 && since < 0.5 ? 1 + Math.sin(since * 18) * 0.07 * (1 - since * 2) : 1;
      b.g.scale.set(2 - k, k, 1);
    }
  };
}

/** The two swans on the castle's moat, one on either side of the drawbridge, each keeping to its own half. A tap on the west one,
 *  under the trumpeter: it draws itself up to sing, very graciously, and out comes a ferry's horn, which pushes it backwards; the
 *  trumpeter answers it (`o.answer()`, when he can). A tap on the east one: it lifts its wings as sails and the wind takes it
 *  round its half of the moat, faster than it meant; a tap on the way and it goes round once more. Bridge falling: off they flap.
 *  mid: the bridge's middle; y: the water (the set's measure) */
export function moatSwans(S, { mid, y, z = -20.75, answer = () => false }) {
  const { girl, sfx } = S,
    [OX, OZ] = S.at([0, 0]),
    // (the sailor's round: its middle, how far it goes to either side and to the banks)
    LOOP = { x: 11.6, rx: 6.4, rz: 0.62 },
    drops = (f, n, dx, up) =>
      S.confetti(f.x + dx, y + 0.08, f.z + 0.1, ['#cfeaf0', '#8fd0e0', '#f6efe2'], n, S.circleGeo, up);
  let time = 0;
  return [-1, 1].map((s, i) => {
    const f = S.figure('grachtzwaan' + i, ANIMALS2.zwaan),
      home = i ? 11.4 : mid - 3.4,
      // (the singer close to the near bank, so that the kerb and the chain leave its head free)
      lane = i ? z : z + 0.55;
    f.x = OX + home;
    f.z = OZ + lane;
    f.floatY = f.y = y;
    f.face = -s;
    let fear = 0,
      flap = 0,
      mode = null, // 'up', 'horn', 'listen', 'nod'; 'lift', 'sail', 'brake', 'shake'
      t = 0,
      more = 0,
      jokes = 0,
      speed = 0,
      a = 0,
      left = 0,
      back = 0,
      spot = 0,
      heard = false;
    const go = m => {
      mode = m;
      t = 0;
    };
    const start = () => {
      jokes++;
      if (i) {
        go('lift');
        sfx.flutter();
      } else {
        go('up');
        // out from behind her (and her unicorn) first, to the clear water beside her; there it sings towards her
        const gx = girl.x - OX,
          all = [girl, S.uni && !S.uni.away ? S.uni : girl].map(q => q.x - OX),
          clear = q => Math.min(Math.abs(all[0] - q), Math.abs(all[1] - q) + 0.25);
        // (two places between the posts of the chain, where neither post stands before it)
        spot = [mid - 4.5, mid - 2.75].reduce((p, q) => (clear(q) > clear(p) ? q : p));
        f.face = gx < spot ? -1 : 1;
      }
    };
    f.onTap = () => {
      if (fear > 0) {
        flap = 0.7;
        sfx.flutter();
      } else if (mode === 'lift' || mode === 'sail') {
        // (another gust: once more round)
        if (left < Math.PI * 4) left += Math.PI * 2;
        sfx.gust();
      } else if (mode) more = 1;
      else start();
    };
    f.act = () =>
      f.setFrame(
        flap > 0
          ? 2
          : mode === 'up'
            ? 4
            : mode === 'horn'
              ? 5
              : mode === 'nod'
                ? 1
                : mode === 'lift'
                  ? t < 0.45
                    ? 2
                    : 3
                  : mode === 'sail'
                    ? 3
                    : mode === 'brake'
                      ? 2
                      : mode === 'shake'
                        ? [0, 2][Math.floor(t / 0.14) % 2]
                        : 0
      );
    const sing = dt => {
      const was = t,
        at = q => was < q && t >= q;
      t += dt;
      closer(S, f, {
        reach: 7,
        ax: OX + Math.max(mid - 3.6, Math.min(mid - 2.6, (f.x - OX + mid - 4.4) / 2)),
        span: 6,
        tall: 5,
        ly: 1.6,
        rise: 0.2,
        dof: 0.35,
        side: 5
      });
      if (mode === 'up') {
        // (two soft notes to try its voice, a breath, and)
        if (at(0.35)) sfx.note(523);
        if (at(0.95)) sfx.note(659);
        const d = spot + OX - f.x;
        f.x += Math.sign(d) * Math.min(Math.abs(d), dt * 1.3);
        if (t > 1.9 && Math.abs(d) < 0.05) {
          go('horn');
          sfx.foghorn();
          drops(f, 12, f.face * 0.5, 1.6);
          back = 0.5;
          heard = false;
        }
      } else if (mode === 'horn') {
        if (Math.floor(t * 9) !== Math.floor(was * 9)) drops(f, 2, f.face * 0.6, 0.9);
        f.lean = Math.sin(t * 60) * 0.02;
        if (t > 1.35) {
          f.lean = 0;
          go('listen');
        }
      } else if (mode === 'listen') {
        // it looks round where that came from; and over the wall somebody blows back
        if (at(0.35)) f.face *= -1;
        if (at(0.9)) heard = answer();
        if (at(0.95) && !heard) f.face *= -1;
        if (t > (heard ? 2.2 : 1.6)) go('nod');
      } else if (t > 1.1) go(null);
      f.x -= f.face * back * dt * (mode === 'horn' ? 1 : 0);
      back *= Math.exp(-dt * 2);
    };
    const sail = dt => {
      const was = t,
        at = q => was < q && t >= q;
      t += dt;
      if (Math.hypot(girl.x - f.x, girl.z - f.z) < 12)
        S.playing() ||
          S.lens({
            anchor: true,
            // (a little ahead of it)
            ax: OX + LOOP.x + Math.max(-2.8, Math.min(5.4, (f.x - OX - LOOP.x) * 0.95 + f.face * speed * 0.3)),
            az: OZ - 20.2,
            fx: 0.02,
            fz: 0.05,
            span: 8.6,
            tall: 6.8,
            rise: 0.22,
            ly: 1.2,
            min: 4,
            side: 9,
            near: 3,
            range: 4,
            dof: 0.25
          });
      if (mode === 'lift') {
        // out to the lane at the back first, its wings going up
        f.face = 1;
        f.z += (OZ + z - LOOP.rz - f.z) * Math.min(1, dt * 2.2);
        f.lean = -0.05 * Math.min(1, t * 2);
        if (at(0.7)) sfx.gust();
        if (t > 1.3) {
          go('sail');
          sfx.whoosh();
          a = Math.asin(Math.max(-1, Math.min(1, (f.x - OX - LOOP.x) / LOOP.rx)));
          left += Math.PI * 2;
          speed = 0.3;
        }
        return;
      }
      if (mode === 'sail') {
        // round it goes: a is the way round, 0 at the back in the middle
        speed = Math.min(5.4, speed + dt * 2.8);
        const v = Math.hypot(LOOP.rx * Math.cos(a), LOOP.rz * Math.sin(a) * 2.2) || 1,
          da = Math.min((speed / Math.max(v, 1.6)) * dt, 0.2);
        a += da;
        left -= da;
        const nx = OX + LOOP.x + Math.sin(a) * LOOP.rx,
          nz = OZ + z - Math.cos(a) * LOOP.rz;
        f.x += (nx - f.x) * Math.min(1, dt * 14);
        f.z += (nz - f.z) * Math.min(1, dt * 14);
        if (Math.abs(Math.cos(a)) > 0.12) f.face = Math.sign(Math.cos(a));
        f.lean = -0.06 - Math.sin(t * 9) * 0.03;
        if (Math.floor(t * 14) !== Math.floor(was * 14)) drops(f, 2, -f.face * 0.45, 0.8 + speed * 0.12);
        if (left <= 0) {
          left = 0;
          go('brake');
          sfx.splash(0.6);
          drops(f, 16, f.face * 0.5, 2);
        }
        return;
      }
      if (mode === 'brake') {
        speed *= Math.exp(-dt * 3.2);
        const nx = f.x + f.face * speed * dt;
        if (nx - OX > LOOP.x - LOOP.rx && nx - OX < LOOP.x + LOOP.rx) f.x = nx;
        f.lean = 0.12 * Math.min(1, speed / 3);
        if (t > 1.1) go('shake');
        return;
      }
      // a shake of its feathers, a look round, and on it swims as if nothing had happened
      f.lean = 0;
      if (at(0.1)) sfx.flutter();
      if (at(0.75)) f.face *= -1;
      if (at(1.35)) f.face *= -1;
      if (t > 1.7) go(null);
    };
    return {
      f,
      state: () => ({ mode, jokes, kept: more, fear, x: +(f.x - OX).toFixed(2), z: +(f.z - OZ).toFixed(2) }),
      scare: () => {
        fear = 9;
        flap = 1.6;
        mode = null;
        more = left = 0;
        f.lean = 0;
        sfx.flutter();
      },
      step(dt) {
        if (!i) time += dt;
        const clock = time + (i ? dt : 0);
        fear = Math.max(0, fear - dt);
        flap = Math.max(0, flap - dt);
        f.floatY = f.y = y + Math.sin(clock * 1.3 + i) * 0.012;
        if (mode && !fear) {
          if (i) sail(dt);
          else sing(dt);
          return;
        }
        if (more && !fear) {
          more = 0;
          start();
          return;
        }
        const to = home + (fear > 0 ? s * 3.2 : Math.sin(clock * 0.16 + i * 2.4) * 0.9),
          dx = to - (f.x - OX),
          v = Math.max(-1, Math.min(1, dx * 1.4)) * (fear > 6 ? 2.4 : Math.abs(dx) > 1.5 ? 0.6 : 0.32);
        f.x += v * dt;
        f.z += (OZ + lane - f.z) * Math.min(1, dt * 0.8);
        if (Math.abs(v) > 0.05) f.face = Math.sign(v);
      }
    };
  });
}

/** The castle's three windows, when tapped. The chick comes out like the cuckoo of a clock, on a little plank; the third time the
 *  shutters shut behind it, and it has to knock. The owl appears in its nightcap, is cross, and draws the curtain (and looks once
 *  round its edge). The squirrel lets its nut go: it rolls off the sill and rings the bell by the castle's door.
 *  All in the castle's own measure (its group g, K times as big). wins: castle.js */
export function windowJokes(S, { g, K, wins, card }) {
  const { sfx } = S,
    smooth = k => {
      const q = Math.max(0, Math.min(1, k));
      return q * q * (3 - 2 * q);
    },
    /** 0 before a, 1 between b and c, 0 after d */
    pulse = (t, a, b, c, d) => smooth((t - a) / (b - a)) * (1 - smooth((t - c) / (d - c))),
    box = (w, h, d, c, px, py, pz, live) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), paper(c));
      m.position.set(px, py, pz);
      m.castShadow = m.receiveShadow = true;
      m.userData.live = !!live;
      g.add(m);
      return m;
    },
    [UIL, KUIK, EEK] = wins;

  /* the plank under the chick */
  const plank = box(0.34, 0.045, 0.62, '#b98a5a', KUIK.px, KUIK.py + 0.0, KUIK.pz, true);
  plank.visible = false;

  /* the owl's curtain: two breadths of cloth in the window's shape, drawn from the left */
  const curtain = new THREE.Group();
  curtain.userData.live = true;
  curtain.position.set(UIL.px - 0.33, UIL.py, UIL.pz + 0.095);
  for (let i = 0; i < 6; i++) {
    const x0 = i * 0.11,
      top = x => {
        const a = Math.abs(x - 0.33);
        return a > 0.2 ? 0.5 + ((0.36 - a) / 0.16) * 0.17 : 0.67 + ((0.2 - a) / 0.2) * 0.055;
      },
      m = card(
        [
          [x0, 0.01],
          [x0 + 0.112, 0.01],
          [x0 + 0.112, top(x0 + 0.112)],
          [x0, top(x0)]
        ],
        0.015,
        paper(i % 2 ? '#d9c3ea' : '#bba6ea')
      );
    m.position.z = i % 2 ? 0.012 : 0;
    curtain.add(m);
  }
  curtain.visible = false;
  g.add(curtain);

  /* the bell by the door: a bracket, and the bell under it */
  const BELL = [1.02, 1.62, 0.8];
  box(0.05, 0.05, 0.3, '#8d6a48', BELL[0], BELL[1] + 0.05, BELL[2] - 0.12);
  const bell = new THREE.Group();
  bell.userData.live = true;
  bell.position.set(...BELL);
  {
    const m = new THREE.Mesh(
      new THREE.LatheGeometry(
        [
          [0.02, 0],
          [0.06, -0.03],
          [0.075, -0.12],
          [0.12, -0.2]
        ].map(p => new THREE.Vector2(...p)),
        8
      ),
      paper('#f2c65c', { side: THREE.DoubleSide })
    );
    m.castShadow = true;
    bell.add(m);
    const c = new THREE.Mesh(new THREE.IcosahedronGeometry(0.035), paper('#8d6a48'));
    c.position.y = -0.2;
    bell.add(c);
  }
  g.add(bell);
  let swing = 0;
  const ring = () => {
    swing = 1;
    sfx.bell();
  };
  S.tap(bell, ring);

  /* nuts: the last three stay lying by the wall */
  const nuts = [0, 1, 2, 3].map(() => {
    const n = new THREE.Group(),
      a = new THREE.Mesh(new THREE.IcosahedronGeometry(0.05, 1), paper('#c79a66')),
      b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.043, 1), paper('#7a5a3e'));
    b.position.y = 0.022;
    b.scale.set(1.12, 0.8, 1.12);
    n.add(a, b);
    n.userData.live = true;
    n.visible = false;
    n.traverse(m => (m.castShadow = true));
    g.add(n);
    return { n, mode: null, x: 0, y: 0, vx: 0, vy: 0, rang: false };
  });
  let nextNut = 0;

  const J = [0, 1, 2].map(() => ({ t: -1, open: 0, more: 0, n: 0 }));
  // (how long each lasts)
  const LAST = [7.4, 8.4, 7.2];
  const base = wins.map(w => ({ x: w.f.x, z: w.f.z, y: w.f.floatY }));
  const act = [
    () => (J[0].t < 0 ? null : J[0].t < 1.3 ? 0 : J[0].t < 2.2 ? 2 : J[0].t < 4.3 ? 1 : J[0].t < 5.8 ? 1 : 0),
    () => (J[1].t < 0 ? null : 0),
    () => (J[2].t < 0 ? null : J[2].t < 1.7 || J[2].t > 5.5 ? 3 : 0)
  ];
  wins.forEach((w, i) => {
    w.f.act = () => w.f.setFrame(act[i]() ?? 0);
  });
  const begin = i => {
    J[i].t = 0;
    J[i].n++;
    sfx.click();
  };
  const step = [
    /* the owl */
    (j, at) => {
      const { t } = j,
        f = UIL.f;
      j.open = t < 6.8 ? 1 : 0;
      f.g.visible = t > 0.2 && t < 7.1;
      // (nods in its sleep; starts up)
      f.lean = t < 1.3 ? Math.sin(t * 2.4) * 0.09 : 0;
      if (at(1.3)) {
        sfx.hoot();
        f.hopV = 1.1;
      }
      if (at(2.7) || at(5.75)) sfx.swish(1);
      // over it goes; a slit open again, an eye; shut
      const k = t < 4.4 ? smooth((t - 2.6) / 0.7) : 1 - 0.55 * pulse(t, 4.4, 4.8, 5.7, 5.95);
      curtain.visible = k > 0.02 && t < 6.92;
      curtain.scale.x = Math.max(0.03, k);
      if (at(5.0)) sfx.hoot();
    },
    /* the chick */
    (j, at) => {
      const { t } = j,
        f = KUIK.f,
        out = pulse(t, 0.3, 0.45, 0.95, 1.15) + pulse(t, 1.75, 1.9, 2.4, 2.6) + pulse(t, 3.2, 3.35, 7.25, 7.55),
        shut = (t > 1.2 && t < 1.55) || (t > 2.65 && t < 3.0) || (t > 3.75 && t < 6.9) || t > 7.7;
      j.open = shut ? 0 : 1;
      for (const s of [0.42, 1.87, 3.32])
        if (at(s)) {
          sfx.peep();
          f.hopV = 0.9;
        }
      for (const s of [1.3, 2.75, 3.85, 7.8]) if (at(s)) sfx.click();
      f.g.visible = out > 0.02 || (!shut && t > 0.15);
      f.z = base[1].z + out * 0.52 * K;
      f.floatY = f.y = base[1].y + out * 0.03;
      plank.visible = f.g.visible;
      plank.position.z = KUIK.pz - 0.3 + out * 0.56;
      // it looks round at the shut window; left, right; then it knocks
      if (at(3.3)) f.face = 1;
      if (at(4.5)) f.face = -1;
      if (at(5.1)) f.face = 1;
      if (at(5.9)) sfx.knock();
      f.lean = t > 5.85 && t < 6.5 ? Math.sin((t - 5.85) * 19) * 0.14 : 0;
      if (at(6.8)) sfx.peep();
    },
    /* the squirrel */
    (j, at) => {
      const { t } = j,
        f = EEK.f;
      j.open = t < 6.6 ? 1 : 0;
      f.g.visible = t > 0.2 && t < 6.66;
      if (at(0.3)) {
        f.hopV = 1.1;
        sfx.yip(0.6);
      }
      if (at(1.0)) sfx.nibble();
      if (at(1.7)) {
        // (from its paws)
        const q = nuts[nextNut++ % nuts.length];
        Object.assign(q, {
          mode: 'roll',
          x: EEK.px + 0.13,
          y: EEK.py + 0.2,
          vx: 0.1,
          vy: 0,
          rang: false,
          end: 1.42 + (nextNut % 3) * 0.13
        });
        // (never on her: when she stands there it bounces on past her)
        const gx = g.worldToLocal(new THREE.Vector3(S.girl.x, 0, S.girl.z)).x;
        if (Math.abs(gx - q.end) < 0.4) q.end = gx + 0.45;
        q.n.visible = true;
        q.n.scale.setScalar(1);
      }
      // it leans after it, turns round to rummage for another one, and is pleased with that
      f.lean = t < 4.4 ? -0.2 * pulse(t, 2.0, 2.3, 4.0, 4.3) : 0;
      if (at(4.4)) f.face = -1;
      if (at(5.5)) f.face = 1;
      f.x = base[2].x + (t > 4.5 && t < 5.4 ? Math.sin(t * 24) * 0.03 : 0);
      if (at(4.75)) sfx.rustle();
      if (at(5.55)) {
        f.hopV = 1;
        sfx.yip(0.6);
      }
    }
  ];
  const stepNut = (q, dt) => {
    const G = 6;
    if (!q.mode) return;
    q.vy -= G * dt;
    if (q.mode === 'roll') {
      // down on the sill, and along it
      q.vx = Math.min(0.75, q.vx + dt * 0.9);
      if (q.y <= EEK.py + 0.05) {
        q.y = EEK.py + 0.05;
        q.vy = 0;
      }
      if (q.x > EEK.px + 0.46) {
        q.mode = 'fall';
        // (so that it comes down on the bell)
        q.vx = (BELL[0] - q.x) / Math.sqrt((2 * (q.y - BELL[1] - 0.05)) / G);
      }
    }
    q.x += q.vx * dt;
    q.y += q.vy * dt;
    if (q.mode === 'fall' && !q.rang && q.y < BELL[1] + 0.06) {
      q.rang = true;
      ring();
      q.vy = 1.5;
      q.vx = (q.end - q.x) / 1.1;
    }
    if (q.rang && q.y < 0.05) {
      q.y = 0.05;
      if (q.vy < -1) S.sfx.thud(0.25);
      q.vy *= -0.32;
      q.vx *= 0.45;
      if (Math.abs(q.vy) < 0.25) q.mode = null;
    }
    q.n.position.set(
      q.x,
      q.y,
      EEK.pz +
        0.1 +
        (q.mode === 'roll' ? 0 : (BELL[2] - EEK.pz - 0.1) * Math.min(1, (EEK.py - q.y) / 0.6)) +
        (q.rang ? 0.06 : 0)
    );
    q.n.rotation.z = -q.x * 9;
  };
  return {
    busy: i => J[i].t >= 0,
    open: i => J[i].open,
    state: () => J.map(j => +j.t.toFixed(1)),
    tap(i) {
      if (J[i].t >= 0) J[i].more = 1;
      else begin(i);
    },
    step(dt) {
      swing = Math.max(0, swing - dt * 0.55);
      bell.rotation.z = Math.sin(swing * 26) * swing * 0.55;
      for (const q of nuts) stepNut(q, dt);
      J.forEach((j, i) => {
        if (j.t < 0) {
          if (j.more) {
            j.more = 0;
            begin(i);
          }
          return;
        }
        const was = j.t,
          f = wins[i].f;
        j.t += dt;
        step[i](j, s => was < s && j.t >= s);
        // (no lens: the picture before the door is made for her, the windows and the bell together)
        if (j.t > LAST[i]) {
          j.t = -1;
          j.open = 0;
          f.g.visible = false;
          if (i === 0) curtain.visible = false;
          if (i === 1) plank.visible = false;
          [f.x, f.z, f.floatY, f.y] = [base[i].x, base[i].z, base[i].y, base[i].y];
          f.lean = 0;
          f.face = 1;
        }
      });
    }
  };
}

/** The mouse behind the mill's little falls. Tapped, it comes out for a walk: up onto the flour sack beside the mill, it wobbles on
 *  the rim and goes in, head over heels. Out it comes all white, only two eyes to be seen; up to the mill's window, where a white
 *  ghost looks back at it. It jumps out of its skin and dives home, through the falling water: clean again.
 *  f: the mouse; P(x, z) a spot of the island in the world; cave, sack, sill: [x, y, z] in the island's own measure;
 *  braked: the brake leans on the wheel (its post then stands before the sack: the picture goes round it) */
export function millMouse(S, { f, ox, oz, cave, sack, sill, pane, splash, braked }) {
  const { sfx } = S,
    WHITE = ['#fffaf0', '#f3ead9', '#fcf5e6'],
    put = (name, spec, y, z) => {
      const q = S.figure(name, spec);
      q.x = ox + sack[0];
      q.z = oz + z;
      q.floatY = q.y = y;
      q.thing = true;
      q.flat = true;
      q.with = f;
      return q;
    },
    // (the sack in two cards, its far rim and its front: the mouse goes in between)
    back = put('meelzakrand', CASTLECARDS.zakrand, sack[1], sack[2] - 0.1),
    bag = put('meelzak', CASTLECARDS.zak, sack[1], sack[2] + 0.1),
    ghost = S.figure('spookmuis', CASTLECARDS.spookmuis),
    RIM = sack[1] + bag.H * 0.84;
  ghost.x = ox + pane[0];
  ghost.z = oz + pane[2];
  ghost.floatY = ghost.y = pane[1];
  ghost.flat = true;
  ghost.thing = true;
  ghost.with = f;
  ghost.fx = true;
  ghost.g.visible = false;
  let t = -1,
    more = false,
    n = 0,
    puffT = 0;
  const flour = (x, y, z, m, v) => S.confetti(ox + x, y, oz + z, WHITE, m, undefined, v),
    hop = (a, b, k, h) => {
      const q = Math.max(0, Math.min(1, k));
      f.x = ox + a[0] + (b[0] - a[0]) * q;
      f.z = oz + a[2] + (b[2] - a[2]) * q;
      f.floatY = f.y = a[1] + (b[1] - a[1]) * q + h * 4 * q * (1 - q);
    },
    OUT = [cave[0], cave[1], cave[2] + 0.16],
    TOP = [sack[0], RIM, sack[2] + 0.02],
    IN = [sack[0], sack[1] + 0.02, sack[2]];
  const flourBag = () => {
    if (t >= 0) return;
    puffT = 0.5;
    sfx.puff();
    flour(sack[0], RIM, sack[2], 7, 1);
  };
  bag.onTap = back.onTap = flourBag;
  const WALK = 10.4;
  return {
    busy: () => t >= 0,
    state: () => +t.toFixed(1),
    tap() {
      if (t >= 0) more = true;
      else {
        t = 0;
        n++;
        sfx.squeak();
      }
    },
    /** true while the mouse is out: then this owns where it is */
    step(dt) {
      puffT = Math.max(0, puffT - dt);
      bag.g.scale.y = 1 + Math.sin(puffT * 22) * puffT * 0.16;
      if (t < 0) return false;
      const was = t,
        at = s => was < s && t >= s;
      t += dt;
      f.g.visible = !(t > 3.05 && t < 4.1);
      f.lean = 0;
      let fr = 0;
      if (t < 0.5) hop([cave[0], cave[1], cave[2]], OUT, t / 0.4, 0.02);
      else if (t < 1.3) {
        // up on the rim
        if (at(0.5)) sfx.whoosh();
        hop(OUT, TOP, (t - 0.55) / 0.7, 0.28);
      } else if (t < 2.6) {
        // it wobbles there, more and more
        hop(TOP, TOP, 1, 0);
        const k = (t - 1.3) / 1.3;
        f.lean = Math.sin(t * 9) * 0.32 * k;
        fr = k > 0.45 ? 2 : 0;
        if (at(1.35) || at(2.0)) sfx.squeak();
      } else if (t < 3.05) {
        const k = (t - 2.6) / 0.45;
        hop(TOP, IN, k, 0.1);
        f.lean = 0.3 * (1 - k);
        fr = 2;
      } else if (t < 4.1) {
        if (at(3.05)) {
          sfx.puff();
          sfx.thud(0.4);
          puffT = 0.9;
          flour(sack[0], RIM + 0.05, sack[2], 26, 2);
        }
        if (at(3.6)) {
          puffT = 0.4;
          flour(sack[0], RIM, sack[2], 5, 0.8);
        }
      } else if (t < 5.7) {
        // up it comes: white, and two eyes in it
        if (at(4.1)) sfx.pop();
        const k = Math.min(1, (t - 4.1) / 0.3);
        hop(IN, [TOP[0], RIM - 0.13, sack[2]], k, 0);
        fr = t > 4.75 && t < 4.88 ? 4 : t > 5.1 && t < 5.23 ? 4 : 3;
      } else if (t < 6.4) {
        if (at(5.7)) sfx.whoosh();
        hop([TOP[0], RIM - 0.13, sack[2] + 0.12], sill, (t - 5.7) / 0.6, 0.3);
        fr = 3;
      } else if (t < 7.9) {
        // its back to us: who is that in the window
        hop(sill, sill, 1, 0);
        fr = 5;
        f.lean = t > 6.9 && t < 7.4 ? Math.sin((t - 6.9) * 12.5) * 0.16 : 0;
        if (at(6.5)) flour(sill[0], sill[1] + 0.2, sill[2], 4, 0.7);
      } else if (t < 8.8) {
        // eek
        fr = 6;
        if (at(7.9)) {
          sfx.squeak();
          flour(sill[0], sill[1] + 0.2, sill[2], 14, 1.6);
        }
        const k = Math.min(1, (t - 7.9) / 0.35);
        hop(sill, sill, 1, 0);
        f.floatY = f.y = sill[1] + Math.sin(Math.min(1, k) * 3.1416) * 0.22;
        f.lean = Math.sin(t * 38) * 0.05;
      } else if (t < 9.5) {
        if (at(8.8)) sfx.whoosh();
        const k = (t - 8.8) / 0.65;
        hop(sill, OUT, k, 0.25);
        fr = 6;
        f.lean = -k * 0.5;
        if (at(9.4)) {
          splash();
          sfx.splash(0.5);
          flour(cave[0], 0.25, cave[2] + 0.3, 10, 1.2);
        }
      } else {
        // home, clean, and still a little shy
        hop(OUT, cave, (t - 9.5) / 0.4, 0);
        fr = t > 9.75 ? 1 : 0;
      }
      f.setFrame(fr);
      ghost.g.visible = t > 6.65 && t < 8.75;
      ghost.setFrame(t < 7.9 ? (t > 7.1 && t < 7.23 ? 1 : 0) : 2);
      if (!S.playing())
        closer(S, ghost, {
          reach: 7,
          ax: ox - (braked() && t < 5.5 ? 14 : 13.1),
          az: oz + 5.9,
          span: 5.6,
          tall: 3.9,
          ly: 0.75,
          rise: 0.16,
          fx: 0.04,
          fz: 0.04,
          side: 6,
          near: 5,
          range: 3
        });
      if (t >= WALK) {
        t = -1;
        f.lean = 0;
        ghost.g.visible = false;
        if (more) {
          more = false;
          this.tap();
        }
      }
      return true;
    }
  };
}

/* what is heard at the feast when a musician is asked for a little something: four notes each, and what the dance turn is danced to */
const TUNE = {
  gitarist: ['guitar', { beat: 0.24, notes: 'C4 E4 G4 C5:2 G4 C5:2' }],
  harpist: ['harp', { beat: 0.17, notes: 'C4 E4 G4 C5 E5 G5 C6:3' }],
  fluitist: ['flute', { beat: 0.22, notes: 'E5 G5 E5 G5 C6:3' }],
  trompetter: ['trumpet', { beat: 0.2, notes: 'G4 G4 G4 C5:3' }],
  muzikant: ['accordion', { beat: 0.3, notes: 'C4 E4 G4 E4 F4 D4 C4:2' }],
  kind: ['accordion', { beat: 0.27, notes: 'C4 E4 E4 D4 F4 F4 E4 G4 G4 C5:3' }]
};

/** The guests of the feast, tapped: each a small piece of its own joke from its island, standing where it stands. The boy of the
 *  candy island has none: he asks her for a dance, one turn, hand in hand. The baker, the shopkeeper, the painter and
 *  the ice cream man behind the tables, the witch and the lamb say hello, as they did (the ice cream man's joke could not be seen there).
 *  guests: [{ n, f, rest, seat }] (set-kasteelzaal.js); free(): nothing else is going on (no film, no dance, nobody asleep) */
export function feastGuests(S, { guests, free }) {
  const { girl, sfx } = S,
    by = Object.fromEntries(guests.map(q => [q.n, q])),
    // (the candy island's own bubble; here nobody has to step aside for it)
    gum = bubbleGum(S)(by.alpaca.f, { aside() {}, follow() {} }),
    // the duck came in her admiral's hat from the pond: on her head, or fallen over her eyes
    wear = (down, rot) =>
      glued(
        by.eend.f,
        fr => [fr === 3 ? 88 : 92, (fr === 3 ? 20 : 27) + down],
        HATS.papierboot.size,
        [0.5, 0.88],
        rot,
        0.022
      ),
    hat = wear(6, 0.05),
    low = wear(30, -0.1);
  hat.set('vijverhoed|papierboot', HATS.papierboot, 0);
  let drop = 0, // the alpaca still has so far to come down
    cur = null, // the guest who is at it
    t = 0,
    song = null,
    fr = {};
  const play = n => {
    const q = TUNE[n];
    song = sfx.song(q[1], q[0]);
  };
  const beat = (a, b, s = 0.22) => (Math.floor(t / s) % 2 ? a : b);
  /** [how long, what happens at `t`]: sets fr[name], the drawing each shows meanwhile */
  const musician = (n, len, last) => [
    len + 1.1,
    (q, at) => {
      if (at(0.05)) play(n);
      fr[n] = t < len ? beat(0, 1, 0.2) : last;
      q.f.lean = t < len ? Math.sin(t * 8) * 0.03 : 0;
      if (at(len)) q.f.hopV = 1;
    }
  ];
  const ACTS = {
    gitarist: musician('gitarist', 2, 3),
    harpist: musician('harpist', 1.5, 2),
    fluitist: musician('fluitist', 1.5, 3),
    trompetter: musician('trompetter', 1.2, 2),
    // the accordion man plays, and the dog cannot help it: head back, and it howls along, longer than the tune
    muzikant: [
      4.6,
      (q, at) => {
        const dog = by.hond.f;
        if (at(0.05)) play('muzikant');
        fr.muzikant = t < 2.7 ? [0, 1, 2, 1][Math.floor(t / 0.2) % 4] : t < 4 ? 0 : 5;
        fr.hond = (t > 0.9 && t < 1.5) || (t > 1.9 && t < 4) ? 5 : t > 4 ? 3 : 0;
        if (at(0.9) || at(1.9) || at(2.9)) {
          sfx.howl();
          dog.hopV = 0.6;
        }
        // (his last word: all the air out of it)
        if (at(4)) sfx.wheeze();
      }
    ],
    alpaca: [99, () => {}],
    // the duck's hat falls over her eyes; a muffled quack, a shake, and it sits again
    eend: [
      3.4,
      (q, at) => {
        const down = t > 0.35 && t < 2.35;
        fr.eend = down ? 0 : t < 0.35 ? 3 : t < 2.8 ? 2 : 0;
        if (at(0.35)) {
          sfx.bonk();
          hat.off();
          low.set('vijverhoed|papierboot', HATS.papierboot, 0);
        }
        if (at(1)) q.f.face *= -1;
        if (at(1.5)) q.f.face *= -1;
        q.f.lean = t > 1.75 && t < 2.35 ? Math.sin((t - 1.75) * 31) * 0.16 : 0;
        if (at(1.75)) sfx.rustle();
        if (at(2.35)) {
          low.off();
          hat.set('vijverhoed|papierboot', HATS.papierboot, 0);
          sfx.quack();
          q.f.hopV = 1.3;
        }
      }
    ],
    // the candyfloss lady: a moustache of it, and she twirls the ends
    suikerspin: [
      3.4,
      (q, at) => {
        fr.suikerspin = t < 1.4 ? 3 : Math.floor(t / 0.3) % 2 ? 3 : 4;
        if (at(0.05)) sfx.pop();
        if (at(1.4)) sfx.giggle();
      }
    ],
    // the peacock: open, all of it, and folded up again
    pauw: [
      3.4,
      (q, at) => {
        fr.pauw = t < 0.3 || (t > 2.9 && t < 3.2) ? 1 : t < 2.9 ? 2 : 0;
        if (at(0.05)) sfx.flutter();
        if (at(0.3)) sfx.chime();
        q.f.lean = t > 0.6 && t < 2.6 ? Math.sin(t * 14) * 0.025 : 0;
      }
    ],
    // the little dragon: a puff, and a little flame it is startled by itself
    draakje: [
      2.6,
      (q, at) => {
        fr.draakje = t < 0.9 ? 1 : t < 1.7 ? 2 : 0;
        if (at(0.1)) sfx.puff();
        if (at(0.9)) sfx.whoosh();
        if (at(1.7)) {
          q.f.hopV = 2;
          sfx.squeak();
        }
      }
    ]
  };

  /* the boy's dance: she comes to him, he holds out his hands, once round each other, a bow */
  // (on the open floor before the carpet's end)
  const MID = [-0.45, 2.05],
    R = 0.29;
  let mode = null, // come (she walks to him) | turn | bow
    from = null, // where she stood as they took hands
    near = 0, // how close to her spot she has been, on her way
    back = false;
  const boy = by.kind,
    dance = {
      rate: 1.2,
      look: S.at([MID[0], MID[1]]),
      shot: { span: 5.2, tall: 3.7, rise: 0.2, riseTall: 0.34, ly: 0.55, fx: 1, fz: 1, lag: 1 },
      step(dt) {
        const was = t,
          at = s => was < s && t >= s,
          [mx, mz] = S.at(MID),
          b = boy.f;
        t += dt;
        if (at(0.05)) play('kind');
        // (once round, slowly, and a hop on every third beat)
        const k = Math.max(0, Math.min(1, (t - 0.35) / 2.9)),
          a = k * k * (3 - 2 * k) * Math.PI * 2;
        // (the last little step to his hands)
        const e = Math.min(1, t / 0.35);
        girl.x = from[0] + (mx + Math.cos(a) * R - from[0]) * e;
        girl.z = from[1] + (mz + Math.sin(a) * R * 1.3 - from[1]) * e;
        b.x = mx - Math.cos(a) * R;
        b.z = mz - Math.sin(a) * R * 1.3;
        girl.view = 'side';
        girl.face = Math.sign(b.x - girl.x) || girl.face;
        b.face = -girl.face;
        girl.walking = false;
        girl.poseName = t < 3.3 ? 'hold' : 'up';
        fr.kind = t < 3.3 ? 7 + (Math.floor(t / 0.22) % 2) : 3;
        for (const s of [0.4, 1.2, 2, 2.8])
          if (at(s)) {
            girl.hopV = 1.1;
            b.hopV = 1.1;
          }
        if (at(3.3)) {
          sfx.giggle();
          S.confetti(mx, 1.2, mz, ['#f4a6c4', '#f2c65c', '#9ed9cf'], 10, S.starGeo, 1.8);
        }
        if (t > 4.3) {
          girl.poseName = null;
          mode = null;
          cur = null;
          back = true;
          fr = {};
          S.stopPlay();
        }
      }
    };
  const ask = () => {
    const [mx, mz] = S.at(MID);
    cur = boy;
    mode = 'come';
    near = 99;
    t = 0;
    sfx.giggle();
    S.walkThen(
      mx + R,
      mz,
      () => {
        girl.face = -1;
      },
      0.3
    );
  };
  const walk = (q, x, z, dt) => {
    const d = Math.hypot(x - q.f.x, z - q.f.z),
      st = Math.min(d, dt * 1.3);
    if (d < 0.01) return true;
    if (st === d) {
      q.f.x = x;
      q.f.z = z;
      return true;
    }
    q.f.x += ((x - q.f.x) / d) * st;
    q.f.z += ((z - q.f.z) / d) * st;
    if (Math.abs(x - q.f.x) > 0.05) q.f.face = Math.sign(x - q.f.x);
    fr[q.n] = 1 + (Math.floor((q.f.x + q.f.z) * 6) & 1);
    return false;
  };
  const stop = () => {
    if (song && song.stop) song.stop();
    song = null;
    // (broken off up in the air: it comes down, it is not simply on the floor)
    drop = by.alpaca.f.lift || 0;
    gum.off();
    by.alpaca.f.lift = drop;
    if (low.on()) {
      low.off();
      hat.set('vijverhoed|papierboot', HATS.papierboot, 0);
    }
    if (cur) cur.f.lean = 0;
    cur = mode = null;
    fr = {};
  };
  return {
    /** true when this guest does something of its own; else it says hello */
    tap(q) {
      if (cur) {
        if (cur === by.alpaca && q === by.alpaca) gum.tap();
        return true;
      }
      if (!free() || back) return false;
      if (q === boy) {
        ask();
        return true;
      }
      const n = q.n === 'hond' ? 'muzikant' : q.n;
      if (!ACTS[n]) return false;
      cur = by[n];
      t = 0;
      if (n === 'alpaca') gum.tap();
      return true;
    },
    frame: (q, tick) => (q === by.alpaca && gum.busy() ? gum.frame(tick) : (fr[q.n] ?? null)),
    stop() {
      stop();
      if (mode !== 'turn') back = false;
    },
    state: () => ({ who: cur && cur.n, mode, t: +t.toFixed(1), gum: gum.state().mode }),
    step(dt) {
      hat.step();
      low.step();
      if (drop > 0) by.alpaca.f.lift = drop = Math.max(0, drop - dt * 2.4);
      if (back) {
        // the boy goes back to his own spot
        const [x, z] = S.at(boy.seat);
        if (walk(boy, x, z, dt)) {
          back = false;
          boy.f.face = 1;
          fr = {};
        }
        return;
      }
      if (!cur || mode === 'turn') return;
      if (!free()) return stop();
      if (cur === by.alpaca) {
        if (!gum.step(dt)) stop();
        return;
      }
      const was = t;
      t += dt;
      if (mode === 'come') {
        const [mx, mz] = S.at(MID),
          d = Math.hypot(girl.x - mx - R, girl.z - mz);
        near = Math.min(near, d);
        if (walk(boy, mx - R, mz, dt)) {
          boy.f.face = 1;
          fr.kind = 7;
          if (d < 0.45) {
            from = [girl.x, girl.z];
            mode = 'turn';
            t = 0;
            S.play(dance);
            return;
          }
        }
        if (t > 7 || d > near + 0.7) {
          // (she went somewhere else)
          stop();
          back = true;
        }
        return;
      }
      const [len, act] = ACTS[cur.n];
      // (a step nearer only to the small ones on the floor and the candyfloss lady; the room's own picture has the musicians,
      //  and the accordion man and the dog at the two ends of the floor. Never so far aside that the wall's edge shows)
      const small = cur.f.H < 1.3;
      if (small || cur.n === 'suikerspin') {
        const mid = S.at([0, 0])[0];
        closer(S, cur.f, {
          reach: 9,
          ax: mid + Math.max(-2.6, Math.min(2, cur.f.x - mid)),
          span: small ? 6 : 7.4,
          tall: small ? 4.2 : 5.2,
          ly: small ? 0.5 : 0.8,
          rise: 0.26,
          fx: 0.2,
          side: 3,
          near: 3
        });
      }
      act(cur, s => was < s && t >= s);
      if (t > len) stop();
    }
  };
}
