// The two fruit crates by the village's brook, one of apples and one of pears: "they are our source of fruit" (Oscar,
// 2026-12-23). A finger takes a piece out; a tap on the fruit and she takes one in her hands, and
// another comes in its place (Claude, 2026-12-24); a tap on the slats and the front drops open and all of it rolls out over the lawn ("we should be
// able to open the apple crate always"). Full again once nobody is looking. (They came with the juice press, which is gone.)
// In its crate fruit is a real ball in one upright plane (rolling.js); outside it is loose fruit (loosefruit.js).
import { THREE, paper } from './kit.js';
import { rolling, RUN, crateBoards } from './rolling.js';

const box = (w, h, d, m) => {
  const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  q.castShadow = q.receiveShadow = true;
  return q;
};
const R = RUN.r;

/** o: { y: the ground, fruit (loosefruit.js) } */
export function fruitCrates(S, o) {
  const { sfx } = S,
    { y, fruit } = o,
    [ox, oz] = S.at([0, 0]);
  // (a small finger need not hit it exactly)
  const unseen = (w, h, d) =>
    new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })
    );
  const CD = 0.36, // (how deep)
    slat = paper('#e2c98a'),
    slat2 = paper('#c9a960');
  const KINDS = ['appel', 'peer'],
    // (what rolls out comes down south of both crates: they stand staggered, and an apple landed among the pears)
    CLEAR = Math.max(...RUN.crates.map(q => q.z)) + 0.65;
  /** where in the set something is that lies `x` along a crate's plane (the crates stand a little turned) */
  const planeAt = (q, x, out = 0) => [
    q.x + Math.cos(q.a) * (x - q.x) + Math.sin(q.a) * out,
    q.z - Math.sin(q.a) * (x - q.x) + Math.cos(q.a) * out
  ];
  let bursts = 0,
    picked = 0;
  const crates = RUN.crates.map((q, i) => {
    const g = new THREE.Group();
    g.position.set(q.x, y, q.z);
    g.rotation.y = q.a;
    g.userData.live = true;
    S.root.add(g);
    const put = (m, x, h, z, to = g) => {
      m.position.set(x, h, z);
      to.add(m);
      return m;
    };
    put(box(q.w, 0.04, CD, slat2), 0, 0.03, 0);
    for (const s of [-1, 1]) put(box(0.04, q.h, CD, slat2), (s * q.w) / 2, q.h / 2, 0);
    put(box(q.w, q.h, 0.03, slat2), 0, q.h / 2, -CD / 2);
    // (its front hangs on a hinge along the ground: two slats with a gap between, low enough to see whose crate it is, and a post at each end)
    const front = new THREE.Group();
    front.position.set(0, 0.03, CD / 2);
    g.add(front);
    for (let k = 0; k < 2; k++) put(box(q.w + 0.04, 0.11, 0.03, slat), 0, 0.07 + k * 0.135, 0, front);
    for (const s of [-1, 1]) put(box(0.07, 0.28, 0.02, slat2), s * (q.w / 2 - 0.05), 0.14, 0.022, front);
    const kind = KINDS[i];
    const pad = unseen(q.w + 0.16, 0.66, 0.1);
    put(pad, 0, 0.3, CD / 2 + 0.03);
    const C = {
      q,
      i,
      kind,
      g,
      front,
      // (what is in it: balls in an upright plane of its own)
      sim: rolling(R),
      boards: crateBoards(q),
      has: [],
      shake: 0,
      open: 0,
      t: -1,
      out: [],
      // (seconds until another comes in the place of one she threw)
      more: []
    };
    /** the piece nearest the finger */
    const nearest = (cx, cy) => {
      const far = p => {
        const [px, pz] = planeAt(q, p.x),
          [sx, sy] = S.onScreen(px + ox, y + p.h, pz + oz);
        return Math.hypot(sx - cx, sy - cy);
      };
      return [...C.sim.balls].sort((a, b) => far(a) - far(b))[0];
    };
    const takeOut = p => {
      C.sim.remove(p);
      p.b.f.g.scale.setScalar(1);
    };
    /** one leaves the crate, another comes in its place after a while */
    const lose = p => {
      const ball = C.sim.balls.includes(p) ? p : C.sim.balls[0];
      if (!ball || C.t >= 0) return null;
      takeOut(ball);
      C.more.push(3.5);
      return ball;
    };
    C.lose = lose;
    const takeOne = (cx, cy) => {
      const p = nearest(cx, cy),
        go = () => {
          const ball = lose(p);
          if (ball) fruit.take(ball.b);
        };
      if (Math.hypot(S.girl.x - ox - p.x, S.girl.z - oz - q.z - 0.8) < 1.3) go();
      else S.walkThen(p.x + ox, q.z + oz + 0.8, go, 0.9);
    };
    // (a finger takes the nearest one out: from there on it is held as any loose fruit is, loosefruit.js)
    let from = null;
    S.drag(g, {
      start(cx, cy) {
        if (S.playing() || C.t >= 0) return false;
        from = { cx, cy, hand: null };
        return true;
      },
      move(cx, cy) {
        if (!from) return;
        if (from.hand) return from.hand.move(cx, cy);
        if (Math.hypot(cx - from.cx, cy - from.cy) < 9 || fruit.holding()) return;
        const p = nearest(from.cx, from.cy);
        if (!p) return;
        takeOut(p);
        picked++;
        p.b.state = 'loose';
        p.b.z = q.z + oz + 0.45;
        from.hand = fruit.finger(p.b);
        from.hand.start(from.cx, from.cy);
        from.hand.move(cx, cy);
      },
      end(cx, cy) {
        const q = from;
        from = null;
        if (q && q.hand) q.hand.end(cx, cy);
        else if (q && Math.hypot(cx - q.cx, cy - q.cy) < 14) {
          if (cy < S.onScreen(C.q.x + ox, y + 0.25, C.q.z + oz + CD / 2)[1] && C.sim.balls.length) takeOne(cx, cy);
          else tapCrate(C);
        }
      },
      cancel() {
        const q = from;
        from = null;
        if (q && q.hand) q.hand.cancel();
      }
    });
    return C;
  });
  for (const q of RUN.crates) S.wall(q.x, q.z, q.w / 2 + 0.03, CD / 2 + 0.03 + Math.abs(q.a) * 0.4);
  function tapCrate(C) {
    if (S.playing() || C.t >= 0) return;
    // (from far off she walks up to it first)
    const { x, z } = C.q;
    if (Math.hypot(S.girl.x - ox - x, S.girl.z - oz - z) > 3) S.walkThen(x + ox, z + oz + 0.95, () => open(C), 1.1);
    else open(C);
  }
  function open(C) {
    if (C.t >= 0) return;
    C.shake = Math.max(C.shake, 0.5);
    C.t = 0;
    sfx.hinge();
  }
  const ballOf = (b, x, h, sim) => {
    b.state = 'run';
    return sim.add({ b, x, h, turn: b.roll || 0 });
  };
  const fill = C => {
    for (let k = C.sim.balls.length; k < RUN.full; k++) {
      const x = C.q.x + (k < 5 ? k - 2 : k - 6) * R * 2.05,
        h = 0.05 + R + (k < 5 ? 0 : R * 1.8);
      ballOf(fruit.spare(C.kind, x + ox, C.q.z + oz, h - R), x, h, C.sim).turn = [0.2, -0.3, 0.1, -0.15, 0.35][k % 5];
    }
  };
  for (const C of crates) fill(C);
  // (a piece in a crate tapped: the crate)
  fruit.run.tap = b => {
    const C = crates.find(q => q.has.some(p => p.b === b));
    if (C) tapCrate(C);
  };
  return {
    tapCrate: i => tapCrate(crates[i]),
    /** where somebody small stands to get at the apples (the set's measure) */
    beside: [RUN.crates[0].x + 0.1, RUN.crates[0].z + CD / 2 + 0.5],
    /** an apple is knocked out: { kind, at }, or null when there is none */
    knock() {
      const C = crates[0],
        ball = C.lose([...C.sim.balls].sort((a, b) => b.h - a.h)[0]);
      if (!ball) return null;
      fruit.gone(ball.b);
      C.shake = Math.max(C.shake, 0.4);
      const [px, pz] = planeAt(C.q, ball.x);
      return { kind: C.kind, at: [px, y + ball.h - R, pz] };
    },
    state: () => ({ bursts, picked, crates: crates.map(C => C.has.length), open: crates.map(C => +C.open.toFixed(2)) }),
    step({ dt }) {
      dt = Math.min(dt, 0.05);
      const seen = S.root.visible && Math.hypot(S.girl.x - ox - RUN.crates[0].x, S.girl.z - oz - RUN.crates[0].z) < 19;
      const away = C => {
        const [sx, sy] = S.onScreen(C.q.x + ox, y, C.q.z + oz);
        return !seen || sx < -60 || sy < -60 || sx > innerWidth + 60 || sy > innerHeight + 60;
      };
      for (const C of crates)
        if (
          C.t < 0 &&
          C.sim.balls.length < RUN.full &&
          fruit.all.filter(b => b.state !== 'gone').length + RUN.full < 30 &&
          away(C)
        )
          fill(C);
      if (!seen) return;
      for (const C of crates) C.sim.step(dt, () => C.boards);
      for (const C of crates) {
        const { q } = C;
        const nearby = S.audible(q.x + ox, q.z + oz);
        C.more = C.more.map(s => s - dt);
        if (C.more[0] <= 0 && C.t < 0) {
          C.more.shift();
          if (C.sim.balls.length < RUN.full) {
            // (where the heap is lowest, and clear of what lies there: inside another one it was shot out of the crate)
            const top = x =>
                C.sim.balls.reduce((m, p) => (Math.abs(p.x - x) < R * 2.1 ? Math.max(m, p.h + R * 2.1) : m), 0.05 + R),
              x = [0, -1, 1, -2, 2].map(k => q.x + k * R * 1.9).sort((a, b) => top(a) - top(b))[0],
              h = top(x);
            ballOf(fruit.spare(C.kind, x + ox, C.q.z + oz, h - R), x, h, C.sim).grow = 0.05;
            if (nearby && !away(C)) sfx.pop(0.45);
          }
        }
        C.has = [...C.sim.balls];
        for (const p of C.has) {
          if (p.grow) {
            p.grow = Math.min(1, p.grow + dt * 4);
            p.b.f.g.scale.setScalar(p.grow);
            if (p.grow === 1) p.grow = 0;
          }
          const b = p.b;
          const [px, pz] = planeAt(q, p.x, 0.01);
          b.x = px + ox;
          b.z = pz + oz;
          b.lift = p.h - R;
          b.roll = p.turn;
          if (nearby && p.knock > 0.9) sfx.woodTap(0.35);
          p.knock = 0;
          if (p.h < R + 0.02 && Math.abs(p.x - q.x) > q.w / 2) {
            C.sim.remove(p);
            fruit.fly(b, p.vx, 0.8, 1.2, CLEAR + oz);
          }
        }
        C.has = [...C.sim.balls];
        C.shake = Math.max(0, C.shake - dt * 0.9);
        const creak = C.t >= 0 && C.t < 0.5 ? 1 : 0;
        C.g.rotation.z = Math.sin(C.shake * 60) * 0.05 * C.shake + creak * Math.sin(C.t * 55) * 0.025;
        if (C.t >= 0) {
          const was = C.t;
          C.t += dt;
          if (was < 0.5 && C.t >= 0.5) {
            // open it goes, and out they roll
            bursts++;
            C.out = [...C.has].sort((a, b) => a.h - b.h);
            if (nearby) sfx.woodTap();
            S.confetti(q.x + ox, y + 0.3, q.z + oz + 0.4, ['#e2c98a', '#c9a960', '#f6efe2'], 9, undefined, 1.8);
          }
          while (C.t > 0.5 && C.out.length && C.t > 0.56 + (RUN.full + 2 - C.out.length) * 0.05) {
            const p = C.out.shift();
            if (!C.sim.balls.includes(p)) continue;
            C.sim.remove(p);
            p.b.f.g.scale.setScalar(1);
            const off = (p.x - q.x) / (q.w / 2);
            fruit.fly(
              p.b,
              off * 1.6 + (Math.random() - 0.5) * 1.6,
              1.4 + p.h * 1.5 + Math.random() * 0.8,
              1.2 + Math.random() * 1.6,
              CLEAR + oz
            );
          }
          if (C.t > 3) {
            C.t = -1;
            if (nearby) sfx.woodTap();
          }
        }
        const to = C.t > 0.5 ? 1.5 : 0;
        C.open += (to - C.open) * Math.min(1, dt * (to ? 11 : 7));
        C.front.rotation.x = C.open + (to ? Math.exp(-(C.t - 0.5) * 5) * Math.sin((C.t - 0.5) * 22) * 0.18 : 0);
      }
    }
  };
}

/** a crate like those two with a fixed front, for other things to stand in: its middle at (x, z), `w` wide, turned by `a` */
export function woodCrate(S, x, y, z, w, a = 0) {
  const g = new THREE.Group(),
    slat = paper('#e2c98a'),
    slat2 = paper('#c9a960'),
    D = 0.36,
    put = (m, px, py, pz) => {
      m.position.set(px, py, pz);
      g.add(m);
    };
  g.position.set(x, y, z);
  g.rotation.y = a;
  put(box(w, 0.04, D, slat2), 0, 0.03, 0);
  for (const s of [-1, 1]) put(box(0.04, 0.34, D, slat2), (s * w) / 2, 0.17, 0);
  put(box(w, 0.34, 0.03, slat2), 0, 0.17, -D / 2);
  for (const k of [0, 1]) put(box(w + 0.04, 0.11, 0.03, slat), 0, 0.1 + k * 0.135, D / 2);
  for (const s of [-1, 1]) put(box(0.07, 0.28, 0.02, slat2), s * (w / 2 - 0.05), 0.17, D / 2 + 0.022);
  S.root.add(g);
  S.wall(x, z, w / 2 + 0.03, D / 2 + 0.03 + Math.abs(a) * 0.4);
  return g;
}
