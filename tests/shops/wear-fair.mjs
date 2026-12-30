// The clothes of the fair's shop on both girls, from every side.   ROOD=0 node cdp.mjs tests/shops/wear-fair.mjs -> tmp-shots/wear-fair.png
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1500, height: 1130, deviceScaleFactor: 1, mobile: false });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/looks.html`);
  console.log(await t.ev(`(async () => { try {
    document.open(); document.write('<body style="margin:0;background:#cdd9a0;font-size:0"></body>'); document.close();
    const { cutout, paperCanvas } = await import('/game/cut.js'), K = await import('/game/kids.js'), F = await import('/game/fair-suits.js'), W = await import('/game/paperworks.js'), grain = paperCanvas(512, 7);
    const add = (d, w = 200, h = 276, r = 1) => { const c = cutout(w, h, d, grain, r); c.style.width = (w * 0.62) + 'px'; document.body.append(c); };
    const own = [];
    for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) own.push([(i + .5 + (j % 2 ? .22 : -.22)) / 6, (j + .5) / 4, i * .7, (i + j) % 2 ? 2 : 0, ['#8fc3e0', '#f2d86b', '#a98bd8'][(i + j * 2) % 3]]);
    F.ownPaper.base = '#f6b9ce'; F.ownPaper.print = (g, x, y, w, h) => W.closePrints(g, own, x, y, w, h);
    for (const id of ['onesieleeuw', 'papierjurk', 'taarthoed']) for (const who of ['anna', 'fenna']) {
      const wear = id === 'taarthoed' ? { head: id } : { dress: id };
      for (const q of [{ view: 'front' }, { view: 'side' }, { view: 'back' }, { view: 'side', pose: 'walk', f: 3 }, { view: 'front', pose: 'walk', f: 3 }, { view: 'side', pose: 'sit' }, { view: 'front', pose: 'up' }, { view: 'side', pose: 'hold' }, { view: 'front', look: { body: 'jongen', style: 'kort' } }, { view: 'side', look: { body: 'jongen', style: 'kort' } }, { view: 'back', look: { body: 'jongen', style: 'krul' } }]) add(g => K.drawKid(g, who, { ...q, wear }));
      if (who === 'anna') add(g => K.drawWearIcon(g, id), 120, 120, 1);
    }
    return 'ok'; } catch (e) { return 'ERR ' + e.stack; } })()`));
  await t.sleep(400);
  await t.shot('tmp-shots/wear-fair.png');
  // and large, to show: each outfit in front, from the side and from behind
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1320, height: 1060, deviceScaleFactor: 1, mobile: false });
  await t.ev(`(async () => {
    document.body.innerHTML = '';
    const { cutout, paperCanvas } = await import('/game/cut.js'), K = await import('/game/kids.js'), grain = paperCanvas(512, 7);
    for (const [id, look] of [['onesieleeuw'], ['papierjurk'], ['taarthoed']])
      for (const who of ['anna', 'fenna']) for (const view of ['front', 'side', 'back']) {
        const c = cutout(200, 276, g => K.drawKid(g, who, { view, wear: id === 'taarthoed' ? { head: id } : { dress: id } }), grain, 2);
        c.style.width = '220px'; c.style.margin = '20px 0'; document.body.append(c);
      }
  })()`);
  await t.sleep(400);
  await t.shot('tmp-shots/fair-outfits.png');
}
