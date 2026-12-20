// Anna and Fenna as paper dolls. A doll is a few jointed pieces (legs and arms turn at the hip and the shoulder), so a
// pose is a handful of numbers (rig), not a new drawing; and what she wears is its own layer of paper pieces in five
// slots, the same five the stall sells (quest.js SHOP): head, neck, hand, dress, back.
//   drawKid(g, 'anna', { view: 'side' | 'front' | 'back', pose, f, wear: { head, neck, hand, dress, back }, eyes })
//   kidPoints('anna', view, pose, f) -> where her hand, the top of her head and her seat are (for things she holds or sits on)
// Plain (no pose, nothing on) she is drawn exactly as before the dolls had joints.
import { E, S, C, U, P, TAU, piece, ink, line, swing } from './cut.js';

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
    pony: 56
  }
};
/** what the stall sells, per slot (the ids of quest.js SHOP) */
export const WEAR = {
  head: ['strik', 'krans', 'hoed', 'kroon', 'pet'],
  neck: ['ketting'],
  hand: ['knuffel', 'ballon'],
  dress: ['jurkgeel', 'jurkblauw', 'jurkregenboog', 'onesie', 'verband', 'kerstpak'],
  back: ['vleugels']
};
/** stand and walk (twelve drawings), sitting, arms out in front to hold something, both arms up.
 *  'hold' and 'up' walk too when f is a walk drawing, so she can carry something along */
export const POSES = ['stand', 'walk', 'sit', 'hold', 'up', 'ride', 'floss'];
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
    bril: !!look.bril
  };
  const h = HAIRS[look.hair];
  if (h) [o.hair, o.hair2] = h;
  const s = SKINS[look.skin];
  if (s) [o.skin, o.skin2, o.cheek, o.mouth] = s;
  if (o.boy) [o.dress, o.dress2] = BOY_SHIRT[who] || BOY_SHIRT.anna;
  return o;
}

const DRESS = { kerstpak: ['#D63343', '#FFF9ED'], jurkgeel: ['#F7D04A', '#DDA92A'], jurkblauw: ['#7CC4EE', '#4E9CD4'] };
const RAINBOW = ['#F2879B', '#F7A968', '#F7D76A', '#9ED9A0', '#7CC4EE', '#BBA6EA'];
const RED = '#E8505B',
  RED2 = '#C23A48',
  GOLD = '#EBC35E',
  GOLD2 = '#C9993A',
  PEARL = '#FFFDF6',
  LEAF = '#7CC48A',
  WING_ = '#FFFDF8',
  WING2_ = '#CDBDF2';
const NONE = {};
/* the pink unicorn onesie (Oscar: "there needs to be a pink unicorn onesie for sale"): pink all over, arms and legs too,
   a hood with two ears and a golden horn, a rainbow mane down the hood and a rainbow tail */
const PINK = '#F7B6CF',
  PINK2 = '#E690B4',
  MANE = ['#F2879B', '#F7D76A', '#9ED9A0', '#7CC4EE', '#BBA6EA'];
