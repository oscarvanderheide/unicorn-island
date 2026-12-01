export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 1040, deviceScaleFactor: 1, mobile: false });
  await t.send('Page.navigate', { url: 'file://' + process.cwd() + '/tmp-my/layout.html' });
  await t.sleep(1500);
  await t.shot('tmp-shots/wei-layout.png');
}
