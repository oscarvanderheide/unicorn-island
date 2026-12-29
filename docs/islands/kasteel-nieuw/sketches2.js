// The gardens, the rooms, the tower, the ride and the dance: more sketches in the shape of a phone lying down.
import * as T from './stage.js';
import { sea, cloud, gust, frame, lawn, tuft } from './sketches.js';
const { E, S, C, U, P, piece, ink, line, COL: K, set, card, castleDraw, pufferDraw, cloudShape, curve, coin, mattress, thought, cypress, roundTree, sky, hill, words } = T;
const W = 1500, TOP = 92, H = 718;
const rnd = s => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const box = (g, col, x, y, w, h, l = 1) => piece(g, col, P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]), l);
const day = (g, y = 250, green = '#9CCB84') => { sky(g, W, H, '#8CCFD8', '#D7EFE6'); sea(g, y - 40, 60); lawn(g, y, green); };
/** the small hand puffer, pointing right */
const hand = (g, x, y, k = 1, flip = 1) => { g.save(); g.translate(x, y); g.scale(k * flip, k); piece(g, '#E9849F', P([[0, -20], [10, -26], [20, -20], [30, -26], [40, -20], [40, 20], [30, 26], [20, 20], [10, 26], [0, 20]])); piece(g, K.gold2, C(42, 0, 58, 0, 7)); piece(g, '#F4A6C4', S([[56, -6], [84, -22], [92, 0], [84, 22], [56, 6]])); g.restore(); };
const daisy = (g, x, y) => { for (let i = 0; i < 5; i++) ink(g, '#fff', E(x + Math.cos(i * 1.26) * 5, y + Math.sin(i * 1.26) * 5, 4, 4)); ink(g, K.gold, E(x, y, 3.4, 3.4)); };
const foam = (g, x, y, w, h, seed) => { piece(g, '#FFFFFF', cloudShape(x, y, w, h, seed), 1); };

function lake(g) {
  day(g, 236);
  for (let i = 0; i < 9; i++) cypress(g, 1010 + i * 58, 262 + (i % 2) * 4, 104 + (i % 3) * 8);
  piece(g, '#6DB3BE', S([[-60, 290], [300, 262], [860, 262], [1240, 300], [1330, 400], [1180, 520], [760, 588], [260, 570], [-60, 520]]));
  for (const [x, y, w] of [[180, 330, 120], [560, 520, 140], [900, 340, 110], [380, 440, 90]]) line(g, 'rgba(255,255,255,.55)', 4, curve([[x, y], [x + w / 2, y - 7], [x + w, y]]));
  const p = set(g, 104);
  p('monster', 150, 420, { k: 0.95 }); for (const [x, y, k] of [[268, 410, 0.8], [386, 404, 0.74], [492, 398, 0.66]]) p('monster', x, y, { f: 1, k });
  p('anna', 388, 326, { pose: 'sprong', k: 0.9 });
  p('queenTub', 760, 452, { rot: -0.05, k: 1.15 });
  gust(g, [[1090, 520], [1000, 500], [920, 470], [880, 420], [915, 400], [925, 430]], 12); gust(g, [[1090, 550], [980, 552], [880, 510]], 11);
  for (const [x, y, w, h, s] of [[60, 588, 260, 60, 3], [330, 616, 280, 66, 7], [620, 630, 240, 60, 13], [860, 612, 200, 50, 17]]) foam(g, x, y, w, h, s);
  lawn(g, 640, '#A9D68E');
  foam(g, 150, 650, 190, 60, 23); foam(g, 420, 664, 110, 34, 29);
  const n = set(g, 118);
  n('fenna', 1190, 640, { flip: true, view: 'side' }); hand(g, 1142, 574, 0.95, -1);
  n('baby', 300, 706); foam(g, 286, 628, 104, 34, 31); foam(g, 350, 606, 40, 20, 37);
  n('princess', 540, 708, { f: 1 }); foam(g, 546, 644, 50, 26, 41); foam(g, 548, 536, 74, 26, 43);
  n('frog', 820, 704, { k: 1.1 }); n('eendje', 930, 704, { k: 1.4 }); card(g, 70, 40, q => { piece(q, K.gold, P([[8, 34], [4, 8], [20, 20], [34, 4], [48, 20], [64, 8], [60, 34]])); }, 912, 640, { t: [0.55, 0, 0, 0.55, 0, 0], border: 3 });
  for (const [x, y, r] of [[660, 250, 15], [820, 190, 22], [900, 262, 11], [600, 180, 12], [720, 140, 17], [980, 200, 14]]) { ink(g, 'rgba(255,255,255,.35)', E(x, y, r, r)); ink(g, 'rgba(255,255,255,.9)', E(x - r * 0.35, y - r * 0.35, r * 0.25, r * 0.25)); }
  for (const [x, y] of [[1010, 690], [1290, 680], [1400, 700], [1050, 660]]) daisy(g, x, y);
  frame(g, '4', 'The queen’s lake', 'She has no oars, so they puff her to the shore. The moment the tub’s lion feet touch the grass it trots off by itself, queen and all.');
}

