// The man who hides, on each island: a picture from where she comes by, and one close.   AT='wei:60,3;bos:-3.8,-37.7' (she stands there)
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  let was = null, n = 0;
  for (const q of process.env.AT.split(';')) {
    const [s, xz] = q.split(':'), [x, z] = xz.split(',').map(Number);
    if (s !== was) {
      await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=${s}`);
      for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
      await t.sleep(2500);
      await t.ev(`document.getElementById('devbar') && (document.getElementById('devbar').style.display = 'none')`);
      n = 0;
    }
    was = s;
    await t.ev(`__p.placeAt(${x}, ${z})`);
    await t.sleep(3500);
    await t.shot(`tmp-shots/hide-${s}-${++n}.png`);
    const at = await t.ev(`(f => { const v = f.point([130, 140]).project(__p.dbg.camera); return [(v.x + 1) * 375, (1 - v.y) * 156.5].map(Math.round); })(__p.dbg.figures.find(f => f.name === 'vogelaar-${s}'))`).catch(e => String(e));
    console.log(s, n, 'she', x, z, 'he', JSON.stringify(await t.ev(`__p.watcher('${s}')`)), 'on screen', JSON.stringify(at));
    if (s === 'bos' && n === 1) console.log('pines', JSON.stringify(await t.ev(`window.__tall.filter(([x, z]) => Math.hypot(x + 3.8, z + 39) < 9).map(([x, z, h]) => { const V = __p.dbg.camera.position.clone().set(x, 1, z).project(__p.dbg.camera); return [x, z, h, (V.x + 1) * 375, (1 - V.y) * 156.5].map(v => +v.toFixed(1)); })`)));
  }
}
