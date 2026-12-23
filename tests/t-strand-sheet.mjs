// One figure's row on its sheet, close up. SHEET=animals2 ROW=steigermeeuw
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1500, height: 900, deviceScaleFactor: 1, mobile: false });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/${process.env.SHEET || 'animals2'}.html`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__ready')); i++) await t.sleep(500);
  for (const r of (process.env.ROW || 'steigermeeuw').split(',')) {
    await t.ev(`document.getElementById('row-${r}').scrollIntoView()`); await t.sleep(300); await t.shot(`tmp-shots/row-${r}.png`);
    console.log(r, JSON.stringify(await t.ev(`({ bad: __bad.filter(b => b.startsWith('${r}')), gaps: __each['${r}'].map(g => g.join()) })`)));
  }
}
