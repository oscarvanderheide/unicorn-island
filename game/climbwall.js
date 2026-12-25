// A climbing wall: small stones stuck to a rock face, one above the other, that she climbs up hand over hand (Oscar,
// 2026-12-01: "the stairs up to the mountain are annoying and we flicker through them. instead of stairs how about letting
// us climb up the mountain with like parts where small stones are attached the mountain"). It works like the treehouse's
// rope ladder (treehouse.js): a tap and she walks to its foot and climbs up by herself; holding up climbs, holding down
// climbs down, letting go she hangs there. At the top she pulls herself over the lip onto the ledge, and her unicorn
// bounds up after her. From up there `down()` takes her over the lip and down to its foot.
// Her unicorn (Oscar, 2026-12-05: on the way down "the behaviour of the unicorn ... is buggy jittery as fuck"; it was put
// at the foot a tier below the moment she started down, fell there, and was put a step aside when she arrived): while she
// climbs it walks to the wall's edge on her tier (at the foot going up, at the lip going down) and watches her; once she
// is off the wall it bounds after her in one leap you can see, landing where it will wait for the next wall
//   climbWall(S, o)   o: { x (the set's measure), face (z of the rock face at x), faceOf (x => that z, for the stones beside), y0 (the ground at its foot), y1 (the ledge
//                     on top), seed, name (a tap name for tests) }
//   gives back { foot, top (where she stands below and above, the world's measure), y0, y1, up(then), down(then), toy,
//                state(), step() }
import { THREE, paper, card, circlePts, whiteEdge } from './kit.js';

