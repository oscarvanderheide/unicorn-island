// The giraffe and the snail in the hedge round the ball bath (fair-elephant.js has the hedge and the elephant). Each plays with the balls in
// a way that comes from how it is built:
//   the giraffe  her neck is a slide. Down goes her head into the bath, up it comes with a ball on it, and that rolls down her neck, along
//                her back, off her tail and in a bow into the bath. A tap more, and she fetches more: one, then three, then a whole pile
//   the snail    its house is a wheel. Its head goes in, balls hop on to the rim of its house, round it goes, and off they fly one by one.
//                Every tap while it turns: more balls, and faster. The third time all of them go at once. Then it looks out, a ball on
//                each of its eyes, and shakes those off too; after the wildest turn they go round and round
//   white        before the surprise they are blank card: they rustle
import { THREE, card, paper, whiteEdge } from './kit.js';
import { HEDGE } from './fair-bath.js';
import { oval, soft, trunk } from './fair-elephant.js';
import { GREENS, UNDER, leaves, onCard, wider } from './fair-leaves.js';

const INK = '#33262e',
  // a ball, in the world
  BALL = 0.17,
  clamp = v => Math.max(0, Math.min(1, v)),
  ease = v => ((v = clamp(v)), v * v * (3 - 2 * v)),
  /* the giraffe */
  TALL = 0.63,
  BODY = [[-0.75, 0], [-0.45, 0], [-0.38, 0.95], [0.18, 0.95], [0.24, 0], [0.54, 0], [0.58, 1.1], [0.7, 1.5], [0.5, 1.82], [0.1, 1.7], [-0.5, 1.6], [-0.76, 1.25]],
  // her neck turns about here; its drawing is measured from there
  JOINT = [0.42, 1.45],
  NECK = [[0.24, -0.16], [0.36, 0.45], [0.53, 1.24], [0.93, 1.22], [1.08, 1.42], [1.0, 1.6], [0.7, 1.76], [0.66, 2.04], [0.55, 2.04], [0.52, 1.8], [0.34, 1.74], [0.18, 1.15], [-0.04, 0.5], [-0.26, 0.02], [0, -0.26]],
  TOP = [0.6, 1.95],
  DOWN = -2.3,
  // over her head, down the back of her neck, along her back and off her tail (a ball's middle, on her drawing)
  SLIDE = new THREE.CatmullRomCurve3(
    [[1.02, 3.62], [0.7, 3.48], [0.44, 2.75], [0.2, 2.12], [-0.1, 1.94], [-0.55, 1.84], [-0.86, 1.84], [-1.1, 1.98]].map(([x, y]) => new THREE.Vector3(x, y, 0)),
    false,
    'centripetal'
  ),
  SLIDES = SLIDE.getLength(),
  // how they lie on her head: a pile, each [beside, up] in balls
  PILE = [[0, 0], [-1, 0], [1, 0], [-0.5, 0.87], [0.5, 0.87], [-1.5, 0.87], [1.5, 0.87], [0, 1.74], [-1, 1.74]],
  /* the snail, its head to the left */
  LOW = 0.78,
  flip = p => p.map(([x, y]) => [-x, y]),
  FOOT = flip([[-1.25, 0.08], [-0.9, 0], [1.05, 0], [1.2, 0.3], [0.9, 0.46], [0.4, 0.4], [-0.6, 0.36], [-0.95, 0.26]]),
  HEAD = flip([[0.7, 0.1], [1.1, 0.04], [1.36, 0.36], [1.52, 0.82], [1.4, 1.04], [1.14, 1.02], [1.02, 0.7], [0.8, 0.5]]),
  HOUSE = [0.02, 0.86],
  ROUND = 0.72,
  RIM = 10,
  STALKS = [
    [[-1.2, 0.94], [-1.12, 1.42]],
    [[-1.38, 0.94], [-1.56, 1.38]]
  ];

const part = (g, pts, col, z, thick = 0.14, edge = whiteEdge) => {
  const m = card(pts, thick, paper(col), edge);
  m.position.z = z;
  g.add(m);
  return m;
};
const eye = (g, x, y, z, k = 1) => {
  part(g, oval(x, y, 0.08 * k, 0.1 * k, 14), INK, z, 0.03, paper(INK));
  part(g, oval(x + 0.025 * k, y + 0.036 * k, 0.026 * k, 0.032 * k, 8), '#fcf8f1', z + 0.02, 0.02);
};
/** a leafy piece: its white card, and the leaves on it */
const leafy = (g, pts, how, by = 0.07, lit) => {
  part(g, wider(pts, by), '#fcf8f1', 0, 0.1);
  part(g, pts, UNDER, 0.05, 0.03);
  g.add(leaves(onCard(pts, { z: 0.066, size: 0.16, ...how }), lit));
};
/** the pieces called `name`, of it and its twin */
const all = (q, name) => q.both.flatMap(g => (n => (n ? [n] : []))(g.getObjectByName(name)));

