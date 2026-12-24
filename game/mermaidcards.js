// The three mermaids on the rocks beside the beach's jetty (Oscar, 2026-12-23: "maybe like some rocks in the sea with mermaids
// that do something funny when we click on them"; who they are and what they do is Claude's). The villagers' own doll
// (people2.js) down to the waist, and a tail. The bottom of each card less 10 units is the water; the rock they sit on is
// 90 units higher. A little bigger than the villagers, for they sit further off. The sheet is mermaids.html. What they do: mermaids.js
import { E, S, C, U, P, piece, ink, line } from './cut.js';
import { eyeAt, head, arm, turn, put, arc, SKIN } from './people2.js';

const PI = Math.PI,
  W = 340,
  D = 250,
  CX = 150,
  SIZE = 2,
  DARK = '#33262E',
  CREAM = '#FCF8F1',
  DROP = '#9CCDE6';

/** her tail through `pts` (hip, knee, ankle), the fin at its end turned to `rot` (0: hanging straight down) */
function tail(g, pts, rot, [col, dark, light], fin = true) {
  const [h, k, a] = pts;
  if (fin)
    put(g, a[0], a[1], 1, rot, () => {
      for (const s of [-1, 1])
        piece(
          g,
          dark,
          S([
            [s * 2, -6],
            [s * 16, 6],
            [s * 31, 30],
            [s * 24, 36],
            [s * 10, 29],
            [s * 1, 14]
          ]),
          0.6
        );
      for (const s of [-1, 1])
        line(g, light, 2, [
          [s * 6, 8],
          [s * 22, 27]
        ]);
    });
  piece(g, col, U(C(...h, ...k, 27, 20), C(...k, ...a, 20, 8)));
  // scales: small arcs printed along it
  for (let i = 1; i < 8; i++) {
    const q = i / 8,
      [p0, p1, e] = q < 0.5 ? [h, k, q * 2] : [k, a, q * 2 - 1],
      r = (q < 0.5 ? 22 - 5 * e : 17 - 11 * e) * 0.55,
      x = p0[0] + (p1[0] - p0[0]) * e,
      y = p0[1] + (p1[1] - p0[1]) * e,
      n = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) + PI / 2;
    for (const s of i % 2 ? [-1, 1] : [0])
      line(g, light, 2.2, arc(x + Math.cos(n) * r * s, y + Math.sin(n) * r * s, 5, 0.1 * PI, 0.9 * PI, 5));
  }
}
/** a sleeveless bathing top from the shoulders to the waist, a row of shells where the tail begins */
function top(g, cx, y, col, dark, shells) {
  piece(
    g,
    col,
    S([
      [cx - 24, y - 62],
      [cx + 24, y - 62],
      [cx + 28, y - 34],
      [cx + 26, y - 4],
      [cx - 26, y - 4],
      [cx - 28, y - 34]
    ])
  );
  ink(g, dark, U(E(cx - 9, y - 36, 3, 3), E(cx + 9, y - 36, 3, 3), E(cx, y - 24, 3, 3)));
  for (let i = -2; i <= 2; i++) piece(g, shells, E(cx + i * 12, y - 3 + Math.abs(i) * -1, 7.5, 6.5), 0.4);
}
const drops = (g, ...at) => piece(g, DROP, U(...at.map(([x, y, k = 1]) => E(x, y, 4 * k, 6 * k))), 0.4);
const ripple = (g, x, y, r) => piece(g, '#CBE6EA', E(x, y, r, 4), 0.3);

