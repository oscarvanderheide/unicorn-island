// Why wings (Oscar, 2026-11-30: "the mama flying by and us following her to the castle where she lands on top of the tower and
// then going back to the baby unicorn who then wants to fly is nice"). On the risen candy island, the first time she stands
// on the cake's top (2026-12-01, Oscar: "when we go up the first time there should be the movie with mama unicorn"; her
// sister has come up the stair after her, and since 2026-12-05 the baby no longer leads her there):
//   (2026-12-22, the lost star, Oscar: "when we get it, we want to bring it to mother so thats why we wanna go to the tower
//   top", and "yes, but we still want to make the unicorn want to fly to castle island": her mama does not fly past any more)
//   the star    it stands in the icing; she goes to it, takes it and lifts it over her head
//   the sky     evening; far off over the castle her mama's picture shines, the empty spot at her horn's tip blinking in time
//               with the star. She sees her baby, and slowly opens her two big wings of starlight (mamasky.js). Her baby
//               thinks of it: the star in its place
//   the ribbon  it dawns, the picture fades; the girl hangs the star round her baby's neck, and there it stays till the tower.
//               Her baby stretches as her mama did, looks round at her own back: no wings! And wants to fly there anyway:
//   the baby    back on the cake, her girl and she across its top side-on. Then (Oscar, 2026-12-02: "the baby unicorn just jumps and in air
//               tries to flap and then she's still midair and like how they did it in old cartoons (tom jerry, road runner)
//               she then falls down"): she wiggles her bottom, dashes to the edge and leaps off, paddling her legs in the air;
//               for a moment it works. Her legs stop. She looks down; she looks at us; a shiver; and down she drops out of
//               the picture with a whistle, and plop! on the lawn at the cake's foot in a puff of dust, stars round her head.
//               Beats: B, below. The film ends there (gear.babyFell, saved): her girl is still up on the top and comes down
//               with her sister as the cake folds up under them (foldcake.js) while her baby sits and waits below, looking up and calling.
//   on the lawn coming near her baby (or a tap on her) is the second film (beats: C): she thinks of a helicopter (that flies
//               too!); her sister has come running up; the girls think ... and think (a hand under each chin, "..." in a cloud over
//               each, humming) ... aha! a star; and
//               one bubble over both of them (its puffs to each girl's head): the witch on her broom (she flies!)
// S.gear.sawMama: both films seen (saved). Only then does the parrot take the oar (parrotoar.js).
import { bubbleOver, bubbleOverTwo, THOUGHTS } from './bubble.js';
import { STORY } from './story.js';
import {
  come as sisterCome,
  run as sisterRun,
  home as sisterHome,
  mine as sisterMine,
  seen as seenAt
} from './sister.js';
import { mamaSky } from './mamasky.js';
import { skyStar, MAMA_KEY } from './loststar.js';
import { E, U, P, C, piece, ink, line } from './cut.js';
import { starPull } from './starpull.js';
import { partyNight } from './party.js';
import { partyTrain } from './partytrain.js';

/** the witch on her broom, for a thought bubble */
const WITCH_FLYING = {
  w: 300,
  h: 340,
  frames: 1,
  size: 0.5,
  draw(g) {
    g.save();
    g.translate(20, -10);
    STORY.heks.draw(g, 3);
    g.restore();
    g.save();
    g.translate(-12, 222);
    STORY.bezem.draw(g, 0);
    g.restore();
  }
};
/** what the baby thinks of on the lawn (Oscar, 2026-12-02: "she should have a thinking balloon about a helicopter"): a candy
 *  pink helicopter, its rotor whirring, a round window, skids. All of it inside the bubble's cloud: the rotor's tips stay in
 *  the middle four fifths, where the cloud's top lobes are */
const HELI = {
  w: 220,
  h: 170,
  frames: 1,
  size: 0.5,
  draw(g) {
    // the whirr: pale arcs over the blade
    for (const [y, a] of [
      [12, 0.55],
      [30, 0.4]
    ])
      line(g, `rgba(255,255,255,${a})`, 3, [
        [40, y + 6],
        [76, y],
        [112, y - 2],
        [148, y],
        [184, y + 6]
      ]);
    // the tail boom and its fin, behind the body
    piece(g, '#e98fb0', C(130, 86, 196, 76, 10, 6), 0.4);
    piece(
      g,
      '#f4a6c4',
      P([
        [186, 80],
        [196, 48],
        [210, 50],
        [204, 84]
      ]),
      0.4
    );
    // its little tail rotor
    line(g, '#7d8a9a', 4, [
      [204, 40],
      [204, 64]
    ]);
    piece(g, '#7d8a9a', E(204, 52, 5, 5), 0.3);
    // the skids
    for (const [x0, x1] of [
      [78, 72],
      [118, 124]
    ])
      line(g, '#8d97a6', 5, [
        [x0, 120],
        [x1, 146]
      ]);
    piece(g, '#8d97a6', C(48, 148, 152, 148, 4), 0.3);
    line(g, '#8d97a6', 7, [
      [52, 148],
      [42, 140]
    ]);
    // the body: a fat round pod
    piece(g, '#f4a6c4', E(98, 88, 62, 44), 0.5);
    ink(g, '#e98fb0', U(E(98, 112, 56, 18)));
    // the round window at its front, a shine on it
    piece(g, '#cfeaf0', E(72, 80, 30, 26), 0.4);
    ink(g, 'rgba(255,255,255,.75)', E(62, 70, 8, 10));
    // a yellow star on its side
    {
      const st = Array.from({ length: 10 }, (_, i) => {
        const a = -Math.PI / 2 + (i * Math.PI) / 5,
          k = i % 2 ? 6 : 13;
        return [126 + Math.cos(a) * k, 88 + Math.sin(a) * k];
      });
      piece(g, '#fff3c4', P(st), 0.3);
    }
    // the mast and the blade, across the top
    line(g, '#7d8a9a', 6, [
      [104, 46],
      [104, 26]
    ]);
    piece(g, '#7d8a9a', C(32, 22, 176, 22, 5), 0.4);
    piece(g, '#5f6b7a', E(104, 23, 10, 7), 0.3);
  }
};

const ease = k => k * k * (3 - 2 * k);
// the first film's beats: L, the star and her mama in the sky; B, back on the cake (Oscar, 2026-12-02: "the baby unicorn just jumps and in air tries
// to flap and then she's still midair and like how they did it in old cartoons ... she then falls down")
const L = {
  out: 1.1, // (from the pop) the picture glides out: the whole cake, both houses
  dark: 2.4, // and the lamps go out, the houses first, the cake from the bottom up
  look: 7.0, // a cut in the dark: low behind them, out over the sea to the castle
  mama: 7.9, // her mama's picture shines
  call: 10.1, // she sees her baby, and calls
  open: 10.9, // her wings open
  wide: 13.5,
  cloud: 15.5, // her baby thinks of it: the star in its place
  dawn: 20.5
};
const B = {
  back: 22.3, // side-on, across the top
  hang: 23.0, // she hangs the star round her baby's neck
  worn: 23.9,
  light: 24.9, // the star lights up
  flow: 25.9, // out to the whole cake; its light runs down, layer by layer, over the bunting, into the houses
  surprise: 29.4, // and everybody jumps out
  guests: 32.0, // down to them: a half circle round the cake
  near: 37.2, // close to the three of them again
  hats: 37.8, // down come the hats
  glad: 42.2, // all three on: they hop
  spread: 44.6, // her baby stretches as her mama did
  round: 46, // and looks round at her own back: no wings?
  look: 47.8, // she looks up to where her mama was
  ready: 49, // she wiggles her bottom, ready to go (mine: the cartoon wind-up)
  dash: 49.8, // to the edge
  leap: 50.15, // and off she leaps
  flap: 50.9, // paddling her legs in the air: it works!
  stop: 52.9, // her legs stop. She hangs there
  down: 53.4, // she looks down
  us: 54.1, // she looks at us
  shiver: 54.9, // a little shiver
  drop: 55.2, // and down she drops, with a whistle
  end: 59.6
};
// the second film's beats, on the lawn (her girl has come down to her)
const C2 = {
  sniff: 0.3, // she looks at her girl, sad
  up: 1.6, // she looks up at the sky
  heli: 2.3, // and thinks of a helicopter: that flies!
  sigh: 7.9, // but she has none
  think: 8.6, // the girls think ... and think
  aha: 13.2, // aha!
  witch: 14.2, // one bubble over both: the witch on her broom
  end: 21.0
};
// where she lands: the lawn on the cake's west side, a little towards its back. She leaps off after her mama, who has just
// flown north-west to the castle (Oscar, 2026-12-19: "we can make the unicorn jump off from the other side, now it feels
// as if she is jumping the wrong direction": she used to leap south-east, away from where mama went). Not straight at the
// castle: then she would land behind the cake, out of sight of the garden's camera, which looks north
const FALL_A = -2.75,
  FALL_R = 3.8,
  // (which way they all face on the top: to the left of the film's picture, where she leaps)
  LEAP_FACE = -1,
  HANG_UP = 1.0,
  BELLY = 1.25,
  GRAV = 15;

