// The mud kitchen's mockup to play with (Oscar, 2026-12-24: "i dunno how to make this work with bringing random objects/items to it ... make a
// mockup"): the basket, the bowl that takes everything, stirring anywhere over the kitchen, the oven, the cake with it all in it.
// Not the game: a drawing over one picture of it. Built into one page by build-mock.mjs.
import { E, S, C, P, piece, ink } from '../../game/cut.js';
import { drawKid, FIGS } from '../../game/figures.js';
import { ANIMALS } from '../../game/animals.js';
import { THINGS } from '../../game/things.js';
import { bowl, cake, stand, cardOf, cardFrom, piece2, ink2, line2, petal, hex } from './mud.js';
import { mudFlow } from './flow.js';
import plateUrl from './plate2.jpg';

const W = 1500, H = 626, cv = document.getElementById('c'), g = cv.getContext('2d');
cv.width = W; cv.height = H; g.colour = true;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);
const layer = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); q.colour = true; fn(q); return c; };

/* ---------- what there is to throw in ---------- */
const BALL = cardFrom('mockball', 100, 100, q => {
  piece(q, '#f6efe2', E(50, 50, 44, 44));
  q.save(); q.beginPath(); E(50, 50, 44, 44)(q); q.clip();
  ['#E46A5C', '#F2C65C', '#8FC1B5', '#9B86C9'].forEach((c, i) => { q.fillStyle = c; q.beginPath(); q.moveTo(50, 46); q.arc(50, 46, 70, i * 1.571 + 0.2, i * 1.571 + 1.0); q.fill(); });
  q.restore(); piece(q, '#f6efe2', E(50, 46, 9, 8), 0.4);
}, 3);
const KIND = {
  apple: { h: 38, dye: '#C2402F', much: 3, heavy: 1 }, pear: { h: 42, dye: '#DDB93A', much: 3, heavy: 1 }, cone: { h: 40, dye: '#4A3022', much: 1.5, heavy: 0.5 },
  pinkdaisy: { h: 54, dye: '#EE8FB4', much: 2.4, heavy: 0.1, petals: 1 }, yellowdaisy: { h: 54, dye: '#F2C65C', much: 2.4, heavy: 0.1, petals: 1 }, lilactulip: { h: 54, dye: '#B59AE0', much: 2.4, heavy: 0.1, petals: 1 },
  yellowleaf: { h: 38, dye: '#E9A43C', much: 1.5, heavy: 0.1 }, pebble: { h: 22, dye: '#B9B4AE', much: 0, heavy: 1 }, snail: { h: 32, dye: '#D98C6A', much: 0, heavy: 0 }, ball: { h: 62, dye: '#fff', much: 0, heavy: 0, hat: 1 }
};
const card = k => (k === 'ball' ? BALL : cardOf(k));
/** a card, its foot at x, y: no soft shadow, this runs every frame */
const put = (c, x, y, h, rot = 0, flip = 1) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(flip, 1); g.drawImage(c.c, (-h * c.a) / 2, -h, h * c.a, h); g.restore(); };
const shade = (q, x, y, w, h) => ink2(q, 'rgba(60,45,20,.24)', E(x, y, w, h));

