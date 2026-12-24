// The big wooden spoon by the pasture: stuck in the split of a tree stump, leaning back towards the field.
//   a vegetable in her hands, a tap on the spoon   it lies in the spoon's bowl
//   a tap                                          she pulls the spoon down a little and lets go: it springs up, and what lay
//                                                  in it flies over the fence
//   quick taps while she holds it down             further down, and further away it lands (three times at most)
//   empty                                          it only springs, and trembles till it stands still
// How it lands is each vegetable's own: a carrot sticks in the ground, a tomato bursts, a cabbage loses its leaves, a
// pumpkin bounces. Whoever is nearest in the pasture runs to it and eats it up.
import { THREE, paper, blob, slab } from './kit.js';
import { VEG, KINDS } from './veg.js';
import { C, E, P, S as smooth, U, piece, ink, line } from './cut.js';

const LONG = 1.45, // the spoon, from its foot in the stump to the tip of its bowl
  BOWL = 0.8, // (how far along it the middle of its bowl is)
  REST = 0.72, // how far it leans back
  PULL = [0, 0.24, 0.46, 0.66], // and how much further at each pull
  FAR = [0, 2.9, 4.0, 5.2], // how far it throws (all of it in the picture from where she stands)
  HOLD = 0.7, // seconds she holds it before she lets go
  FOOT = 0.26; // the split in the stump, above the ground

const SPOON = {
  w: 90,
  h: 290,
  frames: 1,
  size: LONG,
  thing: true,
  draw(g) {
    piece(g, '#c99f6e', U(C(45, 284, 45, 110, 8, 10), E(45, 58, 36, 50)));
    piece(g, '#b1804f', E(45, 58, 26, 39), 0.4);
    ink(g, '#bd8c59', E(47, 64, 20, 30));
    line(g, '#b98a57', 2, [
      [42, 270],
      [44, 200],
      [43, 130]
    ]);
  }
};
const STUMP = {
  w: 150,
  h: 100,
  frames: 1,
  size: 0.56,
  thing: true,
  draw(g) {
    piece(
      g,
      '#94694a',
      smooth([
        [30, 34],
        [28, 70],
        [8, 92],
        [48, 90],
        [75, 96],
        [104, 90],
        [142, 92],
        [122, 70],
        [120, 34]
      ])
    );
    piece(g, '#e0b981', E(75, 32, 47, 15), 0.5);
    for (const k of [0.72, 0.42]) line(g, '#c79a62', 2, ring(75, 32, 47 * k, 15 * k));
    // (the split the spoon stands in)
    ink(
      g,
      '#5d4130',
      P([
        [66, 22],
        [84, 22],
        [80, 58],
        [75, 68],
        [70, 58]
      ])
    );
    for (const [x, y] of [
      [42, 54],
      [104, 58]
    ])
      line(g, '#7c5639', 2.5, [
        [x, y],
        [x - 2, y + 24]
      ]);
  }
};
const ring = (x, y, rx, ry) =>
  Array.from({ length: 25 }, (_, i) => [x + Math.cos((i / 24) * 6.283) * rx, y + Math.sin((i / 24) * 6.283) * ry]);
// the crumbs of each, when it lands and when it is eaten
const BITS = {
  wortel: ['#E2803E', '#7FB069'],
  tomaat: ['#EE7A5E', '#F8D98A', '#7FB069'],
  kool: ['#8DBF6A', '#9BC47D', '#C5DDA4'],
  pompoen: ['#E8A23A', '#D98A2B']
};

/** o: { at: [x, z], y: the ground, farm: the farm toy (state().holding, takeHeld()), eaters(): the wanderers (candy.js) that
 *  may come and eat now } (the set's own measure) */
