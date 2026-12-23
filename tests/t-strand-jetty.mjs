// The fishing jetty at Oscar's phone size. AT="x z,x z" (set measure)
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=strand`);
  let i = 0;
  for (const a of (process.env.AT || '-3.5 -12.25,-9 -12.25,-14.5 -12.25,-20.5 -12.25').split(',')) {
    const [x, z] = a.split(' ').map(Number);
    await t.ev(`__p.placeAt(${x + 63.65}, ${z + 33.53})`);
    await t.sleep(3500);
    await t.shot(`tmp-shots/jetty-${i++}.png`);
  }
}