export function hedgePals(S, fair, pit, clipped) {
  const { sfx } = S;

  /* ---------------- the giraffe ---------------- */
  const giraffe = () => {
    const it = clipped(HEDGE.at.giraf, TALL, g => {
        const body = soft(BODY),
          neck = new THREE.Group(),
          line = soft(NECK);
        leafy(g, body, { seed: 21 });
        neck.name = 'neck';
        neck.position.set(...JOINT, 0.1);
        // (spots of lighter leaves. It turns, so its leaves are lit from the front, and are a little lighter for it)
        const spots = [[0.02, 0.35], [0.27, 0.78], [0.36, 1.25]];
        leafy(neck, line, { seed: 22, tone: (x, y) => (spots.some(([a, b]) => Math.hypot(x - a, y - b) < 0.14) ? 3 : Math.sin(x * 71 + y * 43) > 0 ? 2 : 1), gain: 1.25 }, 0.07, 0);
        // (on a round of lighter green, as the snail's: dark on dark leaves nobody saw it)
        part(neck, oval(0.7, 1.52, 0.17, 0.17, 18), GREENS[3], 0.13, 0.03, paper(GREENS[3]));
        eye(neck, 0.71, 1.52, 0.17, 1.15);
        g.add(neck);
      }),
      necks = all(it, 'neck'),
      // (the ones on her head, and those on their way down)
      pile = [],
      rides = [];
    let ph = null,
      t = 0,
      level = 0,
      want = 0,
      bent = 0,
      next = 0;
    const go = to => ((ph = to), (t = 0));
    const head = () => {
      const a = bent * DOWN,
        [x, y] = TOP;
      return it.to(JOINT[0] + x * Math.cos(a) - y * Math.sin(a), JOINT[1] + x * Math.sin(a) + y * Math.cos(a), 0.1 + bent * 0.36);
    };
    const tap = () => {
      if (S.playing()) return;
      pit.watch();
      if (fair.white() || level > 2) return sfx.rustle();
      if (ph === 'down' && t < 0.2) return;
      want = Math.min(9, want + [1, 3, 9][level++]);
      sfx.rustle();
      pit.hold('giraf', true);
      if (!ph || ph === 'rest') go('down');
    };
    for (const g of it.both) S.tap(g, tap, 'heggiraf');
    return {
      it,
      tap,
      state: () => ({ ph, level, want, pile: pile.length, rides: rides.length }),
      step(dt) {
        if (!ph) return;
        t += dt;
        let lean = 0;
        if (ph === 'down') {
          bent = ease(t / 0.55);
          if (t > 0.6) {
            go('scoop');
            const [x, , z] = head();
            for (; want > 0 && pile.length < PILE.length; want--) {
              const i = pit.grab(x * 0.9, z * 0.62, 1.7);
              if (i < 0) break;
              pile.push(i);
            }
            want = 0;
            sfx.pop();
          }
        } else if (ph === 'scoop') {
          bent = 1 + 0.04 * Math.sin(t * 18);
          if (t > 0.4) {
            go('up');
            sfx.whoosh();
          }
        } else if (ph === 'up') {
          // (heavy: a little slower the more there are; at the top she overshoots a little)
          const k = t / (0.6 + pile.length * 0.03);
          bent = k < 1 ? 1 - ease(k) : -0.05 * Math.sin((k - 1) * 9) * Math.max(0, 1.6 - k);
          if (k > 1.5) {
            go('slide');
            next = 0;
          }
        } else if (ph === 'slide') {
          bent = 0;
          next -= dt;
          if (next <= 0 && pile.length) {
            next = 0.2;
            const i = pile.shift();
            rides.push({ i, s: 0, v: 0.6 });
            sfx.pop();
          }
          if (!pile.length && !rides.length) {
            if (want) go('down');
            else {
              go('rest');
              sfx.giggle();
            }
          }
        } else if (ph === 'rest') {
          // (she wags, pleased with herself)
          lean = Math.sin(t * 13) * 0.05 * Math.max(0, 1 - t / 0.9);
          if (t > 1.3) {
            go(null);
            level = 0;
            pit.hold('giraf', false);
          }
        }
        for (const n of necks) {
          n.rotation.z = bent * DOWN + lean * 1.6;
          n.position.z = 0.1 + bent * 0.36;
        }
        for (const g of it.both) g.rotation.z = lean * 0.4;
        const [x, y, z] = head();
        pile.forEach((i, n) => {
          const [a, b] = PILE[n],
            // (they sway on their way up)
            sway = ph === 'up' ? Math.sin(t * 11) * 0.05 * (b + 0.3) : 0;
          pit.keep(i, x + (a * 0.96 + sway) * BALL * 2, y + BALL * 0.7 + b * BALL * 2, z, dt);
        });
        for (let n = rides.length - 1; n >= 0; n--) {
          const r = rides[n];
          // (down her neck it gathers speed, along her back it keeps it)
          const p = SLIDE.getPointAt(clamp(r.s / SLIDES)),
            d = SLIDE.getTangentAt(clamp(r.s / SLIDES));
          r.v = Math.max(1.4, r.v - d.y * 6.5 * dt);
          r.s += r.v * dt;
          pit.keep(r.i, ...it.to(p.x, p.y, 0.1), dt);
          if (r.s >= SLIDES) {
            pit.toss(r.i, it.way(-1.5 - Math.random() * 0.5, 3.4 + Math.random() * 0.5, 2.6 + Math.random() * 0.8));
            rides.splice(n, 1);
            sfx.hop();
          }
        }
      }
    };
  };

  /* ---------------- the snail ---------------- */
  const snail = () => {
    const it = clipped(HEDGE.at.slak, LOW, g => {
        const foot = soft(FOOT),
          head = new THREE.Group(),
          house = new THREE.Group(),
          neck = soft(HEAD),
          round = oval(0, 0, ROUND, ROUND, 30);
        leafy(g, foot, { seed: 31 });
        head.name = 'head';
        head.position.z = 0.02;
        leafy(head, neck, { seed: 32 });
        STALKS.forEach(([a, b], i) => {
          const s = new THREE.Group(),
            to = [b[0] - a[0], b[1] - a[1]],
            p = trunk([[0, -0.1], [to[0] * 0.5 + 0.02, to[1] * 0.5], to], 0.07, 0.05);
          s.name = 'stalk' + i;
          s.position.set(...a, 0.03 - i * 0.02);
          part(s, p, GREENS[1], 0, 0.08);
          part(s, oval(to[0], to[1] + 0.05, 0.15, 0.15, 16), GREENS[3], 0.03, 0.08);
          eye(s, to[0] - 0.02, to[1] + 0.05, 0.085, 0.95);
          head.add(s);
        });
        g.add(head);
        house.name = 'house';
        house.position.set(...HOUSE, 0.16);
        // (the spiral is in the colour of the leaves. It turns, so its leaves are lit from the front)
        leafy(house, round, { seed: 33, tone: (x, y) => ((((Math.atan2(y, x) / Math.PI / 2 + Math.hypot(x, y) * 2.9) % 1) + 1) % 1 < 0.5 ? 3 : 0), gain: 1.15 }, 0.07, 0);
        g.add(house);
      }),
      heads = all(it, 'head'),
      houses = all(it, 'house'),
      stalks = [0, 1].map(i => all(it, 'stalk' + i)),
      // on the rim: which ball sits on which place
      rim = Array(RIM).fill(-1),
      eyes = [-1, -1];
    let ph = null,
      t = 0,
      level = 0,
      want = 0,
      a = 0,
      speed = 0,
      hid = 0,
      next = 0,
      dizzy = 0;
    const go = to => ((ph = to), (t = 0));
    const place = i => {
      const b = a + (i / RIM) * Math.PI * 2,
        r = ROUND + (BALL * 0.8) / LOW;
      return { b, at: it.to(HOUSE[0] + Math.cos(b) * r, HOUSE[1] + Math.sin(b) * r, 0.18) };
    };
    /** a ball that sits at `b` on the wheel flies off along the rim, and in over the bath */
    const fling = i => {
      const { b } = place(i),
        v = Math.min(4, Math.abs(speed) * ROUND * LOW * 0.8);
      pit.toss(rim[i], it.way(Math.sin(b) * v, 2.6 + Math.max(0, -Math.cos(b)) * v * 0.7, 2.4 + Math.random() * 1.6));
      rim[i] = -1;
      sfx.pop();
    };
    const tap = () => {
      if (S.playing()) return;
      pit.watch();
      if (fair.white() || level > 2 || ph === 'stop' || ph === 'look') return sfx.rustle();
      if (ph === 'turn' && t < 0.3) return;
      level++;
      want = Math.min(RIM, want + 3 + level);
      pit.hold('slak', true);
      sfx.rustle();
      go('turn');
    };
    for (const g of it.both) S.tap(g, tap, 'hegslak');
    return {
      it,
      tap,
      state: () => ({ ph, level, on: rim.filter(i => i >= 0).length, speed: +speed.toFixed(1) }),
      step(dt) {
        if (!ph) return;
        t += dt;
        const on = rim.filter(i => i >= 0).length;
        if (ph === 'turn') {
          hid = Math.min(1, hid + dt / 0.3);
          // (clockwise)
          speed += (-(2.6 + level * 2) - speed) * Math.min(1, dt * 1.6);
          next -= dt;
          if (want > 0 && next <= 0 && hid === 1) {
            next = 0.11;
            // (on to the place that is at the bottom, by the balls)
            const free = rim.map((v, i) => [v, i, place(i).at]).filter(q => q[0] < 0).sort((p, q) => p[2][1] - q[2][1])[0];
            want--;
            if (free) {
              const [x, , z] = it.to(-0.3, 0, 0),
                i = pit.grab(x * 0.72, z * 0.66, 1.8);
              if (i >= 0) {
                rim[free[1]] = i;
                sfx.pop();
              } else want = 0;
            }
          }
          if (t > 2.1) {
            go('fling');
            next = 0;
            if (level > 2) {
              // (too fast: all of them at once)
              rim.forEach((i, n) => i >= 0 && fling(n));
              dizzy = 1;
              sfx.giggle();
            }
          }
        } else if (ph === 'fling') {
          next -= dt;
          if (next <= 0 && on) {
            // (the one on top lets go)
            next = 0.16;
            fling(rim.map((v, i) => [v, i, place(i).at[1]]).filter(q => q[0] >= 0).sort((p, q) => q[2] - p[2])[0][1]);
          }
          if (!on && t > 0.4) go('stop');
        } else if (ph === 'stop') {
          // (it runs out with the spiral as it was)
          speed += (-3 - speed) * Math.min(1, dt * 3);
          if (speed > -3.6 && a + speed * dt < 0) {
            a = speed = 0;
            go('look');
            const [x, , z] = it.to(-1.2, 0, 0);
            for (const e of [0, 1]) eyes[e] = pit.grab(x * 0.74, z * 0.66, 1.8);
            sfx.pop();
          }
        } else if (ph === 'look') {
          hid = Math.max(0, hid - dt / 0.35);
          if (t > (dizzy ? 2.2 : 1.5) && eyes.some(i => i >= 0)) {
            eyes.forEach((i, e) => i >= 0 && pit.toss(i, it.way(e ? -0.8 : 0.5, 3.6, 2.8)));
            eyes.fill(-1);
            sfx.hop();
          }
          if (t > (dizzy ? 2.9 : 2.2)) {
            go(null);
            level = want = dizzy = 0;
            pit.hold('slak', false);
          }
        }
        a = (((a + speed * dt) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        for (const h of houses) h.rotation.z = a;
        const inn = ease(hid);
        for (const h of heads) {
          h.position.x = inn * 0.72;
          h.position.y = -inn * 0.16;
        }
        stalks.forEach((q, e) => {
          for (const s of q) {
            s.scale.y = 1 - inn * 0.75;
            s.rotation.z = ph === 'look' ? (dizzy ? 0.34 : 0.12) * Math.sin(t * (dizzy ? 9 : 15) + (dizzy ? e * 2.1 : 0)) * (1 - inn) : 0;
          }
          if (eyes[e] < 0) return;
          const [p, to] = STALKS[e],
            w = q[0].rotation.z,
            [dx, dy] = [to[0] - p[0], to[1] - p[1] + 0.22 + BALL / LOW];
          pit.keep(eyes[e], ...it.to(p[0] + inn * 0.72 + dx * Math.cos(w) - dy * Math.sin(w), p[1] - inn * 0.16 + (dx * Math.sin(w) + dy * Math.cos(w)) * (1 - inn * 0.75), 0.06), dt);
        });
        rim.forEach((i, n) => i >= 0 && pit.keep(i, ...place(n).at, dt));
      }
    };
  };

  const G = giraffe(),
    L = snail(),
    spot = (q, y) => (([x, h, z]) => [pit.at[0] + x, h, pit.at[1] + z])(q.it.to(0, y));
  return {
    step(dt) {
      G.step(dt);
      L.step(dt);
    },
    toys: { heggiraf: { state: G.state, tap: G.tap }, hegslak: { state: L.state, tap: L.tap } },
    spots: { heggiraf: spot(G, 1.3), hegslak: spot(L, 0.86) }
  };
}
