export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/tests/islands/tries/paper-works/index.html`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.ready')); i++) await t.sleep(200);
  await t.sleep(300);
  await t.shot('tests/tmp/paper-works.png');
  console.log('errors', JSON.stringify(t.logs.slice(0, 4)));
}
