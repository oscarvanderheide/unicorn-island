// The broken bridge to the beach: how it looks from both sides, and (ONLY=first) the baby's idea the first time she comes
// there, by itself or ridden (RIDE=1), and that it does not come a second time.   node cdp.mjs tests/t-strand-bridge.mjs
export default async function (t) {
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    only = process.env.ONLY || '',
    toy = () => t.ev(`__p.toy('kloof')`);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  await t.ev(`__p.storyPoint('The gap in the beach bridge: the baby leaps it')`);
  await t.sleep(2500);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  await t.sleep(3000);
  const p = await t.ev(`__p.places('strand')`);
  if (!only || only === 'look') {
    await t.shot('tmp-shots/br-north.png');
    await t.ev(`__p.placeAt(${p.lip[0]}, ${p.lip[1]})`);
    await t.sleep(3000);
    await t.shot('tmp-shots/br-south.png');
  }
  if (only === 'first') {
    const until = async (e, secs) => {
      for (let i = 0; i < secs * 10; i++) {
        if (await t.ev(e)) return true;
        await t.sleep(100);
      }
      return false;
    };
    if (process.env.RIDE) await t.ev('__p.mount()');
    await t.sleep(600);
    const key = type => t.send('Input.dispatchKeyEvent', { type, key: 'ArrowDown', code: 'ArrowDown' });
    await key('keyDown');
    ok(await until(`!!__p.toy('kloof').idea`, 12), 'near the hole the baby has its idea');
    await key('keyUp');
    // (a picture some seconds into each part of it)
    for (const [beat, after] of [
      ['peer', 0.5],
      ['peer', 0.9],
      ['idea', 1.4],
      ['idea', 0.9],
      ['ask', 0.7],
      ['reverse', 0.8],
      ['leap', 0.45],
      ['glad', 0.4]
    ]) {
      if (!(await until(`__p.toy('kloof').idea === '${beat}'`, 12))) ok(false, 'it comes to ' + beat);
      await t.sleep(after * 1000);
      await t.shot(`tmp-shots/br-${beat}-${after}.png`);
    }
    ok(await until(`__p.toy('kloof').crossings === 1 && !__p.toy('kloof').busy`, 10), 'she is over, without a tap');
    await t.sleep(1500);
    await t.shot('tmp-shots/br-over.png');
    const i = await t.ev('__p.info()');
    ok(i.girl[1] > p.lip[1] - 1.2 && (await t.ev('__p.gear().sawLeap')), 'on the far side, and it is kept: ' + i.girl);
    // the second time it is the short leap
    await t.ev(`__p.placeAt(${p.north[0]}, ${p.north[1] + 1})`);
    await t.sleep(1500);
    await key('keyDown');
    let again = false;
    for (let k = 0; k < 80 && (await toy()).crossings < 2; k++) {
      again ||= !!(await toy()).idea;
      await t.sleep(100);
    }
    await key('keyUp');
    ok((await toy()).crossings === 2 && !again, 'the second time she just leaps');
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 3)));
}
