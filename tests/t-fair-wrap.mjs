// The two parcels close by, and whoever is in them, without the game: node cdp.mjs tests/t-fair-wrap.mjs
export default async function (t) {
  const fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1500, height: 1000, deviceScaleFactor: 1, mobile: false });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/tests/islands/fair-wrap.html`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.ready')); i++) await t.sleep(300);
  if (!(await t.ev('!!window.ready'))) console.log('FAIL', ...t.logs);
  const out = JSON.parse(await t.ev('JSON.stringify(window.out)'));
  console.log((out.every(n => !n) ? 'ok   ' : 'FAIL ') + 'nothing sticks out of the paper (her sister, the unicorn, Anna): ' + out);
  await t.shot('tmp-shots/fair-wrap.png');
}
