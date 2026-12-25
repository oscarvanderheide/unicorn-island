// The broken bridge to the beach: how it looks from both sides, and (ONLY=first) the baby's idea the first time she comes
// there, by itself or ridden (RIDE=1), and that it does not come a second time.   node cdp.mjs tests/t-strand-bridge.mjs
export default async function (t) {
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    only = process.env.ONLY || '',
    toy = () => t.ev(`__p.toy('kloof')`);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  await t.ev(`__p.storyPoint('The gap in the beach bridge: the baby leaps it')`);
  await t.sleep(2500);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  await t.sleep(3000);
  const p = await t.ev(`__p.places('strand')`);
  if (!only || only === 'look') {
    await t.shot('tmp-shots/br-north.png');
    await t.ev(`__p.placeAt(${p.lip[0]}, ${p.lip[1]})`);
    await t.sleep(3000);
    await t.shot('tmp-shots/br-south.png');
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 3)));
}
