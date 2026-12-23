// The drawings of digging side by side, both sisters, with the spade where their hands have it (kids.js GRAAF, beach2.js SPADE).
import fs from 'node:fs';
export default async function (t) {
  const port = process.env.SERVE || 8765;
  await t.go(`http://127.0.0.1:${port}/game/figures.html`); await t.sleep(1500);
  await t.ev(`(async () => { const [K, C, B] = await Promise.all([import('./kids.js'), import('./cut.js'), import('./beach2.js')]);
    const cv = document.createElement('canvas'), W = 330, H = 330, N = K.GRAAF.length, cols = 8; cv.width = W * cols; cv.height = H * 4; const g = cv.getContext('2d'); g.fillStyle = '#ecd3a0'; g.fillRect(0, 0, cv.width, cv.height);
    ['anna', 'fenna'].forEach((who, r) => { const h = who === 'anna' ? 240 : 276; for (let f = 0; f < N; f++) {
      const X = (f % cols) * W + 40, Y = (Math.floor(f / cols) + r * 2) * H + 20 + 276 - h; g.fillStyle = '#d9b980'; g.fillRect(X - 40, Y + h, W, 6);
      const kid = C.cutout(200, h, c => K.drawKid(c, who, { view: 'side', pose: 'graaf', f }), undefined, 1.25), p = K.kidPoints(who, 'side', 'graaf', f), a = K.GRAAF[f][4], sp = C.cutout(120, 300, c => B.SPADE.draw(c, (f >= 5 && f < 11 ? 4 : 3) + (who === 'fenna' ? 2 : 0)), undefined, 1.25);
      g.drawImage(kid, X, Y, 200, h); const s = .95 / 300 / .005; g.save(); g.translate(X + p.hold[0], Y + p.hold[1]); g.rotate(-a); g.scale(s, s); g.drawImage(sp, -60, -44, 120, 300); g.restore();
      g.fillStyle = '#000'; g.font = '16px sans-serif'; g.fillText(f, X - 30, Y + 20); } }); window.__sheet = cv.toDataURL('image/jpeg', .9); })()`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__sheet')); i++) await t.sleep(200);
  fs.mkdirSync('tmp-shots', { recursive: true }); fs.writeFileSync('tmp-shots/digsheet.jpg', Buffer.from((await t.ev('window.__sheet')).split(',')[1], 'base64')); console.log('sheet', t.logs.slice(-3).join('\n'));
}
