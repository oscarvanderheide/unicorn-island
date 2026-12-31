// What her steps sound of: walks her a little way and says which `sfx.tread` was heard, and that every paper sound can be made.
//   SET=dorp WALK="x0,z0,x1,z1;..." node cdp.mjs tests/t-paper-steps.mjs      (the world's measure; without WALK only the sounds)
export default async function (t) {
  const port = process.env.SERVE || 8765, set = process.env.SET || 'dorp';
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?set=${set}`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  await t.ev(`window.__err = []; addEventListener('error', e => __err.push(String(e.message))); __p.open()`);
  await t.sleep(1500);
  console.log('places', JSON.stringify(await t.ev(`__p.places('${set}')`)).slice(0, +process.env.PLACES || 0));
  console.log('sounds, ms the first time: ' + JSON.stringify(await t.ev(`(() => { const s = __p.dbg.sfx, r = {}; s.click();
    for (const [n, a] of [['tread', 'wood'], ['tread', 'sand'], ['tread', 'snow'], ['tread', 'leaves'], ['newspaper', true], ['newspaper', false], ['unroll'], ['letter'], ['crumple'], ['tearOpen']]) { const q = performance.now(); s[n](a); r[n + (a ?? '')] = Math.round((performance.now() - q) * 10) / 10; } return r; })()`)));
  await t.ev(`(() => { const s = __p.dbg.sfx, was = s.tread; window.__trod = []; s.tread = k => (__trod.push(k), was(k)); })()`);
  for (const w of (process.env.WALK || '').split(';').filter(Boolean)) {
    const [x0, z0, x1, z1] = w.split(',').map(Number);
    await t.ev(`(__trod.length = 0, __p.placeAt(${x0}, ${z0}))`); await t.sleep(900);
    await t.ev(`__p.walkTo(${x1}, ${z1})`); await t.sleep(3500);
    console.log(w, await t.ev(`__trod.join(' ') + '   she is at ' + [__p.dbg.girl().x.toFixed(1), __p.dbg.girl().z.toFixed(1)]`));
  }
  const err = await t.ev('__err'); console.log((err.length ? 'FAIL ' : 'ok   ') + 'errors on the page: ' + err.join(' | '));
}
