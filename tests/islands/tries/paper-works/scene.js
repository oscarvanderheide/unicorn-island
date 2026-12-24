// A rough picture of the paper works: the monkey has paint on his feet and runs over the paper, and she takes its end to fold it
// round the big lollipop. The roll and the sheet are one thing: the sheet comes off the roll.
import * as K from '../../regenboog-party-kit.js';
const { E, P, U, put, kid, c3, lolly, flat, ground, finish } = K;
K.scene(750, 313);
// a monkey's foot: a sole and four toes, the way it goes (0: up)
const foot = (x, y, r, a, col) => {
  const g = K.g;
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.fillStyle = col;
  g.beginPath();
  g.ellipse(0, r * 0.35, r * 0.62, r * 0.8, 0, 0, 7);
  for (const [u, v] of [[-0.66, -0.62], [-0.24, -0.95], [0.24, -0.95], [0.66, -0.62]]) (g.moveTo(u * r, v * r), g.arc(u * r, v * r, r * 0.23, 0, 7));
  g.fill();
  g.restore();
};
const PAPER = '#fffaf0',
  PINK = '#ef6f8e';
K.sky('#f6ecc4', '#f4e6c0');
ground('#cfe6da', '#a9cdbd', q => {
  q.moveTo(-20, 118);
  q.quadraticCurveTo(375, 104, 770, 118);
  q.lineTo(770, 330);
  q.lineTo(-20, 330);
}, 0);
// the sheet and the roll it comes off, one piece of paper; its end is in her hand
flat(PAPER, q => {
  q.moveTo(120, 206);
  if (location.search === '?after') {
    q.lineTo(398, 206);
    for (let i = 1; i <= 6; i++) q.lineTo(398 + (i % 2 ? 7 : 0), 206 + (62 * i) / 6);
  } else {
    q.lineTo(540, 206);
    q.quadraticCurveTo(586, 206, 606, 186);
    q.lineTo(634, 208);
    q.quadraticCurveTo(612, 268, 556, 268);
  }
  q.lineTo(120, 268);
}, { lift: 0.7, edge: 1.4 });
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
// his feet, in one colour, from the roll to where he is
for (let i = 0; i < 7; i++) foot(212 + i * 25, 250 - (i % 2) * 20, 9, 1.5, PINK);
const after = location.search === '?after';
if (!after) lolly(0, 512, 254, 172);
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
  for (const [x, y, a] of [[480, 116, 1.2], [506, 98, 1.5], [540, 112, 1.9], [500, 140, 1.3], [534, 148, 1.7]]) foot(x, y, 9, a, PINK);
  for (const s of [-1, 1]) flat('#58b7a6', E(513 + s * 15, 178, 15, 9, s * -0.35), { lift: 0.5, edge: 1 });
  flat('#3f9c8c', E(513, 180, 6, 6), { lift: 0.3 });
}
put(c3('aapje', 1), after ? 430 : 408, 258, 100);
put(kid('anna', after ? { pose: 'up', f: 0 } : { pose: 'hold', f: 0 }), 650, 268, 128, { flip: true });
finish(0.12);
window.ready = 1;
