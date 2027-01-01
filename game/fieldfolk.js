// The farmer on his field, and the two boys with their football. The players plant one shoe and swing the other.
import { C, E, P, S, U, piece, ink, line, eye } from './cut.js';
import { head, sleeve, hand, turn, SKIN } from './people2.js';
import { enormousTurnip } from './farm-jokes.js';
import { kickLeg } from './kickleg.js';

const dark = '#483838',
  cream = '#fff4df';
function person(shirt, skin, hair, curls = false) {
  return {
    w: 200,
    h: 240,
    size: 1.14,
    frames: 6,
    still: true,
    // (the players: 0 stands, 1-3 the kick, 4-5 running)
    draw(g, frame) {
      const foot = [0, -32, 52, 17, 34, -30][frame],
        rear = frame === 4 ? -34 : frame === 5 ? 30 : -5;
      for (const [x, dx] of [
        [83, rear],
        [111, foot]
      ]) {
        const y = 217 - Math.abs(dx) * 0.46;
        piece(g, shirt, C(x, 178, x + dx, y, 11, 9));
        piece(g, dark, C(x + dx - 3, y, x + dx + 12, y, 10, 9));
      }
      piece(g, shirt, C(96, 123, 96, 166, 28, 33));
      piece(g, '#475071', C(76, 174, 116, 174, 16));
      ink(g, cream, C(68, 148, 124, 148, 6));
      const y = 74;
      piece(g, hair, E(91, y - 3, 46, 46));
      if (curls)
        for (const [x, dy] of [
          [53, -9],
          [63, -31],
          [86, -44],
          [112, -42],
          [132, -24]
        ])
          piece(g, hair, E(x, y + dy, 19, 19));
      piece(g, skin, E(107, y + 6, 39, 38));
      piece(g, hair, U(E(79, y - 18, 30, 20, -0.75), E(104, y - 26, 34, 13)));
      piece(g, skin, E(74, y + 11, 10, 11));
      eye(g, 125, y + 5, 5);
      ink(g, 'rgba(238,107,122,.46)', E(111, y + 18, 10, 6));
      line(g, dark, 2.4, [
        [130, y + 25],
        [135, y + 26],
        [140, y + 23]
      ]);
      const hand = [69 - foot * 0.48, 164 - Math.abs(foot) * 0.4];
      piece(g, shirt, C(79, 125, hand[0], hand[1], 13, 10));
      piece(g, skin, E(...hand, 11, 11));
    }
  };
}

/* ---------------- the farmer ----------------
   The same paper doll as the other grown-ups (people2.js), drawn at 200 units a step like all of them: a tall thin man with
   his trousers in his boots, a straw hat, a moustache, and a stalk of straw in the corner of his mouth.
   0 leans on his hoe, 1-3 hoes, 4-5 walks, 6 pulls with both hands, 7 sits on the ground, 8 wipes his brow, 9-10 walks on
   along his row with the hoe over his shoulder, 11 stands with his hands empty, 12 wipes his brow, leaning on his hoe */
const RUST = '#C4694A',
  RUST2 = '#A9573B',
  DENIM = '#5B86A0',
  DENIM2 = '#4A7089',
  BOOT = '#7A5A3E',
  BOOT2 = '#63482F',
  HAIR = '#8A5634',
  HAIR2 = '#74462A',
  STRAW = '#E6B748',
  STRAW2 = '#CF9C35',
  SHAFT = '#8D6A48',
  IRON = '#8B979C';
