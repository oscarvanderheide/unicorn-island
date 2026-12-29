// The snails' race. Two knights left this morning, each on a snail, and have nearly come to the edge. She climbs on the third
// one, with her sister behind her; it goes straight up the cliff as snails do. And then the hill goes down: on its own slime a snail
// is the fastest thing there is. A tap is a hop, coins hang in the air, and at the end all of them fly into a heap of pillows.
import { THREE } from './kit.js';
import { TRY } from './proef-cards.js';
import { partCard, standCard } from './cardfield.js';
import { piece, ink, line, P as Po, S as Sm, E, U } from './cut.js';
import { P, clamp, soft, mix, curve } from './proef-kit.js';

const X0 = -45,
  X1 = -13,
  HIGH = 13,
  Z = -27,
  PX = 28; // (the hill's card: so many points to a step)
/** the track, in steps: from the flat top over the edge, three runs down with bumps in them, and the jump */
const RUNS = curve(
  [[-41.6, 11.2], [-38.6, 11.2], [-36.2, 11.1], [-34, 10.2], [-30, 9.1], [-25.4, 8.7], [-21, 8], [-18.4, 7.5], [-16.9, 6.7], [-18.2, 5.9], [-21.4, 5.5], [-24.6, 4.8], [-27, 5.3], [-29.4, 4.7], [-33, 4], [-36.4, 3.6], [-38.2, 2.9], [-37, 2.1], [-34, 1.85], [-31, 1.3], [-28.4, 1.75], [-26, 1.2], [-22.4, 0.62], [-19.8, 0.62], [-17.8, 1.35], [-16.6, 2.1]],
  9
);
const LEN = [0];
for (let i = 1; i < RUNS.length; i++) LEN.push(LEN[i - 1] + Math.hypot(RUNS[i][0] - RUNS[i - 1][0], RUNS[i][1] - RUNS[i - 1][1]));
const END = LEN[LEN.length - 1],
  EDGE_S = LEN[Math.round(9 * 2.05)];
