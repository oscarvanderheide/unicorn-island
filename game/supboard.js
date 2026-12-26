// The paddle board in the lagoon. It lies ready off the sand by the diving jetty, with nothing on it: no oar (she is looking for one, a
// whole story long). A tap: she swims there, flops onto it on her belly (it rocks), and her baby unicorn hops onto the nose. Then she
// paddles with her two hands, one after the other, her feet waving behind her: a tap on the water and she goes there, a finger held
// down or the stick steers. A tap on the sand or a jetty: she paddles to the shore, hops off and walks on to it. A tap on the water
// right beside the board: she hops in there.
//   a tap on her or the board   it wobbles, and she holds on tight. Again before it lies still: over she goes, splash, and the baby
//                               looks where she went and jumps in after her
// It is a small real thing: every pull shoots it on and it glides until the next, it rocks as it starts and stops, and it
// goes round whatever stands or swims in the bay. Left alone it stays where it is, and drifts back once she is far off.
import { THREE, paper, slab, circlePts, whiteEdge, lerp, clamp, LATER } from './kit.js';
import { KID, SUPS, SUP_STROKE, SUP_REST, SUP_TIP, armColours } from './kids.js';
import { babyPose } from './figures.js';

const HALF = 1.2, // half its length
  WIDE = 0.27, // half its width
  DECK = 0.08, // its top above the water
  HER = -0.24, // where her shoulders are on it, and where the baby stands
  BABY = 0.68,
  SLANT = 0.75, // (how far its nose turns towards us or away: further, and the baby stood before her)
  TURN = 2.1,
  HOLD = 0.115, // how long each drawing of a pull is held
  PULL = 2.9, // how hard a pull shoots it on
  ROCK = 4.2, // how fast it rocks by itself (radians a second)
  CALM = 0.13,
  TAP = 1.1, // what a tap on her does to it
  OVER = 2.7, // and one more while it still rocks from that: always too much
  TOO_FAR = 0.4, // over she goes
  ease = k => k * k * (3 - 2 * k),
  Y = new THREE.Vector3(0, 1, 0);

/** half its width at `s` along it (-HALF the tail, HALF the nose) */
const wide = s => {
  const u = Math.abs(s) / HALF;
  return u >= 1 ? 0 : WIDE * (s > 0 ? Math.pow(1 - Math.pow(u, 2.6), 0.62) : Math.pow(1 - Math.pow(u, 5), 0.55));
};
/** its outline between two places along it, `k` times as wide */
const shape = (s0, s1, k = 1, n = 22) => {
  const near = [],
    far = [];
  for (let i = 0; i <= n; i++) {
    const s = s0 + ((s1 - s0) * i) / n,
      w = wide(s) * k;
    near.push([s, w]);
    if (w > 1e-3) far.unshift([s, -w]);
  }
  return [...near, ...far];
};

/** `o`: { x, z, a (the set's measure: where it lies, and which way: 0 its nose to the east, more is away from us), top (the water's),
 *  room(x, z) (how far a place of the set is inside the open water, below 0 outside it), shore(x, z) (how far from the sand),
 *  land(x, z) (is that sand or a jetty), others() (who is afloat: { x, z } in the world's measure), lets(mesh) (who may be tapped from
 *  it), splash(x, z, n, v, up), ripple(x, z) } */
