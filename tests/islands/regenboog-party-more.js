export function more(pics, K, L) {
  const { E, S, C, U, P, TAU, put, kid, baby, bear, beast, c3, flat, ground, R, sky, glow, dusk, finish, COL, CREAM, bunting, balloon, gift, bow, confetti, streamer, cake, tier, stand, lolly, cloud, cane, flossTree, hatOn, thought, panel, star, candle, HAT, shade, printed, prints, foot, hoof, rng, TIERS, fig, biscuit, BIS, MAMA_KEY, card } = K;
  const { hidingBear, table, etagere, cobble, rail, train, cubc, cot } = L, G = () => K.g, TREE = ['#f6c3d6', '#c9e3f2', '#fbe3b4', '#d9c8f0'];
  const finger = (x, y, r = 13) => { const g = G(); g.save(); g.fillStyle = 'rgba(255,255,255,.55)'; g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 2; g.shadowColor = 'rgba(60,35,50,.4)'; g.shadowBlur = 5; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke(); g.restore(); };
  /** one sweet out of the machine: its colour, its shape, and what was done to it */
  const sweet = (x, y, s, { col = '#f7e3c0', shape = 'ball', choc = 0, spr = false, baked = false, rot = 0 } = {}) => {
    const g = G(); g.save(); g.translate(x, y); g.rotate(rot); const base = baked ? shade(col, -0.16) : col;
    const b = { ball: E(0, 0, s, s * 0.94), rope: S([[-s * 1.9, s * 0.1], [-s * 1.5, -s * 0.55], [-s * 0.6, -s * 0.1], [s * 0.3, -s * 0.7], [s * 1.2, -s * 0.2], [s * 1.9, -s * 0.5], [s * 1.95, s * 0.05], [s * 1.2, s * 0.42], [s * 0.35, -s * 0.05], [-s * 0.5, s * 0.55], [-s * 1.4, 0.1]]), puff: U(E(0, 0, s * 1.35, s * 1.2), E(-s * 0.9, s * 0.3, s * 0.8, s * 0.75), E(s * 0.9, s * 0.3, s * 0.8, s * 0.75), E(0, -s * 0.7, s * 0.85, s * 0.75)) }[shape];
    flat(base, b, { edge: 1.3, lift: 0.8 }); g.save(); g.beginPath(); b(g); g.clip();
    if (choc) { g.fillStyle = '#7a4630'; g.beginPath(); g.moveTo(-s * 3, -s * 3); g.lineTo(s * 3, -s * 3); const m = 9; for (let i = m; i >= 0; i--) g.lineTo(-s * 2.2 + (i * s * 4.4) / m, s * (choc > 1 ? 3 : (shape === 'rope' ? -0.2 : 0.1) + (i % 2 ? 0.28 : 0))); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.ellipse(-s * 0.4, -s * 0.55, s * 0.4, s * 0.1, -0.4, 0, TAU); g.fill(); } else { g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(-s * 0.4, -s * 0.45, s * 0.28, s * 0.14, -0.6, 0, TAU); g.fill(); }
    if (spr) { const r = rng(3); for (let i = 0; i < 34; i++) { g.save(); g.translate((r() - 0.5) * s * 4, (r() - 0.62) * s * 2.2); g.rotate(r() * 6); g.fillStyle = ['#fff6ea', '#ef6f8e', '#8fd0c2', '#f2ca62', '#8fbfe8'][i % 5]; g.fillRect(-s * 0.14, -s * 0.045, s * 0.28, s * 0.09); g.restore(); } }
    g.restore(); g.restore();
  };
  const chute = (x0, y0, x1, y1, w = 7) => { flat('#c9605e', P([[x0, y0], [x1, y1], [x1, y1 + w], [x0, y0 + w]]), { edge: 1.3 }); flat('#fbe3b4', P([[x0, y0], [x1, y1], [x1, y1 + w * 0.45], [x0, y0 + w * 0.45]]), { lift: 0 }); };
  /* the sweet machine: one long wall, the ball rolls, her finger turns the flaps */
  pics.works = () => {
    K.scene(750, 340); sky('#f8dcb8', '#f3c69c'); const g = G();
    for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? 'rgba(255,240,215,.35)' : 'rgba(230,160,110,.12)'; g.fillRect(i * 48, 0, 48, 300); }
    ground('#d99a62', '#a8683c', R(-10, 296, 770, 60), 0); 
    // shelves with jars, and somebody who is not a sweet
    flat('#b9764a', R(500, 96, 238, 7), { edge: 1 }); for (const [x, c] of [[522, 0], [548, 3], [716, 1]]) { flat('#fdf6ea', R(x - 10, 64, 20, 32, 4), { edge: 1 }); flat(COL[c], R(x - 8, 74, 16, 20, 3), { lift: 0 }); flat('#c9605e', R(x - 9, 59, 18, 6, 2), { lift: 0.4 }); }
    put(bear(8), 634, 98, 82, { floor: false }); bow(634, 62, 11, '#8fd0c2');
    // three taps of colour over the hopper
    flat('#8fbfa9', R(20, 26, 118, 9, 4), { edge: 1 }); [['#e8505b', 38], ['#f2c14e', 78], ['#4fa3d8', 118]].forEach(([c, x], i) => { flat(c, U(E(x, 14, 15, 15)), { edge: 1.3 }); flat('#fbf5ea', R(x - 4, 28, 8, 15, 2), { edge: 0.8 }); if (i < 2) flat(c, C(x, 48, x, 56, 2.4, 3.6), { lift: 0.3 }); });
    chute(16, 78, 146, 100); sweet(46, 68, 11, { col: '#f7e3c0' }); sweet(112, 82, 11, { col: '#f0953f' });
    // the rollers
    for (const y of [92, 122]) { flat('#d9a066', E(172, y, 15, 15), { edge: 1.3 }); flat('#b97a48', E(172, y, 5, 5), { lift: 0.3 }); } chute(184, 114, 262, 130); sweet(226, 112, 8.5, { col: '#f0953f', shape: 'rope', rot: 0.2 });
    // a flap she turns: on to the chocolate, or down to the bellows
    g.save(); g.translate(284, 136); g.rotate(0.5); flat('#8fd0c2', R(-24, -4, 48, 8, 4), { edge: 1.3 }); flat('#f2ca62', E(0, 0, 6, 6), { edge: 0.8 }); g.restore();
    // chocolate fall
    flat('#8a5238', R(334, 62, 70, 14, 4), { edge: 1.3 }); flat('#7a4630', q => { q.moveTo(342, 76); q.lineTo(396, 76); q.lineTo(396, 186); for (let i = 5; i >= 0; i--) q.quadraticCurveTo(342 + i * 10.8 + 5, 196 + (i % 2) * 8, 342 + i * 10.8, 186); q.closePath(); }, { edge: 1.3 }); for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(255,235,215,.18)'; g.fillRect(350 + i * 12, 80, 3, 100); }
    chute(302, 150, 452, 178); flat('#8a5238', S([[330, 214], [408, 214], [404, 236], [334, 236]]), { edge: 1.3 }); sweet(424, 158, 8.5, { col: '#f0953f', shape: 'rope', choc: 1, rot: 0.2 });
    // the sprinkle drum
    flat('#f7f1e5', E(494, 170, 32, 32), { edge: 1.6 }); flat('#b8a0e6', E(494, 170, 27, 27), { lift: 0.3 }); { const r = rng(8); for (let i = 0; i < 46; i++) { g.save(); const a = r() * 6.3, q = r() * 23; g.translate(494 + Math.cos(a) * q, 170 + Math.sin(a) * q); g.rotate(r() * 6); g.fillStyle = ['#fff6ea', '#ef6f8e', '#8fd0c2', '#f2ca62'][i % 4]; g.fillRect(-3, -1, 6, 2); g.restore(); } } flat('#c9605e', C(494, 170, 524, 150, 2.6), { lift: 0.5 }); flat('#f2ca62', E(526, 148, 6, 6), { edge: 0.8 });
    chute(520, 196, 640, 226); sweet(580, 200, 9.5, { col: '#f0953f', shape: 'rope', choc: 1, spr: true, rot: 0.24 });
    // below: the bellows and the oven
    chute(280, 176, 196, 206); sweet(236, 178, 10, { col: '#f7a6bd' }); flat('#c9605e', P([[70, 238], [148, 214], [148, 268], [70, 268]]), { edge: 1.4 }); for (let i = 0; i < 4; i++) flat(shade('#c9605e', -0.16), P([[82 + i * 16, 236 - i * 5], [88 + i * 16, 234 - i * 5], [88 + i * 16, 266], [82 + i * 16, 266]]), { lift: 0 }); flat('#f2ca62', R(146, 236, 26, 10, 3), { edge: 0.8 }); sweet(214, 240, 15, { col: '#f7a6bd', shape: 'puff' }); g.save(); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(180, 236 + i * 5); g.lineTo(190, 236 + i * 5); g.stroke(); } g.restore();
    chute(250, 262, 320, 272); flat('#a86a5a', q => { q.moveTo(326, 298); q.lineTo(326, 262); q.arc(364, 262, 38, Math.PI, 0); q.lineTo(402, 298); }, { edge: 1.6 }); flat('#4a2a2c', q => { q.moveTo(344, 298); q.lineTo(344, 272); q.arc(364, 272, 20, Math.PI, 0); q.lineTo(384, 298); }, { lift: 0 }); glow(364, 288, 34, '255,150,60', 0.9); sweet(364, 284, 11, { col: '#f3cd6b', shape: 'puff', baked: true });
    chute(404, 280, 452, 288, 6);
    put(cubc(false, '#e9a25c'), 502, 310, 72); put(kid('fenna', { pose: 'hold' }), 668, 318, 100); sweet(708, 266, 10, { col: '#f0953f', shape: 'rope', choc: 1, spr: true }); put(baby('peer'), 596, 322, 62); finger(306, 146); finish();
  };
  /* whoever eats one becomes what it is */
  pics.eaters = () => {
    K.scene(750, 250); G().fillStyle = '#efe6d3'; G().fillRect(0, 0, 750, 250);
    const bg = () => { sky('#bfe0e0', '#f3e3d2'); cot(200, 122, 110, '#7fbdb0', '#f3c9b0'); ground('#f3d3d3', '#c98f95', R(-10, 116, 260, 160), 0); };
    panel(12, 12, 232, 226, () => { bg(); put(kid('fenna', { pose: 'up', look: { hair: 'roze' } }), 118, 172, 104, { floor: false, rot: -0.08 }); const g = G(); g.fillStyle = 'rgba(70,40,60,.22)'; g.beginPath(); g.ellipse(118, 205, 24, 5, 0, 0, TAU); g.fill(); sweet(50, 58, 14, { col: '#f7a6bd', shape: 'puff' }); put(baby('peer', 'draw'), 188, 212, 58, { flip: true }); });
    panel(259, 12, 232, 226, () => { bg(); put(bear(2), 118, 212, 142); const g = G(); flat('#7a4630', S([[78, 136], [98, 128], [118, 134], [140, 128], [158, 136], [152, 152], [136, 160], [118, 156], [100, 162], [84, 152]]), { lift: 0.6 }); g.strokeStyle = '#4a2320'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.arc(118, 140, 8, 0.3, 2.8); g.stroke(); sweet(38, 58, 12, { col: '#5dbb63', choc: 1 }); });
    panel(506, 12, 232, 226, () => { bg(); put(baby('shake'), 116, 206, 98); confetti(60, 40, 60, 160, 130, 12, 2.6); sweet(48, 58, 11, { col: '#8fbfe8', shape: 'rope', spr: true }); });
  };
  const cloudland = () => { sky('#cfe3f4', '#fbeaf0'); for (const [x, y, h] of [[90, 60, 50], [330, 44, 40], [640, 58, 54]]) cloud(x, y, h, { blur: 2, alpha: 0.8 }); };
  /* the cloud wood: as many balloons as it takes */
  pics.balloons = () => {
    K.scene(750, 340); cloudland(); for (const [x, y, s, c] of [[60, 190, 130, 1], [190, 176, 116, 0], [560, 176, 120, 3], [700, 190, 136, 0]]) flossTree(x, y, s, TREE[c], { blur: 1.3 });
    ground('#fadfe8', '#d9a3b8', q => { q.moveTo(-20, 176); q.quadraticCurveTo(375, 156, 770, 176); q.lineTo(770, 350); q.lineTo(-20, 350); }, 0);
    for (const [x, y, h] of [[60, 212, 50], [160, 206, 42], [320, 204, 40], [560, 208, 46], [706, 214, 56]]) cloud(x, y, h);
    // the tree the balloons grow on: small ones, big ones, one she is blowing up
    flossTree(196, 262, 168, TREE[0], { bare: true }); for (const [x, y, r, c, k] of [[128, 176, 6, 2, 'round'], [150, 198, 9, 1, 'round'], [236, 200, 12, 3, 'bear'], [262, 172, 7, 4, 'round']]) balloon(x, y, r, COL[c], x, y - r - 8, k); balloon(176, 208, 21, COL[5], 180, 176, 'round');
    put(kid('anna', { pose: 'up' }), 146, 306, 86); finger(188, 214);
    // three hold a snail, six hold her, and the bear needs far more
    put(beast('lollyslak', 0), 316, 276, 46, { floor: false }); balloon(318, 170, 17, COL[1], 316, 236); G().fillStyle = 'rgba(70,40,60,.2)'; G().beginPath(); G().ellipse(316, 300, 24, 5, 0, 0, TAU); G().fill();
    const bx = 440, by = 188; for (const [dx, dy, r, c, k] of [[-44, -104, 17, 0, 'round'], [-14, -124, 19, 2, 'star'], [24, -126, 18, 3, 'heart'], [52, -100, 17, 1, 'round'], [4, -90, 17, 4, 'bear'], [-26, -76, 15, 5, 'round']]) balloon(bx + dx, by + dy, r, COL[c], bx + 8, by - 24, k);
    put(kid('fenna', { pose: 'up' }), bx, by + 52, 98, { floor: false }); G().fillStyle = 'rgba(70,40,60,.2)'; G().beginPath(); G().ellipse(bx, 296, 26, 6, 0, 0, TAU); G().fill();
    put(baby('phew'), 548, 262, 66, { floor: false }); balloon(536, 158, 16, COL[4], 546, 216); balloon(566, 150, 17, COL[1], 552, 216, 'fish'); G().fillStyle = 'rgba(70,40,60,.2)'; G().beginPath(); G().ellipse(548, 296, 28, 6, 0, 0, TAU); G().fill();
    // the bear, with four, and not a hair off the ground
    put(bear(1), 662, 318, 122); balloon(606, 176, 13, COL[2], 622, 246); balloon(626, 160, 13, COL[0], 624, 246); balloon(702, 160, 13, COL[3], 704, 246); balloon(722, 178, 13, COL[5], 706, 246);
    // a lamb being a cloud
    cloud(62, 318, 58); put(beast('spekschaap', 0), 64, 322, 58); cloud(24, 330, 44); finish();
  };
  /** anything, wrapped: its own shape in her own paper */
  const wrapped = (c, x, y, h, col, rib, o = {}) => {
    const k = 3, w = (h * c.lw) / c.lh, m = document.createElement('canvas'); m.width = w * k; m.height = h * k; const q = m.getContext('2d'); q.drawImage(c, 0, 0, m.width, m.height); q.globalCompositeOperation = 'source-in'; q.fillStyle = CREAM; q.fillRect(0, 0, m.width, m.height);
    const n = document.createElement('canvas'); n.width = m.width; n.height = m.height; const t = n.getContext('2d'); t.save(); t.translate(m.width * 0.025, m.height * 0.025); t.scale(0.95, 0.95); t.drawImage(m, 0, 0); t.restore(); t.globalCompositeOperation = 'source-in'; t.fillStyle = col; t.fillRect(0, 0, n.width, n.height); t.globalCompositeOperation = 'source-atop'; t.scale(k, k);
    const main = K.g; K.use(t, K.W, K.H); prints(0, 0, w, h, Math.round((w * h) / 200), 4.4)(rng(o.seed || 4)); t.fillStyle = 'rgba(80,40,60,.12)'; for (let i = 0; i < 6; i++) { t.beginPath(); t.moveTo(w * (i / 6), 0); t.lineTo(w * (i / 6 + 0.1), h); t.lineTo(w * (i / 6 + 0.04), h); t.fill(); } t.fillStyle = rib; t.fillRect(0, h * (o.band || 0.6), w, h * 0.065); t.fillRect(w * (o.up || 0.46), 0, h * 0.065, h); K.use(main, K.W, K.H);
    q.globalCompositeOperation = 'source-over'; q.drawImage(n, 0, 0); m.lw = w; m.lh = h; put(m, x, y, h, o); if (o.legs) { const c2 = document.createElement('canvas'); c2.width = c.width; c2.height = c.height; const z = c2.getContext('2d'), y0 = Math.round(c.height * (1 - o.legs)); z.drawImage(c, 0, y0, c.width, c.height - y0, 0, y0, c.width, c.height - y0); c2.lw = c.lw; c2.lh = c.lh; put(c2, x, y, h, { floor: false, sh: 0 }); } bow(x - w * 0.5 + w * (o.up || 0.46) + h * 0.03, y - h * 0.97 + h * (o.band || 0.6) + h * 0.03, h * 0.13, rib);
  };
  /* the paper works */
  pics.wrap = () => {
    K.scene(750, 340); sky('#d5e6ea', '#f4e6d4'); const g = G(); for (const [x, y, w, h, c, r] of [[40, 176, 96, 100, '#c9b6ea', '#f2ca62'], [140, 170, 80, 66, '#a9d9cd', '#ef6f8e'], [610, 172, 90, 84, '#f3c0cd', '#8fbfe8'], [706, 178, 100, 126, '#f3dc9a', '#b8a0e6']]) { g.save(); g.filter = 'blur(1.3px)'; gift(x, y, w, h, c, r, 3, false); g.restore(); }
    ground('#d8ece4', '#8fb9a9', q => { q.moveTo(-20, 164); q.quadraticCurveTo(375, 146, 770, 164); q.lineTo(770, 350); q.lineTo(-20, 350); }, 0);
    // paint to walk through, the sheet she walks on, and into the machine it goes
    for (const [x, y, c] of [[34, 226, '#ef6f8e'], [36, 262, '#f0b429'], [42, 300, '#4fa3d8']]) flat(c, S([[x - 24, y], [x - 8, y - 11], [x + 18, y - 9], [x + 26, y + 3], [x + 6, y + 11], [x - 16, y + 9]]), { edge: 1.2 });
    flat('#fffaf0', P([[84, 238], [330, 214], [340, 262], [88, 316]]), { edge: 1.4 }); for (let i = 0; i < 9; i++) foot(108 + i * 25, 292 - i * 7.4 + (i % 2) * 9, 5, 1.35, '#ef6f8e'); for (let i = 0; i < 10; i++) hoof(104 + i * 22, 258 - i * 3.6 + (i % 2) * 8, 4.6, 1.3, i % 3 ? '#4fa3d8' : '#f0b429');
    put(kid('anna', { pose: 'walk', f: 4 }), 218, 280, 84); put(baby(4), 158, 256, 58);
    // the machine: folded card, a mouth on the left, one on the right, a crank
    flat('#e4a566', R(334, 96, 176, 176, 8), { edge: 2 }); flat('#f0bd84', R(342, 104, 160, 40, 5), { lift: 0.4 }); for (let i = 0; i < 3; i++) { flat(['#fffaf0', '#f3c0cd', '#b8dcd2'][i], R(352 + i * 50, 74, 42, 26, 10), { edge: 1.2 }); flat('#d9b48a', E(394 + i * 50, 87, 5, 12), { lift: 0.3 }); }
    flat('#6a4038', q => { q.moveTo(338, 268); q.lineTo(338, 200); q.arc(362, 200, 24, Math.PI, 0); q.lineTo(386, 268); }, { lift: 0 }); flat('#6a4038', q => { q.moveTo(458, 268); q.lineTo(458, 200); q.arc(482, 200, 24, Math.PI, 0); q.lineTo(506, 268); }, { lift: 0 });
    for (let i = 0; i < 5; i++) { flat(COL[i], P([[341 + i * 9, 180], [349 + i * 9, 180], [348 + i * 9, 262], [342 + i * 9, 262]]), { lift: 0.3 }); flat(COL[(i + 2) % 6], P([[461 + i * 9, 180], [469 + i * 9, 180], [468 + i * 9, 258], [462 + i * 9, 258]]), { lift: 0.3 }); }
    flat('#c9605e', E(422, 200, 25, 25), { edge: 1.4 }); flat('#fbe3b4', E(422, 200, 8, 8), { lift: 0.5 }); flat('#8a5a3c', C(422, 200, 446, 176, 3.4), { edge: 0.8 }); flat('#f2ca62', E(448, 174, 7, 7), { edge: 1 }); put(c3('aapje', 1), 424, 98, 66, { floor: false }); finger(448, 174);
    // what came out
    ground('#f6d9a8', '#c89a62', P([[506, 256], [744, 262], [750, 292], [506, 284]]), 5);
    wrapped(c3('alpaca', 0), 562, 280, 104, '#fffaf0', '#ef6f8e', { band: 0.62, up: 0.4, legs: 0.17 }); wrapped(kid('fenna', {}), 640, 286, 104, '#f9d3dd', '#8fbfa9', { band: 0.6, up: 0.46, seed: 9, legs: 0.13 }); wrapped(beast('lollyslak', 0), 706, 288, 52, '#fdeebb', '#b8a0e6', { band: 0.5, up: 0.4, seed: 12 });
    g.save(); g.restore(); lolly(0, 736, 352, 130, { blur: 3 }); finish();
  };
  const bands = [
    (cx, yt, yb, r, e) => { for (let i = 0; i < 8; i++) { const a = (Math.PI * (i + 0.5)) / 8; sweet(cx - r * 0.95 * Math.cos(a), yb - 4 + r * e * Math.sin(a) * 0.9, r * 0.07, { col: COL[i % 6], choc: i % 3 === 0 ? 1 : 0, spr: i % 2 === 0, shape: i % 4 === 1 ? 'puff' : 'ball' }); } },
    (cx, yt, yb, r, e) => { const g = G(), h = (yb - yt) * 0.4; g.save(); g.beginPath(); g.moveTo(cx - r, yb - h * 1.6); g.lineTo(cx - r, yb - h * 0.5); g.ellipse(cx, yb - h * 0.5, r, r * e, 0, Math.PI, 0, true); g.lineTo(cx + r, yb - h * 1.6); g.ellipse(cx, yb - h * 1.6, r, r * e, 0, 0, Math.PI); g.closePath(); g.fillStyle = '#fffaf0'; g.fill(); g.clip(); prints(cx - r, yb - h * 1.6, 2 * r, h + r * e * 1.6, 34, Math.max(2.4, r * 0.05))(rng(6)); g.restore(); }
  ];
  const far = (y = 0) => { for (const [x, yy, r, c] of [[34, 170, 22, '#a9cf8f'], [196, 156, 26, '#8fbf9a'], [214, 188, 15, '#f3deb0']]) { flat(shade(c, -0.25), E(x, yy + y + 3, r, r * 0.3), { lift: 0.5 }); flat(c, E(x, yy + y, r, r * 0.3), { edge: 0.8, lift: 0 }); } };
  /* up: the cake opens under them */
  pics.rise = () => {
    K.scene(750, 420); G().fillStyle = '#efe6d3'; G().fillRect(0, 0, 750, 420);
    panel(12, 12, 232, 396, () => { sky('#f0b98f', '#f6dcc0'); cot(34, 274, 128, '#c9605e', '#f0b97a'); cot(214, 270, 116, '#a88fd8', '#efc08a'); ground('#f0cbc4', '#c98f95', R(-10, 262, 260, 160), 0); cobble(118, 350, 128, 44); stand(86, 360, 48, 24); const t = cake(86, 335, 41, { open: 0.05, wins: false }); put(star(), 86, t + 2, 30, { floor: false }); put(bear(0), 178, 368, 148); put(kid('anna', { pose: 'hold' }), 108, 298, 62, { floor: false, flip: true }); put(kid('fenna', {}), 134, 294, 68, { floor: false, flip: true }); put(baby('tip2'), 100, 300, 46, { floor: false, flip: true, alpha: 0 }); flat('#E8505B', E(122, 298, 34, 9), { edge: 1.5 }); });
    panel(259, 12, 232, 396, () => { sky('#d99aa8', '#f6d6b8'); cot(20, 380, 118, '#c9605e', '#f0b97a'); cot(222, 376, 106, '#a88fd8', '#efc08a'); ground('#e9c0c0', '#b98088', R(-10, 366, 260, 60), 0); const t = cake(116, 374, 84, { open: [1, 1, 0.55, 0.12], th: 0.62, bands }); for (const s of [-1, 1]) { G().strokeStyle = 'rgba(255,255,255,.85)'; G().lineWidth = 3; G().lineCap = 'round'; for (let i = 0; i < 3; i++) { G().beginPath(); G().moveTo(116 + s * (76 + i * 12), 236 - i * 14); G().lineTo(116 + s * (76 + i * 12), 196 - i * 18); G().stroke(); } } put(star(), 116, t + 2, 28, { floor: false }); put(kid('anna', { pose: 'up' }), 88, t + 8, 50, { floor: false }); put(kid('fenna', { pose: 'up' }), 146, t + 8, 56, { floor: false, flip: true }); });
    panel(506, 12, 232, 396, () => { sky('#7a78bd', '#f0b0a2'); far(150); for (const [x, y, h] of [[30, 300, 60], [206, 286, 54]]) cloud(x, y, h, { blur: 1 }); const t = cake(116, 470, 96, { open: 1, th: 0.66, bands }); for (const [x, y, c, k] of [[34, 214, 0, 'round'], [18, 236, 2, 'star'], [200, 210, 3, 'heart'], [218, 236, 1, 'bear']]) balloon(x, y, 13, COL[c], x < 116 ? 64 : 168, 292, k); put(star(), 116, t + 4, 34, { floor: false }); glow(116, t - 14, 70, '255,226,150', 0.7); put(kid('anna', {}), 88, t + 9, 38, { floor: false }); put(kid('fenna', {}), 142, t + 9, 43, { floor: false, flip: true }); for (const [x, y, h] of [[10, 372, 70], [122, 396, 60], [224, 376, 66]]) cloud(x, y, h); });
  };
  const wings = (x, y, s) => { const g = G(); g.save(); g.strokeStyle = '#FFE9A8'; g.lineWidth = 2.4; g.lineJoin = 'round'; g.shadowColor = '#ffe9a8'; g.shadowBlur = 8; for (const k of [0, 1]) { g.beginPath(); g.moveTo(x, y); const pts = k ? [[34, -62], [78, -84], [70, -52], [58, -28], [36, -8]] : [[10, -70], [36, -104], [44, -66], [36, -34], [20, -8]]; pts.forEach(([a, b]) => g.lineTo(x + a * s, y + b * s)); g.closePath(); g.stroke(); pts.forEach(([a, b]) => { g.fillStyle = '#FFF6D0'; g.beginPath(); g.arc(x + a * s, y + b * s, 3, 0, TAU); g.fill(); }); } g.restore(); };
  /* the star comes loose, and every light goes out */
  pics.star = () => {
    K.scene(750, 330); G().fillStyle = '#efe6d3'; G().fillRect(0, 0, 750, 330);
    panel(12, 12, 355, 306, () => { sky('#8f86c8', '#f3b6a0'); for (const [x, y, h] of [[40, 268, 70], [320, 262, 74]]) cloud(x, y, h, { blur: 1.5 }); tier(178, 330, 164, 60, TIERS[3], { n: 26, e: 0.2 });
      // the icing holds on to it, in long threads
      const g = G(); for (const [a, b] of [[-26, -13], [-11, -5], [6, 4], [24, 12]]) flat('#fffaf2', q => { q.moveTo(178 + a - 7, 280); q.quadraticCurveTo(178 + b, 250, 178 + b - 2.4, 212); q.lineTo(178 + b + 2.4, 212); q.quadraticCurveTo(178 + b + 2, 250, 178 + a + 8, 280); q.closePath(); }, { edge: 0.8, lift: 0.4 });
      glow(178, 184, 110, '255,210,120', 0.45); put(star(), 178, 222, 74, { floor: false, rot: 0.08 }); g.save(); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; g.lineCap = 'round'; for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { g.beginPath(); g.moveTo(178 + s * (52 + i * 11), 196 - i * 6); g.lineTo(178 + s * (52 + i * 11), 170 - i * 9); g.stroke(); } g.restore();
      put(kid('anna', { pose: 'up' }), 108, 296, 116); put(kid('fenna', {}), 268, 290, 132, { flip: true }); put(baby('peer'), 322, 302, 80, { flip: true }); finger(178, 190); });
    panel(383, 12, 355, 306, () => { sky('#1f2450', '#47468a'); const g = G(), r = rng(4); for (let i = 0; i < 46; i++) { g.fillStyle = 'rgba(230,235,255,.7)'; g.beginPath(); g.arc(r() * 355, r() * 200, 0.6 + r() * 1.1, 0, TAU); g.fill(); }
      flat('#15183a', P([[200, 262], [200, 226], [212, 226], [212, 206], [220, 194], [228, 206], [228, 226], [244, 226], [244, 178], [254, 160], [264, 178], [264, 226], [282, 226], [282, 208], [290, 196], [298, 208], [298, 262]]), { lift: 0 }); flat('#1b1e45', S([[-20, 262], [90, 252], [220, 250], [370, 258], [370, 330], [-20, 330]]), { lift: 0 });
      g.save(); g.translate(150, 6); g.scale(0.92, 0.92); MAMA_KEY.draw(g, 6); g.restore(); wings(270, 124, 0.95);
      tier(110, 330, 120, 34, '#4a4682', { n: 22, icing: '#8f90c4' }); put(kid('anna', {}), 66, 300, 84, { sh: 0.4 }); put(kid('fenna', {}), 112, 298, 96, { sh: 0.4 }); put(baby('peer'), 168, 304, 60, { sh: 0.4 }); g.save(); g.globalCompositeOperation = 'multiply'; const q9 = g.createLinearGradient(0, 200, 0, 250); q9.addColorStop(0, '#ffffff'); q9.addColorStop(1, '#9a9dd8'); g.fillStyle = q9; g.fillRect(0, 200, 355, 130); g.restore(); glow(276, 40, 60, '255,236,170', 0.4); });
  };
  /* down: past everybody, hands up */
  pics.train = () => {
    K.scene(750, 360); sky('#565ba6', '#d99aa8'); for (const [x, y, h] of [[110, 90, 50], [560, 70, 46]]) cloud(x, y, h, { blur: 2, alpha: 0.6 });
    for (const [x, y, s, c] of [[600, 236, 150, 0], [700, 250, 170, 3]]) flossTree(x, y, s, TREE[c], { blur: 1.2 });
    ground('#e3b6c0', '#a06a80', q => { q.moveTo(-20, 246); q.quadraticCurveTo(375, 222, 770, 246); q.lineTo(770, 370); q.lineTo(-20, 370); }, 0);
    cake(56, 330, 128, { open: 1, lit: true, bands }); 
    // the chocolate fall the rails dive through
    flat('#8a5238', R(352, 34, 104, 16, 5), { edge: 1.6 }); cane(346, 270, 250); cane(462, 270, 250, { flip: true });
    rail([[128, 92], [230, 60], [320, 110], [404, 200], [500, 268], [620, 236], [690, 178], [770, 190]], 13);
    flat('#7a4630', q => { q.moveTo(362, 50); q.lineTo(446, 50); q.lineTo(446, 236); for (let i = 7; i >= 0; i--) q.quadraticCurveTo(362 + i * 12 + 6, 246 + (i % 2) * 10, 362 + i * 12, 232); q.closePath(); }, { edge: 1.6 }); for (let i = 0; i < 6; i++) { G().fillStyle = 'rgba(255,235,215,.16)'; G().fillRect(370 + i * 13, 56, 4, 172); }
    dusk('#c4bcea'); const g = G(); for (let i = 0; i < 12; i++) { const x = 150 + i * 52, y = 250 + Math.sin(i * 1.3) * 5; flat('#fff2b8', E(x, y, 3.4, 4), { lift: 0 }); glow(x, y, 22, '255,214,120', 0.55); }
    glow(60, 180, 190, '255,190,120', 0.3); train(560, 246, -0.2, 1.25, true); 
    put(c3('alpaca', 0), 318, 330, 86); hatOn(337, 257, 16, 0.1, '#f2ca62'); put(cubc(false), 246, 340, 60); hatOn(246, 289, 15); put(c3('aapje', 3), 408, 334, 64); put(beast('spekschaap', 0), 474, 342, 56); balloon(690, 90, 18, COL[0], 700, 200, 'heart'); balloon(660, 110, 16, COL[2], 664, 210); put(beast('flamingo', 2), 690, 344, 84); confetti(60, 150, 0, 600, 300, 31); finish(0.3);
  };
  /* three ways down */
  pics.down = () => {
    K.scene(750, 330); G().fillStyle = '#efe6d3'; G().fillRect(0, 0, 750, 330); const bg = () => { sky('#6a70b6', '#e2a6ac'); ground('#d9a8b8', '#98688a', R(-10, 262, 260, 80), 0); };
    panel(12, 12, 232, 306, () => { bg(); cake(60, 296, 92, { open: 1, lit: true }); rail([[100, 98], [170, 70], [206, 130], [150, 190], [90, 210], [160, 268], [240, 262]], 11); train(176, 96, 0.9, 0.72, true); });
    panel(259, 12, 232, 306, () => { bg(); cake(50, 296, 84, { open: 1, lit: true }); const g = G(); const st = (c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(66, 88); g.quadraticCurveTo(130, 96, 160, 220); let a = Math.PI * 0.9; for (let i = 0; i < 40; i++) { const r = 26 * (1 - i / 46), t = a - i * 0.34; g.lineTo(182 + Math.cos(t) * r, 236 - Math.sin(t) * r * -1); } g.stroke(); }; g.save(); g.lineJoin = 'round'; g.shadowColor = 'rgba(40,20,50,.4)'; g.shadowBlur = 6; g.shadowOffsetY = 4; st(CREAM, 20); g.shadowColor = 'transparent'; st('#8fd0c2', 16); g.setLineDash([12, 12]); st('#f2ca62', 16); g.restore(); put(kid('anna', { pose: 'up', wear: HAT }), 122, 138, 60, { floor: false, rot: 0.6 }); put(kid('fenna', { pose: 'up', wear: HAT }), 90, 108, 64, { floor: false, rot: 0.3 }); });
    panel(506, 12, 232, 306, () => { bg(); const t = cake(116, 296, 88, { open: [0.75, 0.4, 0.16, 0.06], lit: true }); put(kid('anna', { pose: 'up', wear: HAT }), 92, t + 6, 62, { floor: false, rot: -0.1 }); put(kid('fenna', { pose: 'up', wear: HAT }), 142, t + 6, 70, { floor: false, rot: 0.1, flip: true }); const g = G(); g.save(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 3; g.lineCap = 'round'; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(116 + s * (70 + i * 14), 84 + i * 14); g.lineTo(116 + s * (70 + i * 14), 122 + i * 16); g.stroke(); } g.restore(); });
  };
  /* two other islands it could have been */
  pics.other = () => {
    K.scene(750, 330); G().fillStyle = '#efe6d3'; G().fillRect(0, 0, 750, 330);
    panel(12, 12, 355, 306, () => { sky('#bfe0e0', '#f3e3d2'); ground('#f3d3d3', '#c98f95', R(-10, 280, 380, 60), 0); const f = [[40, 276, 214], [66, 224, 148], [92, 172, 84], [118, 120, 28]]; const rooms = ['#f9dcb8', '#d8ece4', '#fde8ee', '#e6dcf6']; f.forEach(([x, y], i) => { const w = 355 - 2 * x, h = 52; flat(TIERS[i], R(x, y - h + 4, w, h, 4), { edge: 2 }); flat(rooms[i], R(x + 8, y - h + 12, w - 16, h - 14, 2), { lift: 0 }); flat(CREAM, U(...Array.from({ length: Math.round(w / 14) }, (_, j) => E(x + 7 + j * 14, y - h + 5, 7.6, 7))), { lift: 0.6 }); });
      sweet(80, 262, 8, { col: COL[0] }); sweet(102, 264, 7, { col: COL[2], choc: 1 }); put(cubc(false), 140, 276, 34, { sh: 0.4 }); put(c3('aapje', 0), 218, 274, 34, { sh: 0.4 }); gift(270, 274, 22, 20, '#f3c0cd', '#8fbfe8', 2, false); balloon(110, 198, 9, COL[1], 112, 222); balloon(128, 194, 9, COL[3], 126, 222); put(kid('anna', {}), 180, 222, 34, { sh: 0.4 }); put(baby(0), 214, 222, 27, { sh: 0.4 }); put(beast('spekschaap', 0), 250, 222, 24, { sh: 0.4 }); put(bear(6), 178, 171, 38, { sh: 0.4 }); put(star(), 178, 72, 30, { floor: false }); });
    panel(383, 12, 355, 306, () => { sky('#2a2f66', '#7a6aa8'); ground('#a486b8', '#6a4f88', R(-10, 232, 380, 90), 0); const g = G(); flat('#5a4f92', E(250, 128, 88, 88), { edge: 1.4 }); flat('#2f3270', E(250, 128, 76, 76), { lift: 0 }); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, x = 250 + Math.cos(a) * 82, y = 128 + Math.sin(a) * 82; g.strokeStyle = '#8f80c4'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(250, 128); g.lineTo(x, y); g.stroke(); flat(COL[i % 6], U(E(x, y + 9, 9, 8)), { edge: 0.9, lift: 0.4 }); glow(x, y, 20, '255,214,130', 0.6); } flat('#8f80c4', P([[244, 128], [256, 128], [296, 246], [284, 246]])); flat('#8f80c4', P([[244, 128], [256, 128], [216, 246], [204, 246]])); put(star(), 250, 146, 36, { floor: false });
      for (let i = 0; i < 3; i++) { flat(COL[i], P([[24 + i * 56, 216], [68 + i * 56, 216], [46 + i * 56, 176]]), { edge: 1.2 }); flat(shade(COL[i], -0.2), R(28 + i * 56, 216, 36, 40), { edge: 1.2 }); glow(46 + i * 56, 236, 30, '255,200,110', 0.7); } bunting(0, 60, 170, 80, 30, 9, 12); put(kid('anna', {}), 100, 296, 66); put(kid('fenna', {}), 140, 298, 76); put(baby(0), 188, 300, 50); });
  };
  /* the island from above; set measure: x -38..32, z -14..46 */
  pics.map = () => {
    K.scene(750, 600); const g = G(), k = 9.6, X = x => 375 + (x + 3) * k, Z = z => 40 + (z + 11) * k, pt = a => a.map(([x, z]) => [X(x), Z(z)]);
    sky('#3f7f7a', '#4d8f86'); for (let i = 0; i < 24; i++) { g.strokeStyle = 'rgba(240,240,220,.16)'; g.lineWidth = 1.4; g.beginPath(); for (let x = 0; x <= 750; x += 10) g.lineTo(x, 12 + i * 26 + Math.sin(x / 38 + i) * 3); g.stroke(); }
    const num = (n, x, z) => { flat('#fffaf0', E(X(x), Z(z), 11, 11), { edge: 0, lift: 0.8 }); g.fillStyle = '#5a3a4a'; g.font = '700 13px ui-rounded, "Nunito", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, X(x), Z(z) + 0.5); };
    ground('#f3d3d3', '#b9787f', S(pt([[-34, 32], [-34, 18], [-37, 8], [-33, -2], [-20, -8], [-6, -10], [8, -8], [22, -3], [27, 8], [25, 20], [18, 28], [17, 38], [10, 43], [-6, 43], [-24, 45], [-33, 42]])), 7);
    // the bay as it is: sand, two lawns, the rainbow, the jetty
    flat('#f6e2bf', S(pt([[-31, 31], [-6, 30.5], [0, 34], [-1, 41], [-16, 43], [-30, 42]])), { lift: 0.3 }); flat('#cfe0a0', S(pt([[-23, 31], [-10, 31], [-10, 36], [-22, 36]])), { lift: 0.3 }); flat('#c5e3cf', S(pt([[0, 31], [14, 31], [14, 39], [4, 40]])), { lift: 0.3 });
    flat('#c79a66', R(X(-37), Z(37.2), 48, 14), { edge: 1 }); for (let i = 0; i < 6; i++) { const c = ['#e98f7e', '#f0b070', '#f2d86b', '#a8d8a0', '#8fbfe8', '#b8a0e6'][i]; g.strokeStyle = c; g.lineWidth = 3.4; g.beginPath(); g.arc(X(-27), Z(35), 30 - i * 3.4, Math.PI, 0); g.stroke(); }
    // the biscuit wall and its doors
    flat('#e39a3c', R(X(-33.5), Z(28.3), X(-9) - X(-33.5), 11, 2), { edge: 1.2 }); flat('#e39a3c', R(X(-3), Z(28.3), X(19) - X(-3), 11, 2), { edge: 1.2 }); flat('#a8562e', P(pt([[-9, 28.3], [-9, 25.6], [-8.2, 25.6], [-8.2, 28.9]])), { lift: 0.5 }); flat('#a8562e', P(pt([[-3, 28.3], [-3, 25.6], [-3.8, 25.6], [-3.8, 28.9]])), { lift: 0.5 });
    // cloud wood, a step up
    ground('#fbe6ee', '#cf93aa', S(pt([[-34, 6], [-31, -2], [-21, -5], [-15.5, 1], [-15, 10], [-17.5, 18], [-26, 21], [-33, 16]])), 8); for (const [x, z, s, c] of [[-29, 1, 54, 1], [-23, -1, 50, 0], [-31, 8, 54, 3], [-27, 14, 56, 0], [-20, 4, 46, 2]]) flossTree(X(x), Z(z + 2), s, TREE[c]); for (const [x, z] of [[-24, 8], [-19, 12], [-31, 17], [-22, 18.6]]) cloud(X(x), Z(z), 24);
    balloon(X(-24.5), Z(7), 11, COL[0], X(-23.5), Z(11)); balloon(X(-22.6), Z(6.5), 10, COL[5], X(-23.3), Z(11)); 
    // paper works
    flat('#d8ece4', S(pt([[5, 2], [14, -2], [23, 2], [24, 12], [18, 20], [8, 20], [4, 12]])), { lift: 0.3, edge: 1 }); gift(X(9), Z(3), 34, 28, '#c9b6ea', '#f2ca62', 3, false); gift(X(20), Z(4), 40, 40, '#f3c0cd', '#8fbfe8', 3, false); gift(X(5.6), Z(15.6), 24, 20, '#f3dc9a', '#ef6f8e', 3, false); gift(X(22), Z(15), 28, 24, '#a9d9cd', '#b8a0e6', 3, false); flat('#fffaf0', P(pt([[6.5, 11.5], [13, 9.6], [13.4, 11.8], [6.8, 14]])), { edge: 1 }); for (let i = 0; i < 6; i++) foot(X(7.4 + i), Z(12.7 - i * 0.3), 2.6, 1.3, '#ef6f8e'); flat('#e4a566', R(X(13), Z(7.4), 44, 42, 4), { edge: 1.4 }); flat('#c9605e', E(X(15.3), Z(9.6), 9, 9), { edge: 1 });
    // the square, the works behind it
    for (const [x, c, w] of [[-13.6, '#7fbdb0', '#f3c9b0'], [1.6, '#a88fd8', '#efc08a']]) cot(X(x), Z(4.6), 62, c, w, 0); put(biscuit('cotwerk', () => BIS.cottage(1, '#c9605e', '#f0b97a')), X(-6), Z(3.6), 104, { floor: false });
    flat('#f6e2bf', E(X(-6), Z(14), 8.6 * k, 8.2 * k), { edge: 2, lift: 0.6 }); g.strokeStyle = 'rgba(200,150,100,.4)'; g.lineWidth = 2; g.beginPath(); g.arc(X(-6), Z(14), 60, 0, TAU); g.stroke(); flat('#f6e2bf', P(pt([[-8, 21.5], [-4, 21.5], [-4, 28.2], [-8, 28.2]])), { lift: 0 });
    // the rails that roll out at the party
    g.save(); g.setLineDash([6, 5]); g.strokeStyle = '#d94f78'; g.lineWidth = 3.2; g.beginPath(); const T = pt([[-6, 14], [-3, 9.5], [-9, 8.5], [-14, 11], [-20, 15], [-28, 11], [-26, 3], [-17, -1], [-11, -5], [-2, -6], [3, -2], [2, 4], [9, 7], [15, 9.5], [20, 10], [20, 16], [10, 18.5], [1, 19], [-6, 19.5]]); g.moveTo(...T[0]); for (let i = 1; i < T.length - 1; i++) g.quadraticCurveTo(T[i][0], T[i][1], (T[i][0] + T[i + 1][0]) / 2, (T[i][1] + T[i + 1][1]) / 2); g.lineTo(...T[T.length - 1]); g.stroke(); g.restore();
    stand(X(-6), Z(16), 30, 10); const t = cake(X(-6), Z(15), 24, { open: 0, wins: false }); put(star(), X(-6), t + 2, 22, { floor: false }); hidingBear(X(-0.6), Z(18), 44, 0); table(X(-11.2), Z(12.4), 40, 14);
    num('1', -20, 39.5); num('2', -6, 25); num('3', -6, 20.4); num('4', -6, -1.6); num('5', -30, -1.5); num('6', 24, 0.6); finish(0.22);
  };
}
