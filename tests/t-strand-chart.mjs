// Captain Ko's treasure map as it comes up on a phone lying down, opened by a tap on him.   node cdp.mjs tests/t-strand-chart.mjs
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 3, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?set=strand&test`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p && !!__p.toy("schep")')); i++) await t.sleep(300);
  await t.sleep(1500);
  await t.ev('__p.gear({ star: "seen", snorkel: false, treasureMap: true })');
  const k = await t.ev(`__p.places('strand')`);
  const at = k.captain;
  if (at) await t.ev(`__p.placeAt(${at[0]}, ${at[1]})`);
  await t.sleep(4500);
  console.log('tap', await t.ev(`__p.tap('kapitein')`));
  for (let i = 0; i < 60 && !(await t.ev(`__p.toy('kapitein').map`)); i++) await t.sleep(200);
  await t.sleep(4500);
  await t.shot('tmp-shots/chart.png');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 3)));
}
