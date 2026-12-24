// The drawings of the mud kitchen, one per ?v=: place, mix, moments, bowls, eaters
import { E, S, C, P, U, piece, ink, line, rng, cutout } from '../../game/cut.js';
import { FIGS, drawKid } from '../../game/figures.js';
import { PEOPLE3 } from '../../game/people3.js';
import { ANIMALS } from '../../game/animals.js';
import { THINGS } from '../../game/things.js';
import { mudTop as mudTop2, bowl, cake, splat, stand, stuck, cardOf, cardFrom, GRAIN, piece2, ink2, line2, mudColour, css, petal } from './mud.js';
import { BLOOM, WOOD, SOUP, FIRST } from './mixes.js';

const v = new URLSearchParams(location.search).get('v') || 'place', cv = document.getElementById('c'), g = cv.getContext('2d');
const size = (w, h) => { cv.width = w; cv.height = h; cv.style.width = w + 'px'; g.colour = true; };
const shot = await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = 'plate.jpg'; });
// (the shot without the unicorn that stood there: grass from further south over it)
const plate = (() => {
  const c = document.createElement('canvas'); c.width = shot.width; c.height = shot.height; const p = c.getContext('2d'); p.drawImage(shot, 0, 0);
  const t = document.createElement('canvas'); t.width = 170; t.height = 120; const q = t.getContext('2d');
  q.drawImage(shot, 455, 415, 170, 120, 0, 0, 170, 120); q.globalCompositeOperation = 'destination-in'; const f = q.createLinearGradient(0, 0, 0, 14); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, '#000'); q.fillStyle = f; q.fillRect(0, 0, 170, 120);
  p.drawImage(t, 463, 296); return c;
})();
const kid = (who, o = {}) => { const F = FIGS[who]; return cardFrom('kid' + who + JSON.stringify(o), F.w, F.h, q => { drawKid(q, who, { view: 'front', ...o }); if (o.dirt) for (const [x, y, r] of o.dirt) ink(q, '#7A5A3E', E(x, y, r, r * 0.8)); }, 3); };
const animal = (k, f, dirt) => { const F = ANIMALS[k] || THINGS[k]; return cardFrom('an' + k + f + !!dirt, F.w, F.h, q => { F.draw(q, f); dirt && dirt(q); }, 3); };
const grainOver = (x, y, w, h) => { g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.75; g.drawImage(GRAIN, x, y, w, h); g.restore(); };
const say = (t, x, y, s = 27, w = 420, al = 'center') => { g.save(); g.fillStyle = '#4B3D3D'; g.font = `600 ${s}px "Avenir Next", Avenir, "DejaVu Sans", sans-serif`; g.textAlign = al; let l = ''; const L = []; for (const q of t.split(' ')) { if (g.measureText(l + q).width > w) { L.push(l); l = ''; } l += q + ' '; } L.push(l); L.forEach((q, i) => g.fillText(q.trim(), x, y + i * s * 1.28)); g.restore(); };
const touch = (x, y) => { g.save(); g.strokeStyle = 'rgba(255,255,255,.95)'; g.fillStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 5; g.beginPath(); g.arc(x, y, 30, 0, 7); g.fill(); g.stroke(); g.restore(); };