export function spoonCatapult(S, o) {
  const { girl, sfx } = S,
    [px, pz] = S.at(o.at),
    foot = o.y + FOOT,
    spoon = S.figure('houten-lepel', SPOON),
    stump = S.figure('lepel-stronk', STUMP);
  S.solid({ x: o.at[0], z: o.at[1], r: 0.34 });
  stump.x = spoon.x = px;
  stump.z = pz;
  spoon.z = pz + 0.03;
  spoon.floatY = spoon.y = foot;
  spoon.with = stump;
  let a = REST,
    va = 0,
    pulls = 0,
    held = 0, // seconds left before she lets go
    load = null, // what lies in the bowl
    put = null, // on its way from her hands into it
    thrown = 0,
    eaten = 0,
    turn = 0;
  // two of every kind, so that a second carrot can fly while the first still stands in the grass
  const pool = Object.fromEntries(
      KINDS.map(kind => [
        kind,
        [0, 1].map(i => {
          const f = S.figure('lepel-' + kind + i, { ...VEG[kind].held, size: VEG[kind].held.size * 1.3 });
          f.thing = true;
          f.g.visible = false;
          f.with = spoon;
          return { f, kind, on: false };
        })
      ])
    ),
    splats = [0, 1].map(i => {
      // (a tomato's inside: soft orange-red, with its seeds)
      const m = new THREE.Group(),
        pulp = slab(blob(0, 0, 0.26, 0.17, 90 + i, 26, 0.16), 0, 0.012, paper('#ee7a5e'), paper('#ee7a5e'));
      m.add(pulp);
      for (const [x, z] of [
        [-0.12, 0.02],
        [0.02, -0.06],
        [0.1, 0.05],
        [-0.02, 0.08]
      ])
        m.add(slab(blob(x, z, 0.03, 0.02, 95 + i, 8, 0), 0.014, 0.004, paper('#f8d98a'), paper('#f8d98a')));
      m.userData.live = true;
      m.userData.walkIn = true;
      m.visible = false;
      S.world(m);
      return { m, q: null };
    }),
    lying = []; // in the air, and in the grass
  const bowl = () => [px - Math.sin(a) * LONG * BOWL, foot + Math.cos(a) * LONG * BOWL, pz + 0.05];
  const gone = q => {
    q.on = false;
    q.f.g.visible = false;
    q.f.lean = 0;
    for (const s of splats)
      if (s.q === q) {
        s.m.visible = false;
        s.q = null;
      }
    if (q.who) q.who.send(null);
    q.who = null;
    const i = lying.indexOf(q);
    if (i >= 0) lying.splice(i, 1);
  };
  const beside = () => [px - 1.5, pz + 0.12];
  const pull = () => {
    if (pulls >= 3) return;
    pulls++;
    held = HOLD;
    sfx.squeak();
  };
  const onTap = () => {
    if (S.playing() || put) return;
    if (held > 0) return pull();
    const holds = o.farm.state().holding;
    S.walkThen(
      ...beside(),
      () => {
        if (put || held > 0) return;
        girl.view = 'side';
        girl.face = 1;
        if (!holds || load) return pull();
        const kind = o.farm.takeHeld();
        if (!kind) return;
        const q = pool[kind].find(q => !q.on) || lying.find(q => q.kind === kind);
        if (q.on) gone(q);
        const h = S.hand();
        Object.assign(q, { on: true, t: 0, state: 'load', from: [h.x, h.y, h.z] });
        q.f.g.visible = true;
        put = q;
        sfx.hop();
      },
      0.25
    );
  };
  spoon.onTap = stump.onTap = onTap;
  const letGo = () => {
    // (it throws as it passes where it stood; the picture gives it a little more swing than wood has)
    va = -7.5 - pulls * 3;
    sfx.boing();
    if (!load) {
      pulls = 0;
      return;
    }
    const q = load,
      [x, y, z] = bowl(),
      tx = px - Math.sin(REST) * LONG * BOWL + FAR[pulls] - (load.kind === 'pompoen' ? 0.6 : 0) + (Math.random() - 0.5) * 0.4,
      tz = pz + (Math.random() - 0.5) * 0.8,
      ty = S.heightAt(tx, tz) ?? o.y;
    load = null;
    thrown++;
    Object.assign(q, { state: 'fly', t: 0, T: 0.85 + pulls * 0.17, from: [x, y, z], to: [tx, ty, tz], hops: 0, who: null });
    q.up = 0.9 + pulls * 0.35;
    lying.push(q);
    sfx.whoosh();
    pulls = 0;
  };
  const land = q => {
    const [x, y, z] = q.to,
      f = q.f;
    S.confetti(x, y + 0.15, z, BITS[q.kind], q.kind === 'wortel' ? 5 : 12, undefined, q.kind === 'kool' ? 2.6 : 1.8);
    if (q.kind === 'pompoen' && q.hops < 3) {
      // on it bounces, lower and shorter each time
      q.hops++;
      sfx.thud(1.2 - q.hops * 0.25);
      const d = 0.75 / q.hops;
      Object.assign(q, { t: 0, T: 0.42 - q.hops * 0.06, from: [x, y, z], up: 0.5 / q.hops });
      q.to = [x + d, S.heightAt(x + d, z) ?? y, z];
      return;
    }
    q.state = 'lie';
    q.t = 0;
    if (q.kind === 'tomaat') {
      sfx.splash(0.6);
      f.g.visible = false;
      const s = splats.find(s => !s.q) || splats[turn++ % 2];
      s.q = q;
      s.m.position.set(x, y + 0.02, z);
      s.m.visible = true;
    } else if (q.kind === 'kool') sfx.rustle(1.4);
    else sfx.thud(0.6);
  };
  const fetch = q => {
    // whoever is nearest runs to it (nobody has two at once)
    const who = o
      .eaters()
      .filter(w => !lying.some(p => p.who === w))
      .sort((v, w) => Math.hypot(v.f.x - q.to[0], v.f.z - q.to[2]) - Math.hypot(w.f.x - q.to[0], w.f.z - q.to[2]))[0];
    if (!who) return;
    q.who = who;
    who.f.hopV = 2;
    const side = who.f.x < q.to[0] ? -1 : 1;
    who.send(
      q.to[0] + side * who.f.W * 0.5,
      q.to[2] - 0.06,
      () => {
        if (q.who !== who) return;
        // (something kept it from getting there: it is left for somebody else)
        if (Math.hypot(who.f.x - q.to[0], who.f.z - q.to[2]) > 1.5) {
          q.who = null;
          return;
        }
        who.f.face = -side;
        q.state = 'eat';
        q.t = q.bites = 0;
      },
      2.4
    );
  };
  return {
    state: () => ({
      load: load?.kind ?? null,
      pulls,
      lean: a,
      thrown,
      eaten,
      lying: lying.map(q => ({ kind: q.kind, state: q.state, at: [q.to[0], q.to[2]], who: q.who?.f.name ?? null }))
    }),
    tap: onTap,
    step(e) {
      const dt = Math.min(e.dt, 0.05);
      if (held > 0) {
        a += (REST + PULL[pulls] - a) * Math.min(1, dt * 14);
        girl.poseName = 'up';
        girl.view = 'side';
        girl.face = 1;
        if ((held -= dt) <= 0 || girl.walking) {
          held = 0;
          girl.poseName = null;
          letGo();
        }
      } else {
        // the wood's own spring
        va += (-(a - REST) * 190 - va * 3.4) * dt;
        a += va * dt;
      }
      spoon.lean = a;
      spoon.floatY = spoon.y = foot;
      const [bx, by, bz] = bowl();
      if (put) {
        const q = put,
          f = q.f;
        q.t += dt;
        const k = Math.min(1, q.t / 0.4);
        f.x = q.from[0] + (bx - q.from[0]) * k;
        f.z = q.from[2] + (bz - q.from[2]) * k;
        f.floatY = f.y = q.from[1] + (by - f.H / 2 - q.from[1]) * k + Math.sin(k * Math.PI) * 0.4;
        if (k >= 1) {
          put = null;
          load = q;
          va = 2.2;
          sfx.pop();
        }
      } else if (load) {
        const f = load.f;
        f.x = bx;
        f.z = bz;
        f.floatY = f.y = by - f.H / 2;
      }
      for (const q of [...lying]) {
        const f = q.f;
        q.t += dt;
        if (q.state === 'fly') {
          const k = Math.min(1, q.t / q.T);
          f.x = q.from[0] + (q.to[0] - q.from[0]) * k;
          f.z = q.from[2] + (q.to[2] - q.from[2]) * k;
          f.floatY = f.y = q.from[1] + (q.to[1] - q.from[1]) * k + 4 * k * (1 - k) * q.up;
          f.lean -= dt * 9;
          if (k >= 1) land(q);
        } else if (q.state === 'lie') {
          const tremble = Math.exp(-q.t * 3) * Math.sin(q.t * 34);
          // (the carrot upright, its tip in the ground)
          f.lean = q.kind === 'wortel' ? 0.72 + tremble * 0.35 : tremble * 0.15;
          f.floatY = f.y = q.to[1] - (q.kind === 'wortel' ? 0.09 : 0.02);
          if (!q.who && q.t > 0.5) fetch(q);
          if (q.t > 14) gone(q);
        } else if (q.state === 'eat') {
          q.who.f.walking = false;
          if (q.t > q.bites * 0.45 + 0.15) {
            q.bites++;
            sfx.munch();
            S.confetti(q.to[0], q.to[1] + 0.2, q.to[2], BITS[q.kind], 6, undefined, 1.2);
            f.floatY = f.y = f.y - f.H * 0.18;
          }
          if (q.bites > 3) {
            const who = q.who;
            eaten++;
            gone(q);
            who.f.hopV = 2.6;
            sfx[{ koe: 'moo', kalf: 'calf' }[who.f.name] || 'oink']();
          }
        }
      }
    }
  };
}
