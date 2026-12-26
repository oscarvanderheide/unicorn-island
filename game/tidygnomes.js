// Three tidy gnomes at the forest's landing glade (docs/islands/bos.md). They have raked one neat heap of leaves and are
// proud of it. Somebody runs through it: up go their hands, and they rake every leaf back. Then they guard it better: first
// a tiny fence, then the smallest of them lies on top to hold the leaves down, and flies up with them. After that they rake
// it once more, look at it, and cannot help it: they jump in themselves. And it starts again.
// The leaves are leafpile.js's; the gnomes are cut like those of the tower (gnometower.js).
import { THREE } from './kit.js';
import { standCard } from './cardfield.js';
import { C, P, piece } from './cut.js';
import { TALL, HEAD, body, hat } from './gnometower.js';

const WOOD = '#C79A66',
  BARK = '#7A5A3E';
// where each stands to look at his heap, from its middle; the smallest has no rake, he uses his hands
const TIDY = [
  { size: 0.62, hat: '#E2803E', coat: '#6F9670', beard: '#C79A66', rake: true, rest: [-1.6, 0.15] },
  { size: 0.54, hat: '#8D6AA8', coat: '#E6B748', beard: '#F4ECDC', rake: true, rest: [1.35, -0.3] },
  { size: 0.45, hat: '#5FA8A0', coat: '#CF6F5A', beard: '#8D6A48', braids: true, rest: [-0.75, -0.95] }
];
const RAKE = {
  w: 60,
  h: 150,
  draw(g) {
    piece(g, WOOD, C(30, 8, 30, 122, 3.5));
    piece(g, BARK, C(8, 122, 52, 122, 4));
    for (let i = 0; i < 5; i++) piece(g, BARK, C(10 + i * 10, 124, 10 + i * 10, 140, 2));
  }
};
const FENCE = {
  w: 100,
  h: 60,
  draw(g) {
    for (const y of [26, 42]) piece(g, WOOD, C(8, y, 92, y, 4));
    for (const x of [14, 42, 70])
      piece(
        g,
        '#E2C79A',
        P([
          [x, 54],
          [x, 16],
          [x + 8, 8],
          [x + 16, 16],
          [x + 16, 54]
        ])
      );
  }
};

const clamp = k => Math.max(0, Math.min(1, k)),
  ease = k => k * k * (3 - 2 * k),
  arc = k => 4 * k * (1 - k);