/* ---------- the garden and the kitchen, once ---------- */
const plate = await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = plateUrl; });
const box = (key, w, h, fn) => cardFrom('m' + key, w, h, fn, 4);
const crate = kind => box('crate' + kind, 200, 130, q => {
  piece(q, '#8D6A48', P([[14, 46], [186, 46], [180, 112], [20, 112]]));
  for (const [x, y, s] of [[34, 6, 0.42], [74, 0, 0.44], [112, 6, 0.42], [54, 28, 0.42], [94, 26, 0.42]]) { q.save(); q.translate(x, y); q.scale(s, s); THINGS[kind].draw(q, 0); q.restore(); }
  for (const y of [58, 86]) piece(q, '#D9B07C', P([[12, y], [188, y], [186, y + 22], [14, y + 22]]), 0.8);
  piece(q, '#C79A66', P([[14, 52], [32, 52], [34, 116], [18, 116]]), 0.8); piece(q, '#C79A66', P([[168, 52], [186, 52], [182, 116], [166, 116]]), 0.8);
});
const pail = box('pail', 150, 170, q => {
  for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 9) * Math.PI, b = a + Math.PI / 9; piece(q, '#8A8F94', C(75 + Math.cos(a) * 54, 58 + Math.sin(a) * 46, 75 + Math.cos(b) * 54, 58 + Math.sin(b) * 46, 3.2), 0.4); }
  piece(q, '#9FB9C4', P([[16, 56], [134, 56], [116, 158], [34, 158]])); piece(q, '#B9CED6', E(75, 56, 60, 17), 0.6); ink(q, '#8FD0E0', E(75, 59, 53, 13)); ink(q, '#C9ECF3', E(62, 56, 22, 3.4, -0.05));
});
const heap = box('heap', 230, 150, q => { piece(q, '#7A543A', S([[8, 136], [30, 92], [66, 50], [112, 26], [152, 52], [196, 96], [222, 136], [116, 146]])); ink(q, '#8C6446', S([[52, 100], [78, 58], [112, 38], [120, 60], [96, 90]])); for (const [x, y, r] of [[74, 116, 8], [122, 88, 7], [156, 72, 6], [40, 124, 7]]) piece(q, '#8C6446', E(x, y, r, r * 0.8), 0.5); });
const trowel = full => box('trowel' + full, 90, 170, q => { piece(q, '#E98F6C', C(45, 14, 45, 58, 9, 7)); piece(q, '#8A8F94', C(45, 60, 45, 84, 3.6)); piece(q, '#B9C2C8', S([[26, 84], [64, 84], [64, 130], [45, 162], [26, 130]])); if (full) piece(q, '#7A543A', S([[12, 118], [24, 88], [46, 80], [70, 90], [80, 120], [62, 146], [30, 146]])); });
const pan = col => box('pan' + col, 60, 110, q => { piece(q, '#8D6A48', C(30, 8, 30, 58, 4.5)); piece(q, col, E(30, 80, 25, 25)); ink(q, 'rgba(255,255,255,.25)', E(26, 76, 14, 14)); });
// the basket in two sheets: what is in it stands between them
const basketBack = box('basketB', 140, 130, q => { for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 9) * Math.PI, b = a + Math.PI / 9; piece(q, '#A97C4F', C(70 + Math.cos(a) * 50, 72 + Math.sin(a) * 58, 70 + Math.cos(b) * 50, 72 + Math.sin(b) * 58, 4.2), 0.3); } piece(q, '#8D6A48', E(70, 72, 60, 13), 0.4); });
const basketFront = box('basketF', 140, 130, q => {
  piece(q, '#D3A873', S([[10, 72], [70, 82], [130, 72], [116, 120], [70, 126], [24, 120]]));
  for (const y of [88, 104]) for (let i = 0; i < 6; i++) ink(q, (i + y / 16) % 2 < 1 ? '#C08F5C' : '#E3BE8C', E(31 + i * 15.6, y + (i === 0 || i === 5 ? -1 : 1), 6.4, 6));
  piece(q, '#B98A5A', S([[8, 68], [70, 78], [132, 68], [132, 78], [70, 90], [8, 78]]), 0.5);
});
const KX = 690, KY = 480, KH = 232, U = KH / 250, kx = x => KX + (x - 170) * U, ky = y => KY + (y - 250) * U;
const planks = box('planks', 340, 250, q => {
  for (const x of [26, 300]) piece(q, '#8D6A48', P([[x, 10], [x + 14, 10], [x + 14, 240], [x, 240]]));
  for (const [y, c] of [[24, '#C79A66'], [50, '#D3A873'], [76, '#C08F5C']]) piece(q, c, P([[18, y], [322, y + 2], [322, y + 25], [18, y + 23]]), 0.5);
  piece(q, '#B98A5A', P([[24, 150], [164, 150], [164, 236], [24, 236]]), 0.6); piece(q, '#EFE4CF', P([[176, 150], [316, 150], [316, 236], [176, 236]]), 0.6);
  piece(q, '#4d494c', P([[196, 180], [296, 180], [296, 224], [196, 224]]), 0.4);
  for (const x of [200, 224, 248]) piece(q, '#6E9DC4', E(x, 165, 6, 6), 0.4);
  ink(q, '#8D6A48', P([[92, 152], [96, 152], [96, 234], [92, 234]])); piece(q, '#EFE4CF', E(82, 190, 4, 4), 0.3); piece(q, '#EFE4CF', E(106, 190, 4, 4), 0.3);
  piece(q, '#D3A873', P([[12, 126], [328, 126], [336, 152], [4, 152]]), 0.8);
});
const B = { x: 624, y: ky(134) - 10, R: 62, sq: 0.42 }, OVEN = { x: kx(246), y: ky(202), w: 100 * U, h: 44 * U }, HOOK = [772, 366], CAKE = [764, ky(143)], AT = [522, 496], HEAP = [420, 512], PAIL = [932, 486], CRATE = [1030, 490];
const ground = layer(W, H, q => {
  q.drawImage(plate, 0, 0);
  const patch = (sx, sy, w, h, x, y, o) => q.drawImage(layer(w, h, t => { t.filter = `blur(${o}px)`; t.fillRect(o * 2, o * 2, w - o * 4, h - o * 4); t.filter = 'none'; t.globalCompositeOperation = 'source-in'; t.drawImage(plate, sx, sy, w, h, 0, 0, w, h); }), x, y);
  patch(725, 291, 190, 180, 915, 294, 6); for (const x of [-60, 180, 420, 560]) patch(430, 445, 420, 170, x, 515, 14);
  q.save(); q.fillStyle = '#C9B083'; q.globalAlpha = 0.85; q.beginPath(); S([[360, 500], [410, 440], [560, 412], [760, 408], [920, 426], [990, 474], [900, 516], [660, 530], [460, 526]])(q); q.fill(); q.restore();
  shade(q, KX + 8, KY - 6, 178, 12); shade(q, HEAP[0], HEAP[1] - 6, 50, 7); shade(q, PAIL[0] + 5, PAIL[1] - 5, 26, 5); shade(q, CRATE[0] + 4, CRATE[1] - 6, 54, 7);
});
const kitchen = layer(W, H, q => { stand(q, planks, KX, KY, KH, 0, 1, 0.3); for (const [x, c, h] of [[590, '#6E9DC4', 54], [634, '#B9C2C8', 48], [686, '#D98C6A', 52]]) stand(q, pan(c), x, ky(26) + h + 6, h, 0, 1, 0.3); });
const bowlCard = layer(300, 200, q => bowl(q, 150, 60, B.R, B.sq, { wet: 0.4, stains: [], stir: 1, things: [] }, 1, { deep: 0.56, drips: [] }));
const flow = mudFlow(), mudCard = layer(168, 168, () => {}), mq = mudCard.getContext('2d'), mudPix = mq.createImageData(168, 168);

