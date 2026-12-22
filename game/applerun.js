// The apple run of the village's market garden (docs/islands/dorp-market-garden-plan.md, 2026-12-22): apples travel from the
// trees to the woman's basket over a row of real, simple things, and the girls can meddle with every one of them.
//   the trees    two fruit trees stand over a sloping trough: shaken, they drop their fruit into it
//   the trough   the fruit rolls down to its end by the brook and waits there in a row
//   the wheel    the brook turns it. Eight little buckets hang on it, each takes one, carries it up and tips it out at the
//                top. A tap: it spins fast for a while, throwing water about
//   the gutters  three, one under the other, each on a pin in one tall post. A finger on one tilts it, and it stays so:
//                down to the right, down to the left, or level, and the apples pile up. Let go of a whole row at once. A
//                tap tips it to the other side. The top two left as they are hand the fruit on to the next one; the last one
//                ends over her basket. Tilted another way the apples jump off somewhere else, onto the grass
//   the grass    what misses rolls about like any fruit of the orchard (applestack.js): picked up, kicked, fetched by the
//                dog, or put back into the trough by a tap on it
// By itself a fruit drops into the trough now and then while she is about, so the run is seen at work.
import { THREE, paper } from './kit.js';

const box = (w, h, d, m) => {
  const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  q.castShadow = q.receiveShadow = true;
  return q;
};
const SIZE = 0.28, // (how far apart two pieces of fruit lie)
  MOST = 9; // (as many on the run at once, at most)

/** o: { y: the ground, water: its height, wheel: [x, z], yaw, R, trough: [[x, z], [x, z]], post: [x, z], stack (applestack.js),
 *  basket(): { x, z, r, lift } in the world where it can be caught, caught(b) } */
