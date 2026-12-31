// Anna and Fenna as paper dolls. A doll is a few jointed pieces (legs and arms turn at the hip and the shoulder), so a
// pose is a handful of numbers (rig), not a new drawing; and what she wears is its own layer of paper pieces in five
// slots, the same five the stall sells (quest.js SHOP): head, neck, hand, dress, back.
//   drawKid(g, 'anna', { view: 'side' | 'front' | 'back', pose, f, wear: { head, neck, hand, dress, back }, eyes })
//   kidPoints('anna', view, pose, f) -> where her hand, the top of her head and her seat are (for things she holds or sits on)
// Plain (no pose, nothing on) she is drawn exactly as before the dolls had joints.
import { maneBehind, maneFront, maneBack, lionTail, lionNose } from './lion-suit.js';
import { DRAGON, hoodBehind, hoodFront, hoodSideBehind, hoodSide, hoodBack, tummy, backSide, backBack, dragonTail, dragonIcon, backRound, tailSize } from './dragon-suit.js';
import { LION, PAPERDRESS, lionHood, lionBack, lionTummy, lionSuitTail, paperPrint, paperRibbon, cakeHat } from './fair-suits.js';
import { BEACH_SUITS, BEACH_DRESSES, BEACH_HATS } from './beach-suits.js';
import { FOREST_SUITS, FOREST_DRESSES, FOREST_HATS } from './forest-suits.js';
import { MEADOW_SUITS, DENIM, SHIRT, suitPrint, suitHood, suitBack, suitTail, dungarees, dungareesIcon, strawHat } from './meadow-suits.js'; // prettier-ignore
import { E, S, C, U, P, TAU, piece, ink, line, swing, WALK } from './cut.js';

export const KID = {
  anna: {
    skin: '#F4CDB0',
    skin2: '#E2B293',
    hair: '#EEC363',
    hair2: '#D4A648',
    dress: '#F58DB9',
    dress2: '#DC6A9E',
    collar: '#FBF3E6',
    shoe: '#5BAEE8',
    shoe2: '#3E8DCB',
    clip: '#FF6FA5',
    head: 42,
    headY: 94,
    neck: 132,
    hem: 204,
    foot: 222,
    arm: 36,
    palm: 52,
    pony: 24
  },
  fenna: {
    skin: '#F2C8A8',
    skin2: '#DFAD8C',
    hair: '#8A5634',
    hair2: '#6E4126',
    dress: '#A586E8',
    dress2: '#8467CC',
    collar: '#FBF3E6',
    shoe: '#F06FA3',
    shoe2: '#CC4F86',
    clip: '#F7CE5A',
    head: 40,
    headY: 92,
    neck: 128,
    hem: 226,
    foot: 258,
    arm: 46,
    palm: 57,
    pony: 56
  }
};
/** what the stall sells, per slot (the ids of quest.js SHOP) */
export const WEAR = {
  head: ['strik', 'krans', 'hoed', 'kroon', 'pet', 'feesthoed', 'muts', 'kattenoren', 'heksenhoed', 'taarthoed'],
  neck: ['ketting', 'sjaal'],
  hand: ['knuffel', 'ballon', 'beer', 'toverstaf'],
  dress: [
    'jurkgeel',
    'jurkblauw',
    'jurkregenboog',
    'onesie',
    'verband',
    'kerstpak',
    'piraat',
    'jurkstip',
    'jurkbloem',
    'jurkster',
    'onesiepoes',
    'onesiekonijn',
    'onesiedraak',
    'onesieschaap',
    'onesiebij',
    'tuinbroek',
    'onesieleeuw',
    'papierjurk',
    'onesiehaai',
    'zwempak',
    'kwaljurk',
    'onesievos',
    'onesiebeer',
    'onesielieveheer',
    'kabouterjurk',
    'bladerjurk'
  ],
  back: ['vleugels', 'vlinder', 'cape']
};
/** stand and walk (twelve drawings), sitting, arms out in front to hold something, both arms up.
 *  'hold' and 'up' walk too when f is a walk drawing, so she can carry something along */
export const POSES = [
  'stand',
  'walk',
  'sit',
  'hold',
  'up',
  'ride',
  'bal',
  'floss',
  'hide',
  'swim',
  'scratch',
  'hink',
  'roei',
  'boot',
  'vaar',
  'leeg',
  'koud',
  'sup',
  'schom',
  'walsH',
  'walsV',
  'walsA',
  'walsR',
  'walsL',
  'walsT',
  'walsK',
  'dans'
];
/** The waltz (fair-waltz.js). 'walsH': both hands out before her, in somebody else's; 'walsV' one hand ahead, 'walsA' one behind her (a chain); 'walsR' and 'walsL', from the
 *  front: one hand out to the right or left as we see it, the other at her skirt; 'walsT' a twirl; 'walsK' a curtsy (drawing 1: down).
 *  GRIP: how high the hands are that hold each other, for both sisters; GRIP_X: how far they are from her middle then, each arm as long as it is */
export const GRIP = 0.45;
export const GRIP_X = {
  H: { anna: 0.245, fenna: 0.262 },
  V: { anna: 0.245, fenna: 0.262 },
  A: { anna: 0.225, fenna: 0.23 },
  R: { anna: 0.255, fenna: 0.265 },
  L: { anna: 0.255, fenna: 0.265 }
};
/** kicking a ball (dog.js), five drawings: her leg going back, all the way back, the toe on the ball, swung through, coming down.
 *  Her near leg from the side; from the front and from behind the one on the right as we look at her */
export const SCHOP = { back: 0, high: 1, hit: 2, through: 3, down: 4 };
// (from the side: her thigh and her shin, how far forward from straight down, how far she leans forward, her near and her far
//  hand from their shoulders in arm's lengths)
const SCHOPS = [
  [-0.35, -0.7, 0.05, [0.45, 0.8], [-0.6, 0.7]],
  [-0.4, -1.5, 0.12, [0.85, 0.45], [-0.95, 0.15]],
  [0.9, 0.9, -0.07, [-0.45, 0.85], [0.95, 0.35]],
  [1.4, 1.4, -0.17, [-0.85, 0.45], [1.15, -0.05]],
  [0.5, 0.5, -0.05, [-0.2, 0.95], [0.5, 0.75]]
];
/** the tip of her shoe on the ball, from her middle: [ahead, up from the ground], in the world's measure */
export function kickToe(who) {
  const o = KID[who],
    r = rig(o, 'side', 'schop', SCHOP.hit),
    a = SCHOPS[SCHOP.hit][1];
  return [(r.footN[0] + 15 * Math.cos(a) - 100) / 200, (o.foot + 11 - r.footN[1] + 15 * Math.sin(a)) / 200];
}
/** the dance with the accordion man (squaredance.js), 'dans': the drawings of it. From the side, two girls facing each other: hands on her
 *  knees, her own clap, her palms on her sister's (they stay joined for the gallop), just off them, and the gallop's two steps. From the
 *  front: her inner hand in her sister's (`R`: the one on the right of the picture), the same with the other arm flung up, a knee up to stamp, stamped */
export const DANS = { knees: 0, clap: 1, palms: 2, off: 3, wide: 4, close: 5, joinR: 6, joinL: 7, hoorayR: 8, hoorayL: 9, kneeL: 10, kneeR: 11, stamp: 12 };
/** how far from her middle her hand is when it meets her sister's (`palm`), and how high above her soles: as high for both, whoever is taller */
const PALM_UP = 90;
export const palmOf = who => KID[who].palm / 200;
/** how far a rope of the forest's swing is from her middle, in her drawing (200 to a step) */
export const SWING_ROPE = 50;
/** the floss (Oscar: a tap on her and she does the floss dance): FLOSS drawings make one swing to each side and back.
 *  Both arms straight and side by side swing to one side, the hips to the other; the arm that crosses her belly is in
 *  front of her, the one out on its own side behind her, and on the next swing they change over */
export const FLOSS = 8;
/** where her arms are in floss drawing f: -1 (all the way to the left, as we look at her) to 1 (to the right) */
export const flossSwing = f => Math.sin((((f % FLOSS) + 0.5) / FLOSS) * TAU);

/* ---------- how she looks (Oscar: a mirror at home "where we can change the hair style, hair color and also gender", so
   friends' children can play themselves; set-huis.js, mirrorui.js). Her skin, her hair's colour and how she wears it, a
   dress or a shirt and shorts, glasses. Each sister has her own look; what is not set is her own as drawn above. Only
   colours and pieces change, never the measures (head, neck, hem, foot...), so every pose, seat, bed and dance still fits.
     setLook('anna', { skin: 'bruin', hair: 'zwart', style: 'krul', body: 'jongen', bril: true }) */
/** skin: the skin, its shade, the cheeks and the mouth (darker skin gets deeper cheeks and a darker mouth, so they show) */
export const SKINS = {
  licht: ['#F4CDB0', '#E2B293'],
  perzik: ['#EDBB94', '#D9A078'],
  honing: ['#D39A6A', '#BB8254', 'rgba(222,96,104,.4)', '#7a3040'],
  bruin: ['#A86E48', '#8F5A38', 'rgba(206,78,96,.38)', '#4a1e26'],
  donker: ['#6E452C', '#5A3722', 'rgba(196,70,96,.4)', '#2a1216']
};
/** hair: the colour and its shade (blond is Anna's own, bruin Fenna's) */
export const HAIRS = {
  blond: ['#EEC363', '#D4A648'],
  rood: ['#DE7F45', '#C0612F'],
  lichtbruin: ['#B98450', '#9B6A3B'],
  bruin: ['#8A5634', '#6E4126'],
  zwart: ['#3B2C27', '#271C19'],
  roze: ['#F59CC4', '#DD78A8'],
  blauw: ['#86BDEB', '#5F9AD3']
};
/** how she wears it: a ponytail (her own), two bunches, short, long and loose, a cloud of curls, a bun on top */
export const STYLES = ['staart', 'twee', 'kort', 'lang', 'krul', 'knot'];
/** a boy's own T-shirt (a pink or lilac one is the girls' dress colour): sea green for Anna's, sunny orange for Fenna's */
const BOY_SHIRT = { anna: ['#7FC7A4', '#5FA986'], fenna: ['#F2A65A', '#D6883C'] };
const LOOKS = { anna: {}, fenna: {} };
export function setLook(who, look) {
  LOOKS[who] = { ...(look || {}) };
}
export const lookOf = who => ({ ...(LOOKS[who] || {}) });
/** her measures and colours with her look laid over them */
function dollOf(who, look = LOOKS[who] || {}) {
  const o = {
    ...KID[who],
    style: STYLES.includes(look.style) ? look.style : 'staart',
    boy: look.body === 'jongen',
    bril: !!look.bril,
    mood: look.mood
  };
  // (`verf`: the colour of the sweet she ate, for as long as it lasts: sweetmood.js)
  const h = look.verf || HAIRS[look.hair];
  if (h) [o.hair, o.hair2] = h;
  const s = SKINS[look.skin];
  if (s) [o.skin, o.skin2, o.cheek, o.mouth] = s;
  if (o.boy) [o.dress, o.dress2] = BOY_SHIRT[who] || BOY_SHIRT.anna;
  return o;
}

/** the same, for whoever paints her (portrait.js): in the dress she has on */
export const dollLook = (who, wear) => {
  const o = dollOf(who);
  if (DRESS[wear?.dress]) o.dress = DRESS[wear.dress][0];
  return o;
};

const DRESS = {
  kerstpak: ['#D63343', '#FFF9ED'],
  piraat: ['#35456B', '#EBC35E'],
  jurkgeel: ['#F7D04A', '#DDA92A'],
  jurkblauw: ['#7CC4EE', '#4E9CD4'],
  jurkstip: ['#E8505B', '#C23A48'],
  jurkbloem: ['#8FD3A6', '#62B581'],
  jurkster: ['#4A5BA8', '#34427F'],
  tuinbroek: DENIM,
  papierjurk: PAPERDRESS,
  zwempak: BEACH_DRESSES.zwempak.cols,
  kwaljurk: BEACH_DRESSES.kwaljurk.cols,
  bladerjurk: FOREST_DRESSES.bladerjurk.cols,
  kabouterjurk: FOREST_DRESSES.kabouterjurk.cols
};
/* a dress with a print (Oscar 2026-12-20: "more outfits for in the store. the kids like the outfits"): white dots on red,
   daisies on green, gold stars on night blue. The print is drawn inside the dress's own outline */
const PRINT = { jurkstip: 'dot', jurkbloem: 'daisy', jurkster: 'star' };
const star5 = (x, y, r, turn = 0) =>
  P(
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => {
      const a = -Math.PI / 2 + turn + (i * Math.PI) / 5,
        q = i % 2 ? r * 0.45 : r;
      return [x + Math.cos(a) * q, y + Math.sin(a) * q];
    })
  );
function print(g, body, id, cx, y0, y1) {
  if (id === 'papierjurk') return paperPrint(g, body, cx, y0, y1);
  if (DRESSED[id]) return DRESSED[id].print?.(g, body, cx, y0, y1);
  const kind = PRINT[id];
  if (!kind || !g.colour) return;
  g.save();
  g.beginPath();
  body(g);
  g.clip();
  const step = kind === 'dot' ? 12 : 16;
  let row = 0;
  for (let y = y0 + step * 0.7; y < y1; y += step, row++)
    for (let x = cx - 48 + (row % 2) * (step / 2); x < cx + 50; x += step) {
      if (kind === 'dot') ink(g, '#FFFDF6', E(x, y, 2.7, 2.7));
      else if (kind === 'star') ink(g, '#F7D76A', star5(x, y, 4.6, row * 0.4));
      else {
        for (let k = 0; k < 5; k++)
          ink(g, '#FFFDF6', E(x + Math.cos((k / 5) * TAU) * 3.1, y + Math.sin((k / 5) * TAU) * 3.1, 2.2, 2.2));
        ink(g, '#F7D04A', E(x, y, 1.9, 1.9));
      }
    }
  g.restore();
}
const RAINBOW = ['#F2879B', '#F7A968', '#F7D76A', '#9ED9A0', '#7CC4EE', '#BBA6EA'];
const RED = '#E8505B',
  RED2 = '#C23A48',
  GOLD = '#EBC35E',
  GOLD2 = '#C9993A',
  PEARL = '#FFFDF6',
  LEAF = '#7CC48A',
  WING_ = '#FFFDF8',
  WING2_ = '#CDBDF2';
/** wings on her back, each: the inner paper and its rim, then the same two for the wing on her far side (in the shade).
 *  The fairy wings, and a butterfly's in orange and yellow with white dots */
const WINGS = {
  vleugels: [WING_, WING2_, '#E6DDF3', '#B6A3E2'],
  vlinder: ['#F7D76A', '#F2879B', '#E3BC52', '#D46C86'],
  // (the bumblebee suit's own)
  bij: ['#F2F7F4', '#CFE3E4', '#DCE8E5', '#B4CDCF']
};
const NONE = {};
/* the pink unicorn onesie (Oscar: "there needs to be a pink unicorn onesie for sale"): pink all over, arms and legs too,
   a hood with two ears and a golden horn, a rainbow mane down the hood and a rainbow tail */
const PINK = '#F7B6CF',
  PINK2 = '#E690B4',
  MANE = ['#F2879B', '#F7D76A', '#9ED9A0', '#7CC4EE', '#BBA6EA'];
/* more animal suits beside the unicorn (2026-12-20): a ginger cat, a pale bunny and a green dragon. c and c2: the suit and
   its shade, belly: the pale patch and the inside of the ears, btn: the three buttons */
const ONESIE = {
  onesie: { kind: 'unicorn', c: PINK, c2: PINK2, belly: '#FBD9E6', btn: '#F58DB9' },
  onesiepoes: { kind: 'cat', c: '#F2A65A', c2: '#D6883C', belly: '#FCE6C8', btn: '#C9722E' },
  onesiekonijn: { kind: 'rabbit', c: '#EFE9F7', c2: '#CFC3E2', belly: '#FBD9E6', btn: '#F58DB9' },
  // (its hood, belly, plates and tail are its own: dragon-suit.js)
  onesiedraak: { kind: 'dragon', c: DRAGON.c, c2: DRAGON.c2 },
  // (meadow-suits.js)
  ...MEADOW_SUITS,
  // (fair-suits.js)
  onesieleeuw: LION,
  // (with `own`: their pieces come with them, beach-suits.js and forest-suits.js)
  ...BEACH_SUITS,
  ...FOREST_SUITS
};
/** dresses with pieces of their own over them, and the hats that go with them */
const DRESSED = { ...BEACH_DRESSES, ...FOREST_DRESSES },
  HATS = { ...BEACH_HATS, ...FOREST_HATS };
/** a white collar at her neck: not on what has something else there */
const collared = wear => wear.dress !== 'tuinbroek' && !DRESSED[wear.dress];
/** the suit she has on (its colours and kind), or undefined */
const ones = wear => ONESIE[wear.dress];
/** the suits of the meadow's shop and the fair's have pieces of their own */
const ownPieces = on => ['sheep', 'bee', 'lion'].includes(on.kind);
/** the wings she has on: what she put on her back, or the bumblebee's (`back` null: none now, she lies on them) */
const wingsOf = wear => WINGS[wear.back] || (!wear.back && wear.back !== null && ones(wear)?.kind === 'bee' ? WINGS.bij : undefined);
export const isOnesie = id => !!ONESIE[id];
/** in the onesie her hair is tucked into the hood (Oscar: the ponytail showing through the back of the head "doesnt feel like
 *  a onesie"): no ponytail, bunches, long hair, bun or cloud of curls outside it, only her fringe under its rim (curly, if
 *  her hair is curly) */
const tucked = o => ({ ...o, style: o.style === 'krul' ? 'krul' : 'kort', tuck: true });
const arc = (x, y, r0, r1, a0, a1, n = 14) => {
  const out = [],
    inn = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    out.push([x + Math.cos(a) * r1, y + Math.sin(a) * r1]);
    inn.unshift([x + Math.cos(a) * r0, y + Math.sin(a) * r0]);
  }
  return P([...out, ...inn]);
};
/** what stands on the hood: the unicorn's ears and gold horn, the cat's ears, the bunny's long ears */
function hoodTop(g, on, x, y, r, tilt = 0) {
  if (on.own) return on.own.hood(g, x, y, r, tilt);
  if (on.kind === 'lion') return lionHood(g, x, y, r, tilt);
  if (ownPieces(on)) return suitHood(g, on, x, y, r, tilt);
  const kind = on.kind;
  for (const s of [-1, 1]) {
    const ex = x + s * r * 0.62 + tilt * 4,
      ey = y - r * 0.78;
    if (kind === 'rabbit') {
      piece(g, on.c, E(ex + s * 2, ey - 14, 7.5, 21, s * 0.22), 0.7);
      ink(g, on.belly, E(ex + s * 2, ey - 14, 3.4, 15, s * 0.22));
    } else {
      const big = kind === 'cat' ? 1.25 : 1;
      piece(
        g,
        on.c,
        S([
          [ex - 9 * big, ey + 6],
          [ex - 4 + s * 3, ey - 18 * big],
          [ex + 9 * big, ey + 4]
        ]),
        0.7
      );
      ink(
        g,
        on.belly,
        S([
          [ex - 4 * big, ey + 3],
          [ex - 1 + s * 2, ey - 10 * big],
          [ex + 4 * big, ey + 2]
        ])
      );
    }
  }
  if (kind !== 'unicorn') return;
  const hx = x + tilt * 6,
    hy = y - r - 6;
  piece(
    g,
    GOLD,
    P([
      [hx - 7, hy + 6],
      [hx + tilt * 5, hy - 24],
      [hx + 7, hy + 6]
    ]),
    0.9
  );
  line(g, GOLD2, 1.6, [
    [hx - 5, hy - 1],
    [hx + 4, hy - 4]
  ]);
  line(g, GOLD2, 1.6, [
    [hx - 3, hy - 9],
    [hx + 3, hy - 11]
  ]);
}
/** down the hood: the unicorn's rainbow mane; the cat and the bunny have none */
function maneTuft(g, pts, on) {
  if (on.kind === 'unicorn') pts.forEach(([x, y], i) => piece(g, MANE[i % MANE.length], E(x, y, 6.5, 6.5), 0.5));
}
function tail(g, x, y, d, on) {
  if (on.own) return on.own.tail(g, x, y, d);
  if (on.kind === 'lion') return lionSuitTail(g, x, y, d);
  if (ownPieces(on)) return suitTail(g, x, y, d, on);
  if (on.kind === 'cat') {
    piece(g, on.c2, U(C(x, y + 6, x - d * 20, y + 8, 5), C(x - d * 20, y + 8, x - d * 27, y - 14, 5)), 0.5);
    ink(g, on.belly, E(x - d * 27, y - 14, 4.2, 5));
    return;
  }
  if (on.kind === 'rabbit') {
    piece(g, '#FFFDF8', E(x - d * 9, y + 6, 9, 9), 0.6);
    return;
  }
  if (on.kind === 'dragon') return dragonTail(g, x + d * 6, y, -d);
  MANE.forEach((c, i) =>
    piece(
      g,
      c,
      S([
        [x, y - 4 + i * 2],
        [x - d * (14 + i * 3), y - 10 + i * 5],
        [x - d * (24 + i * 2), y + 6 + i * 6],
        [x - d * (16 + i), y + 4 + i * 4],
        [x - d * 4, y + 6 + i * 2]
      ]),
      0.5
    )
  );
}

/* ---------- the rig: where her joints are in a pose ---------- */
// Stop-motion poses for the lower hand, following the shaft through the scoop.
// Digging and scooping, a whole body at it (sandkids.js): `bend` at the waist and `dip` through her knees while her feet stay
// put. Every drawing: [bend, dip, x and y of the hand at the top of the spade, the shaft's angle from straight down].
// Her drawing 0..7 digs, 8..13 throws, 14 and 15 pat the heap with the flat of the blade.
export const DIGS = [
  [0.06, 0, 116, 156, 1.05],
  [0, 0, 114, 148, 0.95],
  [0.18, 4, 124, 162, 0.8],
  [0.27, 9, 128, 172, 0.72],
  [0.3, 12, 128, 177, 0.76],
  [0.32, 12, 116, 186, 1.08],
  [0.24, 8, 108, 183, 1.36],
  [0.1, 2, 105, 173, 1.52],
  [-0.07, 0, 100, 170, 1.48],
  [0.04, 0, 114, 157, 1.85],
  [0.12, 0, 124, 147, 2.1],
  [0.14, 0, 126, 149, 1.95],
  [0.08, 0, 120, 156, 1.5],
  [0.03, 0, 114, 160, 1.2],
  [0, 0, 112, 150, 1.6],
  [0.15, 3, 114, 164, 1.3]
];
// by hand, into a bucket before him: [bend, dip, x and y of his near hand, of his far hand]: down in the sand, up with it,
// let go over the rim, a hand up and a hand down on the bucket's bottom
export const SCOOPS = [
  [0.3, 14, 146, 220, 134, 222],
  [0.16, 6, 142, 178, 134, 176],
  [0.1, 0, 150, 126, 142, 130],
  [0.04, 0, 148, 104, 140, 130]
];
// The same with the beach's long spade, her own two hands on it (beach2.js), Anna's measures: she lifts it, pushes it in with her
// whole weight, heaves the load up out of the sand, stands leaning back from it, and (turned round) swings and throws it. The
// last number: how much of her sister's extra height the hand goes up by (0: as high above the ground as Anna's, for the
// blade must reach the same sand)
export const GRAAF = [
  [0.05, 0, 112, 140, 0.9, 0],
  [-0.06, 0, 108, 136, 1.04, 0.4],
  [0.2, 5, 122, 148, 0.8, 0],
  [0.32, 12, 128, 158, 0.8, 0],
  [0.34, 14, 129, 160, 0.83, 0],
  [0.33, 12, 116, 172, 1.06, 0],
  [0.2, 7, 108, 172, 1.32, 0.3],
  [0.05, 1, 104, 168, 1.5, 0.5],
  [-0.1, 0, 100, 166, 1.5, 0.6],
  [0.1, 2, 104, 172, 1.34, 0.6],
  [0, 0, 116, 156, 1.8, 0.8],
  [-0.05, 0, 124, 144, 2.1, 0.9],
  [0.07, 0, 124, 150, 1.95, 0.9],
  [0.08, 0, 118, 158, 1.5, 0.6],
  [0.02, 0, 110, 150, 1.12, 0.3]
];
/** Flat on her belly on the paddle board (supboard.js), which lays her card along it: 'up' is ahead and +x is down. She paddles with
 *  her two hands in turn. Every drawing: [her near arm: how far it is turned ahead from straight down, and how long it shows, in arms' lengths; her
 *  near and her far foot: how far up behind her]. Her far arm does what the near one does four drawings on. Her near arm hangs over the board's
 *  edge, before the board, so it is a drawing of its own on a card before hers: the pose 'suparm'.
 *  0..3 the near hand pulls and the far one goes forward, 4..7 the other way about; 8 and 9 lying still, her feet waving;
 *  10 and 11 holding on tight as it wobbles */
export const SUPS = [
  [0.85, 1.25, 10, 24],
  [0.35, 1.28, 14, 20],
  [-0.2, 1.28, 19, 15],
  [-0.7, 1.2, 23, 11],
  [-0.95, 0.95, 24, 10],
  [-0.2, 0.8, 20, 14],
  [0.6, 0.85, 15, 19],
  [1.05, 1.1, 11, 23],
  [0.5, 0.92, 26, 8],
  [0.5, 0.92, 9, 25],
  [0.95, 1.05, 32, 2],
  [0.95, 1.05, 2, 32]
];
export const SUP_STROKE = 8,
  SUP_REST = [8, 9],
  SUP_TIP = [10, 11];
