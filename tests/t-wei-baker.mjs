// The baker's three taps: a bun, juggling, and three buns thrown too high.   node cdp.mjs tests/t-wei-baker.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765,
    fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  const ok = (c, m, x = '') => console.log((c ? 'ok   ' : 'FAIL ') + m, x);
  const until = async (expr, secs) => {
    for (let i = 0; i < secs * 20; i++) {
      if ((await t.ev(expr)) === true) return true;
      await t.sleep(50);
    }
    return false;
  };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test&set=wei`);
  await until('!!window.__p', 20);
  await t.sleep(1500);
  await t.ev(`__p.storyPoint('The unicorn is out (she can ride her)')`);
  await t.sleep(4000);
  await until(`!!window.__p && __p.info().set === 'wei'`, 20);
  await t.sleep(1500);
  await t.ev(`__p.placeAt(${23.0 + 44.15}, ${-12.3 + 1.53})`);
  await t.sleep(1200);
  const mode = m => `__p.toy('bakker').mode === ${m ? `'${m}'` : 'null'}`;
  await t.ev(`__p.tap('bakker')`);
  ok(await until(`__p.toy('bakker').held`, 10), 'a bun');
  await until(mode(null), 5);
  // (a tap with the bun in her hands: he has it himself)
  await t.ev(`__p.tap('bakker')`);
  await until(`!__p.toy('bakker').held`, 8);
  await t.sleep(300);
  await until(mode(null), 5);
  await t.ev(`__p.tap('bakker')`);
  ok(await until(mode('juggle'), 10), 'he juggles');
  await t.sleep(500);
  await t.shot('tmp-shots/baker-1juggle.png');
  ok(await until(mode(null), 10), 'and is done');
  await t.ev(`__p.tap('bakker')`);
  ok(await until(mode('high'), 10), 'too high');
  for (const [i, s] of [0.8, 2.2, 3.3, 4.65, 5.75].entries()) {
    await until(`__p.toy('bakker').t >= ${s} || !__p.toy('bakker').mode`, 10);
    await t.shot(`tmp-shots/baker-2high${i}.png`);
  }
  ok(await until(mode(null), 10), 'and over', await t.ev(`JSON.stringify(__p.toy('bakker'))`));
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 5)));
}
