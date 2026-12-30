// The king hangs in the old tree on his chair of leaves, his beard three times round the trunk and all the way over the grass to
// the castle's door. Every tap she runs once round the tree with it: down he comes, turning, and something falls out. On the
// ground five puppies sleep in his crown. Then the first try at pulling: a hand high, and down it flops. They need more people.
import { TRY } from './proef-cards.js';
import { AT, DOORZ } from './proef-land.js';
import { beard } from './proef-beard.js';
import { standCard, partCard } from './cardfield.js';
import { curve, soft, mix, P } from './proef-kit.js';

const TAU = Math.PI * 2;
export function kingTree(S, K, L, I) {
  const { girl, uni, sfx, confetti } = S,
    { king, princess } = I,
    [TX, TZ] = AT.tree,
    UP = 2.85,
    A0 = Math.PI * 0.86; // where round the trunk his beard's last turn ends, and she begins
  const trunk = standCard(TRY.trunk, 3.6),
    crown = partCard(L.crown, 6.6);
  trunk.position.set(TX, 0, TZ);
  crown.position.set(TX, 2.5, TZ - 0.12);
  S.root.add(trunk, crown);
  S.solid({ x: TX, z: TZ, r: 0.45 });
  const B = beard(S),
    up = K.folk('koning-op', TRY.kingUp, { bob: 0.05, sway: 0.05, pace: 0.8 }),
    crownBed = S.figure('kroonmand', { ...TRY.basket, thing: true }),
    pups = [0, 1, 2, 3, 4].map(i => K.folk('hondje' + i, TRY.pup, { bob: 0.06, sway: 0.08, pace: 1.7})),
    things = TRY.things.map((d, i) => S.figure('uit-de-baard' + i, { ...d, thing: true }));
  for (const f of [up, crownBed, ...pups, ...things]) f.g.visible = false;
  I.up = up;
  const bed = [TX + 3.1, TZ + 2.3];
  K.put(crownBed, ...bed);
  // from the tree to the castle's door, as it rolled out
  const way = curve([[TX - 0.4, TZ + 0.5], [TX - 2.2, TZ + 1.9], [TX - 5, TZ + 2.4], [TX - 8, TZ + 3.7], [TX - 11, TZ + 3.4], [TX - 14, TZ + 5.4], [TX - 17, TZ + 7], [9, -5.4], [5.6, -6.7], [3.4, -6.1], [1.4, -7]], 10);
  let turns = 3,
    out = 0,
    mode = 'none',
    hand = null,
    wig = 0,
    idle = 0,
    helpT = 0,
    spin = 0;
  const chin = f => (f === up ? [up.x + up.face * 0.12, (up.floatY ?? up.y ?? 0) + 0.8, up.z + 0.05] : [king.x + king.face * 0.16, (king.floatY ?? king.y ?? 0) + (king.hop || 0) + 0.86, king.z + 0.05]);
  const draw = () => {
    if (mode === 'none') return;
    if (mode === 'court') return I.M.pull.rope();
    const pts = [],
      c = chin(king);
    if (mode === 'tree') {
      // from his chin to the trunk, round it, and off over the grass
      const y0 = Math.min(2.5, c[1] - 0.1);
      pts.push([...c, 1], [mix(c[0], TX + 0.1, 0.6), mix(c[1], y0, 0.6), c[2] + 0.02, 1]);
      const n = Math.ceil(turns * 16);
      for (let i = 0; i <= n; i++) {
        const a = A0 + (n ? (turns * i) / n : 0) * TAU,
          y = mix(y0, 0.42, n ? i / n : 1),
          r = 0.36 + 0.12 * (1 - y / 3);
        pts.push([TX + Math.cos(a) * r, y, TZ + Math.sin(a) * r * 0.7, 1]);
      }
      if (hand) pts.push([mix(pts[pts.length - 1][0], hand[0], 0.5), 0.5, mix(pts[pts.length - 1][2], hand[2], 0.5) + 0.05, 1], [...hand, 1]);
      if (hand) pts.push([hand[0] - 0.2, 0.12, hand[2] + 0.3, 0.5]);
    }
    const n = Math.floor(way.length * out);
    for (let i = 0; i < n; i++) {
      const [x, z] = way[i],
        e = i / way.length;
      pts.push([x, 0.065 + (e > 0.9 ? wig * Math.max(0, Math.sin((e - 0.9) * 60)) * 0.16 : 0), z + (e > 0.86 ? wig * Math.sin(e * 90) * 0.12 : 0), 0]);
    }
    B.draw(pts);
  };

  /** one time round the tree */
  const round = () => {
    if (K.film() || mode !== 'tree' || turns < 1) return;
    const z = K.sis(),
      from = turns,
      spot = (a, r = 1.75) => [TX + Math.cos(a) * r, TZ + Math.sin(a) * r * 0.78];
    idle = helpT = 0;
    if (S.riding()) return void S.walkThen(TX - 2, TZ + 1.4, round);
    K.play({ rate: 1.6 }, [
      [null, (dt, t, first) => {
        if (first) K.look(TX + 0.2, TZ + 1.1, { span: 13.5, tall: 11, rise: 0.15, ly: 1.9, dof: 0.3 });
        const [a, b] = spot(A0),
          [c, d] = spot(A0 - 0.8);
        return [K.go(girl, a, b, dt, 3.2), K.go(z, c, d, dt, 3.6), K.go(uni, TX - 4.4, TZ + 2.6, dt, 3)].every(Boolean);
      }],
      [0.35, (dt, t, first) => {
        if (!first) return;
        K.stand(uni, null, 1);
        girl.poseName = 'hold';
        sfx.swish?.();
      }],
      [2.5, (dt, t) => {
        const k = soft(0, 2.4, t + dt);
        turns = from - k;
        const a = A0 + turns * TAU;
        for (const [f, off] of [[girl, 0], [z, -0.8]]) {
          const [x, zz] = spot(a + off);
          f.dirX = x - f.x;
          f.dirZ = zz - f.z;
          if (Math.abs(f.dirX) > 0.004) f.face = Math.sign(f.dirX);
          K.put(f, x, zz);
          f.view = 'side';
          f.poseName = f === girl ? 'hold' : null;
          K.walks(f, t < 2.35);
        }
        const h = S.hand(girl);
        hand = [h.x, h.y, h.z];
        // (he turns as he comes down)
        spin += dt * 11;
        king.face = Math.cos(spin) > 0 ? 1 : -1;
        king.show = 2;
        king.floatY = UP * (turns / 3) + Math.sin(t * 9) * 0.04;
        king.x = mix(TX + 0.1, TX + 1.15, soft(1.1, 0, turns));
        king.z = mix(TZ + 0.42, TZ + 1.15, soft(1.1, 0, turns));
        if (K.at(0.1, t, dt)) sfx.whee?.() ?? sfx.whistle?.(1.2);
        if (K.at(0.7, t, dt)) sfx.hoho?.();
        // something falls out of it
        if (K.at(1.3, t, dt)) {
          const i = 3 - Math.round(from),
            c = chin(king),
            to = [[TX - 1.2, TZ + 2.7], [TX + 2, TZ + 3.2], [TX - 3.1, TZ + 1.1]][i];
          K.bow(things[i], c, [to[0], 0, to[1]], 1.3, 1, () => {
            [sfx.clang, sfx.pop, sfx.cheep || sfx.peep][i]?.call(sfx);
            things[i].hopV = 2;
          }, 9);
          S.coins.earn(c[0], c[1], c[2], 1);
        }
      }],
      [turns > 1.5 ? 0.7 : 0.4, (dt, t, first) => {
        if (first) {
          turns = Math.round(from - 1);
          girl.poseName = null;
          hand = null;
          [girl, z].forEach(f => K.stand(f, 'side', 1));
          king.face = -1;
          sfx.thud?.(0.5);
        }
      }]
    ], () => {
      K.lineUp([z, uni]);
      king.show = 1;
      if (turns < 0.5) found();
    });
  };

  /** he sits in the grass, and there is his crown */
  const found = () => {
    const z = K.sis();
    mode = 'ground';
    K.play({ rate: 1.4 }, [
      [2, (dt, t, first) => {
        if (first) {
          K.look(TX + 0.9, TZ + 1.9, { span: 11, tall: 9, rise: 0.16, ly: 0.8, dof: 0.4 });
          king.show = 2;
          sfx.giggle();
        }
        king.lean = Math.sin(t * 5) * 0.12 * Math.exp(-t);
        z.lean = Math.sin(t * 6 + 1) * 0.1 * Math.exp(-t);
        girl.lean = Math.sin(t * 6) * 0.1 * Math.exp(-t);
      }],
      [1.5, (dt, t, first) => {
        if (!first) return;
        // on his feet, still in his nightcap
        king.g.visible = false;
        king.lean = z.lean = girl.lean = 0;
        up.g.visible = true;
        up.show = 5;
        up.face = 1;
        up.hopV = 2;
        K.put(up, king.x, king.z);
        sfx.boing?.();
      }],
      [null, dt => [K.go(up, bed[0] - 1.35, bed[1] - 0.05, dt, 1.5), K.go(girl, bed[0] - 2.75, bed[1] + 0.35, dt, 2.2), K.go(z, bed[0] - 3.7, bed[1] + 0.1, dt, 2.2), K.go(uni, bed[0] - 5, bed[1] + 0.4, dt, 2.4)].every(Boolean)],
      // five puppies are asleep in it
      [3.2, (dt, t, first) => {
        if (first) {
          K.look(bed[0] - 1.5, bed[1], { span: 9, tall: 8, rise: 0.17, ly: 0.5, dof: 0.6 });
          [up, girl, z].forEach(f => K.stand(f, 'side', 1));
          K.stand(uni, null, 1);
          up.show = 6;
          sfx.hush?.() ?? sfx.sigh();
        }
        crownBed.lean = Math.sin(t * 1.6) * 0.03;
      }],
      [1.4, (dt, t, first) => {
        if (first) {
          sfx.sneeze();
          z.hopV = 2.4;
          up.show = 5;
        }
      }],
      [1.9, (dt, t, first) => {
        if (first) {
          crownBed.g.visible = false;
          up.show = 2;
          confetti(bed[0], 0.8, bed[1], ['#f2c65c', '#fbf5ea', '#f4a6c4'], 16, S.starGeo, 2);
          pups.forEach((p, i) => {
            p.show = 0;
            p.face = -1;
            K.bow(p, [bed[0] - 0.4 + i * 0.2, 0.35, bed[1]], [bed[0] - 3.6 + i * 1.25, 0, bed[1] + 1.05 + (i % 2) * 0.4], 0.9 + i * 0.12, 0.8 + i * 0.13, null, 7);
          });
        }
        if (K.every(0.3, t, dt, first) && t < 1.5) sfx.yip();
      }],
      [2.2, (dt, t, first) => {
        up.show = 0;
        pups.forEach((p, i) => K.every(0.55 + i * 0.07, t, dt, first) && (p.hopV = 1.9));
        if (K.at(0.6, t, dt) || K.at(1.4, t, dt)) sfx.yip();
        if (first) sfx.giggle();
      }]
    ], toCourt);
  };

  /** with all of his beard to the castle; and the first pull */
  const toCourt = () => {
    const z = K.sis(),
      pull = I.M.pull,
      [sx, sz] = I.place(0),
      at = i => [sx + i, sz];
    mode = 'court';
    B.draw([]);
    S.cut('the king walks to the court');
    pull.carry(pups);
    K.put(up, 13, -4.8);
    pups.forEach((p, i) => K.put(p, 14.7 + i * 1.15, -4.7 + (i % 2) * 0.2));
    K.put(girl, 14.8, -3.4);
    K.put(z, 16, -3.1);
    K.put(uni, 17.5, -3.2);
    K.put(princess, 3.4, -3.4);
    princess.show = 0;
    K.play({ rate: 1.5 }, [
      [null, (dt, t, first) => {
        if (first) sfx.tune?.('C4 E4 G4 E4 F4 A4 G4:2', 'accordion', 0.3, 0.6);
        K.look(Math.max(2.6, up.x - 2), -3.6, { span: 15, tall: 11, rise: 0.22, ly: 0.7, dof: 0.4 });
        const v = 2.7;
        const done = K.go(up, sx, sz, dt, v);
        pups.forEach((p, i) => K.go(p, sx + 1.7 + i * 1.15, sz + (i % 2) * 0.2, dt, v));
        K.go(girl, sx + 2.4, sz + 1.3, dt, v);
        K.go(z, sx + 3.5, sz + 1.5, dt, v);
        K.go(uni, sx + 5, sz + 1.4, dt, v);
        if (up.x < 6) (princess.show = 2), K.go(princess, up.x + 1.15, sz + 0.75, dt, 3);
        return done && t > 3;
      }],
      [2.2, (dt, t, first) => {
        if (first) {
          [up, princess, girl, z].forEach(f => K.stand(f, 'side', -1));
          K.stand(uni, null, -1);
          up.face = 1;
          princess.show = 0;
          princess.hopV = 3;
          up.show = 2;
          sfx.giggle();
          pups.forEach(p => K.stand(p, null, -1));
        }
      }],
      // a puppy takes the end of it to the very top of the tower
      [null, (dt, t, first) => {
        const p = pups[4],
          [x, zz] = pull.tip();
        if (first) {
          up.show = 0;
          up.face = -1;
          K.look(-0.4, -13, { span: 38, tall: 24, rise: 0.46, ly: 0, dof: 0 });
          sfx.yip();
        }
        p.floatY = p.z < DOORZ ? 0.12 : undefined;
        pull.runner = p;
        if (K.every(0.8, t, dt, first)) sfx.yip();
        return p.z > DOORZ + 0.5 && p.x > x - 7.5 && !p.crossed ? ((p.crossed = K.go(p, -3.2, DOORZ + 0.4, dt, 9)), false) : ((p.crossed = true), K.go(p, x, zz + 0.4, dt, 9.5));
      }],
      [1.6, (dt, t, first) => {
        const p = pups[4],
          [x, zz] = pull.tip();
        K.put(p, x + Math.sin(t * 9) * 0.5, zz + 0.2 - Math.cos(t * 9) * 0.4);
        p.face = Math.cos(t * 9) > 0 ? 1 : -1;
        if (K.at(1.3, t, dt)) {
          pull.tied = true;
          sfx.yip();
          p.hopV = 2.4;
        }
      }],
      // he pulls: a hand high
      [1.2, (dt, t, first) => {
        if (first) {
          K.look(-0.2, -8.6, { span: 27, tall: 18, rise: 0.33, ly: 0.8, dof: 0 });
          up.show = 4;
          up.face = -1;
        }
      }],
      pull.trial([up], 0.045, 2.4),
      [1.2, (dt, t, first) => first && ((up.show = 0), [girl, z, princess].forEach(f => K.stand(f, 'side', f.x > 0 ? -1 : 1)))],
      // all of them together
      [null, (dt, t, first) => {
        if (first) princess.show = 0;
        const q = I.SLOT;
        return [K.go(princess, ...at(q.prinses), dt, 3.4), K.go(z, ...at(q.zus), dt, 3.4), K.go(girl, ...at(q.girl), dt, 3.4), K.go(uni, ...at(q.uni), dt, 3.4)].every(Boolean);
      }],
      pull.trial(() => [...pull.row(), princess, z, girl, uni], 0.13, 4),
      [1.8, (dt, t, first) => {
        if (first) {
          [up, princess, z, girl].forEach(f => ((f.poseName = null), (f.lean = 0)));
          up.show = 0;
          sfx.giggle();
          K.hop(2, [girl, z, princess]);
        }
      }],
      // it needs more of them. The first he thinks of is his queen
      [4.8, (dt, t, first) => {
        if (first) {
          K.look(0.4, -3.5, { span: 12, tall: 9.5, rise: 0.17, ly: 1.1, dof: 0.4 });
          up.face = 1;
          I.who.show(4.6, up, up.H * 0.98, 1, 0);
          K.singNow(0.6);
          [princess, z, girl].forEach(f => K.stand(f, 'side', -1));
        }
      }],
      // and that is her, over there
      [3.6, (dt, t, first) => {
        if (!first) return;
        K.singNow();
        K.look(-22, 0, { span: 30, tall: 20, rise: 0.27, ly: 0.8, dof: 0 });
        [princess, z, girl].forEach(f => K.stand(f, 'side', -1));
        up.face = -1;
      }]
    ], () => {
      I.helped('koning');
      K.lineUp([z, uni]);
      waiting();
      I.to('tuin');
    });
  };
  /** he waits on the court, beard in hand, his puppies round him; the end of it is tied to the tower */
  const waiting = () => {
    mode = 'court';
    B.draw([]);
    I.M.pull.tied = true;
    I.M.pull.runner = null;
    king.g.visible = crownBed.g.visible = false;
    up.g.visible = true;
    up.show = 0;
    up.face = 1;
    up.floatY = undefined;
    K.put(up, ...I.place(0));
    pups.forEach((p, i) => {
      p.g.visible = true;
      p.floatY = undefined;
      p.show = 0;
      K.stand(p, null, i % 2 ? 1 : -1);
      p.home = [[-6.4, -3], [-7.4, -4.6], [-5.6, -1.6], [-8.4, -3.2], [-7, -1.4]][i];
      K.put(p, ...p.home);
      p.wait = i * 1.7;
    });
    K.put(princess, I.place(0)[0] + I.SLOT.prinses, -4.3);
    princess.g.visible = true;
    princess.face = -1;
    things.forEach((f, i) => {
      f.g.visible = true;
      f.floatY = undefined;
      K.put(f, ...[[TX - 1.2, TZ + 2.7], [TX + 2, TZ + 3.2], [TX - 3.1, TZ + 1.1]][i]);
    });
    turns = 0;
  };

  king.onTap = () => {
    if (mode === 'tree') round();
    else sfx.hoho?.();
  };
  up.onTap = () => {
    up.hopV = 2;
    sfx.hoho?.();
    if (I.stage === 'tuin') I.M.pull.miss();
  };
  S.tap(trunk, () => (mode === 'tree' ? round() : sfx.rustle(1)), 'koningsboom');
  S.tap(crown, () => (mode === 'tree' ? round() : sfx.rustle(1.4)));
  S.tap(B.mesh, hit => {
    if (mode === 'tree') {
      const near = Math.hypot(girl.x - TX, girl.z - TZ) < 6.5;
      if (near) round();
      else {
        // (far off: it twitches, and she goes along it)
        wig = 1;
        sfx.rustle(1.2);
        const p = hit?.point;
        if (p) S.walkThen(Math.min(TX - 2.4, p.x + 5), Math.max(p.z, TZ + 2), () => {});
      }
    } else if (I.stage === 'tuin') I.M.pull.tryIt();
  });
  crownBed.onTap = () => {
    crownBed.hopV = 0.6;
    sfx.snore();
  };
  pups.forEach(p => (p.onTap = () => ((p.hopV = 2.6), sfx.yip())));
  things.forEach((f, i) => (f.onTap = () => ((f.hopV = 2.4), i === 2 ? sfx.peep() : sfx.pop())));

  return {
    seat: () => [TX + 0.1, UP, TZ + 0.42],
    /** he has landed in the tree, his beard round it */
    sit() {
      king.g.visible = true;
      king.show = 1;
      king.face = -1;
      king.floatY = UP;
      K.put(king, TX + 0.1, TZ + 0.42);
      mode = 'tree';
      crownBed.g.visible = true;
    },
    roll: k => (out = k),
    twitch: v => (wig = v),
    settle() {
      if (P.had.koning) waiting();
      else if (mode === 'none') crownBed.g.visible = true;
    },
    shots: [[TX - 6.5, TZ - 4, TX + 9, TZ + 7, { name: 'koning', span: 16, tall: 11, rise: 0.2, ly: 1.7, ahead: 0.5 }]],
    pups,
    info: () => ({ turns: +turns.toFixed(2), mode, out }),
    step(dt) {
      draw();
      if (K.film()) return;
      wig = Math.max(0, wig - dt * 0.8);
      if (I.stage === 'om' && mode === 'tree') {
        idle += dt;
        const near = Math.hypot(girl.x - TX, girl.z - TZ) < 7;
        // (its end twitches now and then, till she has gone along it)
        if (!near && idle > 5) {
          idle = 0;
          wig = 1;
          if (Math.hypot(girl.x, girl.z - DOORZ) < 9) sfx.rustle(1);
        }
        if (near && idle > 4) {
          idle = 0;
          king.hopV = 1.2;
          king.show = king.show === 1 ? 0 : 1;
          king.lean = 0;
          sfx.hello?.(0.7);
        }
        // (nobody taps it: her sister takes hold of it and pulls, and off they go)
        helpT = near && !girl.walking && !S.riding() ? helpT + dt : 0;
        if (helpT > 18) round();
        // (a fresh twitch wherever she is on the way)
      }
      if (I.stage === 'tuin') {
        // the puppies romp about the court
        for (const p of pups) {
          if (p.to) {
            if (K.go(p, ...p.to, dt, 3.4)) p.to = null;
            continue;
          }
          if ((p.wait -= dt) < 0) {
            p.wait = 2 + K.R() * 5;
            if (K.R() < 0.3) (p.hopV = 2), K.R() < 0.4 && Math.hypot(girl.x - p.x, girl.z - p.z) < 9 && sfx.yip();
            else p.to = [p.home[0] + (K.R() - 0.5) * 2.4, p.home[1] + (K.R() - 0.5) * 1.6];
          }
        }
      }
    }
  };
}