/* ---------- the one with the boots ---------- */
// she would so like to have feet: two yellow rubber boots stand beside her on the rock. Coral hair in two bunches, a mint tail
const RED = { col: '#E2805A', dark: '#C96A47', tail: ['#7FC8BF', '#58A99F', '#B5E3DB'], boot: '#EDBE45', boot2: '#B9852A', far: '#D29A2E' };
/** one boot, its opening at (0, 0), its toe to the right (`side` -1: to the left); the far one of the two is darker */
function boot(g, x, y, rot, k = 1, far = false, side = 1) {
  put(g, x, y, k, rot, () => {
    g.scale(side, 1);
    piece(
      g,
      far ? RED.far : RED.boot,
      S([
        [-13, -4],
        [12, -4],
        [13, 20],
        [30, 27],
        [33, 38],
        [-12, 40],
        [-14, 20]
      ])
    );
    piece(g, RED.boot2, C(-10, 40, 30, 40, 3.5), 0.4);
    piece(g, CREAM, C(-12, -3, 11, -3, 3.4), 0.4);
  });
}
const redHead = (g, x, y, rot, eyes, mouth, r = 38, extra) =>
  head(g, x, y, rot, {
    skin: SKIN.rose,
    r,
    eyes,
    mouth,
    back: (_, q) => {
      for (const s of [-1, 1]) piece(g, RED.dark, U(E(s * q - s * 2, 14, 15, 17), E(s * (q + 5), 38, 12, 17)));
    },
    top: (_, q) => {
      piece(
        g,
        RED.col,
        S([
          [-q - 3, 6],
          [-q, -22],
          [-14, -q - 6],
          [16, -q - 5],
          [q + 1, -20],
          [q + 3, 2],
          [q - 7, -8],
          [18, -21],
          [2, -23],
          [-14, -17],
          [-24, 4]
        ])
      );
      // a starfish in it
      piece(
        g,
        '#F4C06A',
        P(
          Array.from({ length: 10 }, (_, i) => {
            const a = -PI / 2 + (i * PI) / 5,
              u = i % 2 ? 6 : 12;
            return [-16 + Math.cos(a) * u, -q + 6 + Math.sin(a) * u];
          })
        ),
        0.5
      );
    },
    front: extra
  });
const BOOTS = {
  sit1: 1,
  sit2: 1,
  on1: 1,
  on2: 1,
  up1: 1,
  up2: 1,
  step1: 1,
  step2: 1,
  slip: 1,
  under1: 1,
  under2: 1,
  back: 1
};
const BOOT_NAMES = Object.keys(BOOTS);
function drawBoots(g, f) {
  const n = BOOT_NAMES[f],
    cx = CX,
    b = n.endsWith('2') ? 1 : -1,
    [sk] = SKIN.rose,
    pink = '#F08FA8',
    pink2 = '#D9708C',
    shell = '#FBE3C6';
  if (n.startsWith('sit') || n.startsWith('on')) {
    const on = n.startsWith('on');
    if (on) {
      // the tail lifted out before her, a boot on each point of its fin
      tail(g, [[cx, D - 16], [cx + 48, D - 22], [cx + 88, D - 44 + b * 3]], -PI / 2, RED.tail);
      boot(g, cx + 108, D - 72 + b * 4, -PI / 2 + 0.1 + b * 0.16, 0.95, true);
      boot(g, cx + 118, D - 24 + b * 4, -PI / 2 + 0.25 - b * 0.16, 0.95);
    } else {
      boot(g, cx - 92, D - 44, -0.05, 1, true);
      boot(g, cx - 64, D - 36, 0);
      tail(g, [[cx, D - 16], [cx + 44, D - 10], [cx + 54 + b * 5, D + 46]], -b * 0.16, RED.tail);
    }
    top(g, cx, D - 28, pink, pink2, shell);
    if (on) {
      arm(g, sk, sk, [cx - 24, D - 84], [cx - 46, D - 96], [cx - 58, D - 122 + b * 4], 8.5, 9);
      arm(g, sk, sk, [cx + 24, D - 84], [cx + 46, D - 96], [cx + 60, D - 122 - b * 4], 8.5, 9);
    } else {
      arm(g, sk, sk, [cx - 24, D - 84], [cx - 34, D - 58], [cx - 38, D - 34], 8.5, 9);
      arm(g, sk, sk, [cx + 24, D - 84], [cx + 32, D - 60], [cx + 18, D - 42], 8.5, 9);
    }
    redHead(g, cx + 2, D - 126, on ? -0.08 : 0.12, on ? 'glad' : 'open', on ? 'laugh' : 'smile');
  } else if (n.startsWith('up') || n.startsWith('step')) {
    // on her feet! The tail straight under her, a boot under each half of the fin
    const step = n.startsWith('step'),
      y = D - 62,
      lean = step ? b * 0.1 : b * 0.07;
    turn(g, cx, D, lean, () => {
      tail(g, [[cx, y - 6], [cx - b * 3, y + 14], [cx, D - 40]], 0, RED.tail);
      boot(g, cx - 15, D - 40 - (step && b < 0 ? 22 : 0), step && b < 0 ? 0.35 : 0, 0.95, true, -1);
      boot(g, cx + 15, D - 40 - (step && b > 0 ? 22 : 0), step && b > 0 ? -0.35 : 0, 0.95);
      top(g, cx, y - 18, pink, pink2, shell);
      const s = step ? 26 : 0;
      arm(g, sk, sk, [cx - 24, y - 74], [cx - 48, y - 72 + s], [cx - 70, y - 84 + b * 12 + s], 8.5, 9);
      arm(g, sk, sk, [cx + 24, y - 74], [cx + 48, y - 72 + s], [cx + 70, y - 84 - b * 12 + s], 8.5, 9);
      redHead(g, cx + 2, y - 116, step ? -0.12 : 0, step ? 'shut' : 'wide', step ? 'smile' : 'small');
    });
  } else if (n === 'slip') {
    // both boots in the air, and she is on her way down beside the rock
    turn(g, cx + 40, D - 30, 1.15, () => {
      const x = cx + 30,
        y = D - 30;
      tail(g, [[x, y - 6], [x + 22, y + 24], [x + 50, y + 44]], -0.9, RED.tail);
      boot(g, x + 62, y + 40, -1.2, 0.95);
      boot(g, x + 50, y + 62, -0.5, 0.95, true);
      top(g, x, y - 18, pink, pink2, shell);
      arm(g, sk, sk, [x - 24, y - 74], [x - 48, y - 84], [x - 62, y - 106], 8.5, 9);
      arm(g, sk, sk, [x + 24, y - 74], [x + 46, y - 88], [x + 54, y - 112], 8.5, 9);
      redHead(g, x + 2, y - 116, 0, 'wide', 'oh');
    });
  } else if (n.startsWith('under')) {
    // all that shows: two boots, kicking
    const x = cx + 138;
    piece(g, RED.tail[1], U(C(x - 13, D + 90, x - 13, D + 56, 7), C(x + 15, D + 90, x + 15, D + 56, 7)));
    boot(g, x - 14, D + 62, PI - 0.1 + b * 0.2, 1);
    boot(g, x + 16, D + 62, PI + 0.1 - b * 0.2, 1, true, -1);
    ripple(g, x + 2, D + 88, 40);
    drops(g, [x - 42, D + 60], [x + 40, D + 66, 0.8], [x + 2, D + 4, 0.8]);
  } else {
    // up again: a boot on her head, water running out of it
    const x = cx + 128,
      y = D + 28;
    piece(g, pink, S([[x - 26, y + 34], [x + 26, y + 34], [x + 30, D + 90], [x - 30, D + 90]]));
    arm(g, sk, sk, [x + 22, y + 46], [x + 42, y + 44], [x + 46, y + 16], 8.5, 9);
    redHead(g, x, y, -0.06, 'glad', 'laugh', 38, () => {
      boot(g, 2, -36, PI + 0.12, 1.05);
    });
    ripple(g, x, D + 90, 46);
    drops(g, [x - 40, y - 26], [x + 34, y - 44, 0.8], [x - 28, y + 40, 0.7]);
  }
}

