// The night in the shed (shednight.js), from its story points in the book. ONLY=look (the film bars on the last stones, the first
// look at the mountain), storm (up the first wall, and the storm on its ledge), top (up to the nest in the rain: the egg does not go in, and down again), nest (the same
// after the storm: it goes in), back (the way back to the shed on foot, a reload on the way), night (the shed and the morning). Pictures: tmp-shots/storm-*.png
export default async function (t) {
  const only = process.env.ONLY || 'storm',
    base = process.env.SERVE ? `http://127.0.0.1:${process.env.SERVE}/game/` : t.base;
  let bad = 0;
  const ok = (v, what) => (console.log(v ? 'ok  ' : 'FAIL', what), v || bad++),
    st = () => t.ev(`__p.toy('onweer')`),
    until = async (js, s = 20) => {
      for (const end = Date.now() + s * 1000; Date.now() < end; await t.sleep(120))
        if ((await t.ev(js)) === true) return true;
      return false;
    },
    ready = async () => {
      for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
      await t.sleep(1500);
    },
    shot = n => t.shot(`tmp-shots/storm-${n}.png`),
    film = async (name, times) => {
      for (const at of times) {
        await until(`(q => !q.film || q.t >= ${at})(__p.toy('onweer'))`, 60);
        await shot(`${name}-${String(at).padStart(4, '0')}`);
      }
      return until(`!__p.toy('onweer').film`, 40);
    },
    at = async (x, z) => t.ev(`__p.walkTo(${x + 44.15}, ${z + 1.53})`);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`${base}?test`);
  await ready();
  const point = {
    look: 'The mountain: the first look at it',
    storm: 'The mountain: the storm comes up on the first ledge',
    top: 'The storm: the lamb leads them to the shed',
    nest: 'The mountain: the egg up to the nest on the top',
    back: 'The storm: the lamb leads them to the shed',
    night: 'The storm: the lamb leads them to the shed'
  }[only];
  await t.ev(`__p.storyPoint(${JSON.stringify(point)})`);
  await t.sleep(1500);
  await ready();
  if (only === 'look') {
    await t.ev(`__p.placeAt(${46 + 44.15}, ${0 + 1.53})`);
    await t.sleep(2500);
    await at(57.4, -1.2);
    // (the bars, bit by bit, while she walks)
    for (const x of [48.6, 50.2, 51.6, 53.2]) {
      await until(`__p.info().girl[0] > ${x + 44.15}`, 15);
      console.log(
        x,
        await t.ev(
          `JSON.stringify([+(__p.info().girl[0] - 44.15).toFixed(1), !!__p.info().playing, document.querySelector('#bars i').style.transform])`
        )
      );
      await shot('l' + x);
    }
    ok(await until(`__p.toy('onweer').film === 'berg'`, 20), 'past the waterfall the look at the mountain');
    ok(await film('m', [1, 2.4, 3.4, 4.6, 6, 8.4, 11, 13]), 'the film ends');
    await t.sleep(2500);
    await shot('m-after');
    ok((await st()).storm === 'seen' && (await t.ev('__p.info().eve')) < 0.1, 'and it is still day, and dry');
  }
  if (only === 'storm') {
    await t.sleep(1500);
    await t.ev(`__p.tap('klimwand1')`);
    ok(await until(`__p.info().girl[2] > 3 && !__p.info().playing`, 25), 'up the first wall, dry');
    await t.sleep(600);
    ok(!(await st()).film, 'and nothing yet');
    await at(57.6, -7.6);
    ok(await until(`__p.toy('onweer').film === 'onweer'`, 15), 'on her way over the ledge the storm begins');
    ok(await film('a', [0.6, 2.2, 4, 6, 8.5, 12.4, 13.8, 15.5, 17.5, 21.8]), 'the film ends');
    await t.sleep(1500);
    await shot('a-after');
    ok((await st()).storm === 'dark', 'and it stays dark');
  }
  if (only === 'top') {
    await t.ev(`__p.watch('excuse', 3); __p.placeAt(${56.2 + 44.15}, ${-2.6 + 1.53})`);
    await t.sleep(2000);
    await t.ev(`__p.tap('klimwand4')`);
    ok(
      await until(`__p.info().girl[2] > __p.toy("nest").nestAt[1] - 0.4 && !__p.info().playing`, 60),
      'up on the top in the rain ' + (await t.ev('__p.info().girl'))
    );
    await t.sleep(2500);
    await shot('t1top');
    await t.ev(`__p.tap('nest')`);
    ok(await until(`__p.info().pose === 'koud'`, 12), 'at the nest she shivers');
    await t.sleep(400);
    await shot('t2nest');
    await t.sleep(1500);
    ok(!(await t.ev(`__p.toy('nest').inNest`)), 'the egg stays with her');
    ok((await st()).storm === 'dark', 'it is still the storm');
    await t.ev(`__p.tap('klimwand1')`);
    ok(await until(`__p.info().girl[2] < 0.5 && !__p.info().playing`, 60), 'down again');
    await t.sleep(700);
    await shot('t2foot');
    await at(50, -0.4);
    ok(await until(`__p.toy('onweer').lamS > 6`, 20), 'and the lamb goes on ahead ' + JSON.stringify(await st()));
    await shot('t3down');
    return;
  }
  if (only === 'nest') {
    await t.ev(`__p.tap('nest')`);
    ok(await until(`__p.toy('nest').inNest`, 15), 'after the storm the egg goes into the nest');
    return;
  }
  if (only === 'back') {
    await t.ev(`__p.watch('excuse', 3); __p.placeAt(${56.2 + 44.15}, ${-2.6 + 1.53})`);
    await t.sleep(2500);
    let n = 0;
    for (const [x, z] of [
      [52, -0.5],
      [47, 0],
      [41, 0],
      [36.4, 0.1],
      [32, -1.4]
    ]) {
      await at(x, z);
      await until(`Math.abs(__p.info().girl[0] - ${x + 44.15}) < 0.7`, 14);
      await shot('b2walk' + n++);
      if (n === 3) {
        await t.sleep(4500);
        await t.ev('location.reload()');
        await t.sleep(1500);
        await ready();
        ok((await st()).storm === 'dark' && (await st()).out, 'opened again: still dark, the lamb with her');
        await shot('b3reload');
      }
    }
  }
  if (only === 'back' || only === 'night') {
    await at(34, -6.9);
    ok(
      await until(`__p.toy('onweer').film === 'schuurnacht'`, 25),
      'at the doors the night begins ' + JSON.stringify(await st())
    );
    if (only === 'night') {
      ok(await film('c', [15, 27.8, 36.5, 41.6, 43.9, 48.4, 52.5]), 'the film ends');
      ok((await st()).storm === 'done', 'the storm is over');
      await t.sleep(6000);
      await shot('d-after');
    }
  }
  console.log(bad ? bad + ' FAILED' : 'all ok');
}
