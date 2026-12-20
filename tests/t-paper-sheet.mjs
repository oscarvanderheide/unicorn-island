// A picture of figure rows from a sheet: SHEET=people2 ROWS=krabber,visvrouw node cdp.mjs tests/t-paper-sheet.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765, sheet = process.env.SHEET || 'people2', rows = (process.env.ROWS || '').split(',').filter(Boolean);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1500, height: 900, deviceScaleFactor: 1, mobile: false });
  await t.go(`http://127.0.0.1:${port}/game/${sheet}.html`);
  await t.sleep(3000);
  for (const r of rows) {
    const y = await t.ev(`(() => { const e = document.getElementById('row-${r}'); if (!e) return null; e.scrollIntoView(); return true; })()`);
    if (!y) { console.log('no row', r); continue; }
    await t.sleep(400);
    await t.shot(`tmp-shots/sheet-${r}.png`);
    console.log('shot', r);
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 5)));
}
