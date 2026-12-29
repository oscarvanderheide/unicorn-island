// The map of the new castle island, to scale, and the islands that exist beside it at one scale.
import { E, S, C, U, P, piece, ink, line, castleDraw, pufferDraw, card, set, finish, words, cypress, roundTree, curve as spline, coin, mattress, grain, sheet, COL as K } from './stage.js';
import { LAND, AREAS, WATER, curve } from './land.js';
import NOW from './islands-now.js';

export function map(g, W = 1700, H = 1440) {
  const s = 14.6, X = x => W / 2 + x * s, Z = z => 905 + z * s, at = p => curve(p).map(([x, z]) => [X(x), Z(z)]);
  const grow = (p, k, dy = 0) => { const c = p.reduce((a, q) => [a[0] + q[0] / p.length, a[1] + q[1] / p.length], [0, 0]); return p.map(q => { const d = [q[0] - c[0], q[1] - c[1]], l = Math.hypot(...d); return [q[0] + (d[0] / l) * k, q[1] + (d[1] / l) * k + dy]; }); };
  g.fillStyle = '#86C6CB';
  g.fillRect(0, 0, W, H);
  // waves, torn strips
  for (let i = 0; i < 13; i++) {
    g.fillStyle = i % 2 ? 'rgba(255,255,255,.09)' : 'rgba(40,110,130,.07)';
    g.beginPath(); g.moveTo(0, H);
    for (let x = 0; x <= W; x += 20) g.lineTo(x, i * 108 + Math.sin(x / 60 + i * 2) * 7 + Math.sin(x / 23 + i) * 3);
    g.lineTo(W, i * 108 + 54); g.lineTo(0, i * 108 + 54); g.fill();
  }
  const rim = at(LAND);
  piece(g, 'rgba(255,255,255,.55)', P(grow(rim, 16, 26)), 0);
  piece(g, '#B79B74', P(grow(rim, 4, 26)), 2);
  piece(g, '#CDB389', P(grow(rim, 2, 13)), 1);
  piece(g, '#9CCB84', P(rim), 1);
  // the ways: round past everything, going in under each garden's edge, and the avenue up the middle
  const way = (pts, w) => { const c = spline(pts.map(([x, z]) => [X(x), Z(z)]), 10); line(g, '#D9C08F', w * s + 6, c); line(g, '#EFDDB4', w * s, c); };
  way([[-14, -2], [-22, 1.2], [-30, 2.6], [-40, 2.4], [-49, 1]], 2);
  way([[-30, 2.6], [-32, 9]], 1.8);
  way([[-10, 23], [-18, 22], [-24, 21]], 2);
  way([[14, -4], [21, -9.4], [30, -10], [42, -10], [49.4, -9], [50, -4]], 2);
  way([[36, -10], [35, -16]], 1.8);
  way([[10, 23], [17, 21], [24, 20]], 2);
  way([[42, 6], [43, 16]], 1.8);
  // the gardens, each its own green
  const tone = { lake: '#8DC48F', field: '#C3D98A', wood: '#6FA972', hill: '#B7D79A', blankets: '#A6D3A4', court: '#E9D9B6', glade: '#A9D88C' };
  for (const [n, A] of Object.entries(AREAS)) if (n !== 'court') piece(g, tone[n], P(at(A.pts)), 0.5);
  piece(g, tone.court, P(at(AREAS.court.pts)), 0.5);
  way([[0, 18], [0, 3]], 4.4);
  // water
  piece(g, '#6DB3BE', P(at(WATER)), 0.5);
  for (const [x, z, w] of [[-40, -22, 5], [-30, -18, 4], [-42, -12, 4], [-31, -9, 3], [-37, -27, 4]]) line(g, 'rgba(255,255,255,.55)', 3, [[X(x), Z(z)], [X(x + w / 2), Z(z) - 4], [X(x + w), Z(z)]]);
  // hedges and trees between the gardens
  const tree = (x, z, r, c) => roundTree(g, X(x), Z(z), r, c), cyp = (x, z, h = 62) => cypress(g, X(x), Z(z), h);
  for (const [x, z] of [[-20.5, -33], [-20, -27], [-19.8, -21], [-19.6, -15], [20.5, -33], [20.3, -27], [20, -21], [19.8, -15]]) cyp(x, z, 66);
  for (const z of [6.5, 9.5, 12.5, 15.5]) { cyp(-4.2, z, 46); cyp(4.2, z, 46); }
  for (const [x, z, r, c] of [[38, -34, 25], [44, -30, 27, '#5F9A66'], [47, -24, 24], [27, -23, 22, '#5F9A66'], [46, -16, 24], [28, -15.5, 21], [41, -14, 20, '#5F9A66'], [-46, -31, 22], [-49, -4, 20], [-14.5, 11, 17], [14.5, 10.5, 17], [49, 23, 20], [-48, 25, 19]]) tree(x, z, r, c);
  // the castle, flat on its back, its great tower out over the sea
  const kx = (36 * s) / 594;
  card(g, 760, 900, castleDraw(), X(-18) - 84 * kx, Z(-12) - 880 * 0.735, { t: [kx, 0, 0, 0.735, 0, 0], border: 6 });
  // figures, larger than life so that one can see them
  const fig = set(g, 50);
  card(g, 630, 330, pufferDraw(0.3), X(-12.6), Z(1) - 78, { t: [0.26, 0, 0, 0.26, 0, 0] });
  fig('princess', X(-15.4), Z(1.2)); fig('jonkvrouw', X(12), Z(-3), { alpha: 0 });
  for (const [x, z] of [[-34, -22], [-30.6, -21.4], [-27.6, -20.8]]) fig('monster', X(x), Z(z) + 6, { f: 1, k: 0.6 });
  fig('monster', X(-38), Z(-20.5), { k: 0.9, flip: true });
  fig('queenTub', X(-36), Z(-9.5), { k: 1.05 });
  fig('frog', X(-26.5), Z(-2.6), { k: 1.3 });
  // the king's tree with his beard hanging down
  piece(g, '#8D6A48', C(X(36), Z(-17), X(36), Z(-26), 15, 11));
  piece(g, '#4F8F62', U(E(X(36), Z(-29), 74, 48), E(X(32.4), Z(-27), 44, 32), E(X(39.8), Z(-27), 44, 32)));
  line(g, '#F6F1E6', 17, spline([[X(37), Z(-27)], [X(39.2), Z(-23)], [X(38), Z(-19)], [X(41), Z(-16.8)], [X(44), Z(-17.6)]].map(p => p), 8));
  fig('koningMuts', X(36.4), Z(-24.6), { k: 0.95 });
  fig('crownBasket', X(29), Z(-18.5), { k: 1 });
  // the knights on their snails
  fig('snail', X(-41), Z(16), { k: 1 }); fig('snail', X(-24.5), Z(16), { f: 1, flip: true, k: 1 });
  fig('ridder', X(-41.4), Z(12.7), { k: 0.95 }); fig('ridder', X(-24.1), Z(12.7), { k: 0.95, flip: true });
  line(g, 'rgba(255,255,255,.75)', 9, spline([[X(-46), Z(20)], [X(-38), Z(22)], [X(-30), Z(19.6)], [X(-21), Z(21)]], 9));
  // mattresses
  for (let i = 0; i < 6; i++) mattress(g, X(38) + (i % 2 ? 5 : -4), Z(3.4) - i * 17, 112, 17, i % 2 ? 0.03 : -0.03, ['#F4A6C4', '#8CC3C9', '#F2C14E', '#B79AD9', '#9BD3A8', '#E98A6D'][i], 'rgba(255,255,255,.5)');
  fig('ermine', X(37), Z(3.4) - 98, { f: 1 }); fig('ermine', X(30), Z(5)); fig('dormouse', X(39.6), Z(3.4) - 94);
  // the washing
  for (const [x, z, c] of [[24, 18, '#F4A6C4'], [32, 21.6, '#8CC3C9'], [40, 18, '#F2C14E']]) {
    piece(g, '#5F9A66', S([[X(x) - 46, Z(z)], [X(x) - 44, Z(z) - 30], [X(x), Z(z) - 36], [X(x) + 44, Z(z) - 30], [X(x) + 46, Z(z)]]));
    piece(g, c, P([[X(x) - 32, Z(z) - 37], [X(x) + 28, Z(z) - 38], [X(x) + 30, Z(z) - 8], [X(x) + 16, Z(z) - 13], [X(x), Z(z) - 7], [X(x) - 16, Z(z) - 13], [X(x) - 32, Z(z) - 7]]), 0.6);
  }
  fig('ghost', X(35.6), Z(24.6), { f: 2 }); fig('ghost', X(28.4), Z(24.4), { f: 0 });
  fig('moneypig', X(15.4), Z(0.6), { k: 0.95 }); fig('quail', X(12.5), Z(14)); fig('quail', X(14.6), Z(15), { flip: true });
  for (const [x, z] of [[17.5, 3], [19.4, 5.4], [21.6, 8.2]]) coin(g, X(x), Z(z), 8);
  fig('fenna', X(-2), Z(23.5)); fig('anna', X(0.4), Z(23.8)); fig('baby', X(3.6), Z(23.8));
  fig('baby', X(2.4), Z(-48.4), { flip: true });
  finish(g, W, H);
  // names, sizes, how long the walk is
  const tag = (n, t, sub, x, z) => {
    const px = 23;
    g.font = `700 ${px}px "Avenir Next"`; const a = g.measureText(t).width; g.font = `500 18px "Avenir Next"`; const b = g.measureText(sub).width, w = Math.max(a + 36, b) + 26;
    const x0 = X(x) - w / 2, y0 = Z(z) - 30;
    g.fillStyle = 'rgba(255,252,243,.94)'; g.beginPath(); g.roundRect(x0, y0, w, 62, 12); g.fill();
    g.fillStyle = '#C95A49'; g.beginPath(); g.arc(x0 + 24, y0 + 20, 13, 0, 7); g.fill();
    words(g, n, x0 + 24, y0 + 21, 16, { a: 'center', b: 'middle', c: '#fff', w: 700 });
    words(g, t, x0 + 44, y0 + 28, px, { w: 700 }); words(g, sub, x0 + 13, y0 + 52, 18, { c: '#7A6247', w: 500 });
  };
  tag('1', 'Landing glade', '30 x 16 steps, the only clear spot', 0, 27.6);
  tag('2', 'Castle court', '45 x 19, 12 s walk from the glade', 0.5, -9.4);
  tag('3', 'The queen’s lake', '31 x 36, 16 s from the court', -36, -33.2);
  tag('4', 'The snail tournament', '33 x 22, 17 s', -34, 24.6);
  tag('5', 'The king in the tree', '28 x 24, 18 s', 31, -33.6);
  tag('6', 'Mattress hill', '29 x 19, 17 s', 40, 7.8);
  tag('7', 'The blanket garden', '31 x 15, 15 s from the glade', 31, 28.8);
  tag('8', 'The flat castle', 'she walks and bounces all over it', -11, -39.6);
  words(g, 'The new castle island, to scale (figures drawn larger). 104 x 71 steps, about twice the fair.', 30, 48, 30, { w: 700, halo: '#86C6CB' });
  words(g, 'Clouds of mist cover all of it but 1 and the tips of the towers, until the wind machine has blown.', 30, 84, 23, { w: 500, halo: '#86C6CB' });
  // the way the machine rides, and north
  words(g, 'the wind machine', X(-9), Z(3.2), 17, { a: 'center', w: 600, c: '#6B5038', halo: '#EFDDB4', hw: 5 });
}

