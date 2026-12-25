// The forest clearing's seven berry plants (game/crossing.js): a tap drops a berry, every berry lands where she can step on
// it, and her footsteps take its colour.
import assert from 'node:assert/strict';

export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go('http://127.0.0.1:' + (process.env.SERVE || 8765) + '/game/?set=bos&test');
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  const toy = "__p.toy('verstoppertje')",
    state = () => t.ev(toy),
    until = async (e, secs) => {
      for (let i = 0; i < secs * 5; i++) {
        if (await t.ev(e)) return true;
        await t.sleep(200);
      }
      return false;
    };
  const [x, z] = await t.ev("__p.places('bos').crossing");
  await t.ev(`__p.placeAt(${x},${z})`);
  await t.sleep(2300);
  await t.shot('tmp-shots/berries-clearing.png');
  const { plants } = await state();
  assert.equal(plants.length, 7);
  for (const v of [0, 1, 2, 4, 5, 6]) for (let i = 0; i < 9; i++) await t.ev(`__p.tap('bes${v}-${i}')`);
  await t.sleep(1600);
  await t.shot('tmp-shots/berries-dropped.png');
  for (const [v, fruit] of (await state()).berries.entries())
    for (const [i, b] of fruit.entries()) {
      assert(b, `berry ${v}-${i} fell`);
      if (!(await t.ev(`__p.canReach(${b.at})`))) console.log('OUT OF REACH', v, i, b.at);
    }
  // yellow, then blue while her shoes are still wet: green
  const step = async v => {
    if (!(await t.ev(`${toy}.berries[${v}].some(Boolean)`))) await t.ev(`__p.tap('besplant${v}')`);
    await t.sleep(1400);
    const { at } = (await state()).berries[v].find(b => b && !b.squash);
    await t.ev(`__p.walkTo(${at})`);
    assert(await until(`${toy}.berries[${v}].some(b => b?.squash)`, 8), 'she steps on a berry of plant ' + v);
  };
  await t.sleep(23000);
  await t.ev(`__p.placeAt(${plants[2][0] + 0.9},${plants[2][1] + 1.9})`);
  await t.sleep(1500);
  await step(2);
  assert.equal((await state()).juice, 2);
  await step(5);
  assert.equal((await state()).juice, 3, 'yellow and blue make green');
  await t.ev(`__p.walkTo(${x - 0.4},${z + 0.6})`);
  await t.sleep(1500);
  await t.shot('tmp-shots/berries-green.png');
}