/* ---------- who and what ---------- */
const kidCard = (who, o) => cardFrom('k' + who + JSON.stringify(o), FIGS[who].w, FIGS[who].h, q => drawKid(q, who, o), 3);
const dogCard = f => cardFrom('dog' + f, ANIMALS.hond.w, ANIMALS.hond.h, q => ANIMALS.hond.draw(q, f), 3);
const PLACES = [['pinkdaisy', 1112, 414], ['yellowdaisy', 1152, 398], ['lilactulip', 1192, 420], ['ball', 1186, 544], ['cone', 268, 462], ['yellowleaf', 326, 432], ['pebble', 1092, 556], ['snail', 372, 566], ['pear', 236, 562], ['apple', 300, 520]];
const lying = PLACES.map(([k, x, y]) => ({ k, x, y, home: [x, y], in: 1 })), flying = [], bits = [], mudIn = [], puffs = [];
const anna = { x: 470, y: 520, face: 1, step: 0 }, dog = { x: 880, y: 574, face: -1, step: 0, f: 3, beard: 0, to: null };
const basket = { on: false, has: [], hop: 0 };
let hand = null, jobs = [], earth = 0.62, water = 0.36, stirred = 0, bake = null, baked = null, fennaHop = 0, now = 0, tools = [], played = 0;

let ac = null;
const tone = (f0, f1, d, v = 0.12, type = 'sine') => { if (!ac) return; const t = ac.currentTime, o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(a).connect(ac.destination); o.start(t); o.stop(t + d); };
const plop = () => tone(rnd(240, 300), 90, 0.18, 0.2), pop = () => tone(420, 700, 0.08, 0.1), squelch = () => tone(rnd(90, 130), rnd(160, 220), 0.12, 0.07, 'triangle'), ding = () => { tone(1320, 1300, 0.7, 0.1); setTimeout(() => tone(1760, 1740, 0.9, 0.08), 130); };

const throwCard = (k, a, b, h0, h1, done, dur = 0.5, up = 90) => flying.push({ k, a, b, h0, h1, done, dur, up, t: 0, spin: rnd(-1, 1) });
const mudAt = (x, z) => [B.x + x * B.R * 0.88, B.y + 6 + z * B.R * 0.88 * B.sq];
const splash = (x, z, n, c, v = 1) => { const [px, py] = mudAt(x, z), q = c || `rgb(${flow.colourAt(x, z).map(Math.round)})`; for (let i = 0; i < n; i++) bits.push({ x: px, y: py, vx: rnd(-130, 130) * v, vy: rnd(-260, -110) * v, r: rnd(2.5, 5.5), c: q, floor: py + rnd(20, 120), t: 0 }); };
const intoBowl = (k, from, h0, i = 0) => {
  const a = rnd(0, 6.28), d = rnd(0.15, 0.62), hat = KIND[k].hat, x = hat ? 0.3 : Math.cos(a) * d, z = hat ? -0.7 : Math.sin(a) * d * 0.9 + 0.1; // (the ball does not fit: it lies half on the far edge)
  setTimeout(() => throwCard(k, from, mudAt(x, z), h0, KIND[k].h, () => {
    mudIn.push({ k, x, z, sink: 0, vs: 3, worn: 0, left: KIND[k].much, turn: rnd(-0.4, 0.4), tilt: 0 });
    flow.drop(x, z, 0.24, 0.8); if (KIND[k].much) flow.blot(x, z, 0.2, hex(KIND[k].dye), 0.8, 0.9); splash(x, z, 10); plop();
  }), i * 130);
};
const armAt = () => [anna.x + anna.face * 24, anna.y - 50], basketAt = () => (basket.on ? [anna.x - anna.face * 20, anna.y - 18] : HOOK);
const go = (x, y, then) => jobs.push({ x, y, then });

