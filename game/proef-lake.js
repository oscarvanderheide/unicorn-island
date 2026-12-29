// The queen floats in her bath in the middle of the lake and sings. Whoever taps the water calls up the lake's own monster there:
// shy, humming, with a neck like a tree. Its wave pushes the tub away from that spot. On the east shore lie her bath mat and
// her towel; once the tub touches land its lion's feet trot home by themselves, queen, foam and all.
//   beside it: a frog on a leaf who has been kissed too often. Every tap he turns into something else, never into a prince
import { THREE, slab, blob, paper, whiteEdge, inPoly, edgeDist } from './kit.js';
import { TRY } from './proef-cards.js';
import { AT } from './proef-land.js';
import { standCard } from './cardfield.js';
import { piece, P as Po, S as Sm, line, E } from './cut.js';
import { P, clamp, soft, mix } from './proef-kit.js';

const rack = { w: 150, h: 170, draw: g => {
  for (const x of [26, 124]) piece(g, '#b98a5a', Po([[x - 5, 14], [x + 5, 14], [x + 7, 166], [x - 7, 166]]), 0.6);
  piece(g, '#b98a5a', Po([[14, 24], [136, 24], [136, 34], [14, 34]]), 0.6);
  piece(g, '#f4a6c4', Sm([[44, 26], [106, 26], [108, 108], [96, 118], [76, 110], [56, 118], [42, 108]]), 0.8);
  for (const y of [52, 66, 80]) line(g, '#fcf8f1', 5, [[44, y], [106, y]]);
} };

