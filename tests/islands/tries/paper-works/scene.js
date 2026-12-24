// A rough picture of the paper works: she and her baby step in the paint and make the wrapping paper with their own feet, colours
// mix where they cross. ?after: she has pulled its end over the big lollipop. The roll and the sheet are one thing: the sheet comes off the roll.
import * as K from '../../regenboog-party-kit.js';
const { E, P, put, kid, lolly, flat, ground, finish } = K;
K.scene(750, 313);
// a shoe's print: sole and heel; a hoof's: a small open heart (0: they go to the right)
const print = (draw, r) => (x, y, a, col) => {
  const g = K.g;
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(1, 0.72);
  g.fillStyle = col;
  g.beginPath();
  draw(g, r);
  g.fill();
  g.restore();
};
const shoe = print((g, r) => (g.ellipse(r * 0.35, 0, r * 0.72, r * 0.48, 0, 0, 7), g.moveTo(-r * 0.45, 0), g.ellipse(-r * 0.8, 0, r * 0.32, r * 0.36, 0, 0, 7)), 12),
  hoof = print((g, r) => (g.moveTo(r * 0.2, 0), g.bezierCurveTo(r, -r * 0.2, r * 0.8, -r, -r * 0.1, -r * 0.8), g.bezierCurveTo(-r, -r * 0.6, -r, r * 0.6, -r * 0.1, r * 0.8), g.bezierCurveTo(r * 0.8, r, r, r * 0.2, r * 0.2, 0)), 9);
const PAPER = '#fffaf0',
  RED = '#ec7f8c',
  BLUE = '#6fb2dc',
  YELLOW = '#f2cf57',
  VIOLET = '#a98bd8',
  after = location.search === '?after';
K.sky('#f6ecc4', '#f4e6c0');
ground('#cfe6da', '#a9cdbd', q => {
  q.moveTo(-20, 118);
  q.quadraticCurveTo(375, 104, 770, 118);
  q.lineTo(770, 330);
  q.lineTo(-20, 330);
}, 0);
// the sheet and the roll it comes off, one piece of paper; its end is in her hand
flat(PAPER, q => {
  q.moveTo(120, 172);
  if (after) {
    q.lineTo(410, 172);
    for (let i = 1; i <= 8; i++) q.lineTo(410 + (i % 2 ? 7 : 0), 172 + (96 * i) / 8);
  } else {
    q.lineTo(690, 172);
    q.quadraticCurveTo(704, 220, 690, 268);
  }
  q.lineTo(120, 268);
}, { lift: 0.7, edge: 1.4 });
// the three paints, behind the paper
for (const [x, c] of [[290, RED], [365, YELLOW], [440, BLUE]])
  flat(c, q => {
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * Math.PI * 2, r = 1 + 0.07 * Math.sin(a * 3 + x) + 0.05 * Math.sin(a * 5);
      q.lineTo(x + Math.cos(a) * 32 * r, 143 + Math.sin(a) * 11 * r);
    }
  }, { lift: 0.4, edge: 1.4 });
// (the roll lies on its side: the same paper as the sheet, its end towards us)
const BACK = [40, -46];
flat('#f1e6d3', q => {
  const n = Math.hypot(...BACK), ux = -BACK[1] / n * 64, uy = BACK[0] / n * 64, a = Math.atan2(uy, ux);
  q.moveTo(120 - ux, 204 - uy);
  q.lineTo(120 + BACK[0] - ux, 204 + BACK[1] - uy);
  q.arc(120 + BACK[0], 204 + BACK[1], 64, a + Math.PI, a);
  q.lineTo(120 + ux, 204 + uy);
  q.closePath();
}, { lift: 1, edge: 1.4 });
flat(PAPER, E(120, 204, 64, 64), { lift: 0.5, edge: 1 });
{
  const g = K.g;
  g.save();
  g.strokeStyle = '#e3cfae';
  g.lineWidth = 3;
  g.beginPath();
  for (let a = 0; a < 6 * Math.PI * 2; a += 0.1) g.lineTo(120 + Math.cos(a) * (18 + a * 1.18), 204 + Math.sin(a) * (18 + a * 1.18));
  g.stroke();
  g.restore();
}
flat('#d9a05c', E(120, 204, 17, 17), { lift: 0 });
flat('#8a5a3c', E(120, 204, 9, 9), { lift: 0 });
// the baby's hooves, red, from the red paint to where she stands; hers, blue, the other way over them; violet where they cross
if (!after) {
  for (let i = 0; i < 9; i++) {
    const t = i / 8, x = 296 + 260 * t, y = 168 + 82 * Math.sin(t * 1.5) + (i % 2 ? 6 : -6);
    hoof(x, y, 0.5 * (1 - t), i === 4 || i === 5 ? VIOLET : RED);
  }
  for (let i = 0; i < 9; i++) {
    const t = i / 8, x = 438 - 165 * t, y = 166 + 78 * Math.sin(t * 1.5) + (i % 2 ? 7 : -7);
    shoe(x, y, Math.PI - 0.6 * (1 - t), i === 3 || i === 4 ? VIOLET : BLUE);
  }
} else
  for (const [x, y, k, a, c] of [[246, 212, 0, 2.9, BLUE], [262, 188, 1, 0.4, RED], [290, 204, 1, 0.4, RED], [312, 226, 0, 2.7, VIOLET], [336, 210, 0, 2.7, BLUE], [330, 246, 1, 0.2, RED], [366, 238, 1, 0.1, VIOLET], [376, 192, 0, 2.6, BLUE], [232, 246, 0, 3.1, BLUE], [396, 250, 1, 0, RED]])
    (k ? hoof : shoe)(x, y, a, c);
if (!after) lolly(0, 640, 246, 172);
else {
  // wrapped: the stick still tells what is in it
  flat('rgba(70,40,60,.2)', E(520, 254, 30, 8), { lift: 0 });
  flat('#fbf5ea', P([[508, 150], [517, 150], [517, 254], [508, 254]]), { lift: 0.6, edge: 1.4 });
  flat(PAPER, q => {
    q.moveTo(500, 178);
    q.bezierCurveTo(430, 170, 440, 72, 512, 72);
    q.bezierCurveTo(586, 72, 594, 170, 526, 178);
    q.quadraticCurveTo(530, 192, 540, 204);
    q.lineTo(527, 200);
    q.lineTo(513, 208);
    q.lineTo(499, 200);
    q.lineTo(486, 204);
    q.quadraticCurveTo(496, 192, 500, 178);
  }, { lift: 0.9, edge: 1.8 });
  for (const [x, y, k, a, c] of [[478, 112, 0, 2.7, BLUE], [506, 92, 1, 0.3, RED], [543, 108, 0, 2.6, BLUE], [500, 132, 1, 0.4, VIOLET], [536, 146, 1, 0.2, RED], [476, 148, 0, 2.9, BLUE]])
    (k ? hoof : shoe)(x, y, a, c);
  for (const s of [-1, 1]) flat('#58b7a6', E(513 + s * 15, 178, 15, 9, s * -0.35), { lift: 0.5, edge: 1 });
  flat('#3f9c8c', E(513, 180, 6, 6), { lift: 0.3 });
}
if (!after) {
  put(kid('anna', { view: 'side', pose: 'stand', f: 0 }), 262, 262, 128, { flip: true });
  put(K.baby(0), 566, 264, 84);
} else {
  put(kid('anna', { pose: 'up', f: 0 }), 650, 268, 128, { flip: true });
  put(K.baby(0), 420, 292, 84);
}
finish(0.12);
window.ready = 1;
