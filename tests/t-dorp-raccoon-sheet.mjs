// The raccoon's drawings (game/raccooncard.js) beside Anna and the hen: tmp-shots/raccoon-sheet.png
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1500, height: 720, deviceScaleFactor: 1, mobile: false });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/people3.html`);
  await t.sleep(1500);
  await t.ev(`(async () => { const { cutout } = await import('./cut.js');
    const { FIGS } = await import('./figures.js'), { ANIMALS } = await import('./animals.js'), { RACCOON } = await import('./raccooncard.js');
    document.body.innerHTML = ''; document.body.style.cssText = 'margin:0;background:#a9b95a;font-size:0;width:1500px';
    const put = (s, i) => { const px = 270, k = cutout(s.w, s.h, g => s.draw(g, i), null, 2); k.style.cssText = 'height:' + s.size * px + 'px;width:' + s.size * px * s.w / s.h + 'px;margin:4px'; document.body.append(k); };
    const R = RACCOON.wasbeer;
    put(FIGS.anna, 0); for (let i = 0; i < R.frames; i++) put(R, i); put(ANIMALS.kip, 0); put(ANIMALS.kip, 4);
  })()`);
  await t.sleep(600);
  await t.shot('tmp-shots/raccoon-sheet.png');
}
