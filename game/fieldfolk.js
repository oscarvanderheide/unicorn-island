// The hoe comes down in two strokes. The players plant one shoe and swing the other.
import { C, E, P, U, piece, ink, line, eye } from './cut.js';
import { enormousTurnip } from './farm-jokes.js';

const dark = '#483838',
  cream = '#fff4df';
function person(shirt, skin, hair, farmer = false, curls = false) {
  return {
    w: 200,
    h: 240,
    size: farmer ? 1.65 : 1.14,
    frames: farmer ? 11 : 6,
    still: true,
    // (the players: 0 stands, 1-3 the kick, 4-5 running)
    draw(g, frame) {
      // (the farmer: 0 stands, 1-3 hoes, 4-5 walks, 6 pulls with both hands, 7 sits on the ground, 8 wipes his brow, 9-10
      // walks on along his row with the hoe over his shoulder)
      const carries = farmer && frame > 8;
      if (carries) {
        frame -= 5;
        piece(g, '#895534', C(134, 158, 34, 76, 6));
        piece(g, '#72828b', C(38, 66, 24, 88, 7));
      }
      if (farmer && frame === 7) return seated(g, shirt, skin, hair);
      const bend = farmer ? [0, 9, 20, 12, 0, 0, 4, 0, 0][frame] : 0;
      const foot = farmer ? [0, 0, 0, 0, 26, -24, 16, 0, 0][frame] : [0, -32, 52, 17, 34, -30][frame],
        rear = farmer && frame > 5 ? (frame === 6 ? 12 : -5) : frame === 4 ? -34 : frame === 5 ? 30 : -5;
      const shorts = farmer ? '#41687a' : '#475071';
      for (const [x, dx] of [
        [83, rear],
        [111, foot]
      ]) {
        const y = 217 - Math.abs(dx) * 0.46;
        piece(g, farmer ? shorts : shirt, C(x, 178, x + dx, y, 11, 9));
        piece(g, farmer ? '#885436' : dark, C(x + dx - 3, y, x + dx + 12, y, 10, 9));
      }
      piece(g, shirt, C(96, 123, 96, 166, 28, 33));
      piece(g, shorts, C(76, 174, 116, 174, 16));
      if (farmer) {
        piece(g, shorts, U(C(115, 141, 113, 174, 16), C(92, 113, 113, 150, 6)));
        ink(g, '#efbc50', E(108, 139, 4, 4));
      } else {
        ink(g, cream, C(68, 148, 124, 148, 6));
      }
      g.save();
      g.translate(bend * 0.72, bend);
      const y = farmer ? 80 : 74;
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
      if (farmer) {
        piece(g, '#eab955', C(93, 34, 93, 56, 23, 38));
        ink(g, '#b0653e', C(61, 46, 125, 46, 6));
        piece(g, '#f2ce76', E(96, 56, 74, 10, 0.06));
      }
      g.restore();
      if (farmer && frame === 6) {
        piece(g, shirt, C(104, 128, 150, 152, 12, 9));
        piece(g, skin, E(156, 154, 10, 10));
      }
      if (farmer && frame < 4) {
        const x = [177, 168, 155, 134][frame],
          h = [162, 195, 220, 220][frame];
        piece(g, '#895534', C(90, 112, x, h, 6));
        piece(g, '#72828b', C(x - 15, h + 3, x + 5, h, 7));
        piece(g, skin, E(90 + (x - 90) * 0.67, 112 + (h - 112) * 0.67, 10, 10));
      }
      const hand = farmer
        ? carries
          ? [130, 154]
          : frame === 6
            ? [150, 162]
            : frame === 8
              ? [128, 74]
              : frame > 3
                ? [88 + (frame === 4 ? -16 : 18), 170]
                : [111, 125 + bend]
        : [69 - foot * 0.48, 164 - Math.abs(foot) * 0.4];
      piece(g, shirt, C(79, 125, hand[0], hand[1], 13, 10));
      piece(g, skin, E(...hand, 11, 11));
    }
  };
}

