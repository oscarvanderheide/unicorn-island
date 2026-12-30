// The clothes of the shops on both girls, from every side.   ROOD=0 IDS=onesiehaai,zwempak node cdp.mjs tests/shops/wear.mjs -> tmp-shots/wear.png
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1500, height: 1130, deviceScaleFactor: 1.4, mobile: false });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/looks.html`);
  console.log(await t.ev(`(async () => { try {
    document.open(); document.write('<body style="margin:0;background:#cdd9a0;font-size:0"></body>'); document.close();
    const { cutout, paperCanvas } = await import('/game/cut.js'), K = await import('/game/kids.js'), grain = paperCanvas(512, 7);
    const add = (d, w = 200, h = 276, r = 1) => { const c = cutout(w, h, d, grain, r); c.style.width = (w * 0.62) + 'px'; document.body.append(c); };
    for (const id of ${JSON.stringify((process.env.IDS || 'onesieschaap,onesiebij,tuinbroek').split(','))}) for (const who of ['anna', 'fenna']) {
      const wear = { dress: id };
      for (const q of [{ view: 'front' }, { view: 'side' }, { view: 'back' }, { view: 'side', pose: 'walk', f: 3 }, { view: 'front', pose: 'walk', f: 3 }, { view: 'side', pose: 'sit' }, { view: 'front', pose: 'up' }, { view: 'side', pose: 'hold' }, { view: 'front', look: { body: 'jongen', style: 'kort' } }, { view: 'side', look: { body: 'jongen', style: 'kort' } }, { view: 'back', look: { body: 'jongen', style: 'krul' } }]) add(g => K.drawKid(g, who, { ...q, wear }));
      if (who === 'anna') add(g => K.drawWearIcon(g, id), 120, 120, 1);
    }
    return 'ok'; } catch (e) { return 'ERR ' + e.stack; } })()`));
  await t.sleep(400);
  await t.shot(`tmp-shots/wear${process.env.TAG || ''}.png`);
}