/** what a tap does */
function tap(x, y) {
  const near = (px, py, r) => Math.hypot(x - px, y - py) < r;
  const it = lying.filter(q => q.in >= 1 && near(q.x, q.y - KIND[q.k].h / 2, 38)).sort((a, b) => Math.hypot(x - a.x, y - a.y) - Math.hypot(x - b.x, y - b.y))[0];
  if (it) return go(it.x + (anna.x < it.x ? -34 : 34), it.y + 2, () => take(it));
  if (baked && near(CAKE[0], CAKE[1] - 26, 46)) return feedDog();
  if (!basket.on && near(HOOK[0], HOOK[1] - 26, 34)) return go(HOOK[0] - 26, 496, () => { basket.on = true; basket.hop = 1; pop(); if (hand) { basket.has.push(hand); hand = null; } });
  if (x > OVEN.x - 74 && x < OVEN.x + 74 && y > ky(154) && y < KY) return startBake();
  if (near(HEAP[0], HEAP[1] - 34, 58)) return tool('earth');
  if (near(PAIL[0], PAIL[1] - 30, 44)) return tool('water');
  if (near(CRATE[0], CRATE[1] - 30, 62)) return go(CRATE[0] - 72, CRATE[1] + 6, () => take({ k: Math.random() < 0.5 ? 'apple' : 'pear', x: CRATE[0], y: CRATE[1] - 24, crate: true }));
  if (near(B.x, B.y + 14, 72) || (x > 500 && x < 860 && y > ky(10) && y < KY)) {
    if (basket.has.length || hand) return go(...AT, tipIn);
    const t = mudIn.filter(q => near(...mudAt(q.x, q.z), 26))[0];
    if (t) { // out it jumps
      mudIn.splice(mudIn.indexOf(t), 1); splash(t.x, t.z, 6); pop();
      const l = { k: t.k, x: rnd(560, 680), y: rnd(535, 560), home: PLACES.find(p => p[0] === t.k)?.slice(1), in: 0 }; return throwCard(t.k, mudAt(t.x, t.z), [l.x, l.y], KIND[t.k].h, KIND[t.k].h, () => { l.in = 1; lying.push(l); plop(); }, 0.6);
    }
    flow.drop(clamp((x - B.x) / B.R, -0.6, 0.6), 0, 0.3, 0.9); splash(clamp((x - B.x) / B.R, -0.6, 0.6), 0, 6); return plop();
  }
  if (y > 330) { jobs = []; go(clamp(x, 190, 1290), clamp(y, 400, 590)); }
}
function take(it) {
  if (!it.crate && !lying.includes(it)) return;
  if (basket.on && basket.has.length >= 6) { basket.hop = 1; return squelch(); }
  if (!it.crate) { lying.splice(lying.indexOf(it), 1); if (it.home) setTimeout(() => lying.push({ k: it.k, x: it.home[0], y: it.home[1], home: it.home, in: 0 }), 9000); }
  anna.face = it.x < anna.x ? -1 : 1; pop();
  if (!basket.on && hand) lying.push({ k: hand, x: anna.x - anna.face * 30, y: anna.y + 6, in: 1 }), (hand = null);
  if (basket.on) { const k = it.k; throwCard(k, [it.x, it.y], basketAt(), KIND[k].h, 30, () => { basket.has.push(k); basket.hop = 1; plop(); }, 0.35, 60); } else throwCard(it.k, [it.x, it.y], [armAt()[0], armAt()[1] + 14], KIND[it.k].h, KIND[it.k].h * 0.8, () => (hand = it.k), 0.3, 40);
}
function tipIn() {
  anna.face = 1; played++;
  if (hand) { intoBowl(hand, armAt(), KIND[hand].h); hand = null; }
  basket.has.splice(0).forEach((k, i) => intoBowl(k, [basketAt()[0], basketAt()[1] - 30], 30, i)); basket.hop = 1;
}
function tool(what) {
  if (tools.some(t => t.what === what)) return; pop(); tools.push({ what, t: 0 });
}
function startBake() {
  if (bake) return;
  if (baked) feedDog();
  const seen = mudIn.splice(0), P2 = [], stains = {};
  for (const t of seen) { if (t.petal) { if (P2.length < 12) P2.push({ petal: t.petal, x: rnd(-0.8, 0.8), y: rnd(0.15, 0.7), rot: rnd(0, 3), s: 1.5 }); stains[t.petal] = (stains[t.petal] || 0) + 0.05; } else if (KIND[t.k].much) stains[KIND[t.k].dye] = (stains[KIND[t.k].dye] || 0) + 0.16; }
  // heaviest sank deepest: on top now, the rest in its sides
  const big = seen.filter(t => !t.petal).slice(-8).sort((a, b) => KIND[b.k].heavy - KIND[a.k].heavy), hat = big.find(t => KIND[t.k].hat);
  big.filter(t => t !== hat).forEach((t, i) => P2.push(i < 3 ? { k: t.k, on: 'top', x: hat ? [-0.95, 0.95, 0.1][i] : [-0.45, 0.45, 0][i], y: [0, 0.1, 0.5][i], h: KIND[t.k].h * 0.92, rot: [-0.3, 0.3, 0.05][i], sink: 0.28 } : { k: t.k, x: [-0.72, 0.7, -0.25, 0.3, 0][i - 3], y: [0.35, 0.3, 0.2, 0.42, 0.1][i - 3], h: KIND[t.k].h * 0.8, rot: [-0.6, 0.6, -0.2, 0.3, 0][i - 3], sink: 0.35 }));
  const wet = flow.wet, m = { wet: clamp((wet - 0.25) * 0.9, 0, 0.7), stir: clamp(stirred / 9, 0.1, 0.85), stains: Object.entries(stains).map(([c, k]) => [c, Math.min(0.5, k)]), things: [], cake: P2, seed: 1 + ((Math.random() * 90) | 0) };
  const pic = layer(360, 330, q => { q.scale(2, 2); cake(q, 90, 138, 42, m, 1); if (hat) stand(q, BALL, 90, 138 - 42 * (1 - 0.62 * m.wet) + 7, 46, 0.2, 1, 0.3); });
  bake = { t: 0, pic, hat, c: `rgb(${flow.colourAt(0.2, 0.2).map(Math.round)})`, out: false };
  flow.wash([158, 110, 80], 0.85); flow.push(0, 0, 0.6, 0.6, 0.2); earth = 0.62; water = 0.36; stirred = 0; squelch();
}
function feedDog() { if (!baked || dog.to) return; dog.to = 'cake'; }

