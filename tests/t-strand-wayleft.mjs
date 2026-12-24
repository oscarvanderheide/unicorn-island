// The ocean view on the first top: does she see that the way goes on to the left, and does the gull show it after a while?
// SHAPE=laptop|phone, about a minute. Pictures way-<shape>-<n>.png; at the end a tap on the sitting gull must take her to the lookout.
export default async function (t) {
  const port = process.env.SERVE || 8765, lap = process.env.SHAPE === 'laptop', tag = lap ? 'laptop' : 'phone';
  await t.send('Emulation.setDeviceMetricsOverride', { width: lap ? 1200 : 750, height: lap ? 850 : 313, deviceScaleFactor: 1, mobile: !lap });
  await t.go(`http://127.0.0.1:${port}/game/?set=strand&test`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p && !!__p.toy("schep")')); i++) await t.sleep(300);
  const L = await t.ev(`__p.places('strand')`), [ox, oz] = [L.north[0], L.square[1] + 1.3];
  await t.ev(`__p.placeAt(${-24.5 + ox}, ${-6 + oz})`);
  await t.sleep(1500);
  await t.ev(`__p.walkTo(${-24.5 + ox}, ${-1.7 + oz})`);
  const G = () => t.ev('__p.toy("wijzer")');
  let n = 0, last = '', shots = 0;
  const t0 = Date.now();
  await t.sleep(6000);
  await t.shot(`tmp-shots/way-${tag}-before.png`);
  while (Date.now() - t0 < 30000 && shots < 3) {
    const g = await G(), k = g.seat + (g.flying ? 'f' : '');
    if (k !== last) console.log(((Date.now() - t0) / 1000).toFixed(1), k);
    if (k !== last && k !== '-1') { await t.sleep(700); await t.shot(`tmp-shots/way-${tag}-${++shots}.png`); }
    last = k;
    await t.sleep(150);
  }
  // wait for the next visit, and tap the gull
  for (let i = 0; i < 160; i++) { const g = await G(); if (g.seat === 0 && !g.flying) break; await t.sleep(200); }
  const q = (await G()).at, p = await t.ev(`__p.screenOf(${q.join(',')})`);
  await t.click(p[0], p[1]);
  await t.sleep(7000);
  const g = await t.ev('__p.info().girl');
  console.log('tapped the gull at', p.map(Math.round).join(), '-> she is at', (g[0] - ox).toFixed(1), (g[1] - oz).toFixed(1), Math.hypot(g[0] - ox + 18.9, g[1] - oz + 1.7) < 0.6 ? 'ok lookout' : 'FAIL');
}
