// The sisters' hug on one sheet, without the game: Q='beside=0.57,0.4&arm=1' node cdp.mjs tests/t-hugs.mjs (what Q takes: tests/islands/hugs.js)
export default async function (t) {
  const fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  for (const [i, q] of (process.env.Q || '').split(' ').entries()) {
    const n = (q.match(/beside=([^&]*)/)?.[1] || '1').split(',').length;
    await t.send('Emulation.setDeviceMetricsOverride', { width: 1500, height: 390 * n, deviceScaleFactor: 1, mobile: false });
    await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/tests/islands/hugs.html?${q}`);
    for (let k = 0; k < 40 && !(await t.ev('!!window.ready')); k++) await t.sleep(200);
    if (!(await t.ev('!!window.ready'))) console.log('FAIL', ...t.logs);
    await t.shot(`tmp-shots/hugs-${i}.png`);
  }
}
