// Her three faces on one sheet, without the game: node cdp.mjs tests/t-faces.mjs (LOOKS=1: with other hair, skin and clothes)
export default async function (t) {
  const fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  await t.send('Emulation.setDeviceMetricsOverride', {
    width: 1500,
    height: 1000,
    deviceScaleFactor: 1,
    mobile: false
  });
  await t.go(
    `http://127.0.0.1:${process.env.SERVE || 8765}/tests/islands/faces.html${process.env.LOOKS ? '?looks' : ''}`
  );
  for (let i = 0; i < 40 && !(await t.ev('!!window.ready')); i++) await t.sleep(300);
  if (!(await t.ev('!!window.ready'))) console.log('FAIL', ...t.logs);
  await t.shot(`tmp-shots/faces${process.env.LOOKS ? '-looks' : ''}.png`);
}
