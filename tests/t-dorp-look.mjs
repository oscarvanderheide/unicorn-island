// The village's places, each shot once the camera has settled (slow machines): PLACES=a,b WAIT=ms
export default async function (t) {
  const port = process.env.SERVE || 8765, fs = await import('node:fs'); fs.mkdirSync('tmp-shots', { recursive: true });
  const only = (process.env.PLACES || '').split(',').filter(Boolean), wait = +(process.env.WAIT || 7000);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?set=${process.env.SET || 'dorp'}`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1500);
  const places = await t.ev(`__p.places('${process.env.SET || 'dorp'}')`) || {};
  for (const name of only.length ? only : Object.keys(places)) {
    const [x, z] = places[name];
    await t.ev(`__p.placeAt(${x}, ${z})`); await t.sleep(wait);
    await t.shot(`tmp-shots/v-${process.env.SET || 'dorp'}-${name}.png`); console.log('shot', name);
  }
}