/** lying there and seen from behind, as the board turns away from us: her dress and her legs are short, they lie away from us */
const fromBehind = o => {
  const hem = Math.round(o.neck + (o.hem - o.neck) * 0.5),
    foot = hem + 13,
    d = o.foot - foot;
  // (her head lower too: half of her back is behind it)
  return { ...o, headY: o.headY + d + 9, neck: o.neck + d, hem: hem + d, foot: foot + d };
};
/** Picking something up (Oscar, 2026-12-23: "the animation for picking up a flower could be refined, feels a bit
 *  jumpy/jittery"): her arms went from her sides to out before her in one drawing. PLUK drawings lie in between: she bows a
 *  little and reaches down in front of her (at PLUKLOW of the way her hands are at their lowest), then comes up with it into
 *  the pose 'hold'. Which drawing when: paper.js stepArms */
/** in the rowing boat (boat.js) she sits on a low bench, her knees bent and her feet on its floor: 'boot' her hands in her lap,
 *  'vaar' both hands round the oar, 'roei' rowing with nothing in them. One stroke of 'vaar' and 'roei' is so many drawings */
export const ROEI = 8;
const ABOARD = ['boot', 'vaar', 'roei'];
export const PLUK = 11;
export const PLUKLOW = 0.35;
const plukAt = f => {
  // (f may lie in between two drawings: where her hand would be then, for what she lifts)
  const k = (f + 1) / (PLUK + 1),
    ease = q => q * q * (3 - 2 * q);
  return [ease(Math.min(1, k / PLUKLOW)), ease(Math.max(0, (k - PLUKLOW) / (1 - PLUKLOW)))];
};
/** heaping sand on somebody (beach2.js, sunbather), on her knees: 'zand0' both hands down in the sand, 'zand1' up with a load,
 *  'zand2' thrown; 'kietel0', 'kietel1' tickling ten toes. How far she bends, and where her near and her far hand are: ahead
 *  of her middle, and up from the ground */
const SANDY = {
  zand0: [0.4, [54, 10], [42, 8]],
  zand1: [0.22, [50, 62], [44, 58]],
  zand2: [-0.04, [66, 122], [56, 130]],
  kietel0: [0.42, [66, 44], [58, 30]],
  kietel1: [0.42, [60, 28], [66, 46]],
  borstel1: [0.12, [50, 40], [26, 26]],
  borstel2: [0.42, [50, 30], [34, 14]]
};
/** two sisters in each other's arms, standing (fair-fairy.js): how far the smaller one leans to her, how far her arm goes, in her own arm's length (no
 *  longer than it is: they stand closer instead), and how far the taller one leans: a little back, or her face is behind her sister's hair. 'omA': arms open */
export const ARMS = { omA: [0.05, 0, 0.05], om1: [0.03, 1, -0.05], om2: [0.06, 1.04, -0.035] };
/** the hug's drawings: how far she bends, how far she goes down on her knees, how far round her arm goes */
const HUGS = { hugA: [0.1, 8, 0], hug1: [0.3, 8, 1.12], hug2: [0.36, 9, 1.2] };
/** grooming (carebits.js): 'borstel' standing and 'borstel1', 'borstel2' on her knees, without her near arm. That is a card of its own that
 *  turns at her shoulder, 'borstelarm' drawn BRUSH_BENDS times, straight to well bent, the brush in her hand */
export const BRUSH_BENDS = 5;
export const brushArm = (who, i) => {
  const A = KID[who].arm;
  return { shoulder: [40, 120], reach: A * (1 - 0.09 * i) + BRUSH_HEAD, arm: A };
};
/** from her hand to the middle of the brush's head */
export const BRUSH_HEAD = 44;
const spadeAngle = { pressSpade: 0.6, scoop: 1, liftSpade: 1.4, toss: 1.8 };
/** how many drawings she lies back in ('lig'), and how many her blanket comes up in ('bedL0' .. 'bedL19', then 'bedL') */
export const LIG = 20,
  QUILTS = 20;
// swimming seen from the side, how far her head is turned back up from her body, which lies along the water
const HEAD_UP = 0.8;
/** the slide's ladder (toys.js), in her card's measure (0.005 of the world): from rung to rung, and how far it leans */
export const KLIM = { rung: 31, slant: 0.2235, foot: 10 };
/** the seesaw's handle from its seat (toys.js), in her card's measure, and half of how far the plank tips */
export const WIP = { at: [50, 46], tip: 0.165 };
/** hanging on a liana (fair-disguise.js), on her card: where it passes under her feet (ahead of her middle), and how far she leans back from it (rad) */
export const LIAAN = { at: 26, lean: 0.31 };
/** the points of a sister on it, in drawing units: `foot` where it goes under her feet, `reach` her stretched hand */
export const liaanPoints = who => ({
  foot: [102 + LIAAN.at, KID[who].foot + 2],
  reach: rig(KID[who], 'side', 'liaanr', 0).handN
});
const clamp01 = v => Math.max(0, Math.min(1, v));
/** how steep her arm goes up in the poses that touch a spot on a wall (radians) */
const REACH = { reik: 0.84, reikm: 0.68, reikv: 0.42 },
  /** how far her pointing finger sticks out past the middle of her hand */
  FINGER = 14;
