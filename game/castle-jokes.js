// What the castle island's characters do when they are tapped, each its own (docs/characters-plan.md, section 4; Oscar, 2026-12-22:
// "Sounds nice, nice ideas"). One beat a tap, slow enough to see, and it ends by itself; a tap while one is going on is kept until
// it is over. None of them needs the unicorn.
import { PEOPLE2 } from './people2.js';
import { ANIMALS2 } from './animals2.js';
import { CASTLECARDS } from './castlecards.js';
import { closer } from './candy-jokes.js';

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
