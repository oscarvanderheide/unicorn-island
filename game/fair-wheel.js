// The big wheel in the garden's pond (docs/islands/regenboog-fair-plan.md, "Garden"). A tap: they walk out on its planks and each
// hops into a gondola of her own as it comes by, her sister and the unicorn too. The picture goes up with her, over the fair and out
// to sea. Every tap is a shove: faster, the gondolas swing out, and low down they slap the water so that the flamingos flap. Left
// alone it slows down and lets them out one by one; a tap on herself does that sooner.
import { THREE, card, circlePts, paper, slab, whiteEdge, edgeMat } from './kit.js';
import { SPOTS } from './fair.js';
import { run } from './sister.js';

const GONDOLAS = ['#e9739a', '#8fc3f0', '#f2a35e', '#b79af0', '#f2cb5c', '#7fd3bd', '#ef8f8f', '#9ed27f'],
  TAU = Math.PI * 2,
  R = 2.9,
  HUB = 3.5,
  PIER = 0.05; // (low: she steps onto it from the lawn)

/** splash(x, z): a gondola slaps the water there (the set's measure) */
export function bigWheel(S, fair, splash) {
  const { girl, sfx, root } = S,
    [wx, wz] = SPOTS.wheel,
    END = wz + 0.35, // (the planks' end, just clear of the gondolas)
    SHORE = 10.5,
    live = (x, y, z) => {
      const g = new THREE.Group();
      g.userData.live = true;
      g.position.set(x, y, z);
      return g;
    };

  /* ---------------- the planks out to it ---------------- */
  for (let z = END; z < SHORE - 0.02; z += 0.32)
    root.add(
      slab(
        [
          [wx - 0.8, z],
          [wx + 0.8, z],
          [wx + 0.8, Math.min(z + 0.28, SHORE)],
          [wx - 0.8, Math.min(z + 0.28, SHORE)]
        ],
        PIER,
        0.03,
        paper('#d9a86c'),
        edgeMat
      )
    );

  /* ---------------- the wheel: its legs behind it, so they hide nobody ---------------- */
  const legs = new THREE.Group();
  for (const s of [-1, 1])
    legs.add(
      card(
        [
          [s * 1.75, 0],
          [s * 1.35, 0],
          [-s * 0.1, HUB + 0.1],
          [s * 0.2, HUB + 0.1]
        ],
        0.12,
        paper('#6f9fd8'),
        whiteEdge
      )
    );
  legs.position.set(wx, 0, wz - 0.62);
  const wheel = live(wx, HUB, wz - 0.42),
    rim = new THREE.Mesh(new THREE.TorusGeometry(R, 0.08, 6, 48), paper('#f2ca62'));
  rim.castShadow = true;
  wheel.add(rim);
  for (let i = 0; i < 4; i++) {
    const s = card(
      [
        [-R, -0.045],
        [R, -0.045],
        [R, 0.045],
        [-R, 0.045]
      ],
      0.05,
      paper('#f7dc8c'),
      whiteEdge
    );
    s.rotation.z = (i * Math.PI) / 4;
    wheel.add(s);
  }
  wheel.add(card(circlePts(0.34, 880), 0.16, paper('#e9739a'), whiteEdge));
  // (lamps round the rim, between the gondolas)
  const glow = paper('#ffeeb0', { extra: { emissive: '#ffd36a', emissiveIntensity: 0.8 } });
  for (let i = 0; i < 16; i++) {
    const a = ((i + 0.5) / 16) * TAU,
      b = card(circlePts(0.1, 3 + i, 10), 0.05, glow, whiteEdge);
    b.position.set(Math.cos(a) * R, Math.sin(a) * R, 0.1);
    wheel.add(b);
  }
  // (the gondolas hang straight down whichever way the wheel stands: they are moved, not turned)
  const cups = live(wx, HUB, wz - 0.15);
  GONDOLAS.forEach(c => {
    const g = new THREE.Group();
    g.add(
      card(
        Array.from({ length: 15 }, (_, i) => {
          const a = Math.PI + (i / 14) * Math.PI;
          return [Math.cos(a) * 0.6, Math.sin(a) * 0.5 - 0.02];
        }),
        0.24,
        paper(c),
        whiteEdge
      )
    );
    const band = card(
      [
        [-0.64, -0.06],
        [0.64, -0.06],
        [0.64, 0.05],
        [-0.64, 0.05]
      ],
      0.3,
      paper('#fbf5ea'),
      whiteEdge
    );
    g.add(band);
    cups.add(g);
  });
  const pairs = [legs, wheel, cups].map(g => [g, fair.twin(g)]);
  for (const p of pairs) root.add(...p);

  let turn = 0,
    w = 0,
    push = 0,
    out = 0, // how far the gondolas swing out
    t = 0,
    rides = 0,
    slaps = 0,
    cap = 9;
  /** where gondola `i` hangs: the middle of its rim, in the world, and how far it has still to go to the bottom (0 .. TAU) */
  const cup = i => {
    const a = turn + (i * TAU) / 8,
      [x, z] = S.at([wx + Math.cos(a) * R, wz - 0.2]);
    return { x: x + swing(i) * 0.4, y: HUB + Math.sin(a) * R, z, togo: ((((-Math.PI / 2 - a) % TAU) + TAU) % TAU) };
  };
  const swing = i => Math.sin(t * 1.6 + i) * 0.05 + out * 0.5;
  const shove = () => {
    push = Math.min(1.9, push + 0.5);
    sfx.ratchet();
  };

  const ride = () => {
    if (S.playing()) return;
    rides++;
    const z = S.zus(),
      u = S.uni && !S.uni.away ? S.uni : null,
      near = f => Math.hypot(f.x - girl.x, f.z - girl.z) < 9,
      riders = [girl, ...(z && z.out && near(z) ? [z] : []), ...(u && near(u) ? [u] : [])].map((f, i) => ({ f, i, c: -1, k: 0, off: 0 })),
      [px, pz] = S.at([wx, END + 0.35]);
    let q = 0,
      calm = 0,
      leave = false,
      down = 0,
      high = 0;
    const toy = {
      name: 'kermisrad',
      rate: 1.5,
      look: S.at([wx, wz]),
      shot: { fx: 1, fz: 1, lag: 0.9, min: 4, span: 12, tall: 9, rise: 0.12, riseTall: 0.16, ly: 1.6, dof: 0.35, range: 5 },
      touch(d) {
        if (riders[0].k < 1) return true;
        if (d < 30) leave = true;
        else {
          shove();
          calm = 0;
          if (Math.random() < 0.4) sfx.giggle();
        }
        return true;
      },
      step(dt, inp) {
        q += dt;
        calm += dt;
        if (inp?.y > 0.5 && riders[0].k >= 1) leave = true;
        if (calm > 15) leave = true;
        const settled = riders.every(r => r.k >= 1 || r.done);
        // (gently while somebody gets in or out)
        cap = settled && !leave ? 9 : 0.62;
        if (cap < 9) push = Math.max(0, push - dt * 1.5);
        for (const r of riders) {
          const f = r.f;
          if (f === u) u.busy = true;
          if (r.done) continue;
          if (r.c < 0) {
            // in line on the planks: each to the end when the one before her has hopped in
            const line = riders.filter(o => o.c < 0 && !o.done && o.i < r.i).length,
              there = run(f, px, pz + line * 0.95, dt, 3.4);
            if (leave) {
              r.done = true;
              f.walking = false;
              continue;
            }
            if (!there || line) continue;
            f.view = f === u ? 'side' : 'back';
            const i = GONDOLAS.findIndex((_, k) => cup(k).togo < 0.3 && !riders.some(o => o.c === k));
            if (i < 0) continue;
            r.c = i;
            r.from = [f.x, f.z, (f.y || 0) + (f.lift || 0)];
            sfx.hop();
          }
          const c = cup(r.c),
            top = c.y > HUB + R * 0.8,
            up = f !== u && (top || w > 1.5),
            // (she sits on its bench, or stands in it with her arms up)
            sit = c.y - (f === u || up ? 0.36 : 0.24);
          if (r.off) {
            r.off = Math.min(1, r.off + dt / 0.55);
            const e = r.off;
            f.poseName = null;
            f.x = r.out[0] + (r.to[0] - r.out[0]) * e;
            f.z = r.out[1] + (r.to[1] - r.out[1]) * e;
            f.lift = (r.out[2] - (f.y || 0)) * (1 - e) + Math.sin(e * Math.PI) * 0.4;
            f.view = f === u ? 'side' : 'front';
            if (e >= 1) {
              f.lift = 0;
              f.lean = 0;
              r.done = true;
              if (f === u) sfx.neigh(1.2, 0.5);
              else sfx.giggle();
            }
            continue;
          }
          const was = r.k;
          r.k = Math.min(1, r.k + dt / 0.5);
          const e = r.k * r.k * (3 - 2 * r.k);
          f.walking = false;
          // (her feet go along with the floor of the gondola as it swings)
          f.x = r.from[0] + (c.x + Math.sin(swing(r.c)) * 0.36 - r.from[0]) * e;
          f.z = r.from[1] + (c.z - r.from[1]) * e;
          f.lift = r.from[2] + (sit - r.from[2]) * e + Math.sin(r.k * Math.PI) * 0.35 - (f.y || 0);
          f.lean = swing(r.c);
          f.view = f === u ? 'side' : 'front';
          // (arms up over the top, and all the way round when it goes fast)
          if (f !== u) f.poseName = r.k < 0.6 ? null : up ? 'up' : 'sit';
          if (was < 1 && r.k >= 1) {
            if (f === u) sfx.neigh(1.1, 0.5);
            else sfx.giggle();
          }
          if (r === riders[0]) {
            if (top && !high) {
              high = 1;
              sfx.chime();
              S.confetti(f.x, c.y + 1.2, f.z, ['#fff6d0', '#ffe9a8', '#fbf5ea'], 10, S.starGeo, 1.6);
            }
            if (c.y < HUB) high = 0;
          }
          if (leave && settled && r.k >= 1 && c.togo < 0.3) {
            r.off = 0.01;
            r.out = [f.x, f.z, (f.y || 0) + (f.lift || 0)];
            r.to = S.at([wx + (down % 2 ? 0.35 : -0.2), END + 2.5 - down * 0.95]);
            down++;
            sfx.hop();
          }
        }
        // the picture goes up with her, a little less than she does
        const h = riders[0].c < 0 ? 0.9 : cup(riders[0].c).y;
        toy.shot.ly = 1.5 + Math.max(0, h - 0.6) * 0.72;
        if (!riders.every(r => r.done)) return;
        cap = 9;
        S.stopPlay();
        if (u) u.busy = false;
        for (const { f } of riders) [f.poseName, f.lift, f.lean, f.walking] = [null, 0, 0, false];
      }
    };
    S.play(toy);
  };
  const tapped = () => {
    if (fair.white()) return shove();
    const [x, z] = S.at([wx, END + 0.5]);
    S.walkThen(x, z, ride, 0.9);
  };
  for (const [a, b] of pairs) {
    S.tap(a, tapped, a === wheel ? 'reuzenrad' : undefined);
    S.tap(b, tapped);
  }

  return {
    /** the way out over the pond that stays open: [x0, x1, z where it ends] (the set's measure) */
    planks: [wx - 0.8, wx + 0.8, END],
    step({ dt }) {
      t += dt;
      // still while the fair is white, a tap gives it a shove then too
      push = Math.max(0, push - dt * 0.22);
      const want = Math.min(cap, (fair.white() ? 0 : S.playing()?.name === 'kermisrad' ? 0.55 : 0.3) + push);
      w += (want - w) * Math.min(1, dt * 1.6);
      out += (Math.max(0, w - 0.9) * 0.55 - out) * Math.min(1, dt * 2);
      const before = turn;
      turn += dt * w;
      for (const g of pairs[1]) g.rotation.z = turn;
      for (const g of pairs[2])
        g.children.forEach((c, i) => {
          const a = turn + (i * TAU) / 8;
          c.position.set(Math.cos(a) * R + swing(i) * 0.4, Math.sin(a) * R, 0);
          c.rotation.z = swing(i);
        });
      // fast: whichever gondola comes by the bottom slaps the water
      const eighth = v => Math.floor((v + Math.PI / 2) / (TAU / 8));
      if (w > 1.25 && eighth(turn) !== eighth(before)) {
        slaps++;
        sfx.splash(0.4);
        const [x, z] = S.at([wx, wz - 0.1]);
        S.confetti(x + 0.3, 0.2, z, ['#cfeaf0', '#ffffff', '#8fd0e0'], 9, undefined, 1.6 + w * 0.5);
        splash?.(slaps);
      }
    },
    state: () => ({ turn: +turn.toFixed(1), w: +w.toFixed(2), rides, slaps, riding: S.playing()?.name === 'kermisrad', at: S.playing() ? +(girl.lift || 0).toFixed(1) : 0 }),
    ride,
    shove
  };
}
