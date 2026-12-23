// The bouquet's flowers on their way into the window boxes, as a strip of pictures (Oscar, 2026-12-23: "make sure no weird
// flickering or flowers dissapearing (partly) behind (parts of) house happen").
//   HOUSE=raam|muzikant|post|oma node cdp.mjs tests/t-dorp-boxes.mjs      AGAIN=1: over flowers that are there already
//   GIVE=muzikant: the bouquet given to him instead
import { film } from './film.mjs';
export default async function (t) {
  const port = process.env.SERVE || 8811,
    key = process.env.HOUSE || 'post';
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?set=dorp&test`);
  const until = async (q, s = 25) => {
    for (let i = 0; i < s * 5; i++) {
      if (await t.ev(q)) return true;
      await t.sleep(200);
    }
    return false;
  };
  await until('!!window.__p', 60);
  await t.ev('__p.speed(1)');
  await t.ev('__p.placeAt(3.4, -0.6)');
  await t.sleep(5000);
  if (process.env.AGAIN)
    await t.ev(`(__p.call('bloemenvrouw', 'fill', '${key}', [['spike', 0], ['tulip', 0], ['daisy', 0]]), 1)`);
  await t.ev("(__p.call('bloemenvrouw', 'hold', [['sun', 0], ['rose', 0], ['eigen|1.3.0.100|0', 0]]), 1)");
  await t.sleep(1500);
  // (a real tap on its lowest window box)
  if (process.env.GIVE) await t.ev(`__p.tap('${process.env.GIVE}')`);
  else await t.click(...(await t.ev(`__p.point(...__p.toy('bloemenvrouw').hangs['${key}'])`)));
  console.log('on their way', await until("__p.toy('bloemenvrouw').flying > 0", 12));
  const x = await t.ev(`__p.point(...__p.toy('bloemenvrouw').hangs['${key}'])[0]`),
    left = Math.max(0, Math.min(470, x - 140));
  const reel = await film(t, { every: 0.12, n: 40, cols: 8, crop: [left, 20, 280, 230] });
  await reel.save(`tmp-shots/boxes-${key}${process.env.AGAIN ? '-again' : process.env.GIVE ? '-give' : ''}.jpg`);
  console.log('in', await until("!__p.toy('bloemenvrouw').flying", 8));
  await t.shot(`tmp-shots/boxes-${key}${process.env.GIVE ? '-give' : ''}-after.png`);
}
