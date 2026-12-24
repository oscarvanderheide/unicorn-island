// Hide and seek in the forest's clearing (game/crossing.js): a round in every place, or in those of AT=0,3,7. While she
// counts, nobody sees her sister go into her place; the wrong place leaves her seeking; her place gives its sign after ten
// seconds; and she is found there. SWAP=1: the other girl counts.
//   AT=<places> node cdp.mjs tests/t-paper-hide.mjs
import assert from 'node:assert/strict';

export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go('http://127.0.0.1:' + (process.env.SERVE || 8765) + '/game/?set=bos&test');
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  const toy = "__p.toy('verstoppertje')",
    state = () => t.ev(toy),
    until = async (e, secs) => {
      for (let i = 0; i < secs * 8; i++) {
        if (await t.ev(e)) return true;
        await t.sleep(125);
      }
      return false;
    };
  if (process.env.SWAP) {
    await t.ev('void __p.swap()');
    await t.sleep(1500);
  }
  const [x, z] = await t.ev("__p.places('bos').crossing"),
    { kinds, hides } = await state(),
    all = process.env.AT ? process.env.AT.split(',').map(Number) : kinds.map((_, i) => i);
  await t.ev(`__p.placeAt(${x},${z})`);
  await t.sleep(1500);
  for (const at of all) {
    const pic = n => t.shot(`tmp-shots/hs-${at}-${kinds[at]}-${n}.png`),
      where = `in place ${at}, ${kinds[at]}`;
    await t.ev(`__p.toyDo('verstoppertje','next',${at})`);
    await t.ev("__p.tap('beuk')");
    assert(await until(`${toy}.mode === 'count'`, 12), 'she counts');
    await t.sleep(700);
    await pic('1count');
    // from the moment she is in her place until the picture opens
    assert(await until(`${toy}.gone`, 10), 'her sister is off ' + where);
    await t.sleep(250);
    await pic('2close');
    let peeped = 0;
    while ((await state()).mode === 'count') {
      if (kinds[at] !== 'heap' && (await state()).seen) peeped++;
      await t.sleep(60);
    }
    if (peeped) console.log('IN THE PICTURE while counting', where, peeped);
    await t.sleep(1300);
    await pic('3open');
    const wrong = kinds.findIndex((k, i) => k !== kinds[at] && k !== 'heap' && i > at % 4);
    await t.ev(`__p.toyDo('verstoppertje','look',${wrong})`);
    await t.sleep(2300);
    if (process.env.WRONG !== '0') await pic(`4wrong-${kinds[wrong]}`);
    assert.equal((await state()).mode, 'seek', 'not there: she seeks on, ' + where);
    await t.ev(`__p.placeAt(${x},${z})`);
    assert(await until(`${toy}.peeking`, 8), 'a sign ' + where);
    await t.sleep(160);
    await pic('5sign');
    await t.ev(`__p.toyDo('verstoppertje','look',${at})`);
    assert(await until(`${toy}.mode === 'found'`, 8), 'found ' + where);
    await t.sleep(250);
    await pic('6found');
    assert(await until(`${toy}.mode === 'again'`, 8), 'again');
    await t.sleep(700);
    console.log('ok   ' + where, JSON.stringify(hides[at]));
  }
}
