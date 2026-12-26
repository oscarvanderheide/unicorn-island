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
  const all = m => `__p.toy('slapers').modes.every(q => q === '${m}')`;
  if (only === 'night') {
    await put(33.4, -4.2);
    await t.ev(`__p.evening(true)`);
    await t.sleep(4500);
    await shot('4walk');
    ok(await until(all('bed'), 30), 'all in bed ' + JSON.stringify((await toy('slapers')).modes));
    await put(34.2, -6.9);
    await shot('5asleep');
    await t.ev(`__p.tap('koe')`);
    await t.sleep(600);
    ok((await toy('slapers')).up === 1, 'a tap: the cow lifts her head');
    await shot('6tap');
    // the bottle for the calf
    await t.ev(`__p.tap('melkfles')`);
    ok(await until(`__p.toy('fles').held === true`, 10), 'the bottle in her hands');
    await t.ev(`__p.tap('kalf')`);
    ok(await until(`__p.toy('fles').drinking === 'kalf'`, 14), 'the calf drinks');
    await t.sleep(1500);
    await shot('7bottle');
    ok(await until(`!__p.toy('fles').drinking`, 12), 'it has had enough');
    await t.ev(`__p.tap('melkfles')`);
    ok(await until(`__p.toy('fles').home === true`, 12), 'the bottle is back on its table');
    ok(await until(all('bed'), 12), 'and the calf is in bed again');
    await t.ev(`__p.evening(false)`);
    await t.sleep(6000);
    await shot('8morning');
    ok(await until(all('out'), 30), 'all out again ' + JSON.stringify((await toy('slapers')).modes));
    await t.sleep(1000);
    await shot('9day');
  }
  if (only === 'late') {
    // (from the corn: she is not there to see them go)
    await put(-5.8, -1.6);
    await t.ev(`__p.evening(true)`);
    ok(await until(all('bed'), 5), 'in bed at once');
    await put(34.2, -6.9);
    await shot('late');
    await t.ev(`__p.tap('fluitist')`);
    ok(await until(`__p.toy('fluitist').sitting === true`, 25), 'she sits with the flute player');
    await t.sleep(1500);
    ok((await toy('fluitist')).invited === 0 && (await t.ev(all('bed'))), 'and the animals sleep on');
    await shot('flute');
  }
  console.log(bad ? `${bad} FAILED` : 'all ok', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 4)));
}
