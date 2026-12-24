// The forest clearing's seven berry plants (game/crossing.js): a tap drops a berry, every berry lands where she can step on
// it, and her footsteps take its colour; and a round of hide and seek behind each of the pines.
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
  const { plants, hides } = await state();
  assert.equal(plants.length, 7);
  if (process.env.ONLY !== 'hide') {
  for (let v = 0; v < 7; v++) for (let i = 0; i < 9; i++) await t.ev(`__p.tap('bes${v}-${i}')`);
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
  await t.ev(`__p.placeAt(${plants[2][0] + 0.3},${plants[2][1] - 1.6})`);
  await t.sleep(1500);
  await step(2);
  assert.equal((await state()).juice, 2);
  await step(5);
  assert.equal((await state()).juice, 3, 'yellow and blue make green');
  await t.ev(`__p.walkTo(${x - 0.4},${z + 0.6})`);
  await t.sleep(1500);
  await t.shot('tmp-shots/berries-green.png');
  }
  // hide and seek, until every pine had its turn (eight rounds at most)
  if (process.env.ONLY === 'berries') return;
  const seen = new Set();
  for (let round = 0; round < 8 && seen.size < hides.length; round++) {
    await t.ev("__p.tap('beuk')");
    assert(await until(`${toy}.mode === 'seek'`, 25), 'she seeks');
    const at = (await state()).at,
      first = !seen.has(at);
    seen.add(at);
    await t.ev(`__p.toyDo('verstoppertje','look',${(at + 1) % hides.length})`);
    await t.sleep(3000);
    if (first) await t.shot(`tmp-shots/hide-${at}-wrong.png`);
    assert.equal((await state()).mode, 'seek', 'the wrong pine: she seeks on');
    const [hx, hz] = hides[at];
    await t.ev(`__p.placeAt(${hx + (hx < x ? 1.6 : -1.6)},${hz + 1.1})`);
    await t.sleep(1900);
    if (first) await t.shot(`tmp-shots/hide-${at}-still.png`);
    if (first && (await until(`${toy}.peeking`, 6))) {
      await t.sleep(420);
      await t.shot(`tmp-shots/hide-${at}-peek.png`);
    }
    await t.ev(`__p.toyDo('verstoppertje','look',${at})`);
    assert(await until(`${toy}.mode === 'found'`, 8), 'found behind pine ' + at);
    await t.sleep(500);
    if (first) await t.shot(`tmp-shots/hide-${at}-found.png`);
    assert(await until(`${toy}.mode === 'again'`, 8), 'again');
    await t.sleep(1800);
  }
  console.log('hid behind', [...seen].join(), 'of', hides.length, JSON.stringify(hides));
}
