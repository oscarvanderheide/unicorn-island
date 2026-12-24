// Tap each bear on the square. A second bear invites the whole family.
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8803}/game/?test`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1200);
  await t.ev(`__p.story('Candy island: the town, the doors open')`);
  await t.ev(`__p.speed(${process.env.SPEED || 2})`);
  await t.sleep(3000);
  let fails = 0;
  const ok = (c, what) => {
    console.log((c ? 'ok   ' : 'FAIL ') + what);
    if (!c) fails++;
  };
  const waitFor = async (js, secs) => {
    for (let i = 0; i < secs * 4; i++) {
      if (await t.ev(js)) return true;
      await t.sleep(250);
    }
    return false;
  };
  const st = () => t.ev("__p.toy('koek')");
  for (const [turn, i] of [0, 1, 2, 3, 0].entries()) {
    // (two of them stand by the party table, the others by the ladder: from where she sees the ones she taps)
    if (i === 2 || turn === 4) {
      await t.ev(`__p.placeAt(...__p.places('regenboog').${i === 2 ? 'table' : 'shop'})`);
      await t.sleep(2500);
    }
    const s = await st();
    await t.click(...s.family[i]);
    ok(await waitFor(`__p.toy('koek').huggingBear === ${i}`, 10), 'hug bear ' + i);
    await t.sleep(400);
    if (turn === 4) {
      await t.click(...(await st()).family[1]);
      ok(await waitFor("__p.toy('koek').huggingBear === 'all'", 3), 'the others join');
      await t.sleep(350);
    }
    await t.shot(`tmp-shots/hug-${turn}.png`);
    ok(await waitFor("!__p.toy('koek').hugging && !__p.info().playing", 8), 'free to walk again');
  }
  ok((await st()).hugs === 5, 'five hugs');
  console.log(fails ? `${fails} failed` : 'all good');
}