const [FACE, FACE2] = SKIN.sun;
/** his hoe: the shaft from (x0, y0) to (x1, y1), the blade at its foot, turned by `rot` */
function hoeAt(g, x0, y0, x1, y1, rot = 0) {
  piece(g, SHAFT, C(x0, y0, x1, y1, 4.5));
  turn(g, x1, y1, rot, () => piece(g, IRON, C(x1 - 3, y1, x1 + 18, y1 + 2, 6, 5)));
}
/** a leg in a boot that comes half way up the shin */
function bootLeg(g, col, boot, hip, knee, foot) {
  piece(g, col, U(C(...hip, ...knee, 11.5), C(...knee, ...foot, 11, 10)));
  const m = [(knee[0] + foot[0]) / 2, (knee[1] + foot[1]) / 2];
  piece(g, boot, U(C(...m, ...foot, 12.5, 11.5), E(foot[0] + 7, foot[1] + 8, 17, 8.5)));
}
/** his head, with the hat, at (x, y) */
function farmerHead(g, x, y, rot, eyes, mouth, hat = 0) {
  head(g, x, y, rot, {
    skin: [FACE, FACE2],
    r: 40,
    ear: true,
    eyes,
    mouth,
    back: (_, r) => piece(g, HAIR2, E(-9, -3, r, r - 5)),
    top: (_, r) =>
      piece(
        g,
        HAIR,
        S([
          [-r + 11, 24],
          [-r - 3, 6],
          [-r, -20],
          [-16, -r + 4],
          [-4, -r + 12],
          [-15, -12],
          [-18, 6],
          [-17, 20]
        ])
      ),
    front: () => {
      if (mouth !== 'oh') {
        // (the stalk sticks out from under the moustache)
        piece(g, STRAW, C(22, 24, 47, 17, 1.8), 0.5);
        piece(g, STRAW, E(50, 15, 6, 3, -0.4), 0.5);
      }
      piece(g, HAIR, U(E(8, 17.5, 9.5, 4.8, -0.2), E(24, 17.5, 9.5, 4.8, 0.2)), 0.5);
      turn(g, 0, -20, hat - 0.06, () => {
        piece(
          g,
          STRAW,
          S([
            [-27, -20],
            [-26, -44],
            [-12, -55],
            [12, -55],
            [26, -44],
            [27, -20]
          ])
        );
        ink(g, RUST2, C(-30, -27, 30, -27, 4.5));
        piece(g, STRAW, E(1, -20, 53, 7.5));
        line(g, STRAW2, 1.8, [
          [-40, -18],
          [42, -18]
        ]);
      });
    }
  });
}
/** his thin body from the hips up: the shirt, the bib of his dungarees with a brace over each shoulder */
function farmerBody(g, cx) {
  piece(
    g,
    RUST,
    S([
      [cx - 23, 140],
      [cx + 23, 140],
      [cx + 32, 166],
      [cx + 33, 252],
      [cx, 260],
      [cx - 33, 252],
      [cx - 32, 166]
    ])
  );
  piece(
    g,
    DENIM,
    U(
      S([
        [cx - 12, 186],
        [cx + 27, 186],
        [cx + 34, 220],
        [cx + 34, 262],
        [cx, 268],
        [cx - 34, 262],
        [cx - 34, 220]
      ]),
      C(cx - 8, 190, cx - 14, 146, 4.5),
      C(cx + 23, 190, cx + 20, 146, 4.5)
    ),
    0.7
  );
  ink(g, STRAW, U(E(cx - 8, 192, 3.2, 3.2), E(cx + 23, 192, 3.2, 3.2)));
  line(g, DENIM2, 2.2, [
    [cx - 1, 206],
    [cx + 17, 206]
  ]);
}
function drawFarmer(g, f) {
  const cx = 134,
    HIP = 254;
  if (f === 7) return farmerSits(g, cx);
  const carries = f === 9 || f === 10,
    step = f === 4 || f === 9 ? 1 : f === 5 || f === 10 ? -1 : 0,
    // (his near foot forward has to pass the far one, so that step is longer)
    far0 = step > 0 ? 34 : 20,
    brow = f === 8 || f === 12,
    leans = f === 0 || f === 12,
    rot = [0, -0.04, 0.24, 0.14, 0, 0, -0.16][f] || 0,
    co = Math.cos(rot),
    si = Math.sin(rot),
    /** a point of his upper body, where it is when he bends at the hips */
    at = (x, y) => [cx + (x - cx) * co - (y - HIP) * si, HIP + (x - cx) * si + (y - HIP) * co],
    far = at(cx + 20, 160),
    near = at(cx - 12, 162);
  if (carries) hoeAt(g, cx + 34, 206, cx - 72, 112, -2.4);
  if (f === 6) {
    // (his heels dug in)
    bootLeg(g, DENIM2, BOOT2, [cx + 10, HIP], [cx + 26, 276], [cx + 40, 302]);
    bootLeg(g, DENIM, BOOT, [cx - 12, HIP], [cx + 2, 282], [cx + 6, 303]);
  } else {
    const wide = f > 0 && f < 4 ? 9 : 0;
    bootLeg(
      g,
      DENIM2,
      BOOT2,
      [cx + 13, HIP],
      [cx + 15 - step * far0 * 0.45 + wide, 280],
      [cx + 15 - step * far0 + wide, 302]
    );
    bootLeg(
      g,
      DENIM,
      BOOT,
      [cx - 13, HIP],
      [cx - 13 + step * far0 * 0.5 - wide, 280],
      [cx - 14 + step * far0 - wide, 303]
    );
  }
  // the hoe in his hands: [the shaft's top, its foot, the far hand, the near hand]
  const H = leans
    ? [
        [cx + 58, 146],
        [cx + 62, 305],
        [cx + 59, 178],
        [cx + 60, 206]
      ]
    : f === 1
      ? [
          [cx - 20, 196],
          [cx + 96, 232],
          [cx + 50, 218],
          [cx + 14, 206]
        ]
      : f === 2
        ? [
            [cx - 6, 176],
            [cx + 98, 302],
            [cx + 62, 258],
            [cx + 28, 217]
          ]
        : f === 3
          ? [
              [cx - 12, 172],
              [cx + 66, 304],
              [cx + 42, 263],
              [cx + 16, 219]
            ]
          : null;
  const mid = (a, b, dx, dy) => [(a[0] + b[0]) / 2 + dx, (a[1] + b[1]) / 2 + dy],
    farHand = H ? H[2] : f === 6 ? [cx + 74, 214] : carries ? [cx + 26, 198] : [cx + 25 + step * 18, 236];
  sleeve(g, RUST2, far, mid(far, farHand, H ? 6 : 2, H ? 8 : 0), farHand, 9.5);
  if (!H) hand(g, FACE2, farHand, 9);
  turn(g, cx, HIP, rot, () => {
    farmerBody(g, cx);
    farmerHead(
      g,
      cx + 5,
      102,
      f === 6 ? 0.1 : 0,
      brow || f === 6 ? 'shut' : 'open',
      f === 6 ? 'small' : 'smile',
      brow ? -0.2 : 0
    );
  });
  if (H) {
    hoeAt(g, ...H[0], ...H[1], f === 1 ? 0.3 : 0);
    hand(g, FACE2, farHand, 9);
  }
  const nearHand = brow
    ? [cx - 8, 70]
    : H
      ? H[3]
      : f === 6
        ? [cx + 66, 220]
        : carries
          ? [cx + 12, 188]
          : [cx - 18 - step * 20, 236];
  const elbow = brow ? [cx - 48, 118] : mid(near, nearHand, H || f === 6 ? -4 : -5, H || f === 6 ? 12 : 0);
  sleeve(g, RUST, near, elbow, nearHand, 10);
  hand(g, FACE, nearHand);
}
/** sat down with a bump: his boots out before him, his hands behind him, his hat askew */
function farmerSits(g, cx) {
  const x = cx - 18;
  sleeve(g, RUST2, [x + 14, 204], [x - 24, 236], [x - 42, 292], 9.5);
  hand(g, FACE2, [x - 43, 300], 9);
  for (const [dx, y, col, boot] of [
    [92, 290, DENIM2, BOOT2],
    [84, 298, DENIM, BOOT]
  ]) {
    piece(g, col, C(x, 296, x + dx, y + 4, 13, 11));
    piece(g, boot, U(C(x + dx - 24, y + 3, x + dx, y + 4, 12.5, 12), E(x + dx + 6, y - 6, 9, 17)));
  }
  g.save();
  g.translate(x - cx, 44);
  farmerBody(g, cx);
  g.restore();
  farmerHead(g, x + 5, 146, -0.08, 'wide', 'oh', -0.3);
  sleeve(g, RUST, [x - 14, 206], [x - 40, 246], [x - 50, 294], 10);
  hand(g, FACE, [x - 52, 302]);
}
const FARMER = {
  w: 268,
  h: 330,
  size: 1.65,
  frames: 13,
  still: true,
  draw: drawFarmer
};