/* ---------- the pieces ---------- */
const crate = kind => cardFrom('crate' + kind, 200, 130, q => {
  piece(q, '#8D6A48', P([[14, 46], [186, 46], [180, 112], [20, 112]]));
  const D = THINGS[kind];
  for (const [x, y, s] of [[34, 6, 0.42], [74, 0, 0.44], [112, 6, 0.42], [54, 28, 0.42], [94, 26, 0.42]]) { q.save(); q.translate(x, y); q.scale(s, s); D.draw(q, 0); q.restore(); }
  for (const y of [58, 86]) piece(q, '#D9B07C', P([[12, y], [188, y], [186, y + 22], [14, y + 22]]), 0.8);
  piece(q, '#C79A66', P([[14, 52], [32, 52], [34, 116], [18, 116]]), 0.8); piece(q, '#C79A66', P([[168, 52], [186, 52], [182, 116], [166, 116]]), 0.8);
}, 4);
const bucket = cardFrom('bucket', 150, 170, q => {
  piece(q, '#8A8F94', U(...Array.from({ length: 9 }, (_, i) => { const a = Math.PI + (i / 9) * Math.PI, b = Math.PI + ((i + 1) / 9) * Math.PI; return C(75 + Math.cos(a) * 54, 58 + Math.sin(a) * 46, 75 + Math.cos(b) * 54, 58 + Math.sin(b) * 46, 3.2); })));
  piece(q, '#9FB9C4', P([[16, 56], [134, 56], [116, 158], [34, 158]])); ink(q, '#8AA6B2', P([[104, 56], [134, 56], [116, 158], [94, 158]]));
  piece(q, '#B9CED6', E(75, 56, 60, 17), 0.6); ink(q, '#8FD0E0', E(75, 59, 53, 13)); ink(q, '#C9ECF3', E(62, 56, 22, 3.4, -0.05));
  piece(q, '#7E98A4', P([[20, 82], [130, 82], [128, 92], [22, 92]]), 0.5);
}, 4);
const ladle = cardFrom('ladle', 200, 130, q => { piece(q, '#8D6A48', C(78, 74, 184, 18, 6, 7)); piece(q, '#B98A5A', S([[8, 62], [92, 62], [84, 104], [50, 118], [16, 104]])); piece(q, '#8D6A48', E(50, 64, 41, 13), 0.4); ink(q, '#8FD0E0', E(50, 66, 34, 9)); ink(q, '#C9ECF3', E(42, 64, 14, 2.4)); }, 4);
const earth = cardFrom('earth', 230, 150, q => {
  piece(q, '#7A543A', S([[8, 136], [30, 92], [66, 50], [112, 26], [152, 52], [196, 96], [222, 136], [116, 146]]));
  ink(q, '#8C6446', S([[52, 100], [78, 58], [112, 38], [120, 60], [96, 90]])); ink(q, '#68452F', S([[140, 120], [170, 86], [202, 122], [180, 134]]));
  for (const [x, y, r] of [[74, 116, 8], [122, 88, 7], [156, 72, 6], [102, 128, 6], [40, 124, 7]]) piece(q, '#8C6446', E(x, y, r, r * 0.8), 0.5);
}, 4);
const trowel = cardFrom('trowel', 70, 170, q => { piece(q, '#E98F6C', C(35, 14, 35, 58, 9, 7)); piece(q, '#8A8F94', C(35, 60, 35, 84, 3.6)); piece(q, '#B9C2C8', S([[16, 84], [54, 84], [54, 130], [35, 162], [16, 130]])); ink(q, '#D5DBDF', S([[24, 92], [34, 92], [34, 146], [24, 126]])); }, 4);
const plank = (x, y, w, h, c, lift = 1) => piece2(g, c, P([[x, y + 2], [x + w, y], [x + w - 1, y + h], [x + 1, y + h - 1]]), lift);

/** the table seen from close by: its top from y0 down to y1 */
function tableTop(W, y0, y1, H) {
  const n = 4;
  for (let i = 0; i < n; i++) { const a = y0 + ((y1 - y0) * i ** 1.15) / n ** 1.15, b = y0 + ((y1 - y0) * (i + 1) ** 1.15) / n ** 1.15; plank(-10, a, W + 20, b - a + 5, ['#D3A873', '#CB9E69', '#D6AD79', '#CDA06B'][i], 0.4); const R = rng(i + 4); for (let k = 0; k < 7; k++) { const x = R() * W, l = 80 + R() * 220, y = a + 6 + R() * (b - a - 12); line2(g, 'rgba(122,84,58,.22)', 2, [[x, y], [x + l * 0.5, y + 2], [x + l, y]]); } }
  plank(-10, y1, W + 20, 30, '#A97C4F', 1.4); ink2(g, '#6F4E34', P([[-10, y1 + 30], [W + 10, y1 + 30], [W + 10, H], [-10, H]]));
}
function backdrop(W, H, sx, sy, sw) { g.save(); g.filter = 'blur(5px)'; g.drawImage(plate, sx, sy, sw, (sw * H) / W, -12, -12, W + 24, H + 24); g.restore(); }

