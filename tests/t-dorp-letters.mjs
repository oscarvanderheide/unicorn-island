// Where the postman's letters lie, each from where she would look for it (after the camera settles). WAIT=ms
export default async function (t) {
  const port = process.env.SERVE || 8765, wait = +(process.env.WAIT || 9000);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test&set=dorp`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1500);
  await t.ev(`__p.toyDo('postbode', 'tap')`);
  for (let i = 0; i < 240 && !(await t.ev(`__p.toy('postbode').letters.every(l => l[0] === 'lie' || l[0] === 'high')`)); i++) await t.sleep(250);
  const only = (process.env.ONLY || '0,1,2,3,4').split(',').map(Number);
  for (const i of only) {
    const [, x, z] = (await t.ev(`__p.toy('postbode')`)).letters[i];
    await t.ev(`__p.placeAt(${x + 1.6}, ${z + 1.4})`); await t.sleep(wait);
    await t.shot(`tmp-shots/letter-${i}.png`); console.log('shot', i, x, z);
  }
}
