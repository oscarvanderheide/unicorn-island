// The fortune teller's islet: the evening on the bridge, the hut, the five moons under her feet, the sleeping moon, and
// the same by night. Look only: tmp-shots/isle-*
export default async function (t) {
  const T = () => t.ev(`__p.toy('maaneiland')`);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?set=dorp`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  if (!(await t.ev('!!window.__p'))) return console.log('FAIL does not load', JSON.stringify(t.logs.slice(0, 3)));
  await t.sleep(1500);
  const shot = async (n, x, z, ms = 2000) => {
    if (x !== undefined) await t.ev(`__p.placeAt(${x}, ${z})`);
    await t.sleep(ms);
    await t.shot(`tmp-shots/isle-${n}.png`);
  };
  await shot('0bank', -26, 4.6);
  await shot('1bridge', -31.5, 4.6);
  await shot('2landing', -35.0, 6.4);
  for (const [x, z] of [[-35.6, 4.75], [-36.3, 5.3], [-37.08, 5.72], [-37.9, 5.9]]) {
    await t.ev(`__p.placeAt(${x}, ${z})`);
    await t.sleep(250);
  }
  await t.ev(`__p.placeAt(-38.5, 5.36)`);
  await shot('3moons', undefined, 0, 500);
  console.log('all five', JSON.stringify(await T()));
  await t.ev(`__p.placeAt(-36.6, 6.6)`);
  await t.sleep(4000);
  await t.ev(`__p.tap('slaapmaan')`);
  await shot('4eye', undefined, 0, 350);
  console.log('a tap', JSON.stringify(await T()));
  await t.ev(`__p.tap('slaapmaan')`);
  await shot('5yawn', undefined, 0, 250);
  console.log('another', JSON.stringify(await T()));
  await t.ev(`__p.evening()`);
  await shot('6night', undefined, 0, 1500);
  console.log('night', JSON.stringify(await T()));
  await t.ev(`__p.tap('kathuis')`);
  await t.sleep(3000);
  console.log((await t.ev('__p.info().set')) === 'kat' ? 'ok   in at the door' : 'FAIL not inside');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 5)));
}