/* ---------- the kitchen in its spot ---------- */
function kitchen(x, y, k, m) { // x: middle, y: its feet, k: px per unit of 100
  g.save(); g.translate(x, y); g.scale(k, k);
  g.save(); g.fillStyle = '#B08A5C'; g.globalAlpha = 0.85; g.beginPath(); S([[-200, -10], [-170, -52], [-40, -66], [120, -64], [205, -40], [214, 6], [130, 34], [-60, 38], [-180, 22]])(g); g.fill(); g.restore();
  ink2(g, 'rgba(60,50,20,.25)', E(30, 4, 190, 20));
  stand(g, earth, -186, 14, 74, 0, 1, 0.2); stand(g, trowel, -166, -8, 74, 0.3, 1, 0.2);
  const T = cardFrom('table', 340, 150, q => {
    for (const lx of [34, 286]) { piece(q, '#8D6A48', P([[lx, 34], [lx + 24, 34], [lx + 22, 142], [lx + 2, 142]])); ink(q, '#7A5A3E', P([[lx + 15, 34], [lx + 24, 34], [lx + 22, 142], [lx + 14, 142]])); }
    piece(q, '#B98A5A', P([[30, 112], [314, 112], [312, 124], [32, 124]]));
    piece(q, '#D3A873', P([[22, 12], [318, 12], [330, 36], [10, 36]])); line(q, 'rgba(122,84,58,.4)', 1.5, [[18, 23], [322, 23]]);
    piece(q, '#B98A5A', P([[10, 36], [330, 36], [329, 48], [11, 48]]), 0.6);
  }, 4);
  stand(g, T, 0, 6, 150, 0, 1, 0.3);
  stand(g, crate('appel'), -56, -19, 76, 0, 1, 0.2); stand(g, crate('peer'), 58, -19, 76, 0, 1, 0.2);
  bowl(g, 0, -158, 72, 0.34, m, 0.2, { drips: [1.9] });
  stand(g, cardOf('leaf'), -108, -112, 24, 1.2, 1, 0.2); stand(g, cardOf('pinkdaisy'), -92, -112, 40, 1.3, 1, 0.2);
  g.restore();
}
if (v === 'place') {
  size(1500, 626); g.drawImage(plate, 0, 0);
  // she and her sister behind it, looking at us over the bowl
  const y = 412, x = 532;
  stand(g, kid('anna', { pose: 'hold' }), x - 74, y - 38, 108, 0, 1, 0.2); stand(g, kid('fenna'), x + 72, y - 36, 124, 0, 1, 0.2);
  kitchen(x, y, 0.62, FIRST);
  stand(g, bucket, 682, 358, 46, 0, 1, 0.3); for (const [dx, dy] of [[0, 0], [-7, 13], [5, 20]]) ink2(g, '#BFE6F0', E(676 + dx, 270 + dy, 3, 5));
  g.save(); g.scale(-1, 1); stand(g, animal('hond', 3), -790, 440, 72, 0, 1, 0.3); g.restore();
}

/* ---------- close by ---------- */
function mixing(W, H, m, o = {}) {
  backdrop(W, H, 330, 170, 560);
  if (o.kids !== false) { stand(g, kid('anna', { pose: o.pose || 'stand', dirt: o.dirt }), o.ax || 440, 470, 420, 0, 1, 1); stand(g, kid('fenna'), o.fx || 1085, 470, 470, 0, 1, 1); }
  tableTop(W, 372, 588, H);
}
if (v === 'mix') {
  size(1500, 626); mixing(1500, 626, FIRST);
  stand(g, earth, 118, 470, 150); stand(g, trowel, 170, 420, 130, 0.35);
  stand(g, bucket, 268, 572, 190); 
  bowl(g, 760, 330, 300, 0.42, FIRST, 1, { drips: [0.7, 2.0] });
  stand(g, cardOf('pear'), 1172, 470, 105); stand(g, cardOf('apple'), 1262, 498, 100); stand(g, cardOf('grass'), 1370, 470, 100);
  stand(g, cardOf('yellowdaisy'), 1180, 560, 125, 1.35); stand(g, cardOf('pebble'), 1340, 568, 58); stand(g, cardOf('yellowleaf'), 1430, 560, 90, 0.7);
  touch(842, 405); grainOver(0, 0, 1500, 626);
}

