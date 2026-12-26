// The theatre's play without the game, one scene on a sheet: N=2 AT=0,1,3,4.4 node cdp.mjs tests/t-fair-theatre-sheet.mjs
// (NEAR=1: closer by). In tmp-shots/fair-theatre-<scene>.png
export default async function (t) {
  const fs = await import('node:fs'),
    n = process.env.N || 0,
    at = process.env.AT || '0,1,2,3,4,5',
    cols = 3,
    rows = Math.ceil(at.split(',').length / cols);
  fs.mkdirSync('tmp-shots', { recursive: true });
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1500, height: 310 * rows, deviceScaleFactor: 1, mobile: false });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/tests/islands/fair-theatre.html?n=${n}&at=${at}&cols=${cols}${process.env.NEAR ? '&near' : ''}`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.ready')); i++) await t.sleep(300);
  if (!(await t.ev('!!window.ready'))) console.log('FAIL', ...t.logs);
  await t.shot(`tmp-shots/fair-theatre-${n}.png`);
}
