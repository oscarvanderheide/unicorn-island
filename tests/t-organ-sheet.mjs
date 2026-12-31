// The bear and his barrel organ on one sheet beside Anna (fair-organ-card.js), in tmp-shots/organ-sheet.png. WALTZ=1: who holds whom in the waltz (fair-waltz.js)
export default async t => {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 2060, height: process.env.WALTZ ? 760 : 1210, deviceScaleFactor: 1, mobile: false });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/tests/islands/${process.env.WALTZ ? 'waltz' : 'organ'}-cast.html`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.ready')); i++) await t.sleep(300);
  await t.shot(`tmp-shots/${process.env.WALTZ ? 'waltz' : 'organ'}-sheet.png`);
  console.log('errors', JSON.stringify(t.logs.slice(0, 5)));
};