/* ---------- moments ---------- */
const cell = (x, y, w, h, fn, t) => { g.save(); g.translate(x, y); g.shadowColor = 'rgba(70,45,50,.3)'; g.shadowBlur = 12; g.shadowOffsetY = 5; g.fillStyle = '#fcf8f1'; g.fillRect(-7, -7, w + 14, h + 14); g.shadowColor = 'transparent'; g.beginPath(); g.rect(0, 0, w, h); g.clip(); fn(w, h); grainOver(0, 0, w, h); g.restore(); say(t, x + w / 2, y + h + 44, 25, w - 10); };
const close = (w, h, y0 = 0.5) => { backdrop(w, h, 380, 190, 330); tableTop(w, h * y0, h * 0.95, h); };
if (v === 'moments') {
  size(1560, 1180); g.fillStyle = '#efe6d4'; g.fillRect(0, 0, 1560, 1180);
  const w = 480, h = 420;
  const before = { ...FIRST, stir: 0.0, stains: [['#E46A5C', 0.2]], things: [{ k: 'leaf', x: -0.5, y: -0.3, h: 100, rot: 0.9, flat: true }, { petal: '#F2C65C', x: 0.55, y: -0.3, rot: 0.4 }, { petal: '#F4A6C4', x: 0.62, y: 0.25, rot: 1.2 }] };
  cell(30, 30, w, h, (w, h) => { close(w, h); bowl(g, 240, 250, 190, 0.42, before, 0.8, { drips: [2] }); const c = mudColour(before);
    for (const [dx, hh, r] of [[-92, 58, -0.6], [-52, 92, -0.25], [52, 96, 0.25], [94, 60, 0.6]]) { g.save(); g.translate(240 + dx, 268); g.rotate(r); piece2(g, css(c, 1.1), S([[-13, 6], [-8, -hh * 0.6], [0, -hh], [0, -hh], [9, -hh * 0.6], [13, 6]]), 0.8); g.restore(); piece2(g, css(c, 1.1), E(240 + dx * 1.35, 268 - hh * 1.35, 7, 8), 0.7); }
    stuck(g, cardOf('apple'), 240, 272, 125, -0.25, 0.3, c, 0.02); }, 'An apple plops in and splashes. Petals just float down and stay on top.');
  const run = { ...FIRST, wet: 0.97, stir: 0.62, stains: [['#E9A08C', 0.5], ['#F2C65C', 0.2]], things: [{ k: 'apple', x: -0.45, y: -0.3, h: 105, rot: -0.3, sink: 0.55, coat: 0.04 }, { petal: '#F2C65C', x: 0.5, y: -0.3, rot: 0.4 }, { petal: '#F4A6C4', x: 0.1, y: 0.5, rot: 1.2 }] };
  cell(540, 30, w, h, (w, h) => { close(w, h); bowl(g, 240, 230, 200, 0.46, run, 0.85, { drips: [0.6, 1.4, 2.3] }); touch(330, 255); }, 'Lots of water: it swirls, laps over the edge, and your line closes again.');
  const thick = { ...FIRST, wet: 0, stir: 0.3, stains: [['#E46A5C', 0.3]], trail: { a: 0.45, turn: 6.35, r0: 0.5, r1: 0.52 }, things: [{ k: 'apple', x: -0.55, y: -0.35, h: 115, rot: -0.3, sink: 0.35 }, { k: 'leaf', x: 0.55, y: -0.45, h: 95, rot: 0.4, sink: 0.35 }] };
  cell(1050, 30, w, h, (w, h) => { close(w, h); bowl(g, 240, 230, 200, 0.46, thick, 0.85, { drips: [] }); touch(330, 255); }, 'Lots of earth: your finger leaves a deep groove that stays. The red of the apple runs through it in streaks.');
  cell(30, 620, w, h, (w, h) => { close(w, h, 0.42); ink2(g, 'rgba(50,32,24,.25)', E(250, 345, 170, 40));
    g.save(); g.translate(240, 205); g.rotate(2.72); bowl(g, 0, -60, 150, 0.2, { ...FIRST, things: [] }, 0.6, { drips: [] }); g.restore();
    line2(g, 'rgba(255,255,255,.8)', 5, [[70, 130], [54, 165], [56, 205]]); line2(g, 'rgba(255,255,255,.8)', 5, [[418, 120], [436, 152], [438, 192]]); }, 'Drag the bowl over by its rim. It turns upside down on the table.');
  cell(540, 620, w, h, (w, h) => { close(w, h, 0.42); cake(g, 235, 335, 135, FIRST, 0.75, { lean: 0.13 });
    line2(g, 'rgba(255,255,255,.75)', 5, [[72, 215], [60, 245], [66, 280]]); line2(g, 'rgba(255,255,255,.75)', 5, [[402, 205], [416, 238], [410, 275]]); }, 'Lift the bowl. The cake sways and holds, and what sank to the bottom is now on top.');
  cell(1050, 620, w, h, (w, h) => { close(w, h, 0.42); splat(g, 240, 320, 125, { ...SOUP }, 0.72); }, 'Too runny? Splat, all over the table. That is just as good.');
}

