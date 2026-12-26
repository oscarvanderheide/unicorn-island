// The witch's hut: the garden's ordinary picture, from the east of it, the chimney's hiccup, by night. Look only: tmp-shots/hut-*
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?set=bos`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  if (!(await t.ev('!!window.__p'))) return console.log('FAIL does not load', JSON.stringify(t.logs.slice(0, 3)));
  await t.sleep(1000);
  const [x, z] = await t.ev(`__p.places('bos').witch`);
  await t.ev(`__p.placeAt(${x + 1.9}, ${z - 0.1})`);
  await t.sleep(2600);
  await t.shot('tmp-shots/hut-0.png');
  for (let i = 0; i < 3; i++) {
    await t.ev(`__p.tap('heksenhut')`);
    await t.sleep(650);
    await t.shot(`tmp-shots/hut-1cough${i}.png`);
    await t.sleep(1100);
  }
  await t.ev(`__p.placeAt(${x + 7}, ${z + 0.6})`);
  await t.sleep(1000);
  await t.ev(`__p.tap('heksenhut')`);
  await t.sleep(2500);
  await t.shot('tmp-shots/hut-2walked.png');
  console.log('hut', JSON.stringify(await t.ev(`__p.toy('heksenhut')`)));
  await t.ev(`__p.evening()`);
  await t.sleep(1200);
  await t.shot('tmp-shots/hut-3night.png');
  console.log('errors', JSON.stringify(t.logs.filter(l => /EXC|Uncaught/i.test(l)).slice(0, 5)));
}
