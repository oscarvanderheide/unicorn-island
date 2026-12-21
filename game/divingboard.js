// The diving board in the bathing bay (Oscar, 2026-12-17: "the lagoon could be made larger ... and there could be like a
// diving board"). A little jetty of planks runs out from the sand over the water to a square platform on posts, and from the
// platform's side a white springboard with a blue stripe sticks out over the water. The whole thing is turned on the
// diagonal (Oscar: "the board should be more diagonal, otherwise you only see its sides", and then "the wooden structure needs
// to be adjusted too"): jetty, platform, rails, posts and board are one piece in a frame of their own, turned together, so from
// the camera each shows its top and one side.
// A tap on the board (or the platform) and she walks there, out along the board to its tip, bounces on it twice (the board
// bends under her and springs back, a soft boing each time), and jumps off in a high arc, turning head over heels once on the
// way, and lands in the water with a splash and rings. Then she swims. She can also simply walk out on the board and off its
// end. The board rests on its stand: it only bends while she is on it.
import { THREE, paper } from './kit.js';

const WOOD = '#c9a878',
  POST = '#8d6a48',
  BOARD = '#f4f0e4',
  STRIPE = '#5aa9b8';

/** `o`: { top (the water's top), shore(x) (the sand's south edge at x), x (the jetty's middle), deck (its height), splash(x, z, n, v, up),
 *  ripple(x, z), W([x, z]) (a place of the set into the world's measure) } */
