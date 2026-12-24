// The lane of sleeping pines behind the harpist's glade (game/boslane.js): a few real taps, on trees or anywhere up the
// picture, take her through it, and no pair stands up before she is close. She stops halfway and what stands stays up over a
// reload; turning back her sister goes home; the rest stands up as she goes on; at the end her sister waits by the beech.
//   SERVE=<port> PORT=<cdp> node cdp.mjs tests/t-paper-lane.mjs
import assert from 'node:assert/strict';

export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const until = async (e, secs) => {
      for (let i = 0; i < secs * 5; i++) {
        if (await t.ev(e)) return true;
        await t.sleep(200);
      }
      return false;
    },
    up = async () => (await t.ev("__p.toy('boswakker')")).lane.pairs.map(q => (q === 'asleep' ? 0 : 1)).join('');
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  assert(await until('!!window.__p', 20));
  await t.ev(`__p.storyPoint('The lane of sleeping trees')`);
  await t.sleep(1500);
  assert(await until("!!window.__p && !!__p.toy('boswakker')", 20));
  await t.sleep(1500);
  const pl = await t.ev(`__p.places('bos')`);
  assert.equal(await up(), '0'.repeat(13), 'all of them sleep, the first pair too');
  await t.ev(`__p.walkTo(5.7, -35.9)`);
  await t.sleep(6000);
  const half = await up();
  assert(half[0] === '1' && half[12] === '0', 'halfway: some stand ' + half);
  assert((await t.ev("__p.toy('boswakker')")).lane.sister, 'her sister walks along');
  await t.ev('location.reload()');
  await t.sleep(1500);
  assert(await until("!!window.__p && !!__p.toy('boswakker')", 20));
  await t.sleep(2000);
  const kept = await up();
  assert(kept[0] === '1' && kept[12] === '0', 'after a reload the same stand ' + kept);
  // back into the glade: her sister goes home
  await t.ev(`__p.walkTo(${pl.start})`);
  await t.sleep(9000);
  assert(!(await t.ev("__p.toy('boswakker')")).lane.sister, 'back in the glade her sister is not left on the lane');
  await t.ev(`__p.placeAt(${pl.lane})`);
  await t.sleep(2500);
  // real taps, at the picture's upper half, left, middle and right in turn, wherever that lands: a tree, the grass, the sky
  let taps = 0;
  const girl = async () => (await t.ev('__p.info()')).girl;
  // (until she is out on the clearing: from there a tap up there leads on to the cave)
  for (; taps < 14 && (await girl())[1] > -39.5; taps++) {
    await t.click([375, 250, 470, 330][taps % 4], [110, 90, 130, 60][taps % 4]);
    await t.sleep(300);
    if (process.env.PICTURES) await t.shot(`tmp-shots/lt-${String(taps).padStart(2, '0')}.png`);
    await until('!__p.info().girl.walking && !__p.info().target', 4);
    await t.sleep(700);
    console.log('tap', taps + 1, JSON.stringify((await girl()).slice(0, 2)), await up());
  }
  assert(taps <= 7, taps + ' taps through the lane');
  assert.equal(await up(), '1'.repeat(13), 'no way round the sleepers');
  await t.ev(`__p.walkTo(${pl.crossing})`);
  assert(await until("__p.toy('verstoppertje').mode === 'again'", 40), 'at the end her sister runs ahead to the beech');
  await until("!__p.info().girl.walking", 8);
  await t.sleep(5000);
  assert.equal(await up(), '1'.repeat(13), 'all of them stand');
  await t.shot('tmp-shots/lane-beech.png');
  await t.ev("__p.tap('beuk')");
  assert(await until("__p.toy('verstoppertje').mode === 'count'", 10), 'and a tap on the beech starts hide and seek');
  console.log('ok lane');
}