/** the tip of that finger, seen from the side: [ahead of her middle, above the ground], in the world's measure */
export function reachOf(who, pose) {
  const { shN, handN } = rig(KID[who], 'side', pose, 0),
    [dx, dy] = [handN[0] - shN[0], handN[1] - shN[1]],
    k = 1 + FINGER / Math.hypot(dx, dy);
  return [(shN[0] + dx * k - 100) / 200, (KID[who].foot - shN[1] - dy * k) / 200];
}
function rig(o, view, pose, f) {
  // ('duik': lying along under water, both arms ahead as in 'up')
  const diving = pose === 'duik';
  if (diving) pose = 'up';
  // ('bos': 'hold' with a flower in it: from behind, that hand is out beside her, so the flower shows past her)
  const flower = pose === 'bos';
  if (flower) pose = 'hold';
  // ('zoef0' and 'zoef1': racing down with both arms up, her hair flying behind her; two drawings, for the flutter)
  const racing = pose === 'zoef0' ? 0.55 : pose === 'zoef1' ? 0.8 : 0;
  if (racing) pose = 'up';
  // (flapping her arms like wings: 'vlap0' up, 'vlap1' out, 'vlap2' down. And sitting in the boat, fair-cliff.js: 'bootvlap0' to 2 the same;
  //  'bootlach' laughing, her hands on her tummy; 'bootdenk' thinking; 'bootreik' reaching out before her; 'boothoud' holding up what she
  //  took; 'bootkap' her hand at the back of her hair)
  const flap = /^(boot)?vlap(\d)$/.exec(pose),
    aboard = /^boot(vlap|lach|denk|reik|houd|kap)/.exec(pose)?.[1];
  if (flap || aboard) pose = aboard ? 'boot' : 'stand';
  // (on the roller coaster, in the boat, fair-ride.js: her hair on end, laughing out loud. 'duik0', 'duik1': under water, holding her breath; 'gil0', 'gil1' with both arms up in the air,
  // 'waai0', 'waai1' holding on; two drawings of each, for the flutter)
  const wild = /^(gil|waai|duik)([01])$/.exec(pose || '');
  if (wild) pose = 'boot';
  // ('bal': on the bouncy ball, hopball.js: astride as on her unicorn, from every side, a hand round each of its ears)
  const ears = pose === 'bal';
  if (ears) pose = view === 'side' ? 'ride' : 'hold';
  const s =
      f && (pose === 'walk' || pose === 'spade' || pose === 'hold' || pose === 'stijf' || pose === 'up' || pose === 'borstel' || /^wals[HVARL]$/.test(pose)) ? swing(f) : 0,
    sh = o.neck + 12,
    thigh = o.hem - 10,
    L = o.foot - 2 - thigh,
    A = o.arm;
  if (view === 'side') {
    const cx = 102;
    const r = {
      cx,
      s,
      sh,
      pony: s * 3,
      toe: 0,
      hipN: [cx + 8, thigh],
      hipF: [cx - 8, thigh],
      footN: [cx + 8 + s * 11, o.foot - 2],
      footF: [cx - 8 - s * 11, o.foot - 2],
      shN: [cx + 13, sh],
      shF: [cx - 12, sh],
      handN: [cx + 20 + s * 9, sh + A],
      handF: [cx - 19 - s * 9, sh + A]
    };
    if (pose === 'sit') {
      r.toe = 1;
      r.hipN = [cx + 6, o.hem - 8];
      r.hipF = [cx - 2, o.hem - 12];
      r.footN = [cx + 28 + L, o.hem - 5];
      r.footF = [cx + 20 + L, o.hem - 10];
      r.handN = [cx + 27, sh + A * 0.86];
      r.handF = [cx - 8, sh + A * 0.9];
    }
    // sitting up in bed, 'lig0', and lying back, 'lig1' .. 'lig20' (set-huis.js): her card leans back, and on it her legs turn the other way about
    // her hips, from straight out before her to straight down, so on the bed they stay where they lie.
    // They come out from under her dress in every one of them (no `toe`: that lays them on top of it, and halfway they
    // came through to the front)
    const lig = /^lig(\d+)$/.exec(pose);
    if (lig) {
      const u = +lig[1] / LIG,
        a = (u * Math.PI) / 2,
        l = L + 22 * (1 - u),
        leg = ([x, y], n) => [x + l * Math.cos(a) - n * Math.sin(a), y + l * Math.sin(a) + n * Math.cos(a)],
        to = (p, q) => p + (q - p) * u;
      r.turn = a;
      r.hipN = [cx + 6, o.hem - 8];
      r.hipF = [cx - 2, o.hem - 12];
      r.footN = leg(r.hipN, 3);
      r.footF = leg(r.hipF, 2);
      r.handN = [cx + to(27, 20), sh + A * to(0.86, 1)];
      r.handF = [cx - to(8, 19), sh + A * to(0.9, 1)];
    }
    // in the boat: her knees bent, her shins down inside it
    if (ABOARD.includes(pose)) {
      r.over = true;
      const knee = L * 0.55;
      r.hipN = [cx + 6, o.hem - 8];
      r.hipF = [cx - 2, o.hem - 12];
      r.kneeN = [cx + 11 + knee, o.hem - 5];
      r.kneeF = [cx + 5 + knee, o.hem - 9];
      r.footN = [cx + 12 + knee, o.hem + 22];
      r.footF = [cx + 4 + knee, o.hem + 18];
      r.handN = [cx + 10 + knee * 0.7, Math.min(sh + A, o.hem - 14)];
      r.handF = [cx + 17 + knee * 0.7, Math.min(sh + A, o.hem - 14) - 4];
    }
    if (flap) {
      // (stretched, one each way: they have to show beside a big head of hair)
      const [n, m] = [
        [-0.95, -0.85],
        [-0.12, -0.02],
        [0.72, 0.78]
      ][flap[2]];
      const out = flap[2] === '1' ? 1.5 : 1.25;
      r.handN = [cx + 13 + A * out, sh + A * n];
      r.handF = [cx - 12 - A * out, sh + A * m];
    }
    if (aboard === 'lach') {
      r.laugh = true;
      r.handN = [cx + 17, sh + A * 0.72];
      r.handF = [cx + 24, sh + A * 0.82];
    }
    if (aboard === 'denk') {
      r.think = true;
      r.elbowN = [cx + 30, sh + A * 0.62];
      r.handN = [cx + 24, o.headY + o.head + 1];
    }
    if (aboard === 'reik') r.handN = [cx + 13 + A * 1.35, sh - A * 0.1];
    if (aboard === 'houd') r.handN = [cx + 13 + A * 1.15, sh - A * 0.2];
    if (aboard === 'kap') r.handN = [cx - 14, o.headY - o.head - 9];
    // rowing: her two fists out before her, going round. ROEI drawings make one stroke
    if (pose === 'roei' || pose === 'vaar') {
      const a = (f / ROEI) * TAU,
        c = Math.cos(a) * 0.4,
        up = Math.sin(a) * 0.24;
      r.handN = [cx + 13 + A * (0.6 + c), sh + A * (0.42 - up)];
      r.handF = [cx + 8 + A * (0.68 + c), sh + A * (0.5 - up)];
    }
    // down a slide: sitting, both arms in the air
    if (pose === 'whee') {
      r.toe = 1;
      r.hipN = [cx + 6, o.hem - 8];
      r.hipF = [cx - 2, o.hem - 12];
      r.footN = [cx + 28 + L, o.hem - 5];
      r.footF = [cx + 20 + L, o.hem - 10];
      // (stretched: they have to show beside a big head of hair)
      r.handN = [cx + 13 + A * 1.3, sh - A * 0.95];
      r.handF = [cx - 12 - A * 1.45, sh - A * 0.8];
    }
    // hopping on one leg (hopscotch.js): the other foot up behind her, both arms out; 1: tipping the other way
    if (pose === 'hink') {
      r.hipN = [cx + 2, thigh];
      r.footN = [cx + 3, o.foot - 2];
      r.footF = [cx - 38, o.hem + 1];
      // (0 and 1 on the spot; hopping along, the walk's drawings: her arms change over halfway)
      const over = f === 1 || (f > 1 && f < 7);
      r.handN = [cx + 13 + A * 0.92, sh + A * (over ? 0.45 : -0.5)];
      r.handF = [cx - 12 - A * 0.92, sh + A * (over ? -0.5 : 0.45)];
      r.upF = true;
    }
    if (pose === 'dig' || pose === 'schep' || pose === 'graaf') {
      const long = pose === 'graaf',
        [bend0, dip0, x, y0, a, b] = (long ? GRAAF : pose === 'dig' ? DIGS : SCOOPS)[f],
        // (the taller one bends further to the same sand)
        tall = long ? o.foot - KID.anna.foot : 0,
        y = y0 + tall * (long ? 1 - b : 0),
        bend = bend0 + (tall && b < 0.3 ? bend0 * 0.3 : 0),
        dip = dip0 * (tall ? 1.6 : 1),
        grip = A * (long ? 1.2 : 0.85),
        px = cx,
        py = o.hem - 14,
        c = Math.cos(bend),
        n = Math.sin(bend),
        to = ([u, v]) => [px + (u - px) * c - (v - py) * n, py + dip + (u - px) * n + (v - py) * c],
        back = ([u, v]) => [px + (u - px) * c + (v - dip - py) * n, py - (u - px) * n + (v - dip - py) * c],
        far = pose !== 'schep' ? [x, y] : [a, b],
        // (the near hand halfway down the shaft)
        near = pose !== 'schep' ? [x + grip * Math.sin(a), y + grip * Math.cos(a)] : [x, y];
      // (`hinge`: her top half is drawn turned about her waist, kidSide; her legs are drawn as they stand)
      r.hinge = { px, py, bend, dip, to };
      r.handN = back(near);
      r.handF = back(far);
      r.at = { near, far };
      r.hipN = to(r.hipN);
      r.hipF = to(r.hipF);
    }
    // flat on her belly on the paddle board: her head up, her shins up behind her
    if (pose === 'sup') {
      const [, , upN, upF] = SUPS[f] || SUPS[8],
        hand = ([x, y], i) => {
          const [a, l] = SUPS[i] || SUPS[8];
          return [x + A * l * Math.cos(a), y - A * l * Math.sin(a)];
        },
        knee = o.hem + 4,
        shin = (up, x) => {
          const a = 0.75 + (up / 32) * 1.2;
          return [x - 24 * Math.sin(a), knee + 24 * Math.cos(a)];
        };
      r.shN = [cx + 9, sh + 3];
      r.shF = [cx + 2, sh];
      r.handN = hand(r.shN, f);
      r.handF = hand(r.shF, f < SUP_STROKE ? (f + 4) % SUP_STROKE : f);
      r.hipN = [cx + 7, thigh];
      r.hipF = [cx - 5, thigh];
      r.kneeN = [cx + 8, knee];
      r.kneeF = [cx - 3, knee];
      r.footN = shin(upN, r.kneeN[0]);
      r.footF = shin(upF, r.kneeF[0]);
      r.turn = 2.9;
      r.bent = r.armless = true;
      const px = cx + 2,
        py = o.neck - 6,
        a = 1.25,
        c = Math.cos(a),
        n = Math.sin(a);
      r.head = { px, py, a: -a, to: ([x, y]) => [px + (x - px) * c + (y - py) * n, py - (x - px) * n + (y - py) * c] };
    }
    // riding (Oscar: "thats not how you sit on a horse/unicorn ... her legs need to go down a bit"): astride, the near leg hanging
    // down the unicorn's side over her dress, the far one hidden on the other side, her hands forward on the mane
    if (pose === 'ride') {
      r.over = true;
      r.hipN = [cx + 4, o.hem - 10];
      r.footN = [cx + 13, o.hem - 12 + L * 0.92];
      r.hipF = [cx - 2, o.hem - 12];
      r.footF = [cx + 1, o.hem - 2];
      r.handN = ears ? [cx + 36, o.hem - 40] : [cx + 24, sh + A * 0.78];
      r.handF = ears ? [cx + 48, o.hem - 42] : [cx + 12, sh + A * 0.86];
    }
    // Carry the short spade low in one hand. For a scoop the far hand takes the T
    // and the near one slides down the shaft, lifting the load from underneath.
    if (pose === 'spade') r.handN = [cx + 25 + s * 3, sh + A * 0.88];
    if (spadeAngle[pose]) {
      const a = spadeAngle[pose];
      r.handF = [cx + A * 0.63, sh + A * 0.28];
      r.handN = [r.handF[0] + A * 0.68 * Math.sin(a), r.handF[1] + A * 0.68 * Math.cos(a)];
    }
    if (pose === 'hold') {
      r.handN = [cx + 13 + A * 0.95, sh + A * 0.3];
      r.handF = [cx + 2 + A * 1.05, sh + A * 0.42];
    }
    if (pose === 'pluk') {
      const [u, v] = plukAt(f),
        bend = 0.4 * u * (1 - v),
        c = Math.cos(bend),
        n = Math.sin(bend),
        px = cx,
        py = o.hem - 14,
        to = ([a, b]) => [px + (a - px) * c - (b - py) * n, py + (a - px) * n + (b - py) * c],
        mix = (a, b, d) => (a + (b - a) * u) * (1 - v) + d * v,
        // (an arm: from the shoulder, its angle from straight down as seen, and its length; her bow is taken off the angle,
        // for she is drawn upright and then turned)
        arm = ([x, y], a, l) => [x + Math.sin(a + bend) * l, y + Math.cos(a + bend) * l],
        hold = [14 + A * 1.05, A * 0.42];
      r.handN = arm(
        r.shN,
        mix(Math.atan2(7, A), 0.6, Math.atan2(0.95, 0.3)),
        mix(Math.hypot(7, A), A * 1.08, A * 0.996)
      );
      r.handF = arm(
        r.shF,
        mix(Math.atan2(-7, A), 0.6, Math.atan2(...hold)),
        mix(Math.hypot(7, A), A * 1.15, Math.hypot(...hold))
      );
      r.hinge = { px, py, bend, dip: 0, to };
      const near = to(r.handN),
        far = to(r.handF);
      r.at = { near, far: [(near[0] + far[0]) / 2 + 6, (near[1] + far[1]) / 2] };
      r.hipN = to(r.hipN);
      r.hipF = to(r.hipF);
    }
    // a robot with a bucket over his head (sandkids.js): both arms stiff and far out, to show past the bucket's wide rim
    // on her back in the hammock (hammock.js lays the card down): her legs together, her hands on her belly
    if (pose === 'lig' && view === 'side') {
      r.hipN = [cx + 3, thigh];
      r.hipF = [cx - 5, thigh];
      r.footN = [cx + 5, o.foot - 2];
      r.footF = [cx - 4, o.foot - 2];
      r.handN = [cx + 23, sh + A * 0.72];
      r.handF = [cx + 12, sh + A * 0.86];
    }
    // at the tumble bar (tumblebar.js, which turns her card about `R.bar`, where the bar is on her card):
    //   rekT0..3  hanging before it with bent arms, pulled up in steps until it is at her hips
    //   rekS0..2  leaning on it with straight arms, her legs a little back, down, a little forward
    //   rekF0..6  the same with her legs folded up towards her, further each time: rolling round it
    //   rekZ      sitting on it; rekZ1..3 her feet kicked out
    //   rekK0..2  hanging by her knees: her shins folded over it, her arms and hair falling past her head
    const rek = /^rek([TSFZK])(\d?)$/.exec(pose);
    if (rek) {
      const kind = rek[1],
        n = +rek[2] || 0,
        /** her two legs straight, turned forward from hanging down by `a` */
        legs = (a, apart = 0) => {
          const l = L + 22 * clamp01(Math.abs(a) / 1.2),
            hip = clamp01(a / 1.2),
            to = ([x, y], b) => [x + l * Math.sin(b), y + l * Math.cos(b)];
          r.turn = Math.PI / 2 - a;
          r.hipN = [cx + 6, thigh + 2 * hip];
          r.hipF = [cx - 3 + 2 * hip, thigh - 2 * hip];
          r.footN = to(r.hipN, a - apart);
          r.footF = to(r.hipF, a + apart);
          r.over = a > 1;
        };
      let bar = [cx + 17, o.hem - 20];
      if (kind === 'T') {
        const u = n / 3;
        bar = [cx + 34 - 17 * u, sh + 6 + (o.hem - 26 - sh) * u];
        legs([-0.35, 0.3, -0.2, 0.1][n], 0.12);
        r.elbowN = [cx + 14 + 6 * (1 - u) - 14 * u, sh + A * 0.75 * (1 - u * 0.4)];
        r.handN = bar;
        r.handF = [bar[0] + 4, bar[1] - 1];
      }
      if (kind === 'S' || kind === 'F') {
        legs(kind === 'F' ? n * 0.3 : [-0.3, 0, 0.3][n], kind === 'S' ? 0.1 : 0.04);
        r.handN = [bar[0] + 1, bar[1]];
        r.handF = [bar[0] + 4, bar[1] - 2];
        r.hairUp = kind === 'F' ? Math.min(1, n * 0.2) : 0;
      }
      if (kind === 'Z') {
        bar = [cx + 14, o.hem + 3];
        r.over = true;
        r.hipN = [cx + 6, o.hem - 7];
        r.hipF = [cx - 1, o.hem - 11];
        r.kneeN = [cx + 38, o.hem - 7];
        r.kneeF = [cx + 32, o.hem - 11];
        // (n: 1 the near foot kicked out before her, 2 the far one, 3 both drawn up; tickletoes.js)
        const kick = m => n === m || n === 3;
        r.footN = kick(1) ? [cx + 38 + L * 0.72, o.hem - 9 - L * 0.12] : [cx + 40, o.hem + L * 0.7];
        r.footF = kick(2) ? [cx + 32 + L * 0.72, o.hem - 14 - L * 0.12] : [cx + 33, o.hem + L * 0.62];
        r.handN = [cx + 17, o.hem - 8];
        r.handF = [cx - 4, o.hem - 8];
      }
      if (kind === 'K') {
        const knee = Math.min(o.foot - 4, o.hem + 22),
          w = (n - 1) * 7;
        bar = [cx - 7, knee - 9];
        r.over = true;
        r.hipN = [cx + 5, thigh];
        r.hipF = [cx - 1, thigh];
        r.kneeN = [cx + 5, knee];
        r.kneeF = [cx + 1, knee - 2];
        r.footN = [cx - 31, knee - 16];
        r.footF = [cx - 36, knee - 11];
        r.turn = 2.6;
        r.handN = [cx + 34 + A * 0.85 + w, sh - 26 - A * 0.9 + Math.abs(w) * 0.5];
        r.handF = [cx - 34 - A * 0.85 + w, sh - 24 - A * 0.8];
        r.hairUp = 1;
      }
      r.bar = bar;
      r.bent = true; // (what she carries in her hand is put away)
    }
    if (pose === 'stijf') {
      r.handN = [cx + 82, sh + 13];
      r.handF = [cx + 76, sh + 5];
    }
    // scratching her unicorn behind the ears (unipet.js): her near hand out on its head, to and fro
    if (pose === 'scratch') r.handN = [cx + 13 + A * (f % 2 ? 0.98 : 0.78), sh - A * (f % 2 ? 0.02 : 0.14)];
    // on her knees with her arms round her baby's neck (hatch.js, Oscar, 2026-12-24: the old hug, arms held out, "looks quite low
    // effort"): 'hugA' down on her knees, her arms open; 'hug1' and 'hug2' the hug, her cheek against its cheek, and a squeeze.
    // Her far arm is behind its neck: its card hides it, so it is not drawn
    if (HUGS[pose]) {
      const [bend, dip, reach] = HUGS[pose],
        px = cx - 4,
        py = o.hem - 14,
        // (Fenna's longer legs fold up further)
        down = dip + (L - 28) * 0.95,
        c = Math.cos(bend),
        n = Math.sin(bend),
        to = ([u, v]) => [px + (u - px) * c - (v - py) * n, py + down + (u - px) * n + (v - py) * c],
        floor = o.foot - 1;
      r.kneel = true;
      r.hinge = { px, py, bend, dip: down, to };
      r.hipN = [cx + 12, floor];
      r.footN = [cx - 24, floor + 1];
      r.hipF = [cx + 20, floor - 2];
      r.footF = [cx - 14, floor - 2];
      if (reach) {
        // (round the neck: out over its mane and down its far shoulder)
        r.elbowN = [cx + 13 + A * 0.62, sh - 1];
        r.handN = [cx + 13 + A * reach, sh + 7];
        r.around = true;
      } else {
        r.handN = [cx + 13 + A * 0.96, sh + A * 0.12];
        r.handF = [cx + 4 + A * 0.98, sh - A * 0.42];
      }
      r.at = { near: to(r.handN), far: to(r.handN) };
    }
    if (ARMS[pose]) {
      const [low, reach, tall] = ARMS[pose],
        bend = A > 40 ? tall : low,
        px = cx - 2,
        py = o.hem - 14,
        c = Math.cos(bend),
        n = Math.sin(bend),
        to = ([u, v]) => [px + (u - px) * c - (v - py) * n, py + (u - px) * n + (v - py) * c];
      r.hinge = { px, py, bend, dip: 0, to };
      r.bent = true;
      if (reach) {
        r.elbowN = [cx + 13 + A * 0.68, sh + 5];
        r.handN = [cx + 13 + A * reach, sh + 2];
        r.around = true;
      } else {
        r.handN = [cx + 13 + A * 0.96, sh + A * 0.1];
        r.handF = [cx + 4 + A * 0.98, sh - A * 0.3];
      }
      r.at = { near: to(r.handN), far: to(r.handN) };
    }
    if (SANDY[pose]) {
      const [bend, near, far] = SANDY[pose],
        px = cx - 4,
        py = o.hem - 14,
        down = 8 + (L - 28) * 0.95,
        c = Math.cos(bend),
        n = Math.sin(bend),
        to = ([u, v]) => [px + (u - px) * c - (v - py) * n, py + down + (u - px) * n + (v - py) * c],
        // (where her hand is to be, brought back to before she bent over)
        from = ([ahead, up]) => {
          const a = cx + ahead - px,
            b = o.foot - up - py - down;
          return [px + a * c + b * n, py - a * n + b * c];
        },
        floor = o.foot - 1;
      r.kneel = true;
      r.hinge = { px, py, bend, dip: down, to };
      r.hipN = [cx + 12, floor];
      r.footN = [cx - 24, floor + 1];
      r.hipF = [cx + 20, floor - 2];
      r.footF = [cx - 14, floor - 2];
      r.handN = from(near);
      r.handF = from(far);
      r.at = { near: to(r.handN), far: to(r.handF) };
      if (pose.startsWith('borstel')) r.armless = true;
    }
    if (pose === 'borstel') r.armless = true;
    // waiting for her turn: her two hands together before her tummy
    if (pose === 'wacht') {
      r.handN = [cx + 19, sh + A * 0.74];
      r.handF = [cx + 10, sh + A * 0.78];
      r.elbowN = [cx + 5, sh + A * 0.5];
      r.bent = true;
    }
    // "come and look!": her near arm out before her, its hand going out and curling back to her (wenk0, wenk1), and her other
    // arm pointing behind her at what there is to see (set-hol.js)
    if (pose === 'wenk0' || pose === 'wenk1') {
      const back = pose === 'wenk1';
      r.elbowN = [cx + 13 + A * 0.85, sh + A * 0.2];
      r.handN = back ? [cx + 13 + A * 1.1, sh - A * 0.72] : [cx + 13 + A * 1.6, sh - A * 0.25];
      r.handF = [cx - 12 - A * 1.05, sh - A * 0.05];
      r.bent = true;
    }
    // pointing at something up on a wall before her
    if (pose === 'wijs') {
      r.handN = [cx + 13 + A * 1.15, sh - A * 0.5];
      r.bent = true;
      r.finger = true;
    }
    // her finger on a spot of the drawing in the egg's cave (set-hol.js): 'reik' steep up, just past her face; 'reikm' and 'reikv' lower before her
    if (REACH[pose]) {
      const [c, n] = [Math.cos(REACH[pose]), Math.sin(REACH[pose])];
      // (Anna's short arm a little longer, or her hand is behind her head)
      const long = Math.max(A * 1.5, 62);
      r.handN = [cx + 13 + long * c, sh - long * n];
      r.bent = true;
      r.finger = true;
    }
    // jumping bales of straw (strawjump.js). 'bok' the leapfrog: her legs out before her, one each side, her hands down on the top bale;
    // 'sprong' the hop: one leg far ahead, the other behind, her arms up; 'duw' both hands flat against the pile;
    // 'trap0' to 'trap3' her legs kicking, on her tummy up on the pile or head first in the hay
    // up a ladder: 'klim0' .. 'klim7' are two rungs of it. The foot that stands stays on its rung while she goes up, the other
    // one reaches for the next; her hands on the rails the other way about. 'klimduw': at the top, both hands against what is up there
    const klim = /^klim(\d|duw)$/.exec(pose);
    if (klim) {
      const push = klim[1] === 'duw',
        u = push ? 3 : +klim[1] / 4,
        wave = q => (((q % 2) + 2) % 2 < 1 ? (((q % 2) + 2) % 2) - 0.5 : 1.5 - (((q % 2) + 2) % 2)) * KLIM.rung,
        n = wave(u),
        v = wave(u + 1),
        on = (x, dy) => x - KLIM.slant * dy;
      r.over = true;
      r.hipN = [cx + 5, o.hem - 8];
      r.hipF = [cx - 3, o.hem - 10];
      r.footN = [on(cx + 20, n), o.foot - 10 + n];
      r.footF = [on(cx + 20, v), o.foot - 12 + v];
      r.handN = push ? [cx + 13 + A * 1.05, sh - 2] : [on(cx + 46, v), sh - 8 + v * 0.9];
      r.handF = push ? [cx + 8 + A * 1.1, sh - 10] : [on(cx + 46, n), sh - 10 + n * 0.9];
    }
    // on a seesaw: 'wip0' (her end up) .. 'wip4' (her end down): astride, both hands on its handle wherever that is as the plank
    // tips (she leans half as far as the plank does); 'wipL': thrown up off it, still sitting, her arms in the air
    const wip = /^wip([0-4L])$/.exec(pose);
    if (wip) {
      const flies = wip[1] === 'L',
        q = flies ? 0 : (+wip[1] - 2) / 2,
        a = q * WIP.tip,
        hx = cx - 2 + WIP.at[0] * Math.cos(a) - WIP.at[1] * Math.sin(a),
        hy = o.hem + 10 - WIP.at[1] * Math.cos(a) - WIP.at[0] * Math.sin(a);
      r.over = true;
      r.hipN = [cx + 5, o.hem - 9];
      r.hipF = [cx - 1, o.hem - 11];
      r.footN = flies ? [cx + 24 + L * 0.6, o.hem + 6] : [cx + 21 - q * 5, o.hem - 8 + L * (0.86 + 0.1 * q)];
      r.footF = flies ? [cx + 14 + L * 0.6, o.hem + 12] : [cx + 13 - q * 5, o.hem - 8 + L * (0.84 + 0.1 * q)];
      r.handN = flies ? [cx + 13 + A * 1.2, sh - A * 0.85] : [hx, hy];
      r.handF = flies ? [cx - 12 - A * 1.3, sh - A * 0.7] : [hx + 3, hy - 3];
    }
    // down a slide, her legs along the chute, both arms in the air
    // ('glijv': where it levels out)
    if (pose === 'glij' || pose === 'glijv') {
      const l = L + 20,
        down = pose === 'glij' ? 0.45 : 0.05;
      r.toe = 1;
      r.hipN = [cx + 6, o.hem - 8];
      r.hipF = [cx, o.hem - 12];
      r.footN = [cx + 6 + l * 0.89, o.hem - 8 + l * down];
      r.footF = [cx + l * 0.89, o.hem - 12 + l * down];
      r.handN = [cx + 13 + A * 1.3, sh - A * 0.95];
      r.handF = [cx - 12 - A * 1.45, sh - A * 0.8];
    }
    if (pose === 'bok') {
      r.over = true;
      r.hipN = [cx + 6, o.hem - 8];
      r.hipF = [cx - 2, o.hem - 12];
      r.footN = [cx + 22 + L, o.hem + 14];
      r.footF = [cx + 28 + L, o.hem - 6];
      r.handN = [cx + 20, sh + A * 1.05];
      r.handF = [cx + 12, sh + A * 1.05];
    }
    if (pose === 'schop') {
      const [thighA, shinA, bend, near, far] = SCHOPS[f] || SCHOPS[0],
        l = (L + 16) / 2,
        px = cx,
        py = o.hem - 14,
        c = Math.cos(bend),
        n = Math.sin(bend),
        to = ([u, v]) => [px + (u - px) * c - (v - py) * n, py + (u - px) * n + (v - py) * c];
      r.hipN = [cx + 6, thigh];
      r.kneeN = [r.hipN[0] + l * Math.sin(thighA), thigh + l * Math.cos(thighA)];
      r.footN = [r.kneeN[0] + l * Math.sin(shinA), r.kneeN[1] + l * Math.cos(shinA)];
      // (her toe over the ground, not in it)
      r.footN[1] = Math.min(r.footN[1], o.foot - 2 - 9 * Math.abs(Math.sin(shinA)));
      r.turnN = Math.PI / 2 - shinA;
      r.hipF = [cx - 3, thigh];
      r.footF = [cx - 3, o.foot - 2];
      r.handN = [r.shN[0] + A * near[0], sh + A * near[1]];
      r.handF = [r.shF[0] + A * far[0], sh + A * far[1]];
      r.pony = [2, 5, -4, -7, -2][f];
      r.hinge = { px, py, bend, dip: 0, to };
      r.at = { near: to(r.handN), far: to(r.handF) };
    }
    if (pose === 'sprong') {
      r.footN = [cx + 14 + L * 0.9, o.hem + 6];
      r.footF = [cx - 16 - L * 0.9, o.hem + 4];
      r.handN = [cx + 13 + A * 0.85, sh - A * 0.55];
      r.handF = [cx - 12 - A * 0.7, sh - A * 0.35];
    }
    // at a bell's rope (fair-doors.js): both hands round it out before her, one over the other, so it hangs clear of her face
    if (pose === 'trek') {
      r.handN = [cx + 60, sh - A * 0.42];
      r.handF = [cx + 60, sh - A * 0.1];
      r.shF = [cx - 2, sh];
    }
    // on a liana: her feet on its knot, both hands round it before her, one over the other; she hangs back from it, so it never crosses her
    // face. 'liaanr': the near hand lets go and reaches out ahead,
    // past the liana: up, when she hangs back in a high swing
    if (pose === 'liaan' || pose === 'liaanr') {
      const on = y => [cx + LIAAN.at + (o.foot + 2 - y) * Math.tan(LIAAN.lean), y];
      r.over = true;
      r.hipN = [cx + 6, thigh + 2];
      r.hipF = [cx - 2, thigh];
      r.footN = [cx + LIAAN.at - 5, o.foot - 5];
      r.footF = [cx + LIAAN.at + 3, o.foot - 7];
      r.handF = on(sh + A * (pose === 'liaan' ? 0.1 : -0.3));
      r.handN = pose === 'liaan' ? on(sh - A * 0.35) : [cx + 30 + A * 1.3, sh + A * 0.12];
      r.shF = [cx - 2, sh];
    }
    if (/^wals/.test(pose)) {
      const y = o.foot - GRIP * 200,
        x = 200 * (GRIP_X[pose[4]] || GRIP_X.H)[o.foot === KID.anna.foot ? 'anna' : 'fenna'];
      if (pose === 'walsH') {
        r.handN = [100 + x, y];
        r.handF = [100 + x - 3, y - 5];
        r.shF = [cx, sh];
        r.grip = r.handN;
      } else if (pose === 'walsV') r.grip = r.handN = [100 + x, y];
      else if (pose === 'walsA') r.grip = r.handF = [100 - x, y];
      else {
        r.handN = [cx + 13 + A * 0.75, sh + A * 0.55];
        r.handF = [cx - 12 - A * 0.75, sh + A * 0.55];
      }
    }
    // ('duwh': the same, her hands a bit higher, for the smallest: they stay clear of her face)
    if (pose === 'duw' || pose === 'duwh') {
      const rise = pose === 'duwh' ? A * 0.3 : 0;
      r.footN = [cx + 12, o.foot - 2];
      r.footF = [cx - 24, o.foot - 3];
      r.handN = [cx + 13 + A * 1.05, sh + A * 0.05 - rise];
      r.handF = [cx + 8 + A * 1.05, sh - A * 0.1 - rise];
    }
    if (/^trap\d$/.test(pose)) {
      const k = [-1, -0.36, 0.36, 1][+pose[4]];
      r.handN = [cx + 13 + A * 0.75, sh - A * 0.8];
      r.handF = [cx + 4 + A * 0.75, sh - A * 0.75];
      r.footN = [cx + 8 + k * 17, o.foot - 4];
      r.footF = [cx - 8 - k * 17, o.foot - 4];
    }
    if (pose === 'up') {
      r.handN = [cx + 13 + A * 0.9, sh - A * 0.7];
      r.handF = [cx + 4 + A * 0.9, sh - A * 0.6];
    }
    if (racing) {
      // (stretched, one each way: they have to show beside a big head of hair)
      r.hairUp = racing;
      r.handN = [cx + 13 + A * 1.3, sh - A * 0.95];
      r.handF = [cx - 12 - A * 1.45, sh - A * 0.8];
    }
    if (wild) {
      r.hairUp = +wild[2] ? 0.85 : 0.6;
      r.yell = wild[1] !== 'duik';
      r.puff = !r.yell;
      if (wild[1] === 'gil') {
        const w = +wild[2] ? 3 : -3;
        r.handN = [cx + 13 + A * 1.28 + w, sh - A * 0.95];
        r.handF = [cx - 12 - A * 1.15 + w, sh - A * 1.05];
      }
    }
    if (pose === 'swim') {
      // the crawl: her card lies along the water (paper.js leans it), so 'up' is ahead and +x is down in the water
      const a = (f / WALK) * TAU,
        k = Math.sin(a * 2) * 9,
        L2 = A * 1.08;
      r.shN = [cx + 3, sh];
      r.shF = [cx - 5, sh];
      r.handN = [cx + 3 + Math.sin(a) * L2, sh - Math.cos(a) * L2];
      r.handF = [cx - 5 - Math.sin(a) * L2, sh + Math.cos(a) * L2];
      r.footN = [cx + 6 + k, o.foot - 2];
      r.footF = [cx - 6 - k, o.foot - 2];
    }
    // (lying along the water or diving through it, her head is up, looking where she goes: turned back about her neck)
    if (pose === 'swim' || diving) {
      const px = cx + 2,
        py = o.neck - 6,
        c = Math.cos(HEAD_UP),
        n = Math.sin(HEAD_UP);
      r.head = { px, py, to: ([x, y]) => [px + (x - px) * c + (y - py) * n, py - (x - px) * n + (y - py) * c] };
    }
    if (pose === 'dans') {
      const d = o.palm,
        y = o.foot - PALM_UP;
      r.shF = [cx - 2, sh];
      if (f === DANS.knees) {
        r.handN = [cx + 27, o.hem - 22];
        r.handF = [cx + 20, o.hem - 26];
      } else if (f === DANS.clap) {
        r.handN = [cx + 34, sh + A * 0.22];
        r.handF = [cx + 34, sh + A * 0.1];
      } else {
        // (her card's middle is at 100, not at `cx`)
        const x = 100 + d - (f === DANS.off ? 11 : 0);
        r.handN = [x, y + 3];
        r.handF = [x, y - 6];
        const w = f === DANS.wide ? 17 : f === DANS.close ? 3 : 8;
        r.footN = [cx + w, o.foot - 2];
        r.footF = [cx - w, o.foot - 2];
      }
    }
    // the floss seen from the side: the swing goes towards us and away, so what shows is one arm in front of her belly
    // and the other behind her back, changing over
    if (pose === 'floss') {
      const a = flossSwing(f);
      r.handN = [cx + 13 + a * A * 0.6, sh + A * 0.9];
      r.handF = [cx - 12 - a * A * 0.6, sh + A * 0.9];
    }
    // thinking hard (bubble.js, a cloud with "..."): her near hand under her chin, the elbow out in front; she looks up
    if (pose === 'think') {
      r.think = true;
      r.elbowN = [cx + 30, sh + A * 0.62];
      r.handN = [cx + 24, o.headY + o.head + 1];
    }
    return r;
  }
  const cx = 100,
    w0 = 16;
  const r = {
    cx,
    s,
    sh,
    thigh,
    k: s * 4,
    big: false,
    armsFront: false,
    legs: [
      [-9, Math.max(0, s) * 9],
      [9, Math.max(0, -s) * 9]
    ],
    shL: [cx - w0 - 2, sh],
    shR: [cx + w0 + 2, sh],
    handL: [cx - w0 - 9, sh + A - s * 5],
    handR: [cx + w0 + 9, sh + A + s * 5]
  };
  if (ABOARD.includes(pose)) {
    // (her knees towards us, her shins down)
    const l = o.foot - o.hem - 22,
      a = (f / ROEI) * TAU;
    // (from behind there is only the bench to see: her legs are on its other side)
    r.legs =
      view === 'back'
        ? []
        : [
            [-9, l],
            [9, l]
          ];
    r.armsFront = view === 'front';
    // (her two fists one behind the other on the oar, or in her lap)
    const row = pose === 'vaar',
      y = row ? sh + A * (0.56 - 0.12 * Math.sin(a)) : sh + A * 0.86;
    r.handL = [cx - 8, y];
    r.handR = [cx + 8, y + (row ? 3 : 0)];
  }
  // on the swing under the bough (toys.js), towards us: each fist round its own rope, SWING_ROPE from her middle
  if (pose === 'schom') {
    r.legs = [
      [-9, L * 0.45],
      [9, L * 0.45]
    ];
    r.big = view === 'front';
    r.handL = [cx - SWING_ROPE, sh - 10];
    r.handR = [cx + SWING_ROPE, sh - 10];
    r.armsFront = view === 'front';
  }
  if (pose === 'sit') {
    r.legs = [
      [-9, L * 0.45],
      [9, L * 0.45]
    ];
    r.big = view === 'front';
    r.handL = [cx - w0 - 5, sh + A * 0.9];
    r.handR = [cx + w0 + 5, sh + A * 0.9];
  }
  // (no oar! her two empty hands held out to us; 'leeg': on her feet)
  if (pose === 'roei' || pose === 'leeg') {
    r.handL = [cx - w0 - A * 0.92, sh + A * 0.22];
    r.handR = [cx + w0 + A * 0.92, sh + A * 0.22];
  }
  if (pose === 'spade') {
    const sign = view === 'front' ? 1 : -1;
    r[sign > 0 ? 'handR' : 'handL'] = [cx + sign * (w0 + 19), sh + A * 0.86];
  }
  // ('koud': cold, her arms crossed tight over her chest, each hand on the other arm)
  if (pose === 'koud') {
    r.handL = [cx + w0 - 1, sh + A * 0.42];
    r.handR = [cx - w0 + 1, sh + A * 0.32];
    r.armsFront = view === 'front';
    r.cold = true;
  }
  if (pose === 'hold') {
    r.handL = [cx - 9, sh + A * 0.62];
    r.handR = [cx + 9, sh + A * 0.62];
    r.armsFront = view === 'front';
    if (ears)
      for (const [q, a] of [
        ['L', -1],
        ['R', 1]
      ])
        r['hand' + q] = [cx + a * 21, o.hem - 40];
    if (flower && view === 'back') r.handL = [cx - w0 - A * 0.9, sh + A * 0.55];
  }
  if (/^wals/.test(pose)) {
    const y = o.foot - GRIP * 200,
      skirt = d => [cx + d * (w0 + 17), sh + A * 0.82];
    r.armsFront = view === 'front';
    if (pose === 'walsR' || pose === 'walsL') {
      const x = 200 * GRIP_X.R[o.foot === KID.anna.foot ? 'anna' : 'fenna'];
      r.handL = pose === 'walsL' ? [100 - x, y] : skirt(-1);
      r.handR = pose === 'walsR' ? [100 + x, y] : skirt(1);
      r.grip = pose === 'walsR' ? r.handR : r.handL;
    } else if (pose === 'walsT') {
      r.handL = [cx - w0 - A * 0.9, sh + A * 0.35];
      r.handR = [cx + w0 + A * 0.9, sh + A * 0.35];
    } else {
      // (down in her knees, her head a little to one side, her skirt held out)
      r.handL = skirt(-1);
      r.handR = skirt(1);
      r.dance = { hip: 0, shift: 0, dip: f ? 11 : 0, tilt: f ? 0.13 : 0 };
      r.legs = [
        [-11, 0],
        [11, 0]
      ];
    }
  }
  if (pose === 'pluk') {
    const [u, v] = plukAt(f),
      k = u * 0.3 + v * 0.7,
      to = (a, x) => [a[0] + (x - a[0]) * k, a[1] + (sh + A * 0.62 - a[1]) * k];
    r.handL = to(r.handL, cx - 9);
    r.handR = to(r.handR, cx + 9);
    r.armsFront = view === 'front' && k > 0.25;
  }
  // the crawl seen from the front or the back: one arm up out of the water, the other down, and round
  if (pose === 'swim') {
    const a = (f / WALK) * TAU;
    const u = Math.cos(a);
    r.handL = [cx - w0 - 14 - Math.max(0, u) * 16, sh - u * A * 1.1];
    r.handR = [cx + w0 + 14 + Math.max(0, -u) * 16, sh + u * A * 1.1];
  }
  // on the paddle board, from behind: her two hands in the water, one on each side
  if (pose === 'sup') {
    const [turn, , upN, upF] = SUPS[f] || SUPS[8],
      ahead = turn * 0.9;
    r.legs = [];
    // (her shins are up, her soles to us)
    r.soles = [
      [-11, upN * 0.45],
      [11, upF * 0.45]
    ];
    r.handL = [cx - w0 - A * 0.95, sh + A * (0.35 + 0.3 * ahead)];
    r.handR = [cx + w0 + A * 0.95, sh + A * (0.65 - 0.3 * ahead)];
  }
  if (pose === 'up') {
    r.handL = [cx - w0 - 2 - A, sh - A * 0.75];
    r.handR = [cx + w0 + 2 + A, sh - A * 0.75];
  }
  if (wild) {
    r.hairUp = +wild[2] ? 0.85 : 0.6;
    r.yell = wild[1] !== 'duik';
    r.puff = !r.yell;
    r.k = +wild[2] ? 7 : -7;
    if (wild[1] === 'gil') {
      const w = +wild[2] ? 4 : -4;
      r.armsFront = false;
      r.handL = [cx - w0 - A * 0.82 + w, sh - A * 1.02];
      r.handR = [cx + w0 + A * 0.82 + w, sh - A * 1.02];
    }
  }
  if (pose === 'dans') {
    const d = o.palm,
      y = o.foot - PALM_UP,
      joined = f >= DANS.joinR && f <= DANS.hoorayL,
      right = f === DANS.joinR || f === DANS.hoorayR,
      hooray = f === DANS.hoorayR || f === DANS.hoorayL,
      low = [w0 + A * 0.75, A * 0.62];
    r.handL = [cx - low[0], sh + low[1]];
    r.handR = [cx + low[0], sh + low[1]];
    if (joined) {
      r[right ? 'handR' : 'handL'] = [cx + (right ? d : -d), y];
      if (hooray) r[right ? 'handL' : 'handR'] = [cx + (right ? -1 : 1) * (w0 + A * 1.05), sh - A * 0.8];
    }
    if (hooray) r.yell = true;
    if (f === DANS.kneeL || f === DANS.kneeR) {
      r.legs = [
        [-10, f === DANS.kneeL ? L * 0.8 : 0],
        [10, f === DANS.kneeR ? L * 0.8 : 0]
      ];
      r.k = f === DANS.kneeL ? 5 : -5;
    } else if (f === DANS.stamp || hooray)
      r.legs = [
        [-14, 0],
        [14, 0]
      ];
  }
  // the floss from the front or the back: both arms straight and side by side, swung out past one hip; her hips to the other
  // side, her feet apart on the ground. `front` is the arm drawn over her dress: from the front the one crossing her belly,
  // from the back the one out on its own side (the other is behind her back). What keeps it from being stiff: her hips are
  // ahead of her arms, her shoulders and head go a little against her hips, she sinks into her knees at each side and comes up
  // in between, and her hair comes after
  if (pose === 'floss') {
    const a = flossSwing(f),
      h = flossSwing(f + 0.6),
      reach = [A * 1.2, A * 1.06],
      cross = a > 0 ? 'L' : 'R',
      t = a * 0.94;
    for (const q of ['L', 'R']) {
      const l = reach[q === cross ? 0 : 1];
      r['hand' + q] = [r['sh' + q][0] + Math.sin(t) * l, sh + Math.cos(t) * l];
    }
    r.front = a > 0 === (view !== 'back') ? 'L' : 'R';
    r.k = -flossSwing(f - 1) * 9;
    r.dance = { hip: -h * 19, shift: h * 5, dip: 1 + 5 * Math.abs(h), tilt: a * 0.1 };
    r.hip = r.dance.hip;
    r.legs = [
      [-15, 0],
      [15, 0]
    ];
  }
  // the wooden-leg dance with Captain Ko (pegjig.js), seen from the front. 'houtR': her wooden leg kicked out sideways, 'houtL' the
  // other leg, 'houtH' the wooden one as high as it goes, both arms up: the breath before the great stamp. (From behind the
  // wooden leg is on the other side, as in the walk)
  const kick = /^hout([RLH])$/.exec(pose);
  if (kick) {
    const wood = kick[1] !== 'L',
      right = wood === (view === 'front'),
      d = right ? 1 : -1,
      high = kick[1] === 'H' ? 24 : 4;
    r.legs = [
      [right ? -5 : -9, 0],
      [right ? 9 : 5, 0]
    ];
    r.kick = { i: right ? 1 : 0, top: [cx + d * 22, thigh], foot: [cx + d * 60, thigh - high] };
    const hi = [w0 + 2 + A * 0.95, -A * 0.7],
      lo = [w0 + 2 + A * 0.95, A * 0.45],
      [a, b] = kick[1] === 'H' ? [hi, hi] : right ? [hi, lo] : [lo, hi];
    r.handL = [cx - a[0], sh + a[1]];
    r.handR = [cx + b[0], sh + b[1]];
    r.k = right ? -5 : 5;
  }
  // flat on her tummy in the sand after a big jump (swingjokes.js lays the card down): arms and legs out; 1 and 2: wriggling
  if (pose === 'plat') {
    const w = [0, 7, -7][f] || 0;
    r.dance = { hip: 0, shift: 0, dip: 0, tilt: 0 };
    r.legs = [
      [-33 + w, 0],
      [33 + w, 0]
    ];
    r.handL = [cx - w0 - A * 1.12, sh - A * 0.5 + w];
    r.handR = [cx + w0 + A * 1.12, sh - A * 0.38 - w];
  }
  // kicking a ball away from us or towards us (`sole`: her foot towards us, over her dress)
  if (pose === 'schop') {
    const back = view === 'back',
      out = [0.3, 0.8, 0.75, 0.95, 0.4][f],
      up = [0.85, 0.45, 0.5, 0.15, 0.8][f],
      lift = (back ? [8, L * 0.75, 7, L * 0.7, 5] : [5, L * 0.6, 0, L * 0.75, 3])[f];
    r.legs = [
      [-8, 0],
      [10, lift]
    ];
    if (f === (back ? SCHOP.high : SCHOP.through)) r.sole = [cx + (back ? 11 : 13), o.foot - 2 - lift];
    r.handL = [cx - w0 - 4 - A * out, sh + A * up];
    r.handR = [cx + w0 + 4 + A * out * 0.8, sh + A * Math.min(1, up + 0.2)];
    r.k = [2, 5, -3, -6, -2][f];
  }
  // counting at hide and seek, seen from the front: her elbows out, a hand over each eye
  if (pose === 'hide' && view === 'front') r.hide = true;
  if (pose === 'think') {
    r.think = true;
    r.elbowR = [cx + w0 + 12, sh + A * 0.6];
    r.handR = [cx + 10, o.headY + o.head + 1];
  }
  return r;
}
/** what is drawn on her head goes with it when it is turned (`head`: swimming, she looks up) */
function onHead(g, R, draw) {
  if (!R.head) return draw();
  g.save();
  const { px, py, at = [px, py], a = -HEAD_UP } = R.head;
  g.translate(...at);
  g.rotate(a);
  g.translate(-px, -py);
  draw();
  g.restore();
}
/** points on her card (drawing units, y down): `hand` holds a thread or a toy, `hold` is between her two hands,
 *  `top` is the top of her head, `seat` is where she sits */