/* ---------- three bowls ---------- */
if (v === 'bowls') {
  size(1560, 1010); g.fillStyle = '#efe6d4'; g.fillRect(0, 0, 1560, 1010);
  [[BLOOM, 'Flowers, a little water, stirred halfway'], [WOOD, 'Pine cones, stones, a leaf, hardly any water. And a snail that was in the leaf'], [SOUP, 'Grass, fruit, leaves and three ladles of brook water']].forEach(([m, t], i) => {
    const x = 30 + i * 510; cell(x, 30, 480, 860, (w, h) => {
      g.save(); g.fillStyle = '#A6BB55'; g.fillRect(0, 0, w, h); g.restore(); tableTop(w, 150, 400, 430); g.save(); g.translate(0, 430); g.fillStyle = '#A6BB55'; g.fillRect(0, 0, w, 430); tableTop(w, 175, 385, 430); g.restore();
      bowl(g, 240, 205, 205, 0.45, m, 0.86, { drips: m.wet > 0.7 ? [0.7, 1.5, 2.2] : [2] });
      if (m === SOUP) splat(g, 240, 730, 140, m, 0.8); else cake(g, 240, 755, 145, m, 0.8);
    }, t); });
}

/* ---------- who gets it ---------- */
if (v === 'eaters') {
  size(1560, 630); g.fillStyle = '#efe6d4'; g.fillRect(0, 0, 1560, 630);
  const lawn = (w, h) => { g.save(); g.filter = 'blur(1px)'; g.drawImage(plate, 600, 150, 430, (430 * h) / w, 0, 0, w, h); g.restore(); };
  cell(30, 30, 480, 420, (w, h) => { lawn(w, h); cake(g, 330, 372, 66, FIRST, 0.4); const c = css(mudColour(FIRST));
    stand(g, animal('hond', 0, q => { for (const [x, y, r] of [[174, 93, 11], [184, 87, 8], [163, 95, 9], [170, 103, 7], [152, 91, 5]]) ink(q, c, E(x, y, r, r * 0.75)); }), 160, 385, 200, 0.06, 1, 0.8);
    for (const [x, y, r] of [[262, 262, 7], [286, 238, 5], [300, 272, 6], [274, 296, 5]]) piece2(g, c, E(x, y, r, r * 0.85), 0.8); }, 'The dog really eats it, gets a mud beard, and shakes it off over everyone.');
  cell(540, 30, 480, 420, (w, h) => { lawn(w, h); const F = PEOPLE3.plukster; stand(g, cardFrom('pl', F.w, F.h, q => F.draw(q, 1), 3), 150, 398, 330, 0, 1, 0.8);
    stand(g, kid('anna', { view: 'side', pose: 'hold' }), 375, 398, 255, 0, -1, 0.8); cake(g, 272, 310, 44, BLOOM, 0.27); }, 'The flower lady says yum and pretends to take a bite. Behind her back it goes into the flower bed.');
  cell(1050, 30, 480, 420, (w, h) => { close(w, h, 0.56); cake(g, 215, 372, 105, BLOOM, 0.6);
    stand(g, animal('vogel', 1), 360, 170, 130, -0.15, 1, 0.8); stand(g, cardOf('yellowdaisy'), 414, 88, 100, 2.7, 1, 0.6); }, 'Leave it on the table, and a blackbird flies off with whatever sticks out on top.');
}

