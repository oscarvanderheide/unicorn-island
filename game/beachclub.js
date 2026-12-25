import { piece, ink, line, E, P, C, S, U } from './cut.js';
import { head, leg, hand, hairTop, put, SKIN } from './people2.js';
const ivory = '#fff0cc',
  melon = '#e76d57',
  mint = '#4ba79c',
  sun = '#f8c64e',
  dark = '#362b3b';
/** printed pictures that stay inside one shape */
function within(g, shape, fn) {
  if (!g.colour) return;
  g.save();
  g.beginPath();
  shape(g);
  g.clip();
  fn();
  g.restore();
}
function drink(g, x, y) {
  piece(g, ivory, C(x - 13, y - 43, x - 4, y - 42, 2));
  piece(g, ivory, C(x - 4, y - 42, x + 2, y - 14, 2));
  piece(
    g,
    ivory,
    P([
      [x - 15, y - 27],
      [x + 15, y - 27],
      [x + 10, y + 6],
      [x - 10, y + 6]
    ])
  );
  ink(
    g,
    '#f19339',
    P([
      [x - 12, y - 19],
      [x + 12, y - 19],
      [x + 8, y + 3],
      [x - 8, y + 3]
    ])
  );
  piece(g, sun, E(x + 12, y - 26, 9, 9));
  ink(g, ivory, E(x + 12, y - 26, 6, 6));
}
const canopy = {
  w: 560,
  h: 270,
  size: 2.55,
  frames: 1,
  draw(g) {
    for (const x of [36, 524]) piece(g, '#986345', C(x, 40, x, 260, 8));
    piece(
      g,
      '#bd794f',
      P([
        [27, 192],
        [533, 192],
        [533, 265],
        [27, 265]
      ])
    );
    for (let x = 45; x < 530; x += 24) piece(g, '#e1a863', C(x, 197, x, 259, 10));
    piece(g, '#733f38', C(25, 190, 535, 190, 9));
    // (clear of the dancers' raised hands, which are in front of the counter from where she stands)
    // (the glass she drinks from stands at 288, a card of its own)
    for (const x of [66, 240, 336]) drink(g, x, 176);
    for (let i = 0; i < 11; i++) {
      const x = 16 + i * 48,
        c = i % 2 ? ivory : melon;
      piece(
        g,
        c,
        P([
          [x, 74],
          [x + 48, 74],
          [x + 48 + (5 - i) * 4, 8],
          [x + (5 - i) * 4, 8]
        ])
      );
      piece(g, c, E(x + 24, 73, 24, 17));
    }
    let prev;
    for (let i = 0; i <= 16; i++) {
      const pt = [36 + i * 30, 90 + 38 * Math.sin((i * Math.PI) / 16)];
      if (prev) piece(g, dark, C(...prev, ...pt, 1.7));
      piece(g, [sun, mint, melon, ivory][i % 4], E(pt[0], pt[1] + 6, 7, 9));
      prev = pt;
    }
  }
};
/** one glass off the counter, at the canopy's own scale */
const GLASS_CARD = { w: 44, h: 56, size: (56 * 2.55) / 270, frames: 1, draw: g => drink(g, 20, 48) };

/* ---------- the two dancers ---------- */
// The same doll as the villagers and the guitarist (people2.js, STYLE.md), at 200 units a step like Anna. Until 2026-12-23 they
// were drawn at 155, so their lines and paper edge came out thicker than everyone's, with black glasses where the eyes belong
// (Oscar: "The beach club characters dont fit with the style of our game"). Their sunglasses are now pushed up in her hair
// and hung in the collar of his shirt.
// 0 sways back, one foot up, 1 between, 2 sways forward and laughs, 3 sips
const PLUM = '#6E5A80',
  GLASS = '#4B3D3D';
