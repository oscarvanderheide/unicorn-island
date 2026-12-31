// Kicking a ball, drawn without the game: the five drawings from the side (with the ball where it lies), from the front and from
// behind, for both sisters (tmp-shots/kick-sheet.png), and in a few outfits (tmp-shots/kick-wear.png)
export default async function (t) {
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/people3.html`);
  await t.sleep(1200);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1500, height: 560, deviceScaleFactor: 1, mobile: false });
  const sheet = rows => `(async () => { const K = await import('./kids.js'), { FIGS } = await import('./figures.js'), { cutout } = await import('./cut.js');
    document.body.innerHTML = ''; document.body.style.cssText = 'margin:0;background:#e6d3a0;width:1500px;height:560px;position:relative;overflow:hidden';
    const card = (who, o, x, y) => { const F = FIGS[who], c = cutout(F.w, F.h, g => K.drawKid(g, who, { pose: 'schop', ...o }), null, 2); c.style.cssText = 'position:absolute;left:' + (x - F.w / 2) + 'px;top:' + (y - F.h) + 'px;width:' + F.w + 'px'; document.body.append(c); };
    const ring = (x, y) => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;box-sizing:border-box;border:2px solid #c33;border-radius:50%;width:63px;height:63px;left:' + (x - 31.6) + 'px;top:' + (y - 31.6) + 'px'; document.body.append(d); };
    ${rows} })()`;
  await t.ev(sheet(`['anna', 'fenna'].forEach((who, r) => { const y = 270 + r * 280, [a, h] = K.kickToe(who), gap = a + Math.sqrt(Math.max(0, 0.158 ** 2 - (h - 0.23) ** 2)), floor = y - FIGS[who].h + K.KID[who].foot + 11;
    ['side', 'front', 'back'].forEach((view, v) => { for (let f = 0; f < 5; f++) { const x = 60 + v * 500 + f * 95; card(who, { view, f }, x, y); if (!v && f === 2) ring(x + gap * 200, floor - 46); } }); });`));
  await t.sleep(200);
  await t.shot('tmp-shots/kick-sheet.png');
  await t.ev(sheet(`[{ dress: 'verband' }, { dress: 'piraat' }, { dress: 'tuinbroek' }, { dress: 'onesiedraak' }].forEach((wear, i) => { ['anna', 'fenna'].forEach((who, r) => { [['side', 1], ['side', 3], ['front', 3], ['back', 1]].forEach(([view, f], j) => card(who, { view, f, wear }, 50 + i * 370 + j * 90, 270 + r * 280)); }); });`));
  await t.sleep(200);
  await t.shot('tmp-shots/kick-wear.png');
  console.log('errors', JSON.stringify(t.logs.filter(l => /Uncaught|EXC/i.test(l)).slice(0, 4)));
}
