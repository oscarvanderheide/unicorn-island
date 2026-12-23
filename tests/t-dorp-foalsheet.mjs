// The poses of the pen's foals (game/foals.js), every one in every coat, on one sheet: tmp-shots/foals-<kind>.png. And that
// the baby she follows is drawn as before (her head was made a drawing of its own): the md5 of her frames is printed.
export default async function (t) {
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/people3.html`); await t.sleep(1500);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1240, height: 900, deviceScaleFactor: 1, mobile: false });
  for (const kind of ['hider', 'jumper', 'chaser', 'sleeper']) {
    await t.ev(`(async () => { const F = await import('./foals.js'), { cutout } = await import('./cut.js'); document.body.innerHTML = ''; document.body.style.cssText = 'margin:0;background:#a9b95a;font-size:0;width:1240px';
      const n = F.foalSpec(0, '${kind}').frames - 13; for (let c = 0; c < 6; c++) { const s = F.foalSpec(c, '${kind}'); for (let i = 0; i < n; i++) { const k = cutout(s.w, s.h, g => s.draw(g, 13 + i), null, 1.25);
      const g = k.getContext('2d'); g.setTransform(1.25, 0, 0, 1.25, 0, 0); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#c00'; const h = s.heads[13 + i]; g.fillRect(h[0] - 2, h[1] - 2, 4, 4); k.style.cssText = 'width:150px;height:136px;margin:0 2px'; document.body.append(k); } document.body.append(document.createElement('br')); } })()`);
    await t.sleep(600); await t.shot(`tmp-shots/foals-${kind}.png`);
  }
  console.log('her own baby', await t.ev(`(async () => { const F = await import('./figures.js'), { cutout } = await import('./cut.js'); let h = 0; for (let c = 0; c < 6; c++) for (let i = 0; i < 13; i += 4) { const s = F.babySpec(c, i > 6), k = cutout(s.w, s.h, g => s.draw(g, i), null, 1.25), d = k.getContext('2d').getImageData(0, 0, k.width, k.height).data; for (let j = 0; j < d.length; j++) h = (h * 31 + d[j]) >>> 0; } return h; })()`));
}