function flowers(g, at, col) {
  for (const [x, y] of at) {
    ink(
      g,
      col,
      U(...[0, 1, 2, 3, 4].map(i => E(x + 5 * Math.cos(i * 1.257 - 0.3), y + 5 * Math.sin(i * 1.257 - 0.3), 3.6, 3.6)))
    );
    ink(g, '#E6B748', E(x, y, 2.8, 2.8));
  }
}
/** sunglasses that nobody looks through: two dark lenses and a bridge */
function shades(g, frame, x, y, k, rot) {
  put(g, x, y, k, rot, () => {
    piece(g, frame, U(E(-11, 0, 11, 9), E(12, 0, 11, 9), C(-4, -3, 5, -3, 2.5)), 0.5);
    ink(g, GLASS, U(E(-11, 0, 8, 6.2), E(12, 0, 8, 6.2)));
    for (const d of [-14, 9])
      line(g, '#A9C4CC', 2, [
        [d, 1],
        [d + 4, -4]
      ]);
  });
}
function strawHat(g) {
  put(g, 3, -25, 1, -0.06, () => {
    piece(
      g,
      '#E6B748',
      S([
        [-31, 2],
        [-32, -20],
        [-17, -31],
        [0, -26],
        [17, -31],
        [32, -20],
        [31, 2]
      ])
    );
    piece(g, '#6FA9B8', C(-30, -6, 30, -6, 5), 0.4);
    piece(g, '#F4ECDC', C(-49, 2, 49, 2, 5.5));
  });
}
function dancer({ skin: [sk, sk2], shirt, shirt2, hair, woman }) {
  return {
    w: 230,
    h: 330,
    size: 1.65,
    frames: 4,
    does: ['sways back', 'between', 'sways on, laughs', 'sips'],
    draw(g, f) {
      const s = [-1, 0, 1, 0][f],
        sip = f === 3,
        cx = 108,
        hx = cx + s * 7,
        shoe = woman ? '#E6B748' : '#8D6A48',
        shoe2 = woman ? '#CF9C35' : '#7A5A3E',
        up = d => (d === s ? 13 : 0);
      // the legs: the foot on the side she sways to comes off the sand
      const legAt = (d, col, sc) =>
        leg(
          g,
          col,
          sc,
          [hx + d * 15, 234],
          [cx + d * 19 + s * 6, 266 - up(d) / 2],
          [cx + d * 20 + s * 3, 302 - up(d)],
          9
        );
      legAt(-1, sk2, shoe2);
      legAt(1, sk, shoe);
      if (!woman)
        for (const d of [-1, 1]) piece(g, PLUM, C(hx + d * 14, 226, cx + d * 18 + s * 6, 258 - up(d) / 2, 17, 15), 0.6);
      // the far arm, up in the air to the music
      const wave = [cx - 72, 112 + s * 14];
      piece(g, sk2, U(C(cx - 24, 158, cx - 60, 156, 9), C(cx - 60, 156, ...wave, 9, 8), E(...wave, 11, 11)));
      piece(g, shirt2, C(cx - 20, 156, cx - 38, 157, 13, 12.5), 0.6);
      if (woman)
        piece(
          g,
          PLUM,
          S([
            [hx - 26, 196],
            [hx + 26, 196],
            [hx + 40, 228],
            [hx + 52 + s * 5, 258],
            [hx + s * 3, 268],
            [hx - 52 + s * 5, 258],
            [hx - 40, 228]
          ])
        );
      const body = S(
        woman
          ? [
              [cx - 27, 138],
              [cx + 27, 138],
              [cx + 35, 166],
              [hx + 33, 212],
              [hx, 218],
              [hx - 33, 212],
              [cx - 35, 166]
            ]
          : [
              [cx - 29, 138],
              [cx + 29, 138],
              [cx + 41, 172],
              [hx + 42, 236],
              [hx, 242],
              [hx - 42, 236],
              [cx - 41, 172]
            ]
      );
      piece(g, shirt, body);
      within(g, body, () =>
        flowers(
          g,
          woman
            ? [
                [cx - 21, 164],
                [cx + 3, 178],
                [hx - 17, 199],
                [hx + 22, 203]
              ]
            : [
                [cx - 24, 168],
                [hx - 5, 194],
                [hx - 27, 217],
                [hx + 22, 222]
              ],
          '#FCF8F1'
        )
      );
      if (!woman) {
        // an open collar, and his sunglasses hung in it
        piece(
          g,
          sk2,
          P([
            [cx - 21, 134],
            [cx + 9, 134],
            [cx - 6, 160]
          ]),
          0.3
        );
        shades(g, '#6FA9B8', cx - 6, 163, 0.72, 0.12);
      }
      head(g, cx + 5 + s * 4, 94 + Math.abs(s) * 2, s * 0.09, {
        skin: [sk, sk2],
        ear: true,
        eyes: sip ? 'shut' : f === 2 ? 'glad' : 'open',
        mouth: sip ? 'oh' : f === 2 ? 'laugh' : 'smile',
        back: (_, r) => {
          if (woman) piece(g, hair, U(E(-30, -r + 4, 21, 19), E(-7, -3, r + 1, r - 1)));
          else piece(g, hair, E(-7, -2, r, r - 3));
        },
        top: (_, r) => {
          hairTop(g, hair, r);
          if (woman) {
            piece(g, '#E6B748', E(-28, 22, 4.5, 4.5), 0.4);
            shades(g, '#E88A76', 11, -r + 11, 1, 0.12);
          } else strawHat(g);
        }
      });
      // the near arm, with the drink
      const h = sip ? [cx + 50, 172] : [cx + 72, 186 - s * 4],
        elbow = sip ? [cx + 50, 204] : [cx + 44, 206];
      put(g, h[0] + 3, h[1] - 2, 1.15, 0, () => drink(g, 0, 0));
      piece(g, sk, U(C(cx + 25, 162, ...elbow, 9), C(...elbow, ...h, 9, 8)), 0.8);
      hand(g, sk, h, 10);
      piece(g, shirt, C(cx + 22, 158, cx + 33, 177, 13.5, 13), 0.6);
    }
  };
}
export const DANCERS = {
  salsa: dancer({ skin: ['#AE7653', '#94603F'], shirt: '#8CCFC2', shirt2: '#74B9AC', hair: '#4B3D3D', woman: true }),
  rumba: dancer({ skin: SKIN.sun, shirt: '#E88A76', shirt2: '#D17463', hair: '#7A4B32', woman: false })
};
/** the bar and the two who dance before it. One music: `guitar` (the guitarist beside it, folk.js) plays, and they dance to
 *  her; a tap on a dancer asks her for her song. A tap on the bar or the glass: she walks up, takes the glass, drinks it
 *  up in two gulps and puts it back */
