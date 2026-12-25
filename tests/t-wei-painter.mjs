// The painter on the mountain's second ledge (folk.js painter): she comes up the wall to her, and is painted.
//   node cdp.mjs tests/t-wei-painter.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765,
    fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  const ok = (c, m, x = '') => console.log((c ? 'ok   ' : 'FAIL ') + m, x);
  const until = async (expr, secs) => {
    for (let i = 0; i < secs * 10; i++) {
      if ((await t.ev(expr)) === true) return true;
      await t.sleep(100);
    }
    return false;
  };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test&set=wei`);
  await until('!!window.__p', 20);
  await t.sleep(1500);
  await t.ev(`__p.storyPoint('The unicorn is out (she can ride her)')`);
  await t.sleep(3500);
  await until(`!!window.__p && __p.info().set === 'wei'`, 20);
  await t.sleep(1000);
  const P = `__p.toy('schilder')`,
    put = async (x, z) => {
      await t.ev(`__p.placeAt(${x + 44.15}, ${z + 1.53})`);
      await t.sleep(2500);
    },
    // a real finger, on the painter herself
    finger = async () => {
      const q = await t.ev(
          `(f => { const v = f.point([f.w / 2, f.h * 0.55]); return __p.point(v.x, v.y, v.z); })(__p.dbg.figures.find(f => f.name === 'schilder'))`
        ),
        [px, py] = Array.isArray(q) ? q : [q.x, q.y];
      await t.click(px, py);
    },
    her = () => t.ev(`JSON.stringify(__p.info().girl.map(v => +v.toFixed(1)))`);
  // from the ledge's other half: a tap on her
  await put(64.2, -10.2);
  await t.sleep(1500);
  await finger();
  ok(await until(`${P}.turn === 1`, 10), 'tapped from the east half: a portrait too', await her());
  await until(`!${P}.mode`, 8);
  await put(58.4, -11.5);
  for (let i = 0; i < 1; i++) {
    const was = await t.ev(`${P}.turn`);
    await finger();
    ok(await until(`${P}.turn > ${was}`, 10), 'a portrait: ' + (await t.ev(`${P}.shows`)), await her());
    await t.sleep(400);
    await t.shot(`tmp-shots/painter-${i}.png`);
    await until(`!${P}.mode`, 8);
  }
  // past her easel and up the next wall, as she would by tapping on the rock
  await t.ev(`__p.tap('klimwand3')`);
  ok(await until(`__p.info().girl[2] > 9`, 15), 'up the next wall', await her());
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 5)));
}
