// The village's new people (people3.html): a picture of the sheet, and what the sheet's own checks find
export default async function (t) {
  const port = process.env.SERVE || 8765;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1300, height: 1400, deviceScaleFactor: 1, mobile: false });
  await t.go(`http://127.0.0.1:${port}/game/people3.html`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__ready')); i++) await t.sleep(500);
  console.log('bad', JSON.stringify(await t.ev('window.__bad')));
  await t.shot('tmp-shots/people3.png');
}