function tree(g) {
  day(g, 250, '#84B878');
  for (const [x, y, r, c] of [[90, 330, 46, '#7DB56A'], [240, 306, 38, '#5F9A66'], [1130, 310, 42, '#5F9A66'], [1290, 326, 50, '#7DB56A'], [1440, 318, 44, '#5F9A66'], [400, 296, 32, '#7DB56A']]) roundTree(g, x, y, r, c);
  lawn(g, 420, '#92C583');
  piece(g, '#8D6A48', P([[690, 100], [820, 100], [830, 480], [870, 540], [640, 540], [682, 480]]));
  for (const [x, y0, y1] of [[712, 130, 470], [752, 120, 500], [792, 140, 480]]) line(g, 'rgba(60,40,30,.22)', 5, curve([[x, y0], [x + 8, (y0 + y1) / 2], [x - 6, y1]]));
  // the beard, twice round the trunk and off to the girl
  const band = (y, dy) => { piece(g, '#F6F1E6', P([[676, y], [838, y + dy], [838, y + dy + 34], [676, y + 34]]), 1); for (const k of [10, 20]) line(g, 'rgba(150,140,130,.35)', 2, [[684, y + k], [830, y + dy + k]]); };
  band(300, 34); band(390, 34);
  line(g, 'rgba(60,40,40,.2)', 34, curve([[830, 446], [930, 520], [1050, 520], [1130, 566]].map(([x, y]) => [x + 4, y + 9])));
  line(g, '#F6F1E6', 32, curve([[826, 440], [930, 512], [1050, 512], [1130, 560]])); line(g, 'rgba(150,140,130,.35)', 2, curve([[830, 436], [932, 506], [1050, 506], [1126, 552]]));
  // the crown of the tree and the chair
  piece(g, '#4F8F62', U(E(750, 96, 330, 92), E(520, 140, 150, 66), E(980, 140, 150, 66)));
  piece(g, '#5FA070', U(E(690, 110, 200, 56), E(890, 118, 130, 48)));
  const p = set(g, 118);
  line(g, '#F6F1E6', 34, curve([[590, 236], [640, 290], [690, 316]]));
  box(g, '#8D6A48', 516, 300, 116, 12); line(g, '#C9A25A', 5, [[524, 300], [524, 180]]); line(g, '#C9A25A', 5, [[624, 300], [624, 180]]);
  p('koningMuts', 570, 306, { k: 0.95, f: 1 });
  p('anna', 1186, 646, { view: 'side', pose: 'trek', flip: true });
  
  p('crownBasket', 330, 640, { k: 1.35 }); p('baby', 470, 672, { flip: true });
  p('princess', 1360, 690, { flip: true }); p('quail', 1250, 700);
  p('fenna', 980, 690, { pose: 'wijs', flip: true });
  // what falls out of the beard
  piece(g, '#D9A95F', P([[868, 330], [916, 318], [920, 334], [872, 346]])); piece(g, '#8FBF6A', P([[870, 340], [920, 328], [921, 333], [871, 345]]), 0.3); piece(g, '#F3D9A4', P([[864, 316], [914, 304], [917, 318], [868, 330]]));
  piece(g, '#B79AD9', P([[900, 400], [960, 416], [957, 428], [897, 412]])); for (let i = 0; i < 7; i++) line(g, '#B79AD9', 4, [[902 + i * 8.6, 413 + i * 2.2], [898 + i * 8.6, 430 + i * 2.2]]);
  for (const [x, y] of [[120, 660], [220, 690], [700, 690], [610, 630], [1260, 700]]) daisy(g, x, y);
  frame(g, '5', 'The king in the tree', 'His beard is wound round the trunk. Walk round with the end of it and he comes down, turning. His crown is occupied: five corgi puppies sleep in it.');
}

function snails(g) {
  day(g, 240, '#A9CF7E');
  // the stands
  for (let i = 0; i < 12; i++) piece(g, i % 2 ? '#FCF8F1' : '#D9594C', P([[330 + i * 70, 214], [400 + i * 70, 214], [404 + i * 70, 268], [365 + i * 70, 282], [326 + i * 70, 268]]), 0.6);
  box(g, '#B98B5A', 320, 330, 860, 16); box(g, '#A5794A', 320, 346, 860, 46);
  const h = set(g, 80); for (let i = 0; i < 9; i++) h('quail', 390 + i * 90, 332, { flip: i > 4, rot: i === 2 || i === 6 ? 0.25 : 0 });
  lawn(g, 392, '#C3D98A');
  const t = curve([[250, 566], [480, 600], [700, 540], [920, 560], [1240, 566]]);
  line(g, 'rgba(120,150,120,.35)', 44, t.map(([x, y]) => [x, y + 5])); line(g, 'rgba(235,250,245,.95)', 38, t); line(g, 'rgba(255,255,255,1)', 8, t.map(([x, y]) => [x, y - 9]));
  const p = set(g, 104);
  p('snail', 230, 578, { k: 1.25 }); p('ridder', 214, 476, { k: 1.02 }); p('duster', 330, 452, { k: 1.4, rot: 0.06 });
  p('snail', 1270, 578, { f: 1, k: 1.25, flip: true }); p('ridder', 1286, 476, { k: 1.02, flip: true }); p('duster', 1170, 452, { k: 1.4, rot: -0.06, flip: true });
  const n = set(g, 112);
  const u = curve([[640, 690], [500, 700], [380, 668], [470, 640], [640, 656], [860, 676]]);
  line(g, 'rgba(235,250,245,.95)', 34, u); line(g, '#fff', 7, u.map(([x, y]) => [x, y - 8]));
  n('snail', 930, 694, { k: 0.95 }); n('fenna', 918, 612, { k: 0.95, view: 'side', pose: 'sit' });
  n('anna', 560, 682, { pose: 'whee', rot: -0.12 }); n('baby', 380, 690, { k: 0.9 });
  // the spoon in the pudding
  piece(g, '#B08F6A', S([[1360, 704], [1356, 650], [1400, 628], [1462, 632], [1486, 668], [1484, 706]])); piece(g, '#8D6A48', C(1420, 640, 1430, 574, 7, 7)); piece(g, '#8D6A48', E(1431, 566, 12, 9), 0.5);
  frame(g, '6', 'The snail tournament', 'They have been charging at each other since this morning. On a snail’s shining track everything goes fast, and she can draw one wherever she likes.');
}