/* ---------- the one with the horn ---------- */
// a great pink shell that will not sound: somebody lives in it. Black curls, a lilac tail, a mustard top
const HORN = { hair: '#4B3440', hair2: '#38262F', tail: ['#B9A2E4', '#9880CB', '#DCCFF4'], sk: SKIN.brown, octo: '#EE7F6E', octo2: '#D9655A' };
/** the shell horn: its narrow end (the mouthpiece) at (x, y), its wide mouth away along rot */
function conch(g, x, y, rot, k = 1) {
  put(g, x, y, k, rot, () => {
    piece(
      g,
      '#F7DCC8',
      S([
        [-2, -5],
        [26, -17],
        [56, -33],
        [84, -30],
        [92, 0],
        [82, 27],
        [50, 25],
        [24, 13],
        [-2, 5]
      ])
    );
    piece(g, '#F2A0AC', E(80, -1, 13, 26), 0.5);
    ink(g, '#C96F82', E(82, -1, 8, 19));
    for (const [a, h] of [
      [18, 9],
      [34, 16],
      [50, 22]
    ])
      line(g, '#E3AE94', 2.6, [
        [a, -h],
        [a + 5, 0],
        [a, h - 3]
      ]);
  });
}
/** the octopus, its chin at (x, y): arms[] each an end point [dx, dy] with a bend */
function octo(g, x, y, k, arms, eyes = 'open', mouth = 'smile') {
  put(g, x, y, k, 0, () => {
    for (const [bx, by, ex, ey] of arms) {
      piece(g, HORN.octo2, U(C(bx * 0.4, -4, bx, by, 9, 7.5), C(bx, by, ex, ey, 7.5, 4.5)), 0.7);
    }
    piece(g, HORN.octo, U(E(0, -26, 27, 25), E(0, -8, 22, 11)));
    ink(g, '#F7A898', E(-9, -39, 7, 5));
    eyeAt(g, -8, -20, 5.4, eyes);
    eyeAt(g, 11, -20, 5.4, eyes);
    ink(g, 'rgba(255,220,210,.5)', U(E(-16, -11, 5, 3.5), E(19, -11, 5, 3.5)));
    if (mouth === 'smile') line(g, '#8A3D4C', 2.4, arc(2, -13, 5, 0.15 * PI, 0.85 * PI));
    else ink(g, '#8A3D4C', E(2, -9, 3, 3.6));
  });
}
const curls = (g, r, front) => {
  if (!front) {
    piece(g, HORN.hair2, U(E(-r + 2, 6, 20, 22), E(-r - 4, 34, 17, 19), E(-r + 8, 56, 14, 14), E(r - 6, 10, 14, 18)));
    return;
  }
  piece(g, HORN.hair, U(E(-28, -16, 16, 18), E(-14, -33, 18, 14), E(8, -37, 18, 12), E(28, -26, 14, 13)));
};
const HORNS = ['sit1', 'sit2', 'blow1', 'blow2', 'peek', 'hello', 'fly', 'hat1', 'hat2', 'play1', 'play2', 'home'];
function drawHorn(g, f) {
  const n = HORNS[f],
    cx = CX,
    b = n.endsWith('2') ? 1 : -1,
    [sk] = HORN.sk,
    blow = n.startsWith('blow'),
    play = n.startsWith('play'),
    sits = n.startsWith('sit'),
    hat = n.startsWith('hat') || play,
    mouthY = D - 112;
  tail(g, [[cx, D - 16], [cx + 42, D - 10], [cx + 50 + (sits || play ? b * 5 : 0), D + 46]], (sits || play ? -b : 0) * 0.16, HORN.tail);
  top(g, cx, D - 28, '#E9B949', '#C9932F', '#F9E9D2');
  const face = blow
    ? { eyes: 'shut', mouth: 'none', puff: true }
    : play
      ? { eyes: 'glad', mouth: 'none', puff: true }
      : n === 'peek'
        ? { eyes: 'open', mouth: 'oh' }
        : n === 'hello' || n === 'fly' || hat
          ? { eyes: 'wide', mouth: 'oh' }
          : n === 'home'
            ? { eyes: 'glad', mouth: 'laugh' }
            : { eyes: 'open', mouth: 'smile' };
  const lean = blow ? -0.1 - 0.06 * b : play ? -0.16 : n === 'peek' ? 0.2 : n === 'hello' ? -0.14 : n === 'fly' ? -0.25 : 0.06,
    hx = cx + 2 + (blow ? b * 1.5 : 0),
    hy = D - 126;
  head(g, hx, hy, lean, {
    skin: HORN.sk,
    r: 38,
    ...face,
    back: (_, r) => curls(g, r, false),
    top: (_, r) => curls(g, r, true)
  });
  // the shell, and her two hands on it
  if (blow || play) {
    conch(g, cx + 26, mouthY, -0.32 + (blow ? b * 0.03 : 0), 1.05);
    arm(g, sk, sk, [cx + 22, D - 84], [cx + 48, D - 78], [cx + 62, D - 108], 8.5, 9);
    arm(g, sk, sk, [cx - 24, D - 84], [cx - 4, D - 60], [cx + 34, D - 98], 8.5, 9);
  } else if (n === 'peek') {
    // turned round: she looks into it
    conch(g, cx + 128, D - 86, PI - 0.24, 1.05);
    arm(g, sk, sk, [cx + 22, D - 84], [cx + 40, D - 56], [cx + 62, D - 70], 8.5, 9);
  } else {
    conch(g, cx + 14, D - 44, -0.12, 1.05);
    arm(g, sk, sk, [cx + 24, D - 84], [cx + 40, D - 66], [cx + 46, D - 44], 8.5, 9);
    arm(g, sk, sk, [cx - 24, D - 84], [cx - 28, D - 56], [cx + 6, D - 44], 8.5, 9);
  }
  if (n === 'hello') {
    // an arm, and an eye that would like to know who is making that noise
    octo(g, cx + 118, D - 50, 0.8, [
      [18, 6, 34, -16],
      [-14, 10, -22, 22],
      [8, 14, 16, 28]
    ], 'wide', 'oh');
  } else if (n === 'fly') {
    octo(g, cx + 76, D - 178, 0.9, [
      [-20, 8, -34, 26],
      [-8, 16, -14, 38],
      [8, 16, 12, 38],
      [20, 8, 34, 24]
    ], 'wide', 'oh');
  } else if (hat) {
    // on her head it sits, its arms hanging down like a fringe; when she plays, they dance
    const up = play ? 1 : 0;
    octo(
      g,
      hx - 2 + (play ? -8 : 0),
      hy - 26,
      1,
      up
        ? [
            [-34, -14 - b * 10, -52, -30 - b * 18],
            [34, -14 + b * 10, 52, -30 + b * 18],
            [-30, 6, -46, 14 + b * 10],
            [32, 4, 48, 10 - b * 10]
          ]
        : [
            [-36, 8, -48, 34],
            [-24, 12, -30, 44 + b * 3],
            [36, 6, 46, 26],
            [28, 10, 44, 44 - b * 3]
          ],
      play ? 'glad' : 'open'
    );
  } else if (n === 'home') {
    // back in, and an arm out to wave
    piece(g, HORN.octo, U(C(cx + 104, D - 58, cx + 126, D - 74, 7, 6), C(cx + 126, D - 74, cx + 122, D - 100, 6, 4)));
  }
}

