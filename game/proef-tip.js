// The tower's second room: its floor lies on a big ball, like a plate, and tips to wherever they stand. Everything on it rolls
// about: the armchair with the dormouse asleep in it, a pudding, and the ladder on its rail, which has to stand still under the
// hatch in the middle. Four mats: who stands further out counts for more, and the baby weighs half a girl.
//   A finger on the floor: she goes there. A tap on her sister or the baby: one mat further. Or drag any of them.
//   docs/islands/kasteel-nieuw/check.py: of the 64 ways to stand four are level (a girl far out; on the other side her sister
//   close by and the baby far out).
import { THREE } from './kit.js';
import { partCard } from './cardfield.js';
import { TRY } from './proef-cards.js';
import * as D from './proef-cards3.js';
import { clamp, soft, mix } from './proef-kit.js';

const Y = 14,
  PIVOT = 1.36,
  MATS = [-5.5, -2.75, 2.75, 5.5],
  WORTH = [-2, -1, 1, 2],
  MAXA = 0.15,
  END = 6.0,
  STOP = 4.75; // (the chair and the pudding stay between two little posts: the outer mats are free)

export function tipping(S, K, H) {
  const { girl, uni, sfx, confetti, root } = S;
  const ball = H.put(D.ball, 1.4, 0, Y, -1.4),
    G = new THREE.Group();
  G.position.set(0, Y + PIVOT, 0);
  G.userData.live = G.userData.walkIn = true;
  root.add(G);
  const plate = partCard(D.plate, 46 / D.U3);
  plate.position.set(0, -46 / D.U3 + 0.06, -0.5);
  // (its back edge, the rail the ladder runs on, sagging a little to its middle)
  const rail = partCard({ w: D.PL * D.U3, h: 40, draw: g => {
    g.fillStyle = '#7C8896';
    g.beginPath();
    g.moveTo(4, 8);
    g.quadraticCurveTo(280, 22, 556, 8);
    g.lineTo(556, 16);
    g.quadraticCurveTo(280, 32, 4, 16);
    g.fill();
  } }, 1);
  rail.position.set(0, -0.32, -1.95);
  G.add(plate, rail);
  for (const s of [-1, 1]) {
    const post = partCard({ w: 24, h: 60, draw: g => {
      g.fillStyle = '#8A5F3C';
      g.fillRect(8, 18, 8, 42);
      g.fillStyle = '#E9C46A';
      g.beginPath();
      g.arc(12, 12, 10, 0, 7);
      g.fill();
    } }, 0.62);
    post.position.set(s * (STOP + 0.12), -0.1, -0.95);
    G.add(post);
  }
  const mats = MATS.map((x, k) => {
    const m = partCard(D.mat(k), 0.5);
    m.position.set(x, -0.1, 0.02);
    G.add(m);
    return m;
  });
  const ladder = partCard(D.ladder, 6.3);
  ladder.position.set(-5, 0.02, -1.9);
  G.add(ladder);
  const hatches = [false, true].map(o => {
    const m = H.put(D.hatch(o), 1.0, 0, Y + 7.6, -1.6, { shadow: false, live: true });
    m.visible = !o;
    return m;
  });
  const beam = H.glow(5, '#fff0be', 0);
  beam.position.set(0, Y + 7.2, -1.4);
  // what rolls about
  const chair = partCard(D.armchair, 1.55),
    pud = partCard(D.pudding, 0.85),
    mouse = partCard({ ...TRY.dormouse, draw: g => TRY.dormouse.draw(g, 0) }, 0.62);
  mouse.position.set(0.05, 0.55, 0.05);
  mouse.rotation.z = -1.2;
  chair.add(mouse);
  G.add(chair, pud);
  const things = [
    { m: chair, x: -3.4, v: 0, z: -1.0, half: 0.8, stick: 0.035, snd: () => sfx.thud(0.9), sway: 0 },
    { m: pud, x: 1.6, v: 0, z: -1.2, half: 0.65, stick: 0.02, snd: () => sfx.boing?.(), sway: 0 }
  ];

  let a = 0,
    va = 0,
    lx = -5,
    lv = 0,
    done = false,
    idle = 0,
    tries = 0,
    level = 0,
    ready = false;
  /** the three of them: on which mat, where they are along the plate */
  const Q = [
      { f: null, w: 6, m: 1, u: -2.75 },
      { f: null, w: 6, m: 0, u: -5.5 },
      { f: null, w: 3, m: 2, u: 2.75 }
    ],
    torque = () => Q.reduce((n, q) => n + (q.w * q.u) / 2.75, 0),
    even = () => Q.every(q => q.m !== null && Math.abs(q.u - (MATS[q.m] + q.side)) < 0.06) && Q.reduce((n, q) => n + q.w * WORTH[q.m], 0) === 0;
  for (const q of Q) q.side = 0;
  const share = () => {
      // (two on one mat stand beside each other)
      for (let k = 0; k < 4; k++) {
        const on = Q.filter(q => q.m === k);
        on.forEach((q, i) => (q.side = (i - (on.length - 1) / 2) * 0.95));
      }
    },
    send = (q, m) => {
      if (q.m === m) return void (q.f.hopV = 2);
      q.m = m;
      tries++;
      idle = 0;
      share();
      sfx.note([392, 494, 587, 740][m]);
    },
    toPlate = (cx, cy) => {
      const p = S.fingerAt(cx, cy, new THREE.Vector3(0, 0, -0.3));
      return p ? [p.x / Math.cos(a), p.y - (Y + PIVOT + p.x * Math.sin(a))] : null;
    },
    nearest = u => MATS.map((x, i) => [i, Math.abs(x - u)]).sort((p, q) => p[1] - q[1])[0][0];
  share();
  const touch = (d, cx, cy) => {
    if (done || !ready) return true;
    const p = toPlate(cx, cy);
    if (!p) return true;
    idle = 0;
    const who = Q.map(q => [q, Math.hypot(p[0] - q.u, (p[1] - q.f.H * 0.5) * 0.8)]).sort((x, y) => x[1] - y[1])[0];
    if (who[1] > 0.95) {
      send(Q[0], nearest(p[0]));
      return true;
    }
    // hers to be dragged; or only touched
    const q = who[0],
      from = [cx, cy];
    let moved = false;
    return {
      move(x, y) {
        const r = toPlate(x, y);
        if (!r || (!moved && Math.hypot(x - from[0], y - from[1]) < 12)) return;
        moved = true;
        q.held = clamp(r[0], -END, END);
        q.m = null;
        idle = 0;
      },
      end() {
        q.held = null;
        if (moved) send(q, nearest(q.u));
        else if (q === Q[0]) q.f.hopV = 2.4;
        else {
          // one mat further, and back again at the end
          q.dir = q.dir || 1;
          if (q.m + q.dir > 3 || q.m + q.dir < 0) q.dir *= -1;
          send(q, q.m + q.dir);
        }
      },
      cancel() {
        q.held = null;
        if (q.m === null) send(q, nearest(q.u));
      }
    };
  };
  const at = (q, extra = 0) => {
    const f = q.f;
    f.x = q.u * Math.cos(a);
    f.z = -0.3 + q.u * 0.004 + (q === Q[2] ? 0.12 : q === Q[1] ? -0.12 : 0);
    f.floatY = f.y = Y + PIVOT + q.u * Math.sin(a) + extra;
    f.lean = a;
    f.view = 'side';
  };
  const physics = dt => {
    va += ((MAXA * Math.tanh(-torque() / 9) - a) * 16 - va * 3.4) * dt;
    a = clamp(a + va * dt, -MAXA - 0.02, MAXA + 0.02);
    // the ladder rolls downhill; when all is level the rail's own sag brings it slowly to the middle
    if (!done) {
      if (level > 0.4 && Math.abs(a) < 0.03) lv += (-Math.sign(lx) * Math.min(1.7, Math.abs(lx) * 1.3 + 0.1) - lv) * Math.min(1, dt * 1.6);
      else lv += -Math.sin(a) * 11 * dt - lv * 0.22 * dt;
      lx += lv * dt;
      if (Math.abs(lx) > END - 0.4) {
        lx = Math.sign(lx) * (END - 0.4);
        if (Math.abs(lv) > 0.8) {
          sfx.knock();
          va += Math.sign(lx) * -0.1;
        }
        lv *= -0.25;
      }
      if (Math.abs(lv) > 0.7 && K.every(0.22, K.time(), dt)) sfx.click();
    }
    for (const t of things) {
      const pull = -Math.sin(a),
        go = Math.abs(pull) > t.stick || Math.abs(t.v) > 0.15;
      if (go) t.v += (pull * 9 - t.v * 0.9) * dt;
      else t.v *= Math.exp(-dt * 6);
      t.x += t.v * dt;
      if (Math.abs(t.x) > STOP - t.half) {
        t.x = Math.sign(t.x) * (STOP - t.half);
        if (Math.abs(t.v) > 0.7) {
          t.snd();
          t.sway = 1;
        }
        t.v *= -0.3;
      }
    }
    // (into each other)
    const [p, q] = things,
      gap = q.x - p.x,
      min = p.half + q.half;
    if (Math.abs(gap) < min) {
      const s = Math.sign(gap) || 1,
        push = (min - Math.abs(gap)) / 2;
      p.x -= s * push;
      q.x += s * push;
      if (Math.abs(p.v - q.v) > 0.7) {
        q.snd();
        q.sway = p.sway = 1;
      }
      const v = p.v;
      p.v = q.v * 0.6;
      q.v = v * 0.8;
    }
    for (const t of things) {
      t.x = clamp(t.x, -STOP + t.half * 0.7, STOP - t.half * 0.7);
      t.sway *= Math.exp(-dt * 2.6);
      t.m.position.set(t.x, 0.02, t.z);
      if (t.m === pud) {
        t.m.scale.set(1 + 0.1 * Math.sin(K.time() * 15) * t.sway, 1 - 0.12 * Math.sin(K.time() * 15) * t.sway, 1);
        t.m.rotation.z = -t.v * 0.05 + Math.sin(K.time() * 12) * 0.08 * t.sway;
      } else t.m.rotation.z = Math.sin(K.time() * 14) * 0.05 * t.sway;
    }
    mouse.scale.y = 1 + Math.sin(K.time() * 1.7) * 0.04;
    G.rotation.z = a;
    ladder.position.x = lx;
    ball.rotation.z = -a * 1.2;
    ball.position.x = 0;
  };
  // (no shadows of it on the stairs below, before they are up here; and everything in its place from the start)
  const shade = on => G.traverse(o => (o.castShadow = on));
  shade(false);
  physics(0.0001);
  const toy = {
    name: 'wipkamer',
    rate: 1.4,
    look: [0, 0],
    shot: H.shot(Y),
    touch,
    step(dt, q) {
      uni.busy = true;
      idle += dt;
      if (q && !done && ready) {
        // arrows and the stick: she goes a mat further; the button sends the baby, and down her sister
        if (q.x && !this.was) send(Q[0], clamp((Q[0].m ?? 1) + Math.sign(q.x), 0, 3));
        if (q.act) send(Q[2], ((Q[2].m ?? 0) + 1) % 4);
        if (q.y && !this.was) send(Q[1], ((Q[1].m ?? 0) + 1) % 4);
        this.was = !!(q.x || q.y);
      }
      for (const p of Q) {
        const goal = p.held ?? (p.m === null ? p.u : MATS[p.m] + p.side),
          d = goal - p.u,
          v = p.held != null ? 9 : 2.6,
          st = Math.sign(d) * Math.min(Math.abs(d), v * dt);
        p.u += st;
        if (Math.abs(d) > 0.05) p.f.face = Math.sign(d);
        else if (p.f !== girl) p.f.face = Math.sign(-p.u) || 1;
        K.walks(p.f, Math.abs(d) > 0.05 && p.held == null);
        at(p, p.held != null ? 0.18 : 0);
      }
      const ok = even();
      level = ok ? level + dt : 0;
      mats.forEach((m, k) => {
        const on = Q.some(p => p.m === k && Math.abs(p.u - MATS[k]) < 0.8);
        m.scale.y = on ? 0.8 : 1;
        m.position.y = -0.1 + (glow[k] > 0 ? 0.06 * Math.abs(Math.sin(K.time() * 6)) : 0);
        glow[k] = Math.max(0, glow[k] - dt);
      });
      if (ok && Math.abs(lx) < 0.12 && Math.abs(lv) < 1.4 && Math.abs(a) < 0.012) {
        lx = 0;
        lv = 0;
        up();
      }
      help();
    }
  };
  const glow = [0, 0, 0, 0];
  /** no luck for a while: first the two outer mats hop; then her sister and the baby go where they should */
  const help = () => {
    if (idle < 16 || level > 0 || done) return;
    idle = 4;
    helped++;
    if (helped === 1) {
      glow[0] = glow[3] = glow[1] = glow[2] = 2.4;
      sfx.note(660);
      return;
    }
    // (she stands far out; the others go to the other side. She on an inner mat: her own outer mat calls her)
    const left = (Q[0].m ?? 0) < 2;
    send(Q[1], left ? 2 : 1);
    send(Q[2], left ? 3 : 0);
    glow[left ? 0 : 3] = 5;
  };
  let helped = 0;
  /** it stands: click. Up they go */
  const up = () => {
    done = true;
    S.stopPlay();
    const line = [[0, Y + PIVOT], [0, Y + 8.2]],
      len = 6.8;
    let s = 0;
    K.play({ rate: 1.2 }, [
      [1.6, (dt, t, first) => {
        if (first) {
          K.look(0, 0, H.shot(Y));
          sfx.click();
          sfx.ding();
          confetti(0, Y + PIVOT + 0.3, -1.4, ['#f2c65c', '#fcf8f1'], 14, S.starGeo, 1.8);
        }
        for (const q of Q) at(q);
        if (K.at(0.9, t, dt)) K.hop(2.4);
      }],
      [1.9, (dt, t, first) => {
        for (const q of Q) at(q);
        if (first) {
          hatches[0].visible = false;
          hatches[1].visible = true;
          sfx.door(true);
        }
        beam.material.opacity = 0.5 * soft(0, 0.8, t);
      }],
      [null, (dt, t) => {
        let all = true;
        Q.forEach((q, i) => {
          const f = q.f,
            wait = [1.1, 0, 2.6][i];
          if (Math.abs(q.u) > 0.04 && q.climb === undefined) {
            const st = Math.min(Math.abs(q.u), 2.4 * dt);
            q.u -= Math.sign(q.u) * st;
            f.face = -Math.sign(q.u) || 1;
            // (not into the one who is on it: they queue)
            if (Math.abs(q.u) < 0.9 + i * 0.1 && t < wait + 1.2) q.u += Math.sign(q.u) * st;
            K.walks(f, true);
            at(q);
            all = false;
            return;
          }
          q.climb = (q.climb || 0) + 2.1 * dt;
          const y = Math.min(6.9, q.climb);
          f.x = 0;
          f.z = -1.6;
          f.lean = Math.sin(K.time() * 9 + i) * 0.05;
          f.view = 'back';
          f.floatY = f.y = line[0][1] + y;
          K.walks(f, y < 6.9);
          if (y >= 6.9) f.g.visible = false;
          else all = false;
        });
        if (K.every(0.36, t, dt)) sfx.knock?.();
        s += dt;
        void len;
        return all;
      }],
      ...H.climb('schaduw')
    ], () => {
      for (const q of Q) q.f.lean = 0;
      H.arrive('schaduw');
    });
  };
  return {
    info: () => ({ a: +a.toFixed(3), ladder: +lx.toFixed(2), mats: Q.map(q => q.m).join(), level: +level.toFixed(1), done, tries }),
    send: (i, m) => send(Q[i], m),
    enter() {
      shade(true);
      Q[0].f = girl;
      Q[1].f = K.sis();
      Q[2].f = uni;
      // from the flight's end by the wall onto the plate, one after the other: down it goes on that side
      [-6.6, -7.2, -7.7].forEach((x, i) => {
        const q = Q[[0, 1, 2][i]];
        q.u = x;
      });
      ready = false;
      a = 0.0;
      let t0 = 0;
      const from = Q.map(q => q.u);
      K.play({ rate: 1.2 }, [
        [1.4, (dt, t, first) => {
          if (first) K.look(0, 0, H.shot(Y));
          Q.forEach((q, i) => H.set(q.f, from[i], Y, -0.3 + i * 0.15, false, 1));
        }],
        [3.4, (dt, t) => {
          t0 += dt;
          Q.forEach((q, i) => {
            const k = soft(i * 0.5, 1.9 + i * 0.5, t);
            q.u = mix(from[i], [-2.75, -5.86, -5.14][i], k);
            if (q.u < -6.2) return void H.set(q.f, q.u, Y + Math.max(0, (q.u + 6.9) * 0.6), -0.3 + i * 0.15, k > 0 && k < 1, 1);
            q.f.face = 1;
            K.walks(q.f, k < 1);
            at(q);
          });
          if (K.at(0.8, t, dt)) sfx.rumble?.(0.4);
        }]
      ], () => {
        Q[0].m = 1;
        Q[1].m = 0;
        Q[2].m = 0;
        share();
        ready = true;
        idle = 0;
        S.play(toy);
      });
    },
    step(dt) {
      physics(dt);
      if (done && beam.material.opacity > 0) beam.material.opacity *= Math.exp(-dt * 0.2);
    }
  };
}
