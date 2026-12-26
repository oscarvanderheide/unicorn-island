// The swing ride without the game: K=0,.3,.6,1 node cdp.mjs tests/t-fair-swings-sheet.mjs  (NEAR=1: as she sees it while riding; CAST=1: only
// its riders' drawings; SEATS=.05 or 1.1: everybody close up in their chair, from all sides, the chairs that far out; TURN: how far round). In tmp-shots/fair-swings.png
export default async function (t) {
  const fs = await import('node:fs'),
    e = process.env,
    k = e.K || '0,.3,.6,1',
    cast = !!e.CAST,
    H = cast ? 960 : e.SEATS ? 1410 : 470 * Math.ceil(k.split(',').length / 2);
  fs.mkdirSync('tmp-shots', { recursive: true });
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1500, height: H, deviceScaleFactor: 1, mobile: false });
  await t.go(`http://127.0.0.1:${e.SERVE || 8765}/tests/islands/fair-swings.html?k=${k}${cast ? '&cast' : ''}${e.NEAR ? '&near' : ''}${e.WHITE ? '&white' : ''}${e.SEATS ? '&seats=' + e.SEATS : ''}&turn=${e.TURN || 0.2}`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.ready')); i++) await t.sleep(300);
  if (!(await t.ev('!!window.ready'))) console.log('FAIL', ...t.logs);
  await t.shot(`tmp-shots/fair-swings${cast ? '-cast' : e.SEATS ? '-seats' : ''}.png`);
}
