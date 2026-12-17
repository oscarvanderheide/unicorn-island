// A quiet hint on the meadow of where the story goes next (Oscar, 2026-11-29: "add like a mountain thing we can climb
// (perhaps where the waterfall is as well) ... and then the view changes to have camera low to the ground pointing to the
// sky so we see the girls and unicorns back and then in the sky we see a constellation lighting up one star at a time. and
// thats it. and since meadow is close to the castle and there is a path to the east allready, we should have the unicorn
// shown the thinking bubble with the wings"):
//   summit     at the top of the waterfall's mountain, in the evening (Oscar: "dont [start it by itself] ... let the icon to
//              change to night draw our attention": by day the sky button wiggles while she is up there): she and her
//              unicorn stand side by side with their backs to us, the camera low behind them looking out east over the sea at
//              the castle far off, a warm light in its window (Oscar: "can we somehow make the castle also visible?"), and
//              star by star a picture lights up in the sky above it, with a note each: a big unicorn (the very same one the stars on
//              the castle's tower will draw at the end). Her baby hops and hops
import { THREE, card, sunPts, PAPER } from './kit.js';
import { cutout, FIGS } from './figures.js';
import { UNICORN_STARS as DOTS, STAR_NOTES as NOTES } from './constellation.js';
import { along } from './witchfly.js';