const ones = wear => wear.dress === 'onesie';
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
function hornEars(g, x, y, r, tilt = 0) {
  for (const s of [-1, 1]) {
    const ex = x + s * r * 0.62 + tilt * 4,
      ey = y - r * 0.78;
    piece(
      g,
      PINK,
      S([
        [ex - 9, ey + 6],
        [ex - 4 + s * 3, ey - 18],
        [ex + 9, ey + 4]
      ]),
      0.7
    );
    ink(
      g,
      '#FBD9E6',
      S([
        [ex - 4, ey + 3],
        [ex - 1 + s * 2, ey - 10],
        [ex + 4, ey + 2]
      ])
    );
  }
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
function maneTuft(g, pts) {
  pts.forEach(([x, y], i) => piece(g, MANE[i % MANE.length], E(x, y, 6.5, 6.5), 0.5));
}
function tail(g, x, y, d) {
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
function rig(o, view, pose, f) {
  const s = f && (pose === 'walk' || pose === 'hold' || pose === 'up') ? swing(f) : 0,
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
    // riding (Oscar: "thats not how you sit on a horse/unicorn ... her legs need to go down a bit"): astride, the near leg hanging
    // down the unicorn's side over her dress, the far one hidden on the other side, her hands forward on the mane
    if (pose === 'ride') {
      r.over = true;
      r.hipN = [cx + 4, o.hem - 10];
      r.footN = [cx + 13, o.hem - 12 + L * 0.92];
      r.hipF = [cx - 2, o.hem - 12];
      r.footF = [cx + 1, o.hem - 2];
      r.handN = [cx + 24, sh + A * 0.78];
      r.handF = [cx + 12, sh + A * 0.86];
    }
    if (pose === 'hold') {
      r.handN = [cx + 13 + A * 0.95, sh + A * 0.3];
      r.handF = [cx + 2 + A * 1.05, sh + A * 0.42];
    }
    if (pose === 'up') {
      r.handN = [cx + 13 + A * 0.9, sh - A * 0.7];
      r.handF = [cx + 4 + A * 0.9, sh - A * 0.6];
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
  if (pose === 'sit') {
    r.legs = [
      [-9, L * 0.45],
      [9, L * 0.45]
    ];
    r.big = view === 'front';
    r.handL = [cx - w0 - 5, sh + A * 0.9];
    r.handR = [cx + w0 + 5, sh + A * 0.9];
  }
  if (pose === 'hold') {
    r.handL = [cx - 9, sh + A * 0.62];
    r.handR = [cx + 9, sh + A * 0.62];
    r.armsFront = view === 'front';
  }
  if (pose === 'up') {
    r.handL = [cx - w0 - 2 - A, sh - A * 0.75];
    r.handR = [cx + w0 + 2 + A, sh - A * 0.75];
  }
  // the floss from the front or the back: both arms straight and side by side, swung out to one side; her hips to the
  // other (`hip`: her feet stay put). `front` is the arm drawn over her dress: from the front the one crossing her
  // belly, from the back the one out on its own side (the other is behind her back)
  if (pose === 'floss') {
    const a = flossSwing(f),
      t = a * 0.8;
    r.hip = -a * 9;
    r.handL = [r.shL[0] + Math.sin(t) * A, sh + Math.cos(t) * A];
    r.handR = [r.shR[0] + Math.sin(t) * A, sh + Math.cos(t) * A];
    r.front = (a > 0) === (view !== 'back') ? 'L' : 'R';
  }
  if (pose === 'think') {
    r.think = true;
    r.elbowR = [cx + w0 + 12, sh + A * 0.6];
    r.handR = [cx + 10, o.headY + o.head + 1];
  }
  return r;
}
/** points on her card (drawing units, y down): `hand` holds a thread or a toy, `hold` is between her two hands,
 *  `top` is the top of her head, `seat` is where she sits */
export function kidPoints(who, view = 'side', pose = 'stand', f = 0) {
  const o = KID[who],
    r = rig(o, view, pose, f),
    top = [r.cx + (view === 'side' ? 4 : 0), o.headY - o.head - 8],
    seat = [r.cx, o.hem + 6];
  if (view === 'side')
    return { hand: r.handN, hold: [(r.handN[0] + r.handF[0]) / 2 + 6, (r.handN[1] + r.handF[1]) / 2], top, seat };
  const hand = view === 'front' ? r.handR : r.handL;
  return { hand, hold: [r.cx, (r.handL[1] + r.handR[1]) / 2], top, seat };
}

/* ---------- pieces every view shares ---------- */
const shoe = (g, col, [x, y], rx, toe) => piece(g, col, toe ? E(x + 5, y - 3, 7.5, rx) : E(x + 5, y + 6, rx, 7.5));
/** the dress, a little A, with a band at the hem; a bought dress is another colour, the rainbow one is six strips */
function dress(g, o, cx, wear) {
  if (o.boy && !ones(wear)) {
    shirt(g, o, cx, wear);
    return;
  }
  if (ones(wear)) {
    // the onesie: a rounded suit with a pale belly and three heart buttons
    const w1 = 24 + (o.hem - o.neck) * 0.04;
    piece(
      g,
      PINK,
      S([
        [cx - 16, o.neck - 4],
        [cx + 16, o.neck - 4],
        [cx + 19, o.neck + 10],
        [cx + w1, o.hem - 8],
        [cx + w1 - 4, o.hem + 8],
        [cx, o.hem + 12],
        [cx - w1 + 4, o.hem + 8],
        [cx - w1, o.hem - 8],
        [cx - 19, o.neck + 10]
      ])
    );
    ink(g, '#FBD9E6', E(cx, (o.neck + o.hem) / 2 + 6, 11, (o.hem - o.neck) * 0.3));
    for (let k = 0; k < 3; k++) ink(g, '#F58DB9', E(cx, o.neck + 10 + k * 13, 2.6, 2.6));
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
  if (wear.dress === 'kerstpak') {
    const y = o.hem - 15;
    piece(g, '#FFF9ED', C(cx,o.neck,cx,y,4));
    piece(g, '#483039', C(cx-22,y,cx+22,y,5));
    piece(g, '#FFC64A', C(cx-4,y,cx+4,y,6));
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
  } else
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
  wear.dress === 'jurkregenboog' ? RAINBOW[0] : DRESS[wear.dress] ? DRESS[wear.dress][0] : o.dress;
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
    ? PINK2
    : wear.dress === 'jurkregenboog'
      ? RAINBOW[5]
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
  if (eyes === 'up') y -= r * 0.45;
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
function wing(g, x, y, d, k = 1, far = false) {
  const m = pts => S(pts.map(([px, py]) => [x + px * d * k, y + py])),
    [WING, WING2] = far ? ['#E6DDF3', '#B6A3E2'] : [WING_, WING2_];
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
}
/** what she has on her head: a big red bow with dots, a wreath of flowers, a red sun hat, a crown.
 *  (hx, hy) is the middle of her head, r its size, `side` when seen from the side */
function headwear(g, kind, hx, hy, r, side) {
  if (kind === 'kerstmuts') {
    const y = hy - r * .68;
    piece(g, '#D63343', S([[hx-r,y],[hx-r*.75,y-22],[hx-6,y-35],[hx+20,y-29],[hx+r+5,y-3],[hx+r,y+3]]));
    piece(g, '#FFF9ED', C(hx-r,y,hx+r,y,8));
    piece(g, '#FFF9ED', E(hx+r+5,y+5,10,10));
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
    piece(g, '#3F6A9E', S([[hx - r - 2, b + 4], [hx - r, b - 18], [hx - 10, b - 30], [hx + 18, b - 29], [hx + r + 2, b - 16], [hx + r + 2, b + 4]]), 0.9);
    piece(g, '#E6B748', P([[hx - r - 1, b - 4], [hx + r + 1, b - 4], [hx + r + 1, b + 3], [hx - r - 1, b + 3]]), 0.6);
    piece(g, '#2C4A73', side ? S([[hx + r - 16, b], [hx + r + 24, b + 4], [hx + r + 20, b + 11], [hx + r - 16, b + 9]]) : E(hx, b + 6, r + 6, 6), 0.8);
    piece(g, '#FCF8F1', P([[hx - 7 + fw * 8, b - 22], [hx + 7 + fw * 8, b - 22], [hx + 7 + fw * 8, b - 12], [hx - 7 + fw * 8, b - 12]]), 0.4);
    ink(g, '#C0504D', P([[hx - 7 + fw * 8, b - 22], [hx + fw * 8, b - 16], [hx + 7 + fw * 8, b - 22]]));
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
  if (id === 'verband' || id === 'kerstpak') {
    g.save();
    g.translate(5, -17);
    g.scale(0.55, 0.55);
    drawKid(g, 'anna', { view: 'front', wear: { dress: id } });
    g.restore();
    return;
  }
  if (WEAR.head.includes(id)) {
    headwear(g, id, 60, id === 'kroon' ? 104 : id === 'hoed' ? 92 : id === 'krans' ? 96 : id === 'pet' ? 92 : 100, 34, false);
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
  if (id === 'vleugels') {
    g.save();
    g.translate(60, 62);
    g.scale(0.78, 0.78);
    g.translate(-60, -62);
    wing(g, 54, 64, -1, 0.9);
    wing(g, 66, 64, 1, 0.9);
    g.restore();
    return;
  } // (at full size the tips reached past the card's edges and were cut off: in the shop window, on the rail, in the shop sheet)
  if (id === 'onesie') {
    g.save();
    g.translate(60, 64);
    g.scale(0.92, 0.92);
    g.translate(-60, -58);
    for (const s of [-1, 1]) {
      piece(g, PINK2, C(60 + s * 12, 78, 60 + s * 14, 106, 9));
      piece(g, PINK, C(60 + s * 18, 50, 60 + s * 34, 74, 7, 8));
    }
    piece(
      g,
      PINK,
      S([
        [44, 42],
        [76, 42],
        [82, 70],
        [78, 90],
        [60, 94],
        [42, 90],
        [38, 70]
      ])
    );
    ink(g, '#FBD9E6', E(60, 72, 10, 15));
    piece(g, PINK, E(60, 30, 20, 17));
    ink(g, '#FBD9E6', E(60, 33, 12, 10));
    hornEars(g, 60, 34, 20);
    maneTuft(g, [
      [44, 20],
      [40, 30],
      [41, 40]
    ]);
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
    bunch(g, o, bx, by, -1, o.pony * 0.7 + 10, k);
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
function hairFrontBehind(g, o, R) {
  const { cx, k } = R,
    hy = o.headY,
    r = o.head;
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
      bunch(g, o, cx + d * (r + 2), hy - 6, d, o.pony * 0.7 + 10, k);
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
      bunch(g, o, cx + d * (r + 2), hy - 6, d, o.pony * 0.7 + 10, k);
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
function bandages(g, o, R, wear, eyes, side, back) {
  const { cx, sh } = R,
    x = cx + (side ? 4 : 0),
    y = o.headY;
  const wrap = (shape, pitch, shade = false) => {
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
  };
  if (wear.back && !back) {
    wing(g, cx - 10, sh, -1);
    if (!side) wing(g, cx + 10, sh, 1);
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
  if (!R.toe && !R.over) legs();
  arm(side ? 'F' : 'L', side);
  wrap(C(cx, sh, cx, o.hem - 16, 20, 23), 12);
  if (R.toe || R.over) legs();
  if (wear.neck && !back)
    beads(
      g,
      [-12, -6, 0, 6, 12].map(d => [cx + d, sh + 4 - Math.abs(d) * 0.4])
    );
  if (wear.hand === 'knuffel') rabbit(g, ...(side ? R.handN : back ? R.handL : R.handR));
  arm(side ? 'N' : 'R', false);
  if (back && wear.back) for (const s of [-1, 1]) wing(g, cx + s * 6, sh, s);
  wrap(E(x, y, o.head + 6, o.head + 4), 13);
  if (!back) {
    const mid = x + (side ? 13 : 0),
      gap = side ? 10 : 14;
    piece(g, o.skin, E(mid, y + 11, side ? 29 : 34, 17), 0);
    for (const s of [-1, 1]) eyeAt(g, mid + gap * s, y + 7, 4.7, eyes);
    smile(g, mid, y + 16, 0.4, Math.PI - 0.4, o.mouth);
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

function kidSide(g, o, R, wear, eyes) {
  if (wear.dress === 'verband') return bandages(g, o, R, wear, eyes, true, false);
  const { cx, sh } = R,
    hy = o.headY,
    r = o.head,
    legR = 8;
  // her wings seen from the side (Oscar: "side views its like they are behind the girls"): one wing behind her body was
  // mostly hidden by it and her ponytail. Now both stand out from her back: the far one in the shade, a little higher,
  // and the near one over the back of her dress, from her shoulder blade
  if (wear.back === 'vleugels') wing(g, cx - 2, sh - 14, -1, 1.05, true);
  // far leg and arm (in the shade); sitting, her legs lie on top of her dress and are drawn after it
  const on = ones(wear),
    sk = on ? PINK : o.skin,
    sk2 = on ? PINK2 : o.skin2;
  const boy = o.boy && !on,
    sc = shirtCol(o, wear),
    ho = on ? tucked(o) : o;
  const farLeg = () => {
    piece(g, sk2, C(...R.hipF, ...R.footF, legR));
    shoe(g, o.shoe2, R.footF, 12, R.toe);
    if (boy) shortLeg(g, R.hipF, R.footF, true);
  };
  const nearLeg = () => {
    piece(g, sk, C(...R.hipN, ...R.footN, legR));
    shoe(g, o.shoe, R.footN, 13, R.toe);
    if (boy) shortLeg(g, R.hipN, R.footN, false);
  };
  if (on) tail(g, cx - 18, o.hem - 14, 1);
  if (!R.toe && !R.over) farLeg();
  piece(g, sk2, C(...R.shF, ...R.handF, 6.5, 8));
  if (boy) sleeve(g, dress2(o, wear), R.shF, R.handF);
  hairSideBehind(g, ho, R);
  if (!R.toe && !R.over) nearLeg();
  dress(g, o, cx, wear);
  if (!o.boy || on) collar(g, o, cx);
  if (wear.back === 'vleugels') {
    wing(g, cx - 14, sh + 6, -1, 0.85);
    piece(g, WING_, E(cx - 13, sh + 8, 5, 6), 0.6);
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
  if (wear.hand === 'knuffel') rabbit(g, R.handN[0] + 2, R.handN[1] + 3);
  // near arm with a round hand (thinking, it is bent up to her chin: drawn after her face)
  if (!R.think) {
    piece(g, sk, C(...R.shN, ...R.handN, 6.5, 8));
    if (on) piece(g, o.skin, E(...R.handN, 6, 6), 0.4);
    if (boy) sleeve(g, sc, R.shN, R.handN);
  }
  // head: the hair behind, the face, then the hair on top with a fringe (and the clip)
  hairSideBack(g, ho, R);
  piece(g, o.skin, E(cx + 4, hy, r, r - 1));
  hairSideTop(g, ho, R);
  if (on) {
    piece(g, PINK, arc(cx + 4, hy, r - 8, r + 9, Math.PI * 0.62, Math.PI * 1.86));
    maneTuft(g, [
      [cx - r - 4, hy - 10],
      [cx - r - 2, hy + 4],
      [cx - r + 4, hy + 16],
      [cx - r + 2, hy - 24]
    ]);
    hornEars(g, cx + 6, hy, r, 0.6);
  }
  if (wear.head) headwear(g, wear.head, cx + 4, hy, o.style === 'krul' ? r + 8 : r, true);
  // face: two dot eyes (the far one a little smaller), rosy cheeks, a small smile
  const look = R.think && eyes === 'open' ? 'up' : eyes;
  eyeAt(g, cx + 28, hy + 6, 5, look);
  eyeAt(g, cx + 8, hy + 6, 4.3, look);
  ink(g, o.cheek || 'rgba(240,120,140,.45)', E(cx + 36, hy + 20, 8, 5.5));
  ink(g, o.cheek || 'rgba(240,120,140,.35)', E(cx + 2, hy + 20, 6, 4.5));
  if (R.think) {
    hmm(g, cx + 21, hy + 21, o.mouth);
    chinArm(g, sk, sk2, R.shN, R.elbowN, R.handN);
    if (boy) sleeve(g, sc, R.shN, R.elbowN);
  } else smile(g, cx + 20, hy + 18, 0.35, Math.PI - 0.5, o.mouth);
  if (o.bril)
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
/** the same girl seen walking towards us (back = false) or away from us (back = true) */
function kidFB(g, o, R, wear, eyes, back) {
  if (wear.dress === 'verband') return bandages(g, o, R, wear, eyes, false, back);
  const { cx, sh, thigh, k } = R,
    hy = o.headY,
    r = o.head,
    legR = 8,
    on = ones(wear),
    ho = on ? tucked(o) : o;
  const boy = o.boy && !on;
  // (`only` 'L' or 'R': that one arm, for the floss, where one is in front of her and the other behind)
  const arms = (col, only) => {
    const near = col === o.skin;
    if (on) col = near ? PINK : PINK2;
    const sc = boy && (near && !back ? shirtCol(o, wear) : dress2(o, wear));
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
  if (!back && wear.back === 'vleugels') {
    wing(g, cx + 12, sh + 2, 1);
    wing(g, cx - 12, sh + 2, -1);
  }
  // seen from the front her ponytail or her long hair peeks out beside her head; it swings as she walks
  if (!back) hairFrontBehind(g, ho, R);
  // legs: the one that steps lifts its foot a little
  for (const [sx, l] of R.legs) {
    piece(g, on ? (back ? PINK2 : PINK) : back ? o.skin2 : o.skin, C(cx + sx + hip, thigh, cx + sx, o.foot - 2 - l, legR));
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
  dress(g, o, cx, wear);
  if (hip) g.restore();
  if (!back) {
    if (!boy) collar(g, o, cx);
  } else if (!boy)
    piece(g, dress2(o, wear), U(E(cx - 6, o.neck + 16, 7, 4.5, 0.5), E(cx + 6, o.neck + 16, 7, 4.5, -0.5)), 0.5); // a little bow at the back of the dress
  if (!back && wear.neck === 'ketting')
    beads(
      g,
      [0, 1, 2, 3, 4, 5, 6].map(i => [cx + (i / 3 - 1) * 13, o.neck + 3 + Math.sin((i / 6) * Math.PI) * 15])
    );
  if (wear.hand === 'knuffel') {
    const h = back ? R.handL : R.handR;
    rabbit(g, h[0] + (back ? -1 : 1), h[1] + 3);
  }
  if (R.armsFront) arms(o.skin);
  if (R.front) arms(back ? o.skin2 : o.skin, R.front);
  if (back) {
    if (wear.back === 'vleugels') {
      wing(g, cx + 5, sh + 2, 1);
      wing(g, cx - 5, sh + 2, -1);
      piece(g, WING_, E(cx, sh + 4, 7, 9), 0.6);
    }
    // the back of her head is all hair (her ponytail hangs down the middle)
    piece(g, o.skin2, U(E(cx - r + 2, hy + 6, 7, 9), E(cx + r - 2, hy + 6, 7, 9))); // ears
    hairBack(g, ho, R);
    if (on) {
      piece(g, PINK, E(cx, hy - 3, r + 8, r + 5));
      maneTuft(g, [
        [cx, hy - r + 2],
        [cx, hy - r + 14],
        [cx, hy - 8],
        [cx, hy + 4],
        [cx, hy + 16],
        [cx, hy + 28]
      ]);
      hornEars(g, cx, hy, r);
      tail(g, cx + 4, o.hem - 12, -1);
    }
    if (wear.head) headwear(g, wear.head, cx, hy, o.style === 'krul' ? r + 8 : r, false);
    return;
  }
  // the face, straight on: hair behind at the sides, a fringe on top
  if (on) piece(g, PINK2, E(cx, hy - 1, r + 10, r + 7));
  hairFrontBack(g, ho, R);
  piece(g, o.skin, E(cx, hy, r, r - 1));
  hairFrontTop(g, ho, R);
  if (on) {
    piece(g, PINK, arc(cx, hy, r - 9, r + 9, Math.PI * 0.92, Math.PI * 2.08));
    maneTuft(g, [
      [cx - r - 6, hy - 14],
      [cx - r - 9, hy - 1],
      [cx - r - 8, hy + 12]
    ]);
    hornEars(g, cx, hy, r);
  }
  if (wear.head) headwear(g, wear.head, cx, hy, o.style === 'krul' ? r + 8 : r, false);
  const look = R.think && eyes === 'open' ? 'up' : eyes;
  eyeAt(g, cx - 14, hy + 8, 5, look);
  eyeAt(g, cx + 14, hy + 8, 5, look);
  ink(g, o.cheek || 'rgba(240,120,140,.45)', E(cx - 25, hy + 20, 7.5, 5));
  ink(g, o.cheek || 'rgba(240,120,140,.45)', E(cx + 25, hy + 20, 7.5, 5));
  if (R.think) {
    hmm(g, cx + 2, hy + 20, o.mouth);
    chinArm(g, on ? PINK : o.skin, on ? PINK2 : o.skin2, R.shR, R.elbowR, R.handR);
  } else smile(g, cx, hy + 17, 0.4, Math.PI - 0.4, o.mouth);
  if (o.bril)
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
}

/* ---------- asleep in bed: her pillow and her blanket are part of her drawing ----------
   (Oscar: the blanket "should be more like its part of the character", and the 3D pillow swallowed her head.) She is drawn
   from the front and the card is laid on its side; 'bedL': the bed's mattress is to the drawing's left (the pillow lies
   there, under her head), 'bedR' the other way. Her blanket goes from her chin to past her toes. While she pulls it up
   (getting into bed, set-huis.js) it is drawn part way: 'bedL0' no blanket yet, 'bedL1' over her legs, 'bedL2' to her
   tummy, then 'bedL' up to her chin; the same for 'bedR'. */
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

/** draw a sister: who 'anna' | 'fenna'; f is the walk drawing (1..WALK) when pose is 'walk' */
export function drawKid(g, who, { view = 'side', pose = 'stand', f = 0, wear = NONE, eyes = 'open', look } = {}) {
  if (wear?.dress === 'kerstpak') wear = { ...wear, head: 'kerstmuts' };
  if (pose === 'mri' || pose === 'mriCoil')
    return scanPatient(g, dollOf(who, look), wear || NONE, eyes, pose === 'mriCoil');
  const bm = /^bed([LR])([0-2])?$/.exec(pose || ''),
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
    const part = bm[2] === undefined ? 1 : [0, 0.45, 0.75][+bm[2]];
    if (part) quilt(g, o, who, R.cx, bed, part);
    return;
  }
  const o = dollOf(who, look),
    R = rig(o, view, pose, f);
  if (view === 'side') kidSide(g, o, R, wear || NONE, eyes);
  else kidFB(g, o, R, wear || NONE, eyes, view === 'back');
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