export function divingBoard(S, o) {
  const { girl, sfx } = S,
    { top, deck, W } = o;
  const g = new THREE.Group();
  g.userData.live = false;
  S.root.add(g);
  // the frame: its origin is the jetty's foot on the shore's edge (`F`, the set's measure), its z runs out along the jetty,
  // its x across it; the board points along -x. All of it turned by ANG about the foot
  const ANG = 0.62,
    C = Math.cos(ANG),
    Sn = Math.sin(ANG),
    F = [o.x, o.shore(o.x)],
    /** a place of the frame in the set's measure */
    P = (x, z) => [F[0] + x * C + z * Sn, F[1] - x * Sn + z * C],
    /** a place of the set's measure in the frame */
    Q = (x, z) => [(x - F[0]) * C - (z - F[1]) * Sn, (x - F[0]) * Sn + (z - F[1]) * C];
  g.position.set(F[0], 0, F[1]);
  g.rotation.y = ANG;
  const JW = 0.4, // (half the jetty's width)
    PL0 = 4.2, // (where the platform begins, along the jetty)
    PL1 = PL0 + 1.5,
    PW = 0.7,
    bz = (PL0 + PL1) / 2, // (the board's line)
    BASE = -PW + 0.4, // (where it rests on its stand)
    LEN = 2.15,
    steps = 3,
    run = 0.34,
    rise = 0.16,
    landing = deck + steps * rise,
    foot = PL0 - steps * run,
    BOARD_Y = landing + 0.15, // (the board's top, at rest)
    TREAD = deck - 0.1;
  const along = s => P(BASE - s, bz), // (a place s along the board from its base)
    TIP = along(LEN);

  const box = (w, h, d, x, y, z, col, cast = true) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), paper(col));
    m.position.set(x, y, z);
    m.castShadow = cast;
    return m;
  };
  const rectFloor = (h, x0, z0, x1, z1) => S.floor(h, [P(x0, z0), P(x1, z0), P(x1, z1), P(x0, z1)]);
  const plat = new THREE.Group(); // (the platform's planks: a tap on them is a tap on the board)
  g.add(plat);
  const planks = (x0, z0, x1, z1, into = g, height = deck) => {
    // (laid across the way, as the pier's are)
    for (let z = z0; z < z1 - 0.01; z += 0.32) {
      const d = Math.min(0.28, z1 - z);
      into.add(box(x1 - x0 + 0.08, 0.06, d, (x0 + x1) / 2, height - 0.03, z + d / 2, WOOD));
    }
  };
  // the step up from the sand, the walk, the platform
  g.add(box(2 * JW + 0.1, 0.1, 0.42, 0, TREAD - 0.05, -0.3, WOOD));
  planks(-JW, 0, JW, foot);
  planks(-PW, PL0, PW, PL1, plat, landing);
  rectFloor(TREAD, -JW, -0.5, JW, -0.08);
  rectFloor(deck, -JW, -0.08, JW, foot);
  // Three low steps. The treads are part of the tap target and the ordinary walking floor.
  for (let i = 0; i < steps; i++) {
    const z = foot + i * run,
      h = deck + (i + 1) * rise;
    plat.add(box(2 * JW + 0.08, rise, run - 0.01, 0, h - rise / 2, z + run / 2, WOOD));
    rectFloor(h, -JW, z, JW, z + run);
  }
  rectFloor(landing, -PW, PL0, PW, PL1);
  // posts down into the water: along the jetty every other plank pair, at the platform's four corners (taller there, so
  // the rail posts show)
  const post = (x, z, h, topY) => g.add(box(0.11, h, 0.11, x, topY - h / 2, z, POST));
  for (let z = 0.7; z < foot - 0.3; z += 1.0)
    for (const x of [-JW, JW]) post(x, z, deck + 0.2 - (top - 0.3), deck + 0.2);
  for (const [x, z] of [
    [-PW + 0.04, PL0 + 0.04],
    [PW - 0.04, PL0 + 0.04],
    [-PW + 0.04, PL1 - 0.04],
    [PW - 0.04, PL1 - 0.04]
  ])
    post(x, z, landing + 0.5 - (top - 0.3), landing + 0.5);
  for (const x of [-JW, JW]) {
    post(x, foot, deck + 0.5 - (top - 0.3), deck + 0.5);
    post(x, PL0, landing + 0.5 - (top - 0.3), landing + 0.5);
    const rail = box(
      0.06,
      0.06,
      steps * Math.hypot(run, rise),
      x,
      deck + 0.43 + (steps * rise) / 2,
      (foot + PL0) / 2,
      POST
    );
    rail.rotation.x = -Math.atan2(rise, run);
    g.add(rail);
  }
  // a low rail round the platform's east side and far end (the board side and the jetty side stay open)
  g.add(box(0.04, 0.04, PL1 - PL0, PW - 0.04, landing + 0.34, bz, POST, false));
  g.add(box(2 * PW, 0.04, 0.04, 0, landing + 0.34, PL1 - 0.04, POST, false));
  // the stand the board rests on, and the board: a pivot at its base, so it can bend
  g.add(box(0.7, 0.14, 0.4, BASE - 0.05, landing + 0.07, bz, POST));
  const pivot = new THREE.Group();
  pivot.position.set(BASE, BOARD_Y - 0.035, bz);
  g.add(pivot);
  pivot.add(box(LEN, 0.07, 0.4, -LEN / 2, 0, 0, BOARD));
  // the blue stripe down its middle and one across its tip
  pivot.add(box(LEN - 0.3, 0.075, 0.07, -LEN / 2 - 0.05, 0.002, 0, STRIPE, false));
  pivot.add(box(0.1, 0.075, 0.4, -LEN + 0.06, 0.002, 0, STRIPE, false));
  // (a hit pad: a finger finds the thin board by something bigger)
  const hit = new THREE.Mesh(
    new THREE.BoxGeometry(LEN + 0.4, 0.5, 0.9),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hit.position.set(BASE - LEN / 2, BOARD_Y, bz);
  g.add(hit);
  // she can walk out on it (and off its end), as on the pier
  rectFloor(BOARD_Y - 0.03, BASE - LEN, bz - 0.2, BASE, bz + 0.2);

  /* ---------------- the jump ---------------- */
  const STAND = along(LEN - 0.4), // (where she stands to bounce)
    FLY = 1.15,
    LAND = along(LEN + 1.9);
  let mode = null,
    t = 0,
    dip = 0, // (how far the board is bent down, radians)
    jumps = 0,
    boings = 0,
    from = [0, 0],
    ufrom = [0, 0, 0];
  const [ox, oz] = W([0, 0]); // (the set's origin in the world: the set's measure plus this is hers)
  const toy = {
    look: [0, 0],
    at: () => [girl.x, girl.z],
    step(dt) {
      dt = Math.min(dt, 0.05); // (a long frame does not throw her across the water)
      t += dt;
      toy.look = [girl.x, girl.z];
      girl.view = 'side';
      girl.face = -1;
      if (mode === 'walk') {
        // along the board to its tip: it bends a little under her
        const k = Math.min(1, t / 1.5);
        girl.x = from[0] + (STAND[0] + ox - from[0]) * k;
        girl.z = from[1] + (STAND[1] + oz - from[1]) * k;
        girl.walking = k < 1;
        dip = 0.05 * Math.max(0, (k - 0.3) / 0.7);
        if (k >= 1) {
          mode = 'bounce';
          t = 0;
          girl.walking = false;
          boings = 0;
        }
      } else if (mode === 'bounce') {
        // two bounces, the second higher: down on the board, up in the air, down again
        const T = 0.55,
          n = Math.floor(t / T),
          k = (t % T) / T,
          up = Math.sin(k * Math.PI);
        if (n > boings && n <= 2) {
          boings = n;
          sfx.boing();
        }
        girl.lift = up * (n ? 0.5 : 0.25);
        dip = 0.05 + (1 - up) * 0.04;
        if (n >= 2) {
          mode = 'fly';
          t = 0;
          sfx.boing();
          sfx.whoosh();
          dip = 0.14; // (the board gives its last push)
          girl.lift = 0.001;
          from = [girl.x, girl.z];
        }
      } else if (mode === 'fly') {
        const k = Math.min(1, t / FLY);
        girl.x = from[0] + (LAND[0] + ox - from[0]) * k;
        girl.z = from[1] + (LAND[1] + oz - from[1]) * k;
        // up in a high arc and down into the water, turning once over
        // Carry the baseline with her across the drop from the raised tip to the water.
        girl.floatY = girl.y = BOARD_Y + (top - BOARD_Y) * k;
        girl.lift = Math.sin(k * Math.PI) * 1.25;
        girl.lean = k < 0.85 ? (-k / 0.85) * Math.PI * 2 * girl.face : 0;
        dip = Math.max(0, 0.14 * (1 - t / 0.25) * Math.cos(t * 30)); // (the board springs back and shivers)
        if (k >= 1) {
          girl.floatY = undefined;
          jumps++;
          sfx.splash();
          o.splash(girl.x, girl.z, 22, 3.2, 0.3);
          setTimeout(() => sfx.splash(), 140);
          o.ripple(girl.x, girl.z);
          mode = 'in';
          t = 0;
          dip = 0;
          girl.lean = 0;
          girl.lift = 0;
          ufrom = [S.uni.x, S.uni.z, S.uni.y];
          if (S.uni.away) S.stopPlay();
        }
      } else if (mode === 'in') {
        // her unicorn, left on the platform, jumps in after her (it hops across, it does not appear beside her)
        const u = S.uni,
          k = Math.min(1, t / 0.9);
        u.x = ufrom[0] + (girl.x + 0.8 - ufrom[0]) * k;
        u.z = ufrom[1] + (girl.z + 0.15 - ufrom[1]) * k;
        u.lift = Math.max(0.001, ufrom[2] + 0.1 + (top - ufrom[2]) * k + Math.sin(k * Math.PI) * 0.8 - (u.y ?? deck));
        if (k >= 1) {
          sfx.splash();
          o.splash(u.x, u.z, 10, 2.2, 0.2);
          S.stopPlay();
        }
      }
      // (the board bends about its base, its tip down)
      pivot.rotation.z = dip;
    }
  };
  const go = () => {
    if (S.playing() || mode) return;
    const start = () => {
      if (S.playing() || mode) return;
      mode = 'walk';
      t = 0;
      from = [girl.x, girl.z];
      toy.look = [girl.x, girl.z];
      girl.poseName = null;
      if (!S.uni.away) S.uni.busy = true; // (it waits on the platform)
      S.play(toy);
    };
    const toBoard = () => S.walkThen(...W(P(0, bz)), start, 0.35);
    // on the jetty already (not swimming, between its rails): straight out. From the sand or the water: first to its foot
    const [lx, lz] = Q(girl.x - ox, girl.z - oz),
      onJetty = !girl.swimming && Math.abs(lx) < 1.0 && lz > -0.3 && lz < PL1 + 0.3;
    if (onJetty) toBoard();
    else S.walkThen(...W(P(0, -0.5)), toBoard, 0.6);
  };
  // a tap on the board or the platform (not the jetty: that one is for walking on)
  S.tap(pivot, go, 'springplank');
  S.tap(hit, go);
  S.tap(plat, go);

  return {
    toy,
    /** the tip of the board and its line (the set's measure) */
    tip: TIP,
    /** where she stands on the platform, by the board's foot */
    platform: P(0, bz),
    state: () => ({ mode, jumps, dip, at: [girl.x, girl.z], tip: TIP }),
    go,
    step(dt) {
      // (stopped from outside, she is no longer on the board)
      if (mode && S.playing() !== toy) {
        if (mode === 'fly') girl.floatY = undefined;
        mode = null;
        girl.lean = 0;
      }
      // a board she is not on springs back to rest
      if (!mode) {
        dip *= Math.exp(-dt * 8);
        pivot.rotation.z = dip;
      }
    }
  };
}
