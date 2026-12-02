// The sea people's sheet (paper/zee.html): a picture, and the sheet's own checks (no frame touches its card's edge).
export default async function (t) {
  const port = process.env.SERVE || 8765;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1100, height: 2400, deviceScaleFactor: 1, mobile: false });
  await t.go(`http://127.0.0.1:${port}/paper/zee.html`);
  await t.sleep(2500);
  console.log(JSON.stringify(await t.ev('({bad: window.__bad, room: window.__room})')));
  await t.shot('tmp-shots/zee-sheet.png');
}
