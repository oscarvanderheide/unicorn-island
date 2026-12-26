// Meadow feeding, landmarks and boarding the balloon at phone size.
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
  await put(26.4, -1.3);
  await t.shot('tmp-shots/road.png');
  await t.ev("__p.tap('melkfles')");
  await t.sleep(3300);
  assert.ok(await wait("__p.toy('fles').held"), 'picked up milk');
  await t.ev("__p.tap('kalf')");
  assert.ok(await wait("__p.toy('fles').drinking"), 'drinking');
  await t.sleep(850);
  await t.shot('tmp-shots/drink.png');
  await t.sleep(2600);
  assert.ok(await wait("__p.toy('fles').drunk === 1 && __p.toy('fles').held"), 'fed calf, and she has the milk still');
  await t.ev("__p.tap('melkfles')");
  assert.ok(await wait("__p.toy('fles').home"), 'returned milk');
  for (const [name, x, z] of [
    ['mud', 23, 5],
    ['pen', 14, 5],
    ['jump', 17, 8],
    ['brook', 33, 3],
    ['pool', 46, -2],
    ['secret', 49, -10],
    ['behind', 53, -13]
  ]) {
    await put(x, z);
    await t.shot('tmp-shots/' + name + '.png');
  }
  await put(14.4, 9.6);
  await t.ev("__p.tap('ballon')");
  assert.ok(await wait("__p.toy('ballon').mode === 'up'"), 'boarded');
  await t.shot('tmp-shots/board.png');
}
