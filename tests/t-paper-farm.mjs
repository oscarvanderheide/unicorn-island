// The meadow's farm (Oscar, 2026-12-22): the bottle for everybody, the football, the pens.
//   ONLY=bottle|ball|pens  SERVE=<port> PORT=<cdp> node cdp.mjs tests/t-paper-farm.mjs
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
  if (only === 'bottle') {
    const near = JSON.parse(process.env.WHO || '["kalf","koe","varken","schaap","lam","big","bakker","fluitist","tuinman","erfpauw","erfkip","spits","keeper","boer"]');
    for (const n of near) {
      if ((await toy('fles')).left < 1 || !(await toy('fles')).held) {
        await put(23.6, -1.4, 1);
        if ((await toy('fles')).held) {
          await t.ev(`__p.tap('melkfles')`);
          await until(`__p.toy('fles').home && __p.toy('fles').left === 4`, 12);
        }
        await t.ev(`__p.tap('melkfles')`);
        if (!(await until(`__p.toy('fles').held`, 8))) { console.log('FAIL no bottle', JSON.stringify(await toy('fles'))); continue; }
      }
      const at = JSON.parse(await t.ev(`JSON.stringify(__p.posOf('${n}'))`));
      if (n !== 'kalf') await put(at[0] - O[0] - 1.6, at[1] - O[1] + 0.8, 0.6);
      await t.ev(`__p.tap('${n}')`);
      const drank = await until(`__p.toy('fles').drinking === '${n}'`, 14);
      await t.sleep(1300);
      await t.shot(`tmp-shots/drink-${n}.png`);
      ok(drank && (await until(`__p.toy('fles').wet.includes('${n}')`, 8)), `${n} drinks (${JSON.stringify(await toy('fles'))})`);
    }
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
    console.log('passes', last.passes, 'x', Math.min(...seen.map(s => s.at[0] - O[0])).toFixed(1), Math.max(...seen.map(s => s.at[0] - O[0])).toFixed(1), 'z', Math.min(...seen.map(s => s.at[1] - O[1])).toFixed(1), Math.max(...seen.map(s => s.at[1] - O[1])).toFixed(1));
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
  if (only === 'milk') {
    await put(23.9, -2.9, 1);
    ok(await until(`__p.toy('melk').ready`, 12), 'the cow comes and stands over the pail');
    await t.ev(`__p.tap('koe')`);
    ok(await until(`__p.toy('melk').sits`, 8), 'she sits down on the stool');
    await t.sleep(2500);
    await t.shot('tmp-shots/milk-sit.png');
    for (let i = 1; i <= 6; i++) {
      await t.ev(`__p.tap('koe')`);
      if (i === 3) {
        await t.ev(`__p.toyDo('melk', 'freeze')`);
        await t.sleep(600);
        await t.shot('tmp-shots/milk-jet.png');
        await t.ev(`__p.toyDo('melk', 'freeze')`);
      }
      ok(await until(`__p.toy('melk').fill === ${i}`, 4), 'pull ' + i);
      await t.sleep(500);
    }
    await t.shot('tmp-shots/milk-full.png');
    await t.ev(`__p.tap('emmer')`);
    ok(await until(`__p.toy('melk').held`, 5), 'the full pail in her hands');
    await t.sleep(1000);
    await t.shot('tmp-shots/milk-held.png');
    await put(21.0, -11.6);
    await t.ev(`__p.tap('bakker')`);
    ok(await until(`__p.toy('melk').given`, 12), 'the baker has the milk');
  }
  if (only === 'berries') {
    await put(10.0, -10.0, 2);
    await t.shot('tmp-shots/berry-shut.png');
    for (let i = 0; i < 4 && !(await toy('aardbeien')).open; i++) {
      await t.ev(`__p.tap('rolbaal')`);
      await until(`__p.toy('aardbeien').open`, 6);
    }
    ok((await toy('aardbeien')).open, 'the bale pushed off, the gate opens');
    await t.sleep(400);
    await t.shot('tmp-shots/berry-swing.png');
    ok(await until(`__p.toy('aardbeien').swing === 1`, 6), 'all the way');
    await t.sleep(700);
    // straight at the open gate: it is solid
    await put(8.7, -11.2, 1);
    await t.ev(`__p.walkTo(${10.1 + O[0]}, ${-11.2 + O[1]})`);
    let through = false;
    for (let i = 0; i < 20; i++) {
      const g = JSON.parse(await t.ev('JSON.stringify(__p.info().girl)'));
      if (Math.abs(g[0] - O[0] - 9.2) < 0.08 && g[1] - O[1] > -11.8 && g[1] - O[1] < -10.3) through = true;
      await t.sleep(150);
    }
    ok(!through, 'she walks round the open gate, not through it');
    for (let i = 0; i < 7; i++) {
      const b = await toy('aardbeien'),
        n = b.left.findIndex(l => l > 0);
      await t.ev(`__p.tap('aardbeiplant${n}')`);
      ok(await until(`__p.toy('aardbeien').picking`, 14), 'berry ' + (i + 1) + ' of plant ' + n);
      if (i < 2) {
        await t.sleep(700);
        await t.shot(`tmp-shots/berry-pick${i}.png`);
      }
      await until(`!__p.toy('aardbeien').picking`, 5);
    }
    const b = await toy('aardbeien');
    ok(b.held && b.n === 6, 'six in the basket on her arm, the seventh eaten: ' + JSON.stringify(b));
    await t.sleep(500);
    await t.shot('tmp-shots/berry-full.png');
    await put(21.0, -11.6);
    await t.ev(`__p.tap('bakker')`);
    ok(await until(`__p.toy('aardbeien').given`, 12), 'the baker has the strawberries');
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 4)));
}
