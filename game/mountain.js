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
//              the castle's tower will draw at the end). Her baby hops and hops.
//              Since 2026-12-22 (Oscar, the lost star): one star is missing, the tip of her horn. The horn's two lines stop
//              short of it, and the empty spot blinks. Mama shows faintly in her stars, bows her head to her baby, and a
//              little light leaves her, flies over the girls and all the way south into the beach's lighthouse, which
//              begins to shine and turn: that is where to go. (No thought bubble after it: Oscar, 2026-12-24, "we already
//              know or get an idea of where we should go to")
import { THREE, card, sunPts, PAPER } from './kit.js';
import { cutout, FIGS } from './figures.js';
import { UNICORN_STARS as DOTS, STAR_NOTES as NOTES } from './constellation.js';
import { along } from './witchfly.js';
import { glowTex } from './beach.js';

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
    return { g, s, glow, x, y, x0: x, y0: y, on: 0 };
  });
  // the empty spot at the tip of her horn: a star's outline, dark, and blinking
  const gap = new THREE.Group();
  gap.position.set(big[0].x, big[0].y, 0.02);
  gap.visible = false;
  big[0].g.visible = false;
  sky.add(gap);
  const gapM = lit('#fff6d0'),
    gapFill = lit('#ffe9a8'),
    five = Array.from({ length: 10 }, (_, i) => {
      const a = Math.PI / 2 + (i * Math.PI) / 5,
        q = i % 2 ? 0.13 : 0.24;
      return [Math.cos(a) * q, Math.sin(a) * q];
    });
  five.forEach(([ax, ay], i) => {
    const [bx, by] = five[(i + 1) % 10],
      m = new THREE.Mesh(new THREE.PlaneGeometry(Math.hypot(bx - ax, by - ay) + 0.02, 0.03), gapM);
    m.position.set((ax + bx) / 2, (ay + by) / 2, 0);
    m.rotation.z = Math.atan2(by - ay, bx - ax);
    gap.add(m);
  });
  gap.add(new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(five.map(p => new THREE.Vector2(...p)))), gapFill));
  const lines = [];
  // (`part`: how far along it stops, the horn's two lines short of the missing star)
  const lineTo = (a, b, part = 1) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.04), lit('#ffe9a8'));
    sky.add(m);
    lines.push({ m, a, b, part, t: 0 });
  };
  // she bows her head: whatever lies along her neck and head turns about the foot of her neck, the further up the more
  // (k: 0 up, 1 down). In the picture's own measure, where she looks left
  const NECK = pos([196, 160]),
    CROWN = pos([238, 84]),
    NL = Math.hypot(CROWN[0] - NECK[0], CROWN[1] - NECK[1]),
    NU = [(CROWN[0] - NECK[0]) / NL, (CROWN[1] - NECK[1]) / NL];
  const bowed = (x, y, k) => {
    const dx = x - NECK[0],
      dy = y - NECK[1],
      w = Math.max(0, Math.min(1, (dx * NU[0] + dy * NU[1]) / (NL * 0.7))),
      a = k * 0.5 * w * w * (3 - 2 * w),
      c = Math.cos(a),
      s = Math.sin(a);
    return [NECK[0] + dx * c - dy * s, NECK[1] + dx * s + dy * c];
  };
  // when the last star is lit, her mama's own drawing glows in faintly inside the stars (as on the castle's tower)
  const tex = new THREE.CanvasTexture(cutout(FIGS.grown.w, FIGS.grown.h, c => FIGS.grown.draw(c, 0), PAPER, 1));
  tex.colorSpace = THREE.SRGBColorSpace;
  const alive = new THREE.Mesh(
    new THREE.PlaneGeometry(FIGS.grown.w * PX, FIGS.grown.h * PX * SQ, 28, 28),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false })
  );
  // (mirrored in its own points, so that bowed() can bend it with the stars)
  alive.geometry.scale(-1, 1, 1);
  alive.material.side = THREE.DoubleSide;
  const rest = alive.geometry.attributes.position.array.slice();
  let bowNow = 0;
  const bow = k => {
    if (k === bowNow) return;
    bowNow = k;
    const p = alive.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) p.setXY(i, ...bowed(rest[i * 3], rest[i * 3 + 1], k));
    p.needsUpdate = true;
    for (const b of big) {
      [b.x, b.y] = bowed(b.x0, b.y0, k);
      b.g.position.set(b.x, b.y, 0);
    }
    gap.position.set(big[0].x, big[0].y, 0.02);
  };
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
    closing = false,
    goals = null,
    lineAt = null,
    shown = 0,
    after = null,
    comet = null;
  // the little light that leaves her (Oscar, 2026-12-22: "she sends a light to the lighthouse which gives us a purpose to go
  // to the beach"): small, round and soft, with a tail of lights behind it, not a star: the star is what is missing
  // (soft glows, not balls: Oscar, 2026-12-24, "the flashing of the lighthouse looks kind of weird")
  const soft = (col, size) => {
      const m = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowTex(),
          color: col,
          transparent: true,
          opacity: 0,
          depthWrite: false,
          fog: false,
          blending: THREE.AdditiveBlending
        })
      );
      m.userData.live = true;
      m.userData.size = size;
      m.visible = false;
      S.world(m);
      return m;
    },
    head = soft('#fff3cf', 1.5),
    // the tail: a soft streak, and sparks that drift out of it
    tail = Array.from({ length: 34 }, (_, i) =>
      i % 3 === 2 ? soft('#ffffff', 0.2) : soft('#ffdf9a', 1.0 * (1 - i / 36))
    );
  // the way south to the lighthouse from up here, in the world's measure (lighthouse.js puts it in shared; the beach is
  // built after the meadow, so it is asked for when the film plays)
  let lampAt = null,
    south = [0, 1];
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
        for (let i = 0; i <= 10; i++)
          if (!clear(ax + ((bx - ax) * i) / 10, az + ((bz - az) * i) / 10, 0.62)) return false;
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
    closing = false;
    goals = null;
    sky.visible = false;
    keepGlow.material.opacity = keepHalo.material.opacity = 0;
    for (const l of lines) {
      sky.remove(l.m);
      l.m.geometry.dispose();
    }
    lines.length = 0;
    for (const b of big) b.on = 0;
    bow(0);
    gap.visible = false;
    if (S.shared.light) S.shared.light.call(false);
    head.visible = false;
    tail.forEach(m => {
      m.visible = false;
    });
    comet = null;
    const u = S.uni;
    if (u) u.busy = false;
    S.stopPlay();
    S.shared.sawStars = true;
    // (from now on the star is lost, and the lighthouse calls)
    if (!S.gear.star) S.starTo('sent');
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
    state: () => ({
      going: running,
      line: lineAt,
      t: +t.toFixed(1),
      shown,
      stars: big.filter(b => b.on).length,
      comet: !!comet
    }),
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
      lampAt = S.shared.light ? S.shared.light.at : [wx - 10, 5, wz + 50];
      {
        const dx = lampAt[0] - wx,
          dz = lampAt[2] - wz,
          L = Math.hypot(dx, dz) || 1;
        south = [dx / L, dz / L];
      }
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
      // (low enough that they stay in the picture under her: she looks at her baby)
      look.shot.ly = 1.95;
      look.shot.span = 14;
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
    /** (for tests) on to `to` seconds in at once */
    seek(to) {
      while (running && t < to) this.step({ dt: 0.1, time: t });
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
        // (from the front of the horn's foot all the way round to its back. Her horn's tip never lights: that star is gone)
        const at = 2.4 + (i - 1) * 0.5;
        if (i && was < at && t >= at) {
          b.on = 1;
          sfx.note(NOTES[i]);
          if (i > 1) lineTo(big[i - 1], b);
        }
        const want = b.on ? 1 : 0.18;
        b.s.material.opacity += (want - b.s.material.opacity) * Math.min(1, dt * 5);
        b.glow.material.opacity +=
          ((b.on ? 0.3 + Math.sin(time * 3 + i) * 0.08 : 0) - b.glow.material.opacity) * Math.min(1, dt * 4);
        b.g.scale.setScalar(b.on ? 1.2 : 1);
      });
      // the horn's two lines, one from each side of its foot, and both stop short: there should be a star there
      [1, big.length - 1].forEach((i, j) => {
        const at = 2.4 + (big.length - 1 + j) * 0.5;
        if (was < at && t >= at) {
          lineTo(big[i], big[0], 0.62);
          sfx.note(NOTES[i] * (j ? 1.5 : 1.33));
        }
      });
      gap.visible = t > 2.4 + big.length * 0.5;
      {
        const k = 0.5 + 0.5 * Math.sin(time * 6);
        gapM.opacity = 0.35 + 0.6 * k;
        gapFill.opacity = 0.32 * k;
      }
      // everything after the outline waits for it: the last line closes at 2.4 + n * .5 (23 stars: 13.9 s), so mama's drawing
      // only glows in once the whole outline is there (Oscar, 2026-11-30: it "already appears before the entire outline is drawn")
      const D = Math.max(0, 2.4 + big.length * 0.5 + 0.7 - 12.4),
        T = t - D,
        wasT = was - D;
      for (const l of lines) {
        l.t = Math.min(1, l.t + dt * 2.4);
        l.m.material.opacity = 0.8;
        const dx = (l.b.x - l.a.x) * l.part * l.t,
          dy = (l.b.y - l.a.y) * l.part * l.t;
        l.m.rotation.z = Math.atan2(dy, dx);
        l.m.scale.x = Math.max(0.001, Math.hypot(dx, dy));
        l.m.position.set(l.a.x + dx / 2, l.a.y + dy / 2, 0.01);
      }
      alive.material.opacity = T > 12.4 ? Math.min(0.5, (T - 12.4) / 2.2) : 0; // (and then it is plainly a unicorn)
      if (u && !u.away)
        [13.4, 14.3].forEach((at, i) => {
          if (wasT < at && T >= at) {
            u.hopV = 2.2 + i * 0.5;
            sfx.neigh();
          }
        }); // her baby sees her mama, and hops
      // she looks at her baby and bows her head, deep and slowly
      {
        const e = k => {
          k = Math.max(0, Math.min(1, k));
          return k * k * (3 - 2 * k);
        };
        bow(e((T - 15.1) / 1.3) - e((T - 17.7) / 1.0));
      }
      // a little light gathers at her nose ...
      if (T > 16.1 && T < 17.4) {
        const [nx, ny] = bowed(...pos([268, 124]), bowNow),
          k = (T - 16.1) / 1.3,
          p = sky.localToWorld(new THREE.Vector3(nx, ny, 0.1));
        head.visible = true;
        head.position.copy(p);
        head.material.opacity = Math.min(1, k * 1.6);
        head.scale.setScalar(head.userData.size * (0.3 + k * 0.7 + Math.sin(time * 5) * 0.08 * k));
        if (wasT < 16.1 || Math.floor(T * 3) !== Math.floor(wasT * 3))
          sfx.note(NOTES[5] * (1 + Math.floor((T - 16.1) * 3) * 0.25));
      }
      // ... and leaves her, up and away over our heads
      if (wasT < 17.4 && T >= 17.4) {
        const p = head.position;
        sfx.whoosh();
        sfx.chime();
        comet = {
          t: 0,
          pts: [
            [p.x, p.y, p.z],
            [p.x - dir[0] * 3, p.y + 1.5, p.z - dir[1] * 3],
            [wx - dir[0] * 9, ay + 9, wz - dir[1] * 9]
          ],
          secs: 1.3
        };
        head.visible = true;
      }
      // a cut: we turn round, south, over the meadow to the beach. The light flies over them, and we go along with it, all
      // the way down to the lighthouse
      const d = south,
        yawS = Math.atan2(-d[0], -d[1]);
      if (wasT < 18.8 && T >= 18.8) {
        look.shot = { ...look.shot, yaw: yawS, ly: 0.3, fy: 1, span: 15, rise: 0.14 };
        look.look = [wx + d[0] * 3.5, wz + d[1] * 3.5];
        look.rate = 0.7;
        S.cut('film: back to them on the top');
        place(d, false, true); // (her sister at the end towards the wall she climbs down after: she walked through them)
        const D2 = Math.hypot(lampAt[0] - wx, lampAt[2] - wz),
          mid = k => [wx + d[0] * D2 * k, wz + d[1] * D2 * k];
        comet = {
          t: 0,
          pts: [
            [wx + d[0] * 1 - d[1] * 3, ay + 9, wz + d[1] * 1 + d[0] * 3],
            [mid(0.14)[0], ay + 4.5, mid(0.14)[1]],
            [mid(0.5)[0], ay * 0.6 + 6, mid(0.5)[1]],
            // (in level at the lamp from our side of it, between the roof and the rail, never through the roof)
            [mid(0.88)[0], lampAt[1] + 1.6, mid(0.88)[1]],
            [lampAt[0] - d[0] * 1.6, lampAt[1] + 0.12, lampAt[2] - d[1] * 1.6],
            [...lampAt]
          ],
          secs: 5.2,
          land: [...lampAt],
          follow: true
        };
        head.visible = true;
        sfx.whoosh();
      }
      if (comet && comet.follow && comet.t > 1.1) {
        // (along with it, and a little ahead at the end: the tower stands in the middle when it gets there)
        const k = Math.min(1, comet.t / comet.secs),
          q = along(comet.pts, Math.min(1, k + 0.08));
        look.look = [q[0], q[2]];
        look.rate = 1.4;
        look.shot = { ...look.shot, fy: 0, ly: q[1] - 1.6 * k - 0.4, span: 15 + 3 * k, rise: 0.2, dof: 0 };
      }
      // it is in: the lamp warms up and its light begins to turn, slowly, once round ... and back to them
      if (wasT < 29.4 && T >= 29.4)
        S.dip(() => {
          look.shot = { ...look.shot, yaw: yawS, fy: 1, ly: 0.75, span: 9.5, rise: 0.1, dof: 0.15 };
          look.look = [wx + d[0] * 0.8, wz + d[1] * 0.8];
          look.rate = 0.7;
          S.cut('film: back to them on the top');
        }, 0.6);
      if (comet) {
        comet.t += dt;
        const k = Math.min(1, comet.t / comet.secs),
          q = along(comet.pts, k);
        // (small where it passes close by the camera, or it fills the picture; and it sinks into the lamp, growing smaller)
        const [ex, ez, ey] = S.camAt(),
          near = p => Math.min(1, Math.hypot(p[0] - ex, p[1] - ey, p[2] - ez) / 11),
          sink = comet.land ? 1 - 0.55 * Math.max(0, (k - 0.9) / 0.1) : 1;
        head.position.set(...q);
        head.material.opacity = 1;
        head.scale.setScalar(head.userData.size * (1 + Math.sin(time * 7) * 0.06) * near(q) * sink);
        tail.forEach((m, i) => {
          const back = comet.t - (i + 1) * 0.022,
            spark = i % 3 === 2;
          m.visible = back > 0;
          if (!m.visible) return;
          const p = along(comet.pts, Math.min(1, back / comet.secs)),
            o = spark ? i * 0.014 : 0;
          m.position.set(p[0] + Math.sin(i * 7.3) * o, p[1] + Math.sin(i * 4.1) * o - o * 0.6, p[2] + Math.cos(i * 5.7) * o);
          m.scale.setScalar(m.userData.size * near(p) * sink);
          m.material.opacity =
            (1 - i / tail.length) * (spark ? 0.9 * Math.abs(Math.sin(time * 6 + i * 2.1)) : 0.4) * near(p);
        });
        if (k >= 1) {
          if (comet.land) {
            sfx.chime();
            if (S.shared.light) S.shared.light.call(true);
          }
          head.visible = false;
          tail.forEach(m => {
            m.visible = false;
          });
          comet = null;
        }
      }
      // there! the baby whinnies and hops that way, and the girls hop too
      if (u && !u.away)
        [31.2, 32.0].forEach((at, i) => {
          if (wasT < at && T >= at) {
            u.hopV = 2.4;
            if (!i) sfx.neigh();
          }
        });
      if (wasT < 32.8 && T >= 32.8) {
        girl.hopV = 2;
        if (z && z.out) z.hopV = 2.2;
      }
      // and morning comes, as the film closes (Oscar, 2026-11-30: "after this movie thingy make it day again automatically")
      if (wasT < 34.2 && T >= 34.2) S.morning();
      if (T > 36.2 && !closing) {
        // (the camera has to come all the way round again: in the dark)
        closing = true;
        S.dip(() => {
          done();
          S.cut('film: over');
        }, 0.5);
      }
    }
  };
}