export function supBoard(S, o) {
  const { girl, uni, sfx } = S,
    [ox, oz] = S.at([0, 0]),
    top = o.top;
  /* ---------------- the board: yellow card with a coral nose and tail, and a mat to stand on ---------------- */
  const g = new THREE.Group();
  g.userData.live = true;
  g.rotation.order = 'YXZ';
  S.root.add(g);
  const lay = (pts, y, d, col, edge = whiteEdge) => g.add(slab(pts, y, d, paper(col), edge));
  lay(shape(-HALF, HALF), DECK, 0.09, '#f2c65c', paper('#fbf5ea'));
  lay(shape(HALF - 0.42, HALF - 0.02, 0.94), DECK + 0.008, 0.008, '#e8836b');
  lay(shape(HALF - 0.56, HALF - 0.49, 0.94, 2), DECK + 0.008, 0.008, '#fbf5ea');
  lay(shape(-HALF + 0.02, -HALF + 0.22, 0.92), DECK + 0.008, 0.008, '#e8836b');
  lay(shape(-0.88, 0.2, 0.74, 8), DECK + 0.01, 0.01, '#5aa9b8');
  S.glue(g);
  /* ---------------- her near arm, over the edge and down into the water: a card of its own, as long as it has to be ---------------- */
  const pill = (r0, r1, len) => {
      const n = 9,
        pts = [];
      for (let i = 0; i <= n; i++) pts.push([Math.cos((i / n) * Math.PI) * r0, Math.sin((i / n) * Math.PI) * r0]);
      for (let i = 0; i <= n; i++)
        pts.push([-Math.cos((i / n) * Math.PI) * r1, -len - Math.sin((i / n) * Math.PI) * r1]);
      return new THREE.ShapeGeometry(new THREE.Shape(pts.map(q => new THREE.Vector2(...q))));
    },
    LONG = 0.3, // (as it is cut)
    arm = new THREE.Group(),
    rim = new THREE.Mesh(pill(0.046, 0.053, LONG), paper('#ddd3bf')),
    skin = new THREE.Mesh(pill(0.033, 0.04, LONG)),
    hand = new THREE.Mesh(
      new THREE.ShapeGeometry(new THREE.Shape(circlePts(0.04, 5, 14).map(q => new THREE.Vector2(...q))))
    ),
    cuff = new THREE.Mesh(pill(0.044, 0.042, 0.075));
  [rim, skin, cuff, hand].forEach((m, i) => (m.position.z = i * 0.008));
  arm.add(rim, skin, cuff, hand);
  arm.userData.live = arm.userData.walkIn = true;
  arm.visible = false;
  S.root.add(arm);

  let x = o.x,
    z = o.z,
    a = o.a, // (between -SLANT and pi + SLANT, never past those: it always turns by way of "away from us")
    v = 0,
    side = 0, // (how fast it slips to its side, when she goes straight up or down the picture)
    mode = null, // on | ride | fall | off
    t = 0,
    ph = -1, // (how far into a pull; below 0 she stands still)
    was = 0,
    tilt = 0,
    spin = 0,
    poked = 0,
    shaky = 0, // (how long it still rocks from a tap)
    tipped = 0, // (which of the two balancing drawings)
    going = false,
    goal = null, // (the place on land she is on her way to)
    stuck = 0,
    quit = null, // (a place she could not get to)
    alone = 0,
    rides = 0,
    falls = 0,
    from = null,
    to = null,
    ufrom = null,
    uto = null,
    aboard = false, // (the baby is on it)
    then = null, // (what she does once she is off: after this frame, for the stage forgets where she was going)
    pose = null, // (the baby's drawing)
    primed = null,
    near = [];
  const fx = () => Math.cos(a),
    fz = () => -Math.sin(a),
    /** a place on the board, `s` along it and `n` beside its middle line (above 0: our side), in the world */
    at = (s, n = 0) => {
      const c = fx(),
        d = fz(),
        k = c >= 0 ? 1 : -1;
      return [x + ox + c * s - d * n * k, z + oz + d * s + c * n * k];
    },
    /** how far (wx, wz) of the world is from its edge, below 0 on it */
    gap = (wx, wz) => {
      const dx = wx - ox - x,
        dz = wz - oz - z,
        s = clamp(dx * fx() + dz * fz(), -HALF + WIDE, HALF - WIDE);
      return Math.hypot(dx - fx() * s, dz - fz() * s) - WIDE;
    },
    pitch = () => tilt * 0.38 * (Math.abs(fx()) < 0.2 ? 0 : fx()),
    deckAt = s => top + DECK + Math.sin(pitch()) * s;
  /** how much room there is round (px, pz) of the set for something afloat */
  const free = (px, pz) => {
    let d = o.room(px, pz);
    for (const [qx, qz, r] of near) d = Math.min(d, Math.hypot(px - qx, pz - qz) - r);
    return d;
  };
  const baby = () => !uni.away && uni.g.visible && uni.H < 1.3;
  const solids = [-0.95, -0.48, 0, 0.48, 0.95].map(s => {
    const q = S.solid({ x: x + fx() * s, z: z + fz() * s, r: 0.24, of: ['girl', 'unicorn'] });
    q.s = s;
    return q;
  });

  /* ---------------- her baby on the nose has drawings of its own ---------------- */
  const act = uni.act;
  uni.act = (...b) => {
    if (pose && aboard && !S.gear.grown) uni.setFrame(babyPose(pose), 'side');
    else act?.(...b);
  };

  /** her card laid down: her shoulders at (px, py, pz) of the world, leaning `lean` (a quarter turn: flat), along the board */
  const lay2 = ([px, py, pz], lean, along = true) => {
    const k = KID[girl.kid],
      up = ((girl.h - k.neck - 12) / girl.h) * girl.H,
      // (turned along with the board only a little: further, and she was dark, with her face away from the light)
      yaw = along && !behind() ? clamp((fx() >= 0 ? a : a - Math.PI) * 0.35, -0.25, 0.25) : null,
      out = Math.sin(lean) * up;
    girl.yaw = yaw;
    girl.lean = lean;
    girl.x = px + out * Math.cos(yaw || 0);
    girl.z = pz - out * Math.sin(yaw || 0);
    girl.lift = Math.max(0.001, py - Math.cos(lean) * up - girl.y);
  };
  /** its nose points away from us: then we see her from behind */
  const behind = () => Math.abs(fx()) < 0.7;
  /** where her shoulders are as she lies on it (a hand's breadth to our side, so that her near hand reaches the water) */
  const bed = () => {
    const [wx, wz] = at(HER, 0.05);
    return [wx, deckAt(HER) + (girl.H / girl.h) * 21, wz];
  };
  const stand = () => {
    girl.face = fx() >= 0 ? 1 : -1;
    const view = behind() ? 'back' : 'side';
    if (girl.view !== view) {
      // (drawn at once, not at the next stop-motion tick: her card lies down or stands up with it)
      girl.view = view;
      girl.poseName = 'sup';
      girl.setFrame(girl.stroke || 0, view);
      girl.mesh.scale.x = view === 'side' ? girl.face : 1;
    }
    if (behind()) {
      // (upright, her drawing is a short one: she lies away from us)
      const [wx, wz] = at(HER - 0.2);
      girl.yaw = null;
      girl.x = wx;
      girl.z = wz;
      girl.lift = Math.max(0.001, deckAt(HER) - 0.1 - girl.y);
      girl.lean = tilt * 0.5;
    } else lay2(bed(), -girl.face * (Math.PI / 2 - pitch() + fz() * 0.28));
  };
  const sitBaby = () => {
    if (!aboard) return;
    const [wx, wz] = at(BABY, -0.04);
    uni.busy = true;
    uni.x = wx;
    uni.z = wz;
    uni.lift = Math.max(0.001, deckAt(BABY) - uni.y);
    uni.lean = tilt * 0.6;
    uni.face = girl.face;
  };
  /** a clear place in the water beside it, for whoever hops off: on our side (n above 0) if there is room */
  const beside = (s, n) => {
    for (const q of [n, -n]) {
      const p = at(s, q * (WIDE + 0.62));
      if (free(p[0] - ox, p[1] - oz) > -0.1) return p;
    }
    return at(s, n * (WIDE + 0.62));
  };
  /** `p`: where she comes down (the world's measure); `next`: what she does then */
  const hopOff = (p, next = null) => {
    mode = 'off';
    t = 0;
    ph = -1;
    from = [girl.x, girl.z, girl.y + girl.lift, girl.lean || 0];
    to = p;
    then = next;
    const n =
      Math.sign((p[0] - at(0)[0]) * (at(0, 1)[0] - at(0)[0]) + (p[1] - at(0)[1]) * (at(0, 1)[1] - at(0)[1])) || 1;
    ufrom = aboard ? [uni.x, uni.z, uni.y + uni.lift] : null;
    uto = beside(BABY + 0.5, n);
    spin += girl.face * 0.7;
    girl.yaw = null;
    sfx.hop();
  };
  const poke = () => {
    poked = 1.5;
    spin = (Math.sign(spin) || girl.face) * (shaky ? OVER : Math.min(1.4, Math.abs(spin) + TAP));
    shaky = 3;
    sfx.boing();
    if (aboard) uni.hopV = 1.2;
    const [wx, wz] = at(0, WIDE);
    o.splash(wx, wz, 5, 1.3, 0.05);
  };
  const tumble = () => {
    mode = 'fall';
    t = 0;
    ph = -1;
    falls++;
    poked = shaky = 0;
    from = [...bed(), girl.lean || 0];
    const s = -Math.sign(tilt) || 1,
      p = beside(HER, 1);
    to = [p[0] + s * 0.3, p[1]];
    ufrom = aboard ? [uni.x, uni.z, uni.y + uni.lift] : null;
    uto = beside(BABY + 0.5, 1);
    sfx.whoosh();
  };

  const toy = {
    steer: true,
    look: [0, 0],
    at: () => [x + ox, z + oz],
    lets: m => o.lets(m),
    /** a finger on the board, or on the water right beside it (the rest of the water is the stage's: she goes there) */
    touch(_, cx, cy) {
      if (mode !== 'ride') return true;
      const c = S.onScreen(x + ox, top + DECK, z + oz),
        e = S.onScreen(x + ox + 0.5, top + DECK, z + oz),
        f = S.onScreen(x + ox, top + DECK, z + oz + 0.5),
        [ax, ay, bx, by] = [(e[0] - c[0]) * 2, (e[1] - c[1]) * 2, (f[0] - c[0]) * 2, (f[1] - c[1]) * 2],
        det = ax * by - bx * ay || 1,
        dx = ((cx - c[0]) * by - bx * (cy - c[1])) / det,
        dz = (ax * (cy - c[1]) - (cx - c[0]) * ay) / det,
        s = dx * fx() + dz * fz(),
        d = gap(x + ox + dx, z + oz + dz);
      // (on her: her drawing is higher than the deck)
      const w = at(HER),
        h = S.onScreen(w[0], deckAt(HER) + 0.2, w[1]),
        u = Math.abs(ax);
      if (Math.abs(cx - h[0]) < u * 0.42 && Math.abs(cy - h[1]) < u * 0.34) return (poke(), true);
      if (aboard) {
        const b = S.onScreen(uni.x, uni.y + uni.lift + uni.H * 0.5, uni.z);
        if (Math.abs(cx - b[0]) < u * 0.42 && Math.abs(cy - b[1]) < u * 0.45) {
          uni.hopV = 2.6;
          sfx.neigh();
          spin += uni.face * -0.5;
          return true;
        }
      }
      if (d < 0.06) return (poke(), true);
      if (d < 0.6 && Math.abs(s) < 1.1) {
        const [px, pz] = [x + ox + dx, z + oz + dz],
          n = Math.sign((px - at(0)[0]) * (at(0, 1)[0] - at(0)[0]) + (pz - at(0)[1]) * (at(0, 1)[1] - at(0)[1])) || 1;
        hopOff(beside(HER, n));
        return true;
      }
      return false;
    },
    step(dt, inp) {
      dt = Math.min(dt, 0.05);
      t += dt;
      toy.look = [x + ox, z + oz];
      rock(dt);
      if (mode === 'on') {
        // up out of the water and flop, on her belly; it rocks under her, and the baby comes after
        const k = Math.min(1, t / 0.6),
          b = bed(),
          over = ease(clamp((k - 0.3) / 0.7, 0, 1));
        girl.view = 'side';
        girl.face = fx() >= 0 ? 1 : -1;
        girl.poseName = k < 0.35 ? 'up' : 'sup';
        girl.stroke = SUP_TIP[0];
        lay2(
          [lerp(from[0], b[0], k), lerp(from[2], b[1], k) + Math.sin(k * Math.PI) * 0.42, lerp(from[1], b[2], k)],
          -girl.face * over * (Math.PI / 2)
        );
        if (k >= 1 && was < 1) {
          spin -= girl.face * 0.95;
          poked = 0.8;
          sfx.thud();
          const [sx, sz] = at(HER, WIDE);
          o.splash(sx, sz, 10, 1.8, 0.1);
          o.ripple(sx, sz);
        }
        was = k;
        if (k >= 1) {
          stand();
          balance();
        }
        let done = k >= 1;
        if (ufrom) {
          const d = clamp(Math.hypot(ufrom[0] - x - ox, ufrom[1] - z - oz) * 0.22, 0.5, 1.1),
            q = clamp((t - 0.4) / d, 0, 1),
            [ux, uz] = at(BABY, -0.04);
          uni.busy = true;
          if (q > 0) {
            uni.x = lerp(ufrom[0], ux, q);
            uni.z = lerp(ufrom[1], uz, q);
            uni.lift = Math.max(0.001, lerp(ufrom[2], deckAt(BABY), q) - uni.y + Math.sin(q * Math.PI) * 0.55);
            uni.face = girl.face;
          }
          if (q >= 1) {
            ufrom = null;
            aboard = true;
            spin += girl.face * 0.7;
            sfx.hop();
          }
          done = done && !ufrom;
        }
        if (done && t > 0.9) {
          mode = 'ride';
          t = 0;
        }
        return;
      }
      if (mode === 'ride') {
        if (inp.act) poke();
        let m = inp.move;
        const d = inp.destination;
        if (d && quit && Math.hypot(d[0] - quit[0], d[1] - quit[1]) < 0.3) m = null;
        else if (d) quit = null;
        if (d) goal = o.land(d[0] - ox, d[1] - oz) ? [...d] : null;
        else if (m) goal = null;
        paddle(dt, m);
        if (goal && (o.shore(x, z) < 1.15 || !d || stuck > 0.9)) {
          // here is the shore: off she steps, on the side of the sand, and walks on
          const g0 = goal,
            gx = g0[0] - ox - x,
            gz = g0[1] - oz - z,
            l = Math.hypot(gx, gz) || 1;
          goal = null;
          // (straight at it, but clear of the board and in where she can stand)
          let p = [x + ox + (gx / l) * 1.05, z + oz + (gz / l) * 1.05];
          if (gap(...p) < 0.5 || S.heightAt(...p) === null) p = beside(HER, gz < 0 ? -1 : 1);
          hopOff(p, () => S.walkThen(...g0, () => {}, 3));
          return;
        }
        if (stuck > 2 && d) {
          quit = [...d];
          stuck = 0;
        }
        if (shaky && Math.abs(tilt) > TOO_FAR) return tumble();
        stand();
        sitBaby();
        balance();
        return;
      }
      // off it: a hop into the water; or over she goes, under, and up again
      const T = mode === 'fall' ? 0.62 : 0.5,
        k = Math.min(1, t / T);
      glideOn(dt);
      if (k < 1) {
        girl.view = 'side';
        if (mode === 'fall') {
          // (head over heels, and in she goes with her feet up)
          girl.poseName = k < 0.25 ? 'sup' : 'whee';
          girl.stroke = SUP_TIP[1];
          const e = Math.sign(from[3]) || -girl.face;
          lay2(
            [
              lerp(from[0], to[0], k),
              lerp(from[1], girl.y + girl.H * 0.3, k * k) + Math.sin(k * Math.PI) * 0.45,
              lerp(from[2], to[1], k)
            ],
            lerp(from[3], from[3] + e * 1.9, ease(k)),
            false
          );
        } else {
          girl.poseName = 'up';
          girl.x = lerp(from[0], to[0], k);
          girl.z = lerp(from[1], to[1], k);
          girl.lift = Math.max(0.001, lerp(from[2] - girl.y, 0, k * k) + Math.sin(k * Math.PI) * 0.35);
          girl.lean = from[3] * (1 - ease(Math.min(1, k * 1.6)));
        }
        was = 0;
      } else {
        if (!was) {
          was = 1;
          girl.x = to[0];
          girl.z = to[1];
          girl.lift = 0;
          girl.lean = 0;
          girl.poseName = null;
          girl.view = 'front';
          sfx.splash();
          o.splash(girl.x, girl.z, mode === 'fall' ? 26 : 14, mode === 'fall' ? 3.2 : 2.5, 0.2);
          o.ripple(girl.x, girl.z);
        }
        // (right under for a moment, and up with a giggle)
        if (mode === 'fall') {
          girl.sink = t < T + 0.55 ? 0.7 : 0;
          if (was === 1 && t >= T + 0.55) {
            was = 2;
            girl.hopV = 2.4;
            sfx.giggle();
            o.splash(girl.x, girl.z, 10, 2, 0.3);
            o.ripple(girl.x, girl.z);
          }
        }
      }
      let done = k >= 1 && (mode === 'off' || was === 2);
      if (ufrom) {
        // the baby: where did she go? And in after her
        const wait = mode === 'fall' ? 1.5 : 0.18,
          q = clamp((t - wait) / 0.55, 0, 1);
        if (!q) {
          sitBaby();
          pose = mode === 'fall' ? (t < 0.7 ? 'phew' : 'peer') : null;
          if (mode === 'fall' && t > 0.7) uni.face = Math.sign(girl.x - uni.x) || 1;
        } else {
          pose = null;
          uni.x = lerp(ufrom[0], uto[0], q);
          uni.z = lerp(ufrom[1], uto[1], q);
          uni.lean = 0;
          uni.lift = Math.max(q < 1 ? 0.001 : 0, lerp(ufrom[2] - uni.y, 0, q) + Math.sin(q * Math.PI) * 0.45);
          if (q >= 1) {
            ufrom = null;
            aboard = false;
          }
        }
        done = done && !ufrom;
      }
      if (done && t > (mode === 'fall' ? 1.7 : 0)) {
        const next = then;
        quitToy();
        S.stopPlay();
        then = next;
      }
    }
  };
  const quitToy = () => {
    mode = null;
    aboard = false;
    pose = null;
    then = goal = null;
    ph = -1;
    girl.sink = 0;
    girl.yaw = null;
    arm.visible = false;
  };

  /* ---------------- how it rocks, glides and goes round things ---------------- */
  const rock = dt => {
    // (in small steps, so a slow phone's board rocks like a fast one's)
    for (let left = dt; left > 1e-6; left -= 0.01) {
      const h = Math.min(left, 0.01);
      spin += (-ROCK * ROCK * tilt - 2 * CALM * ROCK * spin) * h;
      tilt += spin * h;
    }
    poked = Math.max(0, poked - dt);
    shaky = Math.max(0, shaky - dt);
  };
  /** move it, and push it back out of whatever its hull has come into */
  const slide = (dx, dz) => {
    x += dx;
    z += dz;
    let hit = false;
    for (let r = 0; r < 3; r++)
      for (const s of [HALF - 0.25, -HALF + 0.25, 0.5, -0.5, 0]) {
        const px = x + fx() * s,
          pz = z + fz() * s,
          d = free(px, pz) - 0.25;
        if (d >= 0) continue;
        const e = 0.05,
          gx = free(px + e, pz) - free(px - e, pz),
          gz = free(px, pz + e) - free(px, pz - e),
          l = Math.hypot(gx, gz);
        if (l < 1e-6) continue;
        const st = Math.min(-d, 0.06);
        x += (gx / l) * st;
        z += (gz / l) * st;
        hit = true;
      }
    return hit;
  };
  const glideOn = dt => {
    v *= Math.exp(-dt * 1.5);
    side *= Math.exp(-dt * 2.5);
    slide((fx() * v + fz() * side) * dt, (fz() * v - fx() * side) * dt);
  };
  /** she wants to go `m` (a way in the world), or nowhere */
  const paddle = (dt, m) => {
    // round what is in the way: the way nearest to hers with open water before it
    if (m) {
      const look = [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.4, -1.4, 1.75, -1.75].find(q => {
        const c = Math.cos(q),
          n = Math.sin(q),
          d = [m[0] * c - m[1] * n, m[0] * n + m[1] * c];
        return [0.7, 1.4, 2.1].every(r => {
          const here = free(x + d[0] * r, z + d[1] * r);
          return here > 0.5 || (goal && o.shore(x + d[0] * r, z + d[1] * r) < 1);
        });
      });
      if (look) m = [m[0] * Math.cos(look) - m[1] * Math.sin(look), m[0] * Math.sin(look) + m[1] * Math.cos(look)];
    }
    let off = 0;
    if (m) {
      // its nose stays on the side it is unless she really goes the other way
      const s0 = fx() >= 0 ? 1 : -1,
        s = m[0] * s0 < -0.3 ? -s0 : s0,
        up = clamp(Math.atan2(-m[1], Math.abs(m[0])), -SLANT, SLANT),
        want = s > 0 ? up : Math.PI - up;
      off = want - a;
      a += Math.sign(off) * Math.min(Math.abs(off), TURN * dt * (poked ? 0.3 : behind() ? 1.6 : 1));
      if (!going) {
        going = true;
        if (Math.abs(off) < 1) spin += girl.face * 0.45;
      }
    } else if (going) {
      going = false;
      spin -= girl.face * 0.4;
    }
    // the pull: through all its drawings, held a moment each
    if (poked) ph = -1;
    else if (ph < 0 && m) ph = 6.5;
    const n0 = Math.floor(ph);
    if (ph >= 0) {
      ph += dt / HOLD;
      if (ph >= SUP_STROKE) ph = m ? ph - SUP_STROKE : -1;
    }
    const n = Math.floor(ph);
    // (a hand goes in: the near one, then the far one)
    if (n !== n0 && (n === 0 || n === 4)) {
      sfx.swish(1);
      wet(n ? -1 : 1);
    }
    const f = [fx(), fz()];
    if (n >= 0 && n % 4 < 2 && m) v += PULL * Math.max(0.12, Math.cos(off)) * dt;
    v *= Math.exp(-dt * (m ? 0.85 : 1.5));
    // (straight up or down the picture it slips along a little sideways, so that it keeps showing its side)
    const across = m && Math.abs(off) < 0.4 ? m[0] * f[1] - m[1] * f[0] : 0;
    side += (across * 1.5 - side) * Math.min(1, dt * 1.6);
    const [x0, z0] = [x, z];
    slide((f[0] * v + f[1] * side) * dt, (f[1] * v - f[0] * side) * dt);
    const went = Math.hypot(x - x0, z - z0) / Math.max(dt, 1e-4);
    if (went < v * 0.4) v *= Math.exp(-dt * 5);
    stuck = m && went < 0.3 && Math.abs(off) < 0.3 && !poked ? stuck + dt : Math.max(0, stuck - dt * 2);
  };
  const wet = side => {
    const [wx, wz] = at(HER + 0.2, side * (WIDE + 0.08));
    S.confetti(wx, top + 0.05, wz + 0.04, ['#eaf7f4', '#f6efe2', '#bfe6e2'], 3, undefined, 1.1);
  };
  /** her drawing: paddling, lying still with her feet waving, or holding on tight */
  const balance = () => {
    girl.poseName = 'sup';
    if (poked || Math.hypot(tilt, spin / ROCK) > 0.19) {
      const b = tilt * girl.face;
      if (Math.abs(b) > 0.05) tipped = b > 0 ? 1 : 0;
      girl.stroke = SUP_TIP[tipped];
      pose = Math.hypot(tilt, spin / ROCK) > 0.15 ? 'phew' : null;
      return;
    }
    pose = null;
    girl.stroke = ph < 0 ? SUP_REST[Math.floor(t / 0.55) % 2] : Math.floor(ph);
  };

  /* ---------------- where her near arm goes ---------------- */
  const T = new THREE.Vector3(),
    N = new THREE.Vector3(),
    C = new THREE.Vector3(),
    U = new THREE.Vector3(),
    X = new THREE.Vector3(),
    M = new THREE.Matrix4();
  let worn = null;
  /** [how far ahead of her shoulder (in arms' lengths), how far out from the board's edge, how high above the water] */
  const REACH = [
    [1.25, 0.07, -0.03],
    [0.7, 0.07, -0.08],
    [0.1, 0.07, -0.08],
    [-0.5, 0.08, -0.03],
    [-0.45, 0.1, 0.12],
    [0.1, 0.1, 0.17],
    [0.7, 0.09, 0.17],
    [1.15, 0.08, 0.1]
  ];
  const layArm = () => {
    arm.visible =
      girl.g.visible && (mode === 'on' || mode === 'ride') && girl.drawnPose === 'sup' && girl.view === 'side';
    if (!arm.visible) return;
    const f = girl.frame,
      k = KID[girl.kid],
      unit = girl.H / girl.h,
      long = k.arm * unit;
    girl.g.updateMatrixWorld(true);
    T.copy(girl.point([109, k.neck + 14]));
    C.subVectors(S.camera.position, T).normalize();
    // (brought towards us along our line of sight: it looks the same, and goes over the board's edge, not through it)
    T.addScaledVector(C, 0.34);
    // (lying still her hand is on the edge; as it wobbles she grips it further ahead)
    const [ahead, out, up] = f < SUP_STROKE ? REACH[f] : [f < SUP_TIP[0] ? 0.75 : 1.1, -0.03, DECK + 0.03],
      s = HER + ahead * long,
      [hx, hz] = at(s, WIDE + out);
    N.set(hx, (up > DECK ? deckAt(s) - DECK : top) + up, hz).addScaledVector(C, 0.02);
    const len = U.subVectors(N, T).length();
    U.normalize();
    X.crossVectors(U, C).negate().normalize();
    M.makeBasis(X, U.negate(), X.clone().cross(U));
    arm.quaternion.setFromRotationMatrix(M);
    arm.position.set(T.x - ox, T.y, T.z - oz);
    for (const m of [rim, skin]) m.scale.y = len / LONG;
    hand.position.y = -len;
    const col = armColours(girl.kid, girl.wear || {});
    if (worn !== col.join()) {
      worn = col.join();
      // (it lies tilted up to the light and her card stands upright: a little darker, and they look the same)
      const [c0, c1, c2] = col.map(c => c && paper('#' + new THREE.Color(c).multiplyScalar(0.9).getHexString()));
      skin.material = c0;
      hand.material = c1;
      cuff.visible = !!c2;
      if (c2) cuff.material = c2;
    }
  };

  /* ---------------- a tap on it ---------------- */
  const ready = () => {
    // (her drawings made ahead, a few per frame)
    if (primed === girl.kid) return;
    primed = girl.kid;
    SUPS.forEach((_, i) => LATER.push(() => girl.kid === primed && girl.prime(i, 'sup')));
    for (let i = 0; i < SUP_STROKE; i++) LATER.push(() => girl.kid === primed && girl.prime(i, 'sup', 'back'));
  };
  const ask = () => {
    if (S.playing() || mode) return;
    ready();
    const n =
      (girl.x - at(0)[0]) * (at(0, 1)[0] - at(0)[0]) + (girl.z - at(0)[1]) * (at(0, 1)[1] - at(0)[1]) < 0 ? -1 : 1;
    S.walkThen(
      ...beside(HER, n),
      () => {
        if (S.playing() || mode) return;
        mode = 'on';
        t = was = 0;
        rides++;
        poked = 0;
        going = false;
        goal = quit = then = null;
        stuck = 0;
        from = [girl.x, girl.z, girl.y + ((girl.h - KID[girl.kid].neck - 12) / girl.h) * girl.H];
        ufrom = baby() ? [uni.x, uni.z, uni.y + (uni.lift || 0)] : null;
        aboard = false;
        toy.look = [x + ox, z + oz]; // (from the first frame, or the picture jumps)
        sfx.hop();
        o.splash(girl.x, girl.z, 8, 1.8, 0.1);
        S.play(toy);
      },
      1.3
    );
  };
  S.tap(g, ask, 'sup');

  return {
    toy,
    state: () => ({
      mode,
      rides,
      falls,
      tilt,
      v,
      a,
      drawing: girl.stroke,
      aboard,
      her: [at(HER)[0], deckAt(HER) + 0.2, at(HER)[1]],
      at: [x + ox, z + oz],
      room: Math.min(...[-1, -0.5, 0, 0.5, 1].map(s => free(x + fx() * s, z + fz() * s)))
    }),
    /** a wave comes by (a seal came down beside it): it rocks, never so far that she falls */
    wave: n => (spin = clamp(spin + (Math.sign(spin) || 1) * n, -1.35, 1.35)),
    /** is this spot (the world's measure) clear of it, `m` to spare? */
    clear: (wx, wz, m) => gap(wx, wz) > m,
    /** what of it pushes the beach balls aside */
    shoves: () =>
      [-0.9, -0.3, 0.3, 0.9].map(s => ({
        x: at(s)[0],
        z: at(s)[1],
        walking: v > 0.3,
        lift: 0,
        g: { visible: true }
      })),
    /** (after the figures have been put in their places in this frame) */
    step(dt, time) {
      near = o.others().map(f => [f.x - ox, f.z - oz, 0.55]);
      // (stopped from outside, she is no longer on it)
      if (mode && S.playing() !== toy) quitToy();
      if (then && !mode && !S.playing()) {
        const next = then;
        then = null;
        next();
      }
      if (!mode) {
        rock(Math.min(dt, 0.05));
        const d = Math.hypot(girl.x - x - ox, girl.z - z - oz),
          hx = o.x - x,
          hz = o.z - z,
          h = Math.hypot(hx, hz);
        if (d < 6 && !primed) ready();
        alone = d < 7 ? 0 : alone + dt;
        if (Math.abs(v) + Math.abs(side) > 0.02) glideOn(dt);
        else if (alone > 8 && h > 0.05) {
          const st = Math.min(h, 0.4 * dt);
          slide((hx / h) * st, (hz / h) * st);
          a += clamp(o.a - a, -0.2 * dt, 0.2 * dt);
        }
      }
      for (const q of solids) {
        const [qx, qz] = [x + fx() * q.s, z + fz() * q.s];
        if (Math.abs(q.x - qx) + Math.abs(q.z - qz) > 0.01) q.move(qx, qz);
      }
      g.position.set(x, top + Math.sin(time * 1.5 + 1) * 0.01 - (mode === 'ride' ? 0.015 : 0), z);
      g.rotation.set((spin / ROCK) * 0.45, a, pitch());
      layArm();
    }
  };
}
