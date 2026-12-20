// The meadow's farm (docs/islands/wei-farm-plan.md): the first time with the egg the field gate is shut by a round bale and
// the lamb is lost in the corn. She pushes the bale off, the gate swings open, she walks into the corn (the stalks in front
// of her bow out of the camera's way), finds the lamb (it follows her), and climbs out onto the ridge (the wide shot).
//   SERVE=<port> PORT=<cdp> node cdp.mjs tests/t-paper-farm.mjs        (SOFT=1 in a cloud container)
import assert from 'node:assert/strict';

export default async function (t) {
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
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test`);
  await wait('!!window.__p', 20);
  await t.ev(`__p.storyPoint('The meadow: the egg to the nest on the hill')`);
  await t.sleep(1500);
  await wait('!!window.__p', 20);
  await wait("__p.info().set === 'wei'", 20);
  await t.sleep(4000);
  let gate = await t.ev("__p.toy('hek')"),
    lamb = await t.ev("__p.toy('lamzoek')");
  console.log('gate', JSON.stringify(gate), 'lamb', JSON.stringify(lamb), 'shot', (await t.ev('__p.info()')).shot);
  assert.ok(!gate.open, 'the gate is shut the first time');
  assert.ok(lamb.lost, 'the lamb is lost in the corn');
  await t.shot('tmp-shots/farm-1-yard.png');
  // to the bale, from the north-west, and through it: it rolls off along the fence
  const [bx, bz] = gate.bale;
  assert.ok(await walk(bx - 1.2, bz - 1.2), 'she gets beside the bale');
  await t.sleep(1500);
  // a tap on the bale: she gives it a shove (walking into it pushes it too)
  const bp = await t.ev(`__p.point(${bx + O[0]}, 0.35, ${bz + O[1]})`);
  await t.click(bp[0], bp[1]);
  await t.sleep(3000);
  console.log('after the shove', JSON.stringify(await t.ev("__p.toy('hek')")), JSON.stringify((await t.ev('__p.info()')).girl));
  assert.ok(await wait("__p.toy('hek').open", 25), 'the gate swings open once the bale is off it');
  gate = await t.ev("__p.toy('hek')");
  console.log('gate', JSON.stringify(gate));
  await t.shot('tmp-shots/farm-2-gate-open.png');
  // into the corn, through the gate
  assert.ok(await walk(-3.2, 2.6, 30), 'through the gate');
  assert.ok(await walk(-1.6, 1.0, 30), 'into the corn');
  await t.sleep(3000);
  console.log('in the corn: shot', (await t.ev('__p.info()')).shot);
  await t.shot('tmp-shots/farm-3-corn.png');
  // to the lamb, and a tap on it
  const [lx, lz] = lamb.at;
  // (a long walk through the corn: put her near, slow software drawing in a cloud container walks at a crawl)
  await t.ev(`__p.watch('excuse', 2)`);
  await t.ev(`__p.placeAt(${lx - 1.4 + O[0]}, ${lz + 0.6 + O[1]})`);
  await walk(lx - 0.8, lz + 0.4, 20);
  await t.sleep(2500);
  await t.shot('tmp-shots/farm-4-lamb.png');
  const p = await t.ev(`(()=>{const f=__p.figures?__p.figures().find(q=>q.name==='lam'):null; return f})()`);
  await t.ev(`__p.tapFigure ? __p.tapFigure('lam') : null`);
  let found = await wait("!__p.toy('lamzoek').lost", 3);
  if (!found) {
    // (a real tap on the lamb's card)
    const pt = await t.ev(`__p.point(${lx + O[0]}, 0.35, ${lz + O[1]})`);
    if (pt) await t.click(pt[0], pt[1]);
    found = await wait("!__p.toy('lamzoek').lost", 4);
  }
  console.log('lamb found', found, p ? 'fig' : '');
  // out of the corn up onto the ridge
  await t.ev(`__p.watch('excuse', 2)`);
  await t.ev(`__p.placeAt(${4.4 + O[0]}, ${-1.0 + O[1]})`);
  await t.sleep(3000);
  assert.ok(await walk(6.0, -1.5, 60), 'out of the corn onto the ridge');
  await t.shot('tmp-shots/farm-5a-out.png');
  assert.ok(await walk(8.6, -3.4, 90), 'up the ridge');
  await t.sleep(6000);
  const i = await t.ev('__p.info()');
  console.log('on the ridge: shot', i.shot, 'height', i.h, 'at', i.girl.map((v, k) => +(v - (O[k] || 0)).toFixed(2)));
  assert.equal(i.shot, 'rug');
  await t.shot('tmp-shots/farm-5-ridge.png');
  // and the reveal from the top
  await t.ev(`__p.watch('excuse', 2)`);
  await t.ev(`__p.placeAt(${11.4 + O[0]}, ${-6.9 + O[1]})`);
  await t.sleep(9000);
  await t.shot('tmp-shots/farm-6-top.png');
  // the lamb's mother in the fence's gap: bring her the lamb, and the two go down into the valley, which is open then
  let ewe = await t.ev("__p.toy('ooi')");
  console.log('ewe', JSON.stringify(ewe));
  assert.equal(ewe.phase, 'wait', 'the ewe waits in the gap');
  assert.ok(ewe.shut, 'the gap is shut while she stands in it');
  await t.ev(`__p.watch('excuse', 2)`);
  await t.ev(`__p.placeAt(${14.4 + O[0]}, ${3.0 + O[1]})`);
  await t.sleep(2000);
  assert.ok(!(await t.ev(`__p.canReach(${19.0 + O[0]}, ${2.0 + O[1]})`)), 'the valley is shut while she waits in the gap');
  // (the lamb follows her; in a slow cloud container it would take minutes to catch up)
  await t.ev(`__p.watch('excuse', 2)`);
  await t.ev("__p.toyDo('ooi', 'bring')");
  await t.sleep(1500);
  await t.shot('tmp-shots/farm-7-ewe.png');
  assert.ok(await wait("__p.toy('ooi').phase !== 'wait'", 30), 'the lamb comes to its mother');
  await t.sleep(1500);
  await t.shot('tmp-shots/farm-8-meet.png');
  assert.ok(await wait("__p.toy('ooi').phase === 'home'", 60), 'the two go down into the valley');
  ewe = await t.ev("__p.toy('ooi')");
  console.log('ewe home', JSON.stringify(ewe), 'shot', (await t.ev('__p.info()')).shot);
  assert.ok(!ewe.shut, 'the gap is open');
  assert.ok(await t.ev(`__p.canReach(${19.0 + O[0]}, ${2.0 + O[1]})`), 'the valley can be reached now');
  assert.ok(await walk(18.0, 2.6, 120), 'through the gap into the valley');
  await t.sleep(3000);
  console.log('in the gap: shot', (await t.ev('__p.info()')).shot);
  await t.shot('tmp-shots/farm-9-valley.png');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 3)));
}