const basin = cardFrom('basin', 150, 90, q => { piece(q, '#EFE4CF', S([[14, 24], [136, 24], [128, 58], [104, 82], [46, 82], [22, 58]])); piece(q, '#6E9DC4', E(75, 24, 66, 16), 0.6); ink(q, '#D9CBB2', E(75, 25, 58, 11)); ink(q, '#7A543A', E(82, 29, 34, 5)); }, 4);
/* ---------- second round: all of it in the island's own view, no closer camera (Oscar: "i dont want it to be like a game room") ---------- */
if (v === 'island1' || v === 'island2') {
  const done = v === 'island2', m = done ? { ...FIRST, stir: 0.8, things: [{ petal: '#F2C65C', x: -0.5, y: 0.3, rot: 0.4 }] } : FIRST;
  size(1500, 626); g.drawImage(plate, 0, 0);
  g.save(); g.fillStyle = '#B08A5C'; g.globalAlpha = 0.85; g.beginPath(); S([[372, 440], [430, 392], [620, 366], [900, 372], [1150, 392], [1236, 440], [1190, 500], [960, 528], [640, 532], [440, 500]])(g); g.fill(); g.restore();
  const shade = (x, y, w, h) => ink2(g, 'rgba(60,45,20,.26)', E(x, y, w, h));
  // she and her sister at the far side of the tub
  shade(520, 392, 40, 8);
  stand(g, kid('anna', { pose: 'hold' }), 528, 384, 118, 0, 1, 0.3); if (!done) stand(g, kid('fenna'), 784, 384, 134, 0, 1, 0.3);
  shade(425, 474, 84, 13); stand(g, earth, 418, 484, 108, 0, 1, 0.2); stand(g, trowel, 424, 420, 72, 0.3, 1, 0.2);
  shade(668, 500, 178, 24); bowl(g, 655, 412, 178, 0.36, m, 0.55, { deep: 0.46, drips: [0.8, 2.1] });
  shade(868, 424, 34, 7); stand(g, bucket, 866, 428, 76, 0, 1, 0.3);
  for (const [dx, dy] of [[0, 0], [-6, 14], [6, 22]]) ink2(g, '#BFE6F0', E(866 + dx, 318 + dy, 3.4, 5.6));
  // the crates, big and open, where a finger gets at them
  shade(985, 440, 72, 10); stand(g, crate('appel'), 985, 446, 98, 0, 1, 0.3); shade(1132, 440, 72, 10); stand(g, crate('peer'), 1132, 446, 98, 0, 1, 0.3);
  // the plank the cakes are tipped out on
  shade(1010, 528, 130, 12);
  piece2(g, '#8D6A48', P([[905, 500], [929, 500], [927, 530], [907, 530]]), 0.6); piece2(g, '#8D6A48', P([[1091, 500], [1115, 500], [1113, 530], [1093, 530]]), 0.6);
  piece2(g, '#f7f1e5', P([[888, 474], [1132, 474], [1144, 508], [876, 508]]), 1); piece2(g, '#D3A873', P([[891, 477], [1129, 477], [1138, 496], [882, 496]]), 0); piece2(g, '#B98A5A', P([[880, 496], [1140, 496], [1140, 506], [880, 506]]), 0.3);
  if (done) {
    cake(g, 985, 490, 56, FIRST, 0.33); stand(g, basin, 1096, 494, 50, 0, 1, 0.3);
    stand(g, kid('fenna', { view: 'side', pose: 'hold' }), 842, 540, 140, 0, 1, 0.3);
    g.save(); g.scale(-1, 1); stand(g, animal('hond', 0), -1190, 540, 82, 0, 1, 0.3); g.restore();
  } else {
    stand(g, cardOf('leaf'), 915, 494, 34, 1.2, 1, 0.3); stand(g, cardOf('pinkdaisy'), 950, 496, 52, 1.35, 1, 0.3); stand(g, cardOf('pebble'), 996, 494, 20, 0, 1, 0.3); stand(g, cardOf('cone'), 1026, 495, 32, 0.2, 1, 0.3);
    g.save(); g.scale(-1, 1); stand(g, animal('hond', 3), -1225, 520, 80, 0, 1, 0.3); g.restore();
    stand(g, basin, 1088, 494, 50, 0, 1, 0.3); stand(g, cardOf('apple'), 655, 338, 46, -0.2, 1, 0.4); touch(655, 318);
  }
}

/* ---------- third round (Oscar, of the big tub in the game: "feels really out of place such a large tub ... take a step back"): nothing bigger than
   the girls would really have. bank: the mud is the ground itself, where the brook wets its bank. planks: a play kitchen of old planks ---------- */
