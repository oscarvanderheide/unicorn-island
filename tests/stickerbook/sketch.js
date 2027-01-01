// A sketch of the sticker book over the real game (nothing in game/ uses this). tests/stickerbook/t-sketch.mjs takes the pictures.
// Every sticker is a drawing the game already has, or a few pieces added to one. A sticker not found yet is that same drawing, filled grey.
import { cutout, piece, ink, line, E, S as curve, P, C } from '../../game/cut.js';
import { PAPER } from '../../game/kit.js';
import { ANIMALS } from '../../game/animals.js';
import { ANIMALS2 } from '../../game/animals2.js';
import { PEOPLE3, PROPS3 } from '../../game/people3.js';
import { fish } from '../../game/people.js';
import { RACCOON } from '../../game/raccooncard.js';
import { PLEIN } from '../../game/pleincards.js';
import { DUIVENMAN } from '../../game/pigeonman.js';
import { hidingMan } from '../../game/watchercards.js';
import { KROON } from '../../game/set-vijverduik.js';
import { KID } from '../../game/kids.js';

const at = (g, x, y, k, rot, fn, flip = 1) => {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(k * flip, k);
  fn();
  g.restore();
};
/** one drawing of the game with its middle at (x, y) */
const put = (g, D, f, x, y, k, rot = 0, flip = 1) => at(g, x, y, k, rot, () => (g.translate(-D.w / 2, -D.h / 2), D.draw(g, f)), flip);
const one = (D, f) => ({ w: D.w, h: D.h, draw: g => D.draw(g, f) });
const shoe = (g, x, y, k, rot) =>
  at(g, x, y, k, rot, () => {
    const s = KID.fenna;
    g.translate(-55, -40);
    piece(g, s.shoe2, curve([[14, 47], [55, 50], [97, 47], [96, 58], [55, 60], [15, 58]]));
    piece(g, s.shoe, curve([[15, 17], [28, 13], [40, 21], [56, 30], [80, 32], [97, 43], [94, 53], [55, 55], [17, 53]]), 0.6);
    ink(g, '#fbf3e6', E(31, 17, 11, 4.5));
    line(g, '#fbf3e6', 4, [[46, 25], [40, 45]]);
  });