function hillside(g) {
  day(g, 300, '#A9CF7E');
  hill(g, '#B7D79A', curve([[-20, 560], [250, 470], [620, 400], [900, 404], [1230, 480], [1530, 590]]), H + 20);
  const cols = ['#F4A6C4', '#8CC3C9', '#F2C14E', '#B79AD9', '#9BD3A8', '#E98A6D'], r = rnd(9);
  // the lump: a jester half out
  const p = set(g, 104);
  for (let i = 0; i < 13; i++) {
    const y = 612 - i * 27, dx = (r() - 0.5) * 30;
    if (i === 3) p('nar', 1004, 560, { rot: -1.45, f: 0, k: 1.1 });
    mattress(g, 760 + dx, y, 330, 28, (r() - 0.5) * 0.05, cols[i % 6], 'rgba(255,255,255,.65)');
  }
  p('dormouse', 730, 268, { k: 1.5 });
  p('fenna', 850, 214, { pose: 'sprong' }); p('ermine', 640, 214, { f: 1, k: 1.1 }); p('ermine', 960, 300, { f: 1, rot: 0.5 }); p('ermine', 520, 420, { f: 1, rot: -0.3 });
  p('ermine', 330, 560); p('ermine', 1130, 590, { flip: true });
  // the pillows, and feathers everywhere
  for (const [x, y, c] of [[150, 660, '#FCF8F1'], [240, 676, '#F4A6C4'], [196, 630, '#8CC3C9'], [310, 690, '#FCF8F1'], [100, 694, '#F2C14E'], [260, 634, '#FCF8F1']]) piece(g, c, S([[x - 58, y - 26], [x, y - 20], [x + 58, y - 26], [x + 50, y], [x + 58, y + 26], [x, y + 20], [x - 58, y + 26], [x - 50, y]]));
  p('anna', 206, 604, { pose: 'whee', rot: -0.2 });
  const q = rnd(77); for (let i = 0; i < 46; i++) { const x = 20 + q() * 520, y = 330 + q() * 330, a = q() * 6; piece(g, '#fff', E(x, y, 9, 3.4, a), 0.5); }
  p('baby', 420, 690); p('princess', 1290, 690, { f: 1 });
  for (const [x, y] of [[1180, 660], [1400, 660], [560, 690], [1080, 700]]) daisy(g, x, y);
  frame(g, '7', 'Mattress hill', 'The dormouse cannot sleep: there is a lump. It is the jester, still proud of his hiding place. The more they jump, the more of him comes out.');
}