export function climbWall(S, o) {
  const { girl, sfx } = S,
    uni = S.uni,
    { x, face, y0, y1 } = o,
    H = y1 - y0,
    root = S.root;
  // the stones: pale pebbles of card in two staggered columns, glued flat on the face, a few darker ones among them
  const holds = new THREE.Group();
  root.add(holds);
  const STONE = paper('#d9d2c4'),
    DARK = paper('#bdb3a2');
  let i = 0;
  for (let y = y0 + 0.3; y < y1 - 0.12; y += 0.34, i++) {
    const side = i % 2 ? 1 : -1,
      r = 0.1 + ((i * 7 + (o.seed || 0)) % 5) * 0.012;
    const m = card(
      circlePts(r, (o.seed || 0) + i, 10).map(([px, pz]) => [px * 1.3, pz]),
      0.05,
      o.colors ? paper(o.colors[(i + 4) % o.colors.length]) : i % 3 === 2 ? DARK : STONE,
      whiteEdge
    );
    const hx = x + side * 0.2 + (((i * 5) % 3) - 1) * 0.03;
    m.position.set(hx, y, (o.faceOf ? o.faceOf(hx) : face) + 0.03); // (on the rock's own curve, not sunk into it)
    holds.add(m);
  }
  // (an invisible block over the wall: a tap a finger's width beside a small stone still means the wall)
  const hit = new THREE.Mesh(
    new THREE.BoxGeometry(1.0, H, 0.3),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })
  );
  hit.position.set(x, y0 + H / 2, face + 0.1);
  root.add(hit);
  const [wx, wFace] = S.at([x, face]),
    foot = [wx, wFace + 0.55],
    onWall = wFace + 0.22, // (climbing she is just in front of the face)
    top = [wx, wFace - 0.55];
  let mode = null,
    t = 0,
    h = 0,
    auto = 0,
    upFor = 0,
    downFor = 0,
    rung = 0,
    ups = 0,
    slips = false,
    after = null;
  // (fy 0: the camera looks at a height of its own, up the wall with her. With the shot's own fy, 1 on the mountain's upper
  // tiers, the tier's height counted twice and the camera looked up into the empty sky as she climbed: Oscar, 2026-12-17,
  // "when we reach the top the camera sort of shows sky above us")
  const shot = () => ({
    span: 8.5,
    tall: 6.5,
    ...(o.shot || {}),
    rise: 0.12,
    riseTall: 0.16,
    fy: 0,
    ly: y0 + h * 0.8 + 0.6,
    fx: 1,
    fz: 1,
    lag: 1
  });
  // where it waits: below, beside the foot; above, back from the lip on the other side (the next wall up is that way)
  // ([x, y, z]; the first of a few spots that is on that tier: beside the top of the last wall the summit ends a step away)
  const spot = (x0, z0, y, tries) => {
    for (const [dx, dz] of tries) {
      const h = S.heightAt(x0 + dx, z0 + dz, uni);
      if (h !== null && Math.abs(h - y) < 0.15) return [x0 + dx, h, z0 + dz];
    }
    return [x0 + tries[0][0], y, z0 + tries[0][1]];
  };
  const LOW = () =>
      spot(foot[0], foot[1], y0, [
        [0.75, 0.1],
        [-0.75, 0.1],
        [0.5, 0.5]
      ]),
    HIGH = () =>
      spot(top[0], top[1], y1, [
        [-0.8, 0.15],
        [0.8, 0.15],
        [-0.6, -0.3],
        [0.6, -0.3],
        [0, -0.6]
      ]);
  // the egg, while it hops after her (Oscar, 2026-12-17: "make it hop"): it leaps after her too, a beat after the unicorn,
  // to a spot of its own beside where the unicorn lands (it used to be left below and put beside her up top at once)
  const eggLeap = (lo, from) => {
    if (!S.eggLeap) return;
    const u = lo ? LOW() : HIGH(),
      y = lo ? y0 : y1,
      [cx, cz] = lo ? foot : top,
      tries = lo
        ? [
            [-0.75, 0.15],
            [0.75, 0.15],
            [0, 0.7],
            [-0.5, 0.6]
          ]
        : [
            [0.8, 0.15],
            [-0.8, 0.15],
            [0.6, -0.4],
            [-0.6, -0.4],
            [0, -0.7]
          ];
    for (const [dx, dz] of tries) {
      const x = cx + dx,
        z = cz + dz,
        h = S.heightAt(x, z);
      if (h === null || Math.abs(h - y) > 0.15 || Math.hypot(x - u[0], z - u[2]) < 0.6) continue;
      S.eggLeap([x, h, z], 0.35, from);
      return;
    }
  };
  let going = 1; // (1 she started up from the foot, -1 down from the ledge)
  // its leap is kept on the unicorn itself: the next wall begins while it is still in the air, and must leave it be
  const uniLeap = to => {
    if (!uni || uni.away) return;
    const from = [uni.x, uni.floatY ?? uni.y ?? 0, uni.z];
    // (onto the ground that is there: a ledge's top is not everywhere the height it was made at)
    to = [to[0], S.heightAt(to[0], to[2], uni) ?? to[1], to[2]];
    if (Math.hypot(to[0] - from[0], to[2] - from[2]) < 0.2 && Math.abs(to[1] - from[1]) < 0.2) return;
    uni.wallLeap = { from, to, t: 0, T: 0.75, me: toy };
    uni.busy = true;
    uni.face = Math.sign(to[0] - from[0]) || uni.face;
    sfx.hop();
  };
  // while she is on the wall: it walks to its spot on her tier and looks at her (never put there in one go)
  const uniWait = dt => {
    if (!uni || uni.away || uni.wallLeap) return;
    uni.busy = true;
    const [tx, , tz] = going > 0 ? LOW() : HIGH(),
      dx = tx - uni.x,
      dz = tz - uni.z,
      d = Math.hypot(dx, dz);
    if (d > 0.04) {
      const st = Math.min(d, 2.4 * dt);
      uni.x += (dx / d) * st;
      uni.z += (dz / d) * st;
      uni.strolling = true;
      if (Math.abs(dx) > 0.02) uni.face = Math.sign(dx);
    } else {
      uni.strolling = false;
      uni.face = Math.sign(girl.x - uni.x) || uni.face;
    }
  };
  const done = () => {
    mode = null;
    girl.lift = 0;
    girl.poseName = null;
    girl.view = 'front';
    S.stopPlay();
    const a = after;
    after = null;
    // (a moment later, not inside the toy's own step: the stage clears her walk when a toy ends, and the next wall's walk
    // would be lost)
    if (a) setTimeout(a, 60);
  };
  const toy = {
    look: null,
    shot: null,
    rate: 1.2,
    step(dt, inp) {
      t += dt;
      if (mode === 'wall') {
        // (one click below her, made while she climbs, does not turn her round: only holding down does. Oscar, 2026-12-24:
        // "it often happens that i suddenly go back down")
        downFor = inp.y > 0 ? downFor + dt : 0;
        let v = inp.y > 0 && downFor < 0.45 ? 0 : -(inp.y || 0) * 1.25;
        const was = h;
        if (inp.y < 0) upFor += dt;
        else {
          if (upFor > 0 && upFor < 0.4 && !inp.x) auto = auto || 1;
          upFor = 0;
        }
        if (auto) {
          if ((auto > 0 && v < 0) || (auto < 0 && v > 0)) auto = 0;
          else v = 1.25 * auto;
        }
        // (wet from the storm: a little way up her hands slip, and she slides down again. shednight.js)
        if (o.wet?.() && h > 0.75 && !slips) {
          slips = true;
          after = null;
          sfx.slide?.();
        }
        if (slips) {
          auto = 0;
          v = -1.9;
        }
        h = Math.max(0, Math.min(H, h + v * dt));
        toy.shot = shot();
        girl.view = 'back';
        // (onto the wall from where her walk ended, in a few frames rather than one)
        girl.x += (foot[0] - girl.x) * Math.min(1, dt * 14);
        girl.z += (onWall - girl.z) * Math.min(1, dt * 14);
        girl.lift = h;
        if (v) {
          rung += Math.abs(h - was);
          girl.poseName = Math.floor(rung / 0.34) % 2 ? 'up' : 'hold';
          if (Math.floor(rung / 0.34) !== Math.floor((rung - Math.abs(h - was)) / 0.34)) sfx.click();
        }
        uniWait(dt);
        if (h <= 0 && v < 0 && t > 0.3) {
          girl.z = onWall;
          if (going < 0) {
            uniLeap(LOW());
            eggLeap(true, top);
          }
          done();
          if (slips) o.slid?.();
          slips = false;
          return;
        } // at the foot, down again: off (she steps back from the wall as she walks on)
        if (h >= H) {
          mode = 'over';
          t = 0;
          auto = 0;
          sfx.hop();
        }
        return;
      }
      if (mode === 'over') {
        // over the lip: up and back onto the ledge, a little hop (her height held by hand over the lip, where the ground
        // under her jumps a whole tier)
        const k = Math.min(1, t / 0.4),
          e = k * k * (3 - 2 * k);
        girl.x = foot[0];
        girl.view = 'back';
        girl.poseName = 'up';
        girl.z = onWall + (top[1] - onWall) * e;
        girl.lift = 0;
        girl.floatY = girl.y = y1 + Math.sin(k * Math.PI) * 0.3;
        uniWait(dt);
        if (k >= 1) {
          girl.floatY = undefined;
          girl.y = y1;
          ups++;
          uniLeap(HIGH());
          eggLeap(false, foot);
          done();
        }
        return;
      }
      if (mode === 'drop') {
        // from the ledge back over the lip, onto the wall at the top, then down
        const k = Math.min(1, t / 0.35),
          e = k * k * (3 - 2 * k);
        girl.x += (foot[0] - girl.x) * Math.min(1, dt * 14);
        girl.view = 'back';
        girl.poseName = 'hold';
        girl.z = top[1] + (onWall - top[1]) * e;
        girl.lift = 0;
        girl.floatY = girl.y = y1 + Math.sin(k * Math.PI) * 0.15 - 0.05 * e;
        uniWait(dt);
        if (k >= 1) {
          girl.floatY = undefined;
          girl.z = onWall;
          girl.y = y0;
          h = H - 0.05;
          girl.lift = h;
          mode = 'wall';
          auto = -1;
          t = 0.31;
        }
        return;
      }
    }
  };
  const begin = then => {
    if (S.playing() || mode) return;
    // (something else happens here first: the storm, shednight.js)
    if (o.instead?.()) return;
    after = then || null;
    auto = 1;
    upFor = 0;
    slips = false;
    going = 1;
    mode = 'wall';
    h = 0;
    rung = 0;
    t = 0;
    toy.shot = shot();
    S.play(toy);
    girl.view = 'back';
    sfx.hop();
  };
  /** she goes to the foot and climbs up by herself; then (once on the ledge) */
  const up = then => {
    if (mode === 'wall') {
      auto = 1;
      return;
    }
    if (S.playing() || mode) return;
    S.walkThen(foot[0], foot[1], () => begin(then), 0.6);
  };
  /** from the ledge: she goes to the top of the wall and climbs down to its foot; then */
  const down = then => {
    if (mode === 'wall') {
      auto = -1;
      return;
    }
    if (S.playing() || mode) return;
    S.walkThen(
      top[0],
      top[1],
      () => {
        if (S.playing() || mode) return;
        after = then || null;
        going = -1;
        mode = 'drop';
        t = 0;
        rung = 0;
        toy.shot = shot();
        S.play(toy);
        sfx.hop();
      },
      0.6
    );
  };
  return {
    foot,
    top,
    y0,
    y1,
    hit,
    up,
    down,
    toy,
    state: () => ({ mode, h, ups, auto }),
    step({ dt }) {
      // its leap after her: an arc from where it waited to where it waits next, a bounce and a few stars where it lands
      const q = uni && uni.wallLeap;
      if (!q || q.me !== toy) return;
      if (uni.away) {
        uni.wallLeap = null;
        return;
      }
      q.t += dt;
      const k = Math.min(1, q.t / q.T),
        e = k * k * (3 - 2 * k),
        [ax, ay, az] = q.from,
        [bx, by, bz] = q.to;
      uni.busy = true;
      uni.strolling = false;
      uni.x = ax + (bx - ax) * e;
      uni.z = az + (bz - az) * e;
      uni.floatY = uni.y = ay + (by - ay) * e + Math.sin(k * Math.PI) * (0.6 + Math.abs(by - ay) * 0.35);
      if (k >= 1) {
        uni.wallLeap = null;
        uni.floatY = undefined;
        uni.y = by;
        uni.hopV = 1.6;
        uni.busy = !!S.playing();
        S.confetti(bx, by + 0.3, bz, ['#f2a7c0', '#b9a3e8', '#9fd8d0'], 8, undefined, 1.4);
      }
    }
  };
}
