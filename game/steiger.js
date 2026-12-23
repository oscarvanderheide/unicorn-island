// The beach's fishing jetty (2026-12-20, docs/islands/strand-dune-plan.md): who sits on it when she comes off the bridge.
//   the crabbing boy   on the jetty's edge, legs swinging over the water. A tap and he pulls up a crab on his line and
//                      drops it in his bucket; with three in it he tips the bucket out and they plop back in
//   the fisherwoman    dozing on her stool at the jetty's far end, a gull on the post beside her. A tap and she wakes with
//                      a bite and holds up a fish, proud, and the gull swoops down and flies off with it. Her face; then she
//                      dozes off again, and in a while the gull comes back to its post, the fish's tail out of its beak
//   the gull           tapped with the tail out: it looks the other way, all innocence. Again: in goes the tail. With nothing
//                      in its beak it goes on tiptoe to her pail, sees that you see it, and goes back on tiptoe
// Both are cards that reach down to the water under the jetty (people2.js, JETTY), so their lines end in it.
import { PEOPLE2 } from './people2.js';
import { ANIMALS2 } from './animals2.js';
import { THREE, WATER_Y, paper } from './kit.js';

const SPLASH = ['#8fd0e0', '#f6efe2', '#7fbcc0'];

/** the crabbing boy, sitting at (x, z) on the jetty's edge (z: the edge facing the camera, he sits just off it) */
export function crabber(S, x, z, deckY) {
  const spec = PEOPLE2.krabber,
    f = S.figure('krabber', spec),
    k = spec.size / spec.h,
    [wx, wz] = S.at([x, z]);
  f.x = wx;
  f.z = wz;
  // (the card's bottom 10 units under the water's top; the planks are `deck` units up it)
  f.floatY = f.y = WATER_Y - 10 * k;
  f.turns = 0;
  S.solid({ x, z: z - 0.32, r: 0.38 });
  let mode = null,
    t = 0,
    crabs = 0,
    pulls = 0;
  const lineAt = () => [f.x + (46 / spec.w - 0.5) * spec.w * k * (f.face || 1), WATER_Y, f.z];
  f.onTap = () => {
    if (mode) return;
    if (crabs >= 3) {
      mode = 'tip';
      t = 0;
      S.sfx.rustle();
      return;
    }
    mode = 'pull';
    t = 0;
    pulls++;
    S.sfx.splash();
    S.confetti(...lineAt(), SPLASH, 6, undefined, 1.2);
  };
  f.act = tick =>
    f.setFrame(mode === 'pull' && t > 0.25 ? 2 : mode === 'tip' ? 3 : Math.floor(tick / 5) % 2 ? 1 : 0);
  return {
    f,
    state: () => ({ frame: f.frame, crabs, pulls, mode }),
    step({ dt }) {
      if (!mode) return;
      t += dt;
      if (mode === 'pull' && t > 0.25 && t - dt <= 0.25) {
        f.hopV = 1.2;
        S.sfx.hop();
      }
      if (mode === 'pull' && t > 2.2) {
        crabs++;
        mode = null;
      }
      if (mode === 'tip' && t > 0.5 && t - dt <= 0.5) {
        const [lx, , lz] = lineAt();
        S.sfx.splash();
        S.confetti(lx - 0.6 * (f.face || 1), WATER_Y, lz, SPLASH, 12, undefined, 1.4);
      }
      if (mode === 'tip' && t > 2.4) {
        crabs = 0;
        mode = null;
        S.sfx.hello();
      }
    }
  };
}

/** the fisherwoman on her stool at (x, z), on the jetty, looking out over its end (`face`: which way on the screen her line
 *  is, as a figure's face), the gull on the post `perch` [x, z, y] a little way off, and her pail at `pail` [x, z, y] between the two */