/** the girl under the window lady's rug: a rug on two feet */
const rug = {
  w: 170,
  h: 190,
  draw(g) {
    const k = KID.fenna;
    for (const x of [66, 104]) piece(g, k.shoe, E(x + 4, 172, 17, 9));
    const edge = [];
    for (let i = 0; i <= 12; i++) edge.push([148 - i * 10.5, i % 2 ? 158 : 168]);
    piece(g, '#FBF5E9', P([[26, 146], [144, 146], ...edge]));
    const cloth = curve([[85, 12], [122, 18], [132, 60], [140, 104], [152, 156], [118, 150], [85, 156], [52, 150], [18, 156], [30, 104], [38, 60], [48, 18]]);
    piece(g, '#9ED9CF', cloth);
    if (!g.colour) return;
    g.save();
    g.beginPath();
    cloth(g);
    g.clip();
    for (const [y, h, c] of [[52, 11, '#F4A6C4'], [68, 5, '#FBF5E9'], [118, 5, '#FBF5E9'], [128, 11, '#F4A6C4']])
      ink(g, c, curve([[0, y + 8], [85, y - 6], [170, y + 8], [170, y + 8 + h], [85, y - 6 + h], [0, y + 8 + h]]));
    for (const x of [45, 85, 125]) ink(g, '#F2C65C', P([[x, 78], [x + 11, 94], [x, 110], [x - 11, 94]]));
    line(g, 'rgba(60,110,105,.35)', 3, [[62, 132], [56, 152]]);
    line(g, 'rgba(60,110,105,.35)', 3, [[108, 132], [113, 152]]);
    g.restore();
  }
};
const BIG = ['#4f8a8b', '#86bdb4', '#e6efd8'];
const kiss = {
  w: 190,
  h: 200,
  draw(g) {
    const k = KID.fenna;
    piece(g, k.skin2, C(70, 22, 66, 84, 14, 11));
    piece(g, k.skin2, curve([[54, 78], [80, 78], [106, 92], [110, 104], [90, 108], [56, 104]]));
    piece(g, k.skin, C(108, 22, 104, 70, 14, 11));
    piece(g, k.skin, curve([[92, 64], [118, 64], [144, 78], [148, 90], [128, 95], [94, 91]]));
    fish(g, 82, 136, 1.3, -0.5, BIG);
    piece(g, '#F4A6C4', curve([[154, 132], [136, 112], [142, 98], [156, 104], [170, 96], [180, 110], [166, 130], [158, 138]]), 0.5);
  }
};
const skipper = {
  w: 170,
  h: 200,
  draw(g) {
    fish(g, 84, 116, 1.35, -1.25);
    piece(g, '#9aa7a6', E(104, 60, 36, 14, 0.12));
    ink(g, '#b9c4c1', E(100, 56, 23, 5, 0.1));
  }
};
const shoeDad = {
  w: 226,
  h: 290,
  draw(g) {
    at(g, 0, 26, 1, 0, () => PEOPLE3.vader.draw(g, 7));
    shoe(g, 122, 52, 0.82, -0.12);
  }
};
const pigeonMan = {
  w: 430,
  h: 372,
  draw(g) {
    at(g, 0, 42, 1, 0, () => DUIVENMAN.draw(g, 6));
    const D = ANIMALS2.duif;
    put(g, D, 0, 62, 155, 0.62);
    put(g, D, 0, 128, 156, 0.62, 0, -1);
    put(g, D, 2, 302, 156, 0.62);
    put(g, D, 0, 372, 155, 0.62, 0, -1);
    put(g, D, 0, 220, 38, 0.66);
  }
};
const brood = {
  w: 190,
  h: 186,
  draw(g) {
    const D = PROPS3.eendje;
    put(g, D, 0, 62, 88, 0.5);
    put(g, D, 1, 96, 88, 0.5);
    put(g, D, 0, 30, 96, 0.5);
    put(g, ANIMALS.eend, 2, 92, 124, 1.05);
    put(g, D, 1, 116, 70, 0.5);
  }
};
// [name, drawing, how wide the piece of it that is drawn is on the page, its middle, its turn, found]
export const PAGE = [
  ['cat', one(PEOPLE3.dorpskat, 15), 160, 92, 68, -0.05, 1],
  ['rug', rug, 78, 176, 64, 0.06, 1],
  ['dad', shoeDad, 86, 256, 72, -0.03, 1],
  ['raccoon', one(RACCOON.wasbeer, 3), 112, 74, 170, -0.05, 0],
  ['mole', one(PLEIN.mol, 1), 84, 172, 176, 0.08, 1],
  ['skip', skipper, 94, 252, 184, 0.05, 0],
  ['pigeons', pigeonMan, 158, 392, 78, -0.02, 1],
  ['tortoise', one(ANIMALS2.landschildpad, 5), 112, 530, 52, 0.05, 0],
  ['man', one(hidingMan('dorp'), 3), 132, 350, 190, -0.04, 1],
  ['brood', brood, 104, 440, 190, 0.02, 1],
  ['crown', KROON, 74, 548, 124, 0.12, 0],
  ['kiss', kiss, 92, 532, 198, -0.03, 0]
];
const cut = (D, w, css = 2) => cutout(D.w, D.h, D.draw, PAPER, (w / D.w) * css, 5 * Math.min(1, D.w / 160));
/** the same paper, grey and flat: printed on the page, with no white rim and no shadow */
const grey = (D, w, css = 2) => {
  const c = cutout(D.w, D.h, D.draw, null, (w / D.w) * css, 1.5),
    g = c.getContext('2d');
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = '#d6ccbc';
  g.fillRect(0, 0, c.width, c.height);
  return c;
};
export const sticker = (name, w, css = 2) => cut(PAGE.find(p => p[0] === name)[1], w, css);