/** The farm's one field, on the open grass west of the kitchen garden: turnips on its west side, strawberries on straw on
 *  its east side, no fence round it (Oscar, 2026-12-23: squeezed in by the gate the farmer's field felt "very crowded", and
 *  he and the fenced strawberry patch could be "merged somehow. no need for a fence around it"). The rows run away from the
 *  camera; along the south the ground is trodden flat, from `head` on: there the enormous turnip grows, with room for a row
 *  of people to pull at it, and there she comes in from the way up from the lane (the set's measure) */
export const ACRE = {
  // no ruler: it lies over the rise between the hedge, the lane and the way to the house as a plough would go there. Its
  // rows bend with the slope, lower at both ends (`bend`), its corners are round, and it is narrower at the back (`side`)
  mid: 15.7,
  bend: x => 1.25 * ((x - 15.7) / 5) ** 2 - (0.22 * (x - 15.7)) / 5,
  /** the west (-1) or east (1) edge at the row `r` */
  side: (r, way) => {
    const v = Math.max(0, Math.min(1, (r + 12.2) / 8.2)),
      half = (4.0 + 1.1 * v) * Math.max(0, 1 - Math.abs(2 * v - 1) ** 5) ** 0.3;
    return 15.6 + 0.35 * Math.sin(v * 4) + way * half;
  },
  z: [-12.2, -4.0],
  head: -5.2,
  /** every row, from the back to the front, as long as the field, all hers to water (farm.js) */
  rows: [-11.4, -10.3, -9.2, -8.1, -7.0, -5.9],
  turnips: [11.1, 11.86, 12.62, 13.38]
};
export const TURNIP_AT = [12.5, -4.05];
/** where he hoes: down the furrow between the second and third row, a stretch at a time, and back */
export const FURROW = -7.55;
const STOPS = [14.6, 13.2, 12.2, 13.8, 16.4];

