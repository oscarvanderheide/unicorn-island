// The seals of the bathing bay, on their own flat rock out in the east. A tap on one (from the water or the sand): she swims
// over, they slide in, and they play ball with her: a seal tosses it from its nose, she heads it back (a tap as it comes down
// sends it higher, with sparkles), the next one catches it. After six they clap, leap one after the other through the hoop,
// and follow her about wherever she swims, until they go home to their rock. Nothing is counted, nothing can be missed.
// `o`: { rock [x, z], hoop [x, z] (the set's measure), top (the water's top), floater, bob, splash, ripple, inWater(), W([x, z]) }
import { CARDS4 } from './cards4.js';
import { paper, slab } from './kit.js';
import { drawBall } from './lagoonballs.js';

const PASSES = 6,
  FOLLOW = 16, // (seconds they swim after her)
  GAP = 0.95,
  // where each lies on the rock, and where it floats to play: both from the rock's middle
  PERCH = [
    [-0.75, 0.25],
    [0.15, -0.3],
    [0.85, 0.3]
  ],
  SPOT = [
    [-1.9, -0.9],
    [-1.6, 0.2],
    [-2.0, 1.2]
  ],
  SIZE = [1.0, 0.82, 0.7];

export function sealPlay(S, o) {
  const { girl, sfx } = S,
    [rx, rz] = o.rock,
    ROCK = o.top + 0.3,
    [ox, oz] = o.W([0, 0]);
  // the rock: two flat layers of grey card, a low step on the near side
  const oval = (cx, cz, a, b, turn = 0) =>
    [...Array(9)].map((_, i) => {
      const t = (i / 9) * Math.PI * 2 + turn,
        k = 1 + (i % 3 === 0 ? 0.1 : i % 3 === 1 ? -0.06 : 0);
      return [cx + Math.cos(t) * a * k, cz + Math.sin(t) * b * k];
    });
  const stone = [
    slab(oval(rx, rz, 1.5, 0.95), o.top + 0.16, 0.3, paper('#7d828c'), paper('#666b75')),
    slab(oval(rx + 0.05, rz - 0.05, 1.3, 0.75, 0.3), ROCK, 0.14, paper('#989da6'), paper('#7d828c'))
  ];
  for (const m of stone) S.root.add(m);

  const spec = CARDS4.zeehondje;
  const seals = PERCH.map(([px, pz], i) => {
    const f = o.floater('zeehondje' + (i ? i + 1 : ''), { ...spec, size: SIZE[i] }, 116),
      s = { f, i, home: o.W([rx + px, rz + pz]), spot: o.W([rx + SPOT[i][0], rz + SPOT[i][1]]), dry: true, clap: 0 };
    s.wet = f.base;
    s.high = ROCK - ((spec.h - 116) / spec.h) * SIZE[i];
    [f.x, f.z] = s.home;
    f.floatY = f.y = s.high;
    f.face = -1;
    f.noAside = true;
    f.act = tick => f.setFrame((s.clap > 0 ? Math.floor(tick / 2 + i) % 2 : 0) + (s.dry ? 3 : 0));
    return s;
  });
  const ball = S.figure('zeehondenbal', { w: 64, h: 64, draw: drawBall('#e8584f'), frames: 1, size: 0.52 });
  ball.noAside = true;
  ball.sink = -ball.H / 2;
  ball.mesh.position.y = -ball.H / 2;
  ball.g.visible = false;

  let mode = 'rest', // rest | in | nose | toss | back | clap | leap | follow | home
    t = 0,
    who = 0,
    passes = 0,
    hits = 0,
    hit = false,
    peak = 1,
    trail = [],
    clock = 0,
    from = [];
  const bark = s => {
    sfx.sealPup();
    s.f.hopV = 1.6;
  };
  const to = m => {
    mode = m;
    t = 0;
  };
  const lerp = (a, b, k) => a + (b - a) * k;
  /** move seal `s` from where it was to (x, z, y), in an arc `up` high */
  const hop = (s, [x0, z0, y0], x, z, y, k, up) => {
    s.f.x = lerp(x0, x, k);
    s.f.z = lerp(z0, z, k);
    s.f.floatY = s.f.y = lerp(y0, y, k) + Math.sin(k * Math.PI) * up;
    if (Math.abs(x - x0) > 0.1) s.f.face = Math.sign(x - x0);
  };
  const where = () => seals.map(s => [s.f.x, s.f.z, s.f.floatY]);
  const nose = s => [s.f.x + s.f.face * s.f.H * 0.28, s.f.floatY + s.f.H * 0.62, s.f.z + 0.03];
  const head = () => [girl.x + 0.15, o.top + 0.55, girl.z + 0.04];
  const fly = (a, b, k, up) => {
    ball.x = lerp(a[0], b[0], k);
    ball.z = lerp(a[2], b[2], k);
    ball.floatY = ball.y = lerp(a[1], b[1], k) + Math.sin(k * Math.PI) * up - ball.H / 2;
    ball.tilt = k * 6;
  };
  const goHome = () => {
    ball.g.visible = false;
    from = where();
    to('home');
  };

  const tap = () => {
    if (mode !== 'toss' || hit || t < 0.45) return;
    hit = true;
    hits++;
    sfx.note([659, 784, 880, 988, 1175, 1319][Math.min(5, hits - 1)]);
    S.confetti(girl.x, o.top + 1.0, girl.z + 0.1, ['#fff6d0', '#f2c65c', '#fcf8f1'], 10, undefined, 1.6);
  };
  const toy = {
    rate: 2.2,
    shot: {
      span: 7.4,
      tall: 4.4,
      rise: 0.3,
      riseTall: 0.34,
      ly: 0.3,
      fy: 1,
      fx: 1,
      fz: 1,
      lag: 1,
      dof: 0.6,
      range: 2.8
    },
    look: [0, 0],
    at: () => [girl.x, girl.z],
    touch() {
      tap();
      return true;
    },
    step(dt, inp) {
      if (inp?.act) tap();
      if (inp?.x || inp?.y) S.stopPlay(); // (she swims off: the seals come along)
    }
  };
  const begin = () => {
    if (mode !== 'rest' || S.playing() || !o.inWater()) return;
    passes = hits = who = 0;
    girl.face = 1;
    from = where();
    toy.look = [girl.x + 1.2, girl.z];
    to('in');
    S.play(toy);
    bark(seals[0]);
  };
  const ask = s => {
    if (S.playing()) return;
    if (mode === 'follow') return bark(s);
    if (mode !== 'rest') return;
    bark(s);
    s.clap = 1.2;
    S.walkThen(...o.W([rx - 3.6, rz + 0.2]), begin, 0.5);
  };
  for (const s of seals) s.f.onTap = () => ask(s);
  for (const m of stone) S.tap(m, () => ask(seals[0]));

  return {
    toy,
    figures: seals.map(s => s.f),
    tap,
    /** is (x, z) (the world's measure) clear of the rock, by `pad`? */
    clear: (x, z, pad = 0.3) => Math.hypot((x - ox - rx) / (1.55 + pad), (z - oz - rz) / (1.0 + pad)) > 1,
    state: () => ({
      mode,
      passes,
      hits,
      t,
      playing: S.playing() === toy,
      at: seals.map(s => [+s.f.x.toFixed(2), +s.f.z.toFixed(2)])
    }),
    step(dt, time) {
      dt = Math.min(dt, 0.05);
      t += dt;
      clock += dt;
      for (const s of seals) s.clap = Math.max(0, s.clap - dt);
      // (stopped from outside in the middle of the game: they come after her)
      if (['in', 'nose', 'toss', 'back', 'clap', 'leap'].includes(mode) && S.playing() !== toy) {
        ball.g.visible = false;
        for (const s of seals) {
          s.dry = false;
          s.f.floatY = s.f.y = s.wet;
        }
        trail = [];
        to('follow');
      }
      if (mode === 'rest') {
        // now and then one of them claps on its rock
        if (Math.floor(clock / 4) !== Math.floor((clock - dt) / 4)) seals[Math.floor(clock / 4) % 3].clap = 0.9;
      } else if (mode === 'in') {
        // one after another off the rock
        seals.forEach((s, i) => {
          const k = Math.max(0, Math.min(1, (t - i * 0.25) / 0.7));
          if (!k) return;
          hop(s, from[i], ...s.spot, s.wet, k, 0.7);
          if (k === 1 && s.dry) {
            s.dry = false;
            sfx.splash();
            o.splash(s.f.x, s.f.z, 14, 2.4, 0.2);
          }
          if (k === 1) s.f.face = -1;
        });
        if (t > 1.5) {
          ball.g.visible = true;
          to('nose');
        }
      } else if (mode === 'nose') {
        // on the nose of the one whose turn it is: a little wobble, then up
        const s = seals[who],
          [x, y, z] = nose(s);
        fly([x, y, z], [x, y, z], 0, 0);
        ball.x += Math.sin(t * 14) * 0.04;
        ball.tilt = Math.sin(t * 14) * 0.5;
        if (t > 0.7) {
          hit = false;
          from = nose(s);
          sfx.boing();
          to('toss');
        }
      } else if (mode === 'toss') {
        const k = Math.min(1, t / 1.15);
        fly(from, head(), k, 1.3);
        if (k === 1) {
          // off her head it goes, on to the next one
          peak = hit ? 2.1 : 1.0;
          girl.hopV = hit ? 3.4 : 1.4;
          sfx.pop(hit ? 1 : 0.6);
          from = head();
          who = (who + 1) % seals.length;
          passes++;
          to('back');
        }
      } else if (mode === 'back') {
        const k = Math.min(1, t / (0.75 + peak * 0.2));
        fly(from, nose(seals[who]), k, peak);
        if (k === 1) {
          bark(seals[who]);
          if (passes >= PASSES) {
            for (const s of seals) s.clap = 1.6;
            sfx.giggle();
            S.confetti(girl.x + 1, o.top + 1.2, girl.z, ['#f2c65c', '#fbf5ea', '#e8584f'], 24);
            to('clap');
          } else to('nose');
        }
      } else if (mode === 'clap') {
        if (t > 1.7) {
          ball.g.visible = false;
          from = where();
          toy.look = o.W([o.hoop[0] + 1, o.hoop[1]]);
          to('leap');
        }
      } else if (mode === 'leap') {
        // to the hoop, and one after another through it, towards us
        const [hx, hz] = o.W(o.hoop);
        seals.forEach((s, i) => {
          const u = t - i * 0.55;
          if (u < 0) return;
          if (u < 0.9) return hop(s, from[i], hx, hz - 1.1, s.wet, u / 0.9, 0);
          const k = Math.min(1, (u - 0.9) / 0.9),
            y = o.top + 0.62 - s.f.H * 0.45;
          s.f.x = hx;
          s.f.z = hz - 1.1 + 2.2 * k;
          s.f.floatY = s.f.y = lerp(s.wet, s.wet, k) + Math.sin(k * Math.PI) * (y - s.wet);
          if (k > 0 && !s.leapt) {
            s.leapt = true;
            sfx.whoosh();
            o.splash(s.f.x, s.f.z, 10, 2.2, 0.2);
          }
          if (k === 1 && s.leapt === true) {
            s.leapt = 2;
            sfx.splash();
            o.splash(s.f.x, s.f.z, 16, 2.6, 0.2);
          }
        });
        if (t > 3.2) {
          for (const s of seals) s.leapt = false;
          trail = [];
          to('follow');
          S.stopPlay();
        }
      } else if (mode === 'follow') {
        if (!trail.length || Math.hypot(trail[0][0] - girl.x, trail[0][1] - girl.z) > 0.15)
          trail.unshift([girl.x, girl.z]);
        trail.length = Math.min(trail.length, 40);
        seals.forEach((s, i) => {
          // where she was, so far back along her wake (and beside her own track while she has not moved yet)
          let back = GAP * (i + 1),
            [px, pz] = [girl.x, girl.z],
            goal = null;
          for (const [x, z] of trail) {
            const d = Math.hypot(x - px, z - pz);
            if (d >= back) {
              goal = [px + ((x - px) * back) / d, pz + ((z - pz) * back) / d];
              break;
            }
            back -= d;
            px = x;
            pz = z;
          }
          goal = goal || [girl.x + GAP * (i + 1) * (i % 2 ? -1 : 1), girl.z + 0.5];
          // (each a little to one side of her wake, so that they do not hide one another)
          goal = [goal[0], goal[1] + (i - 1) * 0.45];
          const dx = goal[0] - s.f.x,
            dz = goal[1] - s.f.z,
            d = Math.hypot(dx, dz),
            st = Math.min(d, 2.2 * dt);
          if (d > 0.05) {
            s.f.x += (dx / d) * st;
            s.f.z += (dz / d) * st;
            if (Math.abs(dx) > 0.15) s.f.face = Math.sign(dx);
          }
          o.bob(s.f, time, i * 2.3);
          s.wet = s.f.base;
        });
        if (t > FOLLOW || (t > 1 && !o.inWater() && !S.playing())) goHome();
      } else if (mode === 'home') {
        let there = true;
        seals.forEach((s, i) => {
          const [x0, z0] = from[i],
            [x, z] = s.spot,
            swim = Math.max(0.4, Math.hypot(x - x0, z - z0) / 2.6);
          if (t < swim) {
            there = false;
            return hop(s, from[i], x, z, s.wet, t / swim, 0);
          }
          const k = Math.min(1, (t - swim) / 0.7);
          hop(s, [x, z, s.wet], ...s.home, s.high, k, 0.6);
          if (k < 1) there = false;
          else {
            s.dry = true;
            s.f.face = -1;
          }
        });
        if (there) to('rest');
      }
    }
  };
}
