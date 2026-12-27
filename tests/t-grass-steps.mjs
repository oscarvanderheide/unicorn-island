// The footprints in the high grass (game/tallgrass.js): she walks through a patch; a picture while she walks, one as she stops, and two while it stands up again.
//   ONLY=dorp|bos|fair|jungle SPEED=1 node cdp.mjs tests/t-grass-steps.mjs
const WALKS = {
  dorp: ['set=dorp', -9.6, 21.6, 'ArrowLeft'],
  bos: ['set=bos', 7.4, -31.4, 'ArrowUp'],
  fair: ['set=regenboog', ...(process.env.FROM || '117,68').split(',').map(Number), 'ArrowRight'],
  jungle: ['set=regenboog', ...(process.env.FROM || '138,93.4').split(',').map(Number), 'ArrowRight']
};
export default async function (t) {
  const fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const part = process.env.ONLY || 'dorp',
    [set, x, z, key] = WALKS[part],
    press = type => t.ev(`dispatchEvent(new KeyboardEvent('${type}', { key: '${key}', code: '${key}', bubbles: true }))`),
    where = async () => JSON.stringify(await t.ev('__p.info().girl.slice(0, 2)'));
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?${set}`);
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1500);
  for (let i = 0; i < 40 && (await t.ev('__p.info().playing')); i++) await t.sleep(500);
  await t.ev(`__p.placeAt(${x}, ${z})`);
  await t.sleep(1500);
  console.log(part, 'from', await where());
  await press('keydown');
  await t.sleep(900);
  await t.shot(`tmp-shots/steps-${part}-0.png`);
  await press('keyup');
  await t.sleep(200);
  await t.shot(`tmp-shots/steps-${part}-1.png`);
  await t.sleep(2000);
  await t.shot(`tmp-shots/steps-${part}-2.png`);
  await t.sleep(4000);
  await t.shot(`tmp-shots/steps-${part}-3.png`);
  console.log(part, 'to', await where());
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 5)));
}