export const FIELD = {
  boer: FARMER,
  spits: person('#db6755', '#ae6948', '#453135', true),
  keeper: person('#479a95', '#f3be91', '#bd6e38'),
  voetbal: {
    w: 100,
    h: 100,
    size: 0.43,
    frames: 1,
    thing: true,
    draw(g) {
      piece(g, cream, E(50, 50, 42, 42));
      for (let i = 0; i < 5; i++) {
        g.save();
        g.translate(50, 50);
        g.rotate((i * 2 * Math.PI) / 5);
        ink(
          g,
          dark,
          P([
            [0, -17],
            [16, -5],
            [-16, -5]
          ])
        );
        line(g, dark, 2, [
          [0, -16],
          [0, -35]
        ]);
        ink(
          g,
          dark,
          P([
            [-13, -42],
            [13, -42],
            [9, -34],
            [0, -30],
            [-9, -34]
          ])
        );
        g.restore();
      }
    }
  }
};

export function fieldFolk(S, ground) {
  function place(name, x, z, face) {
    const f = S.figure(name, FIELD[name]);
    [f.x, f.z] = S.at([x, z]);
    f.face = face;
    return f;
  }
  const farmer = place('boer', STOPS[0], FURROW + ACRE.bend(STOPS[0]), -1);
  // (she and her unicorn walk round him while he hoes)
  const body = S.solid({ x: STOPS[0], z: FURROW + ACRE.bend(STOPS[0]), r: 0.32, of: ['boer'] }),
    [ox, oz] = S.at([0, 0]);
  let work = 0,
    stop = 0,
    onward = false;
  // the enormous turnip at the end of a row (farm-jokes.js)
  const turnip = enormousTurnip(S, {
    farmer,
    at: TURNIP_AT,
    y: ground(...TURNIP_AT),
    act: tick =>
      onward ? 9 + (Math.floor(tick / 3) % 2) : [0, 1, 2, 3, 1, 2, 3, 3, 0, 0, 0, 0][Math.floor(work * 5) % 12],
    // (it jumps up out of a furrow a few steps behind the row of people. Measured from the turnip and not from the rows, so
    // that it stays near when the field changes: too far off it never gets there in time, and the turnip never comes out)
    mouseFrom: [TURNIP_AT[0] + 4.3, TURNIP_AT[1] - 2.39],
    sisterFrom: [14.4, -2.0]
  });
  const play = football(S, ground, place);
  /** still(f): somebody who drinks from the bottle stands still (farmbits.js) */
  const step = (dt, still = () => false) => {
    if (still(farmer)) {
      turnip.end();
      onward = farmer.walking = false;
    } else if (turnip.busy()) onward = false;
    else if (onward) {
      // on to the next stretch of the furrow, unless somebody stands in it
      const [x, z] = S.at([STOPS[stop], FURROW + ACRE.bend(STOPS[stop])]),
        dx = x - farmer.x,
        dz = z - farmer.z,
        d = Math.hypot(dx, dz),
        s = Math.min(d, 0.8 * dt),
        inWay = [S.girl, S.uni, S.zus?.()].some(
          q =>
            q &&
            q.g.visible &&
            !q.away &&
            Math.hypot(q.x - farmer.x, q.z - farmer.z) < 0.8 &&
            (q.x - farmer.x) * dx + (q.z - farmer.z) * dz > 0
        );
      farmer.walking = d > 0.04 && !inWay;
      if (d <= 0.04 || inWay) {
        onward = false;
        work = 0;
        farmer.face = -1;
      } else {
        farmer.x += (dx / d) * s;
        farmer.z += (dz / d) * s;
      }
    } else {
      work += dt;
      if (work > 9.6) {
        stop = (stop + 1) % STOPS.length;
        onward = true;
      }
    }
    turnip.step({ dt });
    body.move(farmer.x - ox, farmer.z - oz, turnip.busy() ? 0 : 0.32);
    play.step(Math.min(dt, 0.05), still);
  };
  step.play = play;
  // (the farmer and the two boys, for the feast: cakefeast.js)
  step.farmer = farmer;
  step.players = play.players;
  step.turnip = turnip;
  return step;
}

