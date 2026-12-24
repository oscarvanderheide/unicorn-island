import { cutout, piece, ink, line, E, U, P } from '/game/cut.js';
const all=(...b)=>g=>b.forEach(f=>f(g));
const box=(x,y,w,h,r=2)=>g=>g.roundRect(x,y,w,h,r);
export const cub = (o, look, glad) => g => {
  const { col, shade, belly = '#ffe7bd', nose = '#663949' } = o,
    dark = '#663949';
  for (const x of [36, 124]) {
    piece(g, col, E(x, 35, 25, 25), 0.4);
    ink(g, shade, E(x, 35, 14, 14));
  }
  piece(g, col, E(80, 118, 46, 46), 0.6);
  piece(g, belly, E(80, 126, 29, 31), 0.3);
  for (const x of [48, 112]) piece(g, shade, E(x, 154, 23, 13), 0.4);
  if (o.apron)
    piece(
      g,
      o.apron,
      P([
        [52, 104],
        [108, 104],
        [118, 150],
        [42, 150]
      ]),
      0.5
    );
  if (o.apron) ink(g, '#fff6e2', all(box(66, 122, 28, 16, 5)));
  if (!o.oneArm) piece(g, col, E(126, 120, 14, 21), 0.5);
  piece(g, col, E(34, 120, 14, 21), 0.5);
  piece(g, col, E(80, 70, 62, 51), 0.9);
  piece(g, '#fff0cc', E(80, 88, 28, 20), 0.3);
  for (const x of [48, 112]) {
    ink(g, 'rgba(255,128,120,.55)', E(x - 4 + look * 2, 84, 11, 6.5));
    ink(g, '#33262e', E(x + look * 5, 67, 6, 7.8));
    ink(g, '#fff', E(x + look * 5 + 2, 64, 2.1, 2.1));
  }
  piece(g, nose, E(80 + look * 2, 80, o.nose ? 14 : 9, o.nose ? 10 : 6), 0.2);
  ink(g, 'rgba(255,255,255,.7)', E(77 + look * 2, 77, 3, 1.6));
  if (glad) ink(g, dark, q => (q.moveTo(68, 91), q.quadraticCurveTo(80, 112, 92, 91), q.closePath()));
  else
    line(g, dark, 3, [
      [72, 94],
      [80, 98],
      [88, 94]
    ]);
  if (o.nose) ink(g, nose, U(E(101, 92, 5, 3.4), E(62, 97, 3.6, 2.6)));
  if (o.hat) {
    piece(g, '#fffaf0', U(E(54, 2, 21, 19), E(80, -8, 25, 22), E(106, 2, 21, 19), box(50, 4, 60, 22, 3)), 0.6);
    piece(g, '#f3dfc0', box(48, 17, 64, 12, 4), 0.4);
  }
};
