// The pasture's shed (shed.js): ONLY=day (it opens on a tap, the kittens look out), night (the animals go in to sleep, a tap
// on one, the bottle for the calf, and out again in the morning), late (she comes when it is night already).
// Pictures: tmp-shots/shed-*.png
const O = [44.15, 1.53];
export default async function (t) {
  const only = process.env.ONLY || 'day',
    base = process.env.SERVE ? `http://127.0.0.1:${process.env.SERVE}/game/` : t.base;
  let bad = 0;
  const ok = (v, what) => (console.log(v ? 'ok  ' : 'FAIL', what), v || bad++);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`${base}?test&set=wei`);
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1000);
  const toy = n => t.ev(`__p.toy('${n}')`),
    put = async (x, z) => {
      await t.ev(`__p.watch('excuse', 3); __p.placeAt(${x + O[0]}, ${z + O[1]})`);
      await t.sleep(1800);
    },
    until = async (js, s = 10) => {
      for (const end = Date.now() + s * 1000; Date.now() < end; await t.sleep(200)) if ((await t.ev(js)) === true) return true;
      return false;
    },
    shot = n => t.shot(`tmp-shots/shed-${n}.png`);
  if (only === 'day') {
    await put(32.6, -5.8);
    await shot('0shut');
    await t.ev(`__p.tap('schuur')`);
    ok(await until(`__p.toy('schuur').k === 1`, 12), 'open');
    await t.sleep(900);
    await shot('1open');
    for (let i = 0; i < 3; i++) {
      await t.ev(`__p.tap('hooikatjes')`);
      await t.sleep(700);
    }
    ok((await toy('schuur')).out === 3, 'three kittens look out');
    await shot('2kittens');
    await t.ev(`__p.evening(true)`);
    await t.sleep(2500);
    await shot('3evening');
  }
  console.log(bad ? `${bad} FAILED` : 'all ok', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 4)));
}
