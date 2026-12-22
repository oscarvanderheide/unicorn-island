// How she holds every flower there is to pick: a close look from each side, standing and walking, one sheet per island.
//   SPEED=1 node cdp.mjs tests/t-paper-flowerhold.mjs        SETS=dorp,wei WHO=fenna KINDS=tulip,daisy
//   the pictures: tmp-shots/hold-<set>-<kind>.png (right, left, front, back, walking right, walking left)
export default async function (t) {
  const port = process.env.SERVE || 8765,
    sets = (process.env.SETS || 'dorp,wei,bos,strand,kasteel,regenboog').split(','),
    who = process.env.WHO || '';
  const fs = await import('node:fs');
  await t.send('Emulation.setDeviceMetricsOverride', { width: 420, height: 260, deviceScaleFactor: 2, mobile: true });
  for (const set of sets) {
    await t.go(`http://127.0.0.1:${port}/game/?test${process.env.Q || ''}&set=${set}${who ? '&who=' + who : ''}`);
    for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
    await t.sleep(3000);
    const kinds = (await t.ev(
      `import('./cardfield.js').then(m => [...new Set(m.FIELDS.filter(q => q.nearest() < Infinity).flatMap(q => q.kinds()))])`
    )).filter(k => !process.env.KINDS || process.env.KINDS.split(',').includes(k));
    console.log(set, kinds.join(' '));
    for (const kind of kinds) {
      await t.ev(`__p.holdFlower('${kind}')`);
      await t.sleep(500);
      const pics = [];
      for (const [view, face, frame] of [
        ['side', 1, 0],
        ['side', -1, 0],
        ['front', 1, 0],
        ['back', 1, 0],
        ['side', 1, 4],
        ['side', -1, 9]
      ]) {
        // (stood still by hand in each drawing: her own clock would put her back at the next tick)
        const at = await t.ev(`(async () => {
          const g = __p.dbg.figures.find(f => f.name === 'girl');
          g.holdStill = [${JSON.stringify(view)}, ${face}, ${frame}];
          if (!g.set0) {
            g.set0 = g.setFrame;
            g.setFrame = (i, v) => g.holdStill ? (g.view = g.holdStill[0], g.face = g.holdStill[1], g.set0(g.holdStill[2], g.holdStill[0])) : g.set0(i, v);
          }
          g.view = g.holdStill[0]; g.face = g.holdStill[1];
          g.setFrame(0);
          for (let i = 0; i < 3; i++) await new Promise(r => requestAnimationFrame(r));
          return __p.point(g.x, g.g.position.y + g.H * 0.5, g.z).concat(__p.point(g.x, g.g.position.y + g.H, g.z));
        })()`);
        const h = Math.abs(at[1] - at[3]) * 2;
        const r = await t.send('Page.captureScreenshot', {
          format: 'png',
          clip: { x: at[0] - h * 0.9, y: at[1] - h * 0.85, width: h * 1.8, height: h * 1.7, scale: 200 / (h * 1.8) }
        });
        pics.push(r.result.data);
      }
      // one sheet, put together in the page
      const sheet = await t.ev(`(async pics => {
        const im = await Promise.all(pics.map(p => createImageBitmap(new Blob([Uint8Array.from(atob(p), c => c.charCodeAt(0))]))));
        const c = document.createElement('canvas');
        c.width = im.reduce((s, i) => s + i.width, 0); c.height = im[0].height;
        let x = 0;
        for (const i of im) { c.getContext('2d').drawImage(i, x, 0); x += i.width; }
        return c.toDataURL('image/png').split(',')[1];
      })(${JSON.stringify(pics)})`);
      if (!sheet || sheet.startsWith('ERR')) console.log('FAIL', set, kind, String(sheet).slice(0, 200));
      else fs.writeFileSync(`tmp-shots/hold-${set}-${kind}.png`, Buffer.from(sheet, 'base64'));
    }
    await t.ev(`{ const g = __p.dbg.figures.find(f => f.name === 'girl'); g.holdStill = null; }`);
  }
}
