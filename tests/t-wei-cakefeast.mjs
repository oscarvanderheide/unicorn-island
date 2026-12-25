// Three cakes on the long table, and the feast (cakefeast.js).   node cdp.mjs tests/t-wei-cakefeast.mjs
// The cakes are baked at once (bakeOne), the way of one through the sheet is t-wei-farmplay.mjs ONLY=cake.
// NIGHT=1: the third in the evening: he thinks of the sun, and by day of eating; a tap begins it.
// AGAIN=1: a second feast after the first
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
  const O = [44.15, 1.53],
    st = () => t.ev(`JSON.stringify(__p.toy('picknick'))`);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test&set=wei`);
  await until('!!window.__p', 20);
  await t.sleep(1500);
  await t.ev(`__p.storyPoint('The unicorn is out (she can ride her)')`);
  await t.sleep(4000);
  await until(`!!window.__p && __p.info().set === 'wei'`, 20);
  await t.sleep(1500);
  await t.ev(`__p.placeAt(${23.8 + O[0]}, ${-16.2 + O[1]})`);
  await t.sleep(1500);
  await t.shot('tmp-shots/feast-0empty.png');
  if (process.env.WAIT) {
    // three that waited (as after a night, or opened again): nothing by itself, a tap and it begins
    const c = { layers: [0], icing: 1, tops: [], seed: 3 };
    await t.ev(`__p.gear({ cakes: ${JSON.stringify([c, c, c])} }); 1`);
    ok(await until(`__p.toy('picknick').cakes === 3`, 5), 'three stand there');
    await t.sleep(1500);
    ok(await t.ev(`!__p.info().playing`), 'nothing by itself');
    await t.ev(`__p.tap('tafel')`);
    ok(await until(`__p.toy('picknick').phase === 'walk'`, 10), 'a tap: the feast');
    await until(`__p.toy('picknick').t > 1.4`, 10);
    await t.shot('tmp-shots/feast-2walk.png');
    ok(await until(`__p.toy('picknick').phase === 'eat'`, 30), 'they eat');
    await t.shot('tmp-shots/feast-eat0.png');
    ok(
      await until(`__p.toy('picknick').feasts === 1 && __p.toy('picknick').cakes === 0`, 40),
      'over, the stands empty'
    );
    await until(`!__p.info().playing`, 5);
    await t.sleep(2500);
    await t.shot('tmp-shots/feast-9after.png');
    return console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 5)));
  }
  for (let round = 0; round < (process.env.AGAIN ? 2 : 1); round++) {
    const bakes = [
      [[0, 2], 0],
      [[1], 1],
      [[2, 1, 0], 2]
    ];
    for (let i = 1; i <= 3; i++) {
      if (i === 3 && process.env.NIGHT) (await t.ev(`__p.evening(1)`), await t.sleep(2500));
      await t.ev(`__p.toyDo('bakkerij', 'bakeOne', ...${JSON.stringify(bakes[i - 1])}); 1`);
      if (i === 1)
        for (const [j, w] of [450, 250, 250].entries()) {
          await t.sleep(w);
          await t.shot(`tmp-shots/feast-trip${j}.png`);
        }
      ok(
        await until(`__p.toy('picknick').cakes === ${i} && !__p.toy('picknick').trip`, 25),
        'cake ' + i + ' on the table',
        await st()
      );
      await t.sleep(300);
      if (i === 2) await t.shot('tmp-shots/feast-1two.png');
    }
    if (process.env.NIGHT) {
      ok(await until(`__p.toy('picknick').later`, 4), 'in the evening he thinks of the sun', await st());
      await t.sleep(500);
      await t.shot('tmp-shots/feast-night.png');
      await t.ev(`__p.evening(0)`);
      await t.ev(`__p.placeAt(${20 + O[0]}, ${-10.4 + O[1]})`);
      await t.sleep(3000);
      await t.ev(`__p.placeAt(${25.4 + O[0]}, ${-11.6 + O[1]})`);
      ok(await until(`__p.toy('picknick').eats`, 6), 'by day he thinks of eating them', await st());
      await t.sleep(700);
      await t.shot('tmp-shots/feast-eatwish.png');
      await t.ev(`__p.tap('tafel')`);
    }
    ok(await until(`__p.toy('picknick').phase === 'walk'`, 10), 'the feast begins', await st());
    await t.sleep(900);
    await t.shot('tmp-shots/feast-2walk.png');
    for (const [p, waits] of [
      ['share', [900, 1100]],
      ['eat', [450, 350]],
      ['last', [380, 350]],
      ['dance', [600, 1200]]
    ]) {
      ok(await until(`__p.toy('picknick').phase === '${p}'`, 20), p);
      for (const [i, w] of waits.entries()) {
        await t.sleep(w);
        await t.shot(`tmp-shots/feast-${p}${i}.png`);
      }
    }
    ok(await until(`__p.toy('picknick').feasts === ${round + 1} && !__p.info().playing`, 15), 'over', await st());
    await t.sleep(1200);
    await t.shot('tmp-shots/feast-9after.png');
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 5)));
}
