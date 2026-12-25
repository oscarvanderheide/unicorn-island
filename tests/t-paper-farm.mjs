// The meadow's farm: the football, the pasture (the bottle, the pan, the spoon and the flute: t-wei-farmplay.mjs).
//   ONLY=ball|pens  SERVE=<port> PORT=<cdp> node cdp.mjs tests/t-paper-farm.mjs
export default async function (t) {
  const only = process.env.ONLY || 'pens',
    O = [44.15, 1.53],
    ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    toy = async n => JSON.parse(await t.ev(`JSON.stringify(__p.toy('${n}'))`));
  const until = async (expr, secs) => {
    for (let i = 0; i < secs * 5; i++) {
      if ((await t.ev(expr)) === true) return true;
      await t.sleep(200);
    }
    return false;
  };
  const put = async (x, z, s = 2.5) => {
    await t.ev(`__p.watch('excuse', 2); __p.placeAt(${x + O[0]}, ${z + O[1]})`);
    await t.sleep(s * 1000);
  };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE}/game/?test&set=wei`);
  await until('!!window.__p', 10);
  await t.sleep(1000);
  if (only === 'pens') {
    await put(20.0, -3.0);
    await t.shot('tmp-shots/farm-pens.png');
    await put(24.1, -1.6);
    await t.shot('tmp-shots/farm-cows.png');
    await put(15.6, -1.6);
    await t.shot('tmp-shots/farm-sheep.png');
    await put(10.0, -10.4);
    await t.shot('tmp-shots/farm-berries.png');
  }
  if (only === 'ball') {
    await put(26.7, 4.6);
    const seen = [];
    for (let i = 0; i < 24; i++) {
      const b = await toy('voetballen');
      seen.push(b);
      if (i % 8 === 5) await t.shot(`tmp-shots/ball-${i}.png`);
      await t.sleep(250);
    }
    const last = seen[seen.length - 1];
    console.log(
      'passes',
      last.passes,
      'x',
      Math.min(...seen.map(s => s.at[0] - O[0])).toFixed(1),
      Math.max(...seen.map(s => s.at[0] - O[0])).toFixed(1),
      'z',
      Math.min(...seen.map(s => s.at[1] - O[1])).toFixed(1),
      Math.max(...seen.map(s => s.at[1] - O[1])).toFixed(1)
    );
    ok(last.passes >= 4, 'the boys keep passing');
    await t.ev(`__p.tap('spits')`);
    await t.sleep(400);
    await t.shot('tmp-shots/ball-wheel.png');
    let got = false;
    for (let i = 0; i < 8 && !got; i++) {
      await t.ev(`__p.tap('voetbal')`);
      got = await until(`__p.toy('voetballen').hers`, 2.5);
    }
    ok(got, 'she stops the ball');
    await t.sleep(2500);
    await t.shot('tmp-shots/ball-hers.png');
    ok((await toy('voetballen')).hers, 'and keeps it while she stands');
    await t.ev(`__p.tap('keeper')`);
    ok(await until(`!__p.toy('voetballen').hers`, 2), 'a tap on a boy: she passes to him');
    const n = (await toy('voetballen')).passes;
    ok(await until(`__p.toy('voetballen').passes > ${n}`, 15), 'and they play on');
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 4)));
}