const rr = (x0, y0, x1, y1, r) => g => g.roundRect(x0, y0, x1 - x0, y1 - y0, r);
/** the closed book for the corner of the screen, `open` 0 .. 1 how far its cover stands off */
export const bookIcon = open => g => {
  // back cover, pages, cover; two stickers look out at the top, so that one sees what is in it
  piece(g, '#9C86CF', rr(20, 24, 108, 112, 9));
  piece(g, '#F2C65C', E(84, 24, 13, 13), 0.5);
  piece(g, '#9ED9CF', rr(50, 12, 68, 40, 6), 0.5);
  piece(g, '#FCF8F1', rr(27, 28, 104, 106, 4), 0.5);
  line(g, '#E2D6C1', 2, [[101, 34], [101, 102]]);
  const w = 78 * (1 - open * 0.62),
    up = open * 13;
  piece(g, '#BBA6EA', g2 => {
    g2.moveTo(18, 24);
    g2.lineTo(18 + w, 24 - up);
    g2.quadraticCurveTo(24 + w, 24 - up, 24 + w, 30 - up);
    g2.lineTo(24 + w, 106 - up);
    g2.quadraticCurveTo(24 + w, 112 - up, 18 + w, 112 - up * 0.6);
    g2.lineTo(18, 112);
    g2.closePath();
  });
  ink(g, '#9C86CF', rr(18, 25, 29, 111, 3));
  const m = 29 + (w - 6) / 2,
    k = 1 - open * 0.62,
    y = 67 - up / 2;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    piece(g, '#F4A6C4', E(m + Math.cos(a) * 15 * k, y + Math.sin(a) * 15, 11 * k, 11), 0.4);
  }
  piece(g, '#F2C65C', E(m, y, 9 * k, 9), 0.4);
};
const drawOff = g => {
  for (const a of [Math.PI / 4, -Math.PI / 4])
    at(g, 64, 64, 0.82, a, () => piece(g, '#d9584f', curve([[-46, -10], [0, -11], [46, -10], [50, 0], [46, 10], [0, 11], [-46, 10], [-50, 0]])));
};
const arrow = g => piece(g, '#e2803e', curve([[22, 50], [60, 48], [58, 26], [68, 24], [106, 60], [108, 66], [68, 104], [58, 102], [60, 82], [22, 80], [18, 65]]));

/** the open book on the village's page: one canvas, 620 x 284 on the screen */
export function spread(W = 612, H = 284) {
  const c = document.createElement('canvas');
  c.width = W * 2;
  c.height = H * 2;
  const g = c.getContext('2d');
  g.scale(2, 2);
  g.colour = true;
  piece(g, '#9C86CF', rr(2, 2, W - 4, H - 5, 12));
  piece(g, '#BBA6EA', rr(4, 3, W - 6, H - 8, 11), 0.3);
  for (const d of [0, 3]) {
    piece(g, d ? '#FBF5E9' : '#EFE5D3', rr(11 + d, 10, W / 2, H - 16 - d, 6), 0.5);
    piece(g, d ? '#FBF5E9' : '#EFE5D3', rr(W / 2, 10, W - 13 - d, H - 16 - d, 6), 0.5);
  }
  // the village's own foot of the page: its lawn, a few tulips, the sea's edge
  g.save();
  g.beginPath();
  rr(14, 10, W - 16, H - 19, 6)(g);
  g.clip();
  piece(g, '#B7C76B', curve([[-20, 300], [-20, 252], [80, 232], [190, 246], [306, 250], [420, 236], [540, 246], [640, 234], [640, 300]]), 0.6);
  piece(g, '#9DB257', curve([[-20, 310], [-20, 264], [120, 256], [260, 264], [306, 264], [430, 254], [560, 262], [640, 254], [640, 310]]), 0.5);
  for (const [x, y, col] of [[30, 240, '#E8705F'], [46, 246, '#F2C65C'], [62, 240, '#E8705F'], [560, 246, '#F2C65C'], [577, 241, '#E8705F']]) {
    piece(g, '#7E9A48', C(x, y + 2, x, y + 18, 1.8), 0.3);
    piece(g, col, curve([[x - 6, y - 7], [x - 3, y - 4], [x, y - 9], [x + 3, y - 4], [x + 6, y - 7], [x + 6, y + 3], [x, y + 7], [x - 6, y + 3]]), 0.4);
  }
  g.restore();
  // the fold
  ink(g, 'rgba(120,95,70,.13)', rr(W / 2 - 7, 10, W / 2 + 7, H - 19, 1));
  ink(g, 'rgba(120,95,70,.22)', rr(W / 2 - 1, 10, W / 2 + 1, H - 19, 1));
  for (const [, D, w, x, y, rot, has] of PAGE) {
    const k = (has ? cut : grey)(D, w),
      kw = k.width / 2,
      kh = k.height / 2;
    g.save();
    g.translate(x + 3, y + 3);
    g.rotate(rot);
    if (has) {
      g.shadowColor = 'rgba(70,45,50,.34)';
      g.shadowBlur = 5;
      g.shadowOffsetX = 2;
      g.shadowOffsetY = 4;
    }
    g.drawImage(k, -kw / 2, -kh / 2, kw, kh);
    g.restore();
  }
  g.globalCompositeOperation = 'source-atop';
  g.globalAlpha = 0.5;
  g.globalCompositeOperation = 'multiply';
  g.drawImage(PAPER, 0, 0, 512, 512, 6, 6, W - 12, H - 16);
  return c;
}

