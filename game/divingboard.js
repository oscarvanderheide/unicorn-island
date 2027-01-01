// The diving tower at the quiet west end of the bathing bay. A jetty of planks runs out from the sand over the water, steps up
// to a high platform on red and white posts with a pennant and a life ring, and a springboard sticks out from its side over
// the open water. A ladder hangs from the platform's end down into the water, on the side the camera sees. The whole thing is
// turned on the diagonal, so from the camera each part shows its top and one side.
//   a tap on the board   she goes there (up the ladder when she is swimming, else along the jetty) and walks out to its tip,
//                        where she bounces; the camera comes down low and close and the film bars slide in. A tap as her
//                        feet meet the board sends her higher; the third good one (or seven bounces) launches her, tucked
//                        up, head over heels (twice from high up), slowly at the top. Her unicorn jumps in after her
//   a tap on the ladder  she climbs up and stands on the platform, to look or walk about. Up there already (or on the
//                        jetty), she climbs down it into the water
// The board rests on its stand: it only bends while she is on it.
import { THREE, paper, clamp } from './kit.js';
import { somersault, readySomersault } from './somersault.js';

const WOOD = '#c9a878',
  POST = '#8d6a48',
  BOARD = '#f4f0e4',
  STRIPE = '#5aa9b8',
  RED = '#d9574a',
  WHITE = '#fbf5ea';

/** `o`: { top (the water's top), shore(x) (the sand's south edge at x), x (the jetty's middle), deck (its height), splash(x, z, n, v, up),
 *  ripple(x, z), W([x, z]) (a place of the set into the world's measure) } */