export function lake(S, K, L, I) {
  const { girl, uni, sfx, confetti } = S,
    { queen, princess } = I,
    [lx, lz, lw, ld] = AT.lake,
    HOME = [lx - 1.4, lz - 0.6],
    MAT = [lx + lw + 1.1, lz - 0.6];
  // her bath mat on the shore, and the towel over its rack
  L.later.add(slab(blob(MAT[0], MAT[1], 0.95, 0.62, 5, 26, 0.02), 0.05, 0.03, paper('#f4a6c4'), whiteEdge), slab(blob(MAT[0], MAT[1], 0.7, 0.42, 6, 26, 0.02), 0.06, 0.012, paper('#fcf8f1'), whiteEdge));
  const towel = standCard(rack, 1.35);
  towel.position.set(MAT[0] + 0.7, 0, MAT[1] - 1.5);
  L.later.add(towel);
  // leaves on the water
  const pads = [[lx + 6.2, lz + 5, 0.8], [lx + 7.5, lz + 4, 0.5], [lx + 4.6, lz + 5.5, 0.45], [lx - 7.4, lz + 3.6, 0.6], [lx - 8.6, lz + 2.6, 0.45], [lx - 5, lz - 5.4, 0.5]];
  for (const [x, z, r] of pads) S.root.add(slab(blob(x, z, r, r * 0.7, x * 3, 26, 0.06), 0.068, 0.012, paper('#8fbf7a'), whiteEdge));
  const frog = S.figure('kikker-kroon', { ...TRY.frog, thing: true }),
    nessie = S.figure('meermonster', { ...TRY.nessie, thing: true, sole: false }),
    humps = [0, 1].map(i => S.figure('bult' + i, { ...TRY.hump, thing: true, sole: false }));
  K.put(frog, pads[0][0], pads[0][1] + 0.05);
  frog.floatY = 0.08;
  frog.show = 0;
  frog.act = tick => {
    frog.setFrame(frog.show);
    frog.bob = frog.show ? 0 : Math.max(0, Math.sin(tick * 0.35)) * 0.03;
  };
  nessie.act = () => nessie.setFrame(nessie.show || 0);
  const DOWN = -3.4;
  let up = 0,
    at = null,
    want = 0,
    hide = 0,
    vx = 0,
    vz = 0,
    afloat = true,
    liftT = 0,
    idle = 0,
    taps = 0,
    frogT = 0,
    poked = 0;
  // the wave: a ring of paper that grows from there
  const ringMat = new THREE.MeshStandardMaterial({ color: '#eaf7f8', roughness: 0.9, side: THREE.DoubleSide }),
    rings = [0, 1, 2, 3].map(() => {
      const m = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 56).rotateX(-Math.PI / 2), ringMat);
      m.visible = false;
      m.position.y = 0.075;
      m.userData.live = m.userData.walkIn = true;
      m.receiveShadow = true;
      K.world(m);
      return { m, t: 9, max: 1 };
    });
  const ring = (x, z, max) => {
    const r = rings.find(q => q.t > 1.4) || rings[0];
    r.t = 0;
    r.max = Math.min(max, edgeDist(L.LAKE, x, z) + 0.15);
    r.m.position.set(x, 0.075, z);
  };
  const inside = (x, z) => [clamp(x, lx - lw + 1.4, lx + lw - 1.4), clamp(z, lz - ld + 1.1, lz + ld - 1.2)];
  /** up it comes, there */
  const call = (x, z, soft_) => {
    if (want && up > 0.5) return;
    let [ax, az] = inside(x, z);
    // (in the lake's round corners: a little to the middle)
    for (let i = 0; i < 12 && (!inPoly(L.LAKE, ax, az) || edgeDist(L.LAKE, ax, az) < 1); i++) [ax, az] = [mix(ax, lx, 0.12), mix(az, lz, 0.12)];
    const dx = queen.x - ax,
      dz = queen.z - az,
      d = Math.hypot(dx, dz);
    taps++;
    idle = 0;
    if (afloat && d < 0.95) {
      // right under the tub: up with it, and down again
      liftT = 2.4;
      at = [queen.x, queen.z + 0.02];
      sfx.squeak();
      K.singNow(0.2);
    } else at = [ax, az];
    want = 1;
    hide = liftT > 0 ? 2.2 : 1.9;
    nessie.face = queen.x > at[0] ? 1 : -1;
    K.put(nessie, at[0], at[1] - 0.02);
    sfx.splash(soft_ ? 0.5 : 1.1);
    S.drops?.(at[0], 0.1, at[1], 9, 1.1, 0, 0);
    ring(at[0], at[1], 4.4);
    setTimeout(() => at && ring(at[0], at[1], 5.4), 260);
    if (afloat && d >= 0.95) {
      // (its wave: strong close by, and still to be felt across half the lake)
      const k = (soft_ ? 0.55 : 1) * clamp(4.3 - d * 0.23, 1.5, 3.9);
      setTimeout(() => {
        vx += (dx / d) * k;
        vz += (dz / d) * k * 0.75;
      }, Math.min(700, d * 75));
    }
    setTimeout(() => sfx.hum ? sfx.hum(0.55) : sfx.whale(150), 420);
  };
  S.tap(L.lakeTop, hit => {
    const p = hit?.point;
    if (p) call(p.x, p.z);
  }, 'meer');
  nessie.onTap = () => {
    // (it is shy: under it goes)
    hide = 0;
    sfx.splash(0.6);
  };
  queen.onTap = () => {
    if (!afloat) {
      queen.hopV = 1.4;
      K.singNow();
    } else {
      poked++;
      call(queen.x, queen.z);
    }
    for (let i = 0; i < 7; i++) K.soap(queen.x + (K.R() - 0.5), 1 + K.R() * 0.6, queen.z + 0.2, (K.R() - 0.5) * 0.8, (K.R() - 0.5) * 0.5);
  };
  frog.onTap = () => {
    const was = frog.show;
    confetti(frog.x, 0.4, frog.z + 0.1, ['#f4a6c4', '#fcf8f1', '#c9bbea', '#f2c65c'], 12, S.heartGeo, 1.6);
    sfx.kiss?.() ?? sfx.pop();
    frog.show = was ? 0 : 1 + (Math.floor(K.R() * 3.99) % 4);
    if (frog.last === frog.show && frog.show) frog.show = 1 + (frog.show % 4);
    if (frog.show) frog.last = frog.show;
    frog.hopV = 2;
    frogT = frog.show ? 4.5 : 0;
    if (!frog.show) sfx.croak?.() ?? sfx.quack(0.7);
  };

  /** the tub has touched land */
  const landed = () => {
    const z = K.sis(),
      [sx, sz] = [I.place(0)[0] + I.SLOT.koningin, I.place(0)[1]];
    afloat = false;
    K.play({ rate: 1.6 }, [
      [1.5, (dt, t, first) => {
        if (first) {
          K.look(MAT[0] - 1.4, MAT[1] + 0.8, { span: 12.5, tall: 10, rise: 0.2, ly: 0.9, dof: 0.3 });
          sfx.thud(0.6);
          sfx.splash(0.6);
          K.stand(girl, 'side', 1);
          K.stand(z, 'side', 1);
        }
        queen.lean = Math.sin(t * 11) * 0.06 * Math.exp(-t * 2);
      }],
      // out on its own four feet
      [null, (dt, t, first) => {
        queen.face = 1;
        queen.floatY = Math.min(0, -0.2 + soft(0, 0.9, t) * 0.2);
        const there = K.go(queen, MAT[0] + 0.1, MAT[1], dt, 1.5);
        if (there) queen.floatY = undefined;
        return there;
      }],
      [1.9, (dt, t, first) => {
        if (first) {
          K.stand(queen, null, 1);
          queen.hopV = 1.8;
          sfx.giggle();
          for (let i = 0; i < 8; i++) K.soap(queen.x + (K.R() - 0.5), 1.1 + K.R() * 0.5, queen.z + 0.2, (K.R() - 0.5) * 0.8, 0.3);
        }
        queen.lean = Math.sin(t * 13) * 0.07 * Math.exp(-t * 1.4);
      }],
      // trot trot trot, to the court
      [null, (dt, t, first) => {
        if (first) K.singNow();
        K.look(queen.x + 0.8, queen.z + 0.4, { span: 13, tall: 10, rise: 0.2, ly: 0.9, dof: 0.3 });
        if (K.every(0.22, t, dt, first)) sfx.knock(0.35);
        if (queen.x > sx - 5) (princess.show = 2), K.go(princess, sx + 0.95, sz + 0.5, dt, 3.6);
        const via = queen.x < -7 ? K.go(queen, -6.6, sz + 1.25, dt, 3.1) && false : K.go(queen, sx, sz + (queen.x < sx - 1.5 ? 1.2 : 0), dt, 2.8);
        return via && t > 1;
      }],
      [3.4, (dt, t, first) => {
        if (first) {
          K.look(sx + 0.2, sz + 0.2, { span: 9.5, tall: 8, rise: 0.17, ly: 0.8, dof: 0.5 });
          K.stand(queen, null, 1);
          K.stand(princess, 'side', -1);
          princess.show = 0;
          if (I.up.g.visible) ((I.up.show = 2), (I.up.face = 1));
          confetti(sx + 0.4, 1.8, sz, ['#f4a6c4', '#e98f8f', '#fcf8f1'], 12, S.heartGeo, 1.6);
          sfx.giggle();
        }
        if (K.every(0.8, t, dt, first)) {
          princess.hopV = 1.8;
          queen.hopV = 1;
        }
      }]
    ], () => {
      if (I.up.g.visible) I.up.show = 0;
      queen.face = -1;
      I.helped('koningin');
      K.go(princess, princess.x, princess.z, 0.01);
      I.M.pull.miss();
    });
  };

  return {
    settle() {
      if (P.had.koningin) {
        afloat = false;
        queen.floatY = undefined;
        K.put(queen, I.place(0)[0] + I.SLOT.koningin, I.place(0)[1]);
        queen.face = -1;
      } else {
        afloat = true;
        K.put(queen, ...HOME);
        queen.floatY = -0.2;
        queen.face = 1;
      }
    },
    shots: [[lx - lw - 4, lz - ld - 3.4, lx + lw - 1, lz + 14, { name: 'meer', span: 25, tall: 16, rise: 0.36, ly: 0.2, fx: 0.4, fz: 0.3, ax: lx + 0.5, az: lz + 2.2, ahead: 0, lag: 1 }],
      [lx + lw - 1, lz - 6, lx + lw + 2.4, lz + 7, { name: 'oever', span: 25, tall: 16, rise: 0.36, ly: 0.2, fx: 0.45, fz: 0.4, ax: lx + 2, az: lz + 1.6, ahead: 0 }]],
    info: () => ({ tub: [+queen.x.toFixed(1), +queen.z.toFixed(1)], afloat, up: +up.toFixed(2), taps, poked }),
    step(dt) {
      const t = K.time();
      // the monster: up in a moment, a look round, under again
      if (hide > 0) hide -= dt;
      else want = 0;
      up += (want - up) * Math.min(1, dt * (want ? 6 : 3.4));
      if (up < 0.01 && !want) at = null;
      nessie.g.visible = up > 0.02;
      if (at) {
        nessie.floatY = mix(DOWN, -1.05, up) + Math.sin(t * 2.2) * 0.05 - (liftT > 0 ? 1.1 : 0);
        nessie.lean = Math.sin(t * 2.6) * 0.05;
        nessie.show = hide < 1.4 && hide > 0.3 ? 1 : 0;
      }
      humps.forEach((h, i) => {
        h.g.visible = up > 0.3 && liftT <= 0;
        if (!at) return;
        K.put(h, at[0] - nessie.face * (1.35 + i * 1.2), at[1] - 0.05);
        h.face = nessie.face;
        h.floatY = -0.75 + soft(0.35 + i * 0.15, 0.95, up) * (0.62 - i * 0.12) + Math.sin(t * 2.2 - i - 1) * 0.05;
      });
      for (const r of rings) {
        r.t += dt;
        const k = r.t / 1.4;
        r.m.visible = k < 1;
        if (r.m.visible) r.m.scale.set(0.4 + r.max * soft(0, 1, k), 1, (0.4 + r.max * soft(0, 1, k)) * 0.82);
      }
      if (frogT > 0 && (frogT -= dt) <= 0) {
        frog.show = 0;
        frog.hopV = 1.6;
        sfx.pop();
        confetti(frog.x, 0.4, frog.z + 0.1, ['#8fbf5a', '#f2c65c'], 7, undefined, 1.2);
      }
      if (!['om', 'tuin'].includes(I.stage)) return;
      if (!P.had.koningin && queen.g.visible && !K.film()) K.sing(queen.x, queen.z, dt, 26);
      if (!afloat || K.film()) return;
      // the tub on the water: it glides on, and the reeds send it softly back
      const sp = Math.exp(-dt * 0.72);
      vx *= sp;
      vz *= sp;
      queen.x += vx * dt;
      queen.z += vz * dt;
      const rx = lw - 1.25,
        rz = ld - 1.15,
        nx = (queen.x - lx) / rx,
        nz = (queen.z - lz) / rz,
        q = Math.hypot(nx, nz);
      if (q > 1) {
        // (land in sight: the east shore is open)
        if (nx > 0.72 && Math.abs(queen.z - MAT[1]) < 4.6) {
          vx = vz = 0;
          return landed();
        }
        queen.x = lx + (nx / q) * rx;
        queen.z = lz + (nz / q) * rz;
        const ux = nx / q / rx,
          uz = nz / q / rz,
          ul = Math.hypot(ux, uz),
          vn = (vx * ux + vz * uz) / ul;
        if (vn > 0) {
          vx -= (1.55 * vn * ux) / ul;
          vz -= (1.55 * vn * uz) / ul;
          if (vn > 0.5) sfx.rustle(Math.min(1.4, vn));
        }
      }
      liftT = Math.max(0, liftT - dt);
      const lifted = liftT > 0 ? Math.sin(clamp(1 - liftT / 2.4, 0, 1) * Math.PI) ** 0.6 : 0;
      queen.floatY = -0.2 + lifted * 1.45 + Math.sin(t * 1.7) * 0.035;
      if (liftT > 0 && liftT - dt <= 0) sfx.splash(1);
      queen.lean = Math.sin(t * 1.2) * 0.035 + clamp(-vx * 0.05, -0.16, 0.16);
      if (Math.abs(vx) > 0.4) queen.face = Math.sign(vx);
      // nobody does anything: it comes up by itself on her far side, and gives the tub a little push the right way
      const near = Math.hypot(girl.x - lx, (girl.z - lz) * 1.3) < 17;
      idle = near && !S.flying() ? idle + dt : 0;
      if (idle > 15 && Math.hypot(vx, vz) < 0.5) call(queen.x - 2.6, queen.z + (queen.z - MAT[1]) * 0.5, true);
      void uni;
    }
  };
}
