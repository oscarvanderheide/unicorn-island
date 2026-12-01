// Two quiet hints on the meadow of where the story goes next (Oscar, 2026-11-29: "add like a mountain thing we can climb
// (perhaps where the waterfall is as well) ... and then the view changes to have camera low to the ground pointing to the
// sky so we see the girls and unicorns back and then in the sky we see a constellation lighting up one star at a time. and
// thats it. and since meadow is close to the castle and there is a path to the east allready, we should have the unicorn
// shown the thinking bubble with the wings"):
//   summit     at the top of the waterfall's mountain, in the evening (Oscar: "dont [start it by itself] ... let the icon to
//              change to night draw our attention": by day the sky button wiggles while she is up there): she and her
//              unicorn stand side by side with their backs to us, the camera low behind them looking out east over the sea at
//              the castle far off, a warm light in its window (Oscar: "can we somehow make the castle also visible?"), and
//              star by star a picture lights up in the sky above it, with a note each: a big unicorn (the very same one the stars on
//              the castle's tower will draw at the end). Her baby hops and hops, and from then on it is restless to go east
//   wish       at the meadow's east end, where the path goes on towards the castle, a lookout of planks out over the water
//              with a bench on it: while she has no wings yet and stands (or sits) on it, her baby looks out east and its thought
//              bubble of wings stays up for as long as she is there (Oscar: it was too short to see)
import { THREE, card, sunPts, PAPER } from './kit.js';
import { cutout, FIGS } from './figures.js';
import { bubbleOver, THOUGHTS } from './bubble.js';
import { UNICORN_STARS as DOTS, STAR_NOTES as NOTES } from './constellation.js';
import { along } from './witchfly.js';

/** the top of the mountain: `on(x, z)` says whether a spot (the world's measure) is on its top; at: its middle, [x, y, z] in the set's measure */
export function summit(S, on, at) {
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
  let t = -1,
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
  const place = d => {
    // the three side by side across the way they look: the baby in the middle, a girl at each side
    const px = -d[1],
      pz = d[0],
      u = S.uni,
      z = S.zus(),
      at = k => [wx + d[0] * 0.35 + px * k, wz + d[1] * 0.35 + pz * k];
    [girl.x, girl.z] = at(0.75);
    if (u && !u.away) {
      u.busy = true;
      [u.x, u.z] = at(0);
    }
    if (z && z.out) {
      [z.x, z.z] = at(-0.75);
      z.walking = false;
    }
  };
  const done = () => {
    t = -1;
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
    state: () => ({ on: t >= 0, t: +t.toFixed(1), shown, stars: big.filter(b => b.on).length, comet: !!comet }),
    /** the hatching is over (hatch.js): from right here, the stars; `then` when it is all done */
    start(then) {
      if (t >= 0) return;
      after = then;
      t = 0;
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
      S.cut();
      sky.visible = true;
      place(dir);
    },
    step({ dt, time }) {
      if (t < 0) return;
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
      if (u && !u.away) u.strolling = false;
      dustMat.opacity = Math.min(0.9, t / 2) * (0.7 + Math.sin(time * 2) * 0.2);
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
        S.cut();
        place(d);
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

/** at the meadow's east end (`east(x, z)`: is this spot there?), while she has no wings: her baby looks east and thinks of wings */
export function wingWish(S, east, sitting = () => false) {
  const think = bubbleOver(S, 'gedachte-vleugels-oost', THOUGHTS.vleugels, 0, 1.25);
  let shown = 0,
    there = false,
    fidget = 2;
  return {
    state: () => ({ shown, on: think.on(), there }),
    step({ dt }) {
      think.step(dt);
      const u = S.uni,
        girl = S.girl,
        ok =
          u &&
          !u.away &&
          !u.busy &&
          !S.gear.wings &&
          S.gear.sawMama &&
          S.quest.stage === 'baby' &&
          (!S.playing() || sitting()); // (only once she has seen her mama fly to the castle: before that, wings mean nothing yet. Oscar, 2026-11-30)
      // after the stars on the mountain: restless, now and then a hop and a look east (while it is with her)
      if (ok && !there) {
        fidget -= dt;
        if (fidget <= 0) {
          fidget = 3 + Math.random() * 2.5;
          u.hopV = 1.9;
          u.face = 1;
          if (Math.random() < 0.5) S.sfx.neigh();
        }
      }
      const on = ok && east(girl.x, girl.z);
      if (on && !there) {
        shown++;
        u.face = 1;
        u.hopV = 2;
        S.sfx.neigh();
        think.show(1, u, null, -1);
      } // she steps onto the lookout: it looks east and thinks of wings
      if (on) {
        think.keep(0.6);
        u.face = 1;
      } // and goes on thinking of them while she stays
      there = on;
    }
  };
}