if (v === 'bank' || v === 'planks') {
  const shot2 = await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = 'plate2.jpg'; });
  size(1500, 626); g.drawImage(shot2, 0, 0);
  const patch = (sx, sy, w, h, x, y, o = 6) => { const t = document.createElement('canvas'); t.width = w; t.height = h; const q = t.getContext('2d'); q.filter = `blur(${o}px)`; q.fillRect(o * 2, o * 2, w - o * 4, h - o * 4); q.filter = 'none'; q.globalCompositeOperation = 'source-in'; q.drawImage(shot2, sx, sy, w, h, 0, 0, w, h); g.drawImage(t, x, y); };
  patch(725, 291, 190, 180, 915, 294); // (the girl and the unicorn that stood there)
  for (const x of [-60, 180, 420, 560]) patch(430, 445, 420, 170, x, 515, 14);
  const shade = (x, y, w, h) => ink2(g, 'rgba(60,45,20,.26)', E(x, y, w, h));
  const box = (key, w, h, fn) => cardFrom(key, w, h, fn, 4);
  const pot = (col, rim, mud) => box('pot' + col + mud, 110, 80, q => { piece(q, col, C(8, 40, 102, 40, 6, 6)); piece(q, col, P([[16, 24], [94, 24], [90, 74], [20, 74]])); piece(q, rim, E(55, 24, 42, 11), 0.5); if (mud) ink(q, mud, E(55, 25, 35, 8)); else ink(q, '#5d5a5c', E(55, 25, 35, 8)); });
  const pan = (col) => box('pan' + col, 60, 110, q => { piece(q, '#8D6A48', C(30, 8, 30, 58, 4.5)); piece(q, col, E(30, 80, 25, 25)); ink(q, 'rgba(255,255,255,.25)', E(26, 76, 14, 14)); });
  const spoon = box('spoon', 40, 200, q => { piece(q, '#B98A5A', C(20, 10, 20, 150, 4.5, 5)); piece(q, '#B98A5A', E(20, 170, 13, 21)); });
  const kidAt = (who, x, y, h, o, flip = 1) => { shade(x + 14, y - 3, h * 0.28, 7); stand(g, kid(who, o), x, y, h, 0, flip, 0.3); };
  if (v === 'bank') {
    const X = 640, Y = 392, m = { ...FIRST, wet: 0.45, stir: 0.78, stains: [['#E46A5C', 0.12], ['#F2C65C', 0.1]], trail: { a: 0.3, turn: 5.2, r0: 0.3, r1: 0.6 }, things: [{ petal: '#F2C65C', x: 0.2, y: -0.25, rot: 0.4 }, { petal: '#F4A6C4', x: 0.34, y: 0.1, rot: 1.2 }, { petal: '#F2C65C', x: -0.2, y: 0.4, rot: 2 }] };
    const shape = k => [[-262, -10], [-214, -52], [-120, -72], [-60, -98], [40, -96], [90, -70], [190, -62], [262, -18], [238, 34], [120, 62], [10, 72], [-130, 66], [-226, 36]].map(([a, b]) => [X + a * k * 0.72, Y + b * k * 0.78]);
    // wet, trodden edge, then the mud itself, open to the brook at the back
    ink2(g, 'rgba(112,120,52,.55)', S(shape(1.13))); piece2(g, '#9B7650', S(shape(1.05)), 0.3);
    g.save(); g.beginPath(); S(shape(0.98))(g); g.clip(); mudTop2(g, X, Y, 205, 0.42, m); g.restore();
    ink2(g, 'rgba(159,214,222,.85)', S([[X - 48, Y - 74], [X - 14, Y - 76], [X + 28, Y - 75], [X + 18, Y - 58], [X - 18, Y - 52], [X - 38, Y - 60]]));
    // her steps in the mud
    for (const [a, b] of [[-150, 2], [-128, 18], [-104, 30], [-76, 22]]) { ink2(g, 'rgba(70,44,30,.55)', E(X + a, Y + b, 13, 6, 0.2)); }
    for (const [x, y, h] of [[430, 370, 46], [454, 352, 40], [838, 362, 40], [500, 452, 32]]) stand(g, cardOf('grass'), x, y, h, 0, 1, 0.2);
    stuck(g, cardOf('apple'), X + 40, Y + 26, 32, -0.2, 0.35, [128, 90, 62], 0.02); stuck(g, cardOf('yellowleaf'), X - 40, Y + 40, 28, 0.5, 0.3, [128, 90, 62], 0.02);
    // one stamps, the other stirs with a stick
    kidAt('anna', 590, 396, 122, { dirt: [[60, 190, 8], [82, 176, 6]] });
    for (const [x, y, r] of [[548, 366, 6], [534, 386, 4], [634, 364, 6], [644, 386, 4]]) piece2(g, '#7E5B40', E(x, y, r, r), 0.6);
    kidAt('fenna', 868, 424, 138, { view: 'side', pose: 'hold' }, -1);
    line2(g, '#f7f1e5', 11, [[840, 362], [744, 408]]); line2(g, '#8D6A48', 7, [[842, 361], [742, 409]]);
    // a plank on two logs with three ordinary pots, and what is there to throw in
    shade(1090, 470, 130, 11);
    for (const x of [1000, 1172]) { piece2(g, '#8D6A48', P([[x - 16, 436], [x + 16, 436], [x + 15, 468], [x - 15, 468]]), 0.6); }
    piece2(g, '#D3A873', P([[968, 424], [1204, 424], [1212, 438], [960, 438]]), 0.8);
    stand(g, pot('#6E9DC4', '#EFE4CF', '#7E5B40'), 1008, 430, 40, 0, 1, 0.3); stand(g, pot('#D98C6A', '#EFE4CF'), 1086, 430, 34, 0, 1, 0.3); cake(g, 1160, 428, 22, FIRST, 0.14);
    stand(g, crate('appel'), 1296, 470, 66, 0, 1, 0.3);
  } else {
    // counter, back wall with hooks, a bowl sunk in it, a stove painted on; all of it as high as they are
    const K = box('oldplanks', 340, 250, q => {
      for (const x of [26, 300]) piece(q, '#8D6A48', P([[x, 10], [x + 14, 10], [x + 14, 240], [x, 240]]));
      for (const [y, c] of [[24, '#C79A66'], [50, '#D3A873'], [76, '#C08F5C']]) piece(q, c, P([[18, y], [322, y + 2], [322, y + 25], [18, y + 23]]), 0.5);
      piece(q, '#B98A5A', P([[24, 150], [164, 150], [164, 236], [24, 236]]), 0.6); piece(q, '#EFE4CF', P([[176, 150], [316, 150], [316, 236], [176, 236]]), 0.6);
      piece(q, '#5d5a5c', P([[196, 180], [296, 180], [296, 224], [196, 224]]), 0.4); ink(q, '#E98F6C', S([[214, 222], [226, 194], [240, 210], [252, 190], [268, 222]]));
      for (const x of [200, 224, 248]) piece(q, '#6E9DC4', E(x, 165, 6, 6), 0.4);
      ink(q, '#8D6A48', P([[92, 152], [96, 152], [96, 234], [92, 234]])); piece(q, '#EFE4CF', E(82, 190, 4, 4), 0.3); piece(q, '#EFE4CF', E(106, 190, 4, 4), 0.3);
      piece(q, '#D3A873', P([[12, 126], [328, 126], [336, 152], [4, 152]]), 0.8);
    });
    g.save(); g.fillStyle = '#C9B083'; g.globalAlpha = 0.8; g.beginPath(); S([[420, 470], [450, 430], [560, 408], [760, 404], [900, 426], [940, 466], [860, 500], [660, 512], [480, 502]])(g); g.fill(); g.restore();
    shade(690, 474, 180, 12); stand(g, K, 680, 480, 214, 0, 1, 0.4);
    for (const [x, c, h] of [[590, '#6E9DC4', 54], [632, '#B9C2C8', 48], [776, '#D98C6A', 52]]) stand(g, pan(c), x, 354, h, 0, 1, 0.3); stand(g, spoon, 704, 350, 56, 0, 1, 0.3);
    bowl(g, 616, 370, 46, 0.32, FIRST, 0.17, { deep: 0.6, drips: [1.6] });
    stand(g, pot('#6E9DC4', '#EFE4CF', '#7E5B40'), 742, 378, 40, 0, 1, 0.3); cake(g, 800, 376, 18, FIRST, 0.12);
    kidAt('anna', 520, 492, 128, { view: 'side', pose: 'hold' }, 1);
    line2(g, '#f7f1e5', 9, [[546, 436], [606, 372]]); line2(g, '#B98A5A', 5, [[545, 437], [606, 372]]);
    kidAt('fenna', 862, 494, 142, { view: 'side', pose: 'hold' }, -1); stand(g, cardOf('apple'), 834, 438, 26, 0, 1, 0.3);
    shade(420, 494, 46, 7); stand(g, earth, 412, 500, 58, 0, 1, 0.2); stand(g, trowel, 418, 466, 42, 0.3, 1, 0.2);
    shade(956, 474, 24, 5); stand(g, bucket, 952, 480, 54, 0, 1, 0.3);
    stand(g, crate('appel'), 1056, 484, 66, 0, 1, 0.3); stand(g, crate('peer'), 1164, 484, 66, 0, 1, 0.3);
  }
}
document.title = 'ready';
