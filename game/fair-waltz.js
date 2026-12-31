// The waltz of three before the bear's organ (fair-organ.js): the two sisters and the baby unicorn. A dance of figures on the parts of the recording, all of it
// worked out from how many bars the music is on, so it can stand still in the middle of a step and go on.
//    0  she and the unicorn, who stands on her hind legs, her front hooves in her hands; her sister comes running
//    4  the sisters: rocking to and fro, off along the path, a twirl, and back. The unicorn gallops round them
//   12  the three of them in a chain, hand in hand, up the path and down again
//   16  the unicorn with her, her sister twirls and curtsies; 24 the other way about
//   32  in a row, the unicorn on her hind legs in the middle, hands and hooves; on every fourth bar all of them jump
//   40  the sisters again    48  the row    54  a curtsy, and a bow
// Hands really hold: all hands and hooves are at one height (GRIP), each arm as long as it is, and that says how far apart they stand. Who hold each other are in one
// plane towards us and rock as one stiff thing, about the outermost foot: so the hands stay in each other. They never turn round one another: flat figures
// cannot hold hands then. Turning is done alone, on the spot.
import { GRIP_X, kidPoints } from './kids.js';
import { babyPose } from './figures.js';

const TAU = Math.PI * 2,
  WALK = 12,
  // (the unicorn's hooves, from her middle: from the side and from the front)
  HOOF = { H: 0.295, F: 0.27 },
  FAST = 2.6;
const ease = k => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
/** from 0 to 1 while `b` goes from a to a + n */
const over = (b, a, n = 1) => ease((b - a) / n);