/* ---------- the one with the puffer fish ---------- */
// a friend with a round belly, who is ticklish. Short teal hair, a coral tail with a wide fin, a striped top
const PUF = { hair: '#4FA3A8', hair2: '#3B878D', tail: ['#F0937C', '#D97662', '#F9C6B4'], sk: SKIN.sun };
const PUFS = ['sit1', 'sit2', 'tickle1', 'tickle2', 'hold', 'kick1', 'kick2', 'poke', 'gape', 'hug'];
// (where the fish's belly rests: small on her lap, blown up on her knee, and on her fin)
export const LAP = [CX + 36, D - 32],
  KNEE = [CX + 74, D - 27],
  FIN = [CX + 114, D - 62];
function drawPuffer(g, f) {
  const n = PUFS[f],
    cx = CX,
    b = n.endsWith('2') ? 1 : -1,
    [sk] = PUF.sk,
    kick = n.startsWith('kick'),
    top0 = D - 28;
  if (kick) tail(g, [[cx, D - 16], [cx + 50, D - 14], [cx + 92, D - 30 - (b > 0 ? 14 : 0)]], -PI / 2 - 0.5, PUF.tail);
  else tail(g, [[cx, D - 16], [cx + 44, D - 10], [cx + 54 + (n.startsWith('sit') ? b * 5 : 0), D + 46]], n.startsWith('sit') ? -b * 0.16 : 0, PUF.tail);
  top(g, cx, top0, '#F4ECDC', '#6FA3B8', '#8CC6CF');
  for (const y of [D - 80, D - 52])
    ink(g, '#8CB8C8', C(cx - 23, y, cx + 23, y, 2.6));
  const face = {
    sit: ['open', 'smile', 0.14],
    tickle: ['glad', 'smile', 0.24],
    hold: ['wide', 'oh', 0.05],
    kick: ['open', 'laugh', b > 0 ? -0.2 : -0.05],
    poke: ['open', 'small', 0.1],
    gape: ['wide', 'oh', -0.2],
    hug: ['glad', 'laugh', 0.2]
  }[n.replace(/\d/, '')];
  head(g, cx + 2, D - 126, face[2], {
    skin: PUF.sk,
    r: 38,
    eyes: face[0],
    mouth: face[1],
    back: (_, r) => piece(g, PUF.hair2, U(E(-r + 8, 10, 20, 28), E(r - 10, 8, 14, 24))),
    top: (_, r) => {
      piece(
        g,
        PUF.hair,
        S([
          [-r - 4, 22],
          [-r - 6, -14],
          [-18, -r - 7],
          [14, -r - 6],
          [r + 2, -20],
          [r + 5, 4],
          [r - 5, -6],
          [22, -17],
          [-10, -17],
          [-20, -2],
          [-22, 24]
        ])
      );
      // a band of little shells
      piece(g, '#FBE3C6', U(E(-20, -r + 4, 6.5, 6.5), E(-4, -r - 2, 6.5, 6.5), E(12, -r - 1, 6.5, 6.5)), 0.5);
    }
  });
  const left = (e, h) => arm(g, sk, sk, [cx - 24, D - 84], e, h, 8.5, 9),
    right = (e, h) => arm(g, sk, sk, [cx + 24, D - 84], e, h, 8.5, 9);
  if (kick) {
    left([cx - 44, D - 62], [cx - 50, D - 36]);
    right([cx + 44, D - 92 - b * 4], [cx + 60, D - 112 - b * 6]);
  } else if (n === 'gape') {
    left([cx - 44, D - 92], [cx - 54, D - 118]);
    right([cx + 44, D - 92], [cx + 54, D - 118]);
  } else if (n === 'poke') {
    left([cx - 30, D - 56], [cx - 4, D - 44]);
    right([cx + 40, D - 74], [cx + 52, D - 82]);
  } else if (n.startsWith('tickle')) {
    left([cx - 30, D - 56], [cx + 4, D - 40]);
    right([cx + 48, D - 78], [cx + 56 + b * 6, D - 58 + b * 5]);
  } else {
    left([cx - 30, D - 56], [cx + 2, D - 36]);
    right([cx + 42, D - 66], [cx + 58, D - 42]);
  }
}
// her fish: 0, 1 small (its fins), 2 half full, 3 a ball, 4 a ball, eyes squeezed shut, 5 the air running out, 6 empty and giddy
const YEL = '#F2C65A',
  YEL2 = '#D9A53C';