/** the farmer, sat down with a bump: his legs out before him, his hands behind him, his hat askew */
function seated(g, shirt, skin, hair) {
  const shorts = '#41687a';
  piece(g, shirt, C(82, 158, 54, 212, 11, 9));
  piece(g, skin, E(52, 214, 10, 10));
  for (const [x, y] of [
    [164, 214],
    [156, 218]
  ]) {
    piece(g, shorts, C(98, 212, x, y, 14, 11));
    piece(g, '#885436', C(x + 8, y - 12, x + 9, y + 2, 9, 10));
  }
  piece(g, shirt, C(94, 156, 94, 196, 28, 32));
  piece(g, shorts, U(C(78, 206, 112, 206, 19), C(110, 172, 108, 200, 15), C(88, 146, 108, 180, 6)));
  ink(g, '#efbc50', E(104, 172, 4, 4));
  const y = 112;
  piece(g, hair, E(87, y - 3, 46, 46));
  piece(g, skin, E(103, y + 6, 39, 38));
  piece(g, hair, U(E(75, y - 18, 30, 20, -0.75), E(100, y - 26, 34, 13)));
  piece(g, skin, E(70, y + 11, 10, 11));
  eye(g, 121, y + 5, 5.6);
  ink(g, 'rgba(238,107,122,.46)', E(107, y + 18, 10, 6));
  ink(g, dark, E(129, y + 26, 6, 6.5));
  g.save();
  g.translate(90, y - 24);
  g.rotate(-0.28);
  piece(g, '#eab955', C(-1, -22, -1, 0, 23, 38));
  ink(g, '#b0653e', C(-33, -10, 31, -10, 6));
  piece(g, '#f2ce76', E(2, 0, 74, 10, 0.06));
  g.restore();
  piece(g, shirt, C(76, 156, 62, 208, 13, 10));
  piece(g, skin, E(60, 212, 11, 11));
}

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
  /** every row, from the back to the front, as long as the field: the farmer's, and the front two hers to sow */
  rows: [-11.4, -10.3, -9.2, -8.1, -7.0, -5.9],
  turnips: [11.1, 11.86, 12.62, 13.38]
};
export const TURNIP_AT = [12.5, -4.05];
/** where he hoes: down the furrow between the second and third row, a stretch at a time, and back */
const FURROW = -7.55,
  STOPS = [14.6, 13.2, 12.2, 13.8, 16.4];

export const FIELD = {
  boer: person('#bd6243', '#e5ac7c', '#885133', true),
  spits: person('#db6755', '#ae6948', '#453135', false, true),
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
  step.turnip = turnip;
  // (the two boys, for the picnic: yardfeast.js)
  step.players = play.players;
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
const MID = [15.7, 6.5],
  SPOT = [
    [13.3, 6.4],
    [18.1, 6.6]
  ],
  RUN = 2.7;
function football(S, ground, place) {
  const { girl, sfx } = S,
    [ox, oz] = S.at([0, 0]),
    R = (a, b) => a + Math.random() * (b - a),
    f = place('voetbal', ...MID, 1),
    ball = { x: 14.1, z: 6.5, h: 0, vx: 0, vz: 0, vh: 0, turn: 0 };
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
    const p = { f: b, i, mode: 'go', t: 0, tricks: 0, wheel: 0, spot: SPOT[i].slice(), run: 0 };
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
        p.t -= dt;
        if (p.t <= 0) {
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
          p.spot = [SPOT[i][0] + R(-0.9, 0.9), SPOT[i][1] + R(-1.3, 1.3)];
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
      } else if (go(...p.spot, 1.5, dt)) b.face = ball.x < bx ? -1 : 1;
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
  const pass = p => {
    girl.face = p.f.x < girl.x ? -1 : 1;
    girl.hopV = 1.6;
    ball.x = girl.x - ox + girl.face * 0.35;
    ball.z = girl.z - oz + 0.05;
    hers = false;
    who = p.i;
    shoot(p.f.x - ox, p.f.z - oz, Math.random() < 0.5, 0.5);
    cool = 0.9;
  };
  f.onTap = () => {
    if (S.playing()) return;
    if (hers) {
      const far = p => Math.hypot(p.f.x - girl.x, p.f.z - girl.z);
      return pass(far(players[0]) > far(players[1]) ? players[0] : players[1]);
    }
    // off to where it is going, to stop it there
    const k = Math.min(1.2, Math.hypot(ball.x + ox - girl.x, ball.z + oz - girl.z) / 2.6);
    S.walkThen(ball.x + ox + ball.vx * k * 0.7, ball.z + oz + ball.vz * k * 0.7 + 0.1, () => {}, 0.4);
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
      modes: players.map(p => p.mode)
    }),
    step(dt, still) {
      cool -= dt;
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
      // off the unicorn it bounces (a header, if you ask her)
      for (const o of folk()) {
        if (hers || o === girl || ball.h > 0.9 || Math.hypot(ball.vx, ball.vz) < 0.2) continue;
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
      const free = players.every(p => p.mode === 'go' || Math.hypot(p.f.x - ox - ball.x, p.f.z - oz - ball.z) > 0.8);
      if (!S.playing() && !girl.lift && cool <= 0 && free && ball.h < 0.5 && gd < 0.52 && gv < 8) {
        if (!hers) {
          hers = true;
          taken++;
          asked = 1;
          boot(0.7);
          if (gv < 0.3) girl.hopV = 1.2;
        }
        ball.vh = 0;
        if (gv > 0.3) {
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