export function kidPoints(who, view = 'side', pose = 'stand', f = 0) {
  const o = KID[who],
    r = rig(o, view, pose, f),
    top = [r.cx + (view === 'side' ? 4 : 0), o.headY - o.head - 8],
    seat = [r.cx, o.hem + 6];
  // (rowing: her two fists, for what closes them round the oar, boat.js; from behind her back hides them)
  if (pose === 'vaar') {
    const fists = view === 'side' ? [r.handN, r.handF] : view === 'front' ? [r.handL, r.handR] : [];
    return {
      hand: fists[0] || r.handL,
      hold: view === 'side' ? r.handN : [r.cx, (r.handL[1] + r.handR[1]) / 2],
      top,
      seat,
      fists
    };
  }
  if (r.grip) return { hand: r.grip, hold: r.grip, top, seat };
  if (r.bar) return { hand: r.handN, hold: r.bar, top, seat, bar: r.bar, foot: r.footN };
  if (pose === 'spade') {
    const hand = view === 'side' ? r.handN : view === 'front' ? r.handR : r.handL;
    return { hand, hold: hand, top, seat };
  }
  if (r.hinge) return { hand: r.at.near, hold: r.at.far, top: r.hinge.to(top), seat, shoulder: r.shN && r.hinge.to(r.shN) };
  if (r.head) top.splice(0, 2, ...r.head.to(top));
  if (view === 'side' && spadeAngle[pose]) return { hand: r.handN, hold: r.handF, top, seat };
  if (view === 'side')
    return { hand: r.handN, hold: [(r.handN[0] + r.handF[0]) / 2 + 6, (r.handN[1] + r.handF[1]) / 2], top, seat, shoulder: r.shN };
  const hand = view === 'front' ? r.handR : r.handL;
  return { hand, hold: [r.cx, (r.handL[1] + r.handR[1]) / 2], top, seat };
}

/* ---------- pieces every view shares ---------- */
const shoe = (g, col, [x, y], rx, toe, turn = null) => {
  if (turn === null) return piece(g, col, toe ? E(x + 5, y - 3, 7.5, rx) : E(x + 5, y + 6, rx, 7.5));
  // (lying back: turned about her ankle with her leg)
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  g.translate(-x, -y);
  piece(g, col, E(x + 5, y - 3, 7.5, rx));
  g.restore();
};
/** her foot without its shoe (swingjokes.js): a striped sock. `up` as in `shoe`: her toes up */
const sock = (g, o, [x, y], toe, turn = null) => {
  g.save();
  if (turn !== null) {
    g.translate(x, y);
    g.rotate(turn);
    g.translate(-x, -y);
  }
  const up = toe || turn !== null;
  piece(g, '#FCF8F1', up ? E(x + 4, y - 3, 6.8, 10.5) : E(x + 4, y + 5, 10.5, 6.8));
  ink(g, o.shoe2, up ? E(x + 4, y - 11, 5, 3) : E(x + 12, y + 5, 3, 5));
  g.restore();
};
/** the dress, a little A, with a band at the hem; a bought dress is another colour, the rainbow one is six strips */
function dress(g, o, cx, wear, view = 'front') {
  const back = view === 'back';
  cloth(g, o, cx, wear, view);
  if (wear.dress === 'piraat' && !back) pirateCoat(g, o, cx);
  if (wear.dress === 'papierjurk') paperRibbon(g, cx, waistOf(o) - (o.boy ? 2 : 14), o.boy ? 20 : 21, view);
  DRESSED[wear.dress]?.over(g, o, cx, view, waistOf(o));
  if (wear.dress === 'tuinbroek') dungarees(g, o, cx, view, waistOf(o) + 4, o.boy ? null : o.hem - 14);
}
/** the pirate's coat stands open over a striped shirt, with a belt and a gold buckle (over a dress and over a boy's shirt) */
function pirateCoat(g, o, cx) {
  const y = waistOf(o),
    x0 = o.neck - 1,
    open = P([
      [cx - 9, x0],
      [cx + 9, x0],
      [cx + 12, y],
      [cx - 12, y]
    ]);
  piece(g, '#FFF9ED', open, 0.3);
  if (g.colour) {
    g.save();
    g.beginPath();
    open(g);
    g.clip();
    for (let q = x0 + 9; q < y; q += 10) ink(g, '#D63343', C(cx - 20, q, cx + 20, q, 2.4));
    g.restore();
  }
  piece(g, '#6E4126', C(cx - 19, y, cx + 19, y, 4.5), 0.5);
  piece(g, GOLD, C(cx - 3, y, cx + 3, y, 6.5), 0.4);
}
/** the pirate's wooden leg, instead of the leg from `a` (the hip) to `b` (the foot): her knee in a cuff, a peg below it */
function pegLeg(g, o, a, b, skin, far = false) {
  const n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
    len = Math.min(n * 0.6, 24),
    at = d => [b[0] + ((a[0] - b[0]) * d) / n, b[1] + ((a[1] - b[1]) * d) / n],
    end = at(-6);
  piece(g, skin, C(...a, ...at(len), 8));
  piece(g, far ? '#8D6A48' : '#B57E50', C(...at(len), ...end, 7, 4));
  piece(g, far ? '#5A3D2A' : '#6E4126', C(...at(len + 2), ...at(len - 3), 9.5), 0.4);
}
/** the pirate's eyepatch over the eye at (x, y), its band up under the hat on both sides */
function patch(g, x, y, from, to) {
  line(g, '#2E3350', 2.6, [from, [x, y - 4], to]);
  piece(g, '#2E3350', E(x, y, 9, 9.5), 0.5);
}
function cloth(g, o, cx, wear, view) {
  if (o.boy && !ones(wear)) {
    shirt(g, o, cx, wear);
    return;
  }
  const on = ones(wear);
  if (on) {
    // the onesie: a rounded suit with a pale belly and three heart buttons
    const w1 = 24 + (o.hem - o.neck) * 0.04,
      body = S([
        [cx - 16, o.neck - 4],
        [cx + 16, o.neck - 4],
        [cx + 19, o.neck + 10],
        [cx + w1, o.hem - 8],
        [cx + w1 - 4, o.hem + 8],
        [cx, o.hem + 12],
        [cx - w1 + 4, o.hem + 8],
        [cx - w1, o.hem - 8],
        [cx - 19, o.neck + 10]
      ]);
    piece(g, on.c, body);
    if (on.kind === 'dragon') {
      if (view !== 'back') tummy(g, body, cx, o.neck, o.hem, view === 'side');
      return;
    }
    if (on.own) return on.own.belly(g, cx, o.neck, o.hem, view);
    if (on.kind === 'lion') return lionTummy(g, cx, o.neck, o.hem, view);
    if (ownPieces(on)) return suitPrint(g, body, on, cx, o.neck, o.hem);
    ink(g, on.belly, E(cx, (o.neck + o.hem) / 2 + 6, 11, (o.hem - o.neck) * 0.3));
    for (let k = 0; k < 3; k++) ink(g, on.btn, E(cx, o.neck + 10 + k * 13, 2.6, 2.6));
    return;
  }
  const w0 = 16,
    w1 = 29 + (o.hem - o.neck) * 0.07,
    d = DRESS[wear.dress],
    rainbow = wear.dress === 'jurkregenboog';
  const body = S([
    [cx - w0, o.neck - 4],
    [cx + w0, o.neck - 4],
    [cx + w0 + 3, o.neck + 10],
    [cx + w1, o.hem - 2],
    [cx + w1 - 2, o.hem + 4],
    [cx, o.hem + 8],
    [cx - w1 + 2, o.hem + 4],
    [cx - w1, o.hem - 2],
    [cx - w0 - 3, o.neck + 10]
  ]);
  piece(g, rainbow ? RAINBOW[0] : d ? d[0] : o.dress, body);
  print(g, body, wear.dress, cx, o.neck, o.hem - 9);
  if (wear.dress === 'kerstpak') {
    const y = o.hem - 15;
    piece(g, '#FFF9ED', C(cx, o.neck, cx, y, 4));
    piece(g, '#483039', C(cx - 22, y, cx + 22, y, 5));
    piece(g, '#FFC64A', C(cx - 4, y, cx + 4, y, 6));
  }
  if (rainbow) {
    if (g.colour) {
      g.save();
      g.beginPath();
      body(g);
      g.clip();
      const top = o.neck - 6,
        h = (o.hem + 10 - top) / 6;
      RAINBOW.forEach((c, i) => {
        g.fillStyle = c;
        g.fillRect(cx - 60, top + i * h, 120, h + 1);
        if (i) {
          g.fillStyle = 'rgba(90,60,70,.16)';
          g.fillRect(cx - 60, top + i * h, 120, 1.2);
        }
      });
      g.restore();
    }
  } else if (wear.dress !== 'papierjurk')
    piece(
      g,
      d ? d[1] : o.dress2,
      S([
        [cx - w1 + 3, o.hem - 9],
        [cx + w1 - 3, o.hem - 9],
        [cx + w1, o.hem - 1],
        [cx + w1 - 2, o.hem + 4],
        [cx, o.hem + 8],
        [cx - w1 + 2, o.hem + 4],
        [cx - w1, o.hem - 1]
      ]),
      0.6
    );
}
/* a boy: a T-shirt down to his waist and blue shorts below it (the seat here, the legs of the shorts go with his legs: shortLeg).
   A dress bought at the stall colours his shirt instead */
const SHORTS = ['#5B79B5', '#47609A'];
const waistOf = o => Math.round(o.neck + (o.hem - o.neck) * 0.56);
const shirtCol = (o, wear) =>
  wear.dress === 'tuinbroek' ? SHIRT : wear.dress === 'jurkregenboog' ? RAINBOW[0] : DRESS[wear.dress] ? DRESS[wear.dress][0] : o.dress;
function shirt(g, o, cx, wear) {
  const w0 = 16,
    wy = waistOf(o),
    d = DRESS[wear.dress],
    rainbow = wear.dress === 'jurkregenboog';
  piece(
    g,
    SHORTS[0],
    S([
      [cx - w0 - 3, wy - 8],
      [cx + w0 + 3, wy - 8],
      [cx + w0 + 6, o.hem - 5],
      [cx + w0 - 2, o.hem - 2],
      [cx - w0 + 2, o.hem - 2],
      [cx - w0 - 6, o.hem - 5]
    ]),
    0.6
  );
  const body = S([
    [cx - w0, o.neck - 4],
    [cx + w0, o.neck - 4],
    [cx + w0 + 3, o.neck + 10],
    [cx + w0 + 6, wy + 2],
    [cx, wy + 6],
    [cx - w0 - 6, wy + 2],
    [cx - w0 - 3, o.neck + 10]
  ]);
  piece(g, shirtCol(o, wear), body);
  print(g, body, wear.dress, cx, o.neck, wy - 4);
  if (rainbow) {
    if (g.colour) {
      g.save();
      g.beginPath();
      body(g);
      g.clip();
      const top = o.neck - 6,
        h = (wy + 8 - top) / 6;
      RAINBOW.forEach((c, i) => {
        g.fillStyle = c;
        g.fillRect(cx - 60, top + i * h, 120, h + 1);
      });
      g.restore();
    }
  } else
    ink(
      g,
      d ? d[1] : o.dress2,
      S([
        [cx - w0 - 6, wy - 4],
        [cx + w0 + 6, wy - 4],
        [cx + w0 + 6, wy + 2],
        [cx, wy + 6],
        [cx - w0 - 6, wy + 2]
      ])
    );
}
const along = ([x1, y1], [x2, y2], d) => {
  const l = Math.hypot(x2 - x1, y2 - y1) || 1,
    k = Math.min(1, d / l);
  return [x1 + (x2 - x1) * k, y1 + (y2 - y1) * k];
};
/** the leg of his shorts over the top of a leg (hip to foot); his short sleeve over the top of an arm */
const shortLeg = (g, hip, foot, shade) =>
  piece(g, SHORTS[shade ? 1 : 0], C(...hip, ...along(hip, foot, 12), 10.5, 10), 0.5);
const sleeve = (g, col, sh, hand) => piece(g, col, C(...sh, ...along(sh, hand, 13), 8.6, 8), 0.5);
const dress2 = (o, wear) =>
  ones(wear)
    ? ones(wear).c2
    : wear.dress === 'jurkregenboog'
      ? RAINBOW[5]
      : wear.dress === 'tuinbroek' && o.boy
        ? '#B9443E'
      : DRESS[wear.dress]
        ? DRESS[wear.dress][1]
        : o.dress2;
const collar = (g, o, cx) =>
  piece(
    g,
    o.collar,
    S([
      [cx - 16, o.neck - 6],
      [cx + 16, o.neck - 6],
      [cx + 10, o.neck + 6],
      [cx, o.neck + 3],
      [cx - 10, o.neck + 6]
    ]),
    0.6
  );
/** an eye: open, a dot with a glint; shut, a little arc */
function eyeAt(g, x, y, r, eyes) {
  // ('up': looking up, thinking: the dot a little higher)
  if (eyes === 'up' || eyes === 'confused') y -= r * 0.45;
  if (eyes === 'sad') y += r * 0.12;
  if (eyes !== 'shut') {
    ink(g, '#33262e', E(x, y, r * 0.86, r * 1.08));
    ink(g, '#fff', E(x + r * 0.3, y - r * 0.4, r * 0.32, r * 0.32));
    return;
  }
  if (g.colour) {
    g.save();
    g.strokeStyle = '#33262e';
    g.lineWidth = 2.4;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(x, y - r * 0.5, r * 1.05, 0.2 * Math.PI, 0.8 * Math.PI);
    g.stroke();
    g.restore();
  }
}
/** how she feels when it is not simply glad (`mood`: 'sad' or 'confused', drawKid): two brows over her eyes and another mouth.
 *  Dark and thick, or nothing of it shows at the size she has in the game. `l` and `r` her eyes, `m` her mouth, `brows`: over which
 *  eyes there is one (not over a patch) */
function moody(g, mood, l, r, m, col, brows = [true, true]) {
  if (!g.colour) return;
  const stroke = (c, w, draw) => {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    draw();
    g.stroke();
  };
  g.save();
  g.lineCap = g.lineJoin = 'round';
  const sad = mood === 'sad',
    // (sad: the inner ends up, the outer ones down. Confused: one low, its inner end never down (that is cross), the other high up in an arch)
    brow = ([x, y], s) =>
      // (sad only a little: thinner, hardly slanting. Steep ones over a deep mouth made her look heartbroken)
      stroke('#33262e', sad ? 2.7 : 3.4, () => {
        if (sad) {
          g.moveTo(x + s * 7, y - 11);
          g.quadraticCurveTo(x + s * 1, y - 13.5, x - s * 5.5, y - 14.8);
        } else if (s < 0) {
          g.moveTo(x - 7, y - 8.5);
          g.quadraticCurveTo(x, y - 13, x + 7, y - 11.5);
        } else {
          g.moveTo(x - 7, y - 14);
          g.quadraticCurveTo(x + 1, y - 21, x + 8, y - 14);
        }
      });
  if (brows[0]) brow(l, -1);
  if (brows[1]) brow(r, 1);
  const [x, y] = m;
  stroke(col || '#8a3d4c', 3.4, () => {
    if (sad) g.arc(x, y + 9.5, 10, Math.PI * 1.32, Math.PI * 1.68);
    else {
      g.moveTo(x - 7, y + 2.5);
      g.quadraticCurveTo(x - 3.5, y - 2, x, y + 1);
      g.quadraticCurveTo(x + 3.5, y + 4, x + 7, y - 0.5);
    }
  });
  g.restore();
}
/** her head goes along with it: sad it hangs a little, confused it is on one side */
const MOOD_TIP = { sad: 0.05, confused: -0.12 };
/** her mouth wide open, laughing and screaming at once (on the roller coaster): a dark half moon with her tongue in it */
function yell(g, x, y, w) {
  ink(
    g,
    '#7d2a3c',
    S([
      [x - w, y - 1],
      [x - w * 0.5, y - 3],
      [x + w * 0.5, y - 3],
      [x + w, y - 1],
      [x + w * 0.82, y + w * 0.75],
      [x, y + w * 1.3],
      [x - w * 0.82, y + w * 0.75]
    ])
  );
  ink(g, '#ee8a94', E(x, y + w * 0.82, w * 0.5, w * 0.34));
}
/** she holds her breath (on the roller coaster, under water): both cheeks round as balls, and a tiny shut mouth between them */
function puffed(g, o, cheeks, x, y) {
  for (const [cx, cy, r] of cheeks) {
    // (only shaded below: a ring round them reads as a pair of glasses)
    ink(g, 'rgba(150,80,60,.22)', E(cx, cy + 2.2, r * 0.94, r * 0.9));
    ink(g, o.skin, E(cx, cy, r, r * 0.94));
    ink(g, 'rgba(240,120,135,.38)', E(cx, cy + 1, r * 0.8, r * 0.7));
  }
  ink(g, '#8a3d4c', E(x, y, 3.2, 2.4));
}
/** "hmm": a small shut mouth pushed to one side, thinking (her pose 'think') */
function hmm(g, x, y, col = '#8a3d4c') {
  if (!g.colour) return;
  g.save();
  g.strokeStyle = col;
  g.lineWidth = 2.6;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x - 4, y + 1.5);
  g.lineTo(x + 1, y);
  g.lineTo(x + 6, y + 1);
  g.stroke();
  g.restore();
}
/** her arm bent up, her hand under her chin (drawn over her face, with a darker rim so the hand shows on it) */
function chinArm(g, sk, sk2, sh, el, hand) {
  piece(g, sk, U(C(...sh, ...el, 6.5, 7), C(...el, ...hand, 7, 6.5)));
  piece(g, sk2, E(hand[0], hand[1], 8.5, 7.5));
  piece(g, sk, E(hand[0], hand[1] - 0.5, 7, 6), 0.4);
}
/** chocolate all round her mouth, below her eyes (`wear.baard`): she ate a sweet with chocolate on it */
export function chocBeard(g, x, y, w) {
  ink(
    g,
    '#8f5a43',
    U(
      E(x, y, w, 7.5),
      E(x - w * 0.5, y + 5, w * 0.36, 6),
      E(x + w * 0.05, y + 7, w * 0.32, 6),
      E(x + w * 0.55, y + 4, w * 0.34, 6)
    )
  );
}
function smile(g, x, y, a0, a1, col = '#8a3d4c') {
  if (g.colour) {
    g.save();
    g.strokeStyle = col;
    g.lineWidth = 2.6;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(x, y, 6, a0, a1);
    g.stroke();
    g.restore();
  }
}

/* ---------- things to wear ---------- */
/** the cuddly rabbit, held by its ears at (x, y) and dangling */
function rabbit(g, x, y) {
  piece(g, '#F6F0FA', U(E(x - 4, y + 2, 4.2, 11, -0.25), E(x + 4, y + 2, 4.2, 11, 0.25)), 0.6);
  ink(g, '#D9BFEA', U(E(x - 4, y + 2, 1.8, 7, -0.25), E(x + 4, y + 2, 1.8, 7, 0.25)));
  piece(g, '#F6F0FA', U(E(x, y + 31, 9, 11), E(x - 5, y + 41, 4.5, 3.2), E(x + 5, y + 41, 4.5, 3.2)), 0.6);
  piece(g, '#F6F0FA', E(x, y + 17, 10.5, 9.5), 0.7);
  ink(g, '#33262e', U(E(x - 4, y + 16, 1.5, 1.8), E(x + 4, y + 16, 1.5, 1.8)));
  ink(g, '#F08FB0', E(x, y + 20.5, 1.9, 1.4));
}
/** a string of beads through `pts`, pearl and pink in turn, a gold one in the middle */
function beads(g, pts) {
  pts.forEach(([x, y], i) => {
    const mid = i === (pts.length - 1) / 2;
    piece(g, mid ? GOLD : i % 2 ? '#F58DB9' : PEARL, E(x, y, mid ? 4.6 : 3.5, mid ? 4.6 : 3.5), 0.45);
  });
}
/** fairy wings: a big and a small lobe, pearl paper on lilac; `d` is 1 for the wing on the right, -1 for the left;
 *  `far`: the wing on her far side seen from the side, in the shade */
function wing(g, x, y, d, k = 1, far = false, cols = WINGS.vleugels) {
  const m = pts => S(pts.map(([px, py]) => [x + px * d * k, y + py])),
    [WING, WING2] = far ? cols.slice(2) : cols;
  piece(
    g,
    WING2,
    m([
      [-4, 0],
      [22, -48],
      [64, -46],
      [62, -6],
      [28, 12]
    ]),
    0.7
  );
  piece(
    g,
    WING,
    m([
      [-2, -2],
      [24, -40],
      [54, -38],
      [52, -8],
      [26, 6]
    ]),
    0.5
  );
  piece(
    g,
    WING2,
    m([
      [-2, 6],
      [42, 6],
      [54, 40],
      [22, 46]
    ]),
    0.7
  );
  piece(
    g,
    WING,
    m([
      [0, 9],
      [36, 11],
      [44, 34],
      [22, 38]
    ]),
    0.5
  );
  if (cols === WINGS.vlinder) {
    const at = (px, py, r) => E(x + px * d * k, y + py, r, r);
    ink(g, '#F2994B', U(at(36, -24, 7.5), at(28, 22, 5.5)));
    ink(g, '#FFFDF6', U(at(36, -24, 3.2), at(28, 22, 2.4), at(48, -14, 2), at(20, -12, 2)));
  }
}
/** her cape from her shoulders to just past her hem (from the front its inside shows behind her, from behind it covers her dress) */
const capeShape = (o, cx, y, w = 41) =>
  S([
    [cx - 17, y],
    [cx + 17, y],
    [cx + w - 11, (y + o.hem) / 2],
    [cx + w, o.hem + 3],
    [cx, o.hem + 10],
    [cx - w, o.hem + 3],
    [cx - w + 11, (y + o.hem) / 2]
  ]);