/* ---------- the finger ---------- */
let turned = false, ptr = null;
const fit = () => {
  const w = innerWidth, h = innerHeight; turned = h > w * 1.1 && w < 700;
  const [a, b] = turned ? [h, w] : [w, h], k = Math.min(a / W, b / H);
  cv.style.width = W * k + 'px'; cv.style.height = H * k + 'px'; cv.style.transform = `translate(-50%,-50%)${turned ? ' rotate(90deg)' : ''}`;
};
addEventListener('resize', fit); fit();
const where = e => { const r = cv.getBoundingClientRect(), u = (e.clientX - r.left) / r.width, v = (e.clientY - r.top) / r.height; return turned ? [v * W, (1 - u) * H] : [u * W, v * H]; };
cv.addEventListener('pointerdown', e => {
  e.preventDefault(); try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch {}
  if (ptr) return; const [x, y] = where(e); try { cv.setPointerCapture(e.pointerId); } catch {}
  ptr = { id: e.pointerId, x0: x, y0: y, x, y, mx: x, my: y, stir: false, can: x > 490 && x < 880 && y > 230 && y < 500 };
});
cv.addEventListener('pointermove', e => { if (!ptr || e.pointerId !== ptr.id) return; [ptr.x, ptr.y] = where(e); if (!ptr.stir && ptr.can && Math.hypot(ptr.x - ptr.x0, ptr.y - ptr.y0) > 14) { ptr.stir = true; jobs = []; if (Math.hypot(anna.x - AT[0], anna.y - AT[1]) > 4) go(...AT, () => { anna.face = 1; if (basket.has.length || hand) tipIn(); }); } });
const up = e => { if (!ptr || e.pointerId !== ptr.id) return; const q = ptr; ptr = null; if (!q.stir && e.type === 'pointerup') tap(q.x0, q.y0); };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);