export function waltz(S, [CX, CZ]) {
  const { girl } = S;
  let sister = null,
    uni = null,
    uniAct = null,
    list = [];
  const reach = (d, act) => (d === uni ? HOOF[act] : GRIP_X[act][d.kid]);

  /* ---------------- the figures: for each of them { x, z, act, face, rock, up } ---------------- */
  // to and fro, once in two bars
  const rocking = (b, a = 0.13) => Math.sin(b * Math.PI) * a;
  /** two who hold both each other's hands, the grip at x */
  const two = (l, r, x, b, rock) => {
    const xl = x - reach(l, 'H'),
      xr = x + reach(r, 'H'),
      g = { from: xl, to: xr, rock, all: [l, r] };
    return [
      [l, { x: xl, z: 0, act: 'H', face: 1, g, step: b }],
      [r, { x: xr, z: -0.03, act: 'H', face: -1, g, step: b }]
    ];
  };
  /** on her own: a twirl in this bar, or a curtsy */
  const alone = (d, x, z, act, k = 0) => [d, { x, z, act, k }];
  /** the sisters' own figure, four bars there and four back */
  const sisters = (l, r, b) => {
    const q = b % 8,
      back = q >= 4,
      p = q % 4,
      x = back ? 0.8 * (1 - over(p, 2)) : 0.8 * over(p, 2),
      both = two(l, r, x - 0.4, b, p < 2 ? rocking(p) : 0);
    if (p < 3) return both;
    // (let go, once round, and there are the hands again)
    return both.map(([d, T]) => alone(d, T.x, T.z, 'T', p - 3));
  };
  /** the unicorn at a gallop round the two of them */
  const round = b => {
    const a = Math.PI + (b / 4) * TAU;
    return [uni, { x: Math.cos(a) * 1.5, z: Math.sin(a) * (Math.sin(a) > 0 ? 0.85 : 0.5) - 0.02, act: 'G', dir: [-Math.sin(a) * 1.5, Math.cos(a) * 0.6], step: b * 2, up: Math.abs(Math.sin(b * TAU)) * 0.1 }];
  };
  const chain = (l, r, b) => {
    // up the path, down it, and to the middle
    const way = k => (k < 1.4 ? -0.8 * over(k, 0, 1.4) : k < 3.2 ? -0.8 + 1.2 * over(k, 1.4, 1.8) : 0.4 - 0.4 * over(k, 3.2, 0.8)),
      x = way(b) - 0.4,
      left = b < 1.4 || b > 3.2,
      [first, then] = left ? [l, r] : [r, l],
      s = left ? -1 : 1,
      xs = new Map([
        [first, x + s * reach(first, 'A')],
        [then, x - s * reach(then, 'V')]
      ]),
      g = { from: xs.get(l), to: xs.get(r), rock: 0, all: [l, r] },
      up = Math.abs(Math.sin(b * TAU)) * 0.06,
      out = [
        [first, { x: xs.get(first), z: 0, act: 'A', face: s, g, step: b * 2, up }],
        [then, { x: xs.get(then), z: -0.03, act: 'V', face: s, g, step: b * 2, up }]
      ];
    if (uni) out.push([uni, { x: x + 1.05, z: -0.06, act: 'G', dir: [s, 0], step: b * 2, up: up * 2 }]);
    return out;
  };
  const row = (l, r, b) => {
    const x = 0.5 * Math.sin((b / 8) * TAU) * (1 - over(b, 52, 2)),
      jump = b % 4 >= 3,
      up = jump ? Math.abs(Math.sin((b % 1) * TAU)) * 0.2 : 0,
      xl = x - HOOF.F - reach(l, 'R'),
      xr = x + HOOF.F + reach(r, 'L'),
      g = { from: xl, to: xr, rock: jump ? 0 : rocking(b, 0.1), all: [l, uni, r] };
    return [
      [l, { x: xl, z: 0, act: 'R', g, step: b, up }],
      [uni, { x, z: -0.03, act: 'F', g, step: b, up }],
      [r, { x: xr, z: 0, act: 'L', g, step: b, up }]
    ];
  };
  /** one of them with the unicorn, the other for herself: two twirls and a curtsy */
  const guest = (l, r, x, b, other, ox) => {
    const p = b % 4;
    return [...two(l, r, x + (p < 2 ? 0 : 0.35 * Math.sin((p - 2) * Math.PI)), b, p < 2 ? rocking(p) : 0), other && alone(other, ox, 0.05, p < 2 ? 'T' : 'K', p < 2 ? p % 1 : (p - 2) / 2)].filter(Boolean);
  };
  const figure = b => {
    const l = sister,
      r = girl,
      // (grown up she is too big for it: then she only gallops round)
      small = uni && !S.gear?.grown;
    if (b < 4 || !l) {
      const q = b % 8;
      return small ? guest(uni, r, 0, Math.max(0, b), l, -1.45) : [alone(r, reach(r, 'H'), 0, q % 4 < 2 ? 'T' : 'K', q % 4 < 2 ? q % 1 : ((q % 4) - 2) / 2), l && alone(l, -0.5, 0, 'K', 0), uni && round(b)].filter(Boolean);
    }
    if (b >= 54) return [alone(l, -0.85, 0, 'K', 0.5), alone(r, 0.95, 0, 'K', 0.5), uni && [uni, { x: -0.12, z: small ? 0.02 : -0.5, act: 'B', dir: [1, 0] }]].filter(Boolean);
    if (b >= 12 && b < 16) return chain(l, r, b - 12);
    if (small) {
      if (b >= 16 && b < 24) return guest(r, uni, 0.55, b, l, -1.0);
      if (b >= 24 && b < 32) return guest(l, uni, -0.75, b, r, 0.75);
      if ((b >= 32 && b < 40) || b >= 48) return row(l, r, b);
    }
    return [...sisters(l, r, b < 12 ? b - 4 : b), uni && round(b)].filter(Boolean);
  };

  /* ---------------- each of them goes to her place, and is in it ---------------- */
  const spot = T => [CX + T.x, CZ + T.z];
  const seen = (d, view, frame, pose, lift = 0, lean = 0) => {
    d.walking = false;
    d.acting = { view, frame };
    if (d !== uni) d.poseName = pose;
    d.lift = lift;
    d.lean = lean;
  };
  const legs = k => 1 + ((Math.floor(k * 6) * 2 + 120) % WALK);
  // round on the spot in one bar: her side, her face, her other side, her back
  const twirl = (d, k) => {
    const q = Math.floor(k * 4 + 0.5) % 4;
    d.face = q === 0 ? 1 : -1;
    seen(d, ['front', 'side', 'back', 'side'][q], 0, 'walsT', Math.sin(k * Math.PI) * 0.08);
    if (q === 3) d.face = 1;
  };
  const pose = (d, T) => {
    const { g, act } = T;
    // (nobody holds out her hands to somebody who is still on the way)
    if (g && !g.all.every(q => q.inPlace)) return seen(d, act === 'R' || act === 'L' || act === 'F' ? 'front' : 'side', 0, null);
    let lift = T.up || 0,
      lean = 0;
    if (g?.rock) {
      lean = g.rock;
      lift += (lean > 0 ? T.x - g.from : g.to - T.x) * Math.sin(Math.abs(lean));
    }
    if (T.face) d.face = T.face;
    if (act === 'T') return twirl(d, T.k);
    if (act === 'K') return seen(d, 'front', T.k > 0.15 && T.k < 0.85 ? 1 : 0, 'walsK');
    if (act === 'G') {
      const [dx, dz] = T.dir,
        view = Math.abs(dx) > Math.abs(dz) * 0.7 ? 'side' : dz > 0 ? 'front' : 'back';
      if (view === 'side') d.face = Math.sign(dx);
      return seen(d, view, legs(T.step), null, lift);
    }
    if (act === 'B') {
      d.face = 1;
      return seen(d, 'side', S.gear?.grown ? 0 : babyPose('nodDown'), null);
    }
    if (d === uni) return seen(d, act === 'F' ? 'front' : 'side', babyPose(Math.floor(T.step * 2) % 2 ? 'dans2' : 'dans1'), null, lift, lean);
    seen(d, act === 'R' || act === 'L' ? 'front' : 'side', legs(T.step), 'wals' + act, lift, lean);
  };

  const me = {
    /** where she stands to begin */
    start: () => [CX + GRIP_X.H[girl.kid], CZ],
    begin() {
      sister = null;
      uni = S.uni && !S.uni.away ? S.uni : null;
      girl.inPlace = true;
      if (!uni) return;
      uni.inPlace = false;
      // (her own idle play would draw over it)
      if (!uniAct) {
        const u = uni,
          was = u.act;
        uniAct = () => (u.act = was);
        u.act = () => {};
      }
    },
    /** her sister is there from now on */
    joins(z) {
      sister = z;
      z.inPlace = true;
    },
    /** where her sister comes running to */
    waits: [CX - 1.45, CZ + 0.05],
    /** `b` bars into the music; `going`: not standing still */
    step(dt, b, going) {
      if (!going && list.length) return;
      if (uni) uni.busy = true;
      list = figure(b);
      for (const [d, T] of list) {
        const [x, z] = spot(T),
          dx = x - d.x,
          l = Math.hypot(dx, z - d.z),
          // (somebody stands between her and her place: the unicorn goes round before them, not through them)
          round = d === uni && l > 0.3 && (T.act !== 'G' || !d.inPlace) && list.some(([q]) => q !== d && (q.x - d.x) * (q.x - x) < 0.1 && Math.abs(q.x - d.x) < Math.abs(dx) + 0.4),
          dz = (round ? CZ + 0.6 : z) - d.z,
          far = Math.hypot(dx, dz) || 1;
        // (at a gallop she goes further in one frame)
        if (d.inPlace && l > (T.act === 'G' ? 0.7 : 0.16)) d.inPlace = false;
        if (!d.inPlace) {
          const st = Math.min(l, Math.min(dt, 0.08) * (d === uni ? 4.2 : FAST));
          if (l > 0.001) {
            d.x += (dx / far) * st;
            d.z += (dz / far) * st;
          }
          d.inPlace = !round && l - st < (T.act === 'G' ? 0.12 : 0.02);
          d.along = ((d.along || 0) + st * 1.6) % 1;
          if (!d.inPlace) {
            const view = Math.abs(dx) > Math.abs(dz) * 0.6 ? 'side' : dz > 0 ? 'front' : 'back';
            if (view === 'side') d.face = Math.sign(dx) || 1;
            seen(d, view, legs(d.along), null);
            continue;
          }
        }
        d.x = x;
        d.z = z;
        T.there = true;
      }
      for (const [d, T] of list) if (T.there) pose(d, T);
    },
    /** they laugh: hands loose, on their feet */
    laugh() {
      for (const [d] of list) seen(d, 'side', 0, null);
      list = [];
    },
    end() {
      for (const d of [girl, sister, uni])
        if (d) {
          d.acting = null;
          d.lift = d.lean = 0;
          d.inPlace = false;
          if (d !== uni) d.poseName = null;
        }
      uniAct?.();
      uniAct = sister = uni = null;
      list = [];
    },
    /** (for tests) how far the hands that hold each other are apart, in the world, as they are drawn */
    gaps() {
      const out = [],
        // (the unicorn's hoof: on her card as she is drawn, on the side of whoever holds it)
        hand = (d, to) => {
          if (d !== uni) return d.point(kidPoints(d.kid, d.view, d.poseOf(d.frame), d.frame).hand);
          const f = d.view === 'front';
          return d.point([110 + (f ? Math.sign(to.x - d.x) : 1) * (f ? 56 : 61), 88]);
        };
      for (const [, T] of list) {
        if (!T.g || T.g.all[0] !== list.find(([, Q]) => Q === T)[0] || !T.g.all.every(q => q.inPlace)) continue;
        // (the drawing that shows is of the last stop-motion tick: not while it still has to change)
        const old = q => q !== uni && q.drawnPose !== q.poseName;
        for (let i = 1; i < T.g.all.length; i++) {
          const [p, q] = [T.g.all[i - 1], T.g.all[i]];
          if (old(p) || old(q) || (uni && T.g.all.includes(uni) && uni.frame !== uni.acting.frame)) continue;
          const
            [u, v] = [hand(p, q), hand(q, p)];
          out.push(+Math.hypot(u.x - v.x, u.y - v.y).toFixed(3));
        }
      }
      return out;
    },
    who: () => list.map(([d, T]) => (d === girl ? 'her' : d === uni ? 'uni' : 'sis') + ':' + T.act + (d.inPlace ? '' : '~')).join(' ')
  };
  return me;
}