export function beachClub(S, guitar) {
  const music = () => guitar.state().playing;
  const play = () => guitar.f.onTap();
  function place(name, spec, x, z) {
    const f = S.figure(name, spec);
    [f.x, f.z] = S.at([x, z]);
    f.face = x > 0 ? -1 : 1;
    f.thing = true;
    f.onTap = play;
    return f;
  }
  const bar = place('strandbar', canopy, 0, -6.8);
  const { girl, sfx } = S,
    COUNTER_Y = 0.75,
    glass = place('strandglas', GLASS_CARD, 0.1, -6.68),
    rest = [glass.x, COUNTER_Y, glass.z];
  const put = ([x, y, z]) => {
    glass.x = x;
    glass.z = z;
    glass.floatY = glass.y = y;
  };
  put(rest);
  const ease = k => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
  let sip = -1,
    drinks = 0;
  const drinking = {
    cinema: false,
    look: S.at([0, -5.6]),
    step(dt) {
      const was = sip,
        hit = t => was < t && sip >= t;
      sip += dt;
      girl.walking = false;
      girl.view = 'side';
      girl.face = 1;
      girl.poseName = sip < 2.3 ? 'hold' : null;
      const h = S.hand(),
        hand = [h.x + 0.05, h.y - 0.22, h.z + 0.05],
        // (over to her, and back onto the counter)
        k = sip < 1.5 ? ease((sip - 0.15) / 0.55) : 1 - ease((sip - 2.3) / 0.5),
        // (up to her mouth, twice)
        up = sip > 0.95 && sip < 2.15 ? Math.max(0, Math.sin(((sip - 0.95) / 0.6) * Math.PI)) : 0;
      put(rest.map((v, i) => v + (hand[i] - v) * k));
      // (a little arc on the way over, and up to her mouth)
      glass.floatY = glass.y += Math.sin(k * Math.PI) * 0.25 + up * 0.14;
      if (hit(0.15)) sfx.hop();
      if (hit(1.2)) sfx.gulp();
      if (hit(1.75)) sfx.gulp();
      if (hit(2.3)) {
        sfx.chime();
        S.confetti(girl.x, 1.1, girl.z, ['#ffe36e', '#fff7c4', '#f19339'], 14, undefined, 1.8);
        girl.hopV = 2.2;
      }
      if (sip > 2.9) {
        sip = -1;
        put(rest);
        girl.poseName = null;
        S.stopPlay();
      }
    }
  };
  const order = () => {
    if (S.playing()) return;
    const [wx, wz] = S.at([-0.3, -6.05]);
    S.walkThen(
      wx,
      wz,
      () => {
        if (S.playing()) return;
        drinks++;
        sip = 0;
        S.play(drinking);
      },
      0.25
    );
  };
  bar.onTap = glass.onTap = order;
  for (let i = -2; i <= 2; i++) S.solid({ x: i, z: -6.8, r: 0.55, of: ['strandbar'] });
  const pair = [place('salsa', DANCERS.salsa, -1.24, -5.27), place('rumba', DANCERS.rumba, 1.24, -5.27)];
  pair.forEach((f, i) => {
    S.solid({ x: i ? 1.24 : -1.24, z: -5.27, r: 0.31, of: [f.name] });
    f.act = tick => f.setFrame((Math.floor(tick / (music() ? 3 : 6)) + i) % 4);
  });
  return { step() {}, state: () => ({ music: music(), drinks, sip }) };
}
