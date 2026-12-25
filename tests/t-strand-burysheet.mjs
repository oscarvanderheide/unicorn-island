// The sunbather under her sand, drawing after drawing at the size of the game, with a sister on her knees at her toes
// (cards3.js LADY, kids.js SANDY). WHO=fenna, STRIP=1 only the beats, without names
import fs from 'node:fs';
export default async function (t) {
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/figures.html`); await t.sleep(1500);
  await t.ev(`(async () => { const [K, C, B] = await Promise.all([import('./kids.js'), import('./cut.js'), import('./cards3.js')]);
    const L = B.CARDS3.zonnebader, px = 170, W = 560, H = 270, cols = ${process.env.STRIP ? 2 : 3}, who = '${process.env.WHO || 'anna'}', grain = C.paperCanvas(512, 7);
    const rows = ${!!process.env.STRIP} ? [['uit0', 'zand0'], ['plof1', 'zand2'], ['plof2', 'zand2'], ['uit3', 'stand'], ['kriebel2', 'kietel1'], ['omhoog', 'stand'], ['schud1', 'up'], ['lacht', 'stand']] : [['uit0', 'zand0'], ['in0', 'zand1'], ['in0', 'zand2'], ['plof1', 'zand2'], ['uit1', 'zand0'], ['plof2', 'zand2'], ['uit2', 'zand1'], ['plof3', 'zand2'], ['uit3', 'stand'], ['kriebel1', 'kietel0'], ['kriebel2', 'kietel1'], ['omhoog', 'stand'], ['schud1', 'up'], ['schud2', 'up'], ['lacht', 'stand'], ['zwaait', 'stand'], ['boek', 'stand'], ['in0', 'stand']];
    const cv = document.createElement('canvas'); cv.width = W * cols; cv.height = H * Math.ceil(rows.length / cols); const g = cv.getContext('2d'); g.fillStyle = '#e9d596'; g.fillRect(0, 0, cv.width, cv.height);
    rows.forEach(([a, b], i) => { const X = (i % cols) * W, Y = Math.floor(i / cols) * H, base = Y + H - 24, w = L.size * px * L.w / L.h, h = L.size * px, mid = X + 215;
      g.save(); g.translate(mid, 0); g.scale(-1, 1); g.drawImage(C.cutout(L.w, L.h, c => L.draw(c, L.does.indexOf(a)), grain), -w / 2, base - h, w, h); g.restore();
      const kh = who === 'anna' ? 240 : 276, ks = px * .005, x = mid + 1.2 * px; g.save(); g.translate(x, 0); g.scale(-1, 1); g.drawImage(C.cutout(200, kh, c => K.drawKid(c, who, { view: 'side', pose: b, f: 0 }), grain), -100 * ks, base + 4 - kh * ks, 200 * ks, kh * ks); g.restore();
      g.strokeStyle = '#c9b06c'; g.strokeRect(X, Y, W, H); g.fillStyle = '#000'; g.font = '14px sans-serif'; g.fillText(${process.env.STRIP ? 'i + 1' : "a + ' / ' + b"}, X + 8, Y + 18); });
    window.__sheet = cv.toDataURL('image/jpeg', .9); })().catch(e => (window.__sheet = 'x,' + btoa(String(e.stack))))`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__sheet')); i++) await t.sleep(200);
  const s = await t.ev('window.__sheet'); if (s.startsWith('x,')) return console.log(atob(s.slice(2)));
  fs.mkdirSync('tmp-shots', { recursive: true }); fs.writeFileSync(`tmp-shots/burysheet${process.env.STRIP ? '-strip' : ''}.jpg`, Buffer.from(s.split(',')[1], 'base64')); console.log('sheet');
}
