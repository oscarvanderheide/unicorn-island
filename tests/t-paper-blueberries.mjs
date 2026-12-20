import assert from 'node:assert/strict';

export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go('http://127.0.0.1:' + (process.env.SERVE || 8765) + '/game/?set=bos&test');
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  const toy = "__p.toy('verstoppertje')";
  const [x, z] = await t.ev(toy + '.bushes[2]');
  await t.ev('__p.placeAt(' + [x - 1.82, z + 1.53] + ')');
  await t.sleep(2300);
  await t.shot('tmp-shots/glade.png');
  for (let i = 0; i < 7; i++) await t.ev("__p.tap('struik702')");
  await t.sleep(1800);
  await t.shot('tmp-shots/rolled.png');
  const fruit = await t.ev(toy + '.berries[2]');
  assert.equal(fruit.filter(Boolean).length, 7);
  for (const { at } of fruit) {
    assert(await t.ev('__p.dbg.free(' + at + ',0)'), 'clear grass at ' + at);
    assert(await t.ev('__p.canReach(' + at + ')'), 'reachable ' + at);
  }
  for (const [i, { at }] of fruit.entries()) {
    if (!(await t.ev(toy + '.berries[2][' + i + ']?.squash'))) {
      await t.ev('__p.walkTo(' + at + ')');
      for (let j = 0; j < 20 && !(await t.ev(toy + '.berries[2][' + i + ']?.squash')); j++) await t.sleep(100);
      assert(await t.ev(toy + '.berries[2][' + i + ']?.squash'), 'walk to berry ' + i);
    }
  }
  console.log('All seven berries reached');
}
