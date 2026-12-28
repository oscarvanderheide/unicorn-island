// The animal suits of the clothes shop on a sheet, without the game: node cdp.mjs tests/t-suits.mjs
// (SUIT=onesiedraak: that one in every direction and in what she does; KIDS=<file in game/>: another version of kids.js beside it)
export default async function (t) {
  const fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1500, height: 1000, deviceScaleFactor: 1, mobile: false });
  const suit = process.env.SUIT || '';
  for (const kids of ['kids.js', ...(process.env.KIDS ? [process.env.KIDS] : [])]) {
    await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/tests/islands/suits.html?kids=${kids}${suit && '&suit=' + suit}`);
    for (let i = 0; i < 40 && !(await t.ev('!!window.ready')); i++) await t.sleep(300);
    if (!(await t.ev('!!window.ready'))) console.log('FAIL', ...t.logs);
    await t.shot(`tmp-shots/suits${suit && '-' + suit}${kids === 'kids.js' ? '' : '-other'}.png`);
  }
}