const at = s => {
  s = clamp(s, 0, END - 0.001);
  let lo = 0,
    hi = LEN.length - 1;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (LEN[m] <= s) lo = m;
    else hi = m;
  }
  const k = (s - LEN[lo]) / (LEN[hi] - LEN[lo] || 1),
    dx = RUNS[hi][0] - RUNS[lo][0],
    dy = RUNS[hi][1] - RUNS[lo][1],
    l = Math.hypot(dx, dy) || 1;
  return { x: mix(RUNS[lo][0], RUNS[hi][0], k), y: mix(RUNS[lo][1], RUNS[hi][1], k), tx: dx / l, ty: dy / l };
};
const px = ([x, y]) => [(x - X0) * PX, (HIGH - y) * PX];
const hill = { w: (X1 - X0) * PX, h: HIGH * PX, draw: g => {
  // a cliff on the left, and a round green back that comes down to the right
  piece(g, '#c9b48e', Po([[-42.9, -0.2], [-42.9, 11.1], [-35, 11.1], [-35, -0.2]].map(px)));
  for (const [x, y, w] of [[-42.6, 9.6, 1.3], [-42.4, 7.4, 0.9], [-42.7, 5, 1.2], [-42.3, 2.6, 1], [-41.2, 8.4, 1], [-41, 4, 1.1]]) ink(g, '#b39b72', Po([[x, y], [x + w, y], [x + w * 0.9, y - 0.42], [x + 0.1, y - 0.42]].map(px)));
  piece(g, '#86a96a', Sm([[-41.8, 11.2], [-38, 11.35], [-34, 10.7], [-27, 9.7], [-20, 8.6], [-16.4, 7.6], [-14.9, 5.6], [-15.6, 3.4], [-14.4, 1.6], [-14, -0.6], [-41.8, -0.6]].map(px)));
  piece(g, '#97b878', Sm([[-41, 8.6], [-33, 7.8], [-24, 6.9], [-17.4, 6.2], [-15.8, 4], [-15.6, -0.6], [-41, -0.6]].map(px)), 0.6);
  piece(g, '#a8c486', Sm([[-40.8, 4.8], [-33, 3.4], [-24, 3.6], [-17, 2.4], [-15.2, -0.6], [-40.8, -0.6]].map(px)), 0.6);
  // the run: earth, a red and white kerb on its low side
  const pts = RUNS.map(px);
  line(g, '#fcf8f1', 25, pts.map(([x, y]) => [x, y + 9]));
  for (let s = 0.3; s < END - 0.4; s += 1.1) {
    const a = at(s),
      b = at(s + 0.55);
    line(g, '#d9604f', 13, [px([a.x, a.y - 0.42]), px([b.x, b.y - 0.42])]);
  }
  line(g, '#ead9b6', 15, pts.map(([x, y]) => [x, y + 6]));
  line(g, 'rgba(150,205,196,.75)', 4, pts.map(([x, y]) => [x, y + 3]));
  // bushes and flowers between the runs
  for (const [x, y, k] of [[-31, 6.6, 1], [-22.4, 7, 0.8], [-37.2, 6.4, 0.9], [-25.4, 2.9, 0.8], [-34.4, 2.8, 0.6], [-16.4, 4.4, 0.8]]) piece(g, '#6f9a63', U(...[[-0.5, 0], [0.5, 0], [0, 0.4]].map(([a, b]) => E(...px([x + a * k, y + b * k]), 17 * k, 13 * k))), 0.6);
  for (const [x, y] of [[-28.4, 7.1], [-27.8, 6.8], [-35, 6], [-19.8, 3.4], [-19.2, 3.1], [-30, 3], [-36, 8.8]]) {
    ink(g, '#fcf8f1', E(...px([x, y]), 5, 5));
    ink(g, '#ecc45c', E(...px([x, y]), 2.2, 2.2));
  }
} };
const pillows = { w: 420, h: 210, draw: g => {
  const cols = ['#f2b8c6', '#a9cfe3', '#f3db9a', '#c9bbea', '#b9ddbb', '#fcf8f1', '#f6c7a4'];
  [[70, 176, -0.1], [160, 184, 0.06], [252, 182, -0.05], [346, 176, 0.12], [110, 132, 0.1], [206, 138, -0.08], [300, 132, 0.05], [156, 88, -0.12], [254, 88, 0.1], [206, 46, 0]].forEach(([x, y, a], i) => {
    const c = Math.cos(a),
      s = Math.sin(a),
      q = pts => pts.map(([u, v]) => [x + u * c - v * s, y + u * s + v * c]);
    piece(g, cols[i % 7], Sm(q([[-58, -24], [0, -18], [58, -24], [52, 0], [58, 24], [0, 20], [-58, 24], [-52, 0]])), 0.9);
    line(g, 'rgba(255,255,255,.6)', 4, q([[-34, -8], [0, -5], [34, -8]]));
  });
} };
const coinD = { w: 60, h: 60, draw: g => {
  piece(g, '#e0a93a', E(30, 30, 25, 25), 0.6);
  piece(g, '#f2c65c', E(30, 30, 18, 18), 0.4);
  line(g, '#fbeec2', 4, [[22, 24], [28, 18]]);
} };

