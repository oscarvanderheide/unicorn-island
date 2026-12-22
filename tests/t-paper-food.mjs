// What the baker needs for the picnic (game/picnicfood.js): a flower to the cow, three squirts into the pail, the pail to
// the baker; the bale off the strawberry patch's gate, leaves lifted until the basket is full, the basket to the baker.
//   SERVE=<port> PORT=<cdp> node cdp.mjs tests/t-paper-food.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765,
    fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (expr, secs) => {
    for (let i = 0; i < secs * 5; i++) {
      if ((await t.ev(expr)) === true) return true;
      await t.sleep(200);
    }
    return false;
  };
  const O = [44.15, 1.53];
  const toy = n => t.ev(`__p.toy('${n}')`);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test&set=wei`);
  await until('!!window.__p', 10);
  await t.sleep(2000);
  const put = async (x, z, s = 2.5) => {
    await t.ev(`__p.watch('excuse', 2); __p.placeAt(${x + O[0]}, ${z + O[1]})`);
    await t.sleep(s * 1000);
  };
  const tap = async n => {
    await t.ev(`__p.tap('${n}')`);
    await t.sleep(600);
  };

  // milk
  await put(24.6, -0.9);
  await tap('koe');
  await t.shot('tmp-shots/food-1-cow-wish.png');
  ok((await toy('melk')).phase === null, 'the cow thinks of a flower');
  await t.ev(`__p.holdFlower()`);
  await t.sleep(1500);
  await put(24.6, -0.9, 1);
  await tap('koe');
  ok(await until(`__p.toy('melk').phase === 'milk'`, 12), 'a flower for the cow: she comes to the pail');
  await t.sleep(4000);
  await t.shot('tmp-shots/food-2-milk.png');
  for (let i = 1; i <= 3; i++) {
    await tap('emmer');
    await until(`__p.toy('melk').fill >= ${i}`, 10);
    console.log('squirt', i, await t.ev(`JSON.stringify([__p.toy('melk'), __p.info().girl])`));
    await t.sleep(900);
  }
  ok(await until(`__p.toy('melk').held && __p.toy('melk').fill === 3`, 6), 'three squirts: the full pail is in her hands');
  await t.shot('tmp-shots/food-3-pail.png');
  await put(21.6, -10.2);
  await tap('bakker');
  ok(await until(`__p.toy('melk').given`, 12), 'the baker has the milk');

  // strawberries
  await put(12.7, -8.0);
  ok(!(await toy('aardbeien')).open, 'the bale lies against the gate');
  await t.shot('tmp-shots/food-4-gate.png');
  for (let i = 0; i < 3 && !(await toy('aardbeien')).open; i++) {
    await tap('rolbaal');
    await t.sleep(3500);
  }
  ok((await toy('aardbeien')).open, 'pushed aside: the gate swings open');
  await t.shot('tmp-shots/food-5-open.png');
  const under = (await toy('aardbeien')).under;
  for (let i = 0; i < 6; i++) {
    if ((await toy('aardbeien')).held) break;
    await tap(`aardbeiplant${i}`);
    // (a child taps again when her walk was cut short)
    if (!(await until(`__p.toy('aardbeien').shown[${i}] > 0`, 15))) await tap(`aardbeiplant${i}`);
    ok(await until(`__p.toy('aardbeien').shown[${i}] > 0`, 20), `plant ${i}: the leaves lift (${under[i]})`);
    console.log('PL', i, await t.ev(`JSON.stringify([__p.toy('aardbeien').at[${i}], __p.info().girl, __p.toy('aardbeien').shown, __p.info().playing])`));
    await t.sleep(1800);
    if (i === 1) await t.shot('tmp-shots/food-6-leaves.png');
  }
  ok(await until(`__p.toy('aardbeien').held && __p.toy('aardbeien').n === 3`, 6), 'three ripe ones: the basket is in her hands');
  await t.shot('tmp-shots/food-7-basket.png');
  await put(21.6, -10.2);
  await tap('bakker');
  ok(await until(`__p.toy('aardbeien').given`, 12), 'the baker has the strawberries');
  await t.sleep(1500);
  await t.shot('tmp-shots/food-8-table.png');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 4)));
}