/* ---------- a frame ---------- */
const spoon = { x: 0.3, z: 0, on: 0 }; let slop = 0;
function step(dt) {
  now += dt;
  const all = earth + water; flow.wet += (clamp((water / all - 0.12) / 0.66, 0, 1) - flow.wet) * Math.min(1, dt * 1.6);
  // she walks
  const j = jobs[0]; anna.walk = false;
  if (j) {
    const dx = j.x - anna.x, dy = j.y - anna.y, d = Math.hypot(dx, dy), s = 390 * dt;
    if (d <= s) { anna.x = j.x; anna.y = j.y; jobs.shift(); j.then && j.then(); } else { anna.x += (dx / d) * s; anna.y += (dy / d) * s; if (Math.abs(dx) > 3) anna.face = dx < 0 ? -1 : 1; anna.walk = true; anna.step += dt * 16; }
  }
  // the spoon goes as the finger goes, wherever over the kitchen that is
  const here = Math.hypot(anna.x - AT[0], anna.y - AT[1]) < 6, on = ptr && ptr.stir && here;
  spoon.on += ((on ? 1 : 0) - spoon.on) * Math.min(1, dt * 12);
  if (on) {
    anna.face = 1;
    ptr.mx += (ptr.x - ptr.mx) * dt * 1.3; ptr.my += (ptr.y - ptr.my) * dt * 1.3;
    let tx = (ptr.x - ptr.mx) / 75, tz = (ptr.y - ptr.my) / 60; const l = Math.hypot(tx, tz); if (l > 0.7) { tx *= 0.7 / l; tz *= 0.7 / l; }
    const nx = spoon.x + (tx - spoon.x) * Math.min(1, dt * 16), nz = spoon.z + (tz - spoon.z) * Math.min(1, dt * 16), d = Math.hypot(nx - spoon.x, nz - spoon.z);
    if (d > 0.004) { flow.stir(spoon.x, spoon.z, nx, nz, dt); stirred += d; slop += d; if (slop > 1.1) { slop = 0; squelch(); if (d / dt > 1.6) splash(nx, nz, 3, null, 0.8); } }
    spoon.x = nx; spoon.z = nz;
  }
  flow.step(dt);
  for (const t of [...mudIn]) {
    const [fx, fz] = flow.flow(t.x, t.z), v = Math.hypot(fx, fz), K = KIND[t.k] || {};
    if (!K.hat) { t.x += fx * dt * 0.9; t.z += fz * dt * 0.9; } const d = Math.hypot(t.x, t.z), most = 0.72; if (d > most) { t.x *= most / d; t.z *= most / d; }
    if (v > 0.1) { t.worn += v * dt; if (t.left > 0) { const k = Math.min(t.left, v * dt * 0.6); t.left -= k; flow.blot(t.x, t.z, t.petal ? 0.09 : 0.18, hex(K.dye || t.petal), clamp(k * 26, 0.05, 0.9), 0.3); t.gave = (t.gave || 0) + k; if (t.gave > 0.15) { flow.wash(hex(K.dye || t.petal), t.gave * 0.07); t.gave = 0; } } }
    if (K.petals && t.worn > 2.4) { mudIn.splice(mudIn.indexOf(t), 1); for (let i = 0; i < 5; i++) mudIn.push({ petal: K.dye, x: t.x + Math.cos(i * 1.26) * 0.13, z: t.z + Math.sin(i * 1.26) * 0.13, worn: 0, left: 0.4, turn: i * 1.26, sink: 0, vs: 0, tilt: 0 }); pop(); continue; }
    const to = 0.1 + 0.32 * (K.heavy || 0) + (v > 0.5 && !K.hat ? 0.08 : 0); t.vs += (to - t.sink) * 60 * dt; t.vs *= Math.exp(-dt * 7); t.sink += t.vs * dt; t.tilt += (clamp(fx * 0.4, -0.5, 0.5) - t.tilt) * Math.min(1, dt * 6);
  }
  for (let a = 0; a < mudIn.length; a++) for (let b = a + 1; b < mudIn.length; b++) { const p = mudIn[a], q = mudIn[b], dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz) || 0.01, far = p.petal || q.petal ? 0.13 : 0.34; if (d < far) { const k = ((far - d) / d / 2) * Math.min(1, dt * 6); p.x -= dx * k; p.z -= dz * k; q.x += dx * k; q.z += dz * k; } }
  for (const q of lying) q.in = Math.min(1, q.in + dt * 3);
  for (const f of [...flying]) { f.t += dt / f.dur; if (f.t >= 1) { flying.splice(flying.indexOf(f), 1); f.done(); } }
  for (const b of [...bits]) { b.t += dt; b.vy += 700 * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.y > b.floor && b.vy > 0) { b.y = b.floor; b.vx = b.vy = 0; if (b.t > 2.5) bits.splice(bits.indexOf(b), 1); } }
  for (const p of [...puffs]) { p.t += dt; p.y -= 38 * dt; p.x += Math.sin(p.t * 3 + p.s) * 12 * dt; if (p.t > 1.6) puffs.splice(puffs.indexOf(p), 1); }
  for (const t of [...tools]) { t.t += dt; if (t.t > 0.5 && !t.did) { t.did = true; const x = rnd(-0.35, 0.35); if (t.what === 'earth') { earth += 0.24; flow.blot(x, 0, 0.5, [86, 56, 42], 0.95, 0.35); flow.drop(x, 0, 0.45, 0.7, true); splash(x, 0, 9, '#7A543A'); } else { water += 0.24; flow.blot(x, 0, 0.55, [185, 150, 111], 0.8, 0.4); flow.wash([185, 150, 111], 0.08); flow.drop(x, 0, 0.35, 0.8); splash(x, 0, 12, '#8fd0e0'); } plop(); } if (t.t > 1.15) tools.splice(tools.indexOf(t), 1); }
  basket.hop = Math.max(0, basket.hop - dt * 3); fennaHop = Math.max(0, fennaHop - dt * 1.4);
  if (bake) {
    bake.t += dt; if (bake.t > 0.7 && Math.random() < dt * 7) puffs.push({ x: OVEN.x + rnd(-10, 40), y: ky(14), t: 0, s: rnd(0, 6) });
    if (bake.t > 3.4 && !bake.out) { bake.out = true; ding(); fennaHop = 1; }
    if (bake.t > 4.1) { baked = { pic: bake.pic, t: 0 }; bake = null; plop(); }
  }
  if (baked) baked.t += dt;
  // the dog comes for the cake
  dog.beard = Math.max(0, dog.beard - dt); dog.f = 3;
  if (dog.to) {
    const goal = dog.to === 'cake' ? [842, 512] : [880, 574], dx = goal[0] - dog.x, dy = goal[1] - dog.y, d = Math.hypot(dx, dy), s = 170 * dt;
    if (d > s) { dog.x += (dx / d) * s; dog.y += (dy / d) * s; dog.step += dt * 8; dog.f = 1 + (Math.floor(dog.step) % 2); }
    else if (dog.to === 'cake') { if (baked && !baked.gone) { baked.gone = 0.01; pop(); } if (baked) { baked.gone += dt; if (baked.gone > 0.55 && !baked.bit) { baked.bit = 1; for (let i = 0; i < 16; i++) bits.push({ x: 800, y: 480, vx: rnd(-160, 120), vy: rnd(-240, -60), r: rnd(3, 6), c: '#7E5742', floor: rnd(505, 545), t: 0 }); squelch(); } if (baked.gone > 1.1) { baked = null; dog.beard = 9; } } else { dog.f = 5; dog.wait = (dog.wait || 0) + dt; if (dog.wait > 1.2) { dog.wait = 0; dog.to = 'home'; } } }
    else dog.to = null;
  }
}
function drawBasket(x, y, h, tilt) {
  const hop = Math.abs(Math.sin(basket.hop * 6)) * 7 * basket.hop; put(basketBack, x, y - hop, h, tilt);
  const n = basket.has.length; basket.has.forEach((k, i) => put(card(k), x + (n < 2 ? 0 : (i / (n - 1) - 0.5) * h * 0.62), y - hop - h * 0.3 - (i % 2) * 5, k === 'ball' ? 38 : Math.min(36, KIND[k].h * 0.8), (i / Math.max(1, n - 1) - 0.5) * 0.7));
  put(basketFront, x, y - hop, h, tilt);
}
function drawBowl() {
  g.drawImage(bowlCard, B.x - 150, B.y - 60);
  if (flow.dirty || flow.speed > 0.004) { flow.draw(mudIn.filter(t => !t.petal).map(t => [t.x, t.z, 0.16])); mudPix.data.set(flow.pix); mq.putImageData(mudPix, 0, 0); }
  const r = B.R * 0.9, ry = r * B.sq * 0.95, y = B.y + B.R * B.sq * 0.12;
  g.save(); g.beginPath(); g.ellipse(B.x, y, r, ry, 0, 0, 7); g.clip(); g.drawImage(mudCard, B.x - r * 1.02, y - ry * 1.02, r * 2.04, ry * 2.04); g.restore();
  for (const t of [...mudIn].sort((a, b) => (KIND[b.k]?.hat || 0) - (KIND[a.k]?.hat || 0) || a.z - b.z)) {
    const [x, y0] = mudAt(t.x, t.z);
    if (t.petal) { petal(g, x, y0, 6, t.turn, t.petal); continue; }
    const h = KIND[t.k].h; g.save(); g.beginPath(); g.rect(x - 60, y0 - 120, 120, 122); g.clip(); put(card(t.k), x, y0 + t.sink * h, h, (t.turn + t.tilt) * 0.8); g.restore();
  }
}
function draw() {
  g.drawImage(ground, 0, 0);
  const L = [];
  for (const q of lying) L.push([q.y, () => { const h = KIND[q.k].h * (0.2 + 0.8 * q.in); shade(g, q.x + 3, q.y - 2, h * 0.34, 4); put(card(q.k), q.x, q.y, h, q.k === 'snail' ? 0 : Math.sin(q.x) * 0.12); }]);
  const busy = w => tools.find(t => t.what === w);
  L.push([HEAP[1] - 2, () => { put(heap, ...HEAP, 72); if (!busy('earth')) put(trowel(false), HEAP[0] + 14, HEAP[1] - 40, 58, 0.25); }]); L.push([PAIL[1], () => !busy('water') && put(pail, ...PAIL, 62)]); L.push([CRATE[1], () => put(crate('appel'), ...CRATE, 72)]);
  L.push([KY, () => {
    const s = bake && bake.t > 0.6 && bake.t < 3.4 ? Math.sin(bake.t * 40) * 1.3 : 0; g.save(); g.translate(s, 0); g.drawImage(kitchen, 0, 0);
    const hot = bake ? clamp(bake.t * 2 - 0.6, 0, 1) * (bake.out ? 0.4 : 1) : 0; // the oven's window
    ink2(g, `rgba(240,150,80,${0.25 + 0.5 * hot})`, P([[OVEN.x - OVEN.w / 2 + 3, OVEN.y - OVEN.h / 2 + 3], [OVEN.x + OVEN.w / 2 - 3, OVEN.y - OVEN.h / 2 + 3], [OVEN.x + OVEN.w / 2 - 3, OVEN.y + OVEN.h / 2 - 2], [OVEN.x - OVEN.w / 2 + 3, OVEN.y + OVEN.h / 2 - 2]]));
    const fl = (0.45 + 0.55 * hot) * (1 + Math.sin(now * 11) * 0.08), by = OVEN.y + OVEN.h / 2 - 3; for (const [x, k] of [[-22, 0.7], [0, 1], [21, 0.75]]) { const h = 34 * fl * k; ink2(g, '#E98F4C', S([[OVEN.x + x - 11, by], [OVEN.x + x - 7, by - h * 0.55], [OVEN.x + x + Math.sin(now * 7 + x) * 2, by - h], [OVEN.x + x + 8, by - h * 0.5], [OVEN.x + x + 11, by]])); ink2(g, '#F6CF6B', E(OVEN.x + x, by - h * 0.22, 5, h * 0.2)); }
    if (bake && bake.t > 0.6 && !bake.out) { g.save(); g.beginPath(); g.rect(OVEN.x - OVEN.w / 2, OVEN.y - OVEN.h / 2, OVEN.w, OVEN.h); g.clip(); const k = 0.34 + 0.2 * clamp((bake.t - 0.6) / 2.6, 0, 1); g.drawImage(bake.pic, OVEN.x - 90 * k * 0.9, by - 142 * k * 0.9, 180 * k * 0.9, 165 * k * 0.9); g.restore(); }
    if (!basket.on) drawBasket(HOOK[0], HOOK[1], 62, basket.on || played ? 0 : Math.sin(now * 4) * 0.12 * Math.max(0, Math.sin(now * 0.9)));
    drawBowl();
    if (baked && !baked.gone) { const q = Math.exp(-baked.t * 4) * Math.sin(baked.t * 18) * 0.16, w = 180 * (1 + q), h = 165 * (1 - q); g.drawImage(baked.pic, CAKE[0] - w / 2, CAKE[1] - h * 0.86, w, h); }
    g.restore();
  }]);
  L.push([496, () => { const y = 496 - Math.abs(Math.sin(fennaHop * 9)) * 16 * fennaHop; shade(g, 892, 493, 34, 6); put(kidCard('fenna', { view: 'side', pose: 'stand' }), 884, y, 142, 0, -1); }]);
  L.push([dog.y, () => { shade(g, dog.x, dog.y - 3, 34, 6); put(dogCard(dog.f), dog.x, dog.y, 80, 0, dog.to === 'home' ? 1 : -1); if (dog.beard) for (const [x, y, r] of [[-31, -28, 6], [-37, -33, 4.5], [-25, -26, 4.5]]) ink2(g, '#6B4632', E(dog.x + x * (dog.to === 'home' ? -1 : 1), dog.y + y, r, r * 0.8)); }]);
  L.push([anna.y + 0.5, () => {
    const lean = spoon.on * spoon.x * 0.05; shade(g, anna.x + 6, anna.y - 3, 34, 6);
    const pose = anna.walk ? { view: 'side', pose: 'walk', f: 1 + (Math.floor(anna.step) % 12) } : { view: 'side', pose: spoon.on > 0.3 || hand ? 'hold' : 'stand' };
    put(kidCard('anna', pose), anna.x, anna.y, 130, lean, anna.face);
    if (spoon.on > 0.3) { const [x, y] = mudAt(spoon.x, spoon.z), [a, b] = [anna.x + 27, anna.y - 52], ex = (a - x) * 0.1, ey = (b - y) * 0.1; line2(g, '#f7f1e5', 10, [[a + ex, b + ey], [x, y]]); line2(g, '#B98A5A', 6, [[a + ex, b + ey], [x, y]]); }
    if (hand) put(card(hand), ...armAt().map((v, i) => v + i * 14), KIND[hand].h * 0.8);
    if (basket.on) drawBasket(...basketAt(), 58, 0);
  }]);
  L.sort((a, b) => a[0] - b[0]).forEach(q => q[1]());
  if (baked && baked.gone) { const k = clamp(baked.gone / 0.5, 0, 1), s = baked.bit ? clamp(1 - (baked.gone - 0.55) * 2, 0, 1) : 1, x = CAKE[0] + (800 - CAKE[0]) * k, y = CAKE[1] + (512 - CAKE[1]) * k - Math.sin(k * 3.14) * 50; g.drawImage(baked.pic, x - 90 * s, y - 142 * s, 180 * s, 165 * s); }
  if (bake) {
    const pour = bake.t / 0.6; if (pour < 1) for (let i = 0; i < 6; i++) { const k = clamp(pour * 1.5 - i * 0.09, 0, 1); if (k > 0 && k < 1) piece2(g, bake.c, E(B.x + (OVEN.x - B.x) * k, B.y + (OVEN.y - B.y) * k - Math.sin(k * 3.14) * 60, 13 - i, 11 - i), 0.4); }
    if (bake.out) { const k = clamp((bake.t - 3.4) / 0.7, 0, 1), s = 0.5 + 0.5 * k, x = OVEN.x + (CAKE[0] - OVEN.x) * k, y = OVEN.y + 20 + (CAKE[1] - OVEN.y - 20) * k - Math.sin(k * 3.14) * 95; g.drawImage(bake.pic, x - 90 * s, y - 142 * s, 180 * s, 165 * s); }
  }
  for (const t of tools) { const from = t.what === 'earth' ? [HEAP[0] + 14, HEAP[1] - 40] : PAIL, k = t.t < 0.4 ? t.t / 0.4 : t.t < 0.75 ? 1 : 1 - (t.t - 0.75) / 0.4, e = k * k * (3 - 2 * k), dir = t.what === 'earth' ? 1 : -1, tip = clamp((t.t - 0.35) * 6, 0, 1) * clamp((0.95 - t.t) * 5, 0, 1); put(t.what === 'earth' ? trowel(t.t < 0.5) : pail, from[0] + (B.x - dir * 40 - from[0]) * e, from[1] + (B.y - 44 - from[1]) * e - Math.sin(e * 3.14) * 40, t.what === 'earth' ? 58 : 62, dir * tip * 1.7); }
  for (const f of flying) { const k = f.t, h = f.h0 + (f.h1 - f.h0) * k; put(card(f.k), f.a[0] + (f.b[0] - f.a[0]) * k, f.a[1] + (f.b[1] - f.a[1]) * k - Math.sin(k * 3.14) * f.up, h, f.spin * Math.sin(k * 3.14)); }
  for (const b of bits) { g.globalAlpha = clamp(3 - b.t, 0, 1); ink2(g, b.c, E(b.x, b.y, b.r, b.vy ? b.r : b.r * 0.6)); } g.globalAlpha = 1;
  for (const p of puffs) { g.globalAlpha = clamp(1.6 - p.t, 0, 0.8); ink2(g, '#fbf6ec', E(p.x, p.y, 8 + p.t * 9, 7 + p.t * 8)); } g.globalAlpha = 1;
}
let last = performance.now();
const loop = t => { const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t; step(dt); draw(); requestAnimationFrame(loop); };
flow.wash([158, 110, 80], 0.9); flow.drop(0, 0, 0.1, 0.1); requestAnimationFrame(loop);
window.__m = { state: () => ({ basket: basket.on, has: [...basket.has], hand, bowl: mudIn.map(t => t.k || 'petal'), wet: +flow.wet.toFixed(2), stirred: +stirred.toFixed(1), bake: bake && +bake.t.toFixed(1), cake: !!baked, dog: dog.to, beard: dog.beard, anna: [anna.x | 0, anna.y | 0], jobs: jobs.length }) };
document.title = 'Mud kitchen mockup';
