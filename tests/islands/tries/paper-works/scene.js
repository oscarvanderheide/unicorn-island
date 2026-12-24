// A rough picture of the paper works: the monkey has paint on his feet and runs over the paper, and she takes its end to fold it
// round the big lollipop. The roll and the sheet are one thing: the sheet comes off the roll.
import * as K from '../../regenboog-party-kit.js';
const { E, P, U, put, kid, c3, lolly, foot, flat, ground, finish } = K;
K.scene(750, 313);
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
  q.lineTo(540, 206);
  q.quadraticCurveTo(586, 206, 606, 186);
  q.lineTo(634, 208);
  q.quadraticCurveTo(612, 268, 556, 268);
  q.lineTo(120, 268);
}, { lift: 0.7, edge: 1.4 });
flat('#f3e7d2', U(E(120, 146, 64, 64), E(120, 204, 64, 64), P([[56, 146], [184, 146], [184, 204], [56, 204]])), { lift: 1, edge: 1.4 });
flat(PAPER, E(120, 204, 64, 64), { lift: 0, edge: 0 });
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
put(c3('aapje', 1), 408, 258, 100);
lolly(0, 512, 254, 172);
put(kid('anna', { pose: 'hold', f: 0 }), 650, 268, 128, { flip: true });
finish(0.12);
window.ready = 1;
