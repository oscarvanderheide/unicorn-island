// Where a cave's mouth could be on the mountain: each ledge as she sees it on the phone lying down.
//   node cdp.mjs tests/t-wei-cavespot.mjs
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=wei`);
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1500);
  await t.ev(`__p.storyPoint('The unicorn is out (she can ride her)')`);
  await t.sleep(3500);
  for (let i = 0; i < 80 && !(await t.ev(`!!window.__p && __p.info().set === 'wei'`)); i++) await t.sleep(250);
  await t.sleep(3000);
  for (const [n, x, z] of [
    ['basin', 60.6, 0.2],
    ['ledge1w', 56.2, -7.4],
    ['ledge1e', 63.4, -7.4],
    ['ledge3', 57.0, -12.6]
  ]) {
    await t.ev(`__p.placeAt(${x + 44.15}, ${z + 1.53})`);
    await t.sleep(4000);
    await t.shot(`tmp-shots/cavespot-${n}.png`);
    console.log(n, await t.ev(`JSON.stringify([__p.info().shot, __p.info().girl])`));
  }
}