/** a striped scarf round her neck at (x, y): w is half the band, `end` how far in front of the middle its loose end hangs (0: none, seen from behind) */
const SCARF = ['#5B8FD0', '#FFFDF6'];
function scarf(g, x, y, w, end) {
  const [A, B] = SCARF;
  if (end) {
    piece(g, A, C(x + end, y + 3, x + end + 2, y + 25, 5.2, 5.6), 0.6);
    ink(
      g,
      B,
      U(C(x + end - 3.5, y + 13, x + end + 5, y + 13, 1.5), C(x + end - 3.5, y + 21, x + end + 5.5, y + 21, 1.5))
    );
  }
  piece(g, A, C(x - w, y, x + w, y, 6), 0.6);
  for (let k = -1; k <= 1; k++) ink(g, B, C(x + k * w * 0.62 - 1, y - 4.5, x + k * w * 0.62 + 1, y + 4.5, 1.5));
}
/** a teddy bear held by one paw */
function teddy(g, x, y) {
  const A = '#C08A5A',
    B = '#F1D9B8';
  piece(g, A, C(x - 1, y + 1, x - 4, y + 24, 3.8), 0.5);
  piece(
    g,
    A,
    U(E(x, y + 33, 9.5, 11), E(x - 6, y + 43, 4.6, 3.4), E(x + 6, y + 43, 4.6, 3.4), E(x + 9, y + 29, 3.6, 5, -0.5)),
    0.6
  );
  ink(g, B, E(x, y + 35, 5, 6));
  piece(g, A, U(E(x - 8, y + 9, 4.2, 4.2), E(x + 8, y + 9, 4.2, 4.2), E(x, y + 17, 10.5, 9.5)), 0.7);
  ink(g, B, E(x, y + 20.5, 4.6, 3.6));
  ink(g, '#33262e', U(E(x - 4, y + 15, 1.5, 1.8), E(x + 4, y + 15, 1.5, 1.8), E(x, y + 19.3, 1.7, 1.2)));
}
/** a magic wand in her fist: a gold star on a lilac stick, two sparks beside it */
function wand(g, x, y) {
  piece(g, '#BBA6EA', C(x - 2, y + 7, x + 3, y - 27, 2.2), 0.5);
  piece(g, '#F7D04A', star5(x + 4, y - 34, 11.5, 0.15), 0.8);
  ink(g, '#FFF6C9', star5(x + 4, y - 34, 5, 0.15));
  ink(g, '#F58DB9', U(E(x - 9, y - 26, 2, 2), E(x + 17, y - 22, 1.7, 1.7)));
}
/** what hangs from or stands in her hand (the balloon is its own card on a thread) */
function held(g, id, x, y) {
  if (id === 'knuffel') rabbit(g, x, y);
  else if (id === 'beer') teddy(g, x, y);
  else if (id === 'toverstaf') wand(g, x, y - 3);
}
/** what she has on her head: a big red bow with dots, a wreath of flowers, a red sun hat, a crown, the postman's cap, a
 *  party hat, a woolly hat with a bobble, cat ears on a band, a witch's hat.
 *  (hx, hy) is the middle of her head, r its size, `side` when seen from the side */
function headwear(g, kind, hx, hy, r, side) {
  if (HATS[kind]) return HATS[kind](g, hx, hy, r, side);
  if (kind === 'taarthoed') return cakeHat(g, hx, hy, r, side);
  if (kind === 'strohoed') return strawHat(g, hx, hy, r, side);
  if (kind === 'kerstmuts') {
    const y = hy - r * 0.68;
    piece(
      g,
      '#D63343',
      S([
        [hx - r, y],
        [hx - r * 0.75, y - 22],
        [hx - 6, y - 35],
        [hx + 20, y - 29],
        [hx + r + 5, y - 3],
        [hx + r, y + 3]
      ])
    );
    piece(g, '#FFF9ED', C(hx - r, y, hx + r, y, 8));
    piece(g, '#FFF9ED', E(hx + r + 5, y + 5, 10, 10));
  }
  if (kind === 'strik') {
    const by = hy - r - 4;
    piece(g, RED, U(E(hx - 14, by - 2, 15, 10, 0.4), E(hx + 14, by - 2, 15, 10, -0.4)), 0.8);
    ink(
      g,
      '#fff',
      U(
        E(hx - 18, by - 5, 2.2, 2.2),
        E(hx - 11, by + 2, 2.2, 2.2),
        E(hx + 18, by - 5, 2.2, 2.2),
        E(hx + 11, by + 2, 2.2, 2.2)
      )
    );
    piece(g, RED2, E(hx, by, 6.5, 7), 0.9);
  }
  if (kind === 'krans') {
    const n = 7,
      at = i => {
        const t = i / (n - 1),
          u = t * 2 - 1;
        return [hx + u * (r + (side ? 3 : 1)) + (side ? 2 : 0), hy - r * 0.86 + u * u * r * 0.46];
      };
    for (let i = 0; i < n - 1; i++) {
      const [x1, y1] = at(i),
        [x2, y2] = at(i + 1);
      piece(g, LEAF, E((x1 + x2) / 2, (y1 + y2) / 2 + 1, 7, 3.6, Math.atan2(y2 - y1, x2 - x1)), 0.4);
    }
    for (let i = 0; i < n; i++) {
      const [x, y] = at(i),
        c = ['#F58DB9', '#F7D04A', PEARL][i % 3];
      piece(g, c, E(x, y, 6.4, 6.4), 0.6);
      ink(g, c === '#F7D04A' ? '#F2994B' : '#F7D04A', E(x, y, 2.4, 2.4));
    }
  }
  if (kind === 'hoed') {
    piece(g, RED, E(hx, hy - r * 0.78, r * 0.8, r * 0.44), 0.8);
    ink(
      g,
      '#fff',
      U(
        E(hx - r * 0.4, hy - r * 0.86, 3.4, 3.4),
        E(hx + r * 0.05, hy - r * 1.02, 3.4, 3.4),
        E(hx + r * 0.45, hy - r * 0.82, 3.4, 3.4)
      )
    );
    piece(g, RED, E(hx + (side ? 3 : 0), hy - r * 0.42, r + 14, 8.5, side ? -0.05 : 0), 1);
    ink(g, RED2, E(hx + (side ? 3 : 0), hy - r * 0.5, r * 0.78, 3.2));
  }
  if (kind === 'pet') {
    // the postman's cap, hers for bringing all his letters home (the village, 2026-12-20; Oscar: "maybe get postman cap/hat
    // as a reward for delivering all letters"): a blue crown, a yellow band, a dark peak, a little envelope on the front
    const b = hy - r * 0.62,
      fw = side ? 1 : 0;
    piece(
      g,
      '#3F6A9E',
      S([
        [hx - r - 2, b + 4],
        [hx - r, b - 18],
        [hx - 10, b - 30],
        [hx + 18, b - 29],
        [hx + r + 2, b - 16],
        [hx + r + 2, b + 4]
      ]),
      0.9
    );
    piece(
      g,
      '#E6B748',
      P([
        [hx - r - 1, b - 4],
        [hx + r + 1, b - 4],
        [hx + r + 1, b + 3],
        [hx - r - 1, b + 3]
      ]),
      0.6
    );
    piece(
      g,
      '#2C4A73',
      side
        ? S([
            [hx + r - 16, b],
            [hx + r + 24, b + 4],
            [hx + r + 20, b + 11],
            [hx + r - 16, b + 9]
          ])
        : E(hx, b + 6, r + 6, 6),
      0.8
    );
    piece(
      g,
      '#FCF8F1',
      P([
        [hx - 7 + fw * 8, b - 22],
        [hx + 7 + fw * 8, b - 22],
        [hx + 7 + fw * 8, b - 12],
        [hx - 7 + fw * 8, b - 12]
      ]),
      0.4
    );
    ink(
      g,
      '#C0504D',
      P([
        [hx - 7 + fw * 8, b - 22],
        [hx + fw * 8, b - 16],
        [hx + 7 + fw * 8, b - 22]
      ])
    );
  }
  if (kind === 'piraathoed') {
    // the pirate's hat (part of the outfit out of the chest on the palm island): tall, dark blue, its brim turned up to two
    // points with a gold edge, a skull with a pink bow, and a red feather
    const b = hy - r * 0.56,
      w = r + 13,
      top = Math.min(56, b - 9),
      rim = [
        [hx - w, b - 12],
        [hx - w * 0.62, b - top * 0.56],
        [hx - w * 0.26, b - top * 0.92],
        [hx, b - top],
        [hx + w * 0.26, b - top * 0.92],
        [hx + w * 0.62, b - top * 0.56],
        [hx + w, b - 12],
        [hx + w * 0.55, b + 3],
        [hx, b - 3],
        [hx - w * 0.55, b + 3]
      ];
    piece(
      g,
      '#D63343',
      S([
        [hx - w * 0.45, b - 20],
        [hx - w * 0.78, b - top * 0.72],
        [hx - w * 0.62, b - top * 1.02],
        [hx - w * 0.3, b - top * 0.8]
      ]),
      0.7
    );
    piece(g, GOLD, S(rim), 0.9);
    piece(
      g,
      '#35456B',
      S(rim.map(([x, y]) => [hx + (x - hx) * 0.89, b - top * 0.4 + (y - b + top * 0.4) * 0.84])),
      0.4
    );
    const sx = hx + (side ? 6 : 0),
      sy = b - top * 0.46;
    piece(g, '#FFFDF7', U(E(sx, sy, 10, 9), E(sx, sy + 8.5, 6, 4.5)), 0.4);
    ink(g, '#35456B', U(E(sx - 3.8, sy + 1, 2.5, 3), E(sx + 3.8, sy + 1, 2.5, 3)));
    piece(g, '#F58DB9', U(E(sx - 6, sy - 10, 6, 4, 0.4), E(sx + 6, sy - 10, 6, 4, -0.4)), 0.4);
  }
  if (kind === 'feesthoed') {
    // a party hat: a blue cone with pink bands and a gold bobble
    const b = hy - r * 0.7,
      t = side ? 4 : 0,
      w = r * 0.42,
      cone = P([
        [hx - w + t, b + 3],
        [hx + t * 2, b - 36],
        [hx + w + t, b + 3]
      ]);
    piece(g, '#7CC4EE', cone, 0.9);
    if (g.colour) {
      g.save();
      g.beginPath();
      cone(g);
      g.clip();
      ink(g, '#F58DB9', U(C(hx - 30, b - 6, hx + 30, b - 10, 2.6), C(hx - 30, b - 19, hx + 30, b - 23, 2.6)));
      g.restore();
    }
    piece(g, '#F7D04A', E(hx + t * 2, b - 37, 6, 6), 0.7);
  }
  if (kind === 'muts') {
    // a woolly hat: teal with a zigzag of dots, a cream rim and a bobble
    const b = hy - r * 0.42,
      t = side ? 3 : 0;
    piece(g, '#F6EFE2', E(hx + t, b - 39, 9, 9), 0.7);
    piece(
      g,
      '#4FB3A6',
      S([
        [hx - r - 1 + t, b],
        [hx - r * 0.86 + t, b - 22],
        [hx + t, b - 36],
        [hx + r * 0.86 + t, b - 22],
        [hx + r + 1 + t, b]
      ]),
      0.9
    );
    for (let k = -3; k <= 3; k++)
      ink(g, k % 2 ? '#F7D76A' : '#F58DB9', E(hx + t + k * r * 0.24, b - 15 - (k % 2 ? 4 : 0), 2.6, 2.6));
    piece(g, '#F6EFE2', C(hx - r + t, b - 2, hx + r + t, b - 2, 6.5), 0.7);
  }
  if (kind === 'kattenoren') {
    // cat ears on a pink band
    piece(g, '#F58DB9', arc(hx, hy, r - 1, r + 4.5, Math.PI * 1.14, Math.PI * 1.86), 0.6);
    for (const s of side ? [-0.35, 0.75] : [-1, 1]) {
      const ex = hx + s * r * 0.56,
        ey = hy - r * 0.86;
      piece(
        g,
        '#5A4652',
        S([
          [ex - 12, ey + 9],
          [ex + s * 3, ey - 19],
          [ex + 12, ey + 9]
        ]),
        0.8
      );
      ink(
        g,
        '#F9B9D2',
        S([
          [ex - 6, ey + 6],
          [ex + s * 2, ey - 10],
          [ex + 6, ey + 6]
        ])
      );
    }
  }
  if (kind === 'heksenhoed') {
    // a witch's hat: a bent purple point, a gold band with a star, a wide brim
    const b = hy - r * 0.6,
      t = side ? 4 : 0,
      w = r * 0.66;
    piece(
      g,
      '#7B5FC4',
      P([
        [hx - w + t, b + 2],
        [hx - 6 + t, b - 26],
        [hx + 12 + t, b - 40],
        [hx + 9 + t, b - 22],
        [hx + w + t, b + 2]
      ]),
      0.9
    );
    ink(
      g,
      '#EBC35E',
      P([
        [hx - w + 3 + t, b - 5],
        [hx + w - 3 + t, b - 5],
        [hx + w + t, b + 2],
        [hx - w + t, b + 2]
      ])
    );
    piece(g, '#5F469F', E(hx + t, b + 5, r + 13, 7.5), 0.9);
    ink(g, '#F7D76A', star5(hx + t + 2, b - 16, 5.5));
  }
  if (kind === 'kroon') {
    const b = hy - r + 5,
      w = side ? 19 : 23;
    piece(
      g,
      GOLD,
      P([
        [hx - w, b],
        [hx - w - 2, b - 22],
        [hx - w * 0.5, b - 11],
        [hx, b - 27],
        [hx + w * 0.5, b - 11],
        [hx + w + 2, b - 22],
        [hx + w, b]
      ]),
      0.8
    );
    ink(
      g,
      GOLD2,
      P([
        [hx - w, b],
        [hx - w, b - 5],
        [hx + w, b - 5],
        [hx + w, b]
      ])
    );
    ink(g, '#F2879B', E(hx, b - 16, 3, 3));
    ink(g, '#7CC4EE', U(E(hx - w + 1, b - 13, 2.4, 2.4), E(hx + w - 1, b - 13, 2.4, 2.4)));
  }
}

/** a thing to wear on its own, for the shop's rack: drawn in the middle of a 120 x 120 canvas */
export function drawWearIcon(g, id) {
  if (id === 'verband' || id === 'kerstpak' || id === 'piraat') {
    g.save();
    g.translate(5, -17);
    g.scale(0.55, 0.55);
    drawKid(g, 'anna', { view: 'front', wear: { dress: id } });
    g.restore();
    return;
  }
  if (WEAR.head.includes(id)) {
    const hy = { kroon: 104, hoed: 92, krans: 96, pet: 92, feesthoed: 104, muts: 94, kattenoren: 100, heksenhoed: 96, taarthoed: 112 };
    // (the small ones drawn larger, so the card is not mostly empty)
    const k = { feesthoed: 1.8, kattenoren: 1.5, taarthoed: 1.15 }[id] || 1;
    g.save();
    g.translate(60, 60);
    g.scale(k, k);
    g.translate(-60, -60);
    headwear(g, id, 60, hy[id] || 100, 34, false);
    g.restore();
    return;
  }
  if (id === 'sjaal') {
    // a loop with its two ends hanging down
    const [A, B] = SCARF;
    for (const [x1, x2, y2] of [
      [50, 40, 104],
      [70, 78, 96]
    ]) {
      piece(g, A, C(x1, 62, x2, y2, 9), 0.6);
      for (const q of [0.5, 0.78]) {
        const mx = x1 + (x2 - x1) * q,
          my = 62 + (y2 - 62) * q;
        ink(g, B, C(mx - 7, my, mx + 7, my, 2.4));
      }
    }
    piece(g, A, arc(60, 42, 11, 27, 0, TAU, 28), 0.8);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU + 0.2;
      ink(g, B, C(60 + Math.cos(a) * 13, 42 + Math.sin(a) * 13, 60 + Math.cos(a) * 25, 42 + Math.sin(a) * 25, 2.2));
    }
    return;
  }
  if (id === 'beer') {
    g.save();
    g.translate(60, 0);
    g.scale(1.7, 1.7);
    teddy(g, 0, 8);
    g.restore();
    return;
  }
  if (id === 'toverstaf') {
    g.save();
    g.translate(52, 88);
    g.scale(1.7, 1.7);
    wand(g, 0, 0);
    g.restore();
    return;
  }
  if (id === 'cape') {
    g.save();
    g.translate(60, 4);
    g.scale(0.92, 0.92);
    const o = { hem: 108 };
    piece(g, RED, capeShape(o, 0, 22), 0.8);
    ink(g, '#F7D76A', star5(0, 70, 13));
    piece(g, RED2, C(-15, 20, 15, 20, 4.5), 0.5);
    piece(g, GOLD, E(0, 21, 5, 5), 0.4);
    g.restore();
    return;
  }
  if (id === 'ketting') {
    beads(
      g,
      [0, 1, 2, 3, 4, 5, 6].map(i => [60 + (i / 3 - 1) * 30, 40 + Math.sin((i / 6) * Math.PI) * 40])
    );
    return;
  }
  if (id === 'knuffel') {
    rabbit(g, 60, 26);
    return;
  }
  if (id === 'ballon') {
    g.save();
    g.translate(20, 8);
    drawBalloon(g);
    g.restore();
    return;
  }
  if (WINGS[id]) {
    g.save();
    g.translate(60, 62);
    g.scale(0.78, 0.78);
    g.translate(-60, -62);
    wing(g, 54, 64, -1, 0.9, false, WINGS[id]);
    wing(g, 66, 64, 1, 0.9, false, WINGS[id]);
    g.restore();
    return;
  } // (at full size the tips reached past the card's edges and were cut off: in the shop window, on the rail, in the shop sheet)
  if (id === 'tuinbroek') return dungareesIcon(g);
  if (DRESSED[id]) {
    // (laid out with its hat above it)
    const o = { neck: 132, hem: 196 };
    g.save();
    g.translate(4, -6);
    g.scale(0.56, 0.56);
    cloth(g, o, 100, { dress: id }, 'front');
    DRESSED[id].over(g, o, 100, 'front', waistOf(o));
    headwear(g, DRESSED[id].hat, 100, 106, 41, false);
    g.restore();
    return;
  }
  const on = ONESIE[id];
  if (on?.kind === 'dragon') return dragonIcon(g);
  if (on) {
    g.save();
    g.translate(60, 64);
    g.scale(0.92, 0.92);
    g.translate(-60, -58);
    for (const s of [-1, 1]) {
      piece(g, on.c2, C(60 + s * 12, 78, 60 + s * 14, 106, 9));
      piece(g, on.c, C(60 + s * 18, 50, 60 + s * 34, 74, 7, 8));
    }
    const suit = S([
      [44, 42],
      [76, 42],
      [82, 70],
      [78, 90],
      [60, 94],
      [42, 90],
      [38, 70]
    ]);
    if (on.kind === 'bee')
      for (const s of [-1, 1])
        for (const [y, a] of [[52, -0.5], [66, 0.35]]) piece(g, WINGS.bij[a < 0 ? 0 : 1], E(60 + s * 33, y, 17, 10, s * a), 0.6);
    if (on.own) {
      on.own.tail(g, 74, 84, -0.7);
      on.own.behind?.(g, { neck: 44, hem: 92 }, 60, 'front');
      on.own.hoodBehind?.(g, 60, 34, 20, 0);
    }
    piece(g, on.c, suit);
    if (on.own) on.own.belly(g, 60, 44, 92, 'front');
    else if (on.kind === 'lion') lionTummy(g, 60, 44, 88, 'front');
    else if (ownPieces(on)) suitPrint(g, suit, on, 60, 42, 92, 0.72);
    else ink(g, on.belly, E(60, 72, 10, 15));
    piece(g, on.c, E(60, 30, 20, 17));
    ink(g, on.belly, E(60, 33, 12, 10));
    hoodTop(g, on, 60, 34, 20);
    maneTuft(
      g,
      [
        [44, 20],
        [40, 30],
        [41, 40]
      ],
      on
    );
    g.restore();
    return;
  }
  const d = DRESS[id],
    rb = id === 'jurkregenboog',
    body = S([
      [44, 20],
      [76, 20],
      [80, 44],
      [100, 104],
      [20, 104],
      [40, 44]
    ]);
  piece(g, rb ? RAINBOW[0] : d[0], body);
  print(g, body, id, 60, 20, 96);
  if (id === 'papierjurk') paperRibbon(g, 60, 52, 23, 'front');
  if (rb)
    RAINBOW.forEach((c, i) => {
      if (i)
        ink(
          g,
          c,
          P([
            [40 - i * 3, 44 + i * 10],
            [80 + i * 3, 44 + i * 10],
            [83 + i * 3, 54 + i * 10],
            [37 - i * 3, 54 + i * 10]
          ])
        );
    });
  else
    ink(
      g,
      d[1],
      P([
        [24, 96],
        [96, 96],
        [100, 104],
        [20, 104]
      ])
    );
  piece(g, '#FBF3E6', E(60, 22, 12, 6), 0.4);
}

/* ---------- her hair, each way of wearing it in the three views, on the same joints (k: how far it swings as she walks) ---------- */
/** a cloud of curls: an oval with round bumps all round its edge, one piece of paper */
function puff(g, col, x, y, rx, ry, n, br) {
  const bs = [E(x, y, rx, ry)];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    bs.push(E(x + Math.cos(a) * rx, y + Math.sin(a) * ry, br, br));
  }
  piece(g, col, U(...bs));
}
/** little curls along an arc round (x, y): the top of a curly head, over the forehead */
function curls(g, o, x, y, rr, a0, a1, n, br) {
  const bs = [];
  for (let i = 0; i < n; i++) {
    const a = a0 + ((a1 - a0) * i) / (n - 1);
    bs.push(E(x + Math.cos(a) * rr, y + Math.sin(a) * rr, br, br));
  }
  piece(g, o.hair, U(...bs), 0.6);
  for (let i = 0; i < n; i += 2) {
    const a = a0 + ((a1 - a0) * i) / (n - 1);
    ink(g, o.hair2, E(x + Math.cos(a) * rr - 2, y + Math.sin(a) * rr + 2, br * 0.4, br * 0.4));
  }
}
/** a bunch of hair tied at (x, y), hanging out to side d (1 right, -1 left), L long */
function bunch(g, o, x, y, d, L, k) {
  piece(
    g,
    o.hair,
    S([
      [x - d * 6, y - 10],
      [x + d * 14, y - 14],
      [x + d * 24 + k, y + 6],
      [x + d * 21 + k, y + L],
      [x + d * 9 + k, y + L + 8],
      [x + d * 4, y + 12]
    ])
  );
  ink(
    g,
    o.hair2,
    S([
      [x + d * 10, y - 4],
      [x + d * 18 + k, y + 8],
      [x + d * 15 + k, y + L - 2],
      [x + d * 10 + k, y + L * 0.6]
    ])
  );
}
const tie = (g, o, x, y, a = 0) => piece(g, o.clip, E(x, y, 6, 8, a), 0.7);
function glasses(g, pts, rx, ry, arms) {
  if (!g.colour) return;
  g.save();
  g.strokeStyle = '#B8405E';
  g.lineWidth = 2.8;
  g.lineCap = 'round';
  for (const [x, y] of pts) {
    g.fillStyle = 'rgba(255,255,255,.22)';
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, TAU);
    g.fill();
    g.stroke();
  }
  g.beginPath();
  for (const [a, b] of arms) {
    g.moveTo(...a);
    g.lineTo(...b);
  }
  g.stroke();
  g.restore();
}
/* seen from the side (facing right): what hangs behind her body; the hair at the back of her head; the hair on top */
/** her loose hair when she is upside down (`R.hairUp`, 0 to 1): turned about where it is tied, so that it falls past the
 *  top of her head */