export function fisherwoman(S, x, z, face, perch, pail) {
  const spec = PEOPLE2.visvrouw,
    f = S.figure('visvrouw', spec),
    k = spec.size / spec.h,
    W = spec.w * k,
    [sx, sz] = S.at([x, z]);
  // her seat (canvas x VIS.cx) stands at (x, z); the card's middle is off to one side of it
  const along = (spec.w / 2 - spec.seat[0]) * k;
  f.face = face;
  f.x = sx + along * face;
  f.z = sz;
  f.floatY = f.y = WATER_Y - 10 * k;
  f.turns = 0;
  S.solid({ x, z, r: 0.42 });
  // where on the world her fish hangs when she holds it up, and where her float is
  const fishAt = () => [f.x + ((spec.line - 150) / spec.w) * W * face * 0.7, f.floatY + (spec.h - 10 - 94) * k, f.z + 0.05];
  const floatAt = () => [f.x + ((spec.line - spec.w / 2) * k) * face, WATER_Y, f.z];

  // her pail, with a fish in it: all that shows is its tail
  const [bx, bz] = S.at(pail),
    pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.145, 0.32, 9),
      paper('#d9a441', { extra: { flatShading: true } })
    ),
    tail = S.figure('emmervis', ANIMALS2.emmervis);
  pot.position.set(pail[0], pail[2] + 0.16, pail[1]);
  pot.castShadow = true;
  S.root.add(pot);
  S.solid({ x: pail[0], z: pail[1], r: 0.22 });
  tail.x = bx;
  tail.z = bz;
  tail.turns = 0;
  const TAIL = pail[2] + 0.2;
  tail.floatY = tail.y = TAIL;
  let dip = 0,
    dipT = 0;
  tail.onTap = () => {
    dipT = 0.9;
    S.sfx.splash(0.4);
    S.confetti(bx, pail[2] + 0.35, bz, SPLASH, 6, undefined, 1.0);
  };

  /* the gull, and what it does about the fish. gm: post (home) | swoop, away, gone, back (the theft) | innocent, slurp (with the
     tail still out) | sidle (without: along the planks to the pail) | look (only looks at her). Each of them ends on the post,
     because her next fish waits for it there */
  const gull = S.figure('meeuw-steiger', ANIMALS2.steigermeeuw),
    [px, pz] = S.at([perch[0], perch[1]]),
    home = [px, perch[2], pz],
    out = [px + face * 4.5, perch[2] + 3, pz - 5];
  gull.x = px;
  gull.z = pz;
  gull.floatY = gull.y = perch[2];
  gull.face = face;
  let mode = null,
    t = 0,
    fish = 0,
    stolen = 0,
    gm = 'post',
    gt = 0,
    from = null,
    has = false,
    looked = false,
    lookT = 0,
    beats = 0,
    e0 = 0;
  const go = m => {
    gm = m;
    gt = 0;
    from = [gull.x, gull.floatY, gull.z];
  };
  // where it stands on the planks: from under its post to a beak's length from the pail
  const deck = pail[2],
    laneZ = pz + 0.16,
    laneA = px + face * 0.42,
    laneB = bx - face * 0.6,
    N = 4;
  const inLane = q =>
    q.z < laneZ + 0.5 && q.x > Math.min(laneA, laneB) - 0.55 && q.x < Math.max(laneA, laneB) + 0.55;
  const free = () => !inLane(S.girl) && !(S.uni?.g?.visible && inLane(S.uni));
  f.onTap = () => {
    if (mode) return;
    mode = 'bite';
    t = 0;
    S.sfx.splash();
    S.confetti(...floatAt(), SPLASH, 8, undefined, 1.3);
  };
  const slurp = () => {
    go('slurp');
    looked = false;
  };
  gull.onTap = () => {
    if (gm === 'innocent' && gt > 0.5) return slurp();
    if (gm !== 'post') return;
    beats++;
    lookT = 3;
    if (has && looked) slurp();
    else if (has) {
      looked = true;
      go('innocent');
    } else if (free()) go('sidle');
    else go('look');
  };
  f.act = () => f.setFrame(mode === 'bite' ? 1 : mode === 'fish' ? 2 : mode === 'gone' ? 3 : 0);
  gull.act = tick => {
    const wing = Math.floor(tick / 2) % 2;
    gull.setFrame(
      gm === 'post'
        ? has
          ? 4
          : 0
        : gm === 'swoop'
          ? 1 + wing
          : gm === 'away'
            ? 16 + wing
            : gm === 'back'
              ? 14 + wing
              : pose
    );
  };
  let pose = 0;
  const arc = (a, b, h, e) => [
    a[0] + (b[0] - a[0]) * e,
    a[1] + (b[1] - a[1]) * e + Math.sin(e * Math.PI) * h,
    a[2] + (b[2] - a[2]) * e
  ];
  const ease = e => e * e * (3 - 2 * e);
  const put = ([x, y, z]) => {
    gull.x = x;
    gull.floatY = gull.y = y;
    gull.z = z;
  };
  /** on tiptoe from one end of the lane to the other: N steps, a stop after each. e 0..1 */
  const tiptoe = (a, b, e) => {
    const n = Math.min(N - 1, Math.floor(e * N)),
      k = Math.min(1, (e * N - n) / 0.55);
    if (k < 1) pose = 10;
    else pose = 11;
    put([a + ((b - a) * (n + ease(k))) / N, deck, laneZ]);
    return n;
  };
  let lastStep = -1;
  /** down to the planks (.5), to the pail (2.2), caught (1.5), back (1.7), up again (.5) */
  const D = [0.5, 2.7, 4.3, 6, 6.5];
  function sidle(was) {
    const cross = q => was < q && gt >= q;
    lookT = 1.2;
    if (gt < D[0]) {
      const e = gt / D[0];
      pose = e < 0.8 ? 1 + (Math.floor(gt / 0.09) % 2) : 11;
      put(arc(home, [laneA, deck, laneZ], 0.22, e));
      lastStep = -1;
    } else if (gt < D[1]) {
      const n = tiptoe(laneA, laneB, (gt - D[0]) / (D[1] - D[0]));
      if (n !== lastStep) S.sfx.click();
      lastStep = n;
    } else if (gt < D[2]) {
      put([laneB, deck, laneZ]);
      // the beak is over the pail; then it feels her looking
      pose = gt < D[1] + 0.25 ? 11 : 12;
      if (cross(D[1] + 0.25)) S.sfx.peep();
      dipT = Math.max(dipT, 0.4);
    } else if (gt < D[3]) {
      const n = tiptoe(laneB, laneA, (gt - D[2]) / (D[3] - D[2]));
      if (n !== lastStep) S.sfx.click();
      lastStep = n;
    } else if (gt < D[4]) {
      pose = 1 + (Math.floor(gt / 0.09) % 2);
      put(arc([laneA, deck, laneZ], home, 0.22, (gt - D[3]) / (D[4] - D[3])));
    } else {
      put(home);
      go('post');
    }
  }
  return {
    f,
    gull,
    tail,
    state: () => ({ frame: f.frame, mode, fish, stolen, gull: gm, tail: has, beats, pose: gull.frame, at: [gull.x, gull.y, gull.z] }),
    step({ dt }) {
      if (mode) t += dt;
      if (mode === 'bite' && t > 0.9) {
        mode = 'fish';
        t = 0;
        fish++;
        f.hopV = 1.3;
        S.sfx.hop();
      } else if (mode === 'fish' && t > 1.0 && gm === 'post') {
        // the gull has seen it (and what it still has in its beak has to go down first)
        if (has) slurp();
        else {
          go('swoop');
          S.sfx.click();
        }
      } else if (mode === 'gone' && t > 3.2) mode = null;
      const was = gt;
      gt += dt;
      const cross = q => was < q && gt >= q;
      if (gm === 'swoop') {
        // over her head, and down onto the fish
        const e = Math.min(1, gt / 1.1),
          to = fishAt(),
          p = arc(from, to, 0.95, ease(e));
        p[2] = from[2] + (to[2] - from[2]) * Math.pow(e, 4);
        put(p);
        if (e >= 1) {
          go('away');
          has = true;
          looked = false;
          mode = 'gone';
          t = 0;
          stolen++;
          S.sfx.boing();
          S.confetti(gull.x, gull.floatY + 0.3, gull.z, ['#fbf7ee', '#cfd8e0'], 6, undefined, 1.0);
        }
      } else if (gm === 'away') {
        // off with it, out over the water beyond the jetty's end and up, away from the camera
        const e = Math.min(1, gt / 3.0);
        put(arc(from, [from[0] + face * 7, from[1] + 2.6, from[2] + 1.5], 0.6, e));
        if (e >= 1) {
          go('gone');
          gull.g.visible = false;
        }
      } else if (gm === 'gone' && gt > 3.5) {
        put(out);
        go('back');
        gull.g.visible = true;
      } else if (gm === 'back') {
        const e = Math.min(1, gt / 2.6);
        put(arc(from, home, 0.4, ease(e)));
        gull.face = home[0] > from[0] ? 1 : -1;
        if (e >= 1) {
          gull.face = face;
          go('post');
        }
      } else if (gm === 'innocent') {
        lookT = 1.2;
        // up in the air, then back at her: still there? up in the air again
        pose = gt < 1.4 ? 5 : gt < 2.1 ? 6 : gt < 3.2 ? 5 : gt < 3.8 ? 6 : 5;
        if (cross(0.25)) S.sfx.whistle?.();
        if (gt > 4.6) go('post');
      } else if (gm === 'slurp') {
        lookT = 1.2;
        pose = gt < 0.35 ? 4 : gt < 0.75 ? 7 : gt < 1.1 ? 8 : gt < 2 ? 9 : 13;
        if (cross(0.35)) S.sfx.squeak();
        if (cross(1.1)) {
          has = false;
          S.sfx.gulp();
        }
        if (gt > 3.6) go('post');
      } else if (gm === 'sidle') sidle(was);
      else if (gm === 'look') {
        lookT = 1;
        pose = 12;
        if (cross(0.02)) S.sfx.peep();
        if (gt > 1.5) go('post');
      }
      // the fish in the pail ducks when the beak comes over it
      dipT = Math.max(0, dipT - dt);
      dip += ((dipT > 0 ? 1 : 0) - dip) * Math.min(1, dt * 9);
      tail.floatY = tail.y = TAIL - dip * 0.24;
      tail.lean = Math.sin(e0 * 1.6) * 0.1;
      e0 += dt;
      if (lookT > 0) {
        lookT -= dt;
        if (!S.playing() && Math.hypot(S.girl.x - px, S.girl.z - pz) < 5)
          S.lens({ anchor: true, span: 7.4, tall: 4.8, rise: 0.32, ax: px + face * 0.5, az: pz + 0.6, fx: 0.3, fz: 0.3, ly: 0.35, min: 4 });
      }
    }
  };
}