function drawPuf(g, f) {
  const x = 80,
    r = [23, 23, 34, 44, 44, 26, 24][f],
    ry = [18, 18, 31, 42, 40, 17, 11][f],
    y = 128 - ry,
    b = f % 2 ? 1 : -1,
    big = f > 1 && f < 5;
  // the tail and the prickles, behind
  piece(
    g,
    YEL2,
    S([
      [x - r + 4, y],
      [x - r - 14, y - 12 + b * 3],
      [x - r - 17, y],
      [x - r - 14, y + 12 + b * 3]
    ]),
    0.5
  );
  if (big)
    piece(
      g,
      YEL2,
      U(
        ...Array.from({ length: 13 }, (_, i) => {
          const a = PI * 0.82 + (i / 12) * PI * 1.36,
            c = Math.cos(a),
            s = Math.sin(a);
          return P([
            [x + c * r * 0.92 - s * 5, y + s * ry * 0.92 + c * 5],
            [x + c * (r + 10), y + s * (ry + 10)],
            [x + c * r * 0.92 + s * 5, y + s * ry * 0.92 - c * 5]
          ]);
        })
      ),
      0.4
    );
  piece(g, YEL, E(x, y, r, ry));
  ink(g, '#FBEBC0', E(x + 2, y + ry * 0.5, r * 0.72, ry * 0.42));
  ink(g, YEL2, U(E(x - r * 0.3, y - ry * 0.6, 4, 3), E(x, y - ry * 0.74, 4, 3), E(x - r * 0.55, y - ry * 0.25, 3.5, 3)));
  piece(g, YEL2, E(x - r * 0.25, y + ry * 0.1, 6 + r * 0.08, 5), 0.4);
  const ex = x + r * 0.42,
    ey = y - ry * 0.16;
  if (f === 6) {
    // two little crosses for eyes
    for (const q of [-7, 7])
      for (const s of [-1, 1])
        line(g, DARK, 2.2, [
          [ex + q - 3, ey - 3 * s],
          [ex + q + 3, ey + 3 * s]
        ]);
  } else {
    const how = f === 4 ? 'shut' : big || f === 5 ? 'wide' : 'open';
    eyeAt(g, ex - 7, ey, 4.4, how);
    eyeAt(g, ex + 9, ey, 4.4, how);
  }
  if (f === 5) piece(g, '#E2805A', E(x + r + 1, y + 3, 5, 6.5), 0.4);
  else if (big) ink(g, '#8A3D4C', E(ex + 2, ey + 13, 4, 4.5));
  else line(g, '#8A3D4C', 2.2, arc(ex + 2, ey + 6, 4, 0.1 * PI, 0.9 * PI));
}

const maid = (draw, names) => ({ w: W, h: 350, draw, frames: names.length, still: true, size: SIZE, does: names, cx: CX, deck: D });
export const MERMAIDS = {
  zeemeermin1: maid(drawBoots, BOOT_NAMES),
  zeemeermin2: maid(drawHorn, HORNS),
  zeemeermin3: maid(drawPuffer, PUFS),
  kogelvis: {
    w: 160,
    h: 138,
    draw: drawPuf,
    frames: 7,
    size: 0.69,
    does: ['small', 'small', 'fuller', 'a ball', 'a ball, eyes shut', 'the air goes', 'giddy']
  }
};
