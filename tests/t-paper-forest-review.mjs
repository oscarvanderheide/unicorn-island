// SERVE=<port> PORT=<cdp> node cdp.mjs tests/t-paper-forest-review.mjs
// Check the return bridge, wall controls and egg landing at phone width.
import assert from 'node:assert/strict';

export default async function (t) {
  const port = process.env.SERVE || 8765;
  const until = async (expr, secs) => {
    for (let k = 0; k < secs * 5; k++) {
      if (await t.ev(expr)) return true;
      await t.sleep(200);
    }
    return false;
  };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test`);
  await until('!!window.__p', 20);
  await t.ev(`__p.storyPoint('The forest awake: to the cave')`);
  await t.sleep(1500);
  await until('!!window.__p', 20);
  await t.sleep(2500);
  await t.shot('tmp-shots/cross.png');
  await t.ev("__p.tap('struik701')");
  const berry = "__p.toy('verstoppertje').berries[1][0]";
  await t.sleep(370);
  const falling = await t.ev(berry);
  await t.sleep(1100);
  const rolled = await t.ev(berry);
  assert(Math.hypot(rolled.at[0] - falling.at[0], rolled.at[1] - falling.at[1]) > 0.15);
  await t.shot('tmp-shots/berry.png');
  await t.ev(`__p.walkTo(...${JSON.stringify(rolled.at)})`);
  assert(await until(berry + '?.squash', 6), 'stepping on the berry squashes it');
  await t.ev("__p.walkTo(...__p.places('bos').crossing)");
  assert(await until("__p.toy('verstoppertje').prints.made===6", 5), 'six berry steps');
  await t.shot('tmp-shots/berry-prints.png');
  await t.sleep(4300);
  assert.equal(await t.ev("__p.toy('verstoppertje').prints.feet"), 0);
  const [bx, bz] = await t.ev("__p.toy('verstoppertje').bushes[1]");
  for (let i = 0; i < 7; i++) {
    await t.click(...(await t.ev(`__p.point(${bx},0.38,${bz})`)));
    await t.sleep(270);
    assert.equal(await t.ev("__p.toy('verstoppertje').berries[1].filter(Boolean).length"), i + 1);
  }
  await t.sleep(1400);
  const batch = await t.ev("__p.toy('verstoppertje').berries[1]");
  assert.equal(batch.filter(Boolean).length, 7);
  assert.equal(new Set(batch.map(b => b.at.join(','))).size, 7);
  await t.shot('tmp-shots/berries.png');
  await t.ev("__p.tap('lieveheersbeestje0')");
  await t.sleep(500);
  await t.shot('tmp-shots/bug.png');
  const pl = await t.ev("__p.places('bos')");
  await t.ev(`__p.placeAt(...${JSON.stringify(pl.start)})`);
  await t.sleep(2000);
  await t.shot('tmp-shots/return.png');
  const bridge = await t.ev(`__p.point(${pl.start[0] + 0.3},-0.12,${pl.start[1] + 1.85})`);
  assert(bridge[1] < 313, 'the planks are visible');
  await t.click(...bridge);
  assert(await until('__p.info().girl[1] > -12', 14), 'one tap returns to the village');
  await t.ev("__p.placeAt(...__p.places('bos').picnic)");
  await t.sleep(2400);
  await t.shot('tmp-shots/picnic.png');
  const bos = await t.ev(`__p.places('bos')`);
  await t.ev(`__p.placeAt(${bos.grot[0]}, ${bos.grot[1] + 0.9})`);
  await t.sleep(2400);
  await t.shot('tmp-shots/rock.png');
  await t.ev(`__p.walkTo(${bos.grot[0]}, ${bos.grot[1] - 0.7})`);
  assert(await until(`__p.info().set === 'hol'`, 6), 'into the cave by its mouth');
  await t.sleep(1500);
  await t.ev("__p.placeAt(...__p.places('hol').three)");
  await t.sleep(2400);
  await t.shot('tmp-shots/wheels.png');
  for (const i of [0, 0, 1, 1, 1, 2]) {
    const p = await t.ev(`__p.screen('schijf${i}')`);
    const n = await t.ev(`__p.toy('hol').turned[${i}]`);
    await t.click(...p);
    assert(await until(`__p.toy('hol').turned[${i}] !== ${n}`, 6), 'wheel ' + i);
    await t.sleep(650);
  }
  await until("__p.toy('hol').opened[2]", 12);
  await t.shot('tmp-shots/stream.png');
  assert(await t.ev("__p.toy('hol').opened[2]"));
  // Cross the running water between the last two wheels.
  const [x, z] = await t.ev("__p.places('hol').three");
  await t.ev(`__p.placeAt(${x - 1.6},${z - 1})`);
  await t.sleep(1000);
  await t.ev(`__p.walkTo(${x - 0.4},${z - 1})`);
  assert(await until(`Math.abs(__p.info().girl[0]-(${x - 0.4}))<0.15`, 4));
  await t.sleep(500);
  assert(await t.ev('__p.info().girl[2] >= 0.07'), 'feet on top of the water');
  await t.shot('tmp-shots/shoes.png');
  await t.ev("__p.placeAt(...__p.places('hol').nest)");
  await t.sleep(2600);
  await t.click(...(await t.ev("__p.screen('nest')")));
  assert(await until("__p.toy('hol').taking", 4));
  assert(await until("!__p.toy('hol').taking", 6));
  await t.sleep(650);
  assert.equal(await t.ev('__p.quest().stage'), 'ei');
  assert(
    await t.ev(
      "Math.hypot(__p.who().egg[0]-__p.places('hol').nest[0]-0.8,__p.who().egg[1]-__p.places('hol').nest[1]+0.9)>1"
    )
  );
  await t.shot('tmp-shots/landed.png');
  await t.ev("__p.toyDo('hol','openGate')");
  await t.ev("__p.placeAt(...__p.places('hol').two)");
  await t.sleep(2600);
  await t.shot('tmp-shots/plate.png');
}
