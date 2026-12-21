// The meadow's way in (docs/islands/wei-v2-plan.md): the first time with the egg she arrives in the corn, the lamb is lost
// in it and its mother calls at the shut gate in the hedge, at the far side of the ewe's patch. She finds the lamb (it
// follows her), brings it to its mother, the ewe butts the gate open and the two trot up into their pasture; through the
// gate the farm opens up, and on past it the valley.
//   SERVE=<port> PORT=<cdp> node cdp.mjs tests/t-paper-farm.mjs        (SOFT=1 in a cloud container)
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';

export default async function (t) {
  mkdirSync('tmp-shots', { recursive: true });
  const port = process.env.SERVE || 8765,
    O = [44.15, 1.53]; // (the meadow's set measure + O = the world's)
  const wait = async (expr, secs = 20) => {
    for (let k = 0; k < secs * 5; k++) {
      if (await t.ev(expr)) return true;
      await t.sleep(200);
    }
    return false;
  };
  const walk = async (x, z, secs = 40) => {
    await t.ev(`__p.walkTo(${x + O[0]}, ${z + O[1]})`);
    return wait(`(()=>{const g=__p.info().girl; return Math.hypot(g[0]-${x + O[0]}, g[1]-${z + O[1]}) < 0.6})()`, secs);
  };
  const put = async (x, z, secs = 3) => {
    await t.ev(`__p.watch('excuse', 2)`);
    await t.ev(`__p.placeAt(${x + O[0]}, ${z + O[1]})`);
    await t.sleep(secs * 1000);
  };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test`);
  await wait('!!window.__p', 20);
  await t.ev(`__p.storyPoint('The meadow: the egg to the nest on the hill')`);
  await t.sleep(1500);
  await wait('!!window.__p', 20);
  await wait("__p.info().set === 'wei'", 20);
  await t.sleep(4000);
  let ewe = await t.ev("__p.toy('ooi')"),
    lamb = await t.ev("__p.toy('lamzoek')");
  console.log('ewe', JSON.stringify(ewe), 'lamb', JSON.stringify(lamb), 'shot', (await t.ev('__p.info()')).shot);
  assert.equal(ewe.phase, 'wait', 'the ewe waits at the gate');
  assert.ok(ewe.shut, 'the gate is shut the first time');
  assert.ok(lamb.lost, 'the lamb is lost in the corn');
  await t.shot('tmp-shots/farm-1-arrive.png');
  // walk through the unbroken rows
  assert.ok(await walk(-8.1, 2.2, 40), 'through the corn');
  await t.sleep(2500);
  console.log('in the corn: shot', (await t.ev('__p.info()')).shot);
  await t.shot('tmp-shots/farm-2-corn.png');
  // the farm cannot be reached while the gate is shut
  assert.ok(!(await t.ev(`__p.canReach(${12.0 + O[0]}, ${0.0 + O[1]})`)), 'the farm is shut off while the ewe waits');
  // to the lamb (a long walk through the corn: put her near, slow software drawing in a cloud container walks at a crawl)
  const [lx, lz] = lamb.at;
  await put(lx - 1.4, lz + 0.6, 1);
  await walk(lx - 0.8, lz + 0.4, 20);
  await t.sleep(2500);
  await t.shot('tmp-shots/farm-3-lamb.png');
  const pt = await t.ev(`__p.point(${lx + O[0]}, 0.35, ${lz + O[1]})`);
  if (pt) await t.click(pt[0], pt[1]);
  let found = await wait("!__p.toy('lamzoek').lost", 4);
  if (!found) {
    await t.ev(`__p.tap('lam')`);
    found = await wait("!__p.toy('lamzoek').lost", 4);
  }
  assert.ok(found, 'the lamb is found');
  // out of the corn into the ewe's patch, the lamb beside her
  await put(5.0, 0.5, 2);
  await t.ev("__p.toyDo('ooi', 'bring')");
  await t.sleep(800);
  await t.shot('tmp-shots/farm-4-patch.png');
  assert.ok(await wait("__p.toy('ooi').phase !== 'wait'", 30), 'the lamb comes to its mother');
  assert.ok(await wait("__p.toy('ooi').phase === 'butt'", 30), 'she goes to butt the gate');
  await t.sleep(2500);
  await t.shot('tmp-shots/farm-5-butt.png');
  assert.ok(await wait("__p.toy('ooi').phase === 'home'", 90), 'the two go up into their pasture');
  ewe = await t.ev("__p.toy('ooi')");
  console.log('ewe home', JSON.stringify(ewe));
  assert.ok(!ewe.shut, 'the gate is open');
  assert.ok(await t.ev(`__p.canReach(${12.0 + O[0]}, ${0.0 + O[1]})`), 'the farm can be reached now');
  assert.ok(await walk(10.4, 0.2, 90), 'through the gate onto the farm');
  await t.sleep(3000);
  console.log('on the farm: shot', (await t.ev('__p.info()')).shot);
  await t.shot('tmp-shots/farm-6-farm.png');
  // on east: into the valley
  await put(31.6, -0.5, 1);
  assert.ok(await walk(34.4, -0.4, 60), 'into the valley');
  await t.sleep(3000);
  console.log('in the valley: shot', (await t.ev('__p.info()')).shot);
  await t.shot('tmp-shots/farm-7-valley.png');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 3)));
}