function falling(g, R, o, draw, at = [R.cx - o.head * 0.55, o.headY - o.head * 0.62]) {
  if (!R.hairUp) return draw();
  g.save();
  g.translate(...at);
  g.rotate(R.hairUp * 1.5);
  // (long hair stays within her card)
  if ((R.yell || R.puff) && o.style === 'lang') g.scale(0.62, 0.62);
  g.translate(-at[0], -at[1]);
  draw();
  g.restore();
}
function hairSideBehind(g, o, R) {
  const { cx } = R,
    hy = o.headY,
    r = o.head,
    k = R.pony;
  if (o.style === 'staart') {
    // the ponytail, tied high at the back of her head: it swings out and curls down (longer for Fenna), and bounces as she walks
    const L = o.pony,
      bx = cx - r * 0.55,
      by = hy - r * 0.62;
    piece(
      g,
      o.hair,
      S([
        [bx + 6, by + 4],
        [bx - 14, by - 14],
        [bx - 38, by - 10],
        [bx - 50 + k, by + 10],
        [bx - 50 + k, by + L * 0.6],
        [bx - 40 + k, by + L + 12],
        [bx - 30 + k, by + L + 4],
        [bx - 34 + k, by + L * 0.55],
        [bx - 28, by + 16],
        [bx - 12, by + 12]
      ])
    );
    ink(
      g,
      o.hair2,
      S([
        [bx - 34, by - 4],
        [bx - 44 + k, by + 12],
        [bx - 44 + k, by + L * 0.5],
        [bx - 38 + k, by + L * 0.6],
        [bx - 38, by + 14]
      ])
    );
  }
  if (o.style === 'lang') {
    // long and loose, down her back to below her shoulders
    piece(
      g,
      o.hair,
      S([
        [cx + 4, hy - r * 0.9],
        [cx - r - 8, hy - r * 0.5],
        [cx - r - 12 + k, hy + 30],
        [cx - r - 10 + k, o.neck + 34],
        [cx - r + 8 + k, o.neck + 44],
        [cx - 6 + k, o.neck + 26],
        [cx - 6, hy + 20]
      ])
    );
    ink(
      g,
      o.hair2,
      S([
        [cx - r - 2, hy + 4],
        [cx - r - 6 + k, o.neck + 20],
        [cx - r + 4 + k, o.neck + 32],
        [cx - r + 8, hy + 14]
      ])
    );
  }
}
function hairSideBack(g, o, R) {
  const { cx } = R,
    hy = o.headY,
    r = o.head;
  if (o.style === 'krul' && !o.tuck) {
    puff(g, o.hair, cx - 6, hy - 8, r + 8, r + 4, 11, 12);
    for (const [x, y] of [
      [cx - r - 2, hy - 4],
      [cx - r + 8, hy + 20],
      [cx - 22, hy - r - 2]
    ])
      ink(g, o.hair2, E(x, y, 5, 5));
    return;
  }
  if (o.style === 'kort') {
    piece(g, o.hair2, E(cx - 4, hy - 8, r + 1, r - 8));
    return;
  }
  piece(g, o.hair2, E(cx - 6, hy - 6, r + 3, r - 3));
  if (o.style === 'knot') {
    piece(g, o.hair, E(cx - 14, hy - r - 8, 16, 15));
    ink(
      g,
      o.hair2,
      S([
        [cx - 22, hy - r - 10],
        [cx - 12, hy - r - 18],
        [cx - 6, hy - r - 8],
        [cx - 14, hy - r - 4]
      ])
    );
  }
}
function hairSideTop(g, o, R) {
  const { cx } = R,
    hy = o.headY,
    r = o.head,
    t = hy - r,
    k = R.pony;
  if (o.style === 'krul') curls(g, o, cx + 4, hy - 2, r - 4, Math.PI * 0.86, Math.PI * 1.86, 9, 12);
  else {
    const n = o.style === 'kort' ? 12 : 30,
      m = o.style === 'kort' ? 6 : 18; // how far down the back of her head the hair reaches
    piece(
      g,
      o.hair,
      S([
        [cx - r + 14, hy + n],
        [cx - r - 5, hy + n * 0.2],
        [cx - r - 4, hy - 26],
        [cx - 22, t - 4],
        [cx + 6, t - 8],
        [cx + 34, t + 2],
        [cx + r + 6, hy - 22],
        [cx + r + 8, hy - 8],
        [cx + r - 4, hy - 16],
        [cx + 30, hy - 10],
        [cx + 20, hy - 20],
        [cx + 8, hy - 8],
        [cx - 4, hy - 18],
        [cx - 14, hy - 2],
        [cx - 14, hy + m],
        [cx - 18, hy + n + 2]
      ])
    );
  }
  if (o.style === 'twee') {
    const bx = cx - r + 4,
      by = hy + 4;
    falling(g, R, o, () => bunch(g, o, bx, by, -1, o.pony * 0.7 + 10, k), [bx, by]);
    tie(g, o, bx - 2, by - 3, 0.5);
    return;
  }
  if (o.boy || o.tuck) return;
  const bx = cx - r * 0.55,
    by = hy - r * 0.62; // the clip
  piece(g, o.clip, U(E(bx - 9, by - 7, 9, 6.5, -0.9), E(bx + 3, by + 7, 9, 6.5, -0.9)), 0.7);
  piece(g, o.clip, E(bx - 3, by, 5, 5), 0.9);
}
/* seen from the front: what peeks out behind her; the hair behind her face; the hair on top with its fringe */
/** her hair on end, seen from the front or the back (`R.hairUp`): what else hangs down streams up over her head. True when it did */
function hairOnEnd(g, o, R) {
  const { cx, k } = R,
    hy = o.headY,
    r = o.head,
    top = hy - r;
  if (!R.hairUp || !['staart', 'lang'].includes(o.style)) return false;
  const h = Math.min(top - 6, o.style === 'lang' ? 44 : 22 + o.pony * 0.5),
    w = o.style === 'lang' ? r * 0.86 : 15;
  piece(
    g,
    o.hair,
    S([
      [cx - w, top + 18],
      [cx - w * 1.05 + k * 0.4, top - h * 0.4],
      [cx - w * 0.8 + k, top - h * 0.82],
      [cx - w * 0.3 + k * 0.8, top - h * 0.5],
      [cx + k * 1.4, top - h],
      [cx + w * 0.4 + k * 0.8, top - h * 0.55],
      [cx + w * 0.95 + k, top - h * 0.86],
      [cx + w * 1.05 + k * 0.4, top - h * 0.35],
      [cx + w, top + 18]
    ])
  );
  line(g, o.hair2, 2.6, [
    [cx - 2, top + 4],
    [cx + k * 0.9, top - h * 0.66]
  ]);
  return true;
}
/** the same for a bunch at the side of her head (`d`: which): turned up about where it is tied */
function bunchOnEnd(g, R, d, x, y, draw) {
  if (!R.hairUp) return draw();
  g.save();
  g.translate(x, y);
  g.rotate(-d * (2.05 + R.hairUp * 0.5));
  g.translate(-x, -y);
  draw();
  g.restore();
}
function hairFrontBehind(g, o, R) {
  const { cx, k } = R,
    hy = o.headY,
    r = o.head;
  if (hairOnEnd(g, o, R)) return;
  if (o.style === 'staart')
    piece(
      g,
      o.hair2,
      S([
        [cx - r * 0.3, hy - r * 0.9],
        [cx - r - 10 + k, hy - r * 0.7],
        [cx - r - 20 + k, hy - r * 0.2],
        [cx - r - 18 + k, hy + o.pony * 0.5],
        [cx - r - 8 + k, hy + o.pony * 0.7],
        [cx - r - 6, hy - r * 0.1]
      ])
    ); // the ponytail peeks out beside her head; it swings as she walks
  if (o.style === 'lang')
    piece(
      g,
      o.hair2,
      S([
        [cx - r - 6, hy - 14],
        [cx + r + 6, hy - 14],
        [cx + r + 14 + k, o.neck + 28],
        [cx + r + 4 + k, o.neck + 42],
        [cx - r - 4 + k, o.neck + 42],
        [cx - r - 14 + k, o.neck + 28]
      ])
    );
  if (o.style === 'knot') {
    piece(g, o.hair, E(cx, hy - r - 8, 17, 15));
    ink(
      g,
      o.hair2,
      S([
        [cx - 8, hy - r - 12],
        [cx + 4, hy - r - 18],
        [cx + 10, hy - r - 6],
        [cx - 2, hy - r - 4]
      ])
    );
  }
}
function hairFrontBack(g, o, R) {
  const { cx } = R,
    hy = o.headY,
    r = o.head;
  if (o.style === 'krul' && !o.tuck) {
    puff(g, o.hair, cx, hy - 6, r + 10, r + 4, 12, 12);
    for (const [x, y] of [
      [cx - r - 4, hy + 10],
      [cx + r + 4, hy + 10],
      [cx - r + 2, hy - 20],
      [cx + r - 2, hy - 20]
    ])
      ink(g, o.hair2, E(x, y, 5, 5));
    return;
  }
  piece(g, o.hair2, o.style === 'kort' ? E(cx, hy - 6, r + 2, r - 8) : E(cx, hy - 3, r + 4, r - 2));
}
function hairFrontTop(g, o, R) {
  const { cx, k } = R,
    hy = o.headY,
    r = o.head;
  if (o.style === 'krul') curls(g, o, cx, hy - 2, r - 4, Math.PI * 1.08, Math.PI * 1.92, 9, 12);
  else {
    const L = o.style === 'kort' ? 0 : o.style === 'lang' ? 30 : 20,
      m = 4 + (L - 20) * 0.5; // how far down beside her face
    piece(
      g,
      o.hair,
      S([
        [cx - r - 3, hy + L],
        [cx - r - 6, hy - 10],
        [cx - r + 6, hy - r + 4],
        [cx - 14, hy - r - 6],
        [cx + 14, hy - r - 6],
        [cx + r - 6, hy - r + 4],
        [cx + r + 6, hy - 10],
        [cx + r + 3, hy + L],
        [cx + r - 6, hy + m],
        [cx + r - 10, hy - 12],
        [cx + 22, hy - 8],
        [cx + 12, hy - 18],
        [cx, hy - 9],
        [cx - 12, hy - 18],
        [cx - 22, hy - 8],
        [cx - r + 10, hy - 12],
        [cx - r + 6, hy + m]
      ])
    );
  }
  if (o.style === 'twee') {
    for (const d of [-1, 1]) {
      bunchOnEnd(g, R, d, cx + d * (r + 2), hy - 6, () =>
        bunch(g, o, cx + d * (r + 2), hy - 6, d, o.pony * 0.7 + 10, k)
      );
      tie(g, o, cx + d * (r + 4), hy - 9, d * 0.5);
    }
    return;
  }
  if (o.boy || o.tuck) return;
  piece(
    g,
    o.clip,
    U(E(cx - r * 0.62 - 8, hy - r * 0.78, 8, 6, -0.6), E(cx - r * 0.62 + 4, hy - r * 0.9, 8, 6, -0.6)),
    0.7
  );
  piece(g, o.clip, E(cx - r * 0.62 - 2, hy - r * 0.84, 4.5, 4.5), 0.9);
}
/* seen from the back: the back of her head is all hair */
function hairBack(g, o, R) {
  const { cx, k } = R,
    hy = o.headY,
    r = o.head,
    by = hy - r * 0.6;
  if (o.style === 'krul' && !o.tuck) {
    puff(g, o.hair, cx, hy - 6, r + 10, r + 4, 12, 12);
    for (const [x, y] of [
      [cx - 16, hy - 14],
      [cx + 14, hy - 4],
      [cx - 6, hy + 18],
      [cx + 20, hy + 22],
      [cx - 24, hy + 12]
    ])
      ink(g, o.hair2, E(x, y, 5, 5));
  } else piece(g, o.hair, o.style === 'kort' ? E(cx, hy - 5, r + 2, r - 4) : E(cx, hy - 2, r + 2, r));
  if (o.style === 'staart' || o.style === 'lang' || o.style === 'twee')
    ink(
      g,
      o.hair2,
      S([
        [cx - 3, hy - r + 4],
        [cx + 3, hy - r + 4],
        [cx + 2, hy - r * (o.style === 'twee' ? -0.2 : 0.55)],
        [cx - 2, hy - r * (o.style === 'twee' ? -0.2 : 0.55)]
      ])
    ); // the parting
  if (hairOnEnd(g, o, R)) return;
  if (o.style === 'staart') {
    // the ponytail hangs down the middle
    piece(
      g,
      o.hair,
      S([
        [cx - 11, by + 2],
        [cx + 11, by + 2],
        [cx + 15 + k, by + o.pony * 0.5 + 14],
        [cx + 9 + k, by + o.pony + 22],
        [cx + k, by + o.pony + 28],
        [cx - 9 + k, by + o.pony + 20],
        [cx - 15 + k, by + o.pony * 0.5 + 14]
      ])
    );
    ink(
      g,
      o.hair2,
      S([
        [cx - 3, by + 10],
        [cx + 3, by + 10],
        [cx + 3 + k, by + o.pony * 0.7 + 14],
        [cx - 3 + k, by + o.pony * 0.7 + 14]
      ])
    );
  }
  if (o.style === 'lang') {
    piece(
      g,
      o.hair,
      S([
        [cx - r - 2, hy - 10],
        [cx + r + 2, hy - 10],
        [cx + r + 10 + k, o.neck + 28],
        [cx + r + 2 + k, o.neck + 42],
        [cx + k, o.neck + 46],
        [cx - r - 2 + k, o.neck + 42],
        [cx - r - 10 + k, o.neck + 28]
      ])
    );
    for (const d of [-1, 1])
      ink(
        g,
        o.hair2,
        S([
          [cx + d * 12, hy + 8],
          [cx + d * 16, hy + 8],
          [cx + d * 22 + k, o.neck + 34],
          [cx + d * 17 + k, o.neck + 36]
        ])
      );
  }
  if (o.style === 'twee') {
    for (const d of [-1, 1]) {
      bunchOnEnd(g, R, d, cx + d * (r + 2), hy - 6, () =>
        bunch(g, o, cx + d * (r + 2), hy - 6, d, o.pony * 0.7 + 10, k)
      );
      tie(g, o, cx + d * (r + 4), hy - 9, d * 0.5);
    }
    return;
  }
  if (o.style === 'knot') {
    piece(g, o.hair, E(cx, hy - r - 6, 17, 15));
    ink(
      g,
      o.hair2,
      S([
        [cx - 8, hy - r - 10],
        [cx + 4, hy - r - 16],
        [cx + 10, hy - r - 4],
        [cx - 2, hy - r - 2]
      ])
    );
  }
  if (o.boy || o.tuck) return;
  const cy = o.style === 'knot' ? hy - r + 6 : by;
  piece(g, o.clip, U(E(cx - 10, cy, 9, 6.5, -0.3), E(cx + 10, cy, 9, 6.5, 0.3)), 0.7);
  piece(g, o.clip, E(cx, cy + 1, 5, 5), 0.9);
}

/* ---------- the three views ---------- */
// The hospital roll follows the same joints as her clothes, even on horseback.
/** a shape wound in bandage */
function wrapped(g, shape, pitch, shade = false) {
  piece(g, shade ? '#d2dbe3' : '#fffaf0', shape);
  if (!g.colour) return;
  g.save();
  g.beginPath();
  shape(g);
  g.clip();
  for (let h = 12; h < 300; h += pitch) {
    const skew = ((h / pitch) % 2 < 1 ? 1 : -1) * 0.13;
    line(g, shade ? '#98a9ba' : '#bdcbd6', 2, [
      [0, h - 100 * skew],
      [200, h + 100 * skew]
    ]);
  }
  g.restore();
}
/** her head in bandage, its middle at (x, y) */
function wrappedHead(g, o, x, y, wear, eyes, side, back) {
  wrapped(g, E(x, y, o.head + 6, o.head + 4), 13);
  if (!back) {
    const mid = x + (side ? 13 : 0),
      gap = side ? 10 : 14;
    piece(g, o.skin, E(mid, y + 11, side ? 29 : 34, 17), 0);
    for (const s of [-1, 1]) eyeAt(g, mid + gap * s, y + 7, 4.7, eyes === 'open' && o.mood ? o.mood : eyes);
    if (o.mood) moody(g, o.mood, [mid - gap, y + 9], [mid + gap, y + 9], [mid, y + 19], o.mouth);
    else smile(g, mid, y + 16, 0.4, Math.PI - 0.4, o.mouth);
    if (o.bril)
      glasses(
        g,
        [
          [mid - gap, y + 7],
          [mid + gap, y + 7]
        ],
        9,
        9,
        [
          [
            [mid - gap + 9, y + 7],
            [mid + gap - 9, y + 7]
          ]
        ]
      );
    // A sticking plaster pins the loose end to her forehead.
    piece(g, '#f592ae', C(x - 26, y - 11, x - 7, y - 20, 6));
    ink(g, '#fff0d9', E(x - 16, y - 16, 4, 4));
  }
  if (wear.head) headwear(g, wear.head, x, y, o.head + 4, side);
}
function bandages(g, o, R, wear, eyes, side, back) {
  const { cx, sh } = R,
    x = cx + (side ? 4 : 0),
    y = o.headY;
  const wrap = (shape, pitch, shade) => wrapped(g, shape, pitch, shade);
  const wg = wingsOf(wear);
  if (wg && !back) {
    wing(g, cx - 10, sh, -1, 1, false, wg);
    if (!side) wing(g, cx + 10, sh, 1, 1, false, wg);
  }
  const legs = () => {
    if (side) {
      for (const k of ['F', 'N']) {
        const [fx, fy] = R['foot' + k];
        wrap(U(C(...R['hip' + k], fx, fy, 9), E(fx + 5, fy + (R.toe ? -2 : 5), 13, 8)), 8, k === 'F');
      }
    } else
      for (const [dx, lift] of R.legs) {
        const fy = o.foot - lift;
        wrap(U(C(cx + dx, R.thigh, cx + dx, fy, 9), E(cx + dx, fy + 4, 11, 8)), 8);
      }
  };
  const arm = (k, far) => wrap(C(...R['sh' + k], ...R['hand' + k], 8, 9), 8, far);
  if (R.dance) legsApart(g, o, R, wear, back);
  else if (!R.toe && !R.over) legs();
  // (dancing, the arm behind her is behind her: the other one comes over her belly)
  const front = R.front || (side ? 'N' : 'R');
  arm(side ? 'F' : front === 'R' ? 'L' : 'R', side);
  wrap(C(cx, sh, cx + (R.hip || 0), o.hem - 16, 20, 23), 12);
  if (R.toe || R.over) legs();
  if (wear.neck === 'sjaal') scarf(g, cx, sh + 2, 13, back ? 0 : 8);
  else if (wear.neck && !back)
    beads(
      g,
      [-12, -6, 0, 6, 12].map(d => [cx + d, sh + 4 - Math.abs(d) * 0.4])
    );
  held(g, wear.hand, ...(side ? R.handN : back ? R.handL : R.handR));
  if (!R.armless) arm(front, false);
  if (back && wg) for (const s of [-1, 1]) wing(g, cx + s * 6, sh, s, 1, false, wg);
  if (R.dance) danceTip(g, o, R);
  wrappedHead(g, o, x, y, wear, eyes, side, back);
  if (R.dance) g.restore();
}

function kidSide(g, o, R, wear, eyes) {
  if (o.mood && !R.head) R.head = { px: R.cx, py: o.neck, a: MOOD_TIP[o.mood] };
  if (wear.dress === 'verband') {
    bandages(g, o, R, wear, eyes, true, false);
    if (wear.lik) licked(g, o, R.cx + 4, o.headY, o.head, true);
    if (wear.duik != null) goggles(g, o, R.cx, 'side', eyes, wear);
    return;
  }
  const { cx, sh } = R,
    hy = o.headY,
    r = o.head,
    legR = 8;
  // her wings seen from the side (Oscar: "side views its like they are behind the girls"): one wing behind her body was
  // mostly hidden by it and her ponytail. Now both stand out from her back: the far one in the shade, a little higher,
  // and the near one over the back of her dress, from her shoulder blade
  const wg = wingsOf(wear);
  if (wg) wing(g, cx - 2, sh - 14, -1, 1.05, true, wg);
  if (wear.back === 'cape')
    piece(
      g,
      RED,
      S([
        [cx - 2, o.neck - 5],
        [cx + 8, o.neck - 3],
        [cx - 10, o.hem - 30],
        [cx - 30, o.hem + 6],
        [cx - 50, o.hem + 2],
        [cx - 34, o.hem - 44],
        [cx - 16, o.neck + 8]
      ]),
      0.8
    );
  // far leg and arm (in the shade); sitting, her legs lie on top of her dress and are drawn after it
  const on = ones(wear),
    sk = on ? on.c : o.skin,
    sk2 = on ? on.c2 : o.skin2;
  const boy = o.boy && !on,
    sc = shirtCol(o, wear),
    suit = wear.leeuw || '',
    dragon = on?.kind === 'dragon',
    ho = on || suit.includes('m') ? tucked(o) : o;
  // (bent over, all but her legs is turned about her waist: the legs are drawn with that undone)
  const H = R.hinge,
    straight = leg => () => {
      if (!H) return leg();
      g.save();
      g.translate(H.px, H.py);
      g.rotate(-H.bend);
      g.translate(-H.px, -H.py - H.dip);
      leg();
      g.restore();
    };
  const farLeg = straight(() => {
    // (knees drawn up: thigh and shin)
    if (R.kneeF) {
      piece(g, sk2, C(...R.hipF, ...R.kneeF, legR));
      piece(g, sk2, C(...R.kneeF, ...R.footF, legR));
    } else piece(g, sk2, C(...R.hipF, ...R.footF, legR));
    if (wear.sock && R.upF) sock(g, o, R.footF, R.toe || R.kneel, R.turn);
    else shoe(g, o.shoe2, R.footF, 12, R.toe || R.kneel, R.turn);
    if (boy && !R.kneel) shortLeg(g, R.hipF, R.kneeF || R.footF, true);
  });
  const nearLeg = straight(() => {
    if (wear.dress === 'piraat') pegLeg(g, o, R.hipN, R.footN, sk);
    else if (R.kneeN) {
      piece(g, sk, C(...R.hipN, ...R.kneeN, legR));
      piece(g, sk, C(...R.kneeN, ...R.footN, legR));
    } else piece(g, sk, C(...R.hipN, ...R.footN, legR));
    const turn = R.turnN ?? R.turn;
    if (wear.sock && !R.upF) sock(g, o, R.footN, R.toe || R.kneel, turn);
    else if (wear.dress !== 'piraat') shoe(g, o.shoe, R.footN, 13, R.toe || R.kneel, turn);
    if (boy && !R.kneel) shortLeg(g, R.hipN, R.kneeN || R.footN, false);
  });
  if (on) tail(g, cx - 18, o.hem - 14, 1, on);
  on?.own?.behind?.(g, o, cx, 'side');
  if (suit.includes('s')) lionTail(g, cx - 16, o.hem - 16, -1);
  if (!R.toe && !R.over) farLeg();
  if (!R.around) {
    piece(g, sk2, C(...R.shF, ...R.handF, 6.5, 8));
    if (boy) sleeve(g, dress2(o, wear), R.shF, R.handF);
  }
  onHead(g, R, () => falling(g, R, o, () => hairSideBehind(g, ho, R)));
  if (!R.toe && !R.over) nearLeg();
  if (dragon) backSide(g, cx - 17, o.neck + 6, cx - 23, o.hem - 12);
  dress(g, o, cx, wear, 'side');
  if ((!o.boy || on) && !dragon && collared(wear)) collar(g, o, cx);
  if (wg) {
    wing(g, cx - 14, sh + 6, -1, 0.85, false, wg);
    piece(g, wg[0], E(cx - 13, sh + 8, 5, 6), 0.6);
  }
  if (wear.back === 'cape') {
    piece(g, RED, C(cx - 8, o.neck - 3, cx + 14, o.neck - 2, 3.2), 0.4);
    piece(g, GOLD, E(cx + 15, o.neck - 1, 3.6, 3.6), 0.4);
  }
  if (R.toe || R.over) {
    farLeg();
    nearLeg();
  }
  if (wear.neck === 'ketting')
    beads(
      g,
      [0, 1, 2, 3, 4].map(i => [cx + 16 - i * 5.5, o.neck + 3 + Math.sin((i / 4) * Math.PI * 0.85) * 13])
    );
  if (wear.neck === 'sjaal') scarf(g, cx + 3, o.neck + (dragon ? 7 : 0), 11, 9);
  // (hugging or with her hands together, what she carries in her hand is put away)
  if (!R.kneel && !R.bent) held(g, wear.hand, R.handN[0] + 2, R.handN[1] + 3);
  // near arm with a round hand (thinking, it is bent up to her chin: drawn after her face)
  if (!R.think && !R.armless) {
    if (R.elbowN) piece(g, sk, U(C(...R.shN, ...R.elbowN, 6.5, 7), C(...R.elbowN, ...R.handN, 7, 8)));
    else if (R.finger) {
      // (one finger out: what she points at is where it ends)
      const [dx, dy] = [R.handN[0] - R.shN[0], R.handN[1] - R.shN[1]],
        k = (FINGER - 3.4) / Math.hypot(dx, dy);
      piece(
        g,
        sk,
        U(C(...R.shN, ...R.handN, 6.5, 7.5), C(...R.handN, R.handN[0] + dx * k, R.handN[1] + dy * k, 4, 3.4))
      );
    } else piece(g, sk, C(...R.shN, ...R.handN, 6.5, 8));
    if (on) piece(g, o.skin, E(...R.handN, 6, 6), 0.4);
    if (boy) sleeve(g, sc, R.shN, R.elbowN || R.handN);
  }
  onHead(g, R, () => headSide(g, o, ho, R, wear, eyes, { on, boy, sk, sk2, sc }));
}
/** the animals' brush seen on its back, held at (x, y) by the end of its handle, pointing to the right */
export function groomBrush(g, x, y) {
  const hx = x + BRUSH_HEAD,
    round = (rx, ry, r) => c => c.roundRect(hx - rx, y - ry, rx * 2, ry * 2, r);
  // (the bristles stick out past its back on both long sides)
  const tips = [];
  for (const s of [-1, 1])
    for (let i = 0; i <= 12; i++) tips.push([hx + s * (-20 + i * 3.35), y + s * (i % 2 ? 13 : 18)]);
  piece(g, '#E8C98C', P(tips), 0.5);
  piece(g, '#B0713F', C(x - 8, y, hx - 14, y, 4.6, 5.4), 0.6);
  piece(g, '#3F93A6', round(22, 12.5, 9), 0.8);
  ink(g, '#8FD0D6', round(15, 6.5, 6));
}
/** nothing but her near arm, as kidSide draws it */
function armAlone(g, o, R, wear) {
  if (wear.dress === 'verband') return wrapped(g, C(...R.shN, ...R.handN, 8, 9), 8);
  const on = ones(wear);
  piece(g, on ? on.c : o.skin, C(...R.shN, ...R.handN, 6.5, 8));
  if (on) piece(g, o.skin, E(...R.handN, 6, 6), 0.4);
  else if (o.boy) sleeve(g, shirtCol(o, wear), R.shN, R.handN);
}
/** her head seen from the side: the hair behind, the face, then the hair on top with a fringe (and the clip) */
function headSide(g, o, ho, R, wear, eyes, { on, boy, sk, sk2, sc }) {
  const { cx } = R,
    hy = o.headY,
    r = o.head;
  const suit = wear.leeuw || '',
    mane = suit.includes('m');
  if (mane) maneBehind(g, cx + 2, hy, r);
  const dragon = on?.kind === 'dragon';
  if (dragon) hoodSideBehind(g, cx + 4, hy, r);
  on?.own?.hoodBehind?.(g, cx + 4, hy, r, 0.6);
  hairSideBack(g, ho, R);
  piece(g, o.skin, E(cx + 4, hy, r, r - 1));
  hairSideTop(g, ho, R);
  if (mane) maneFront(g, cx + 4, hy, r, true);
  if (dragon) hoodSide(g, cx + 4, hy, r);
  else if (on) {
    piece(g, on.c, arc(cx + 4, hy, r - 8, r + 9, Math.PI * 0.62, Math.PI * 1.86));
    maneTuft(
      g,
      [
        [cx - r - 4, hy - 10],
        [cx - r - 2, hy + 4],
        [cx - r + 4, hy + 16],
        [cx - r + 2, hy - 24]
      ],
      on
    );
    hoodTop(g, on, cx + 6, hy, r, 0.6);
  }
  if (wear.lik) licked(g, o, cx + 4, hy, r, true, wear.head);
  if (!mane) hatOn(g, wear, cx + 4, hy, o.style === 'krul' ? r + 8 : r, true);
  // face: two dot eyes (the far one a little smaller), rosy cheeks, a small smile
  // (her eyes shut in the hug)
  const look = R.around || R.laugh ? 'shut' : eyes === 'open' ? (R.think ? 'up' : o.mood || eyes) : eyes;
  eyeAt(g, cx + 28, hy + 6, 5, look);
  if (wear.dress === 'piraat') patch(g, cx + 8, hy + 6, [cx - 22, hy - 14], [cx + 34, hy - 12]);
  else eyeAt(g, cx + 8, hy + 6, 4.3, look);
  ink(g, o.cheek || 'rgba(240,120,140,.45)', E(cx + 36, hy + 20, 8, 5.5));
  ink(g, o.cheek || 'rgba(240,120,140,.35)', E(cx + 2, hy + 20, 6, 4.5));
  if (wear.baard) chocBeard(g, cx + 20, hy + 23, 13);
  if (R.think) {
    hmm(g, cx + 21, hy + 21, o.mouth);
    chinArm(g, sk, sk2, R.shN, R.elbowN, R.handN);
    if (boy) sleeve(g, sc, R.shN, R.elbowN);
  } else if (R.puff)
    puffed(
      g,
      o,
      [
        [cx + 32, hy + 17, 10],
        [cx + 6, hy + 18, 8.5]
      ],
      cx + 21,
      hy + 19
    );
  else if (R.yell) yell(g, cx + 20, hy + 18, 9);
  else if (o.mood)
    moody(g, o.mood, [cx + 8, hy + 6], [cx + 28, hy + 6], [cx + 20, hy + 21], wear.baard ? '#4a2320' : o.mouth, [
      wear.dress !== 'piraat',
      true
    ]);
  else smile(g, cx + 20, hy + 18, 0.35, Math.PI - 0.5, wear.baard ? '#4a2320' : o.mouth);
  if (suit.includes('n')) lionNose(g, cx + 20, hy + 13, true);
  if (wear.duik != null) goggles(g, o, cx, 'side', eyes, wear);
  else if (o.bril)
    glasses(g, [[cx + 28, hy + 6]], 7.5, 10, [
      [
        [cx + 21, hy + 3],
        [cx - 6, hy]
      ],
      [
        [cx + 35, hy + 4],
        [cx + 40, hy + 2]
      ]
    ]);
}
/** her diving mask and snorkel, drawn on her head itself, so they sit right in every pose (`wear.duik`: how far the mask
 *  still is above her eyes, 0 when it is on; paper.js, stepMask). The mask is over her eyes, its strap round the back of her
 *  hair, the tube goes from her mouth up beside her head */
