// A climbing wall: small stones stuck to a rock face, one above the other, that she climbs up hand over hand (Oscar,
// 2026-12-01: "the stairs up to the mountain are annoying and we flicker through them. instead of stairs how about letting
// us climb up the mountain with like parts where small stones are attached the mountain"). It works like the treehouse's
// rope ladder (treehouse.js): a tap and she walks to its foot and climbs up by herself; holding up climbs, holding down
// climbs down, letting go she hangs there. At the top she pulls herself over the lip onto the ledge, and her unicorn
// bounds up after her. From up there `down()` takes her over the lip and down to its foot.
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
      i % 3 === 2 ? DARK : STONE,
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
    rung = 0,
    ups = 0,
    after = null;
  const shot = () => ({
    span: 8.5,
    tall: 6.5,
    rise: 0.12,
    riseTall: 0.16,
    ly: y0 + h * 0.8 + 0.6,
    fx: 1,
    fz: 1,
    lag: 1
  });
  const uniUp = (x2, z2, y) => {
    if (!uni || uni.away) return;
    uni.x = x2 - 0.8;
    uni.z = z2 + 0.15;
    uni.y = y;
    uni.hopV = 3.2;
    S.confetti(uni.x, y + 0.4, uni.z, ['#f2a7c0', '#b9a3e8', '#9fd8d0'], 8, undefined, 1.6);
  }; // (it bounds up or down after her in one leap)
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
        let v = -(inp.y || 0) * 1.25;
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
        h = Math.max(0, Math.min(H, h + v * dt));
        toy.shot = shot();
        girl.view = 'back';
        girl.x = foot[0];
        girl.z = onWall;
        girl.lift = h;
        if (v) {
          rung += Math.abs(h - was);
          girl.poseName = Math.floor(rung / 0.34) % 2 ? 'up' : 'hold';
          if (Math.floor(rung / 0.34) !== Math.floor((rung - Math.abs(h - was)) / 0.34)) sfx.click();
        }
        if (uni && !uni.away) {
          uni.busy = true;
          uni.x = foot[0] + 0.75;
          uni.z = foot[1] + 0.1;
          uni.face = -1;
        } // (it waits at the foot, looking up at her)
        if (h <= 0 && v < 0 && t > 0.3) {
          girl.z = foot[1];
          done();
          return;
        } // at the foot, down again: off
        if (h >= H) {
          mode = 'over';
          t = 0;
          auto = 0;
          sfx.hop();
        }
        return;
      }
      if (mode === 'over') {
        // over the lip: up and back onto the ledge, a little hop
        const k = Math.min(1, t / 0.4);
        girl.x = foot[0];
        girl.view = 'back';
        girl.poseName = 'up';
        if (k < 0.5) {
          girl.z = onWall;
          girl.lift = H + Math.sin(k * Math.PI) * 0.3;
        } else {
          girl.z = top[1];
          girl.y = y1;
          girl.lift = Math.sin(k * Math.PI) * 0.3;
        }
        if (k >= 1) {
          ups++;
          uniUp(top[0], top[1], y1);
          done();
        }
        return;
      }
      if (mode === 'drop') {
        // from the ledge back over the lip, onto the wall at the top, then down
        const k = Math.min(1, t / 0.3);
        girl.x = foot[0];
        girl.view = 'back';
        girl.poseName = 'hold';
        if (k >= 1) {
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
    after = then || null;
    auto = 1;
    upFor = 0;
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
        after = () => {
          uniUp(foot[0], foot[1], y0);
          if (then) then();
        };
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
    step() {}
  };
}
