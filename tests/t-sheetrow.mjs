// One figure's row of a sheet, big: SHEET=people3 ROW=dorpskat
export default async function (t) {
  (await import('node:fs')).mkdirSync('tmp-shots', { recursive: true });
  const port = process.env.SERVE || 8765, { SHEET = 'people3', ROW = 'dorpskat' } = process.env;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1500, height: 900, deviceScaleFactor: 1, mobile: false });
  await t.go(`http://127.0.0.1:${port}/game/${SHEET}.html?debug`);
  for (let i = 0; i < 60 && !(await t.ev('!!document.getElementById("row-' + ROW + '")')); i++) await t.sleep(300);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__ready')); i++) await t.sleep(300);
  console.log('bad', JSON.stringify(await t.ev('window.__bad')));
  await t.ev(`{ const r = document.getElementById('row-${ROW}'); document.body.innerHTML = ''; document.body.append(r); r.style.zoom = ${process.env.ZOOM || 1.6}; }`);
  await t.sleep(300); await t.shot('tmp-shots/row-' + ROW + '.png');
}