function goggles(g, o, cx, view, eyes, wear) {
  const r = o.head,
    up = wear.duik,
    hy = o.headY - up,
    // (how far out her hair, her hood or her bandage reaches beside her head: the strap goes round it, the tube beside it)
    m = r + (ones(wear) ? 9 : wear.dress === 'verband' ? 6 : o.style === 'krul' ? 9 : 4),
    // (the strap ends at the edge of her hair, not past it)
    e = m - (o.style === 'kort' ? 7 : 4),
    patched = wear.dress === 'piraat',
    RIM = '#4f93a5',
    STRAP = '#3d7889',
    LENS = '#d3eef2',
    pane = (x0, x1, y0, y1, q) =>
      P([
        [x0 + q, y0],
        [x1 - q, y0],
        [x1, y0 + q],
        [x1, y1 - q],
        [x1 - q, y1],
        [x0 + q, y1],
        [x0, y1 - q],
        [x0, y0 + q]
      ]),
    eye = (x, y, q, hid) => (hid ? piece(g, '#2E3350', E(x, y, 9, 9.5), 0.3) : eyeAt(g, x, y, q, eyes)),
    tube = pts => {
      piece(g, '#ef7d57', U(...pts.slice(1).map((p, i) => C(...pts[i], ...p, 4.6))), 0.6);
      const [x, y] = pts.at(-1),
        [a, b] = pts.at(-2),
        n = Math.hypot(x - a, y - b);
      piece(g, '#fbf3e6', C(x, y, x + ((a - x) / n) * 7, y + ((b - y) / n) * 7, 5.6), 0.4);
    };
  if (view === 'back') {
    piece(g, STRAP, U(C(cx - e, hy + 1, cx, hy + 5, 4.4), C(cx, hy + 5, cx + e, hy + 1, 4.4)), 0.5);
    tube([
      [cx + r - 4, hy + 24],
      [cx + m + 2, hy + 10],
      [cx + m + 3, hy - r - 6]
    ]);
    return;
  }
  if (view === 'side') {
    piece(g, STRAP, C(cx + 2, hy + 4, cx - e + (ones(wear) || wear.dress === 'verband' ? 4 : -2), hy - 3, 4.4), 0.5);
    tube([
      [cx + 21, hy + 27],
      [cx + 6, hy + 34],
      [cx - 11, hy + 27],
      [cx - 18, hy + 10],
      [cx - 22, hy - r - 6]
    ]);
    piece(g, RIM, pane(cx - 11, cx + r + 10, hy - 16, hy + 22, 9), 0.7);
    ink(g, LENS, pane(cx - 5, cx + r + 4, hy - 10, hy + 16, 6));
    if (!up) {
      eye(cx + 28, hy + 5, 5);
      eye(cx + 8, hy + 5, 4.3, patched);
    }
    line(g, '#ffffff', 3, [
      [cx + 15, hy + 6],
      [cx + 21, hy - 6]
    ]);
    return;
  }
  for (const d of [-1, 1]) piece(g, STRAP, C(cx + d * 24, hy + 4, cx + d * e, hy + 1, 4.4), 0.5);
  tube([
    [cx - 2, hy + 30],
    [cx - 17, hy + 36],
    [cx - r + 3, hy + 28],
    [cx - m - 2, hy + 10],
    [cx - m - 3, hy - r - 6]
  ]);
  piece(g, RIM, pane(cx - 36, cx + 36, hy - 15, hy + 24, 10), 0.7);
  ink(g, LENS, pane(cx - 30, cx + 30, hy - 9, hy + 18, 7));
  if (!up) {
    eye(cx - 14, hy + 6, 5, patched);
    eye(cx + 14, hy + 6, 5);
  }
  line(g, '#ffffff', 3, [
    [cx - 3, hy + 9],
    [cx + 4, hy - 4]
  ]);
}
/** the same girl seen walking towards us (back = false) or away from us (back = true) */
/** dancing (the floss): her head goes along, about her neck */
function danceTip(g, o, { cx, dance }) {
  g.save();
  g.translate(cx, o.neck);
  g.rotate(dance.tilt);
  g.translate(-cx, -o.neck);
}
/** her legs while her hips swing: her feet stay on their spots, apart, her knees bend out as she sinks. (The rest of her is drawn
 *  moved by `shift` and `dip`; her feet are not) */
function legsApart(g, o, R, wear, back) {
  const { hip, shift, dip } = R.dance,
    { cx, thigh } = R,
    on = ones(wear),
    wrap = wear.dress === 'verband',
    col = on ? (back ? on.c2 : on.c) : back ? o.skin2 : o.skin;
  g.save();
  g.translate(-shift, -dip);
  for (const [i, [sx]] of R.legs.entries()) {
    const top = [cx + shift + hip + Math.sign(sx) * 10, thigh + dip],
      foot = [cx + sx, o.foot - 2],
      knee = [(top[0] + foot[0]) / 2 + Math.sign(sx) * dip * 0.7, (top[1] + foot[1]) / 2];
    if (wrap) {
      wrapped(g, U(C(...top, ...knee, 9), C(...knee, ...foot, 9), E(foot[0], foot[1] + 6, 11, 8)), 8);
      continue;
    }
    if (wear.dress === 'piraat' && i === (back ? 0 : 1)) pegLeg(g, o, top, foot, back ? o.skin2 : o.skin, back);
    else {
      piece(g, col, U(C(...top, ...knee, 8), C(...knee, ...foot, 8)));
      if (wear.sock && i === (back ? 0 : 1)) sock(g, o, [foot[0] - 4, foot[1]], false);
      else piece(g, back ? o.shoe2 : o.shoe, back ? E(foot[0], foot[1] + 3, 10, 7) : E(foot[0], foot[1] + 6, 10.5, 8));
    }
    if (o.boy && !on) shortLeg(g, [top[0], top[1] - 4], knee, back);
  }
  g.restore();
}
function kidFB(g, o, R, wear, eyes, back) {
  if (wear.dress === 'verband') {
    bandages(g, o, R, wear, eyes, false, back);
    if (wear.lik) licked(g, o, R.cx, o.headY, o.head, false);
    if (wear.duik != null) goggles(g, o, R.cx, back ? 'back' : 'front', eyes, wear);
    return;
  }
  const { cx, sh, thigh, k } = R,
    hy = o.headY,
    r = o.head,
    legR = 8,
    on = ones(wear),
    suit = wear.leeuw || '',
    mane = suit.includes('m'),
    dragon = on?.kind === 'dragon',
    ho = on || mane ? tucked(o) : o;
  const boy = o.boy && !on;
  // (`only` 'L' or 'R': that one arm, for the floss, where one is in front of her and the other behind)
  const arms = (col, only) => {
    const near = col === o.skin;
    if (on) col = near ? on.c : on.c2;
    const sc = boy && (near && !back ? shirtCol(o, wear) : dress2(o, wear));
    if (R.hide) return; // (drawn after her face: handsOverEyes)
    if (only !== 'R') {
      piece(g, col, C(...R.shL, ...R.handL, 6.5, 8));
      if (boy) sleeve(g, sc, R.shL, R.handL);
    }
    // (thinking, her right hand is under her chin: drawn after her face)
    if (only !== 'L' && (!R.think || back)) {
      piece(g, col, C(...R.shR, ...R.handR, 6.5, 8));
      if (boy) sleeve(g, sc, R.shR, R.handR);
    }
  };
  const hip = R.hip || 0;
  const wg = wingsOf(wear);
  if (!back && suit.includes('s')) lionTail(g, cx + 14, o.hem - 18, 1);
  if (!back && on?.own) {
    on.own.tail(g, cx + 14, o.hem - 14, -1);
    on.own.behind?.(g, o, cx, 'front');
  }
  if (!back && dragon) dragonTail(g, cx + 12, o.hem - 12, 1, tailSize(o));
  if (!back && wg) {
    wing(g, cx + 12, sh + 2, 1, 1, false, wg);
    wing(g, cx - 12, sh + 2, -1, 1, false, wg);
  }
  // her cape seen from the front: its inside, hanging behind her from her shoulders
  if (!back && wear.back === 'cape') piece(g, RED2, capeShape(o, cx, sh - 2, 50), 0.8);
  // seen from the front her ponytail or her long hair peeks out beside her head; it swings as she walks
  if (!back) {
    if (R.dance) danceTip(g, o, R);
    hairFrontBehind(g, ho, R);
    if (R.dance) g.restore();
  }
  // (dancing, her head goes along about her neck: `tip` before what belongs to it, `untip` after)
  const D = R.dance,
    tilt = !D && !back && (o.mood === 'confused' ? -0.1 : o.mood === 'sad' ? 0.03 : 0),
    tip = () => {
      if (D) danceTip(g, o, R);
      else if (tilt) {
        g.save();
        g.translate(cx, o.neck + (o.mood === 'sad' ? 1 : 0));
        g.rotate(tilt);
        g.translate(-cx, -o.neck);
      }
    },
    untip = () => (D || tilt) && g.restore();
  // (a kick: her leg out towards us, the sole of her shoe before it)
  const soleUp = () => {
    const [x, y] = R.sole,
      top = [cx + 9, back ? o.hem - 4 : o.hem - 12];
    if (wear.dress === 'piraat' && !back) return pegLeg(g, o, top, [x, y + 6], o.skin);
    piece(g, on ? on.c : o.skin, C(...top, x, y, legR));
    if (boy) shortLeg(g, top, [x, y], back);
    piece(g, o.shoe, E(x, y + 2, 10, 13));
    ink(g, o.shoe2, E(x, y + 2, 6, 9));
  };
  if (D) legsApart(g, o, R, wear, back);
  // legs: the one that steps lifts its foot a little
  else
    for (const [i, [sx, l]] of R.legs.entries()) {
      if (R.sole && i === 1) continue; // (soleUp)
      if (R.kick?.i === i) {
        const { top, foot } = R.kick;
        if (wear.dress === 'piraat' && i === (back ? 0 : 1)) pegLeg(g, o, top, foot, back ? o.skin2 : o.skin, back);
        else {
          piece(g, on ? (back ? on.c2 : on.c) : back ? o.skin2 : o.skin, C(...top, ...foot, legR));
          piece(g, back ? o.shoe2 : o.shoe, E(foot[0], foot[1] - 2, 8, 11));
        }
        if (boy) shortLeg(g, top, foot, back);
        continue;
      }
      // (the wooden one is the same leg seen from the front and from behind)
      if (wear.dress === 'piraat' && i === (back ? 0 : 1)) {
        pegLeg(g, o, [cx + sx + hip, thigh], [cx + sx, o.foot - 2 - l], back ? o.skin2 : o.skin, back);
        if (boy) shortLeg(g, [cx + sx + hip, thigh - 4], [cx + sx, o.foot - 2 - l], back);
        continue;
      }
      piece(
        g,
        on ? (back ? on.c2 : on.c) : back ? o.skin2 : o.skin,
        C(cx + sx + hip, thigh, cx + sx, o.foot - 2 - l, legR)
      );
      if (wear.sock && i === (back ? 0 : 1)) sock(g, o, [cx + sx - 4, o.foot - 2 - l], R.big);
      else
        piece(
          g,
          back ? o.shoe2 : o.shoe,
          back
            ? E(cx + sx, o.foot + 1 - l, 10, 7)
            : R.big
              ? E(cx + sx, o.foot + 3 - l, 11.5, 10.5)
              : E(cx + sx, o.foot + 4 - l, 10.5, 8)
        );
      if (boy) shortLeg(g, [cx + sx + hip, thigh - 4], [cx + sx, o.foot - 2 - l], back);
    }
  // arms at her sides, swinging forwards and back (seen as a little longer and shorter)
  if (R.front) arms(o.skin2, R.front === 'L' ? 'R' : 'L');
  else if (!R.armsFront) arms(o.skin2);
  // (flossing, her dress leans with her hips: nothing at the neck, all of `hip` at the hem)
  if (hip) {
    g.save();
    const k = hip / (thigh - o.neck);
    g.transform(1, 0, k, 1, -k * o.neck, 0);
  }
  dress(g, o, cx, wear, back ? 'back' : 'front');
  if (dragon && back) {
    backBack(g, cx, o.neck + 6, o.hem - 14);
    dragonTail(g, cx + 2, o.hem - 10, 1, tailSize(o), on.c);
  }
  if (hip) g.restore();
  if (R.sole) soleUp();
  for (const [dx, up] of R.soles || []) {
    const y = o.hem - 2 - up;
    piece(g, on ? on.c : o.skin, C(cx + dx, o.foot, cx + dx, y + 6, legR));
    piece(g, o.shoe, E(cx + dx, y, 9, 12));
    ink(g, o.shoe2, E(cx + dx, y, 5.4, 8.2));
  }
  if (!back) {
    if (!boy && !dragon && collared(wear)) collar(g, o, cx);
    if (wear.back === 'cape') {
      piece(g, RED, C(cx - 13, o.neck - 3, cx + 13, o.neck - 3, 3.2), 0.4);
      piece(g, GOLD, E(cx, o.neck - 1, 4, 4), 0.4);
    }
  } else if (!boy && !dragon && collared(wear))
    piece(g, dress2(o, wear), U(E(cx - 6, o.neck + 16, 7, 4.5, 0.5), E(cx + 6, o.neck + 16, 7, 4.5, -0.5)), 0.5); // a little bow at the back of the dress
  if (!back && wear.neck === 'ketting')
    beads(
      g,
      [0, 1, 2, 3, 4, 5, 6].map(i => [cx + (i / 3 - 1) * 13, o.neck + 3 + Math.sin((i / 6) * Math.PI) * 15])
    );
  if (wear.neck === 'sjaal') scarf(g, cx, o.neck + (dragon ? 7 : 0), 13, back ? 0 : 8);
  {
    const h = back ? R.handL : R.handR;
    held(g, wear.hand, h[0] + (back ? -1 : 1), h[1] + 3);
  }
  if (R.armsFront) arms(o.skin);
  if (R.front) arms(back ? o.skin2 : o.skin, R.front);
  if (back) {
    if (wg) {
      wing(g, cx + 5, sh + 2, 1, 1, false, wg);
      wing(g, cx - 5, sh + 2, -1, 1, false, wg);
      piece(g, wg[0], E(cx, sh + 4, 7, 9), 0.6);
    }
    if (wear.back === 'cape') {
      piece(g, RED, capeShape(o, cx, o.neck - 5), 0.8);
      ink(g, '#F7D76A', star5(cx, (o.neck + o.hem) / 2 + 4, 11));
    }
    // the back of her head is all hair (her ponytail hangs down the middle)
    tip();
    piece(g, o.skin2, U(E(cx - r + 2, hy + 6, 7, 9), E(cx + r - 2, hy + 6, 7, 9))); // ears
    on?.own?.hoodBehind?.(g, cx, hy, r, 0);
    hairBack(g, ho, R);
    if (dragon) hoodBack(g, cx, hy, r);
    else if (on) {
      piece(g, on.c, E(cx, hy - 3, r + 8, r + 5));
      maneTuft(
        g,
        [
          [cx, hy - r + 2],
          [cx, hy - r + 14],
          [cx, hy - 8],
          [cx, hy + 4],
          [cx, hy + 16],
          [cx, hy + 28]
        ],
        on
      );
      if (on.kind === 'lion') lionBack(g, cx, hy, r);
      else if (ownPieces(on)) suitBack(g, on, cx, hy, r);
      if (on.own) on.own.headBack?.(g, cx, hy, r);
      else hoodTop(g, on, cx, hy, r);
      tail(g, cx + 4, o.hem - 12, -1, on);
    }
    if (wear.lik) licked(g, o, cx, hy, r, false, wear.head);
    if (mane) maneBack(g, cx, hy, r);
    else hatOn(g, wear, cx, hy, o.style === 'krul' ? r + 8 : r, false);
    if (suit.includes('s')) lionTail(g, cx + 2, o.hem - 20, 1);
    if (wear.duik != null) goggles(g, o, cx, 'back', eyes, wear);
    untip();
    return;
  }
  // the face, straight on: hair behind at the sides, a fringe on top
  tip();
  on?.own?.hoodBehind?.(g, cx, hy, r, 0);
  if (dragon) hoodBehind(g, cx, hy, r);
  else if (on) piece(g, on.c2, E(cx, hy - 1, r + 10, r + 7));
  if (mane) maneBehind(g, cx, hy, r);
  hairFrontBack(g, ho, R);
  piece(g, o.skin, E(cx, hy, r, r - 1));
  hairFrontTop(g, ho, R);
  if (dragon) hoodFront(g, cx, hy, r);
  else if (on) {
    piece(g, on.c, arc(cx, hy, r - 9, r + 9, Math.PI * 0.92, Math.PI * 2.08));
    maneTuft(
      g,
      [
        [cx - r - 6, hy - 14],
        [cx - r - 9, hy - 1],
        [cx - r - 8, hy + 12]
      ],
      on
    );
    hoodTop(g, on, cx, hy, r);
  }
  if (wear.lik) licked(g, o, cx, hy, r, false, wear.head);
  if (mane) maneFront(g, cx, hy, r, false);
  else hatOn(g, wear, cx, hy, o.style === 'krul' ? r + 8 : r, false);
  const look = eyes === 'open' ? (R.think ? 'up' : o.mood || eyes) : eyes;
  if (wear.dress === 'piraat') patch(g, cx - 14, hy + 8, [cx - 34, hy - 10], [cx + 26, hy - 16]);
  else eyeAt(g, cx - 14, hy + 8, 5, look);
  eyeAt(g, cx + 14, hy + 8, 5, look);
  ink(g, o.cheek || 'rgba(240,120,140,.45)', E(cx - 25, hy + 20, 7.5, 5));
  ink(g, o.cheek || 'rgba(240,120,140,.45)', E(cx + 25, hy + 20, 7.5, 5));
  if (wear.baard) chocBeard(g, cx, hy + 23, 15);
  if (R.think) {
    hmm(g, cx + 2, hy + 20, o.mouth);
    chinArm(g, on ? on.c : o.skin, on ? on.c2 : o.skin2, R.shR, R.elbowR, R.handR);
  } else if (R.puff)
    puffed(
      g,
      o,
      [
        [cx - 19, hy + 18, 12],
        [cx + 19, hy + 18, 12]
      ],
      cx,
      hy + 19
    );
  else if (R.yell) yell(g, cx, hy + 17, 11);
  else if (R.cold) hmm(g, cx - 1, hy + 21, wear.baard ? '#4a2320' : o.mouth);
  else if (o.mood)
    moody(g, o.mood, [cx - 14, hy + 8], [cx + 14, hy + 8], [cx, hy + 21], wear.baard ? '#4a2320' : o.mouth, [
      wear.dress !== 'piraat',
      true
    ]);
  else smile(g, cx, hy + 17, 0.4, Math.PI - 0.4, wear.baard ? '#4a2320' : o.mouth);
  if (suit.includes('n')) lionNose(g, cx, hy + 14, false);
  if (wear.duik != null) goggles(g, o, cx, 'front', eyes, wear);
  else if (o.bril)
    glasses(
      g,
      [
        [cx - 14, hy + 8],
        [cx + 14, hy + 8]
      ],
      10,
      9.5,
      [
        [
          [cx - 4, hy + 7],
          [cx + 4, hy + 7]
        ],
        [
          [cx - 24, hy + 6],
          [cx - r + 1, hy + 3]
        ],
        [
          [cx + 24, hy + 6],
          [cx + r - 1, hy + 3]
        ]
      ]
    );
  untip();
  if (R.hide)
    for (const s of [-1, 1]) coverEye(g, on ? on.c : o.skin, on ? on.c : o.skin, s < 0 ? R.shL : R.shR, cx, hy, s);
}
/** her hair after the cow has licked it (farm-jokes.js; `wear.lik`): stuck together and straight up from her forehead, the
 *  tips bent over a little, whatever way she wears the rest of it */
function licked(g, o, x, y, r, side, hat) {
  const b = y - r * 0.72,
    lock = (dx, h, w, bend) =>
      piece(
        g,
        o.hair,
        S([
          [x + dx - w, b + 9],
          [x + dx - w * 0.8 + bend * 0.2, b - h * 0.5],
          [x + dx + bend, b - h],
          [x + dx + bend, b - h],
          [x + dx + w * 0.9 + bend * 0.3, b - h * 0.45],
          [x + dx + w, b + 9]
        ]),
        0.6
      );
  const s = side ? 4 : 0;
  // (under a hat only the short ends show)
  if (hat) {
    lock(-20 + s, 25, 8, -7);
    lock(20 + s, 27, 8, 8);
    lock(-8 + s, 34, 9, -5);
    lock(8 + s, 36, 9, 5);
    return;
  }
  // stuck together into one tuft, its tip curling over, a few hairs astray
  lock(-19 + s, 22, 6, -12);
  lock(20 + s, 20, 6, 11);
  const X = x + s;
  piece(
    g,
    o.hair,
    S([
      [X - 25, b + 10],
      [X - 19, b - 10],
      [X - 11, b - 30],
      [X - 5, b - 46],
      [X + 8, b - 57],
      [X + 20, b - 52],
      [X + 21, b - 43],
      [X + 13, b - 44],
      [X + 8, b - 36],
      [X + 13, b - 18],
      [X + 25, b + 10]
    ]),
    0.6
  );
  for (const [x0, x1, top] of [
    [-11, -3, -34],
    [1, 2, -40],
    [13, 7, -26]
  ])
    line(g, o.hair2, 2.4, [
      [X + x0, b + 4],
      [X + (x0 + x1) / 2, b + top * 0.5],
      [X + x1, b + top]
    ]);
}
/** what she has on her head; on licked-up hair it sits askew, on top of the tips */
function hatOn(g, wear, x, y, r, side) {
  if (!wear.head) return;
  if (!wear.lik) return headwear(g, wear.head, x, y, r, side);
  // (the tall ones have less room above them on her card)
  const up = { feesthoed: 6, heksenhoed: 8, kroon: 14, muts: 12, kerstmuts: 16, piraathoed: 4, taarthoed: 4 }[wear.head] ?? 18;
  g.save();
  g.translate(x, y - up);
  g.rotate(0.2);
  g.translate(-x, -y);
  headwear(g, wear.head, x, y, r, side);
  g.restore();
}
/** one arm up in one soft curve, a round mitten of a hand over her eye (side s: -1 left, 1 right). No elbow and no second
 *  colour: two straight parts looked creepy (Oscar, 2026-12-22) */
