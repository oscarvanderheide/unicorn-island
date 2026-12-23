// The poses of the forest's jokers (game/forest-jokes.js), every frame, on one sheet: tmp-shots/bos-<kind>.png.
// KINDS=eekhoorn,hert,zwijn (ANIMALS), or walrus (SEA), laborant (ZIEKENHUIS)
export default async function (t) {
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/people3.html`);
  await t.sleep(1500);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1240, height: 660, deviceScaleFactor: 1, mobile: false });
  for (const kind of (process.env.KINDS || 'eekhoorn,hert,zwijn').split(',')) {
    await t.ev(`(async () => { const { cutout } = await import('./cut.js');
      const s = (await import('./animals.js')).ANIMALS['${kind}'] || (await import('./zee.js')).SEA['${kind}'] || (await import('./hospitalcards.js')).ZIEKENHUIS['${kind}'] || (await import('./foxcards.js'))['${kind}'];
      document.body.innerHTML = ''; document.body.style.cssText = 'margin:0;background:#a9b95a;font-size:0;width:1240px';
      for (let i = 0; i < s.frames; i++) { const k = cutout(s.w, s.h, g => s.draw(g, i), null, 1.25); k.style.cssText = 'width:' + Math.min(300, s.w * 1.25) + 'px;margin:3px;outline:1px dotted #0004'; document.body.append(k); } })()`);
    await t.sleep(600);
    await t.shot(`tmp-shots/bos-${kind}.png`);
  }
}