/** the top of the mountain: `on(x, z)` says whether a spot (the world's measure) is on its top; at: its middle, [x, y, z] in the set's measure */
/** avoid: where the nest stands ([x, z], the set's measure): nobody is put in it */
export function summit(S, on, at, avoid) {
  const { girl, sfx } = S,
    [ax, ay, az] = at,
    [wx, wz] = S.at([ax, az]);
  // the picture in the sky, far behind the mountain (north), facing the camera; and little stars round it
  const sky = new THREE.Group();
  sky.position.set(ax, ay + 3.0, az - 9.5);
  sky.userData.live = true;
  sky.visible = false;
  S.root.add(sky);
  const PX = 0.0128,
    SQ = 1,
    pos = ([u, v]) => [-(u - 140) * PX, (142 - v) * PX * SQ]; // (facing left, as on the tower)
  const lit = c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false });
  const big = DOTS.map(p => {
    const [x, y] = pos(p),
      g = new THREE.Group();
    g.position.set(x, y, 0);
    sky.add(g);
    const s = card(
      sunPts(0.16, 4).map(([a, b], i) => [a * (i % 2 ? 0.36 : 1), b * (i % 2 ? 0.36 : 1)]),
      0.01,
      lit('#fff6d0')
    );
    g.add(s);
    const glow = new THREE.Mesh(new THREE.CircleGeometry(0.09, 20), lit('#ffe9a8'));
    glow.position.z = -0.01;
    g.add(glow);
    return { g, s, glow, x, y, on: 0 };
  });
  const lines = [];
  const lineTo = (a, b) => {
    const dx = b.x - a.x,
      dy = b.y - a.y,
      L = Math.hypot(dx, dy),
      m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.04), lit('#ffe9a8'));
    m.rotation.z = Math.atan2(dy, dx);
    sky.add(m);
    lines.push({ m, a, L, t: 0 });
  };
  // when the last star is lit, her mama's own drawing glows in faintly inside the stars (as on the castle's tower)
  const tex = new THREE.CanvasTexture(cutout(FIGS.grown.w, FIGS.grown.h, c => FIGS.grown.draw(c, 0), PAPER, 1));
  tex.colorSpace = THREE.SRGBColorSpace;
  const alive = new THREE.Mesh(
    new THREE.PlaneGeometry(FIGS.grown.w * PX, FIGS.grown.h * PX * SQ),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false })
  );
  alive.scale.x = -1;
  alive.position.z = -0.02;
  sky.add(alive);
  const dust = new THREE.Group();
  sky.add(dust);
  const dustMat = lit('#fbf5ea');
  for (let i = 0; i < 40; i++) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.03 + (i % 3) * 0.02, 6), dustMat);
    m.position.set((((i * 37) % 100) / 100) * 22 - 11, (((i * 53) % 100) / 100) * 9 - 3, -0.05);
    dust.add(m);
  }
  // the camera: low behind them, looking out north at the sky; they stand with their backs to it at the bottom of the picture
  // the castle far off: a warm glow at its keep while she looks
  const keepGlow = new THREE.Mesh(
    new THREE.CircleGeometry(0.55, 24),
    new THREE.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0, depthWrite: false })
  );
  keepGlow.userData.live = true;
  S.world(keepGlow);
  const keepHalo = new THREE.Mesh(
    new THREE.CircleGeometry(1.2, 28),
    new THREE.MeshBasicMaterial({ color: '#ffe7b0', transparent: true, opacity: 0, depthWrite: false })
  );
  keepHalo.userData.live = true;
  S.world(keepHalo);
  let dir = [0, -1]; // which way she looks: towards the castle (found when she gets to the top)
  const look = {
    cinema: true,
    look: [wx, wz - 1.2],
    rate: 0.7,
    shot: {
      span: 12,
      tall: 9,
      rise: 0.03,
      riseTall: 0.05,
      ly: 2.3,
      fy: 1,
      min: 3,
      yaw: 0,
      fx: 1,
      fz: 1,
      lag: 1,
      dof: 0.15,
      range: 8
    },
    step() {}
  };
  // (the camera glides round from the hug to the look out at the sky while they walk to their places, and only then do the
  // stars begin: Oscar, 2026-12-17, "the camera instantly moves to show the sky ... a smooth movement of the camera would be
  // preferred". LEAD: how much longer than before that takes)
  const LEAD = 2.2;
  let t = -1,
    running = false,
    goals = null,
    lineAt = null,
    shown = 0,
    after = null,
    comet = null;
  // the shooting star (Oscar, 2026-11-30): the star at her mama's horn comes loose and falls away south, towards the beach,
  // over the gap in the bridge. That is where to go next, and why the baby dares the leap. A bright star with a tail of
  // little lights behind it, and a glow where it comes down far off
  const lightM = c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false });
  const head = card(
    sunPts(0.42, 5).map(([a, b], i) => [a * (i % 2 ? 0.4 : 1), b * (i % 2 ? 0.4 : 1)]),
    0.01,
    lightM('#fffbe6')
  );
  head.userData.live = true;
  head.visible = false;
  S.world(head);
  const tail = Array.from({ length: 22 }, (_, i) => {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.16 * (1 - i / 24), 8, 6),
      lightM(i % 3 ? '#ffe9a8' : '#fff6d0')
    );
    m.userData.live = true;
    m.visible = false;
    S.world(m);
    return m;
  });
  const landGlow = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), lightM('#fff1b8'));
  landGlow.userData.live = true;
  landGlow.visible = false;
  S.world(landGlow);
  const trail = [];
  // the way to the beach from up here, in the world's measure: the bridge over the gap lies south-west of the mountain
  const [bx, bz] = S.at([-0.5, 23.5]),
    south = (() => {
      const dx = bx - wx,
        dz = bz - wz,
        L = Math.hypot(dx, dz) || 1;
      return [dx / L, dz / L];
    })();
  const sisOwner = {};
  // (where the line may stand, as [forward, sideways] from just ahead of the top's middle: the nearest first)
  const CANDS = [];
  for (const f of [0.35, 0.05, 0.65, -0.25, 0.95, -0.55])
    for (const s of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2]) CANDS.push([f, s]);
  CANDS.sort((a, b) => Math.hypot(a[0] - 0.35, a[1]) - Math.hypot(b[0] - 0.35, b[1]));
  const place = (d, walk, swap) => {
    // the three side by side across the way they look: the baby in the middle, a girl at each side (walk: they walk there;
    // swap: her sister on her right, not her left)
    const G = swap ? -0.75 : 0.75;
    const px = -d[1],
      pz = d[0],
      u = S.uni,
      z = S.zus(),
      them = [girl, u && !u.away ? u : null, z && z.out ? z : null],
      K = [G, 0, -G];
    // where the line stands: near the top's middle, but on the top, clear of the nest, and (walking) not through it
    // (a line through the middle ran through the nest, and one of them stood in it)
    const [nx, nz] = avoid ? S.at(avoid) : [1e9, 1e9],
      clear = (x, z, r) => Math.hypot(x - nx, z - nz) >= r,
      segClear = (ax, az, bx, bz) => {
        for (let i = 0; i <= 10; i++) if (!clear(ax + ((bx - ax) * i) / 10, az + ((bz - az) * i) / 10, 0.62)) return false;
        return true;
      };
    let at = null;
    // (first as wide apart as they like and walking round the nest; then a little closer together, and closer to it)
    for (const [w, r, strict] of [
      [1, 0.9, true],
      [1, 0.9, false],
      [0.8, 0.8, false],
      [0.65, 0.72, false]
    ])
      for (const [f, s] of CANDS) {
        if (at) break;
        const fn = k => [wx + d[0] * f + px * (k * w + s), wz + d[1] * f + pz * (k * w + s)];
        const ok = K.every((k, i) => {
          const [x, zz] = fn(k);
          if (!on(x, zz) || !on(x + d[0] * 0.2, zz + d[1] * 0.2) || !on(x - d[0] * 0.2, zz - d[1] * 0.2)) return false;
          if (!clear(x, zz, r)) return false;
          const f2 = them[i];
          return !strict || !walk || !f2 || segClear(f2.x, f2.z, x, zz);
        });
        if (ok) {
          at = fn;
          lineAt = [f, s, w, r];
        }
      }
    if (!at) lineAt = null;
    at = at || (k => [wx + d[0] * 0.35 + px * k, wz + d[1] * 0.35 + pz * k]);
    if (walk) {
      goals = [
        [girl, at(G)],
        [u && !u.away ? u : null, at(0)],
        [z && z.out ? z : null, at(-G)]
      ].filter(g => g[0]);
      return;
    }
    goals = null;
    [girl.x, girl.z] = at(G);
    if (u && !u.away) {
      u.busy = true;
      [u.x, u.z] = at(0);
    }
    if (z && z.out) {
      [z.x, z.z] = at(-G);
      z.walking = false;
    }
  };
  const done = () => {
    t = -1;
    running = false;
    goals = null;
    sky.visible = false;
    keepGlow.material.opacity = keepHalo.material.opacity = 0;
    for (const l of lines) {
      sky.remove(l.m);
      l.m.geometry.dispose();
    }
    lines.length = 0;
    for (const b of big) b.on = 0;
    head.visible = false;
    tail.forEach(m => {
      m.visible = false;
    });
    landGlow.visible = false;
    comet = null;
    const u = S.uni;
    if (u) u.busy = false;
    S.stopPlay();
    S.shared.sawStars = true;
    const z = S.zus();
    if (z && z.owner === sisOwner) {
      z.out = false;
      z.owner = null;
    }
    const a = after;
    after = null;
    if (a) a();
  };
  return {
    state: () => ({ going: running, line: lineAt, t: +t.toFixed(1), shown, stars: big.filter(b => b.on).length, comet: !!comet }),
    /** the hatching is over (hatch.js): from right here, the stars; `then` when it is all done */
    start(then) {
      if (running) return;
      after = then;
      running = true;
      t = -LEAD;
      shown++;
      sfx.chime();
      // look out towards the castle: the camera behind them, the picture in the sky over the castle, a glow at its keep
      const k = S.shared.keepAt;
      if (k) {
        const dx = k[0] - wx,
          dz = k[1] - wz,
          L = Math.hypot(dx, dz) || 1;
        dir = [dx / L, dz / L];
        keepGlow.position.set(k[0] - dir[0] * 1.2, k[2] - 1.0, k[1] - dir[1] * 1.2);
        keepHalo.position.set(k[0] - dir[0] * 1.3, k[2] - 0.6, k[1] - dir[1] * 1.3);
      }
      const yaw = Math.atan2(-dir[0], -dir[1]);
      look.shot.yaw = yaw;
      look.shot.ly = 2.3;
      look.shot.span = 12;
      look.shot.rise = 0.03;
      look.look = [wx + dir[0] * 1.2, wz + dir[1] * 1.2];
      keepGlow.rotation.y = keepHalo.rotation.y = yaw;
      // (the picture higher, and the camera looks further up: the horn touched the top, the hooves the castle's tower. Oscar)
      sky.position.set(ax + dir[0] * 9.5, ay + 4.1, az + dir[1] * 9.5);
      sky.rotation.y = yaw;
      S.play(look);
      sky.visible = true;
      place(dir, true);
    },
    step({ dt, time }) {
      if (!running) return;
      const was = t;
      t += dt;
      const u = S.uni,
        z = S.zus(),
        them = [girl, u && !u.away ? u : null, z && z.out ? z : null].filter(Boolean);
      for (const f of them) {
        f.view = 'back';
        f.poseName = null;
        f.walking = false;
      }
      // (walking to their places side by side while the camera turns)
      if (goals) {
        let left = 0;
        for (const [f, [gx, gz]] of goals) {
          const dx = gx - f.x,
            dz = gz - f.z,
            d = Math.hypot(dx, dz);
          if (d < 0.04) continue;
          left++;
          const st = Math.min(d, 1.6 * dt);
          f.x += (dx / d) * st;
          f.z += (dz / d) * st;
          if (f === u) u.strolling = true;
          else f.walking = true;
          if (Math.abs(dx) > 0.02) {
            f.face = Math.sign(dx);
            f.view = 'side';
          }
        }
        if (!left) {
          goals = null;
          // (in their places, apart: no longer against the baby's card as in the hug, hatch.js)
          girl.with = null;
          if (z) z.with = null;
        }
      }
      if (u && !u.away && !goals) u.strolling = false;
      dustMat.opacity = Math.max(0, Math.min(0.9, t / 2)) * (0.7 + Math.sin(time * 2) * 0.2);
      keepGlow.material.opacity = keepHalo.material.opacity = 0; // (no light on the castle: Oscar, 2026-11-30 "dont do that")
      // star by star, a note each, a line running from the last
      big.forEach((b, i) => {
        const at = 2.4 + i * 0.5;
        if (was < at && t >= at) {
          b.on = 1;
          sfx.note(NOTES[i]);
          if (i > 0) lineTo(big[i - 1], b);
        }
        const want = b.on ? 1 : 0.18;
        b.s.material.opacity += (want - b.s.material.opacity) * Math.min(1, dt * 5);
        b.glow.material.opacity +=
          ((b.on ? 0.3 + Math.sin(time * 3 + i) * 0.08 : 0) - b.glow.material.opacity) * Math.min(1, dt * 4);
        b.g.scale.setScalar(b.on ? 1.2 : 1);
      });
      // the last line, back to the first star, on a beat and a note of its own (Oscar: one sound made two lines appear, it looked buggy)
      {
        const at = 2.4 + big.length * 0.5;
        if (was < at && t >= at) {
          lineTo(big[big.length - 1], big[0]);
          sfx.note(NOTES[0] * 2);
        }
      }
      // everything after the outline waits for it: the last line closes at 2.4 + n * .5 (23 stars: 13.9 s), so mama's drawing
      // only glows in once the whole outline is there (Oscar, 2026-11-30: it "already appears before the entire outline is drawn")
      const D = Math.max(0, 2.4 + big.length * 0.5 + 1.0 - 12.4),
        T = t - D,
        wasT = was - D;
      for (const l of lines) {
        l.t = Math.min(1, l.t + dt * 2.4);
        l.m.material.opacity = 0.8;
        l.m.scale.x = Math.max(0.001, l.L * l.t);
        l.m.position.set(
          l.a.x + (Math.cos(l.m.rotation.z) * l.L * l.t) / 2,
          l.a.y + (Math.sin(l.m.rotation.z) * l.L * l.t) / 2,
          0.01
        );
      }
      alive.material.opacity = T > 12.4 ? Math.min(0.36, (T - 12.4) / 2.5) : 0; // (and then it is plainly a unicorn)
      if (u && !u.away)
        [13.4, 14.3].forEach((at, i) => {
          if (wasT < at && T >= at) {
            u.hopV = 2.2 + i * 0.5;
            sfx.neigh();
          }
        }); // her baby sees her mama, and hops
      // the star at her horn twinkles harder and harder ...
      const hornStar = big[0];
      if (T > 15.6 && T < 17.4) {
        const k = (T - 15.6) / 1.8;
        hornStar.g.scale.setScalar(1.2 + k * 0.9 + Math.sin(time * 18) * 0.2 * k);
        if (Math.floor(T * 4) !== Math.floor(wasT * 4)) sfx.note(NOTES[0] * (1 + k));
      }
      // ... comes loose, and shoots away up over our heads
      if (wasT < 17.4 && T >= 17.4) {
        hornStar.g.visible = false;
        const p = hornStar.g.getWorldPosition(new THREE.Vector3());
        sfx.whoosh();
        sfx.chime();
        comet = {
          t: 0,
          pts: [
            [p.x, p.y, p.z],
            [p.x - dir[0] * 3, p.y + 1.5, p.z - dir[1] * 3],
            [wx - dir[0] * 9, ay + 9, wz - dir[1] * 9]
          ],
          secs: 1.1
        };
        head.visible = true;
      }
      // a cut: we turn round, south, over the meadow to where the beach lies; the star falls out of the sky and comes down far off, past the gap
      if (wasT < 18.8 && T >= 18.8) {
        const d = south,
          yaw = Math.atan2(-d[0], -d[1]);
        look.shot.yaw = yaw;
        look.shot.ly = 0.3;
        look.shot.span = 15;
        look.shot.rise = 0.14;
        look.look = [wx + d[0] * 3.5, wz + d[1] * 3.5];
        S.cut('film: back to them on the top');
        place(d, false, true); // (her sister at the end towards the wall she climbs down after: she walked through them)
        const far = [bx, 0.6, bz];
        comet = {
          t: 0,
          pts: [
            [wx + d[0] * 1 - d[1] * 3, ay + 9, wz + d[1] * 1 + d[0] * 3],
            [wx + d[0] * 9, ay + 5, wz + d[1] * 9],
            [wx + d[0] * 20, ay + 1.6, wz + d[1] * 20],
            far
          ],
          secs: 2.6,
          land: far
        };
        trail.length = 0;
        head.visible = true;
        sfx.whoosh();
      }
      if (comet) {
        comet.t += dt;
        const k = Math.min(1, comet.t / comet.secs),
          q = along(comet.pts, k);
        head.position.set(...q);
        head.rotation.y = look.shot.yaw;
        head.material.opacity = 1;
        head.scale.setScalar(1 + Math.sin(time * 20) * 0.15);
        trail.unshift(q);
        trail.length = Math.min(trail.length, tail.length);
        tail.forEach((m, i) => {
          const p = trail[i];
          m.visible = !!p;
          if (p) {
            m.position.set(...p);
            m.material.opacity = 0.85 * (1 - i / tail.length);
          }
        });
        if (Math.floor(comet.t * 10) !== Math.floor((comet.t - dt) * 10))
          S.confetti(q[0], q[1], q[2], ['#fff6d0', '#ffe9a8', '#fbf5ea'], 2, S.starGeo, 0.5);
        if (k >= 1) {
          if (comet.land) {
            landGlow.visible = true;
            landGlow.position.set(...comet.land);
            landGlow.userData.t = 0;
            sfx.chime();
          }
          head.visible = false;
          tail.forEach(m => {
            m.visible = false;
          });
          comet = null;
        }
      }
      if (landGlow.visible) {
        const g = (landGlow.userData.t = (landGlow.userData.t || 0) + dt);
        landGlow.scale.setScalar(0.3 + g * 0.5);
        landGlow.material.opacity = Math.max(0, 0.85 - g * 0.35) * (0.8 + Math.sin(time * 6) * 0.2);
      }
      // there! the baby whinnies and hops that way, and the girls with her
      if (u && !u.away)
        [21.8, 22.6, 23.4].forEach((at, i) => {
          if (wasT < at && T >= at) {
            u.hopV = 2.6;
            if (i !== 1) sfx.neigh();
          }
        });
      if (wasT < 22.2 && T >= 22.2) {
        girl.hopV = 2;
        if (z && z.out) z.hopV = 2.2;
      }
      // and morning comes, as the film closes (Oscar, 2026-11-30: "after this movie thingy make it day again automatically")
      if (wasT < 24.2 && T >= 24.2) S.morning();
      if (T > 26.4) done();
    }
  };
}