function coverEye(g, col, skin, sh, cx, hy, s) {
  const mid = [cx + s * 36, hy + 44],
    end = [cx + s * 17, hy + 17],
    at = u => [0, 1].map(k => (1 - u) * (1 - u) * sh[k] + 2 * u * (1 - u) * mid[k] + u * u * end[k]);
  piece(
    g,
    col,
    U(...[0, 1, 2, 3, 4, 5].map(i => C(...at(i / 6), ...at((i + 1) / 6), 6.5 + i * 0.1, 6.6 + i * 0.1))),
    0.6
  );
  piece(g, skin, E(cx + s * 15, hy + 10, 11.5, 11, 0), 0.7);
}

/* ---------- asleep in bed: her pillow and her blanket are part of her drawing ----------
   (Oscar: the blanket "should be more like its part of the character", and the 3D pillow swallowed her head.) She is drawn
   from the front and the card is laid on its side; 'bedL': the bed's mattress is to the drawing's left (the pillow lies
   there, under her head), 'bedR' the other way. Her blanket goes from her chin to past her toes. While she pulls it up
   (getting into bed, set-huis.js) it is drawn part way: 'bedL0' no blanket yet, 'bedL1' .. 'bedL19' a little further each,
   then 'bedL' up to her chin; the same for 'bedR'. */
const QUILT = { anna: ['#EF9FB8', '#F8C6D6'], fenna: ['#EFCB58', '#F7E29A'] };
function pillow(g, o, cx, d, col = '#FBF5EA') {
  const hy = o.headY,
    r = o.head,
    px = cx - d * r * 0.78;
  piece(
    g,
    col,
    S([
      [px - r * 0.62, hy - r * 1.45],
      [px + r * 0.62, hy - r * 1.5],
      [px + r * 0.7, hy],
      [px + r * 0.62, hy + r * 1.5],
      [px - r * 0.62, hy + r * 1.45],
      [px - r * 0.7, hy]
    ]),
    0.5
  );
  line(g, 'rgba(120,100,90,.18)', 2, [
    [px - d * r * 0.3, hy - r * 1.1],
    [px - d * r * 0.42, hy],
    [px - d * r * 0.3, hy + r * 1.1]
  ]);
}
function quilt(g, o, who, cx, d, part = 1) {
  const [col, light] = QUILT[who] || QUILT.anna,
    y1 = o.foot + 10,
    y0 = y1 - (y1 - (o.headY + o.head * 0.72)) * part,
    hw = 50;
  // the edge away from the mattress is soft (a hump over her tummy and her knees), the side on the mattress straight
  const up = cx + d * hw,
    dn = cx - d * hw,
    mid = (a, k) => [cx + d * (hw + a), y0 + (y1 - y0) * k];
  const pts = [
    [dn, y0 - 2],
    [cx, y0 - 6],
    mid(-4, 0),
    mid(4, 0.3),
    mid(-2, 0.55),
    mid(3, 0.78),
    [up - d * 4, y1],
    [cx, y1 + 4],
    [dn, y1],
    [dn - d * 2, (y0 + y1) / 2]
  ];
  piece(g, col, S(pts), 1.2);
  if (g.colour) {
    g.save();
    g.beginPath();
    S(pts)(g);
    g.clip();
    const sq = 22;
    for (let y = y0 - 10; y < y1 + 10; y += sq)
      for (let x = cx - 70; x < cx + 70; x += sq)
        if (Math.round((x - cx + 70 + y - y0 + 10) / sq) % 2 === 0) {
          g.fillStyle = light;
          g.fillRect(x, y, sq, sq);
        }
    g.strokeStyle = 'rgba(255,255,255,.75)';
    g.lineWidth = 1.4;
    g.setLineDash([4, 3.5]);
    for (let y = y0 - 10 + sq; y < y1; y += sq) {
      g.beginPath();
      g.moveTo(cx - 70, y);
      g.lineTo(cx + 70, y);
      g.stroke();
    }
    for (let x = cx - 70 + sq; x < cx + 70; x += sq) {
      g.beginPath();
      g.moveTo(x, y0 - 10);
      g.lineTo(x, y1 + 10);
      g.stroke();
    }
    g.restore();
  }
  // the folded-back white hem under her chin
  piece(
    g,
    '#FBF7EE',
    S([
      [dn, y0 - 3],
      [cx, y0 - 7],
      [up - d * 2, y0 - 3],
      [up - d * 2, y0 + 9],
      [cx, y0 + 6],
      [dn, y0 + 9]
    ]),
    0.6
  );
}

// Draw in table coordinates, with the crown to the left. The rear cradle,
// profile and vented side shell share a single cut edge with the rest of the doll.
function scanPatient(g, o, wear, eyes, fitted) {
  const rigged = rig(o, 'front', 'stand', 0);
  g.save();
  g.beginPath();
  g.rect(0, o.neck - 7, 200, 300);
  g.clip();
  kidFB(g, o, rigged, { ...wear, head: null }, eyes, false);
  g.restore();
  g.save();
  g.translate(rigged.cx, o.headY);
  g.rotate(Math.PI / 2 - 0.18); // counter the body slope so the cradle rests flat
  const r = o.head;
  const shell = '#f6f5ee',
    lining = '#afa1cf';
  if (fitted) {
    // Far half of the clamshell and the angled mirror above the eyes.
    piece(
      g,
      '#ccc6de',
      S([
        [-54, 42],
        [-54, -32],
        [-32, -55],
        [24, -55],
        [42, -25],
        [43, 41]
      ])
    );
    piece(g, shell, C(-29, -49, 12, -51, 6));
    piece(g, '#8cbabf', C(0, -47, 22, -42, 5));
    ink(g, '#dbf4ee', C(3, -48, 16, -45, 1.8));
  }
  piece(g, o.hair2, E(-4, 1, r, r + 1));
  piece(g, o.skin, U(E(4, -4, r - 4, r - 5), E(11, -38, 5, 5)));
  piece(
    g,
    o.hair,
    S([
      [-16, -39],
      [-43, -19],
      [-43, 28],
      [7, 48],
      [32, 35],
      [35, 18],
      [4, 12],
      [-12, 0],
      [-8, -18]
    ])
  );
  piece(g, o.hair, E(-14, -29, 16, 8, 0.42));
  eyeAt(g, 3, -23, 4.7, eyes);
  ink(g, o.cheek || '#ef9d88', E(16, -12, 7, 5));
  line(g, o.mouth || '#8a3d4c', 2.6, [
    [23, -28],
    [24, -23],
    [21, -19]
  ]);
  if (fitted) {
    // The near half cups the crown, ear and jaw. Only the face is
    // exposed through the scooped opening below the mirror.
    piece(
      g,
      shell,
      S([
        [-55, 42],
        [-56, -17],
        [-45, -42],
        [-29, -55],
        [-10, -53],
        [-13, -32],
        [-10, -12],
        [4, -7],
        [30, -9],
        [35, -24],
        [33, -43],
        [43, -34],
        [48, -14],
        [45, 17],
        [34, 42]
      ])
    );
    for (const [x, top] of [
      [-40, -23],
      [-26, -32],
      [-12, 3],
      [2, 4],
      [16, 3],
      [30, 1]
    ]) {
      ink(g, lining, C(x, top, x, 18, 3.8));
      ink(g, '#80769d', C(x, top, x, 14, 2.4));
    }
    piece(g, '#dedbe9', C(-51, 34, 36, 34, 8), 0.4);
    ink(g, '#aaa2bc', C(-47, 30, 34, 30, 1.6));
    piece(g, shell, C(-53, 42, 38, 42, 4));
    piece(g, '#82c6c2', C(21, 34, 30, 34, 3), 0.3);
  }
  g.restore();
}

/* ---------- the somersault (somersault.js turns the card) ----------
   Drawings of their own, not the standing doll with her knees up: 'rol1' she starts to curl, 'rol2' nearly round, 'rol3' a ball: her
   back round, her chin down on her knees, her arms about her shins, her dress folded along. Every joint and every edge slides from
   standing with her arms up to the ball, so the three are steps of one movement (backwards she opens up again). The ball's middle is
   at `rolMid`, the point her card turns about, and lies there in every step */
const ROL = { rol1: 0.45, rol2: 0.78, rol3: 1 },
  ROL_Y = { anna: 139, fenna: 160 };
export const rolMid = who => [100, ROL_Y[who]];
function rolled(g, o, who, wear, eyes, k) {
  const [mx, my] = rolMid(who),
    R0 = rig(o, 'side', 'up', 0),
    { cx } = R0,
    // (her longer body makes Fenna's ball a little bigger)
    big = who === 'fenna' ? 1.05 : 1,
    mix = (a, b) => a + (b - a) * k,
    /** from a place on the standing card to a place in the ball, seen from its middle */
    to = (a, [x, y]) => [mix(a[0], mx + x * big), mix(a[1], my + y * big)],
    half = ([a, b], [c, d]) => [(a + c) / 2, (b + d) / 2],
    on = ones(wear),
    wrap = wear.dress === 'verband',
    boy = o.boy && !on && !wrap,
    d = DRESS[wear.dress],
    sk = on ? on.c : o.skin,
    sk2 = on ? on.c2 : o.skin2,
    limb = (col, a, b, r, r2 = r) => {
      if (wrap) wrapped(g, C(...a, ...b, r + 1, r2 + 1), 8, col === sk2);
      else piece(g, col, C(...a, ...b, r, r2));
    };
  const head = to([cx + 4, o.headY], [14, -15]),
    tilt = 1.08 * k,
    H = { head: { px: cx + 4, py: o.headY, at: head, a: tilt } },
    R = { ...R0, pony: -6 * k, ...H },
    ho = on ? tucked(o) : o;
  const hipN = to(R0.hipN, [-8, 42]),
    hipF = to(R0.hipF, [-6, 36]),
    kneeN = to(half(R0.hipN, R0.footN), [52, 31]),
    kneeF = to(half(R0.hipF, R0.footF), [58, 22]),
    footN = to(R0.footN, [25, 60]),
    footF = to(R0.footF, [37, 57]),
    shN = to(R0.shN, [-24, 14]),
    shF = to(R0.shF, [-6, 4]),
    handN = to(R0.handN, [42, 48]),
    handF = to(R0.handF, [52, 45]),
    elbowN = to(half(R0.shN, R0.handN), [2, 56]),
    // (one soft curve, no elbow)
    armN = [0, 1, 2, 3, 4, 5, 6].map(i => {
      const q = i / 6;
      return [0, 1].map(j => (1 - q) ** 2 * shN[j] + 2 * q * (1 - q) * elbowN[j] + q * q * handN[j]);
    });
  // her body: its outline, and across it the lines from her neck (t = 0) to her hem (t = 1), which fan out over her round back
  const w0 = on || boy || wrap ? 15 : 16,
    w1 = on || boy || wrap ? 24 : 29 + (o.hem - o.neck) * 0.07,
    body = S(
      [
        [
          [cx - w0, o.neck - 4],
          [-32, -36]
        ],
        [
          [cx + w0, o.neck - 4],
          [14, -4]
        ],
        [
          [cx + w0 + 3, o.neck + 10],
          [30, 8]
        ],
        [
          [cx + w1, o.hem - 2],
          [42, 20]
        ],
        [
          [cx + w1 - 2, o.hem + 4],
          [31, 46]
        ],
        [
          [cx, o.hem + 8],
          [10, 68]
        ],
        [
          [cx - w1 + 2, o.hem + 4],
          [-32, 71]
        ],
        [
          [cx - w1, o.hem - 2],
          [-68, 42]
        ],
        [
          [cx - w0 - 3, o.neck + 10],
          [-68, -16]
        ]
      ].map(([a, b]) => to(a, b))
    ),
    y = t => o.neck - 6 + t * (o.hem + 16 - o.neck),
    front = t => to([cx + 45, y(t)], [52, -14]),
    behind = t => {
      const a = 3.46 - 1.4 * t;
      return to([cx - 45, y(t)], [52 + Math.cos(a) * 150, -14 + Math.sin(a) * 150]);
    },
    band = (col, t0, t1) => {
      if (!g.colour) return;
      g.save();
      g.beginPath();
      body(g);
      g.clip();
      piece(g, col, P([front(t0), behind(t0), behind(t1), front(t1)]), 0.4);
      g.restore();
    };
  if (wear.back === 'cape')
    piece(
      g,
      RED,
      S(
        [
          [
            [cx - 2, o.neck - 5],
            [-14, -38]
          ],
          [
            [cx + 8, o.neck - 3],
            [0, -30]
          ],
          [
            [cx - 10, o.hem - 30],
            [-26, 20]
          ],
          [
            [cx - 30, o.hem + 6],
            [-22, 80]
          ],
          [
            [cx - 50, o.hem + 2],
            [-62, 76]
          ],
          [
            [cx - 34, o.hem - 44],
            [-92, 24]
          ],
          [
            [cx - 16, o.neck + 8],
            [-56, -38]
          ]
        ].map(([a, b]) => to(a, b))
      ),
      0.8
    );
  const wg = wingsOf(wear),
    wings = (at, far) => {
      g.save();
      g.translate(...at);
      g.rotate(0.5 * k);
      g.scale(1 - 0.3 * k, 1 - 0.3 * k);
      wing(g, 0, 0, -1, far ? 1.05 : 0.85, far, wg);
      g.restore();
    };
  if (wg) wings(to([cx - 2, o.neck - 2], [-34, -18]), true);
  limb(sk2, shF, handF, 6.5, 8);
  if (boy) sleeve(g, dress2(o, wear), shF, handF);
  if (!wrap) onHead(g, R, () => hairSideBehind(g, ho, R));
  if (on?.kind === 'dragon') dragonTail(g, ...to([cx - 12, o.hem - 14], [-44, 46]), -1, 1 - 0.38 * k);
  else if (on) tail(g, ...to([cx - 18, o.hem - 14], [-50, 46]), 1, on);
  // her legs, folded: thigh and shin (the pirate's near shin is wood)
  const turn = Math.PI / 2 + 0.55 * k,
    leg = (col, hip, knee, foot, far) => {
      limb(col, hip, knee, 8);
      if (!far && wear.dress === 'piraat') pegLeg(g, o, knee, foot, sk);
      else {
        limb(col, knee, foot, 8);
        if (wrap) wrapped(g, E(foot[0] + 4, foot[1] + 4, 12, 8, turn - Math.PI / 2), 8, far);
        else shoe(g, far ? o.shoe2 : o.shoe, foot, far ? 12 : 13, 0, turn);
      }
      if (boy) piece(g, SHORTS[far ? 1 : 0], C(...hip, ...along(hip, knee, 14 + 22 * k), 11, 10.5), 0.5);
    };
  leg(sk2, hipF, kneeF, footF, true);
  leg(sk, hipN, kneeN, footN, false);
  if (wrap) wrapped(g, body, 12);
  else {
    if (on?.kind === 'dragon')
      backRound(
        g,
        [
          to([cx - 18, o.neck + 10], [-52, -18]),
          to([cx - 20, o.neck + 32], [-61, 5]),
          to([cx - 22, o.hem - 26], [-60, 28])
        ],
        [mx, my + 14]
      );
    piece(g, on ? on.c : boy ? shirtCol(o, wear) : d ? d[0] : o.dress, body);
    if (!on) {
      const end = boy ? 0.56 : 1;
      if (wear.dress === 'jurkregenboog') RAINBOW.forEach((c, i) => band(c, (i / 6) * end, ((i + 1) / 6) * end + 0.01));
      else {
        print(g, body, wear.dress, mix(cx, mx - 14), o.neck - 40, o.hem + 40);
        band(d ? d[1] : o.dress2, end - (boy ? 0.06 : 0.13), end + 0.2);
      }
      if (boy) band(SHORTS[0], end, 1.3);
      if (wear.dress === 'kerstpak') band('#483039', 0.66, 0.75);
      if (wear.dress === 'piraat') band('#6E4126', 0.5, 0.6);
    }
  }
  if (wg) wings(to([cx - 14, o.neck + 18], [-44, 2]), false);
  if (!o.boy && !wrap && !on && k < 0.7) {
    g.save();
    g.translate(...to([cx, o.neck], [-2, -14]));
    g.rotate(tilt * 0.6);
    g.translate(-cx, -o.neck);
    collar(g, o, cx);
    g.restore();
  }
  if (wear.neck) {
    const [nx, ny] = to([cx + 3, o.neck], [-12, 4]);
    g.save();
    g.translate(nx, ny);
    g.rotate(tilt);
    if (wear.neck === 'sjaal') scarf(g, 0, 0, 11 + 8 * k, 9 - 26 * k);
    else
      beads(
        g,
        [0, 1, 2, 3, 4].map(i => [13 - i * 6.5, 3 + Math.sin((i / 4) * Math.PI * 0.85) * 13])
      );
    g.restore();
  }
  onHead(g, R, () => {
    if (wrap) {
      wrappedHead(g, o, cx + 4, o.headY, wear, eyes, true, false);
      if (wear.duik != null) goggles(g, o, cx, 'side', eyes, wear);
    } else headSide(g, o, ho, R, wear, eyes, { on, boy, sk, sk2, sc: shirtCol(o, wear) });
  });
  // her near arm, bent about her shins
  if (wrap) {
    wrapped(g, U(...armN.slice(1).map((p, i) => C(...armN[i], ...p, 8))), 8);
  } else {
    piece(g, sk, U(...armN.slice(1).map((p, i) => C(...armN[i], ...p, 6.6 + i * 0.2))));
    piece(g, on ? o.skin : sk, E(...handN, on ? 6 : 8, on ? 6 : 8), on ? 0.4 : 0);
    if (boy) sleeve(g, shirtCol(o, wear), shN, armN[3]);
  }
}

/** draw a sister: who 'anna' | 'fenna'; f is the walk drawing (1..WALK) when pose is 'walk' */
export function drawKid(g, who, { view = 'side', pose = 'stand', f = 0, wear = NONE, eyes = 'open', look, mood } = {}) {
  if (wear?.dress === 'kerstpak') wear = { ...wear, head: 'kerstmuts' };
  if (wear?.verf) look = { ...(look || LOOKS[who]), verf: wear.verf };
  // (`mood`: 'sad' or 'confused', from the front and the side; without it she is glad)
  if (mood) look = { ...(look || LOOKS[who]), mood };
  if (wear?.dress === 'piraat') wear = { ...wear, head: 'piraathoed' };
  if (wear?.dress === 'tuinbroek' && !wear.head) wear = { ...wear, head: 'strohoed' };
  if (DRESSED[wear?.dress] && !wear.head) wear = { ...wear, head: DRESSED[wear.dress].hat };
  if (pose === 'mri' || pose === 'mriCoil')
    return scanPatient(g, dollOf(who, look), wear || NONE, eyes, pose === 'mriCoil');
  if (ROL[pose]) return rolled(g, dollOf(who, look), who, wear || NONE, eyes, ROL[pose]);
  const bm = /^bed([LR])(\d+)?$/.exec(pose || ''),
    bed = bm ? (bm[1] === 'L' ? 1 : -1) : 0,
    nap = pose === 'napL' ? 1 : pose === 'napR' ? -1 : 0;
  // asleep on the castle's floor after the feast: as in bed, on a red velvet cushion, with no blanket
  if (nap) {
    const o = dollOf(who, look),
      R = rig(o, 'front', 'stand', 0);
    pillow(g, o, R.cx, nap, '#C9433F');
    kidFB(g, o, R, wear || NONE, eyes, false);
    return;
  }
  if (bed) {
    const o = dollOf(who, look),
      R = rig(o, 'front', 'stand', 0);
    pillow(g, o, R.cx, bed);
    kidFB(g, o, R, wear || NONE, eyes, false);
    const part = bm[2] === undefined ? 1 : +bm[2] / QUILTS;
    if (part) quilt(g, o, who, R.cx, bed, part);
    return;
  }
  // asleep on her side in the straw, against somebody warm (shednight.js): from the front, the card laid down almost flat. Her
  // hands together under her chin, her hips down on the floor, her feet drawn up. 'slaapL': her head to the left as she lies there
  // ('slaapR' is the same drawing the other way round, so her hair falls down to the floor too)
  if (pose === 'slaapL' || pose === 'slaapR') {
    const o = dollOf(who, look),
      R = rig(o, 'front', 'stand', 0);
    R.hip = -13;
    R.legs = [
      [-5, 5],
      [9, 0]
    ];
    R.handL = [R.cx + 5, R.sh + 9];
    R.handR = [R.cx - 5, R.sh + 5];
    R.armsFront = true;
    g.save();
    if (pose === 'slaapR') {
      g.translate(R.cx * 2, 0);
      g.scale(-1, 1);
    }
    // (no wings and nothing in her hand to lie on)
    kidFB(g, o, R, { ...(wear || NONE), back: null, hand: null }, eyes, false);
    g.restore();
    return;
  }
  // crawling away from us through a door much too small (henhouse.js): 'kruip0' on her hands and knees, 'kruip1' and '2' her head and
  // arms are in already and the rest wriggles, 'kruip3' and '4' only two kicking feet still show
  const crawls = /^kruip(\d)$/.exec(pose || '');
  if (crawls && view === 'back') {
    const n = +crawls[1],
      o = fromBehind(dollOf(who, look)),
      R = rig(o, 'back', 'sup', 8),
      floor = o.foot + 2;
    R.handL = [R.cx - 33, o.foot - 5];
    R.handR = [R.cx + 33, o.foot - 5];
    if (n > 2) R.soles = n === 3 ? [[-13, 0], [15, 20]] : [[-15, 20], [13, 0]];
    g.save();
    if (n) {
      const lean = n === 1 ? 0.13 : n === 2 ? -0.13 : 0,
        top = n > 2 ? o.hem - 9 : o.neck + 5;
      g.transform(1, 0, lean, 1, -lean * floor, 0);
      g.beginPath();
      g.roundRect(R.cx - 60, top, 120, 200, 26);
      g.clip();
    }
    kidFB(g, o, R, { ...(wear || NONE), back: null, hand: null }, eyes, true);
    g.restore();
    return;
  }
  // (on the paddle board: her near arm alone, on the card before hers)
  if (pose === 'suparm') {
    const o = dollOf(who, look);
    if (view === 'side') armAlone(g, o, rig(o, 'side', 'sup', f), wear || NONE);
    return;
  }
  // (grooming: her near arm alone, pointing to the right from `brushArm`'s shoulder, the brush in her hand)
  if (pose === 'borstelarm') {
    if (view !== 'side') return;
    const o = dollOf(who, look),
      { shoulder: at, arm: A } = brushArm(who, f),
      r = A * (1 - 0.09 * f),
      hand = [at[0] + r, at[1]],
      // (two halves, the elbow below the line between them)
      elbow = [at[0] + r * 0.5, at[1] + Math.sqrt(Math.max(0, A * A - r * r)) * 0.5];
    groomBrush(g, ...hand);
    const w = wear || NONE,
      on = ones(w);
    if (w.dress === 'verband') return wrapped(g, C(...at, ...hand, 8, 9), 8);
    piece(g, on ? on.c : o.skin, U(C(...at, ...elbow, 6.5, 7), C(...elbow, ...hand, 7, 8)));
    if (on) piece(g, o.skin, E(...hand, 6, 6), 0.4);
    else if (o.boy) sleeve(g, shirtCol(o, w), at, elbow);
    return;
  }
  const doll = dollOf(who, look),
    o = pose === 'sup' && view !== 'side' ? fromBehind(doll) : doll,
    R = rig(o, view, pose, f);
  // (lying on her back: what hangs down behind her, her hair or her wings, is squashed under her)
  if (pose === 'lig' && view === 'side') {
    g.save();
    g.beginPath();
    g.rect(R.cx - 34, -50, 400, 500);
    g.clip();
    kidSide(g, o, R, wear || NONE, eyes);
    g.restore();
    return;
  }
  if (R.hinge) {
    const { px, py, bend, dip } = R.hinge;
    g.save();
    g.translate(px, py + dip);
    g.rotate(bend);
    g.translate(-px, -py);
    kidSide(g, o, R, wear || NONE, eyes);
    g.restore();
  } else if (view === 'side') kidSide(g, o, R, wear || NONE, eyes);
  else if (R.dance) {
    // (all of her but her feet: legsApart puts those back)
    g.save();
    g.translate(R.dance.shift, R.dance.dip);
    kidFB(g, o, R, wear || NONE, eyes, view === 'back');
    g.restore();
  } else kidFB(g, o, R, wear || NONE, eyes, view === 'back');
}
/** the old way in: frame 0 stands, frames 1..WALK walk */
export const kidDraw = (who, view) => (g, f) => drawKid(g, who, { view, pose: f ? 'walk' : 'stand', f });

/** the balloon she holds is its own card on a thread (it floats above her, too far up to fit on her card): 80 x 100 */
export function drawBalloon(g) {
  piece(
    g,
    RED,
    U(
      E(40, 44, 30, 36),
      P([
        [34, 80],
        [46, 80],
        [40, 72]
      ])
    )
  );
  ink(g, 'rgba(255,255,255,.55)', E(28, 30, 6, 10, 0.5));
  ink(g, RED2, E(40, 79, 4, 2.2));
}
export const BALLOON = { w: 80, h: 100, size: 0.42, knot: [40, 84] };
