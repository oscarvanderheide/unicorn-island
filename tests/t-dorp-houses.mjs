// The square's houses by day and by evening (shutters shut, windows lit), and a few taps on them. WAIT=ms
export default async function (t) {
  const port = process.env.SERVE || 8765, wait = +(process.env.WAIT || 9000);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test&set=dorp`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1500);
  await t.ev(`__p.placeAt(-3.0, 0.2)`); await t.sleep(wait);
  await t.shot('tmp-shots/houses-day.png');
  await t.ev(`__p.toyDo('ramen', 'lookOut', 'raam')`); await t.sleep(2500);
  await t.shot('tmp-shots/houses-lady.png');
  await t.ev(`document.getElementById('sky').click()`);
  await t.sleep(wait * 2);
  await t.shot('tmp-shots/houses-eve.png');
  console.log('post', JSON.stringify(await t.ev(`__p.toy('postbode')`)));
}
