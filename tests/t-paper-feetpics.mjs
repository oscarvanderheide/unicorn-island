// Pictures of what stands on the ground, close by, one per spot: SPOTS='name:x,z;...' (the world's measure) → tmp-shots/feet-<name>.png
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1.6, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=${process.env.SET || 'bos'}`);
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(2000);
  await t.ev('__p.open()');
  for (const s of process.env.SPOTS.split(';')) {
    const [n, at] = s.split(':');
    await t.ev(`__p.placeAt(${at})`);
    await t.sleep(2500);
    await t.shot(`tmp-shots/feet-${n}.png`);
  }
}
