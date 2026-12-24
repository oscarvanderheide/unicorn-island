import { cutout, piece, ink, paperCanvas, E, U, C } from '/game/cut.js';
import { cub } from './cub.js';
const W = 750, H = 313, K = 2, PAPER = paperCanvas(1024, 7, 500, 0.7);
export function scene(canvas, state) {
  canvas.width = W * K; canvas.height = H * K;
  const c = canvas.getContext('2d'); c.scale(K, K);
  c.fillStyle = '#dcebe0'; c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'multiply'; c.drawImage(PAPER, 0, 0, W, W); c.globalCompositeOperation = 'source-over';
  const card = (draw, border = 3.4, sh = 1) => {
    const cv = cutout(W, H, draw, PAPER, K, border);
    c.save(); if (sh) { c.shadowColor = 'rgba(80,60,50,.28)'; c.shadowBlur = 9 * K; c.shadowOffsetX = 4 * K; c.shadowOffsetY = 5 * K; }
    c.drawImage(cv, 0, 0, W, H); c.restore();
  };
  const pour = state === 'pour', oven = state === 'oven', D = 452;
  // the way: one counter, solid to the floor; its top is the road, with one hollow in it
  const top = q => { q.lineTo(-20, 150); q.bezierCurveTo(120, 172, 300, 196, D - 62, 214); q.bezierCurveTo(D - 34, 219, D - 34, 246, D, 246); q.bezierCurveTo(D + 34, 246, D + 34, 224, D + 62, 226); q.bezierCurveTo(600, 230, 700, 246, 780, 262); };
  // the bear with the pan, behind the counter
  if (!oven) {
    const bx = 186, s = 1.12, HX = pour ? 282 : 280, HY = pour ? 80 : 126;
    card(g => piece(g, '#edb04f', C(bx + 30, 172, HX, HY, 17, 14), 0.6));
    card(g => { g.save(); g.translate(bx - 80 * s, 26); g.scale(s, s); cub({ col: '#edb04f', shade: '#d2913b', nose: '#663949', apron: '#8fd0c0', oneArm: true }, 1, pour)(g); g.restore(); });
    card(g => {
      const a = pour ? 0.4 : 0.0, px = HX, py = HY;
      g.save(); g.translate(px, py); g.rotate(a);
      piece(g, '#8b5a3c', C(-12, 0, 62, 0, 6.5, 6.5), 0.6);
      piece(g, '#c8733f', q => { q.moveTo(56, -28); q.lineTo(174, -28); q.quadraticCurveTo(186, -30, 184, -20); q.quadraticCurveTo(174, -16, 172, -8); q.bezierCurveTo(170, 30, 160, 42, 116, 42); q.bezierCurveTo(72, 42, 60, 30, 56, -28); q.closePath(); }, 0.8);
      ink(g, '#e8a470', q => { q.moveTo(70, -14); q.quadraticCurveTo(72, 14, 88, 30); q.quadraticCurveTo(80, 8, 80, -14); q.closePath(); });
      if (!pour) piece(g, '#84503a', q => { q.moveTo(60, -28); q.quadraticCurveTo(76, -41, 100, -36); q.quadraticCurveTo(122, -46, 144, -36); q.quadraticCurveTo(162, -40, 172, -28); q.closePath(); }, 0);
      g.restore();
    });
    // his paw, round the handle
    card(g => piece(g, '#edb04f', E(HX, HY, 15, 16), 0.3), 0, 0);
  }
  if (oven) {
    const x = D, w = 118;
    card(g => {
      piece(g, '#b94b58', q => q.roundRect(x + 24, -20, 34, 90, 3), 0.4);
      piece(g, '#d8636d', q => { q.moveTo(x - w, 330); q.lineTo(x - w, 150); q.bezierCurveTo(x - w, 10, x + w, 10, x + w, 150); q.lineTo(x + w, 330); q.closePath(); });
      ink(g, '#f0c257', q => { q.moveTo(x - 82, 330); q.lineTo(x - 82, 158); q.bezierCurveTo(x - 82, 52, x + 82, 52, x + 82, 158); q.lineTo(x + 82, 330); q.closePath(); });
      ink(g, '#7a3130', q => { q.moveTo(x - 71, 330); q.lineTo(x - 71, 160); q.bezierCurveTo(x - 71, 66, x + 71, 66, x + 71, 160); q.lineTo(x + 71, 330); q.closePath(); });
      ink(g, '#e0713c', E(x, 236, 64, 92)); ink(g, '#f2a03f', E(x, 246, 50, 72)); ink(g, '#f9d667', E(x, 254, 34, 50));
    });
  }
  // the sweet
  const sweet = (x, y, r, col, lite, coat) => card(g => {
    piece(g, col, E(x, y, r, r), 0.5);
    if (coat) ink(g, '#84503a', q => { q.moveTo(x - r, y + 5); q.arc(x, y, r + 0.5, Math.PI, 0); q.lineTo(x + r, y + 5); q.quadraticCurveTo(x + r * .72, y + 20, x + r * .5, y + 6); q.quadraticCurveTo(x + r * .2, y + 26, x - r * .1, y + 7); q.quadraticCurveTo(x - r * .45, y + 18, x - r * .62, y + 5); q.quadraticCurveTo(x - r * .85, y + 14, x - r, y + 5); q.closePath(); });
    ink(g, lite, E(x - r * .36, y - r * .42, r * .26, r * .15, -0.6));
  }, 3);
  if (pour) {
    sweet(D, 214, 29, '#f29bb5', '#a56a4c', true);
    card(g => { piece(g, '#84503a', q => { q.moveTo(D - 5, 128); q.quadraticCurveTo(D + 4, 122, D + 10, 134); q.bezierCurveTo(D + 9, 160, D + 8, 180, D + 16, 192); q.lineTo(D - 16, 192); q.bezierCurveTo(D - 6, 180, D - 6, 160, D - 5, 128); q.closePath(); }, 0); ink(g, '#a56a4c', q => { q.moveTo(D - 1, 136); q.quadraticCurveTo(D + 1, 160, D - 3, 182); q.quadraticCurveTo(D + 4, 160, D + 3, 136); q.closePath(); }); }, 0, 0);
  } else sweet(D, 214, oven ? 38 : 29, '#f29bb5', '#fbd3de', false);
  card(g => {
    piece(g, '#efc08a', q => { q.moveTo(-20, 340); top(q); q.lineTo(780, 340); q.closePath(); }, 0);
    if (g.colour) { g.save(); g.strokeStyle = '#fff1d2'; g.lineWidth = 22; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-20, 150); top(g); g.stroke(); g.restore(); }
  }, 0);
}