export function strip(g, W = 1700, H = 560) {
  g.fillStyle = '#86C6CB'; g.fillRect(0, 0, W, H);
  const s = 5.05, list = [['Village', NOW.village, '54 x 51', '#A9D88C'], ['Fair', NOW.fair, '82 x 46', '#F0C3CF'], ['Castle island now', NOW.oldCastle, '53 x 52', '#D9CDB4'], ['New castle island', LAND, '104 x 71', '#9CCB84']];
  let x = 40;
  for (const [n, pts, t, c] of list) {
    const X = pts.map(p => p[0]), Z = pts.map(p => p[1]), x0 = Math.min(...X), w = (Math.max(...X) - x0) * s, h = (Math.max(...Z) - Math.min(...Z)) * s, y0 = 285 - h / 2;
    const q = (pts.length < 40 ? curve(pts) : pts).map(p => [x + (p[0] - x0) * s, y0 + (p[1] - Math.min(...Z)) * s]);
    piece(g, '#CDB389', P(q.map(p => [p[0], p[1] + 9])), 2); piece(g, c, P(q), 1);
    if (n === 'New castle island') {
      const M = p => [x + (p[0] - x0) * s, y0 + (p[1] - Math.min(...Z)) * s];
      for (const A of Object.values(AREAS)) { g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); curve(A.pts).map(M).forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.fill(); }
      const a = M([-18, -12]); const kx = (36 * s) / 594; card(g, 760, 900, castleDraw(), a[0] - 84 * kx, a[1] - 880 * 0.255, { t: [kx, 0, 0, 0.255, 0, 0], blur: 4 });
    }
    words(g, n, x + w / 2, 505, 27, { a: 'center', w: 700 }); words(g, t + ' steps', x + w / 2, 534, 21, { a: 'center', w: 500 });
    x += w + 42;
  }
  finish(g, W, H);
  words(g, 'All at one scale', 30, 44, 28, { w: 700, halo: '#86C6CB' });
}
