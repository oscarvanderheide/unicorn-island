// The swing under the old beech's bough (crossing.js, boughswing.js): hop on, a few taps anywhere, higher every time and never
// too high, down again, and off with a tap on the lawn (ride 1) or by waiting (ride 2).
// SWAP=1: the other girl; UP=1: the phone upright; LOOK=1: only the clearing from a few spots.   pictures: tmp-shots/bswing*-*
import { film } from './film.mjs';
export default async function (t) {
  const toy = "__p.toy('verstoppertje').swing",
    up = !!process.env.UP,
    [W, H] = up ? [390, 760] : [750, 313],
    tag = 'bswing' + (process.env.SWAP ? 'B' : '') + (up ? 'U' : ''),
    crop = up ? [0, 200, 390, 330] : [130, 30, 400, 270],
    ok = (v, m) => console.log((v ? 'ok   ' : 'FAIL ') + m),
    until = async (e, s = 20) => {
      for (let i = 0; i < s * 10; i++) {
        if (await t.ev(e)) return true;
        await t.sleep(100);
      }
      return false;
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?set=bos&test`);
  await until(`!!window.__p && !!__p.toy('verstoppertje')`, 60);
  if (process.env.SWAP) {
    await t.ev('void __p.swap()');
    await t.sleep(1500);
  }
  const [x, z] = await t.ev("__p.places('bos').crossing");
  const spots = { mid: [0, 0.6], swing: [-2.6, -1.3], south: [0, 3], east: [2.6, 0.8] };
  if (process.env.LOOK) {
    for (const [n, [dx, dz]] of Object.entries(spots)) {
      await t.ev(`__p.placeAt(${x + dx},${z + dz})`);
      await t.sleep(2200);
      await t.shot(`tmp-shots/${tag}-0${n}.png`);
    }
    return;
  }
  // (upright the swing is out of the picture from the middle of the clearing)
  await t.ev(`__p.placeAt(${x - (up ? 1.6 : 0)},${z - (up ? 0.8 : 0)})`);
  await t.sleep(up ? 3500 : 1500);
  const info = `${toy}.mode + ' ' + ${toy}.th.toFixed(2)`,
    // (a tap well away from her, on the lawn)
    lawn = up ? [330, 620] : [620, 150];
  for (const ride of process.env.SWAP || up ? [1] : [1, 2]) {
    await t.click(...(await t.ev(`__p.point(${x - 2.24},0.62,${z - 2.6})`)));
    if (ride === 1) {
      await until(`${toy}.mode === 'board' || Math.hypot(__p.info().girl[0] - ${x - 2.24}, __p.info().girl[1] - ${z - 1.85}) < 0.6`, 8);
      const a = await film(t, { every: 0.12, n: 12, cols: 4, crop, scale: 1, info });
      await a.save(`tmp-shots/${tag}-1on.jpg`);
    }
    ok(await until(`${toy}.mode === 'swing'`, 8), `on the swing, ride ${ride}`);
    let was = await t.ev(`${toy}.high`),
      rises = 0;
    for (let i = 0; i < 5; i++) {
      await t.click(...lawn);
      await t.sleep(700);
      const now = await t.ev(`${toy}.high`);
      if (now > was + 0.02) rises++;
      was = now;
    }
    ok(rises >= 2 && was > 0.7, `higher with every tap (${rises} times, to ${was.toFixed(2)})`);
    ok((await t.ev(`${toy}.high`)) < 0.95, 'and never too high');
    if (ride === 1) {
      const b = await film(t, { every: 0.12, n: 24, cols: 4, crop, scale: 1, info });
      await b.save(`tmp-shots/${tag}-2swing.jpg`);
    }
    if (ride === 1) {
      ok(await until(`${toy}.high < 0.32`, 30), 'calms down by itself');
      await t.click(...lawn);
    }
    if (ride === 1) {
      const c = await film(t, { every: 0.1, n: 20, cols: 4, crop, scale: 1, info });
      await c.save(`tmp-shots/${tag}-3off.jpg`);
    }
    ok(await until(`!${toy}.mode`, 30), ride === 1 ? 'off with a tap on the lawn' : 'off by waiting');
    const g = await t.ev('__p.info()');
    ok(g.lift === 0 && !g.pose && (await t.ev(`__p.canReach(${g.girl[0]}, ${g.girl[1]})`)), 'she stands where she can walk on ' + g.girl);
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 4)));
}