export function snails(S, K, L, I) {
  const { girl, uni, sfx, confetti } = S,
    { princess } = I,
    HEAP = [-10.6, -25.4],
    FOOT = [-44.6, Z + 0.9];
  const m = partCard(hill, HIGH, 1.7);
  m.position.set((X0 + X1) / 2, 0, Z - 0.5);
  m.userData.live = true;
  L.later.add(m);
  S.wall(-28.4, Z - 0.6, 14.6, 0.5);
  const heap = standCard(pillows, 1.9);
  heap.position.set(HEAP[0], 0, HEAP[1]);
  L.later.add(heap);
  S.solid({ x: HEAP[0], z: HEAP[1], r: 1.2 });
  // (his feet do not show: a knight sits astride, the snail's shell in front of them)
  const knights = [K.folk('ridder1', TRY.knight1, { bob: 0.05, sway: 0.07, pace: 1.1 }), K.folk('ridder2', TRY.knight2, { bob: 0.05, sway: 0.07, pace: 1.1 })],
    beasts = [0, 1, 2].map(i => {
      const f = K.folk('slak' + i, { ...TRY.snail, frames: 2 }, { bob: 0, sway: 0, show: i % 2 });
      f.rides = i < 2 ? knights[i] : null;
      return f;
    });
  for (const f of [...knights, ...beasts]) f.g.visible = false;
  const third = beasts[2],
    SEAT = 0.72;
  /** put a snail at `s` on the track, h above it, and who rides it */
  const onTrack = (b, s, h, riders) => {
    const p = at(s),
      right = p.tx >= 0 ? 1 : -1,
      a = Math.atan2(p.ty * right, p.tx * right);
    b.sx = p.x;
    b.sy = p.y + h;
    place(b, p.x, p.y + h, a, right, riders);
  };
  const place = (b, x, y, a, right, riders) => {
    b.x = x;
    b.z = Z + 0.35;
    b.floatY = b.y = y - 0.06;
    b.lean = a;
    b.face = right;
    riders.forEach(([f, off], i) => {
      const ox = off * right,
        c = Math.cos(a),
        s = Math.sin(a);
      f.x = x + ox * c - SEAT * s;
      f.z = Z + 0.3 - i * 0.06;
      f.floatY = f.y = y + ox * s + SEAT * c;
      f.lean = a;
      f.face = right;
      f.view = 'side';
      if (f.kid) f.poseName = 'ride';
    });
  };
  /** down to the ground again, whoever it was */
  const free = f => {
    f.floatY = undefined;
    f.lean = 0;
    if (f.kid) f.poseName = null;
  };
  // the coins: in bows over the bumps, and a row along the last run
  const coins = [];
  for (const [s0, n, h, gap] of [[14, 5, 1.7, 0.9], [27.5, 3, 1.1, 0.9], [38, 5, 1.9, 0.95], [50, 4, 1.1, 1], [62, 5, 1.9, 0.95], [73, 5, 1.1, 0.9]])
    for (let i = 0; i < n; i++) {
      const s = s0 + i * gap;
      if (s > END - 1) continue;
      const q = at(s),
        c = partCard(coinD, 0.46),
        y = q.y + h * (h > 1.5 ? 0.6 + 0.4 * Math.sin((Math.PI * (i + 0.5)) / n) : 1);
      c.position.set(q.x, y, Z + 0.4);
      c.userData.live = c.userData.walkIn = true;
      L.later.add(c);
      coins.push({ c, x: q.x, y: y + 0.23, got: false });
    }

  let ride = null,
    creep = 0,
    idle = 0,
    runs = 0;
  const START = [EDGE_S - 0.5, EDGE_S - 2.5];
  /** the two of them, almost at the edge, a hair further every minute */
  const creeping = () => {
    knights.forEach((k, i) => {
      k.g.visible = beasts[i].g.visible = true;
      onTrack(beasts[i], START[i] + Math.min(0.24, creep * 0.004) + Math.sin(K.time() * 1.3 + i) * 0.015, 0, [[k, -0.06]]);
      k.show = 0;
    });
  };

  const go = () => {
    if (ride || K.film() || !['om', 'tuin'].includes(I.stage)) return;
    if (S.riding()) return void S.walkThen(FOOT[0] + 1.8, FOOT[1] + 0.8, go);
    const z = K.sis(),
      first1 = !P.had.ridders;
    ride = true;
    runs++;
    coins.forEach(c => ((c.got = false), (c.c.visible = true)));
    K.play({ rate: 1.6, clearAir: true }, [
      [null, (dt, t, first) => {
        if (first) K.look(FOOT[0] + 4, FOOT[1] + 1, { span: 17, tall: 12, rise: 0.12, ly: 2.2, dof: 0.2 });
        if (first) K.stand(third, null, 1);
        return [K.go(girl, FOOT[0] + 0.55, FOOT[1] + 0.35, dt, 2.8), K.go(z, FOOT[0] - 0.75, FOOT[1] + 0.4, dt, 3), K.go(uni, FOOT[0] + 3, FOOT[1] + 1.2, dt, 3)].every(Boolean);
      }],
      // up they get
      [0.9, (dt, t, first) => {
        if (first) {
          sfx.hop?.();
          [girl, z].forEach((f, i) => K.bow(f, [f.x, 0, f.z], [FOOT[0] + [0.1, -0.48][i], SEAT, FOOT[1] + 0.05], 0.6, 0.55 + i * 0.15, () => (f.poseName = 'ride'), 0));
        }
        girl.view = z.view = 'side';
        girl.face = z.face = 1;
      }],
      // and straight up the wall
      [null, (dt, t, first) => {
        const k = t * 1.75,
          wall = X0 + 2.02,
          y = Math.max(0, k - 1.1),
          a = soft(0.3, 1.5, k) * 1.5708;
        if (first) sfx.squeak();
        const x = mix(FOOT[0], wall, soft(0, 1.1, k));
        place(third, x, Math.min(y, 10.6), a, 1, [[girl, 0.1], [z, -0.48]]);
        third.z = Z + 0.5;
        K.look(X0 + 4.6, Z + 2, { span: 15, tall: 12, rise: mix(0.12, 0.02, soft(0, 6, y)), ly: mix(2.2, 9.6, soft(0.4, 10, y)), dof: 0.1 });
        if (K.every(0.9, t, dt, first)) sfx.squelch?.() ?? sfx.squeak();
        creeping();
        if (!first1) knights.forEach(q => (q.g.visible = false));
        return y >= 10.6;
      }],
      // over the edge onto the top, behind the two of them
      [1.1, (dt, t) => {
        const k = soft(0, 1.1, t),
          a = mix(1.5708, 0, k);
        place(third, mix(X0 + 2.02, -41.6, k), mix(10.6, 11.2, k), a, 1, [[girl, 0.1], [z, -0.48]]);
        third.z = Z + 0.5;
      }],
      ...(first1
        ? [
            // the first one is there. At last
            [2.2, (dt, t, first) => {
              if (first) K.look(-37.6, Z + 1.6, { span: 13, tall: 10, rise: 0.06, ly: 11, dof: 0.2 });
              creep += dt * 26;
              creeping();
              if (K.at(0.9, t, dt)) sfx.hello?.(0.8);
            }],
            [1.5, (dt, t, first) => {
              if (first) sfx.whistle?.(1.4);
              slide(0, dt, first);
              beasts[1].s0 = START[1];
              onTrack(beasts[1], mix(START[1] + 0.24, START[0] + 0.3, soft(0.2, 1.4, t)), 0, [[knights[1], -0.06]]);
            }],
            [1.3, (dt, t, first) => {
              if (first) sfx.whistle?.(1.4);
              slide(0, dt);
              slide(1, dt, first);
            }]
          ]
        : []),
      [0.8, (dt, t) => {
        if (first1) (slide(0, dt), slide(1, dt));
        onTrack(third, mix(LEN[1] * 0.4, EDGE_S - 0.25, soft(0, 0.8, t)), 0, [[girl, 0.1], [z, -0.48]]);
      }]
    ], down);
  };
  // the knights on their way: s along the track, v their speed; past its end they fly
  const slide = (i, dt, first) => {
    const b = beasts[i];
    if (first) Object.assign(b, { s: START[0] + 0.3, v: 1.2, done: false, fly: 0 });
    if (b.done) return;
    if (b.fly) {
      b.fly += dt;
      const k = Math.min(1, b.fly / 0.9);
      place(b, mix(RUNS[RUNS.length - 1][0], HEAP[0] + 0.7 - i * 1.2, k), 2.1 + Math.sin(k * Math.PI) * 2.6 - k * 1.1, -k * 2.2, 1, [[knights[i], -0.06]]);
      if (k >= 1) {
        b.done = true;
        heapUp(i);
      }
      return;
    }
    const p = at(b.s);
    b.v = clamp(b.v + (-p.ty * 11 + 1.1 - b.v * 0.1) * dt, 1.2, 13.4);
    b.s += b.v * dt;
    if (b.s >= END - 0.1) b.fly = 0.001;
    else onTrack(b, b.s, 0, [[knights[i], -0.06]]);
  };
  const heapUp = i => {
    const k = knights[i],
      b = beasts[i];
    sfx.puff?.();
    sfx.clang?.();
    feathers();
    // (upside down in the pillows: only what sticks out of them)
    k.floatY = 0.9;
    k.lean = [2.7, -2.5][i];
    K.put(k, HEAP[0] + [0.9, -0.9][i], HEAP[1] - 0.12);
    b.floatY = 0;
    b.lean = 0;
    b.face = -1;
    K.put(b, HEAP[0] + [2.6, -2.7][i], HEAP[1] + 0.5);
  };
  const feathers = () => confetti(HEAP[0], 1.3, HEAP[1] + 0.4, ['#fcf8f1', '#fffdf8', '#f6dbe8'], 24, S.bitGeo, 3.6);

  /** her own way down */
  const down = () => {
    const z = K.sis(),
      first1 = !P.had.ridders;
    let s = EDGE_S - 0.25,
      v = 0,
      h = 0,
      vh = 0,
      off = false,
      wait = 0,
      fly = 0,
      got = 0,
      turn = 0,
      grind = 0;
    const hop = () => {
      if (!off) {
        off = true;
        v = 1.6;
        sfx.whee?.() ?? sfx.whistle?.(1);
        return;
      }
      if (h < 0.05 && !fly) {
        vh = 6.4;
        h = 0.06;
        sfx.boing?.();
      }
    };
    const toy = {
      name: 'slakkenbaan',
      rate: 3.4,
      clearAir: true,
      look: [girl.x, Z + 1.6],
      shot: { span: 14, tall: 11, rise: 0.05, ly: 11, fy: 0, fx: 1, fz: 1, lag: 1, yaw: 0, dof: 0, range: 3 },
      touch() {
        hop();
        return true;
      },
      step(dt, q) {
        uni.busy = true;
        if (first1) (slide(0, dt), slide(1, dt));
        if (q?.act || (q && q.y < 0 && !this.was)) hop();
        this.was = !!(q && q.y < 0);
        if (!off) {
          // it hangs over the edge, and waits for a push
          wait += dt;
          onTrack(third, s + Math.sin(wait * 2.4) * 0.05, 0, [[girl, 0.1], [z, -0.48]]);
          third.lean -= 0.12 + Math.sin(wait * 2.4) * 0.05;
          if (wait > 5) hop();
          return;
        }
        if (fly) {
          fly += dt;
          const k = Math.min(1, fly / 1.25);
          turn = -k * 6.283;
          const x = mix(RUNS[RUNS.length - 1][0], HEAP[0], k),
            y = 2.1 + Math.sin(k * Math.PI) * 4.4 - k * 0.6;
          place(third, x, y, turn, 1, [[girl, 0.1], [z, -0.48]]);
          this.look = [mix(this.look[0], x + 1, Math.min(1, dt * 5)), Z + 1.6];
          this.shot = { ...this.shot, ly: Math.max(1.2, y - 0.4), span: 16 };
          if (k >= 1) landed(first1, got);
          return;
        }
        const p = at(s);
        v = clamp(v + (-p.ty * 12.5 + 1.4 - v * 0.09) * dt, 1.4, 14.5);
        s += v * dt;
        // (off a bump at speed it leaves the ground by itself)
        const n = at(s);
        if (h <= 0 && n.ty < p.ty - 0.05 && v > 8 && Math.abs(p.tx) > 0.6 && Math.sign(p.tx) === Math.sign(n.tx)) {
          vh = Math.max(vh, (p.ty - n.ty) * v * 1.4);
          h = 0.02;
        }
        if (h > 0) {
          vh -= 15 * dt;
          h += vh * dt;
          if (h <= 0) {
            h = vh = 0;
            sfx.squelch?.() ?? sfx.puff?.();
            confetti(n.x, n.y + 0.1, Z + 0.6, ['#cfeae4', '#fcf8f1'], 5, undefined, 1.4);
          }
        }
        onTrack(third, s, h, [[girl, 0.1], [z, -0.48]]);
        if (v > 6) girl.poseName = z.poseName = h > 0.3 ? 'up' : 'ride';
        if ((grind -= dt) < 0 && v > 5) {
          grind = 0.24;
          sfx.swish?.(Math.min(1, v / 14));
          if (h <= 0) confetti(n.x - n.tx * 0.7, n.y + 0.06, Z + 0.55, ['#cfeae4', '#dff1f6', '#fcf8f1'], 3, undefined, 1);
        }
        for (const c of coins)
          if (!c.got && Math.hypot(c.x - n.x, c.y - (n.y + h + 0.9)) < 1.05) {
            c.got = true;
            c.c.visible = false;
            got++;
            S.coins.earn(c.x, c.y, Z + 0.5, 1);
          }
        // the camera close by, a little ahead, and further off the faster it goes
        const f = Math.min(1, v / 13);
        this.look = [mix(this.look[0], n.x + n.tx * (1 + 3.4 * f), Math.min(1, dt * 4)), Z + 1.6];
        this.shot = { ...this.shot, span: mix(13, 18, f), ly: n.y + h * 0.5 + 0.7, rise: 0.05 };
        if (s >= END - 0.15) {
          fly = 0.001;
          sfx.whoosh();
          sfx.whistle?.(1.2);
        }
      }
    };
    S.play(toy);
  };

  /** all in the pillows */
  const landed = first1 => {
    const z = K.sis();
    S.stopPlay();
    feathers();
    sfx.puff?.();
    sfx.thud?.(0.7);
    if (first1) [0, 1].forEach(i => !beasts[i].done && ((beasts[i].done = true), heapUp(i)));
    third.lean = 0;
    third.floatY = undefined;
    third.show = 0;
    K.put(third, HEAP[0] + 4.4, HEAP[1] + 1);
    third.face = -1;
    K.put(uni, HEAP[0] - 5.4, HEAP[1] + 2);
    girl.poseName = z.poseName = 'sit';
    girl.lean = z.lean = 0;
    K.put(girl, HEAP[0] - 0.3, HEAP[1] + 0.12);
    K.put(z, HEAP[0] + 0.75, HEAP[1] + 0.1);
    girl.floatY = 1.05;
    z.floatY = 0.8;
    K.play({ rate: 2.4 }, [
      [2.6, (dt, t, first) => {
        if (first) {
          K.look(HEAP[0], HEAP[1] + 1, { span: 13, tall: 10, rise: 0.14, ly: 0.9, dof: 0.3 });
          K.stand(uni, null, 1);
        }
        for (const f of [girl, z]) f.lift = Math.abs(Math.sin(t * 7 + (f === z ? 1 : 0))) * 0.16 * Math.exp(-t * 1.6);
        if (K.at(0.7, t, dt) || K.at(1.6, t, dt)) (sfx.giggle(), feathers());
        if (first1) knights.forEach((k, i) => (k.lean = [2.7, -2.5][i] + Math.sin(t * 9 + i) * 0.12));
      }],
      ...(first1
        ? [
            // the knights come out, feathers on their helmets
            [2.4, (dt, t, first) => {
              if (first)
                knights.forEach((k, i) => {
                  k.lean = 0;
                  K.bow(k, [HEAP[0] + [0.9, -0.9][i], 0.9, HEAP[1]], [HEAP[0] + [1.7, -1.8][i], 0, HEAP[1] + 1.5], 1.2, 0.7, () => {
                    k.show = 0;
                    k.face = [-1, 1][i];
                    sfx.clang?.();
                  }, 9);
                });
              if (K.at(1.2, t, dt)) knights.forEach(k => ((k.show = 1), (k.hopV = 1.8)));
              if (K.at(1.3, t, dt)) sfx.cheer?.();
            }]
          ]
        : []),
      [0.8, (dt, t, first) => {
        if (!first) return;
        [girl, z].forEach((f, i) => {
          f.lift = 0;
          f.poseName = null;
          K.bow(f, [f.x, f.floatY || 0, f.z], [HEAP[0] - 0.5 + i * 1.1, 0, HEAP[1] + 1.9], 0.5, 0.6, () => free(f), 0);
        });
        sfx.hop?.();
      }],
      ...(first1
        ? [
            // off to their king: left, right, left, right
            [3, (dt, t, first) => {
              if (first) {
                knights.forEach(k => (k.show = 0));
                K.look(HEAP[0] + 2, HEAP[1] + 2.4, { span: 15, tall: 11, rise: 0.18, ly: 0.9, dof: 0.3 });
                sfx.tune?.('G4 G4 C5:2 G4 E4 C4:2', 'accordion', 0.24, 0.6);
              }
              knights.forEach((k, i) => K.go(k, -12.6 + i * 1.3, -10, dt, 3));
              if (K.every(0.36, t, dt, first)) sfx.clang?.(0.2);
            }]
          ]
        : [])
    ], () => {
      ride = null;
      girl.floatY = z.floatY = undefined;
      K.lineUp([z, uni]);
      if (first1) {
        K.film();
        I.helped('ridders');
      }
    });
  };
  third.onTap = () => go();
  [0, 1].forEach(i => (beasts[i].onTap = () => ((beasts[i].hopV = 1.2), sfx.squeak())));
  knights.forEach(k => (k.onTap = () => {
    k.show = 1;
    k.hopV = 1.4;
    sfx.clang?.();
    setTimeout(() => (k.show = 0), 1200);
  }));
  S.tap(m, () => {
    if (Math.hypot(girl.x - FOOT[0], girl.z - FOOT[1]) < 26) go();
  }, 'slakkenberg');
  S.tap(heap, () => (feathers(), sfx.puff?.()));

  return {
    knights,
    settle() {
      beasts.forEach(b => (b.g.visible = true));
      knights.forEach(k => (k.g.visible = true));
      if (P.had.ridders) {
        const [x, z] = I.place(0);
        knights.forEach((k, i) => (free(k), K.put(k, x + I.SLOT.ridders + i, z), (k.face = -1)));
        beasts.forEach((b, i) => i < 2 && (free(b), K.put(b, HEAP[0] + [2.6, -2.7][i], HEAP[1] + 0.5), (b.face = -1)));
      } else creeping();
      free(third);
      K.put(third, ...FOOT);
      third.face = 1;
    },
    shots: [[X0 - 4, Z - 1, X1 + 7, Z + 9.5, { name: 'slakken', span: 25, tall: 17, rise: 0.1, ly: 3.6, fx: 0.86, fz: 0.4, az: Z + 4, ahead: 0.35, dof: 0.1 }]],
    info: () => ({ ride: !!ride, runs, end: +END.toFixed(1), edge: +EDGE_S.toFixed(1) }),
    step(dt) {
      if (!['om', 'tuin'].includes(I.stage) || ride) return;
      if (!P.had.ridders) {
        creep += dt;
        creeping();
      }
      // the third one is back at the foot of the hill once nobody looks
      if (Math.hypot(third.x - FOOT[0], third.z - FOOT[1]) > 0.1 && Math.hypot(girl.x - third.x, girl.z - third.z) > 15) {
        free(third);
        K.put(third, ...FOOT);
        third.face = 1;
      }
      const near = Math.hypot(girl.x - FOOT[0], girl.z - FOOT[1]) < 9;
      idle = near && !S.flying() && !S.riding() && !girl.walking ? idle + dt : 0;
      if (near && Math.floor(idle / 3) > Math.floor((idle - dt) / 3)) third.hopV = 0.8;
      // (her sister is on it already)
      if (idle > 14) go();
      void princess;
    }
  };
}