/* ---- over the game ---- */
const el = (css, parent = document.body) => {
  const d = document.createElement('div');
  d.style.cssText = css;
  parent.append(d);
  return d;
};
let layer = null,
  btn = null;
const clear = () => (layer?.remove(), (layer = el('position:fixed;inset:0;z-index:12;pointer-events:none')));
/** the book in its corner; hop: how high it is off it, squash: how flat */
export function button({ open = 0, hop = 0, squash = 0, turn = 0 } = {}) {
  btn?.remove();
  btn = el(`position:fixed;left:14px;bottom:12px;width:68px;height:68px;z-index:13;filter:drop-shadow(0 ${4 + hop / 3}px ${3 + hop / 4}px rgba(40,30,20,.38));transform-origin:50% 100%;transform:translateY(${-hop}px) rotate(${turn}deg) scale(${1 + squash},${1 - squash})`);
  const c = cutout(128, 128, bookIcon(open), PAPER, 2, 5);
  c.style.cssText = 'width:100%;height:100%;display:block';
  btn.append(c);
}
export function openBook() {
  clear();
  layer.style.background = 'rgba(40,52,60,.55)';
  btn.style.display = 'none';
  for (const b of document.querySelectorAll('.btn')) b.style.opacity = 0;
  const c = spread();
  c.style.cssText = `position:absolute;left:69px;top:15px;width:612px;height:284px;filter:drop-shadow(0 8px 12px rgba(0,0,0,.35))`;
  layer.append(c);
  const round = (css, draw) => {
    const b = el(`position:absolute;border-radius:50%;background:#f3ead8;box-shadow:0 3px 0 #b9a888,0 6px 14px rgba(0,0,0,.25);${css}`, layer),
      k = cutout(128, 128, draw, PAPER, 1, 4);
    k.style.cssText = 'position:absolute;inset:4%;width:92%;height:92%';
    b.append(k);
  };
  round('right:10px;top:10px;width:56px;height:56px', drawOff);
  round('right:10px;top:134px;width:50px;height:50px', arrow);
  return PAGE.length;
}
/** a sticker at (x, y) of the screen, w wide; `bits`: scraps of paper behind it */
export function flying(name, x, y, w, rot, bits = []) {
  clear();
  for (const [bx, by, r, col, a] of bits) el(`position:absolute;left:${bx}px;top:${by}px;width:${r}px;height:${r * 0.62}px;background:${col};transform:rotate(${a}deg);box-shadow:0 2px 2px rgba(40,30,20,.25)`, layer);
  const c = sticker(name, w, 3);
  c.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;transform:translate(-50%,-50%) rotate(${rot}deg);filter:drop-shadow(0 7px 6px rgba(40,30,20,.35))`;
  layer.append(c);
}
export const closeAll = () => {
  clear();
  for (const b of document.querySelectorAll('.btn')) b.style.opacity = '';
};

/* ---- the book as a thing in the world: on the sisters' blanket, on the grass before their door ---- */
const openBookCard = {
  w: 190,
  h: 118,
  draw(g) {
    // it lies open and leans on a cushion, its pages to us
    piece(g, '#F2C65C', curve([[30, 60], [60, 34], [130, 34], [162, 60], [164, 104], [95, 108], [26, 104]]));
    piece(g, '#9C86CF', P([[8, 26], [95, 34], [182, 26], [184, 102], [95, 110], [6, 102]]));
    piece(g, '#FCF8F1', curve([[14, 20], [14, 20], [50, 14], [95, 28], [95, 28], [95, 102], [95, 102], [50, 90], [12, 96], [12, 96]]), 0.6);
    piece(g, '#FBF5E9', curve([[95, 28], [95, 28], [140, 14], [176, 20], [176, 20], [178, 96], [178, 96], [140, 90], [95, 102], [95, 102]]), 0.6);
    // two stickers, and grey places for more
    ink(g, '#d6ccbc', E(70, 42, 12, 10));
    ink(g, '#d6ccbc', curve([[30, 62], [52, 60], [56, 80], [32, 82]]));
    ink(g, '#d6ccbc', E(158, 76, 11, 9));
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - 1.5;
      piece(g, '#F4A6C4', E(36 + Math.cos(a) * 8, 40 + Math.sin(a) * 8, 6.5, 6.5), 0.3);
    }
    piece(g, '#F2C65C', E(36, 40, 5, 5), 0.3);
    piece(g, '#E2803E', curve([[116, 46], [120, 32], [128, 40], [138, 40], [146, 32], [150, 46], [146, 62], [120, 62]]), 0.4);
    ink(g, '#33262e', E(128, 50, 2.2, 2.8));
    ink(g, '#33262e', E(139, 50, 2.2, 2.8));
    piece(g, '#9ED9CF', E(120, 80, 13, 8), 0.4);
  }
};
/** the blanket: a checked cloth seen from above, its edge cut in scallops */
const blanket = () => {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 340;
  const g = c.getContext('2d'),
    edge = g2 => {
      for (let i = 0; i <= 15; i++) {
        g2.moveTo(40 + i * 28.8, 24);
        g2.arc(40 + i * 28.8, 24, 15, 0, 7);
        g2.moveTo(40 + i * 28.8, 316);
        g2.arc(40 + i * 28.8, 316, 15, 0, 7);
      }
      for (let i = 0; i <= 10; i++) {
        g2.moveTo(40, 24 + i * 29.2);
        g2.arc(28, 24 + i * 29.2, 15, 0, 7);
        g2.moveTo(484, 24 + i * 29.2);
        g2.arc(484, 24 + i * 29.2, 15, 0, 7);
      }
    };
  g.fillStyle = '#FBF5E9';
  g.beginPath();
  edge(g);
  g.fill();
  g.fillRect(26, 22, 460, 296);
  g.fillStyle = 'rgba(232,112,95,.62)';
  for (let i = 0; i < 6; i++) g.fillRect(44 + i * 76, 26, 38, 288);
  for (let i = 0; i < 4; i++) g.fillRect(30, 40 + i * 74, 452, 37);
  g.globalCompositeOperation = 'multiply';
  g.drawImage(PAPER, 0, 0, 512, 512, 0, 0, 512, 512);
  g.globalCompositeOperation = 'destination-in';
  g.beginPath();
  edge(g);
  g.rect(26, 22, 460, 296);
  g.fill();
  return c;
};
/** lays blanket and book at (x, z) of the world, on ground y; yaw: how the cards are turned to the camera there */
export function layDown(x, y, z, yaw) {
  const { THREE, scene } = window.__p.gfx(),
    tex = c => {
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      return t;
    },
    cloth = new THREE.Mesh(
      new THREE.PlaneGeometry(1.75, 1.16),
      new THREE.MeshStandardMaterial({ map: tex(blanket()), alphaTest: 0.5, roughness: 0.95 })
    );
  cloth.rotation.set(-Math.PI / 2, 0, yaw - 0.16);
  cloth.position.set(x, y + 0.03, z);
  cloth.receiveShadow = true;
  const H = 0.5,
    m = tex(cutout(openBookCard.w, openBookCard.h, openBookCard.draw, PAPER, 3, 4)),
    book = new THREE.Mesh(
      new THREE.PlaneGeometry((H * openBookCard.w) / openBookCard.h, H),
      new THREE.MeshStandardMaterial({ map: m, alphaTest: 0.5, roughness: 0.9, side: THREE.DoubleSide })
    );
  book.castShadow = true;
  book.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: m, alphaTest: 0.5 });
  book.rotation.y = yaw;
  book.position.set(x, y + 0.03 + H / 2, z - 0.05);
  for (const o of [cloth, book]) {
    o.frustumCulled = false;
    o.userData.live = true;
    scene.add(o);
  }
  return 'laid';
}
/** a sticker that slips into her pocket: (x, y) the pocket on the screen, w the pocket's width, `dress` its colour */
export function pocket(name, x, y, w, dress, bits = []) {
  flying(name, x, y - w * 0.6, w * 1.35, -8, bits);
  const c = cutout(60, 46, g => piece(g, dress, curve([[6, 8], [6, 6], [54, 6], [54, 8], [52, 34], [30, 42], [8, 34]])), PAPER, 2, 2);
  c.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;transform:translate(-50%,-50%);filter:drop-shadow(0 1px 1px rgba(40,30,20,.35))`;
  layer.append(c);
}