export function appleRun(S, o) {
  const { sfx } = S,
    { y, stack } = o,
    wood = paper('#b98a5a'),
    wood2 = paper('#8d6a48'),
    pale = paper('#d9a066'),
    [ox, oz] = S.at([0, 0]);
  const add = (m, x, h, z, live) => {
    m.position.set(x, h, z);
    if (live) m.userData.live = true;
    S.root.add(m);
    return m;
  };

  /* ---------------- a channel: a plank with two low sides, along its own x, its middle at the pin ---------------- */
  const channel = (L, deep = 0.3) => {
    const g = new THREE.Group(),
      bed = box(L * 2, 0.045, deep, pale);
    bed.position.y = -0.02;
    g.add(bed);
    for (const [pz, h] of [
      [-deep / 2, 0.16],
      [deep / 2, 0.075]
    ]) {
      const s = box(L * 2 + 0.03, h, 0.03, wood);
      s.position.set(0, h / 2 - 0.03, pz);
      g.add(s);
    }
    return g;
  };

  /* ---------------- the trough under the trees ---------------- */
  const [ta, tb] = o.trough,
    TX = tb[0] - ta[0],
    TZ = tb[1] - ta[1],
    TL = Math.hypot(TX, TZ),
    TOP = 0.92,
    END = 0.3,
    trough = channel(TL / 2, 0.34);
  trough.position.set((ta[0] + tb[0]) / 2, y + (TOP + END) / 2, (ta[1] + tb[1]) / 2);
  trough.rotation.set(0, -Math.atan2(TZ, TX), Math.atan2(END - TOP, TL), 'YXZ');
  S.root.add(trough);
  const stop = box(0.04, 0.2, 0.34, wood);
  stop.position.set(-TL / 2, 0.06, 0);
  trough.add(stop);
  for (const u of [0.08, 0.5, 0.9]) {
    const h = TOP + (END - TOP) * u - 0.05,
      x = ta[0] + TX * u,
      z = ta[1] + TZ * u;
    for (const s of [-0.13, 0.13]) add(box(0.05, h, 0.05, wood2), x, y + h / 2, z + s);
  }
  for (let i = 0; i < 9; i++) {
    const u = i / 8;
    S.solid({ x: ta[0] + TX * u, z: ta[1] + TZ * u, r: 0.2 });
  }

  /* ---------------- the wheel and its buckets ---------------- */
  const R = o.R,
    [WX, WZ] = o.wheel,
    HUB = o.water + R + 0.1,
    wheelG = new THREE.Group(),
    wheel = new THREE.Group(),
    N = 8;
  wheelG.position.set(WX, HUB, WZ);
  wheelG.rotation.y = o.yaw;
  wheel.userData.live = true;
  wheelG.add(wheel);
  S.root.add(wheelG);
  for (const s of [-0.13, 0.05]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(R - 0.05, 0.035, 6, 36), wood2);
    ring.position.z = s;
    ring.castShadow = true;
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(R * 0.42, 0.022, 6, 24), wood2);
    ring2.position.z = s;
    wheel.add(ring, ring2);
    for (let i = 0; i < 4; i++) {
      const sp = box(R * 2 - 0.1, 0.05, 0.025, wood);
      sp.position.z = s;
      sp.rotation.z = (i / 4) * Math.PI + Math.PI / 8;
      wheel.add(sp);
    }
  }
  for (let i = 0; i < N; i++) {
    const a = ((i + 0.5) / N) * Math.PI * 2,
      p = box(0.2, 0.04, 0.24, pale);
    p.position.set(Math.cos(a) * (R - 0.05), Math.sin(a) * (R - 0.05), -0.04);
    p.rotation.z = a;
    wheel.add(p);
  }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.34, 12), wood);
  hub.rotation.x = Math.PI / 2;
  hub.castShadow = true;
  wheel.add(hub);
  // (the axle rests on a trestle on the near bank)
  const axle = box(0.07, 0.07, 0.62, wood2);
  axle.position.set(0, 0, 0.36);
  wheelG.add(axle);
  for (const s of [-1, 1]) {
    const leg = box(0.08, HUB - y + 0.12, 0.08, wood);
    leg.position.set(s * 0.24, -(HUB - y) / 2 + 0.02, 0.66);
    leg.rotation.z = s * 0.36;
    wheelG.add(leg);
  }
  const COL = ['#f4a6c4', '#f2c65c', '#9ed9cf', '#e98f8f'];
  const buckets = Array.from({ length: N }, (_, i) => {
    const g = new THREE.Group(),
      m = paper(COL[i % 4]),
      base = box(0.27, 0.03, 0.24, m);
    base.position.y = -0.2;
    g.add(base);
    for (const s of [-1, 1]) {
      const side = box(0.025, 0.17, 0.24, m);
      side.position.set(s * 0.135, -0.13, 0);
      side.rotation.z = -s * 0.16;
      g.add(side);
      const arm = box(0.02, 0.2, 0.02, wood2);
      arm.position.set(s * 0.07, -0.05, 0.1);
      arm.rotation.z = -s * 0.75;
      g.add(arm);
    }
    const front = box(0.27, 0.12, 0.02, m);
    front.position.set(0, -0.14, 0.12);
    g.add(front);
    g.userData.live = true;
    wheelG.add(g);
    return { g, i, b: null, tip: 0, x: 0, h: 0 };
  });
  const cw = Math.cos(o.yaw),
    sw = Math.sin(o.yaw),
    [wx, wz] = S.at([WX, WZ]),
    LOAD = Math.PI * 1.27, // (where on the wheel a bucket takes what waits at the trough's end,
    TIP = Math.PI * 0.3; // and where it tips it out)
  S.solid({ x: WX, z: WZ, r: 0.42 });
  S.solid({ x: WX - sw * -0.62, z: WZ + cw * 0.62, r: 0.3 });
  let v = 1,
    turn = 0,
    drip = 0;
  const spinUp = () => {
    v = Math.min(9, v + 5);
    sfx.splash(0.8);
    S.confetti(wx, y + 0.3, wz, ['#bfe3ec', '#e6f6f9', '#9fd0dc'], 14, S.circleGeo, 2.4);
  };
  S.tap(wheelG, spinUp);

  /* ---------------- the three gutters on their post ---------------- */
  const [PX, PZ] = o.post,
    MAX = 0.19,
    LEVELS = [
      { dx: -0.12, h: 1.94, L: 1.2, to: -MAX, note: 783.99 },
      { dx: 0.2, h: 1.46, L: 1.2, to: MAX, note: 659.25 },
      { dx: 0.02, h: 0.98, L: 1.32, to: -MAX, note: 523.25 }
    ];
  add(box(0.13, 2.3, 0.1, wood2), PX, y + 1.15, PZ - 0.24);
  for (const s of [-1, 1]) {
    const f = box(0.7, 0.08, 0.1, wood2);
    f.position.set(PX, y + 0.05, PZ - 0.24);
    f.rotation.y = s * 0.7;
    S.root.add(f);
  }
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), paper('#e98f8f'));
  cap.castShadow = true;
  add(cap, PX, y + 2.36, PZ - 0.24);
  for (let i = -4; i <= 4; i++) S.solid({ x: PX + i * 0.28, z: PZ - 0.12, r: 0.16 });
  const gutters = LEVELS.map((q, i) => {
    const g = channel(q.L),
      x = PX + q.dx,
      h = y + q.h;
    g.userData.live = true;
    g.position.set(x, h, PZ);
    S.root.add(g);
    // (a small finger need not hit the plank itself: an unseen board round it takes the touch)
    const grip = new THREE.Mesh(
      new THREE.BoxGeometry(q.L * 2 + 0.2, 0.42, 0.1),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })
    );
    grip.position.set(0, 0.06, 0.1);
    g.add(grip);
    // (an arm from the post to its pin, and the round head of the pin, to take it by)
    add(box(Math.abs(q.dx) + 0.12, 0.07, 0.07, wood2), PX + q.dx / 2, h - 0.08, PZ - 0.2);
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.05, 16), paper(COL[i]));
    pin.rotation.x = Math.PI / 2;
    pin.position.set(0, 0, 0.19);
    pin.castShadow = true;
    g.add(pin);
    const G = { i, ...q, g, x: x + ox, y: h, a: q.to, was: q.to, held: false, turns: 0 };
    let from = null;
    const mid = new THREE.Vector3(G.x, h, PZ + oz),
      angle = (cx, cy) => {
        const p = S.fingerAt(cx, cy, mid);
        if (!p) return null;
        // (how far out along it the finger has it: near the pin a small move turns it far, so never nearer than a hand)
        const out = Math.max(0.4, Math.abs(from.at));
        return ((p.y - from.y) / out) * Math.sign(from.at || 1);
      };
    S.drag(g, {
      start(cx, cy) {
        if (S.playing()) return false;
        const p = S.fingerAt(cx, cy, mid);
        if (!p) return false;
        from = { at: p.x - G.x, y: p.y, a: G.to, cx, cy, moved: false };
        return true;
      },
      move(cx, cy) {
        if (!from) return;
        if (!from.moved && Math.hypot(cx - from.cx, cy - from.cy) < 7) return;
        from.moved = true;
        const d = angle(cx, cy);
        if (d === null) return;
        G.to = Math.max(-MAX, Math.min(MAX, from.a + d));
        if (Math.abs(G.to) < 0.035) G.to = 0;
      },
      end() {
        if (from && !from.moved) flip(G);
        else if (from) G.turns++;
        from = null;
      },
      cancel() {
        from = null;
      }
    });
    return G;
  });
  function flip(G) {
    G.to = G.to > 0.02 ? -MAX : MAX;
    G.turns++;
    sfx.creak ? sfx.creak() : sfx.click();
  }

  /* ---------------- the fruit on its way ----------------
     b.on: 'trough' | a bucket | a gutter | 'air'; b.s, b.sv: where along a channel and how fast */
  const run = [];
  let caught = 0,
    missed = 0,
    lifted = 0,
    own = 5;
  const enter = (b, s) => {
    b.state = 'run';
    b.slot = -1;
    b.on = 'fall';
    b.s = s;
    b.sv = 0;
    b.vy = 0;
    b.vx = b.vz = 0;
    run.push(b);
  };
  const troughAt = s => {
    const u = s / TL;
    return [ta[0] + TX * u + ox, ta[1] + TZ * u + oz, TOP + (END - TOP) * u + 0.13];
  };
  /** how many can still go in */
  const room = () => MOST - run.length;
  /** the tree at (x, z) of the set drops its fruit into the trough */
  const shake = (kind, x, z, crown) => {
    if (room() < 1) return false;
    const s0 = Math.max(0.2, Math.min(TL - 0.5, ((x - ta[0]) * TX + (z - ta[1]) * TZ) / TL)),
      [px, pz] = S.at([x, z]);
    let n = 0;
    return stack.drop(kind, px, pz, crown, (b, i, k) => {
      if (n++ >= MOST) return;
      const s = Math.max(0.15, Math.min(TL - 0.3, s0 + (i - (k - 1) / 2) * 0.45));
      enter(b, s);
      b.lift = crown - 0.15 + i * 0.22;
    });
  };
  const leave = (b, vx, vz = 0.5) => {
    run.splice(run.indexOf(b), 1);
    b.on = null;
    b.state = 'loose';
    b.vx = vx;
    b.vz = vz;
    missed++;
  };
  const air = (b, vx, vy = 0) => {
    b.on = 'air';
    b.vx = vx;
    b.vy = vy;
    b.z0 = b.z;
  };
  /** everything in one channel rolls: pushed by the slope (a), held apart, never through each other */
  const roll = (list, a, dt, lo, hi) => {
    list.sort((p, q) => p.s - q.s);
    for (const b of list) {
      const g = Math.abs(a) < 0.03 ? 0 : -Math.sin(a) * 5.2;
      b.sv += g * dt;
      b.sv *= Math.exp(-(g ? 0.75 : 2.4) * dt);
      b.s += b.sv * dt;
      b.roll -= (b.sv * dt) / 0.17;
    }
    for (let k = 0; k < 2; k++)
      for (let i = 1; i < list.length; i++) {
        const p = list[i - 1],
          q = list[i],
          d = SIZE - (q.s - p.s);
        if (d <= 0) continue;
        p.s -= d / 2;
        q.s += d / 2;
        const m = (p.sv + q.sv) / 2,
          rel = p.sv - q.sv;
        if (rel > 0) {
          p.sv = m - rel * 0.15;
          q.sv = m + rel * 0.15;
          if (rel > 0.7) sfx.tick();
        }
      }
    for (const b of list) {
      if (lo !== null && b.s < lo) {
        b.s = lo;
        b.sv = Math.abs(b.sv) * 0.2;
      }
      if (hi !== null && b.s > hi) {
        b.s = hi;
        b.sv *= -0.15;
      }
    }
    if (hi !== null) for (let i = list.length - 2; i >= 0; i--) list[i].s = Math.min(list[i].s, list[i + 1].s - SIZE);
  };
  const near = d => {
    const g = S.girl;
    return Math.hypot(g.x - wx - 2, g.z - wz - 1.5) < d;
  };

  return {
    room,
    shake,
    gutters,
    /** the fruit in her hands goes into the trough: she walks up to it */
    feed() {
      if (!stack.holding() || room() < 1) return false;
      const [x, z] = S.at([(ta[0] + tb[0]) / 2, Math.max(ta[1], tb[1]) + 0.45]);
      S.walkThen(
        x,
        z,
        () => {
          const b = stack.takeHeld();
          if (!b) return;
          enter(b, TL / 2);
          b.lift = Math.max(b.f.lift, 0.95);
          sfx.hop();
        },
        0.8
      );
      return true;
    },
    trough,
    flip: i => flip(gutters[i]),
    tilt: (i, a) => (gutters[i].to = a),
    spin: spinUp,
    /** (for tests) a piece of fruit in the middle of gutter i */
    onto(kind, i) {
      const G = gutters[i],
        b = stack.spare(kind, G.x, PZ + oz, G.y - y + 0.2);
      enter(b, 0);
      b.on = G;
    },
    state: () => ({
      way: run.map(b => (typeof b.on === 'string' ? b.on : b.on.L ? 'g' + b.on.i : 'wheel')),
      caught,
      missed,
      lifted,
      tilt: gutters.map(G => +G.a.toFixed(2)),
      speed: +v.toFixed(2)
    }),
    step({ dt }) {
      dt = Math.min(dt, 0.05);
      const seen = S.root.visible && near(17);
      // the wheel
      v += (1 - v) * Math.min(1, dt * 0.45);
      turn += dt * v * 0.6;
      wheel.rotation.z = turn;
      drip -= dt * v;
      if (drip <= 0) {
        drip = 0.9;
        if (seen) {
          const a = 0.1;
          S.confetti(
            wx + cw * R * Math.cos(a),
            y + 0.15,
            wz - sw * R,
            ['#cfeaf0', '#e6f6f9'],
            v > 2 ? 5 : 2,
            S.circleGeo,
            0.7
          );
        }
      }
      const wait = run.filter(b => b.on === 'trough').sort((p, q) => q.s - p.s)[0];
      let first = wait && wait.s > TL - 0.2 ? wait : null;
      for (const q of buckets) {
        const a = (((turn + (q.i / N) * Math.PI * 2) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2),
          px = Math.cos(a) * (R - 0.12),
          ph = Math.sin(a) * (R - 0.12),
          tipping = a > TIP && a < TIP + 0.5;
        q.tip += ((tipping ? -1.25 : 0) - q.tip) * Math.min(1, dt * (tipping ? 9 : 5));
        q.g.position.set(px, ph, 0.18);
        q.g.rotation.z = q.tip + Math.sin(a * 2 + turn * 3) * 0.05 * Math.min(3, v);
        q.x = wx + cw * px + sw * 0.18;
        q.z = wz - sw * px + cw * 0.18;
        q.h = HUB + ph - y;
        if (!q.b && first && a > LOAD && a < LOAD + 0.35) {
          q.b = first;
          first = null;
          q.b.on = q;
          q.b.t = 0;
          q.b.from = [q.b.x, q.b.z, q.b.lift];
          lifted++;
          sfx.pop();
        }
        if (q.b) {
          const b = q.b;
          b.t += dt;
          const k = Math.min(1, b.t / 0.3),
            [fx, fz, fl] = b.from;
          b.x = fx + (q.x - fx) * k;
          b.z = fz + (q.z - fz) * k;
          b.lift = fl + (q.h - 0.19 - fl) * k + Math.sin(k * Math.PI) * 0.12;
          b.roll = q.g.rotation.z;
          if (tipping && q.tip < -0.75) {
            q.b = null;
            air(b, 0.55, 0.2);
          }
        }
      }
      // the trough, and the gutters under a finger
      const inTrough = run.filter(b => b.on === 'trough');
      roll(inTrough, Math.atan2(END - TOP, TL), dt, 0.14, TL - 0.12);
      for (const b of inTrough) [b.x, b.z, b.lift] = troughAt(b.s);
      for (const G of gutters) {
        G.a += (G.to - G.a) * Math.min(1, dt * 9);
        G.g.rotation.z = G.a;
        const list = run.filter(b => b.on === G);
        roll(list, G.a, dt, null, null);
        for (const b of list) {
          b.x = G.x + Math.cos(G.a) * b.s - Math.sin(G.a) * 0.13;
          b.lift = G.y - y + Math.sin(G.a) * b.s + Math.cos(G.a) * 0.13;
          b.z += (PZ + oz + 0.02 - b.z) * Math.min(1, dt * 10);
          if (Math.abs(b.s) > G.L + 0.05)
            air(b, Math.sign(b.s) * Math.max(0.35, Math.abs(b.sv) * 0.8), Math.sin(G.a) * b.sv);
        }
      }
      for (const b of [...run]) {
        if (b.on === 'fall') {
          // out of the tree, or out of her hands, down into the trough
          const [x, z, h] = troughAt(b.s);
          b.x += (x - b.x) * Math.min(1, dt * 8);
          b.z += (z - b.z) * Math.min(1, dt * 8);
          b.vy -= 9.8 * dt;
          b.lift += b.vy * dt;
          if (b.lift <= h) {
            b.lift = h;
            if (b.vy < -1.6) {
              b.vy *= -0.35;
              sfx.thud();
            } else {
              b.on = 'trough';
              b.sv = 0.2;
            }
          }
        } else if (b.on === 'air') {
          const up = b.lift;
          b.vy -= 7 * dt;
          b.x += b.vx * dt;
          b.lift += b.vy * dt;
          b.roll -= (b.vx * dt) / 0.17;
          // (past the last one it comes down a little in front of the post, clear of everything)
          b.z += (PZ + oz + (b.lift < 0.66 ? 0.5 : 0.02) - b.z) * Math.min(1, dt * 7);
          // (onto the gutter it falls on, wherever that is just now)
          for (const G of gutters) {
            const s = (b.x - G.x) / Math.cos(G.a),
              h = G.y - y + Math.sin(G.a) * s + 0.13;
            if (Math.abs(s) > G.L + 0.02 || up < h - 0.02 || b.lift > h || b.vy > 0) continue;
            b.on = G;
            b.s = s;
            b.sv = b.vx * 0.35;
            b.lift = h;
            sfx.thud();
            if (seen) sfx.note(G.note);
            break;
          }
          if (b.on !== 'air') continue;
          const k = o.basket();
          if (k && b.vy < 0 && b.lift < k.lift && up >= k.lift - 0.25 && Math.abs(b.x - k.x) < k.r) {
            run.splice(run.indexOf(b), 1);
            b.on = null;
            caught++;
            o.caught(b);
          } else if (b.lift < 0.16) leave(b, b.vx * 1.6, 1.1 + Math.random() * 0.8);
        }
      }
      // (now and then one drops by itself, so the run is seen at work)
      if (seen && !S.playing()) {
        own -= dt;
        if (own <= 0) {
          own = 14 + Math.random() * 10;
          if (run.length < 2) o.own();
        }
      }
    }
  };
}
