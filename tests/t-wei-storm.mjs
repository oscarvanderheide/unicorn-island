// The night in the shed (shednight.js), from its story points in the book. ONLY=storm (the film of the mountain and the storm, and back through the waterfall, picture by picture),
// top (up to the nest in the rain: the egg does not go in, and down again), nest (the same
// after the storm: it goes in), back (the way back to the shed on foot, a reload on the way), night (the shed and the morning). Pictures: tmp-shots/storm-*.png
import { film as strip } from './film.mjs';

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
  await t.send('Emulation.setDeviceMetricsOverride', {
    ...(process.env.UP ? { width: 390, height: 760 } : { width: 750, height: 313 }),
    deviceScaleFactor: 2,
    mobile: true
  });
  await t.go(`${base}?test`);
  await ready();
  const point = {
    storm: 'The mountain: the first look at it, and the storm',
    top: 'The storm: the lamb leads them to the shed',
    nest: 'The mountain: the egg up to the nest on the top',
    back: 'The storm: the lamb leads them to the shed',
    night: 'The storm: the lamb leads them to the shed'
  }[only];
  await t.ev(`__p.storyPoint(${JSON.stringify(point)})`);
  await t.sleep(1500);
  await ready();
  if (only === 'storm') {
    await t.ev(`__p.placeAt(${48 + 44.15}, ${0 + 1.53})`);
    await t.sleep(2500);
    ok((await t.ev(`__p.info().girl[0]`)) < 100, 'on the last stones');
    await at(57.4, -1.2);
    ok(await until(`__p.toy('onweer').film === 'berg'`, 20), 'past the waterfall the film begins');
    ok(await film('m', [6.8, 13.5, 20.4, 23.4, 26.5, 32, 34, 40, 41.6, 47, 52.8]), 'the film ends');
    await t.sleep(1200);
    await shot('m-after');
    // and straight back through the waterfall, picture by picture: the lamb and her sister ahead
    await t.ev(`__p.speed(1)`);
    await at(47.4, 0);
    const r = await strip(t, {
      every: 0.1,
      n: 56,
      crop: process.env.UP ? [0, 130, 390, 500] : [150, 0, 450, 313],
      cols: 8,
      scale: 0.8
    });
    await r.save(`tmp-shots/storm-fall${process.env.UP ? '-up' : ''}.jpg`);
    ok((await st()).storm === 'dark' && (await st()).out, 'it stays dark, and the lamb is with her');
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
      ok(await film('c', [31.5, 33, 34.5, 36.5, 42.8, 48.2, 54]), 'the film ends');
      ok((await st()).storm === 'done', 'the storm is over');
      await t.sleep(6000);
      await shot('d-after');
    }
  }
  console.log(bad ? bad + ' FAILED' : 'all ok');
}
