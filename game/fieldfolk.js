// The hoe comes down in two strokes. The players plant one shoe and swing the other.
import { C, E, P, U, piece, ink, line, eye } from './cut.js';

const dark = '#483838',
  cream = '#fff4df';
function person(shirt, skin, hair, farmer = false, curls = false) {
  return {
    w: 200,
    h: 240,
    size: farmer ? 1.65 : 1.14,
    frames: 4,
    draw(g, frame) {
      const bend = farmer ? [0, 9, 20, 12][frame] : 0;
      const foot = farmer ? 0 : [0, -32, 52, 17][frame];
      const shorts = farmer ? '#41687a' : '#475071';
      for (const [x, dx] of [
        [83, -5],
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
      if (farmer) {
        const x = [177, 168, 155, 134][frame],
          h = [162, 195, 220, 220][frame];
        piece(g, '#895534', C(90, 112, x, h, 6));
        piece(g, '#72828b', C(x - 15, h + 3, x + 5, h, 7));
        piece(g, skin, E(90 + (x - 90) * 0.67, 112 + (h - 112) * 0.67, 10, 10));
      }
      const hand = farmer ? [111, 125 + bend] : [69 - foot * 0.48, 164 - Math.abs(foot) * 0.4];
      piece(g, shirt, C(79, 125, hand[0], hand[1], 13, 10));
      piece(g, skin, E(...hand, 11, 11));
    }
  };
}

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
  const farmer = place('boer', 4.85, -3.15, -1);
  const players = [place('spits', 22.9, 0.65, 1), place('keeper', 27.3, 1.05, -1)];
  const ball = place('voetbal', 23.32, 0.65, 1);
  let work = 0,
    greeting = 0,
    time = 0,
    side = 0,
    high = false,
    nextHigh = false;
  farmer.act = () =>
    farmer.setFrame(greeting > 0 ? 0 : [0, 1, 2, 3, 1, 2, 3, 3, 0, 0, 0, 0][Math.floor(work * 5) % 12]);
  farmer.onTap = () => {
    greeting = 1.5;
    farmer.hopV = 2;
    S.sfx.hop();
  };
  players.forEach((f, i) => {
    f.act = () => f.setFrame(i !== side ? 0 : time < 0.44 ? 0 : time < 0.69 ? 1 : time < 0.91 ? 2 : time < 1.1 ? 3 : 0);
    f.onTap = () => {
      nextHigh = true;
      f.hopV = 2.2;
      S.sfx.hop();
    };
  });
  ball.onTap = () => {
    nextHigh = true;
    S.sfx.click();
  };
  ball.mesh.geometry.translate(0, -ball.H / 2, 0);
  ball.mesh.position.y = ball.H / 2;
  ball.act = () => ball.setFrame(0);
  const step = dt => {
    if (greeting > 0) greeting -= dt;
    else work += dt;
    // The first bounce takes most of the distance and the second dies into a roll.
    time += dt;
    if (time >= 2.2) {
      time -= 2.2;
      side = 1 - side;
    }
    if (time >= 0.69 && time - dt < 0.69) {
      high = nextHigh;
      nextHigh = false;
      if (Math.hypot(S.girl.x - ball.x, S.girl.z - ball.z) < 5) S.sfx.thud();
    }
    const t = Math.max(0, (time - 0.69) / 1.51);
    const u = side ? 1 - t : t;
    const x = 23.32 + 3.56 * u,
      z = 0.65 + 0.4 * u;
    const bounce = t < 0.68 ? t / 0.68 : (t - 0.68) / 0.32;
    const height = 4 * bounce * (1 - bounce) * (t < 0.68 ? 1 : 0.22) * (high ? 1.5 : 0.46);
    [ball.x, ball.z] = S.at([x, z]);
    ball.floatY = ball.y = ground(x, z) + height - 0.025;
    ball.mesh.rotation.z = -u * 18;
  };
  // (the two boys, for the picnic: yardfeast.js)
  step.players = players;
  return step;
}
