// The bay's second sprinkle heap, north-east of the grape jelly (Oscar, 2026-12-19: "starting area, put the sprinkles a
// bit north east of the pond thingy"): shot at 750 x 313 standing by the jelly, then after she walks through the heap.
// Shots: tmp-shots/baysprinkles-<n>.png
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8803}/game/?set=regenboog&test`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1500);
  for (let i = 0; i < 60 && (await t.ev('__p.info().playing')); i++) await t.sleep(500);
  // (the heap's middle in the world: the jelly at 117.55, 93.93)
  await t.ev(`__p.placeAt(116.2, 95.6)`);
  await t.sleep(2500);
  await t.shot('tmp-shots/baysprinkles-1.png');
  await t.ev(`__p.walkTo(122.4, 91.2)`);
  await t.sleep(3500);
  await t.shot('tmp-shots/baysprinkles-2.png');
}
