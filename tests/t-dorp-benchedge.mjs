// Round grandma's bench: the window lady by night (the cat: t-dorp-cat.mjs)
export default async function (t) {
  const port = process.env.SERVE || 8765, ok = (v, m) => console.log(v ? 'ok  ' : 'FAIL', m);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test&set=dorp`); await t.ev(`__p.placeAt(8.2, 2.0)`); await t.sleep(2500);
  // night
  await t.ev(`__p.placeAt(0.1, -2.3)`); await t.ev(`__p.evening(true)`); await t.sleep(6000);
  await t.ev(`__p.toyDo('kleed', 'tap')`); await t.sleep(1500); const k = await t.ev(`__p.toy('kleed')`); ok(k.mode === 'home', 'by night her rug stays in: ' + k.mode); await t.shot('tmp-shots/rug-night.png');
}