/** `heap`: its number in `leaves` (leafPiles); `at`: its middle [x, z]; `wide`: its size there */
export function tidyGnomes(S, { leaves, heap, at, wide, ground }) {
  const { root, sfx, girl } = S,
    [ox, oz] = S.at([0, 0]),
    [px, pz] = at,
    TOP = 0.26 * wide; // (how high the one on top lies: clear of the leaves that stand up)

  const folk = TIDY.map((o, i) => {
    const k = o.size / TALL,
      g = new THREE.Group(),
      down = standCard(body(o, false), 122 * k),
      up = standCard(body(o, true), 122 * k),
      cap = standCard(hat(o.hat, false), 104 * k),
      x = px + o.rest[0],
      z = pz + o.rest[1];
    g.add(down, up, cap);
    g.position.set(x, ground(x, z), z);
    g.userData.live = g.userData.walkIn = g.userData.mobileTarget = true;
    root.add(g);
    const f = {
      i,
      k,
      g,
      down,
      up,
      cap,
      rest: [x, z],
      does: 'rest',
      t: 0,
      step: i,
      lean: 0,
      hands: false,
      stops: 0,
      pat: 9
    };
    if (o.rake) {
      f.rake = standCard(RAKE, o.size);
      f.rake.position.set(o.size * 0.42, 0, 0.02);
      g.add(f.rake);
    }
    f.block = S.solid({ x, z, r: 0.13 });
    S.tap(g, () => pat(f), 'opruimkabouter' + i);
    return f;
  });
  // the fence round the front of the heap, for whoever comes in over the bridge: as high as her ankles
  const fence = [-1.25, -0.63, 0, 0.63, 1.25].map(a => {
    const m = standCard(FENCE, 0.25),
      x = px + Math.sin(a) * 0.98 * wide * 0.78,
      z = pz + Math.cos(a) * 0.62 * wide * 0.95,
      g = new THREE.Group();
    g.add(m);
    g.position.set(x, ground(x, z), z);
    g.userData.live = g.userData.walkIn = true;
    g.visible = false;
    root.add(g);
    return { g, m, x, z, there: 0, flat: 0, down: false };
  });

  let mode = 'proud', // proud, panic, rake, guard, tempted, jump, lie
    t = 0,
    clock = 0,
    look = 0,
    level = 0, // how often it was run through: 1 brings the fence, 2 the one on top, 3 and they jump in themselves
    runs = 0,
    own = false, // (these leaves they threw about themselves)
    shiver = 0;
  const set = m => {
    mode = m;
    t = 0;
  };
  const small = folk[2];
  const clear = r =>
    [girl, S.uni, S.zus?.()].every(q => !q || q.out === false || Math.hypot(q.x - ox - px, q.z - oz - pz) > r);

  /** a tap: he pats the heap smooth, very pleased with it; the one on top bounces on it */
  function pat(f) {
    if (mode !== 'proud') return sfx.giggle();
    f.pat = 0;
    shiver = 0.7;
    sfx.rustle();
  }
  function panic(again) {
    // (the one lying on top goes up with the leaves)
    if (small.does === 'top') {
      small.does = 'thrown';
      small.t = 0;
      small.from = small.g.position.toArray();
      leaves.burst(heap);
      sfx.boing();
    }
    if (!again) {
      runs++;
      level++;
      own = false;
    }
    for (const f of folk) if (f.does !== 'thrown') f.does = 'shock';
    sfx.squeak();
    set('panic');
  }

  /** a step towards `to`, round her if she stands in the way; true once there */
  function walk(f, to, dt, speed) {
    const p = f.g.position,
      dx = to[0] - p.x,
      dz = to[1] - p.z,
      d = Math.hypot(dx, dz),
      s = Math.min(d, speed * dt);
    if (d < 0.04) return true;
    let x = p.x + (dx / d) * s,
      z = p.z + (dz / d) * s;
    const hx = x - (girl.x - ox),
      hz = z - (girl.z - oz),
      e = Math.hypot(hx, hz);
    if (e < 0.45 && e > 0.001) {
      // (sideways past her, not up against her)
      x += ((hx / e) * (0.45 - e) - (hz / e) * s) * 0.9;
      z += ((hz / e) * (0.45 - e) + (hx / e) * s) * 0.9;
    }
    f.step += dt * 11;
    p.set(x, ground(x, z) + 0.05 * Math.abs(Math.sin(f.step)), z);
    f.lean = Math.floor(f.step / Math.PI) % 2 ? 0.1 : -0.1;
    return false;
  }

  function rakeOn(f, dt) {
    if (f.does === 'stroke') {
      // three strokes, and the leaves round him go back
      f.t += dt;
      f.lean = 0.2 * Math.sin(f.t * 12);
      if (f.t >= 0.25 && f.t - dt < 0.25) {
        leaves.sweep(heap, f.g.position.x, f.g.position.z, 0.85);
        sfx.rustle();
      }
      if (f.t > 0.6) f.does = 'seek';
      return;
    }
    if (f.does !== 'go') {
      const p = f.g.position;
      f.to = leaves.stray(heap, p.x, p.z, (x, z) =>
        folk.every(q => q === f || !q.to || Math.hypot(q.to[0] - x, q.to[1] - z) > 0.7)
      );
      f.does = f.to ? 'go' : 'seek';
    }
    if (f.does === 'go' && walk(f, f.to, dt, 3)) {
      f.does = 'stroke';
      f.t = 0;
    }
  }

  function step({ dt }) {
    if (!root.visible) return;
    dt = Math.min(dt, 0.05);
    const past = q => t >= q && t - dt < q;
    clock += dt;
    t += dt;
    for (const f of folk) f.lean = 0;

    // somebody in the heap? (asked a few times a second)
    if ((look -= dt) <= 0) {
      look = 0.12;
      const up = leaves.aloft(heap);
      if ((mode === 'proud' || mode === 'guard' || mode === 'tempted') && up > 14) panic(false);
      else if (mode === 'rake' && up > 24 && t > 2.5) panic(true);
    }

    if (mode === 'proud') {
      for (const f of folk) {
        f.pat += dt;
        if (f.pat < 0.8) f.lean = (f.g.position.x < px ? -1 : 1) * 0.35 * Math.abs(Math.sin(f.pat * 8));
        else if (f.does === 'rest') f.lean = 0.03 * Math.sin(clock * 1.6 + f.i * 2);
      }
    } else if (mode === 'panic') {
      for (const f of folk)
        if (f.does === 'shock') {
          const p = f.g.position;
          p.y = ground(p.x, p.z) + 0.12 * Math.abs(Math.sin(clock * 9 + f.i));
          f.lean = 0.1 * Math.sin(clock * 14 + f.i);
        }
      if (t > 1.5 && small.does !== 'thrown') {
        for (const f of folk) ((f.does = 'seek'), (f.to = null));
        set('rake');
      }
    } else if (mode === 'rake') {
      for (const f of folk) rakeOn(f, dt);
      const left = leaves.stray(heap, px, pz);
      if ((!left && t > 1.5 && !leaves.aloft(heap)) || t > 9) {
        // the last few by hand, and back to where they stood
        leaves.gather(heap, 9);
        if (own) {
          own = false;
          level = 0;
        }
        for (const f of folk) f.does = 'back';
        set('guard');
      }
    } else if (mode === 'guard') {
      const home = folk.map(f => {
        if (f.does === 'back' && walk(f, f.rest, dt, 2.4)) f.does = 'rest';
        return f.does === 'rest' || f.does === 'top' || f.does === 'climb';
      });
      // (they wait with it until nobody stands in the leaves)
      if (home.every(Boolean) && !leaves.coming(heap) && clear(0.6 * wide)) {
        if (level >= 3) set('tempted');
        else if (level === 2 && small.does === 'rest') {
          small.does = 'climb';
          small.t = 0;
          small.from = small.g.position.toArray();
          sfx.hop();
        } else if (small.does !== 'climb') {
          sfx.chime();
          set('proud');
        }
      }
    } else if (mode === 'tempted') {
      // so neat, so soft ... they look at it, at each other, and
      for (const f of folk) f.lean = t < 1.6 ? (f.g.position.x < px ? -0.12 : 0.12) * ease(clamp(t / 0.5)) : 0;
      if (past(0.9)) sfx.giggle();
      if (t > 1.8) {
        own = true;
        folk.forEach((f, n) => {
          f.does = 'leap';
          f.t = -0.55 * n;
          f.from = f.g.position.toArray();
          f.to = [px + [-0.5, 0.5, 0][n], pz + [0.1, -0.05, 0.3][n]];
        });
        set('jump');
      }
    } else if (mode === 'jump') {
      if (folk.every(f => f.does === 'lie')) set('lie');
    } else if (mode === 'lie' && t > 3) {
      for (const f of folk) ((f.does = 'seek'), (f.to = null));
      set('rake');
    }

    for (const f of folk) {
      const p = f.g.position;
      if (f.does === 'climb') {
        // onto the heap, and flat on his back with his arms wide
        f.t = Math.min(1, f.t + dt / 0.6);
        const k = ease(f.t);
        p.set(
          f.from[0] + (px - 0.25 - f.from[0]) * k,
          f.from[1] + (ground(px, pz) + TOP - f.from[1]) * k + 0.35 * arc(f.t),
          f.from[2] + (pz + 0.2 - f.from[2]) * k
        );
        f.lean = 1.3 * k;
        if (f.t >= 1) {
          f.does = 'top';
          shiver = 0.5;
          sfx.rustle();
        }
      } else if (f.does === 'top') {
        f.lean = 1.3 + 0.03 * Math.sin(clock * 2);
        p.y = ground(px, pz) + TOP + (f.pat < 0.8 ? 0.1 * Math.abs(Math.sin(f.pat * 8)) : 0);
      } else if (f.does === 'thrown') {
        // up with the leaves, twice round, and on his feet, dizzy
        f.t += dt;
        const k = clamp(f.t / 1.1),
          x = f.from[0] + (px - 1.15 - f.from[0]) * k,
          z = f.from[2] + (pz + 0.75 - f.from[2]) * k;
        p.set(x, f.from[1] + (ground(x, z) - f.from[1]) * k + 1.25 * arc(k), z);
        f.lean = k < 1 ? 1.3 + (Math.PI * 4 - 1.3) * k : 0.22 * Math.sin(f.t * 9) * clamp(2.4 - f.t);
        if (f.t >= 1.1 && f.t - dt < 1.1) sfx.thud();
        if (f.t > 2.3) f.does = 'shock';
      } else if (f.does === 'leap') {
        f.t += dt;
        if (f.t > 0) {
          const k = clamp(f.t / 0.7);
          p.set(
            f.from[0] + (f.to[0] - f.from[0]) * k,
            f.from[1] + (ground(...f.to) + 0.2 - f.from[1]) * k + 0.6 * arc(k),
            f.from[2] + (f.to[1] - f.from[2]) * k
          );
          f.lean = [-1, 1, 1][f.i] * 1.35 * ease(k);
          if (k >= 1) {
            f.does = 'lie';
            leaves.burst(heap, f.to, 0.75);
            sfx.thud();
            sfx.giggle();
          }
        }
      } else if (f.does === 'lie') f.lean = [-1, 1, 1][f.i] * (1.35 + 0.12 * Math.sin(clock * 10 + f.i));

      const wide2 = ['shock', 'thrown', 'climb', 'top', 'leap', 'lie'].includes(f.does);
      f.up.visible = wide2;
      f.down.visible = !wide2;
      // (his hat jumps a little when he is startled)
      f.cap.position.set(0, HEAD * f.k + (f.does === 'shock' ? 0.07 * Math.abs(Math.sin(clock * 9 + f.i)) : 0), 0.014);
      f.down.userData.turn(S, f.g);
      f.g.rotation.z = f.lean;
      if (f.rake) {
        f.rake.visible = !['leap', 'lie'].includes(f.does);
        f.rake.rotation.z = f.does === 'stroke' ? 0.5 * Math.sin(f.t * 12) - 0.2 : -0.18;
      }
      f.block.move(p.x, p.z, f.does === 'rest' && Math.hypot(girl.x - ox - p.x, girl.z - oz - p.z) > 0.42 ? 0.13 : 0);
    }

    // the fence: panel by panel up once they stand there again, flat under whoever steps on it
    const want = level > 0 && (mode === 'guard' || mode === 'proud') && folk.every(f => f.does !== 'back');
    fence.forEach((q, n) => {
      if (level === 0 && mode !== 'jump') q.there = Math.max(0, q.there - dt * 3);
      else if (want && q.there < 1 && (n === 0 || fence[n - 1].there > 0.6)) {
        if (q.there === 0) sfx.woodTap();
        q.there = Math.min(1, q.there + dt * 5);
      }
      if (want) q.down = false;
      for (const w of [girl, S.uni])
        if (w && q.there >= 1 && !q.down && Math.hypot(w.x - ox - q.x, w.z - oz - q.z) < 0.34) {
          q.down = true;
          sfx.click();
        }
      if (mode === 'panic' || mode === 'jump') q.down = true;
      q.flat += (Number(q.down) - q.flat) * Math.min(1, dt * 10);
      q.g.visible = q.there > 0.01;
      q.m.userData.turn(S, q.g);
      q.g.rotation.x = -1.4 * q.flat;
      q.g.position.y = ground(q.x, q.z) + 0.02 * q.flat;
      q.g.scale.setScalar(Math.max(0.01, ease(q.there)));
    });
    if (shiver > 0) {
      shiver -= dt;
      leaves.shiver(heap, shiver > 0);
    }
  }
  return {
    step,
    state: () => ({
      mode,
      level,
      runs,
      does: folk.map(f => f.does),
      fence: fence.filter(q => q.there >= 1 && !q.down).length,
      heap: S.at(at),
      full: leaves.heap(heap)
    })
  };
}