/* ---------------- the football ----------------
   Oscar, 2026-12-22: "they are very repetitive ... It would be nice if the ball had like some randomness to it, and that the
   guys would actually have to walk or run towards the ball and kick it to their partner, and that we could also sort of
   intercept it". The ball is a real one: it flies, bounces, rolls out and comes back off a fence. A pass is never quite
   straight or quite as hard as the last, so the other boy has to run for it.
     she      standing in its way she stops it, walking into it she takes it along. With the ball at her feet both boys come
              and wait for a pass; a tap on one of them sends it to him, a tap on the ball to the one further off
     a boy    a tap: a cartwheel, and the next ball he gets he keeps up a few times before he passes it */
// (before the trampoline and the tumble bar, seven steps apart: closer together it is no game)
const MID = [29.3, 6.9],
  SPOT = [
    [25.8, 6.8],
    [32.8, 7.0]
  ],
  RUN = 2.7;
function football(S, ground, place) {
  const { girl, sfx } = S,
    [ox, oz] = S.at([0, 0]),
    R = (a, b) => a + Math.random() * (b - a),
    f = place('voetbal', ...MID, 1),
    ball = { x: 26.6, z: 6.9, h: 0, vx: 0, vz: 0, vh: 0, turn: 0 };
  let who = 0, // the boy whose ball it is now
    hers = false, // she has it at her feet
    cool = 0,
    chase = 0,
    asked = 0,
    was = [girl.x, girl.z],
    passes = 0,
    taken = 0;
  const folk = () => [girl, S.uni, S.zus?.()].filter(o => o && o.g.visible && !o.away);
  const near = () => Math.hypot(girl.x - ox - ball.x, girl.z - oz - ball.z) < 7,
    boot = v => near() && sfx.thud(v);
  /** off it goes to (x, z): not quite there, and not quite as hard as it should */
  const shoot = (x, z, high, wild = 1) => {
    const a = Math.atan2(z - ball.z, x - ball.x) + R(-0.3, 0.3) * wild,
      d = Math.hypot(x - ball.x, z - ball.z) * (1 + R(-0.25, 0.3) * wild),
      v = high ? (d * 0.62) / 0.95 : 1.5 + d * 0.62;
    ball.vx = Math.cos(a) * v;
    ball.vz = Math.sin(a) * v;
    ball.vh = high ? R(4.2, 5.2) : R(0.3, 1.4);
    cool = 0.45;
    chase = 0;
    boot(1);
  };
  const players = ['spits', 'keeper'].map((name, i) => {
    const b = place(name, ...SPOT[i], i ? -1 : 1);
    const p = { f: b, i, mode: 'go', t: 0, tricks: 0, wheel: 0, spot: SPOT[i].slice(), side: i, wait: 0, run: 0 };
    const go = (x, z, v, dt, stop = 0.1) => {
      const dx = x + ox - b.x,
        dz = z + oz - b.z,
        d = Math.hypot(dx, dz);
      if (d < stop) {
        b.walking = false;
        return true;
      }
      const s = Math.min(d, v * dt);
      let [ux, uz] = [dx / d, dz / d];
      // (round her, her unicorn and her sister, not through them)
      for (const o of folk()) {
        const ex = o.x - b.x,
          ez = o.z - b.z,
          l = Math.hypot(ex, ez) || 1;
        if (l > 0.95 || ex * ux + ez * uz < 0) continue;
        const turn = ex * uz - ez * ux > 0 ? 1 : -1,
          a = turn * 1.35 * Math.min(1, (0.95 - l) / 0.3);
        [ux, uz] = [ux * Math.cos(a) - uz * Math.sin(a), ux * Math.sin(a) + uz * Math.cos(a)];
      }
      b.walking = S.move(b, ux * s, uz * s);
      if (Math.abs(dx) > 0.08) b.face = Math.sign(dx);
      p.run += dt;
      return false;
    };
    p.step = dt => {
      const other = players[1 - i],
        bx = b.x - ox,
        bz = b.z - oz,
        toBall = Math.hypot(ball.x - bx, ball.z - bz);
      if (p.wheel > 0) {
        p.wheel -= dt;
        b.walking = false;
        return;
      }
      if (p.mode === 'juggle') {
        // up on his foot, his knee, his foot
        b.walking = false;
        p.t += dt;
        ball.x = bx + b.face * 0.3;
        ball.z = bz + 0.06;
        ball.vx = ball.vz = ball.vh = 0;
        const u = (p.t / 0.55) % 1;
        ball.h = 0.25 + 4 * u * (1 - u) * 0.75;
        if (Math.floor(p.t / 0.55) !== Math.floor((p.t - dt) / 0.55)) {
          boot(0.6);
          p.tricks--;
        }
        if (p.tricks < 1) {
          p.mode = 'aim';
          p.t = 0.2;
        }
        return;
      }
      if (p.mode === 'aim') {
        // the ball lies at his foot; he looks up at his friend, and kicks
        b.walking = false;
        b.face = other.f.x < b.x ? -1 : 1;
        if (toBall > 0.75) {
          p.mode = 'go';
          return;
        }
        // (she is coming for it)
        if (wants > 0) return;
        // (his friend is right beside him, after a ball that went astray: whoever is not on his own side lets the other cross
        // over, and he waits until there is room for a pass again)
        const apart = Math.hypot(other.f.x - b.x, other.f.z - b.z);
        if (apart < 4.5 && !hers && p.wait < 5) {
          if (!p.wait) {
            p.side = Math.abs(bx - SPOT[0][0]) < Math.abs(bx - SPOT[1][0]) ? 0 : 1;
            other.side = 1 - p.side;
            other.spot = SPOT[other.side].slice();
          }
          p.wait += dt;
          return;
        }
        p.t -= dt;
        if (p.t <= 0) {
          p.wait = 0;
          p.mode = 'kick';
          p.t = 0;
        }
        return;
      }
      if (p.mode === 'kick') {
        const t0 = p.t;
        p.t += dt;
        if (t0 < 0.22 && p.t >= 0.22 && toBall < 0.8) {
          shoot(other.f.x - ox, other.f.z - oz, Math.random() < 0.4);
          passes++;
          who = 1 - i;
          // and on he walks, to somewhere else on his side
          p.spot = [SPOT[p.side][0] + R(-0.9, 0.9), SPOT[p.side][1] + R(-1.3, 1.3)];
        }
        if (p.t > 0.6) p.mode = 'go';
        return;
      }
      if (hers) {
        // she has it: he comes for a pass, and waits a few steps off
        const gx = girl.x - ox,
          gz = girl.z - oz,
          s = i ? 1 : -1;
        if (go(gx + s * 2.1, gz - 0.35, 2.0, dt, 0.25)) b.face = gx < bx ? -1 : 1;
        return;
      }
      if (who === i) {
        // after it: to where it will be in a moment
        const k = Math.min(0.7, toBall / RUN);
        go(ball.x + ball.vx * k, ball.z + ball.vz * k, RUN, dt, 0.12);
        chase += dt;
        if (toBall < 0.48 && ball.h < 0.55 && cool <= 0) {
          b.face = ball.x < bx ? -1 : 1;
          ball.vx = ball.vz = ball.vh = 0;
          p.t = R(0.25, 0.8);
          p.mode = p.tricks > 0 ? 'juggle' : 'aim';
          if (p.tricks > 0) p.t = 0;
          b.walking = false;
          boot(0.5);
        } else if (chase > 7) shoot(...MID, true, 0.2); // (somewhere he cannot get to: it bounces back to the field)
      } else if (go(...p.spot, other.wait ? RUN : 1.5, dt)) b.face = ball.x < bx ? -1 : 1;
    };
    b.act = () => {
      // a cartwheel turns about his middle, not about his feet
      const oy = p.wheel > 0 ? b.H * 0.48 : 0;
      b.mesh.position.y = -oy;
      b.sink = -oy;
      b.tilt = p.wheel > 0 ? -(1 - p.wheel / 0.8) * Math.PI * 2 : 0;
      b.setFrame(
        p.wheel > 0
          ? 4
          : p.mode === 'kick'
            ? p.t < 0.2
              ? 1
              : p.t < 0.42
                ? 2
                : 3
            : p.mode === 'juggle'
              ? (p.t / 0.55) % 1 < 0.3 || (p.t / 0.55) % 1 > 0.8
                ? 3
                : 0
              : b.walking
                ? 4 + (Math.floor(p.run * 7) % 2)
                : 0
      );
    };
    b.onTap = () => {
      if (S.playing()) return;
      if (hers) return pass(p);
      if (p.wheel > 0) return;
      if (p.mode === 'go') p.wheel = 0.8;
      else b.hopV = 2.4;
      p.tricks = 4;
      sfx.boing();
    };
    return p;
  });
  /* She passes: she steps to the ball's other side, seen from him, swings her leg back, and off her toe it goes to him (kickleg.js) */
  const leg = kickLeg(S, f.H * 0.42, f.H / 2);
  let passing = null; // { goal: the spot she is walking to }
  const off = p => {
    passing = null;
    hers = false;
    who = p.i;
    shoot(p.f.x - ox, p.f.z - oz, Math.random() < 0.5, 0.5);
    cool = 0.9;
  };
  const pass = p => {
    if (leg.back()) return;
    const [bx, bz] = [ball.x + ox, ball.z + oz],
      d = Math.hypot(p.f.x - bx, p.f.z - bz) || 1,
      [ux, uz] = [(p.f.x - bx) / d, (p.f.z - bz) / d],
      q = leg.stand(bx, bz, ux, uz),
      me = (passing = { goal: q.at }),
      kick = () => {
        if (passing !== me || !hers) return;
        // (no room there, or her hands are full: a little push)
        if (girl.poseName || Math.hypot(girl.x - q.at[0], girl.z - q.at[1]) > 0.25) {
          girl.hopV = 1.6;
          return off(p);
        }
        leg.begin(q, () => off(p));
      },
      there = () => {
        if (passing !== me) return;
        me.goal = q.at;
        S.walkThen(...q.at, kick, 0.9);
      };
    ball.vx = ball.vz = ball.vh = 0;
    leg.ready(q);
    // (on his side of it she walks round the ball, not over it)
    const [hx, hz] = [girl.x - bx, girl.z - bz];
    if (hx * ux + hz * uz < 0.05) return there();
    const s = hx * -uz + hz * ux < 0 ? -1 : 1;
    me.goal = [bx - uz * s * 0.45, bz + ux * s * 0.45];
    S.walkThen(...me.goal, there, 0.9);
  };
  /* A tap on the ball: she wants it. She goes after it wherever it rolls until she has it, and the boy who has it at his feet lets
     her come. Somewhere else tapped, and she wants it no more */
  let wants = 0, // (for so many seconds still)
    after = null, // (where she is going for it)
    again = 0;
  const toBallNow = () => {
    // (to where it is going, to stop it there)
    const k = Math.min(1.2, Math.hypot(ball.x + ox - girl.x, ball.z + oz - girl.z) / 2.6) * 0.7;
    after = [ball.x + ox + ball.vx * k, ball.z + oz + ball.vz * k + 0.1];
    again = 0.35;
    S.walkThen(...after, () => {}, 0.4);
  };
  const wanting = dt => {
    if (wants <= 0) return;
    wants -= dt;
    again -= dt;
    const to = S.goal();
    if (hers || S.playing() || (to && Math.hypot(to[0] - after[0], to[1] - after[1]) > 0.05)) wants = 0;
    else if (again < 0 && Math.hypot(ball.x + ox - girl.x, ball.z + oz - girl.z) > 0.4) toBallNow();
  };
  f.onTap = () => {
    if (S.playing()) return;
    if (hers) {
      const far = p => Math.hypot(p.f.x - girl.x, p.f.z - girl.z);
      return pass(far(players[0]) > far(players[1]) ? players[0] : players[1]);
    }
    wants = 6;
    after = null;
    toBallNow();
  };
  f.mesh.geometry.translate(0, -f.H / 2, 0);
  f.mesh.position.y = f.H / 2;
  f.act = () => {
    f.setFrame(0);
    f.mesh.rotation.z = ball.turn;
  };
  const open = (x, z) => {
    const h = S.heightAt(x + ox, z + oz);
    return h !== null && S.free(x + ox, z + oz, h);
  };
  return {
    players,
    state: () => ({
      at: [ball.x + ox, ball.z + oz],
      h: ball.h,
      v: Math.hypot(ball.vx, ball.vz),
      who,
      hers,
      passes,
      taken,
      modes: players.map(p => p.mode),
      apart: Math.hypot(players[0].f.x - players[1].f.x, players[0].f.z - players[1].f.z)
    }),
    step(dt, still) {
      cool -= dt;
      leg.step(dt);
      wanting(dt);
      // (she went somewhere else instead)
      if (passing && !leg.back()) {
        const to = S.goal();
        if (!to || Math.hypot(to[0] - passing.goal[0], to[1] - passing.goal[1]) > 0.05) passing = null;
      }
      // the ball
      if (ball.h > 0 || ball.vh > 0) {
        ball.vh -= 9.8 * dt;
        ball.h += ball.vh * dt;
        if (ball.h <= 0) {
          ball.h = 0;
          if (ball.vh < -1.3) {
            boot(Math.min(0.7, -ball.vh / 7));
            ball.vh *= -0.55;
            ball.vx *= 0.82;
            ball.vz *= 0.82;
          } else ball.vh = 0;
        }
      }
      const v = Math.hypot(ball.vx, ball.vz);
      if (v > 0) {
        const nv = ball.h > 0.02 ? v : Math.max(0, v - (0.7 + 0.35 * v) * dt);
        ball.vx *= nv / v;
        ball.vz *= nv / v;
        const nx = ball.x + ball.vx * dt,
          nz = ball.z + ball.vz * dt,
          stuck = !open(ball.x, ball.z);
        if (stuck || open(nx, ball.z)) ball.x = nx;
        else {
          ball.vx *= -0.55;
          boot(0.5);
        }
        if (stuck || open(ball.x, nz)) ball.z = nz;
        else {
          ball.vz *= -0.55;
          boot(0.5);
        }
        ball.turn -= (ball.vx * dt) / (f.H / 2);
      }
      // off the unicorn it bounces (a header, if you ask her), but not when she has only just kicked it: it stands right by her
      for (const o of folk()) {
        if (hers || cool > 0.45 || o === girl || ball.h > 0.9 || Math.hypot(ball.vx, ball.vz) < 0.2) continue;
        const ex = ball.x + ox - o.x,
          ez = ball.z + oz - o.z,
          l = Math.hypot(ex, ez) || 1;
        if (l > 0.55 || ball.vx * ex + ball.vz * ez > 0.05) continue;
        const v = Math.max(1.6, Math.hypot(ball.vx, ball.vz) * 0.8);
        ball.vx = (ex / l) * v;
        ball.vz = (ez / l) * v;
        ball.vh = 2.6;
        if (!(o.hop > 0)) o.hopV = 2.2;
        boot(0.8);
      }
      // her feet
      const gx = girl.x - ox,
        gz = girl.z - oz,
        gv = Math.hypot(girl.x - was[0], girl.z - was[1]) / (dt || 1),
        dir = [girl.x - was[0], girl.z - was[1]],
        gd = Math.hypot(ball.x - gx, ball.z - gz);
      was = [girl.x, girl.z];
      const free = wants > 0 || players.every(p => p.mode === 'go' || Math.hypot(p.f.x - ox - ball.x, p.f.z - oz - ball.z) > 0.8);
      if (passing && hers && !S.playing()) ball.vx = ball.vz = 0;
      else if (!S.playing() && !girl.lift && cool <= 0 && free && ball.h < 0.5 && gd < 0.52 && gv < 8) {
        if (!hers) {
          hers = true;
          taken++;
          asked = 1;
          boot(0.7);
          for (const p of players) if (p.mode !== 'kick') p.mode = 'go';
          if (gv < 0.3 || wants > 0) girl.hopV = 1.2;
          // (she came for it: here she stops, the ball at her feet)
          if (wants > 0) {
            wants = 0;
            S.goal(null);
            girl.walking = false;
            ball.vx = ball.vz = 0;
            cool = 0.25;
          }
        }
        ball.vh = 0;
        if (gv > 0.3 && cool <= 0) {
          const l = Math.hypot(...dir) || 1;
          ball.vx = (dir[0] / l) * (gv * 1.15 + 0.35);
          ball.vz = (dir[1] / l) * (gv * 1.15 + 0.35);
          cool = 0.12;
        } else ball.vx = ball.vz = 0;
      } else if (hers && (gd > 1.5 || S.playing())) {
        // she left it: whoever is nearest goes for it
        hers = false;
        chase = 0;
        const d = players.map(p => Math.hypot(p.f.x - ox - ball.x, p.f.z - oz - ball.z));
        who = d[0] < d[1] ? 0 : 1;
      }
      if (hers && (asked -= dt) < 0) {
        // "here, to me!"
        asked = R(1.4, 2.6);
        players[Math.random() < 0.5 ? 0 : 1].f.hopV = 2.2;
      }
      for (const p of players) if (!still(p.f)) p.step(dt);
      [f.x, f.z] = [ball.x + ox, ball.z + oz];
      f.floatY = f.y = ground(ball.x, ball.z) + ball.h - 0.025;
      f.with = hers ? girl : players.find(p => Math.hypot(p.f.x - f.x, p.f.z - f.z) < 0.9)?.f || null;
    }
  };
}
