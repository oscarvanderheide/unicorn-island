// The village's cost: draws and triangles once it has settled, and how she walks down from her door
export default async function (t) {
  const port = process.env.SERVE || 8765;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 750, deviceScaleFactor: 1, mobile: false });
  await t.go(`http://127.0.0.1:${port}/game/?set=dorp&fps`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(4000);
  console.log('stats', JSON.stringify(await t.ev('__p.stats()')));
  if (process.env.WALK) {
    const p = await t.ev('__p.places()');
    console.log('way', JSON.stringify(await t.ev(`(__p.placeAt(${p.start[0]}, ${p.start[1]}), __p.walkTo(${p.start[0]}, -1.5))`)));
    for (let i = 0; i < 8; i++) { await t.sleep(1500); console.log('at', JSON.stringify((await t.ev('__p.info()')).girl)); }
  }
}