function blankets(g) {
  day(g, 232);
  const cloth = (x, y, w, h, c, pat) => { const b = []; for (let i = 0; i <= 8; i++) b.push([x + w - (i * w) / 8, y + h + (i % 2 ? 12 : -4)]); piece(g, c, P([[x, y], [x + w, y], ...b]), 1.4); if (pat) pat(x, y, w, h); };
  const hedge = (x, y, w, h = 90) => { piece(g, '#5F9A66', S([[x, y], [x - 8, y - h * 0.7], [x + 20, y - h], [x + w / 2, y - h - 8], [x + w - 20, y - h], [x + w + 8, y - h * 0.7], [x + w, y]])); };
  hedge(40, 350, 420, 100); hedge(560, 340, 380, 96); hedge(1040, 350, 430, 100);
  const dots = (c, r) => (x, y, w, h) => { for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) ink(g, c, E(x + 18 + i * (w - 36) / 4 + (j % 2) * 9, y + 24 + (j * (h - 40)) / 2, r, r)); };
  const check = (x, y, w, h) => { for (let i = 0; i < 6; i++) ink(g, 'rgba(217,89,76,.45)', P([[x + (i * w) / 6, y], [x + (i * w) / 6 + w / 12, y], [x + (i * w) / 6 + w / 12, y + h - 4], [x + (i * w) / 6, y + h - 4]])); for (let j = 0; j < 4; j++) ink(g, 'rgba(217,89,76,.45)', P([[x, y + (j * h) / 4], [x + w, y + (j * h) / 4], [x + w, y + (j * h) / 4 + h / 9], [x, y + (j * h) / 4 + h / 9]])); };
  cloth(80, 246, 160, 130, '#F4A6C4', dots('#fff', 7)); cloth(280, 246, 130, 104, '#8CC3C9'); cloth(620, 240, 170, 120, '#FCF8F1', check); cloth(1090, 246, 150, 120, '#F2C14E', dots('#E98A6D', 6));
  lawn(g, 360, '#A6D3A4');
  // the king's underpants on the line
  for (const x of [880, 1262]) box(g, '#8D6A48', x - 5, 236, 11, 190); line(g, '#C9A25A', 5, curve([[880, 262], [1070, 296], [1262, 262]]));
  piece(g, '#FCF8F1', P([[960, 288], [1190, 288], [1200, 470], [1100, 476], [1076, 380], [1050, 476], [948, 470]]), 1.5); for (const [x, y] of [[1000, 330], [1060, 340], [1130, 326], [1160, 390], [990, 410], [1150, 440], [970, 450]]) ink(g, '#E9849F', U(E(x - 5, y, 6, 6), E(x + 5, y, 6, 6), P([[x - 10, y + 3], [x + 10, y + 3], [x, y + 14]])));
  // a den with light in it
  piece(g, '#B79AD9', S([[170, 610], [150, 560], [330, 430], [360, 424], [560, 560], [560, 612]]), 1.6); piece(g, '#F7D98C', S([[290, 612], [296, 540], [352, 486], [410, 540], [416, 612]]), 0); 
  const p = set(g, 104); p('anna', 352, 612, { pose: 'sit', k: 0.9 }); p('pup', 296, 630); p('pup', 418, 634, { flip: true });
  // his own sheet, with two spots of light
  hedge(1230, 560, 230, 84); cloth(1262, 470, 160, 110, '#FCF8F1'); ink(g, '#6FA97A', U(E(1318, 510, 9, 13), E(1356, 510, 9, 13)));
  ink(g, 'rgba(60,90,60,.25)', S([[1200, 640], [1230, 600], [1380, 604], [1400, 646], [1300, 664]])); ink(g, '#FFF3A8', U(E(1282, 630, 13, 8), E(1328, 632, 13, 8)));
  const n = set(g, 118); n('ghost', 760, 640, { f: 2 }); n('ghost', 640, 660, { f: 0, alpha: 1 }); n('fenna', 900, 676, { view: 'side', flip: true, pose: 'wijs' }); n('baby', 540, 704);
  for (const [x, y] of [[1080, 640], [120, 690], [1440, 700], [1010, 700]]) daisy(g, x, y);
  frame(g, '8', 'The blanket garden', 'The smallest ghost has lost his sheet: only his socks show. Any cloth makes him visible. Which one is his? Two round spots of light give it away.');
}

const wall = (g, c, floor, fy, c2) => { box(g, c, -5, TOP, W + 10, fy - TOP, 0); for (let i = 0; i < 16; i += 2) ink(g, c2 || 'rgba(255,255,255,.10)', P([[i * 100, TOP], [i * 100 + 50, TOP], [i * 100 + 50, fy], [i * 100, fy]])); box(g, floor, -5, fy, W + 10, H - fy, 1); };
function kitchen(g) {
  wall(g, '#E9C9A0', '#C99B6B', 600);
  // the ceiling is the floor: everything hangs from it
  box(g, '#B98658', -5, TOP, W + 10, 46);
  for (let i = 0; i < 16; i++) ink(g, 'rgba(90,50,30,.14)', P([[i * 100, TOP], [i * 100 + 3, TOP], [i * 100 + 3, TOP + 46], [i * 100, TOP + 46]]));
  g.save(); g.translate(0, TOP + 46); g.scale(1, -1);
  const p = set(g, 118);
  // (drawn upside down: y goes up from the ceiling)
  box(g, '#7A8C99', 560, -150, 250, 150); box(g, '#5E6F7C', 590, -116, 130, 86); ink(g, '#F2A24E', S([[610, -36], [620, -80], [640, -60], [656, -96], [676, -60], [694, -84], [704, -36]])); box(g, '#4A5862', 548, -160, 274, 14);
  p('cook', 880, 0, { k: 1.1 });
  box(g, '#A5794A', 180, -96, 270, 14); box(g, '#A5794A', 196, -84, 14, 84); box(g, '#A5794A', 420, -84, 14, 84); for (const [x, c] of [[230, '#E98A6D'], [290, '#8CC3C9'], [350, '#F2C14E']]) { piece(g, c, S([[x - 22, -96], [x - 26, -130], [x + 26, -130], [x + 22, -96]])); }
  box(g, '#A5794A', 1180, -190, 210, 190); for (const y of [-130, -70]) box(g, '#7A5A3E', 1194, y, 182, 8, 0); for (const [x, y, c] of [[1220, -130, '#D9594C'], [1270, -130, '#9BD3A8'], [1330, -130, '#F4A6C4'], [1230, -70, '#F2C14E'], [1300, -70, '#8CC3C9'], [1350, -70, '#B79AD9']]) piece(g, c, S([[x - 16, y], [x - 18, y - 34], [x + 18, y - 34], [x + 16, y]]), 0.6);
  p('quail', 500, 0);
  g.restore();
  // things she throws up
  const n = set(g, 118);
  piece(g, '#F08A3C', S([[900, 372], [890, 330], [912, 322], [926, 336]])); piece(g, '#7DB56A', S([[900, 322], [912, 296], [922, 322]]));
  n('vis', 1010, 392, { rot: 1.2, k: 2.2 }); coin(g, 830, 400, 15, 0.7); n('ghost', 1090, 470, { f: 0, rot: 0.5, k: 0.9 });
  for (const [x, y] of [[860, 460], [960, 470], [1060, 500]]) line(g, 'rgba(255,255,255,.7)', 5, [[x, y + 40], [x, y]]);
  n('fenna', 940, 690, { pose: 'up' });
  // the soup comes down on a napkin
  piece(g, '#D9594C', S([[300, 372], [330, 312], [410, 296], [490, 312], [520, 372], [410, 350]])); for (const x of [312, 410, 508]) line(g, '#FCF8F1', 3, [[x, 366], [410, 452]]); piece(g, '#FCF8F1', S([[360, 452], [364, 494], [410, 508], [456, 494], [460, 452]])); ink(g, '#F2A24E', E(410, 460, 40, 8));
  n('anna', 420, 690, { pose: 'up' });
  // and this one had the other soup
  g.save(); g.translate(1096, TOP + 52); g.scale(1, -1); set(g, 118)('princess', 0, 0, { f: 1 }); g.restore();
  n('baby', 1230, 696, { flip: true });
  frame(g, '9', 'The upside-down kitchen', 'The cook has not noticed that he stands on the ceiling. Throw something up and he cooks it. One soup turns whoever eats it upside down too.');
}