/** onIsland(x, z): she stands on the candy island (the world's measure) */
export function mamaFlies(S, onIsland, hill, table) {
  // (hill: the folding cake, foldcake.js: the film plays on its top once it stands tall, begun by `begin`)
  const { girl, sfx } = S,
    me = {};
  const thinkA = bubbleOver(S, 'gedachte-heksvliegt', WITCH_FLYING, 0, 1.25),
    both = bubbleOverTwo(S, 'gedachte-heksvliegt-samen', WITCH_FLYING, 0, 1.25),
    // (the girls think hard: each a hand under her chin, "..." in her cloud, bubble.js)
    swirlA = bubbleOver(S, 'gedachte-puntjes', THOUGHTS.dots, 0, 0.9, true),
    swirlB = bubbleOver(S, 'gedachte-puntjes-zus', THOUGHTS.dots, 0, 0.9, true),
    heliB = bubbleOver(S, 'gedachte-helikopter', HELI, 0, 1.15);
  const sky = mamaSky(S),
    star = skyStar(S, 'verloren-ster-taart', 0.72),
    keyB = bubbleOver(S, 'gedachte-mama-taart', MAMA_KEY, 0, 1.35),
    GOLD = ['#fff6d0', '#ffe9a8', '#f2c65c'];
  let starT = 0,
    glint = 0;
  /** where it stands on the cake, in its icing: [x, y, z, how big, how it leans] */
  const starAt = () => hill.starAt();
  /** over her head, in her two hands */
  const overHead = () => {
    const h = S.hand();
    return [h.x, h.y + 0.24, h.z + 0.02];
  };
  // the bubble's puffs end at her head, which is at the front of her drawing (side-on), not over her middle
  const headOf = {
    get x() {
      const u = S.uni;
      return u.x + (u.face || 1) * u.W * 0.3;
    },
    get z() {
      return S.uni.z;
    },
    get y() {
      return S.uni.y || 0;
    },
    get floatY() {
      return S.uni.floatY ?? S.uni.y ?? 0;
    },
    get lift() {
      return S.uni.lift || 0;
    }
  };
  const film = {
    cinema: true,
    look: [0, 0],
    rate: 0.8,
    shot: {
      span: 14,
      tall: 10,
      rise: 0.12,
      riseTall: 0.2,
      ly: 2,
      fy: 1,
      fx: 1,
      fz: 1,
      lag: 1,
      min: 3,
      yaw: 0,
      dof: 0.2,
      range: 8
    },
    step(dt, inp) {
      if (pulling) stepPull(dt, inp?.act);
    }
  };
  // the second film: on the lawn, from where the island's own cameras look (north), so nothing cuts
  const film2 = {
    cinema: true,
    look: [0, 0],
    rate: 0.9,
    shot: {
      span: 8.2,
      tall: 9,
      rise: 0.16,
      riseTall: 0.2,
      ly: 0.85,
      fy: 1,
      fx: 1,
      fz: 1,
      lag: 1,
      min: 3,
      yaw: 0,
      dof: 0.2,
      range: 8
    },
    step() {}
  };
  let onTopT = 0;
  let t = -1,
    t2 = -1,
    dir = [0, -1],
    keep = null,
    base = [0, 0],
    spots = null,
    hangY = 0,
    fallY = 0,
    cutDown = false,
    parked = false,
    coming = false,
    comingT = 0,
    callT = 0;
  // the cake's top, the way she leaps (screen left in the film's shot), and where she lands
  const LEAP_A = hill?.leap ?? FALL_A,
    J = [Math.cos(LEAP_A), Math.sin(LEAP_A)];
  const topXZ = () => (hill ? [hill.top[0], hill.top[2]] : [girl.x, girl.z]);
  const topY = () => (hill ? hill.TOP : girl.y || 0);
  const landAt = () => {
    const [x, z] = topXZ();
    return [x + J[0] * FALL_R, z + J[1] * FALL_R];
  };
  // the second film's places: her baby where she fell, her girl to her left, her sister to the left of her girl
  const lawnSpots = () => {
    const [lx, lz] = landAt();
    return { uni: [lx, lz], girl: [lx - 1.45, lz + 0.1], zus: [lx - 2.5, lz + 0.1] };
  };
  // back on the cake: her girl and she across its top, side-on to the camera, she on the side she will leap from, her sister
  // on the girl's other side (all three on the leap's half of the top: from here the ring of candles along its back stands
  // behind them, and the nearest one in front stays left of her sister)
  const stage = () => {
    const [px, pz] = topXZ();
    spots = {
      uni: [px + J[0] * 0.62, pz + J[1] * 0.62],
      girl: [px + J[0] * 0.05, pz + J[1] * 0.05],
      edge: [px + J[0] * 1.2, pz + J[1] * 1.2],
      peer: [px + J[0] * 0.95, pz + J[1] * 0.95],
      hang: [px + J[0] * FALL_R, pz + J[1] * FALL_R],
      zus: [px - J[0] * 0.5, pz - J[1] * 0.5]
    };
    girl.x = spots.girl[0];
    girl.z = spots.girl[1];
    girl.walking = false;
    const z = sis();
    if (z) {
      z.x = spots.zus[0];
      z.z = spots.zus[1];
      z.walking = false;
      z.view = 'side';
      z.face = LEAP_FACE;
    }
    const u = S.uni;
    if (u && !u.away) {
      u.x = spots.uni[0];
      u.z = spots.uni[1];
      u.face = LEAP_FACE;
      u.lean = 0;
      u.lift = 0;
    }
    // (the camera square to the way she leaps, from the cake's front: the ring of candles along its back stands behind
    //  them, and she goes off to the left of the picture, towards the castle)
    film.shot.yaw = Math.PI - LEAP_A;
    film.look = [(spots.uni[0] + spots.zus[0]) / 2, (spots.uni[1] + spots.zus[1]) / 2];
    film.shot.span = 6.2;
    film.shot.ly = 0.05;
    film.shot.rise = 0.16;
  };
  /** the whole cake from the front, the houses behind it, the square round it */
  const wideShot = () => {
    const [cx, cz] = topXZ();
    film.look = [cx - 0.3, cz];
    film.shot = { ...film.shot, yaw: 0, span: 22, tall: 15, ly: 2.55 - topY(), rise: 0.1, riseTall: 0.16, dof: 0.12 };
    film.rate = 0.9;
  };
  // her sister, while this film has her (sister.js)
  const sis = () => (sisterMine(S, me) ? S.zus() : null);
  let zusDown = null;
  // the castle's tower (where mama lands), and the way to it from the top
  const aim = () => {
    const k = S.shared.towerTop || S.shared.keepAt;
    keep = k ? [k[0], k[2], k[1]] : [girl.x - 20, 4, girl.z - 50];
  };
  // all three of them up there as mama comes (Oscar, 2026-12-03: "the mama unicorn already flies past when its only the
  // main character on top without the unicorn. we should see the unicorn and the other character there as well"): side by
  // side in the top's middle, her baby on one side of her and her sister on the other, looking out the way mama will go;
  // on the near half of the top, so the ring of candles along its back stands behind them
  const topSpots = () => {
    const [cx, cz] = topXZ(),
      ex = keep[0] - cx,
      ez = keep[2] - cz,
      el = Math.hypot(ex, ez) || 1,
      sx = -ez / el,
      sz = ex / el,
      put = w => {
        // (never on the hatch they came up through, Oscar 2026-12-18: "she stands on the hole they came out of")
        // (nor in the icing the star stands in)
        const clear = (x, z) =>
          hill.hatch
            ? Math.hypot(x - hill.hatch[0], z - hill.hatch[2]) > 0.7
            : Math.hypot(x - hill.starAt()[0], z - hill.starAt()[2]) > 0.5;
        for (const s of [w, w * 0.8, w * 0.6, w * 1.2]) {
          const x = cx + sx * s - (ex / el) * 0.55,
            z = cz + sz * s - (ez / el) * 0.55;
          if (hill.onTop(x, z) && clear(x, z)) return [x, z];
        }
        for (const s of [w, w * 0.8]) {
          const x = cx + sx * s + (ex / el) * 0.35,
            z = cz + sz * s + (ez / el) * 0.35;
          if (hill.onTop(x, z) && clear(x, z)) return [x, z];
        }
        return [cx - (ex / el) * 0.55, cz - (ez / el) * 0.55];
      };
    return { girl: put(0), uni: put(0.8), zus: put(-0.75) };
  };
  /* Up the cake (Oscar, 2026-12-05: "on top of the cake, the scene starts and then the sister is there immediately in the
     scene. it feels too abrupt"; she was put there on a cut). Now her sister comes after her: once the girl is a few wafers
     up the stair, she comes running from off the picture and up the wafers, a few behind her baby (who is one behind her).
     On the top the film begins without a cut: the camera settles, the girl walks to her place, her baby and then her sister
     come up the last wafers to theirs, and only once all three stand there does mama come */
  // a figure going up the stair: to its foot first (round what is in the way), then wafer by wafer, then to its place
  const climber = f => ({ f, ph: 'foot', u: 0 });
  const stepClimb = (c, dt, capU, spot, v, avoid = null) => {
    const f = c.f,
      R = hill.rail,
      isUni = f === S.uni;
    const walk = on => {
      if (isUni) f.strolling = on;
      else f.walking = on;
    };
    // (no stair, the candy town's cake: her sister comes up out of a hatch in the top)
    if (c.ph === 'hatch') {
      c.t = (c.t || 0) + dt;
      const k = Math.max(0, Math.min(1, c.t / 0.9));
      f.x = hill.hatch[0];
      f.z = hill.hatch[2];
      f.floatY = topY() - 1.1 + 1.1 * k * k * (3 - 2 * k);
      f.view = 'front';
      walk(false);
      if (k < 1) return false;
      f.floatY = undefined;
      f.y = topY();
      c.ph = 'spot';
    }
    if (c.ph === 'foot') {
      const p = R ? R.nearest(f) : { d: 9, u: 0 };
      // (the baby has been on the stair behind her: on from where it is; her sister, coming from the lawn, from its foot)
      if (hill.onTop(f.x, f.z) || !R) c.ph = 'spot';
      else if (p.d < (isUni ? 0.75 : 0.15)) {
        c.ph = 'rail';
        c.u = p.u;
      } else {
        const [fx, fz] = [R.at(0).x, R.at(0).z];
        sisterRun(f, fx, fz, dt, v);
        if (isUni) walk(true);
        return false;
      }
    }
    if (c.ph === 'rail') {
      // (up to `capU`; and back down when that drops: the girl turned round on the stair, her sister makes way)
      const want = Math.max(0, Math.min(capU, R.n - 1));
      if (Math.abs(c.u - want) > 0.02) {
        const a = R.at(Math.floor(c.u)),
          b = R.at(Math.floor(c.u) + 1),
          seg = Math.hypot(b.x - a.x, b.z - a.z) || 0.5,
          du = (dt * v) / seg;
        c.u = c.u < want ? Math.min(want, c.u + du) : Math.max(want, c.u - du);
        const q = R.at(c.u);
        if (Math.abs(q.x - f.x) > 0.005) f.face = Math.sign(q.x - f.x);
        f.x = q.x;
        f.z = q.z;
        f.view = 'side';
        walk(true);
      } else walk(false);
      if (c.u >= R.n - 1.02) c.ph = 'spot';
      else return false;
    }
    // (past where the girl stands: round behind her, as the camera sees it, never through her drawing)
    if (c.via === undefined) {
      c.via = null;
      if (avoid) {
        const vx = spot[0] - f.x,
          vz = spot[1] - f.z,
          L2 = vx * vx + vz * vz || 1,
          k = Math.max(0, Math.min(1, ((avoid[0] - f.x) * vx + (avoid[1] - f.z) * vz) / L2)),
          near = Math.hypot(f.x + vx * k - avoid[0], f.z + vz * k - avoid[1]);
        if (near < 0.7) {
          const [ex, ez] = S.camAt(),
            ax = avoid[0] - ex,
            az = avoid[1] - ez,
            al = Math.hypot(ax, az) || 1,
            w = [avoid[0] + (ax / al) * 0.8, avoid[1] + (az / al) * 0.8];
          if (hill.onTop(w[0], w[1])) c.via = w;
        }
      }
    }
    if (c.via && Math.hypot(c.via[0] - f.x, c.via[1] - f.z) < 0.08) c.via = null;
    const goal = c.via || spot,
      dx = goal[0] - f.x,
      dz = goal[1] - f.z,
      d = Math.hypot(dx, dz);
    if (d < 0.05 && !c.via) {
      walk(false);
      return true;
    }
    const st = Math.min(d, v * dt);
    f.x += (dx / d) * st;
    f.z += (dz / d) * st;
    if (Math.abs(dx) > 0.02) f.face = Math.sign(dx);
    f.view = 'side';
    walk(true);
    return false;
  };
  // her sister on her way up behind her (before the film), and the gathering on the top (the film's first seconds)
  let zusUp = null,
    zusOff = 0,
    gather = null;
  const stepZusUp = dt => {
    const z = sis();
    if (!zusUp || !z) {
      zusUp = null;
      return;
    }
    if (!hill.rail) {
      zusUp = null;
      return;
    }
    const p = hill.rail.nearest(girl),
      onStairG = p.d < 0.75 && p.u >= 0.6,
      onTopG = hill.onTop(girl.x, girl.z);
    // (the girl went back down, or off: her sister goes home again)
    zusOff = onStairG || onTopG ? 0 : zusOff + dt;
    if (zusOff > 1.5) {
      zusUp = null;
      sisterHome(S, me, 1);
      return;
    }
    stepClimb(zusUp, dt, onTopG ? hill.rail.n - 1.6 : p.u - 2.6, topXZ(), 2.4);
  };
  const arrive = () => {
    aim();
    // (a game put away between the ribbon and the leap: the star is up here again, and the film from its start)
    if (S.gear.star !== 'cake') S.starTo('cake');
    const sp = topSpots(),
      u = S.uni;
    // (her sister not on the way yet, as when a test puts the girl on the top: from the highest wafer out of the picture)
    let zc = zusUp;
    if (hill.lifts) {
      // (she rode up on the cake with them: foldcake.js)
      const z0 = S.zus(),
        z = sisterCome(S, me, z0 ? [z0.x, z0.z] : topXZ());
      if (z) zc = climber(z);
    }
    if (!zc && !hill.rail && hill.hatch) {
      // (no stair: up out of the hatch after her, unseen inside the cake until she rises out of it)
      const z = sisterCome(S, me, [hill.hatch[0], hill.hatch[2]]);
      if (z) {
        z.x = hill.hatch[0];
        z.z = hill.hatch[2];
        z.floatY = topY() - 1.1;
        z.way = null;
        zc = { f: z, ph: 'hatch', u: 0, t: -1.2 };
      }
    }
    if (!zc && hill.rail) {
      const z0 = S.zus(),
        wasOut = !!(z0 && z0.out && z0.owner),
        z = sisterCome(S, me, [hill.rail.at(0).x, hill.rail.at(0).z]);
      if (z) {
        zc = climber(z);
        if (!wasOut) {
          for (let k = hill.rail.n - 3; k >= 0; k -= 0.5) {
            const q = hill.rail.at(k),
              h = S.heightAt(q.x, q.z) ?? 0;
            if (!seenAt(q.x, h + 0.2, q.z) && !seenAt(q.x, h + 1.2, q.z)) {
              z.x = q.x;
              z.z = q.z;
              z.y = h;
              z.way = null;
              zc.ph = 'rail';
              zc.u = k;
              break;
            }
          }
        }
      }
    }
    zusUp = null;
    gather = { t: 0, sp, uc: u && !u.away ? climber(u) : null, zc, ready: -1 };
    const [cx, cz] = topXZ(),
      dx = keep[0] - cx,
      dz = keep[2] - cz,
      L = Math.hypot(dx, dz) || 1;
    // the camera: as for mama's first shot, from behind them and to the side, so nothing moves when she comes
    film.shot.yaw = Math.atan2(-dx / L, -dz / L) + 0.7;
    film.look = [sp.girl[0] + (dx / L) * 0.6, sp.girl[1] + (dz / L) * 0.6];
    film.shot.span = 7.5;
    film.shot.ly = 0.3;
    film.shot.rise = 0.14;
    S.play(film);
    if (u && !u.away) u.busy = true;
  };
  const stepGather = dt => {
    const g = gather,
      u = S.uni;
    g.t += dt;
    // she walks to her place
    let ok = true;
    {
      const [tx, tz] = g.sp.girl,
        dx = tx - girl.x,
        dz = tz - girl.z,
        d = Math.hypot(dx, dz);
      if (d > 0.05) {
        const st = Math.min(d, 1.8 * dt);
        girl.x += (dx / d) * st;
        girl.z += (dz / d) * st;
        girl.walking = true;
        if (Math.abs(dx) > 0.02) girl.face = Math.sign(dx);
        girl.view = 'side';
        ok = false;
      } else girl.walking = false;
    }
    if (g.uc && u && !u.away) {
      u.busy = true;
      if (!g.uc.done) g.uc.done = stepClimb(g.uc, dt, 99, g.sp.uni, 2.2, g.sp.girl);
      ok = ok && g.uc.done;
    }
    const z = sis();
    if (g.zc && z) {
      // (behind her baby on the stair: never side by side with it there)
      const bu = g.uc && g.uc.ph === 'rail' ? g.uc.u - 1.2 : 99;
      if (!g.zc.done) g.zc.done = stepClimb(g.zc, dt, bu, g.sp.zus, 2.4, g.sp.girl);
      ok = ok && g.zc.done;
    }
    // all three there: they turn to look out; a breath; then mama. (Never stuck: after a while the rest are put there)
    if ((ok || g.t > 9) && g.ready < 0) {
      g.ready = g.t;
      if (!ok) {
        place(g.sp);
        S.cut('film: the cake top, the ones still on the stair put there');
      }
      const f0 = Math.sign(keep[0] - girl.x) || 1;
      girl.face = f0;
      girl.walking = false;
      if (u && !u.away) {
        u.face = f0;
        u.strolling = false;
      }
      if (z) {
        z.face = f0;
        z.walking = false;
        z.view = 'side';
      }
    }
    if (g.ready >= 0 && g.t > g.ready + 0.7) {
      gather = null;
      start(false);
    }
  };
  // (they stand at their places at once: only behind a cut)
  const place = sp => {
    girl.x = sp.girl[0];
    girl.z = sp.girl[1];
    girl.walking = false;
    const u = S.uni;
    if (u && !u.away) {
      u.x = sp.uni[0];
      u.z = sp.uni[1];
    }
    const z = sis();
    if (z) {
      z.x = sp.zus[0];
      z.z = sp.zus[1];
      z.y = topY();
      z.way = null;
    }
  };
  const start = (cut = true) => {
    t = 0;
    cutDown = false;
    zusDown = null;
    sfx.chime();
    aim();
    if (hill && cut) {
      sisterCome(S, me, topXZ());
      place(topSpots());
    }
    const dx = keep[0] - girl.x,
      dz = keep[2] - girl.z,
      L = Math.hypot(dx, dz) || 1;
    dir = [dx / L, dz / L];
    base = [girl.x, girl.z];
    film.shot.yaw = Math.atan2(-dir[0], -dir[1]) + 0.7;
    film.look = [girl.x + dir[0] * 1.2, girl.z + dir[1] * 1.2];
    film.shot.span = 7.5;
    film.shot.ly = 0.3;
    film.shot.rise = 0.14;
    if (S.playing() !== film) S.play(film);
    if (cut) S.cut('film: the cake top, the first shot');
    const u = S.uni;
    if (u && !u.away) {
      u.busy = true;
      u.face = Math.sign(dir[0]) || 1;
    }
    girl.face = Math.sign(dir[0]) || 1;
    const z = sis();
    if (z) {
      z.face = girl.face;
      z.view = 'side';
    }
  };
  /* after the first film her sister goes down the wafer stair herself, to the lawn beside where the baby fell, and keeps her
     company there until her girl comes (the second film has her at that spot already) */
  me.stepSister = dt => {
    if (!zusDown || !fell() || t >= 0 || t2 >= 0) return;
    const z = sis();
    if (!z) {
      zusDown = null;
      return;
    }
    if (zusDown.hatch === 'slide') {
      // sitting, down the chute and round the bend, faster and faster, and a hop off at its end
      zusDown.t += dt;
      const k = Math.min(1, zusDown.t / 3.4);
      hill.placeOnSlide(z, k * k * (1.6 - 0.6 * k));
      z.poseName = 'sit';
      if (k < 1) return;
      z.floatY = undefined;
      z.lean = 0;
      z.poseName = null;
      z.hopV = 2.2;
      zusDown.hatch = null;
      // (then round the cake's front to the baby on its west side: straight across, she climbed onto its lowest tier)
      zusDown.via = [hill.top[0] - 3.85, hill.top[2] + 2.9];
      return;
    }
    if (zusDown.hatch === 'down') {
      zusDown.t += dt;
      z.view = 'front';
      z.walking = false;
      z.floatY = topY() - 1.2 * Math.min(1, zusDown.t / 0.9);
      if (zusDown.t < 1.6) return;
      // (inside, unseen: she comes out at the door in the cake's foot)
      z.x = hill.doorIn[0];
      z.z = hill.doorIn[1];
      z.floatY = S.heightAt(hill.doorOut[0], hill.doorOut[1]) ?? 0;
      zusDown.hatch = 'out';
      return;
    }
    if (zusDown.hatch === 'out') {
      // (out of the door and a few steps on from it)
      const [tx, tz] = hill.doorOut,
        dx = tx - z.x,
        dz = tz - z.z,
        d = Math.hypot(dx, dz);
      const st = Math.min(d, 1.6 * dt);
      if (d > 0.01) {
        z.x += (dx / d) * st;
        z.z += (dz / d) * st;
        if (Math.abs(dx) > 0.05) z.face = Math.sign(dx);
      }
      z.walking = true;
      z.view = 'side';
      if (d > 0.05) return;
      z.floatY = undefined;
      zusDown.hatch = null;
    }
    if (zusDown.pts.length) {
      const [tx, tz] = zusDown.pts[0],
        dx = tx - z.x,
        dz = tz - z.z,
        d = Math.hypot(dx, dz);
      if (d < 0.05) {
        zusDown.pts.shift();
        if (zusDown.hatch === 'to' && !zusDown.pts.length) {
          zusDown.hatch = zusDown.slide ? 'slide' : 'down';
          zusDown.t = 0;
          if (zusDown.slide) sfx.whoosh();
        }
        return;
      }
      const st = Math.min(d, 1.7 * dt);
      z.x += (dx / d) * st;
      z.z += (dz / d) * st;
      z.walking = true;
      if (Math.abs(dx) > Math.abs(dz) * 0.6) {
        z.view = 'side';
        z.face = Math.sign(dx);
      } else z.view = dz > 0 ? 'front' : 'back';
      return;
    }
    // on the lawn: over to her spot beside the baby, and there she stays, turned to her
    if (zusDown.via) {
      if (sisterRun(z, zusDown.via[0], zusDown.via[1], dt, 2.2)) zusDown.via = null;
      return;
    }
    const s = lawnSpots();
    if (sisterRun(z, s.zus[0], s.zus[1], dt, 2.2)) {
      z.view = 'side';
      z.face = Math.sign(S.uni.x - z.x) || 1;
    }
  };
  /* between the films: she sits on the lawn where she fell and waits for her girl, looking up at her and calling while she
     is up on the cake, her head down while she is not near. Her girl coming near (or a tap on her): the second film */
  const fell = () =>
    !!S.gear.babyFell && !S.gear.sawMama && S.where() === 'regenboog' && !!S.uni && !S.uni.away && !!hill;
  const park = () => {
    const u = S.uni;
    if (!parked) {
      const [lx, lz] = landAt();
      if (Math.hypot(u.x - lx, u.z - lz) > 0.05) {
        u.x = lx;
        u.z = lz;
        u.floatY = undefined;
      }
      parked = true;
      coming = false;
      u.view = 'side';
    }
    u.busy = true;
    u.waits = true; // (no riding her: she stays where she is)
    u.strolling = false;
    u.lift = 0;
  };
  const unpark = () => {
    const u = S.uni;
    if (parked && u) {
      u.busy = false;
      u.waits = false;
      u.lean = 0;
    }
    parked = false;
    coming = false;
  };
  // her girl walks to her spot beside her, and the second film begins
  const comeTo = () => {
    if (coming || t2 >= 0 || t >= 0) return;
    coming = true;
    const s = lawnSpots();
    S.walkThen(s.girl[0], s.girl[1], begin2, 0.25);
  };
  // while her girl is up on the cake and she sits below: a camera that has both, from higher and further back
  const waitShot = {
    span: 16.5,
    tall: 13,
    rise: 0.3,
    riseTall: 0.5,
    ly: 0,
    fx: 0,
    fz: 0,
    yaw: 0,
    ax: 0,
    az: 0,
    dof: 0.2,
    range: 6
  };
  const stepParked = dt => {
    const u = S.uni;
    park();
    if (hill.onTop(girl.x, girl.z) && !S.playing()) {
      const [lx, lz] = landAt();
      waitShot.ax = (lx + girl.x) / 2;
      waitShot.az = (lz + girl.z) / 2;
      waitShot.ly = (girl.y || 0) * 0.6 - 0.5 - (girl.y || 0);
      S.lens(waitShot);
    }
    const up = (girl.y || 0) > (u.y || 0) + 0.6,
      near = Math.hypot(girl.x - u.x, girl.z - u.z);
    u.face = Math.sign(girl.x - u.x) || u.face || 1;
    // up there: she looks up at her girl and calls her down; down here: her head hangs
    const want = up ? u.face * 0.16 : -u.face * 0.18;
    u.lean += (want - u.lean) * Math.min(1, dt * 3);
    callT -= dt;
    if (callT <= 0) {
      callT = up ? 2.6 : 4.5;
      if (up) {
        u.hopV = 1.6;
        sfx.peep();
      } else if (near < 6) sfx.note(262);
    }
    // her girl comes near on the lawn (not on the stair, the slide or the cake): the second film
    if (
      !coming &&
      !S.playing() &&
      !up &&
      near < 2.1 &&
      !(hill.climbing && hill.climbing()) &&
      !(hill.state && hill.state().riding)
    )
      comeTo();
    if (coming && S.playing()) coming = false; // (something else took her: try again later)
    // (sent elsewhere on her way, a tap on the ground: once she stands still and the film has not begun, ready again)
    comingT = coming && !girl.walking ? comingT + dt : 0;
    if (comingT > 0.6) coming = false;
  };
  if (S.uni)
    S.uni.onTap = () => {
      if (!parked || t >= 0 || t2 >= 0 || S.playing()) return false;
      if ((girl.y || 0) > (S.uni.y || 0) + 0.6) return false; // (from up on the cake a tap is only a hello)
      S.uni.hopV = 2;
      sfx.neigh();
      comeTo();
      return true;
    };
  const begin2 = () => {
    coming = false;
    zusDown = null;
    if (!fell() || t2 >= 0 || S.playing()) return;
    t2 = 0;
    const s = lawnSpots(),
      u = S.uni;
    girl.x = s.girl[0];
    girl.z = s.girl[1];
    girl.walking = false;
    girl.view = 'side';
    girl.face = 1;
    u.x = s.uni[0];
    u.z = s.uni[1];
    u.face = -1;
    u.view = 'side';
    film2.look = [s.uni[0] - 1.15, s.uni[1]];
    S.play(film2);
    sisterCome(S, me, s.zus);
  };
  // where the stair leaves the lawn, a little out from it (her sister's way down after the film ends there)
  const leadRoute = () => {
    const s0 = hill.steps[0],
      out = [s0[0] - hill.top[0], s0[2] - hill.top[2]],
      l = Math.hypot(out[0], out[1]) || 1;
    return [s0[0] + (out[0] / l) * 0.9, s0[2] + (out[1] / l) * 0.9];
  };
  /* before the film: her baby is just her baby (Oscar, 2026-12-05: "when we get there the unicorn gets excited and wants to
     go up the cake. stop that. just make him behave as normal"; it used to sniff, neigh and lead her up). The film comes the
     first time she stands on the cake's top; her sister comes up after her (above) */
  const stepLead = dt => {
    const u = S.uni,
      ok =
        hill &&
        !S.gear.sawMama &&
        !S.gear.babyFell &&
        S.gear.island &&
        S.where() === 'regenboog' &&
        u &&
        !u.away &&
        S.quest.stage === 'baby';
    if (!ok) {
      if (gather && u) u.busy = false;
      gather = null;
      zusUp = null;
      onTopT = 0;
      return;
    }
    if (gather) {
      stepGather(dt);
      return;
    }
    if (S.playing()) return;
    // a few wafers up: her sister comes after her
    if (!zusUp && hill.rail) {
      const p = hill.rail.nearest(girl);
      if (p.d < 0.75 && p.u > 2.5 && !sisterMine(S, me)) {
        const z = sisterCome(S, me, [hill.rail.at(0).x, hill.rail.at(0).z]);
        if (z) {
          zusUp = climber(z);
          zusOff = 0;
        }
      }
    }
    stepZusUp(dt);
    // the first time she stands on the cake's top: a moment to arrive, then the film
    if (hill.onTop(girl.x, girl.z)) {
      onTopT += dt;
      if ((onTopT > 0.6 && !girl.walking) || onTopT > 2) {
        onTopT = 0;
        arrive();
      }
    } else onTopT = 0;
  };
  // the second film: on the lawn, the helicopter, the girls' thinking, and the witch in one bubble over both
  const step2 = dt => {
    const was = t2;
    t2 += dt;
    const u = S.uni,
      at = x => was < x && t2 >= x,
      z = S.zus(),
      zus = z && z.out && z.owner === me ? z : null,
      s = lawnSpots();
    u.busy = true;
    u.view = 'side';
    girl.walking = false;
    girl.view = 'side';
    // her sister comes running to her spot on the left
    if (zus && sisterRun(zus, s.zus[0], s.zus[1], dt, 2.8)) {
      zus.face = 1;
      zus.view = 'side';
    }
    // she looks at her girl, sad, and sniffs; then up at the sky
    if (t2 < C2.up) u.lean += (-u.face * 0.2 - u.lean) * Math.min(1, dt * 4);
    if (at(C2.sniff)) sfx.note(330);
    if (at(C2.sniff + 0.7)) sfx.note(262);
    if (t2 >= C2.up && t2 < C2.sigh) u.lean += (u.face * 0.16 - u.lean) * Math.min(1, dt * 4);
    if (at(C2.up)) sfx.peep();
    // a helicopter flies too! (a bubble over her head; its rotor whirrs, and she hops, hopeful)
    if (at(C2.heli)) {
      heliB.show(C2.sigh - C2.heli - 0.2, headOf, u.H * 0.82, 1);
      sfx.whirr();
    }
    if (t2 > C2.heli + 0.3 && t2 < C2.sigh - 0.4 && Math.floor(t2 * 2.2) !== Math.floor(was * 2.2)) sfx.flutter();
    if (at(C2.heli + 1.4) || at(C2.heli + 3.0)) {
      u.hopV = 1.8;
      sfx.neigh();
    }
    // but she has none: her head goes down again
    if (t2 >= C2.sigh && t2 < C2.witch + 1.4) u.lean += (-u.face * 0.22 - u.lean) * Math.min(1, dt * 3);
    if (at(C2.sigh)) sfx.note(294);
    if (at(C2.sigh + 0.6)) sfx.note(247);
    // the girls think ... and think (a hand under each chin, "..." in a cloud over each) ... aha!
    if (at(C2.think)) swirlA.show(C2.aha - C2.think, girl, null, 1);
    if (at(C2.think + 0.9) && zus) swirlB.show(C2.aha - C2.think - 0.9, zus, null, -1);
    if (at(C2.aha)) {
      swirlA.hide();
      swirlB.hide();
      girl.hopV = 3.2;
      sfx.chime();
      sfx.whoosh();
      S.confetti(girl.x, (girl.y || 0) + 1.25, girl.z + 0.1, ['#f2c65c', '#fff3c4', '#f2c83f'], 22, S.starGeo, 2.4);
    }
    if (at(C2.aha + 0.35) && zus) zus.hopV = 2.6;
    // one bubble, over both of them: the witch on her broom (she flies!)
    if (at(C2.witch)) {
      if (zus && Math.hypot(zus.x - s.zus[0], zus.z - s.zus[1]) < 0.4) both.show(C2.end - C2.witch - 0.6, girl, zus);
      else thinkA.show(C2.end - C2.witch - 0.6, girl, null, 1);
    }
    // her baby looks up at the bubble, and her head comes up again: a little hop, a hopeful neigh
    if (at(C2.witch + 1.4)) {
      u.lean = u.face * 0.15;
      u.hopV = 2;
      sfx.neigh();
    }
    if (t2 > C2.witch + 2.2) u.lean *= Math.exp(-dt * 3);
    if (t2 > C2.end) {
      t2 = -1;
      both.hide();
      thinkA.hide();
      S.gear.sawMama = true;
      S.save();
      S.morning();
      unpark();
      if (S.playing() === film2) S.stopPlay();
      sisterHome(S, me, -1);
    }
  };
  /* the star comes out of the icing: hers to do (starpull.js). She to its left, her sister to its right, her baby in front */
  const pull = starPull(S, star, () => starAt()),
    party = partyNight(S, hill, table, landAt),
    train = partyTrain(S, hill, party);
  party.after = () => train.clear();
  // down from the cake: by train (partytrain.js). The cake stays tall, and lit
  const rideDown = () =>
    train.ride(() => {
      if (!sis()) return;
      if (fell()) zusDown = { pts: [], hatch: null };
      else sisterHome(S, me, -1);
    });
  // and later, as often as they like: the train climbs the cake from the square first
  const rideAgain = () => {
    if (!S.gear.sawMama || S.playing() || S.flying()) return;
    const [cx, cz] = topXZ();
    S.walkThen(cx - 0.4, cz + 5.0, () => {
      sisterCome(S, me, [cx - 1.4, cz + 5.0]);
      train.ride(() => sis() && sisterHome(S, me, -1), true);
    }, 0.6);
  };
  let pulling = null,
    popH = 0;
  film.touch = (d, x, y) => pull.touch(x, y);
  const startPull = () => {
    aim();
    // (a game put away between the ribbon and the leap: the star is up here again, and the film from its start)
    if (S.gear.star !== 'cake') S.starTo('cake');
    const [cx, cz] = topXZ();
    sisterCome(S, me, S.zus() ? [S.zus().x, S.zus().z] : topXZ());
    pulling = { t: 0, girl: [cx - 0.68, cz - 0.66], zus: [cx + 0.7, cz - 0.62], uni: [cx + 1.08, cz + 0.4] };
    film.shot = { ...film.shot, yaw: 0, span: 7, ly: 0.75, rise: 0.12, riseTall: 0.18, dof: 0.2 };
    film.look = [cx, cz - 0.4];
    film.rate = 0.8;
    S.play(film);
  };
  const stepPull = (dt, act) => {
    const q = pulling,
      u = S.uni,
      z = sis();
    q.t += dt;
    if (u) u.busy = true;
    if (!pull.on()) {
      const [x, y, zz, size, lean] = starAt();
      star.put({ x, y, z: zz, size, spin: lean, glow: 0.7 });
      let all = true;
      for (const [f, to] of [
        [girl, q.girl],
        [z, q.zus],
        [u, q.uni]
      ]) {
        if (!f) continue;
        const dx = to[0] - f.x,
          dz = to[1] - f.z,
          d = Math.hypot(dx, dz),
          st = Math.min(d, 1.3 * dt);
        const goes = d > 0.03;
        if (f === u) f.strolling = goes;
        else f.walking = goes;
        f.view = 'side';
        if (goes) {
          all = false;
          f.x += (dx / d) * st;
          f.z += (dz / d) * st;
          if (Math.abs(dx) > 0.02) f.face = Math.sign(dx);
        } else f.face = Math.sign(x - f.x) || 1;
      }
      if (!all) return;
      pull.begin(h => {
        pulling = null;
        popH = h;
        t = 0;
        cutDown = false;
        base = [girl.x, girl.z];
        S.starTo('cake');
      });
      return;
    }
    pull.step(dt, act);
  };
  /* the first film's first half: the star is out, the lamps go, and her mama in the sky */
  const lookUp = (dt, was) => {
    if (t >= B.back) return;
    const at = x => was < x && t >= x,
      u = S.uni,
      z = sis();
    girl.walking = false;
    const [sx, sy, sz, size0] = starAt(),
      [cx, cz] = topXZ();
    pull.step(dt);
    if (t < 0.9) girl.poseName = 'up';
    if (t < L.look) for (const f of [girl, z]) if (f) f.view = 'side';
    const k = ease(Math.min(1, t / 0.8)),
      beat = 0.5 + 0.5 * Math.sin((t - L.mama) * 3.6),
      dim = Math.max(0, Math.min(1, (t - L.dark) / 2.4));
    girl.poseName = 'up';
    {
      const [hx, hy, hz] = overHead(),
        y0 = sy + popH;
      star.put({
        x: sx + (hx - sx) * k,
        y: y0 + (hy - y0) * k + Math.sin(k * Math.PI) * 0.35,
        z: sz + (hz - sz) * k,
        spin: Math.sin(t * 2) * 0.1 + (1 - k) * k * 3,
        size: size0 + (1 - size0) * k,
        // (it goes nearly out with the lamps; once her mama shines, they blink together)
        glow: t < L.mama ? 0.75 - 0.65 * dim : 0.3 + 0.7 * beat
      });
    }
    if (at(0.8)) {
      sfx.note(784);
      if (u && !u.away) u.hopV = 2.4;
      if (z) z.hopV = 2;
    }
    if (at(1.0)) sfx.note(1046);
    // the camera: out, till the whole cake and both houses are in the picture
    if (at(L.out)) wideShot();
    [5, 4, 0, 1, 2, 3].forEach((row, i) => {
      if (!at(L.dark + i * 0.4)) return;
      party.row(row, false);
      sfx.note(523 * 2 ** (-i * 2 / 12));
    });
    S.gloom(t < L.mama ? dim : 1 - 0.45 * Math.min(1, (t - L.mama) / 2));
    // a cut in the dark: low behind them, looking out over the sea to the castle
    if (at(L.look)) {
      const d = 23;
      const sp = topSpots();
      place(sp);
      base = sp.girl;
      dir = [keep[0] - base[0], keep[2] - base[1]];
      const l = Math.hypot(...dir) || 1;
      dir = [dir[0] / l, dir[1] / l];
      film.look = [base[0] + dir[0] * 2.4, base[1] + dir[1] * 2.4];
      film.shot = {
        ...film.shot,
        yaw: Math.atan2(-dir[0], -dir[1]),
        span: 17.5,
        ly: 2.15,
        rise: 0.04,
        riseTall: 0.07,
        dof: 0
      };
      film.rate = 0.8;
      sky.place([base[0] + dir[0] * d + 1.5 * dir[1], topY() + 3.5, base[1] + dir[1] * d - 1.5 * dir[0]], 1.3, [
        base[0] - dir[0] * 8,
        base[1] - dir[1] * 8
      ]);
      S.cut('film: in the dark, round to the castle');
      // (her hands are only found where she now stands on the next frame)
      star.put(null);
    }
    if (t > L.look) for (const f of [girl, z, u && !u.away ? u : null]) if (f) f.view = 'back';
    if (t >= L.look) {
      const show = Math.max(0, Math.min(1, (t - L.mama) / 2)) * (1 - Math.max(0, Math.min(1, (t - L.dawn) / 1.6)));
      sky.set(show, Math.max(0, Math.min(1, (t - L.open) / (L.wide - L.open))), beat);
    }
    if (at(L.mama)) [0, 4, 7].forEach((n, i) => setTimeout(() => sfx.note(523 * 2 ** (n / 12)), i * 220));
    if (at(L.call)) sfx.neigh();
    if (at(L.open)) sfx.whoosh();
    if (at(L.wide)) sfx.chime();
    if (u && !u.away) {
      u.busy = true;
      if (at(L.call + 0.7) || at(L.wide - 0.4) || at(L.wide + 0.5)) u.hopV = 2.6;
      if (at(L.wide - 0.4)) sfx.peep();
    }
    // her baby thinks of it (we come closer, her mama over the top edge of the picture)
    if (at(L.cloud - 1)) {
      film.look = u && !u.away ? [u.x + dir[0] * 0.4, u.z + dir[1] * 0.4] : film.look;
      film.shot = { ...film.shot, span: 6.4, ly: 0.6, rise: 0.12, riseTall: 0.16 };
      film.rate = 1.2;
    }
    if (at(L.cloud) && u && !u.away) keyB.show(L.dawn - L.cloud, u);
    if (at(L.dawn)) keyB.hide();
  };
  // the star on the cake, from the day the eruption threw it there
  const starLies = dt => {
    const on = hill && S.gear.star === 'cake' && !!S.gear.island && !S.shared.starFell && t < 0 && !pulling;
    if (!on) {
      if (t < 0 && !pulling) star.put(null);
      return;
    }
    starT += dt;
    const [x, y, z, size, lean] = starAt();
    star.put({ x, y, z, size, spin: lean + Math.sin(starT * 1.6) * 0.05, glow: 0.55 + 0.35 * Math.sin(starT * 2.6) });
    glint -= dt;
    if (glint < 0) {
      glint = 0.55;
      S.confetti(x, y + 0.6 * size, z, GOLD, 3, S.starGeo, 1.4);
    }
  };
  return {
    star,
    state: () => ({
      film: t >= 0,
      pull: pulling ? pull.state() : null,
      party: party.state(),
      train: train.state(),
      t: +t.toFixed(1),
      film2: t2 >= 0,
      t2: +t2.toFixed(1),
      fell: !!S.gear.babyFell,
      parked,
      seen: !!S.gear.sawMama,
      gather: !!gather,
      zusUp: !!zusUp,
      land: landAt().map(v => +v.toFixed(2)),
      girlSpot: lawnSpots().girl.map(v => +v.toFixed(2)),
      onTop: !!hill && hill.onTop(girl.x, girl.z),
      stage: S.quest.stage
    }),
    start,
    /** they are on their way up for the first time: evening falls, the lamps go on */
    evening() {
      S.night();
      party.lamps(true);
    },
    again: rideAgain,
    /** they stand on the tall cake: is the film due, then it begins */
    begin() {
      if (S.gear.sawMama || S.gear.babyFell || S.quest.stage !== 'baby' || !S.uni || S.uni.away) return false;
      startPull();
      return true;
    },
    /** (for a test: the train at once, from the tall cake, her baby in the bowl already) */
    trainNow() {
      const [px, pz] = topXZ();
      hill.tall();
      sisterCome(S, me, [px + 0.5, pz]);
      [girl, S.zus()].forEach((f, i) => {
        if (!f) return;
        f.x = px + (i ? 0.5 : -0.1);
        f.z = pz;
        f.floatY = f.y = topY();
      });
      rideDown();
    },
    /** (for a test: on to this second of the first film) */
    seek(to) {
      if (t >= 0) t = to;
    },
    step({ dt }) {
      party.step(dt, t >= 0 || !!pulling);
      thinkA.step(dt);
      both.step(dt);
      swirlA.step(dt);
      swirlB.step(dt);
      heliB.step(dt);
      keyB.step(dt);
      starLies(dt);
      if (t2 >= 0) {
        step2(dt);
        return;
      }
      if (pulling) return;
      if (t < 0) {
        if (fell()) stepParked(dt);
        else {
          if (parked) unpark();
          stepLead(dt);
        }
        return;
      }
      const was = t;
      t += dt;
      const u = S.uni;
      lookUp(dt, was);
      // back on the cake, her girl and she across its top, side-on to the camera, she on the left, where she will leap
      if (was < B.back && t >= B.back) {
        sky.set(0, 0, 0);
        stage();
        party.ready();
        S.cut('film: back on the cake');
        // (her hands are only found where she now stands on the next frame)
        star.put(null);
      }
      if (t >= B.back && u && !u.away) {
        const at = x => was < x && t >= x,
          tick = q => Math.floor(t * q) !== Math.floor(was * q),
          T = topY();
        u.busy = true;
        if (t < B.us || t >= B.shiver) u.view = 'side';
        if (t < B.drop) girl.walking = false;
        girl.view = 'side';
        girl.face = LEAP_FACE;
        const zs = sis();
        if (zs) {
          zs.walking = false;
          zs.view = 'side';
          zs.face = LEAP_FACE;
          if (at(B.worn + 0.1) || at(B.leap + 0.15) || at(B.drop + 0.1)) zs.hopV = 2;
        }
        // the star, from over her head to round her baby's neck
        if (was >= B.back && t < B.worn) {
          girl.poseName = t < B.hang + 0.5 ? 'up' : null;
          const k = ease(Math.max(0, Math.min(1, (t - B.hang) / (B.worn - B.hang)))),
            [hx, hy, hz] = overHead(),
            nx = u.x - LEAP_FACE * u.W * -0.12,
            ny = (u.y || 0) + u.H * 0.42;
          star.put({
            x: hx + (nx - hx) * k,
            y: hy + (ny - hy) * k + Math.sin(k * Math.PI) * 0.25,
            z: hz + (u.z - hz) * k + 0.06 * k,
            spin: k * Math.PI * 2,
            size: 1 - 0.62 * k,
            glow: 0.8
          });
        }
        if (at(B.worn)) {
          star.put(null);
          S.starTo('worn');
          sfx.chime();
          u.hopV = 1.8;
          S.confetti(u.x, (u.y || 0) + u.H * 0.5, u.z + 0.1, GOLD, 14, S.starGeo, 1.6);
        }
        /* the star lights up, its light runs down the cake and over the square, and: surprise! */
        if (t < B.surprise + 0.6) S.gloom(0.6 * (1 - Math.max(0, Math.min(1, (t - B.flow) / (B.surprise - B.flow)))));
        if (at(B.light)) {
          party.neck(true);
          sfx.chime();
        }
        if (at(B.flow)) wideShot();
        [3, 2, 1, 0, 4, 5].forEach((row, i) => {
          if (!at(B.flow + 0.7 + i * 0.42)) return;
          party.row(row, true);
          sfx.note(523 * 2 ** ([0, 2, 4, 7, 9, 12][i] / 12));
        });
        if (at(B.surprise)) {
          party.surprise();
          sfx.cheer();
          // (the island's welcome: a tune, the parrot drumming to it)
          sfx.tune('G4:.5 C5:.5 E5:.5 G5:1.5 E5:.5 G5:1 A5:.5 G5:.5 E5:.5 C5:.5 D5:.5 E5:1 C5:2', undefined, 0.3);
          sfx.boing();
          girl.hopV = 2.2;
          u.hopV = 2.8;
          if (zs) zs.hopV = 2.4;
        }
        if (at(B.surprise + 1.2) || at(B.surprise + 2.6)) {
          sfx.cheer();
          u.hopV = 2.4;
        }
        if (at(B.guests)) {
          const [cx, cz] = topXZ();
          film.look = [cx - 0.6, cz + 2];
          film.shot = { ...film.shot, span: 16.5, tall: 11.5, ly: 1.15 - topY(), rise: 0.12, riseTall: 0.18 };
          film.rate = 0.7;
        }
        // close to the three of them again: the hats from the table come down on ribbons, one each
        if (at(B.near)) {
          const [cx, cz] = topXZ();
          film.look = [cx, cz];
          film.shot = { ...film.shot, span: 7.4, ly: 0.7, rise: 0.12, riseTall: 0.18 };
        }
        if (at(B.hats)) {
          party.hatsDown();
          sfx.whoosh();
        }
        if (at(B.glad)) {
          girl.hopV = 2.4;
          u.hopV = 2.8;
          if (zs) zs.hopV = 2.2;
          sfx.neigh();
        }
        // she stretches herself as her mama did: up on her toes, chest out, wide ... and again, bigger
        if (t >= B.spread && t < B.round) {
          const q = (t - B.spread) / (B.round - B.spread),
            w = Math.abs(Math.sin(q * Math.PI * 2)) * (0.6 + 0.4 * q);
          u.face = LEAP_FACE;
          u.lean = -0.24 * w;
          u.lift = 0.16 * w;
          if (at(B.spread + 0.1) || at(B.spread + 0.8)) sfx.whoosh();
          if (at(B.spread + 0.35)) sfx.neigh();
        }
        // and looks round at her own back, the one side and the other: nothing there
        if (t >= B.round && t < B.look) {
          u.lift = 0;
          u.face = Math.floor((t - B.round) / 0.6) % 2 ? LEAP_FACE : -LEAP_FACE;
          u.lean += (0.1 * u.face - u.lean) * Math.min(1, dt * 8);
          if (at(B.round + 0.05) || at(B.round + 0.65) || at(B.round + 1.25)) sfx.click();
          if (at(B.round + 1.3)) sfx.note(330);
        }
        // she stops, and looks up to where her mama shone
        if (t >= B.look && t < B.ready) {
          u.face = LEAP_FACE;
          u.lean = u.lean * Math.exp(-dt * 6) + 0.16 * Math.min(1, (t - B.look) / 0.4) * (1 - Math.exp(-dt * 6));
          if (at(B.look + 0.2)) sfx.peep();
          // (the camera a little wider and higher already, for the leap to come)
          if (at(B.look + 0.4)) {
            film.look = [(spots.girl[0] + spots.hang[0]) / 2, (spots.girl[1] + spots.hang[1]) / 2];
            film.shot.span = 8.6;
            film.shot.ly = 0.3;
            film.shot.rise = 0.3;
            film.shot.dof = 0.05;
          }
        }
        // she wiggles her bottom, scraping a hoof, ready to go
        if (t >= B.ready && t < B.dash) {
          u.face = LEAP_FACE;
          u.lean = -0.1 + Math.sin(t * 34) * 0.06;
          if (tick(5)) sfx.click();
          if (at(B.ready + 0.5)) sfx.neigh();
        }
        // she dashes to the edge
        if (t >= B.dash && t < B.leap) {
          const k = (t - B.dash) / (B.leap - B.dash);
          u.x = spots.uni[0] + (spots.edge[0] - spots.uni[0]) * k;
          u.z = spots.uni[1] + (spots.edge[1] - spots.uni[1]) * k;
          u.strolling = true;
          u.dirX = J[0];
          u.dirZ = J[1];
          u.lean = 0.12;
        }
        // and leaps off, out over the lawn
        if (at(B.leap)) {
          sfx.whoosh();
          sfx.neigh();
          girl.hopV = 1.8;
        }
        if (t >= B.leap && t < B.flap) {
          const k = (t - B.leap) / (B.flap - B.leap);
          u.x = spots.edge[0] + (spots.hang[0] - spots.edge[0]) * k;
          u.z = spots.edge[1] + (spots.hang[1] - spots.edge[1]) * k;
          u.floatY = u.y = T + HANG_UP * k + 4 * 0.7 * k * (1 - k);
          u.hop = 0;
          u.hopV = 0;
          u.lift = 0;
          u.strolling = false;
          u.lean = 0.3 * (1 - k);
        }
        // paddling her legs in the air, bobbing up and down: it works! (a happy neigh)
        if (t >= B.flap && t < B.drop) {
          u.x = spots.hang[0];
          u.z = spots.hang[1];
          u.hop = 0;
          u.hopV = 0;
        }
        if (t >= B.flap && t < B.stop) {
          const k = (t - B.flap) / (B.stop - B.flap);
          hangY = T + HANG_UP + 0.15 * k + Math.sin((t - B.flap) * Math.PI * 2 * 4.5) * 0.07;
          u.floatY = u.y = hangY;
          u.strolling = true;
          // (her legs walk, but her face stays to the side: the way she leaps is across the picture)
          u.dirX = J[0];
          u.dirZ = J[1];
          u.lean = Math.sin(t * 22) * 0.1;
          if (tick(3.4)) sfx.flutter();
          if (tick(7)) S.confetti(u.x, hangY + 0.05, u.z, ['#ffffff', '#f6efe2'], 2, undefined, 0.6);
          if (at(B.flap + 0.6)) sfx.neigh();
        }
        // her legs stop. She hangs there, still
        if (t >= B.stop && t < B.drop) {
          u.floatY = u.y = hangY;
          u.strolling = false;
        }
        if (t >= B.stop && t < B.down) u.lean *= Math.exp(-dt * 10);
        // she looks down ...
        if (t >= B.down && t < B.us) u.lean += (-0.42 - u.lean) * Math.min(1, dt * 8);
        if (at(B.down + 0.1)) sfx.peep();
        // ... and at us
        if (t >= B.us && t < B.shiver) {
          u.view = 'front';
          u.lean = 0;
        }
        if (at(B.us + 0.3)) sfx.click();
        // a little shiver
        if (t >= B.shiver && t < B.drop) {
          u.x = spots.hang[0] + Math.sin(t * 80) * 0.025;
          u.lean = 0;
        }
        // and down she drops, with a whistle, out of the picture
        if (at(B.drop)) {
          fallY = hangY;
          (sfx.whistle || sfx.whoosh)();
          girl.hopV = 2.2;
        }
        if (t >= B.drop && fallY > 0) {
          const d = t - B.drop;
          u.x = spots.hang[0];
          u.z = spots.hang[1];
          u.lean = 0;
          // (first against the gummy bear's soft belly, behind the bowl: boing, up once more, and then into the cream)
          const hit = Math.sqrt((2 * (fallY - BELLY)) / GRAV),
            up = d - hit,
            y = up < 0 ? fallY - 0.5 * GRAV * d * d : BELLY + 4.4 * up - 0.5 * GRAV * up * up,
            g0 = S.heightAt(u.x, u.z) ?? 0;
          // (the camera, left looking at where she was, cuts to the lawn as she falls out of the bottom of the picture)
          u.z = spots.hang[1] - 0.45 * (up < 0 ? ease(d / hit) : 1 - ease(up / 0.75));
          if (up >= 0 && up - dt < 0) party.belly();
          if (!cutDown && y < fallY - 2.2) {
            cutDown = true;
            film.look = [spots.hang[0], spots.hang[1]];
            // (the lawn's own height: the garden stands raised on its sheet of sponge cake)
            film.shot.ly = g0 + 1.35 - (girl.y || 0);
            film.shot.span = 9;
            film.shot.rise = 0.2;
            film.shot.dof = 0.2;
            S.cut('film: down to her baby hanging in the air');
          }
          if (y > g0) {
            u.floatY = u.y = y;
            if (tick(14)) S.confetti(u.x, y + 0.6, u.z, ['#ffffff'], 1, undefined, 0.2);
          } else {
            // plop! a puff of dust
            fallY = 0;
            u.floatY = undefined;
            u.y = g0;
            u.hopV = 1.4;
            // (against the bear's belly, and into the bowl)
            party.splash();
            sfx.thud();
            sfx.boing();
            S.gear.babyFell = true;
            S.save();
          }
        }
        // she sits there dazed, stars round her head
        if (t >= B.drop && fallY === 0) {
          u.lean = Math.sin(t * 5) * 0.12;
          if (tick(2.5))
            S.confetti(
              u.x + u.face * u.W * 0.25,
              (u.y || 0) + u.H * 1.05,
              u.z + 0.05,
              ['#f2c65c', '#fff3c4'],
              2,
              S.starGeo,
              0.7
            );
          if (tick(1.6)) sfx.note(1046 + (Math.floor(t * 1.6) % 2) * 272);
        }
        // her girl runs to the edge, to look down after her
        if (t >= B.drop + 0.2 && t < B.drop + 0.9) {
          const k = Math.min(1, (t - B.drop - 0.2) / 0.7);
          girl.x = spots.girl[0] + (spots.peer[0] - spots.girl[0]) * k;
          girl.z = spots.girl[1] + (spots.peer[1] - spots.girl[1]) * k;
          girl.walking = k < 1;
        } else if (t >= B.drop + 0.9) girl.walking = false;
      }
      if (t > B.end) {
        t = -1;
        if (u) {
          u.lean = 0;
          u.lift = 0;
          u.strolling = false;
          if (u.floatY !== undefined) u.floatY = undefined;
        }
        // (she never reached the lawn: there all the same)
        if (!S.gear.babyFell) {
          S.gear.babyFell = true;
          S.save();
        }
        // her sister: down the stair to the baby (or, with no cake, home)
        const z = sis();
        if (hill?.lifts) {
          // (the cake folds up under the two of them, below; then she goes on to the baby)
          zusDown = null;
        } else if (z && hill && fell() && !hill.rail && hill.hatch) {
          // (no stair: down the slide, as she does, Oscar 2026-12-18 "sister should not walk down the cake but take the
          //  slide"; until then down the hatch and out at the cake's door)
          zusDown = { pts: [[hill.mouth[0], hill.mouth[2]]], hatch: 'to', slide: !!hill.slidePath };
        } else if (z && hill && fell()) {
          const st = hill.steps,
            l = st[st.length - 1];
          zusDown = {
            pts: [
              [hill.top[0] + (l[0] - hill.top[0]) * 0.25, hill.top[2] + (l[2] - hill.top[2]) * 0.25],
              ...st
                .slice()
                .reverse()
                .map(p => [p[0], p[2]]),
              leadRoute()
            ]
          };
        } else if (z) sisterHome(S, me, -1);
        parked = false;
        if (fell()) park();
        else if (u) u.busy = false;
        if (S.playing() === film) S.stopPlay();
        if (hill?.lifts)
          rideDown();
      }
    }
  };
}
