// FOLK=bather: who lives in the fourth teacup, in tmp-shots/fair-folk.png.
// FOLK=keepers: who works on the street, in tmp-shots/fair-folk.png.
// FOLK=1: the six guests of the square, in tmp-shots/fair-folk.png.
// The fairy's drawings, the sheet and the parcels on one sheet, without the game: node cdp.mjs tests/t-fair-cast.mjs
export default async function (t) {
  const fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1500, height: process.env.FOLK === 'keepers' ? 1130 : process.env.FOLK === 'show' ? 950 : process.env.FOLK === 'bather' ? 1000 : process.env.FOLK ? 1800 : 1000, deviceScaleFactor: 1, mobile: false });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/tests/islands/fair-cast.html${process.env.FOLK ? '?folk' + (process.env.FOLK === 'show' ? '&show' : process.env.FOLK === 'keepers' ? '&keepers' : process.env.FOLK === 'bather' ? '&bather' : '') : ''}`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.ready')); i++) await t.sleep(300);
  if (!(await t.ev('!!window.ready'))) console.log('FAIL', ...t.logs);
  await t.shot(`tmp-shots/fair-${process.env.FOLK ? 'folk' : 'cast'}.png`);
}