function treasure(g) {
  g.save(); g.beginPath(); g.rect(0, TOP, 742, H); g.clip();
  wall(g, '#B79AD9', '#8E76B5', 560);
  const r = rnd(5);
  piece(g, K.gold2, S([[-60, 720], [40, 560], [220, 420], [340, 330], [470, 420], [640, 560], [800, 720]]));
  for (let i = 0; i < 900; i++) { const t = r(), x = 20 + r() * 700, top = 330 + Math.pow(Math.abs(x - 345) / 380, 1.15) * 390, y = top + 6 + t * (720 - top); if (y < 730) coin(g, x, y, 12, 0.5 + r() * 0.5); }
  const p = set(g, 104);
  p('moneypig', 344, 344, { k: 1.05 }); p('anna', 500, 470, { pose: 'whee', rot: 0.5 }); p('fenna', 190, 560, { pose: 'up', k: 1 });
  for (let i = 0; i < 26; i++) coin(g, 130 + r() * 130, 520 + r() * 60, 12, 0.5 + r() * 0.5);
  p('draakje', 620, 704, { f: 3, k: 1.25 });
  piece(g, '#B98B5A', U(E(690, 676, 20, 22), E(690, 648, 16, 15), E(677, 636, 6, 6), E(703, 636, 6, 6))); ink(g, '#33262e', U(E(685, 647, 2, 2), E(696, 647, 2, 2)));
  // his real treasures, on velvet
  box(g, '#8D6A48', 40, 262, 210, 12); for (const x of [78, 146, 214]) piece(g, '#D9594C', S([[x - 28, 262], [x - 30, 244], [x, 238], [x + 30, 244], [x + 28, 262]])); line(g, '#7A5A3E', 6, [[60, 236], [96, 226]]); piece(g, '#9AA7AE', E(146, 232, 13, 9)); piece(g, '#FCF8F1', S([[206, 238], [204, 222], [214, 218], [224, 222], [222, 238], [215, 230]]));
  g.restore();
  g.save(); g.beginPath(); g.rect(758, TOP, 742, H); g.clip(); g.translate(750, 0);
  wall(g, '#8CC3C9', '#B98658', 590);
  const pipes = [[90, 300, 'quail', 1], [190, 250, 'frog', 1.15], [290, 200, 'pup', 1], [400, 230, 'ghost', 0.55], [510, 280, 'monster', 0.42]];
  for (const [x, y, n, k] of pipes) { set(g, 104)(n, x, y + (n === 'monster' ? 14 : 16), { k, f: n === 'ghost' ? 1 : 0 }); piece(g, K.gold2, P([[x - 38, y], [x + 38, y], [x + 34, 520], [x - 34, 520]])); piece(g, K.gold, P([[x - 38, y], [x + 8, y], [x + 6, 520], [x - 34, 520]]), 0); piece(g, '#8A6A20', S([[x - 18, y + 100], [x - 14, y + 74], [x + 14, y + 74], [x + 18, y + 100]]), 0); }
  box(g, '#8D6A48', 34, 516, 550, 40);
  const keys = ['#D9594C', '#F2C14E', '#9BD3A8', '#8CC3C9', '#B79AD9'];
  keys.forEach((c, i) => piece(g, c, P([[50 + i * 104, 604 + (i === 2 ? 10 : 0)], [142 + i * 104, 604 + (i === 2 ? 10 : 0)], [150 + i * 104, 660], [42 + i * 104, 660]])));
  const q = set(g, 104); q('fenna', 306, 600, { pose: 'sprong' }); q('baby', 480, 634); 
  for (const [x, y] of [[250, 130], [330, 118], [140, 220], [450, 150]]) { piece(g, '#fff', U(E(x, y, 8, 6.5, -0.3), P([[x + 5, y], [x + 8, y], [x + 8, y - 28], [x + 5, y - 28]]))); }
  q('trompetter', 640, 570, { k: 0.85 }); q('quail', 690, 706); q('ermine', 610, 704, { f: 1 }); 
  g.restore();
  frame(g, '10', 'Treasure and music', 'A mountain of coins to dive into, with the king’s true treasures on velvet: a stick, a pebble, a tooth. And an organ with somebody in every pipe.');
}