export function divingBoard(S, o) {
  const { girl, sfx } = S,
    { top, deck, W } = o;
  const g = new THREE.Group();
  g.userData.live = false;
  S.root.add(g);
  // the frame: its origin is the jetty's foot on the shore's edge (`F`, the set's measure), its z runs out along the jetty,
  // its x across it; the board points along +x. All of it turned by ANG about the foot
  const ANG = -0.62,
    C = Math.cos(ANG),
    Sn = Math.sin(ANG),
    // (its foot half a step out from the sand's edge: nearer it crowded the treasure's mark, which stands alone)
    F = [o.x, o.shore(o.x) + 0.45],
    /** a place of the frame in the set's measure */
    P = (x, z) => [F[0] + x * C + z * Sn, F[1] - x * Sn + z * C],
    /** a place of the set's measure in the frame */
    Q = (x, z) => [(x - F[0]) * C - (z - F[1]) * Sn, (x - F[0]) * Sn + (z - F[1]) * C];
  g.position.set(F[0], 0, F[1]);
  g.rotation.y = ANG;
  const JW = 0.56, // (half the jetty's width: between its posts she passes, riding too)
    PL0 = 3.7, // (where the platform begins, along the jetty)
    PL1 = PL0 + 1.5,
    PW = 0.7,
    bz = (PL0 + PL1) / 2, // (the board's line)
    BASE = PW - 0.4, // (where it rests on its stand)
    LEN = 2.15,
    steps = 5,
    run = 0.3,
    rise = 0.16,
    landing = deck + steps * rise,
    foot = PL0 - steps * run,
    BOARD_Y = landing + 0.15, // (the board's top, at rest)
    TREAD = deck - 0.1;
  const along = s => P(BASE + s, bz), // (a place s along the board from its base)
    TIP = along(LEN);

  const box = (w, h, d, x, y, z, col, cast = true) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), paper(col));
    m.position.set(x, y, z);
    m.castShadow = cast;
    return m;
  };
  const rectFloor = (h, x0, z0, x1, z1) => (S.floor(h, [P(x0, z0), P(x1, z0), P(x1, z1), P(x0, z1)]).tread = 'wood');
  const plat = new THREE.Group(); // (the platform's planks: a tap on them is a tap on the board)
  g.add(plat);
  const planks = (x0, z0, x1, z1, into = g, height = deck) => {
    // (laid across the way, as the pier's are)
    for (let z = z0; z < z1 - 0.01; z += 0.32) {
      const d = Math.min(0.28, z1 - z);
      into.add(box(x1 - x0 + 0.08, 0.06, d, (x0 + x1) / 2, height - 0.03, z + d / 2, WOOD));
    }
  };
  /** a post in bands of red and white, down into the water (the bands meet, none lies over another) */
  const striped = (x, z, bottom, topY) => {
    for (let y = topY, i = 0; y > bottom + 0.01; y -= 0.2, i++) {
      const h = Math.min(0.2, y - bottom);
      g.add(box(0.13, h, 0.13, x, y - h / 2, z, i % 2 ? WHITE : RED));
    }
  };
  // the step up from the sand, the walk, the platform
  // (and a first board level with the dry sand, reaching back to it: the foot stands out over the sand's edge, where the
  // ground has already dropped too far for one step)
  g.add(box(2 * JW + 0.1, 0.1, 0.44, 0, deck - 0.25, -0.72, WOOD));
  rectFloor(deck - 0.2, -JW, -0.95, JW, -0.5);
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
  // (the stand under the board's foot and the board over the planks are walked on, not through: before the platform's
  // floor, since the first floor that holds a spot wins)
  rectFloor(BOARD_Y - 0.03, BASE - 0.4, bz - 0.2, PW, bz + 0.2);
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
    striped(x, z, top - 0.3, landing + 0.5);
  for (const x of [-JW, JW]) {
    post(x, foot, deck + 0.5 - (top - 0.3), deck + 0.5);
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
  // a low rail on the side away from the board, and on either hand of the ladder at the far end
  g.add(box(0.04, 0.04, PL1 - PL0, -PW + 0.04, landing + 0.34, bz, POST, false));
  const GAP = 0.3; // (half the ladder's opening)
  for (const x of [-(PW + GAP) / 2, (PW + GAP) / 2])
    g.add(box(PW - GAP, 0.04, 0.04, x, landing + 0.34, PL1 - 0.04, POST, false));
  // a life ring hung on the side rail, and a pennant on the back corner post
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.13, 0.25, 12),
    paper(RED, { extra: { side: THREE.DoubleSide } })
  );
  ring.position.set(-PW - 0.02, landing + 0.2, bz + 0.2);
  ring.rotation.y = Math.PI / 2;
  g.add(ring);
  g.add(box(0.05, 0.8, 0.05, -PW + 0.04, landing + 0.9, PL0 + 0.04, POST));
  const flag = new THREE.Mesh(
    new THREE.ShapeGeometry(
      new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0.5, -0.14), new THREE.Vector2(0, -0.3)])
    ),
    paper('#f2c65c', { extra: { side: THREE.DoubleSide } })
  );
  flag.position.set(-PW + 0.07, landing + 1.28, PL0 + 0.04);
  g.add(flag);
  // the ladder: two rails from under the water up over the platform's end, and its rungs
  const ladder = new THREE.Group(),
    LZ = PL1 + 0.12,
    RUNGS = Math.ceil((landing - top) / 0.22);
  g.add(ladder);
  for (const x of [-0.24, 0.24])
    ladder.add(box(0.07, landing + 0.45 - (top - 0.35), 0.07, x, (landing + 0.45 + top - 0.35) / 2, LZ, WHITE));
  for (let i = 0; i < RUNGS; i++) ladder.add(box(0.41, 0.05, 0.05, 0, top + 0.08 + i * 0.22, LZ, STRIPE, false));
  const ladderHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, landing - top + 0.6, 0.4),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  ladderHit.position.set(0, (landing + top) / 2 + 0.2, LZ);
  ladder.add(ladderHit);
  // the stand the board rests on, and the board: a pivot at its base, so it can bend
  // (no higher than the board's underside: two faces in one place flickered)
  g.add(box(0.7, 0.08, 0.4, BASE - 0.05, landing + 0.04, bz, POST));
  const pivot = new THREE.Group();
  pivot.position.set(BASE, BOARD_Y - 0.035, bz);
  g.add(pivot);
  pivot.add(box(LEN, 0.07, 0.4, LEN / 2, 0, 0, BOARD));
  // the blue stripe down its middle and one across its tip
  pivot.add(box(LEN - 0.4, 0.012, 0.07, (LEN - 0.4) / 2 + 0.1, 0.043, 0, STRIPE, false));
  pivot.add(box(0.1, 0.012, 0.36, LEN - 0.11, 0.043, 0, STRIPE, false));
  // (a hit pad: a finger finds the thin board by something bigger)
  const hit = new THREE.Mesh(
    new THREE.BoxGeometry(LEN + 0.4, 0.5, 0.9),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hit.position.set(BASE + LEN / 2, BOARD_Y, bz);
  g.add(hit);
  // she can walk out on it (and off its end), as on the pier
  rectFloor(BOARD_Y - 0.03, BASE, bz - 0.2, BASE + LEN, bz + 0.2);

  /* ---------------- the jump ---------------- */
  const STAND = along(LEN - 0.4), // (where she stands to bounce)
    UPS = [0.25, 0.55, 0.95, 1.4], // (how high a bounce goes: one step up for each tap in time)
    BOUNCES = 7, // (after so many she jumps however high she is: nothing is asked of her)
    LAND = along(LEN + 1.4),
    LADDER = P(0, PL1 + 0.4), // (in the water at the ladder's foot)
    UP = P(0, PL1 - 0.3), // (on the platform, at its top)
    CLIMB = 2.1;
  let mode = null,
    t = 0,
    dip = 0, // (how far the board is bent down, radians)
    jumps = 0,
    boings = 0,
    power = 0, // (how high she bounces, an index of UPS)
    armed = false, // (tapped in time: the next bounce is higher)
    air = 1.25, // (how long the big jump takes)
    then = null, // (after the ladder: 'jump', or she just stands)
    from = [0, 0],
    ufrom = [0, 0, 0];
  const [ox, oz] = W([0, 0]); // (the set's origin in the world: the set's measure plus this is hers)
  /** her feet on what is under them: the planks, the stand, and the board, which bends down towards its tip */
  const standOn = () => {
    const s = Q(girl.x - ox, girl.z - oz)[0] - BASE;
    girl.y = landing + (BOARD_Y - landing) * clamp((s + 0.6) / 0.2, 0, 1) - Math.max(0, s) * Math.sin(dip);
  };
  const film = () => mode === 'bounce' || mode === 'fly' || mode === 'in';
  // (low and close, from where the arc shows against the sea)
  const SHOT = {
    span: 8.4,
    tall: 5.4,
    rise: 0.24,
    riseTall: 0.34,
    ly: 0.1,
    fy: 1,
    fx: 1,
    fz: 1,
    lag: 1,
    dof: 0.6,
    range: 2.6
  };
  const MID = W([along(LEN + 0.6)[0], along(LEN + 0.6)[1] + 0.5]);
  /** how long one bounce takes: the higher, the longer */
  const beat = () => 0.68 + power * 0.12;
  const tap = () => {
    if (mode !== 'bounce' || armed) return;
    const k = t / beat();
    // (in time: from a little before her feet meet the board to a little after)
    if (k > 0.2 && k < 0.62) return;
    armed = true;
    sfx.note([659, 784, 988, 1175][power]);
    S.confetti(girl.x, BOARD_Y + 0.1, girl.z + 0.1, ['#fff6d0', '#f2c65c', '#fcf8f1'], 8, undefined, 1.4);
  };
  const toy = {
    // (a tap anywhere is for the bounce)
    touch() {
      tap();
      return true;
    },
    rate: 2.2,
    get walks() {
      return mode === 'walk';
    },
    get cinema() {
      return film();
    },
    get shot() {
      return film() ? SHOT : null;
    },
    look: [0, 0],
    at: () => [girl.x, girl.z],
    step(dt, inp) {
      dt = Math.min(dt, 0.05); // (a long frame does not throw her across the water)
      if (inp?.act) tap();
      t += dt;
      toy.look = film() ? MID : [girl.x, girl.z];
      // (the higher she bounces, the more sky: the somersault stays in the picture)
      SHOT.ly = 0.1 + power * 0.25;
      SHOT.tall = 5.4 + power * 0.45;
      girl.view = 'side';
      girl.face = 1;
      if (mode === 'climb') {
        // up the ladder hand over hand, her back to us, and at the top a step onto the planks
        const k = Math.min(1, t / CLIMB),
          c0 = Math.min(1, k / 0.82) * RUNGS,
          // (rung by rung: a reach, a pull, a moment's rest)
          c = (Math.floor(c0) + Math.min(1, (c0 % 1) / 0.65)) / RUNGS,
          q = Math.max(0, (k - 0.82) / 0.18),
          foot = [LADDER[0] + ox, LADDER[1] + oz],
          rung = Math.floor(c0);
        girl.view = 'back';
        girl.poseName = q ? null : rung % 2 ? 'up' : 'hold';
        girl.x = foot[0] + (UP[0] + ox - foot[0]) * q;
        girl.z = foot[1] + (UP[1] + oz - foot[1]) * q;
        girl.floatY = girl.y = top;
        girl.lift = Math.max(0.001, (landing - top) * Math.min(1, c));
        if (rung !== Math.floor(Math.min(1, (t - dt) / CLIMB / 0.82) * RUNGS)) sfx.click();
        if (k >= 1) {
          girl.floatY = undefined;
          girl.y = landing;
          girl.lift = 0;
          girl.poseName = null;
          if (then === 'jump') {
            mode = 'walk';
            t = 0;
            from = [girl.x, girl.z];
          } else S.stopPlay();
        }
      } else if (mode === 'down') {
        // and down it: a step back over the edge, then rung by rung, her back to us, into the water
        const k = Math.min(1, t / CLIMB),
          q = Math.min(1, k / 0.18),
          c0 = Math.max(0, (k - 0.18) / 0.82) * RUNGS,
          c = (Math.floor(c0) + Math.min(1, (c0 % 1) / 0.65)) / RUNGS,
          rung = Math.floor(c0);
        girl.view = 'back';
        girl.poseName = k < 0.18 ? null : rung % 2 ? 'up' : 'hold';
        girl.x = from[0] + (LADDER[0] + ox - from[0]) * q;
        girl.z = from[1] + (LADDER[1] + oz - from[1]) * q;
        girl.floatY = girl.y = top;
        girl.lift = Math.max(0.001, (landing - top) * (1 - Math.min(1, c)));
        if (rung !== Math.floor((Math.max(0, (t - dt) / CLIMB - 0.18) / 0.82) * RUNGS)) sfx.click();
        if (k >= 1) {
          girl.floatY = undefined;
          girl.lift = 0;
          girl.poseName = null;
          girl.plunge = 0.6;
          sfx.splash(0.5);
          o.splash(girl.x, girl.z, 10, 2, 0.15);
          o.ripple(girl.x, girl.z);
          S.stopPlay();
        }
      } else if (mode === 'walk') {
        // along the board to its tip: it bends a little under her
        const k = Math.min(1, t / 2.2);
        // (first onto the board's own line, then along it: cutting the corner she stepped off the planks into the water)
        const root = W(P(0, bz)),
          a = k < 0.25 ? from : root,
          b = k < 0.25 ? root : W(STAND),
          u = k < 0.25 ? k / 0.25 : (k - 0.25) / 0.75;
        girl.x = a[0] + (b[0] - a[0]) * u;
        girl.z = a[1] + (b[1] - a[1]) * u;
        girl.dirX = b[0] - a[0];
        girl.dirZ = b[1] - a[1];
        dip = 0.05 * Math.max(0, (k - 0.3) / 0.7);
        standOn();
        if (k >= 1) {
          mode = 'bounce';
          t = 0;
          boings = 0;
          power = 0;
          armed = false;
        }
      } else if (mode === 'bounce') {
        // up and down on the tip. Tapped in time, the next one is higher; high enough, it throws her off
        const T = beat(),
          k = Math.min(1, t / T),
          up = Math.sin(k * Math.PI);
        girl.lift = Math.max(0.001, up * UPS[power]);
        girl.poseName = up > 0.55 && power ? 'up' : null;
        // (her feet on it, the board gives: the harder she comes down the more)
        dip = 0.04 + (1 - Math.min(1, up * 2.5)) * (0.05 + power * 0.025 + (armed ? 0.02 : 0));
        standOn();
        if (t >= T) {
          t -= T;
          boings++;
          sfx.boing();
          if (armed) {
            armed = false;
            power++;
          }
          if (power >= UPS.length - 1 || boings >= BOUNCES) {
            mode = 'fly';
            t = 0;
            air = 1.15 + power * 0.15;
            sfx.whoosh();
            dip = 0.14 + power * 0.02; // (the board gives its last push)
            girl.lift = 0.001;
            girl.poseName = 'up';
            from = [girl.x, girl.z];
          }
        }
      } else if (mode === 'fly') {
        // (at the top of the arc time goes slowly: a moment to see her hang there, upside down)
        const u0 = t / air;
        if (u0 > 0.34 && u0 < 0.6) t -= dt * 0.55;
        const k = Math.min(1, t / air),
          turns = power >= 2 ? 2 : 1;
        girl.x = from[0] + (LAND[0] + ox - from[0]) * k;
        girl.z = from[1] + (LAND[1] + oz - from[1]) * k;
        // Carry the baseline with her across the drop from the raised tip to the water.
        girl.floatY = girl.y = BOARD_Y + (top - BOARD_Y) * k;
        girl.lift = Math.sin(k * Math.PI) * (0.9 + power * 0.3);
        somersault(girl, k, turns);
        dip = Math.max(0, 0.14 * (1 - t / 0.25) * Math.cos(t * 30)); // (the board springs back and shivers)
        if (k >= 1) {
          somersault(girl, null);
          girl.floatY = undefined;
          // (stretched as she came, until she is under)
          girl.poseName = 'up';
          girl.drawNow();
          // (on down with the speed of her fall: that of the arc above at its end)
          girl.plunge = (Math.PI * (0.9 + power * 0.3) + BOARD_Y - top) / air;
          jumps++;
          sfx.splash();
          o.splash(girl.x, girl.z, 20 + power * 8, 3 + power * 0.5, 0.3);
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
        if (t > 0.3) girl.poseName = null;
        // her unicorn, left on the platform, jumps in after her (it hops across, it does not appear beside her)
        const u = S.uni,
          k = Math.min(1, t / 0.9);
        u.x = ufrom[0] + (girl.x + 0.8 - ufrom[0]) * k;
        u.z = ufrom[1] + (girl.z + 0.15 - ufrom[1]) * k;
        // (its own baseline all the way, so that the planks it passes over do not snatch it up)
        u.floatY = u.y = ufrom[2] + (top - ufrom[2]) * k;
        u.lift = Math.max(0.001, Math.sin(k * Math.PI) * 0.9);
        if (k >= 1) {
          u.lift = 0;
          u.floatY = undefined;
          if (!u.splashed) {
            u.splashed = true;
            u.plunge = (Math.PI * 0.9 + Math.max(0, ufrom[2] - top)) / 0.9;
            sfx.splash();
            o.splash(u.x, u.z, 14, 2.4, 0.2);
          }
          if (t > 2) S.stopPlay(); // (the picture stays until the two of them have come up again)
        }
      }
      // (the board bends about its base, its tip down)
      pivot.rotation.z = -dip;
    }
  };
  /** `what`: 'jump', or 'up' (only climb up) */
  const go = (what = 'jump') => {
    if (S.playing() || mode) return;
    const begin = first => {
      if (S.playing() || mode) return;
      mode = first;
      then = what;
      t = 0;
      from = [girl.x, girl.z];
      toy.look = [girl.x, girl.z];
      girl.poseName = null;
      S.uni.splashed = false;
      if (what === 'jump') readySomersault(girl);
      if (!S.uni.away) S.uni.busy = true; // (it waits for her to jump)
      S.play(toy);
    };
    // on the jetty already (not swimming, between its rails): straight out. From the water: to the ladder. From the sand:
    // first to the jetty's foot
    const [lx, lz] = Q(girl.x - ox, girl.z - oz),
      onJetty = !girl.swimming && Math.abs(lx) < 1.0 && lz > -0.3 && lz < PL1 + 0.3,
      toBoard = () => S.walkThen(...W(P(0, bz)), () => begin('walk'), 0.35);
    const from2 = ([x, z]) => Math.hypot(x + ox - girl.x, z + oz - girl.z),
      ladderNearer = girl.swimming && from2(LADDER) < from2(P(0, -0.5));
    // (up on the tower already, the ladder is the way down: not all the way round by the sand)
    if (what === 'up' && onJetty) S.walkThen(...W(UP), () => begin('down'), 0.35);
    else if (ladderNearer || what === 'up') S.walkThen(...W(LADDER), () => begin('climb'), 0.5);
    else if (onJetty) toBoard();
    else S.walkThen(...W(P(0, -0.5)), toBoard, 0.6);
  };
  // a tap on the board or the platform (not the jetty: that one is for walking on)
  S.tap(pivot, () => go(), 'springplank');
  S.tap(hit, () => go());
  S.tap(plat, () => go());
  S.tap(ladderHit, () => go('up'), 'trapje');

  return {
    toy,
    /** the tip of the board and its line (the set's measure) */
    tip: TIP,
    /** where she stands on the platform, by the board's foot */
    platform: P(0, bz),
    state: () => ({
      mode,
      walking: !!girl.walking,
      frame: girl.frame,
      jumps,
      dip,
      power,
      boings,
      beat: mode === 'bounce' ? t / beat() : null,
      at: [girl.x, girl.z],
      tip: TIP
    }),
    tap,
    go,
    ladder: LADDER,
    /** how far (x, z) (the set's measure) is from the jetty, the platform, the ladder and the water under the springboard, below 0 in it */
    away: (x, z) => {
      const [lx, lz] = Q(x, z),
        off = (x0, z0, x1, z1) => {
          const dx = Math.max(x0 - lx, lx - x1),
            dz = Math.max(z0 - lz, lz - z1);
          return dx < 0 && dz < 0 ? Math.max(dx, dz) : Math.hypot(Math.max(0, dx), Math.max(0, dz));
        };
      return Math.min(off(-PW - 0.1, -1, PW + 0.1, PL1 + 0.3), off(0, bz - 0.3, BASE + LEN + 0.15, bz + 0.3));
    },
    step(dt) {
      // (stopped from outside, she is no longer on the board)
      if (mode && S.playing() !== toy) {
        if (mode === 'fly' || mode === 'climb' || mode === 'down') girl.floatY = undefined;
        somersault(girl, null);
        if (mode === 'in') {
          S.uni.floatY = undefined;
          girl.poseName = null;
        }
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
