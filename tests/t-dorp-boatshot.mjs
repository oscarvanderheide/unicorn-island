// One still of the paper boat halfway down the brook, her on the bank watching
export default async function (t) {
  const port = process.env.SERVE || 8765;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test&set=dorp`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1500);
  await t.ev(`__p.placeAt(-17.4, 3.1)`); await t.sleep(3000);
  await t.ev(`__p.toyDo('bootje', 'tap')`);
  for (let i = 0; i < 400 && !(await t.ev(`__p.toy('bootje').d > 7`)); i++) await t.sleep(250);
  await t.ev(`__p.placeAt(-3.2, 6.6)`);
  for (let i = 0; i < 400 && !(await t.ev(`__p.toy('bootje').d > 13.5`)); i++) await t.sleep(250);
  await t.shot('tmp-shots/boat-mid.png');
  console.log(JSON.stringify(await t.ev(`__p.toy('bootje')`)));
}