function tower(g) {
  const rooms = [[0, '#E9D3A2', '#C9A468'], [506, '#E9A98C', '#B06E5A'], [1012, '#6A6A9A', '#4A4A74']];
  for (const [x, c, f] of rooms) { g.save(); g.beginPath(); g.rect(x, TOP, 488, H); g.clip(); g.translate(x, 0); box(g, c, 0, TOP, 488, H, 0); box(g, f, 0, 650, 488, 80, 1); g.restore(); }
  // 1. folding stairs
  g.save(); g.beginPath(); g.rect(0, TOP, 488, H); g.clip();
  const ledge = (x, y, w) => box(g, '#A5794A', x, y, w, 14);
  const flight = (x0, y0, x1, y1, c, n = 6) => { const q = []; for (let i = 0; i < n; i++) q.push([x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * (i + 1)) / n], [x0 + ((x1 - x0) * (i + 1)) / n, y0 + ((y1 - y0) * (i + 1)) / n]); piece(g, c, P([...q, [x1, y1 + 20], [x0, y0 + 20]])); };
  ledge(20, 540, 130); ledge(330, 440, 66); ledge(20, 330, 140); box(g, '#8A5A34', 370, 156, 84, 104); box(g, '#5C3A22', 380, 168, 64, 92, 0); ledge(340, 260, 148);
  flight(150, 540, 330, 440, '#8CC3C9'); flight(330, 440, 160, 330, '#E98A6D'); flight(484, 650, 396, 440, '#F2C14E', 9); 
  // folded away: a flat strip on the wall
  for (let i = 0; i < 5; i++) piece(g, i % 2 ? '#F2C14E' : '#DDA93A', P([[166 + i * 9, 316], [175 + i * 9, 316], [175 + i * 9, 262], [166 + i * 9, 262]]), 0.4);
  const tab = (x, y, c) => { line(g, '#FCF8F1', 4, [[x, y - 34], [x, y]]); piece(g, c, S([[x - 17, y], [x - 17, y + 30], [x, y + 38], [x + 17, y + 30], [x + 17, y]])); };
  tab(60, 596, '#E98A6D'); tab(40, 466, '#8CC3C9'); tab(88, 466, '#F2C14E');
  const p = set(g, 84); p('fenna', 142, 540, { view: 'side', pose: 'stand' }); p('anna', 90, 330, { pose: 'wijs' }); p('baby', 270, 690, { flip: true });
  g.restore();
  // 2. the tipping room
  g.save(); g.beginPath(); g.rect(506, TOP, 488, H); g.clip(); g.translate(506, 0);
  piece(g, '#8D5648', E(244, 664, 70, 58)); box(g, '#5C3A22', 196, TOP, 96, 16, 0); ink(g, '#3a2430', P([[200, TOP], [288, TOP], [288, TOP + 12], [200, TOP + 12]]));
  g.save(); g.translate(244, 604); g.rotate(-0.12); box(g, '#C98A5A', -226, -8, 452, 22);
  line(g, '#5C3A22', 7, curve([[-220, -250], [-60, -250], [0, -240], [60, -250], [220, -250]]));
  for (const x of [-196, -140]) line(g, '#E9D3A2', 9, [[x, -252], [x, -12]]); for (let i = 0; i < 6; i++) line(g, '#E9D3A2', 7, [[-196, -40 - i * 38], [-140, -40 - i * 38]]);
  const q = set(g, 88); q('baby', 176, -8, { flip: true }); q('fenna', -92, -8, { pose: 'think' }); q('anna', -40, -8, { pose: 'whee' });
  piece(g, '#D9594C', S([[58, -8], [60, -70], [78, -92], [128, -92], [142, -70], [142, -8]])); piece(g, '#B9483C', S([[52, -8], [52, -44], [70, -48], [74, -26], [126, -26], [130, -48], [150, -44], [150, -8]])); q('dormouse', 100, -28, { k: 1.1 });
  g.restore();
  piece(g, '#E9849F', S([[60, 700], [66, 664], [100, 652], [134, 664], [140, 700]])); g.restore();
  // 3. mama's shadow
  g.save(); g.beginPath(); g.rect(1012, TOP, 488, H); g.clip(); g.translate(1012, 0);
  const l = g.createRadialGradient(230, 330, 40, 230, 330, 330); l.addColorStop(0, '#FBE7B0'); l.addColorStop(0.7, '#D9BE96'); l.addColorStop(1, 'rgba(106,106,154,0)'); g.fillStyle = l; g.fillRect(0, TOP, 488, 560);
  const sh = document.createElement('canvas'); sh.width = 488; sh.height = 718; const s2 = sh.getContext('2d'); set(s2, 205)('grown', 236, 520); s2.globalCompositeOperation = 'source-in'; s2.fillStyle = '#5B4A6B'; s2.fillRect(0, 0, 488, 718); g.globalAlpha = 0.72; g.drawImage(sh, 0, 0); g.globalAlpha = 1;
  const n = set(g, 84);
  piece(g, '#B98658', S([[196, 650], [184, 610], [196, 572], [262, 572], [274, 610], [262, 650]])); for (const y of [590, 632]) line(g, '#7A5A3E', 5, [[190, y], [268, y]]);
  line(g, '#A5794A', 8, [[312, 650], [312, 560]]); line(g, '#A5794A', 8, [[352, 650], [352, 600]]); box(g, '#A5794A', 306, 596, 52, 9);
  line(g, '#A5794A', 7, [[120, 650], [132, 560]]); for (const a of [-14, -5, 5, 14]) piece(g, '#F6F1E6', C(133, 560, 133 + a, 526, 6, 5), 0.4); piece(g, '#9AA7AE', P([[388, 650], [408, 594], [428, 650]]));
  n('baby', 60, 640); n('fenna', 452, 700, { flip: true, pose: 'wijs' }); piece(g, '#F7D774', E(236, 692, 20, 17)); box(g, '#7A5A3E', 220, 704, 32, 10);
  g.restore();
  for (const [x, t] of [[20, 'afternoon: stairs that fold'], [526, 'sunset: the room that tips'], [1032, 'dusk: mama’s shadow']]) words(g, t, x, TOP + 40, 26, { w: 700, c: '#fff', halo: 'rgba(70,45,50,.65)', hw: 6 });
  frame(g, '11', 'The tower’s three rooms', 'Pull a tab: one flight unfolds, another folds away. Everybody’s weight tips the floor. And four household things whose shadows together are mama.');
}

