// Grandma's bench up close: what stands there, from where the camera leans in (docs/islands/dorp-characters-plan.md)
export default async function (t) {
  const port = process.env.SERVE || 8765;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test&set=dorp`);
  await t.sleep(1500);
  await t.ev(`__p.tuneShot('dorp', { span: ${process.env.SPAN || 6}, rise: ${process.env.RISE || 0.3} })`);
  await t.ev(`__p.placeAt(8.6, 2.2)`); await t.sleep(5000);
  await t.shot('tmp-shots/bench-near.png');
  console.log(JSON.stringify(await t.ev(`__p.cam()`)));
}