const night = (g, W2 = W) => { sky(g, W2, H, '#262A57', '#5A5C97'); const r = rnd(31); for (let i = 0; i < 150; i++) { const s = 0.8 + r() * 2; g.fillStyle = `rgba(255,246,214,${0.4 + r() * 0.6})`; g.beginPath(); g.arc(r() * W2, TOP + r() * 420, s, 0, 7); g.fill(); } };
const lamp = (g, x, y, r = 40, c = '255,214,120') => { const q = g.createRadialGradient(x, y, 1, x, y, r); q.addColorStop(0, `rgba(${c},.95)`); q.addColorStop(0.25, `rgba(${c},.5)`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
function ride(g) {
  night(g);
  piece(g, '#FBF0C8', E(1290, 200, 52, 52)); ink(g, 'rgba(210,190,140,.35)', U(E(1275, 188, 11, 9), E(1305, 216, 14, 11)));
  for (let i = 0; i < 4; i++) { const p = []; for (let x = -10; x <= W + 10; x += 14) p.push([x, 500 + i * 46 + Math.sin(x / 52 + i * 1.9) * 5]); piece(g, ['#35508A', '#2E467C', '#283D6E', '#223460'][i], P([...p, [W + 10, H + 20], [-10, H + 20]]), 1); }
  // the islands with their lights on
  const isle = (x, y, w, c) => piece(g, c, S([[x - w / 2, y], [x - w * 0.42, y - 26], [x - w * 0.1, y - 38], [x + w * 0.3, y - 30], [x + w / 2, y - 4], [x + w * 0.3, y + 16], [x - w * 0.3, y + 16]]));
  isle(210, 560, 380, '#4F7D6B'); isle(700, 606, 330, '#5A8A66'); isle(1270, 566, 380, '#7A6A9A');
  const house = (x, y, c, r) => { box(g, c, x - 22, y - 40, 44, 40); piece(g, r, P([[x - 30, y - 38], [x, y - 70], [x + 30, y - 38]])); box(g, '#FFE08A', x - 7, y - 28, 14, 16, 0); lamp(g, x, y - 20, 46); };
  house(110, 540, '#F2D0D8', '#C95A49'); house(180, 534, '#D8ECD0', '#6A8FB0'); house(250, 540, '#D9E3F0', '#B98658');
  const f = set(g, 70); f('oma', 316, 552, { k: 1 }); 
  // grandma's knitting behind her
  line(g, '#E98A6D', 16, curve([[330, 512], [390, 470], [450, 500], [520, 452], [590, 474]])); line(g, '#F2C14E', 5, curve([[330, 508], [390, 466], [450, 496], [520, 448], [590, 470]]));
  f('schaap', 640, 588); f('koe', 730, 594); f('lam', 800, 592); lamp(g, 680, 560, 60);
  // the fair's wheel
  g.save(); g.translate(1330, 446); for (let i = 0; i < 8; i++) { const a = i * 0.785; line(g, '#E6D2F2', 4, [[0, 0], [Math.cos(a) * 84, Math.sin(a) * 84]]); } g.strokeStyle = '#F4A6C4'; g.lineWidth = 7; g.beginPath(); g.arc(0, 0, 84, 0, 7); g.stroke(); for (let i = 0; i < 8; i++) { const a = i * 0.785; lamp(g, Math.cos(a) * 84, Math.sin(a) * 84, 30, ['255,190,120', '190,230,255', '255,180,210', '210,255,190'][i % 4]); piece(g, ['#F2C14E', '#8CC3C9', '#E9849F', '#9BD3A8'][i % 4], E(Math.cos(a) * 84, Math.sin(a) * 84 + 8, 13, 11)); } g.restore();
  f('panda', 1180, 554, { k: 1 }); f('kapitein', 1040, 640); f('dolfijn', 950, 650, { k: 1.1 });
  // the ribbon, mama with the girls, the baby
  const rib = curve([[-20, 470], [130, 400], [260, 420], [380, 330], [520, 360], [640, 292]]);
  for (const [w, c, d] of [[34, 'rgba(255,214,150,.28)', 0], [9, '#F4A6C4', -10], [9, '#F2C14E', 0], [9, '#8CC3C9', 10]]) line(g, c, w, rib.map(([x, y]) => [x, y + d]));
  for (const [x, y] of [[90, 372], [300, 372], [470, 314], [590, 268], [850, 180], [930, 210], [1010, 172]]) { lamp(g, x, y, 34, '255,246,200'); piece(g, '#FFF3C0', P([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => [x + Math.sin(i * 0.628) * (i % 2 ? 5 : 12), y - Math.cos(i * 0.628) * (i % 2 ? 5 : 12)])), 0.4); }
  const m = set(g, 168); m('grownRide', 760, 392, { rot: -0.08 });
  const k = set(g, 104); k('fenna', 712, 288, { view: 'side', pose: 'ride' }); k('anna', 776, 286, { view: 'side', pose: 'ride' });
  set(g, 128)('babyWings', 960, 306, { rot: -0.12 });
  f('bezem', 470, 246, { k: 3.2, rot: -0.1 }); f('heks', 462, 244, { k: 1.1 });
  frame(g, '12', 'The ride', 'By night past every island with its lights on, and the baby shows mama her whole life. They draw a ribbon of light, and everybody they pass comes along.');
}

function dance(g) {
  night(g);
  for (const [x, c, a] of [[260, '244,166,196', 0.5], [620, '242,193,78', 0.16], [930, '140,195,201', -0.16], [1270, '183,154,217', -0.5]]) { g.fillStyle = `rgba(${c},.20)`; g.beginPath(); g.moveTo(x, 500); g.lineTo(x + Math.sin(a) * 520 - 90, 60); g.lineTo(x + Math.sin(a) * 520 + 90, 60); g.fill(); }
  hill(g, '#4F7D6B', curve([[-20, 520], [500, 500], [1000, 500], [1530, 520]]), H + 20);
  const hop = (x, y) => { const t = Math.min(1, (880 - y) / 700); return [380 + (x - 380) * (1 + 0.1 * Math.sin(Math.PI * t)) + 16 * Math.sin(t * 6), y]; };
  card(g, 800, 900, castleDraw({ bend: hop, flag: 1 }), 440, 548 - 880 * 0.54, { t: [0.82, 0, 0, 0.54, 0, 0], border: 7 });
  for (const [x, y, r] of [[555, 356, 44], [950, 356, 44], [727, 336, 60], [640, 474, 50], [866, 474, 50], [843, 164, 38], [843, 244, 38]]) lamp(g, x, 548 - (548 - y) * 0.9, r);
  const low = y => 548 - (548 - y) * 0.9, t = set(g, 50); t('dorpskat', 555, low(362), { k: 0.9 }); t('visser', 727, low(348), { k: 0.9 }); t('oma', 640, low(484), { k: 0.95 }); t('heks', 950, low(362), { k: 0.8 }); t('postbode', 866, low(484), { k: 0.85 });
  hill(g, '#C9A9C9', curve([[-20, 566], [500, 552], [1000, 552], [1530, 566]]), H + 20);
  // feathers from above and lanterns
  const r = rnd(12); for (let i = 0; i < 70; i++) piece(g, '#fff', E(r() * W, 110 + r() * 440, 8, 3, r() * 6), 0.3);
  line(g, '#F6E2B8', 3, curve([[-10, 210], [200, 260], [440, 230]])); line(g, '#F6E2B8', 3, curve([[1090, 230], [1300, 262], [1510, 206]]));
  for (const [x, y, c] of [[70, 232, '#F4A6C4'], [190, 262, '#F2C14E'], [310, 256, '#8CC3C9'], [1180, 252, '#F2C14E'], [1300, 268, '#F4A6C4'], [1420, 246, '#9BD3A8']]) { lamp(g, x, y + 14, 50); piece(g, c, E(x, y + 14, 15, 18)); }
  // the drum
  card(g, 630, 330, pufferDraw(0.55), 20, 420, { t: [0.62, 0, 0, 0.62, 0, 0], border: 6 });
  const p = set(g, 84);
  p('anna', 78, 452, { pose: 'sprong' }); p('princess', 176, 462, { f: 1 });
  p('queenTub', 1270, 610, { rot: 0.08 }); p('koning', 1130, 604, { f: 1 }); p('nar', 1030, 590, { f: 2 }); p('ghost', 480, 610, { f: 2, rot: -0.1 }); p('ridder', 560, 612, { f: 1 });
  const n = set(g, 98);
  n('grown', 760, 672); n('baby', 910, 690, { flip: true }); n('fenna', 640, 696, { pose: 'floss' }); n('giraf', 1452, 600, { k: 0.95, flip: true });
  n('quail', 450, 704); n('quail', 510, 698, { flip: true }); n('pup', 1020, 706); n('pup', 1090, 700, { flip: true }); n('moneypig', 1190, 706); n('frog', 590, 708); n('otter', 350, 706); n('olifant', 1370, 706, { flip: true, k: 0.95 }); n('eendje', 260, 706); 
  frame(g, '13', 'The dance', 'The wind machine is the drum: she jumps and the beat begins, and the whole castle bounces with it. Every group she taps joins in with its own layer.');
}
export const SKETCHES2 = { lake, tree, snails, hillside, blankets, kitchen, treasure, tower, ride, dance };
