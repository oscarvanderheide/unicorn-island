// The tidy gnomes at the forest's landing glade (tidygnomes.js): she runs through their heap three times; they rake it
// back, put up a fence, one lies on top and flies up; then they jump in themselves, and it starts again.
export default async function (t) {
  const T = "__p.toy('opruimkabouters')",
    st = () => t.ev(T),
    until = async (what, s) => {
      for (let i = 0; i < s * 10; i++) {
        if (await t.ev(what)) return true;
        await t.sleep(100);
      }
      return false;
    },
    ok = (yes, what) => console.log(yes ? 'ok  ' : 'FAIL', what);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?set=bos`);
  await until(`!!window.__p && !!${T}`, 20);
  await t.sleep(1000);
  const [x, z] = (await st()).heap;
  await t.ev(`__p.placeAt(${x + 2.6}, ${z + 0.3})`);
  await t.sleep(2000);
  await t.shot('tmp-shots/tidy-0.png');
  for (const n of [1, 2, 3]) {
    const side = n % 2 ? -1 : 1;
    await t.ev(`__p.walkTo(${x + side * 2.7}, ${z + 0.5})`);
    ok(await until(`${T}.runs === ${n}`, 6), `run ${n}: they notice`);
    await t.sleep(n === 3 ? 450 : 500);
    await t.shot(`tmp-shots/tidy-${n}-panic.png`);
    ok(await until(`${T}.mode === 'rake'`, 6), 'they rake');
    if (n === 1) await t.sleep(500), await t.shot('tmp-shots/tidy-1-rake.png');
    const since = Date.now();
    if (n < 3) {
      ok(await until(`${T}.mode === 'proud' && ${T}.fence >= 3`, 20), 'neat again, with a fence');
      console.log('raked in', ((Date.now() - since) / 1000).toFixed(1), 's');
      if (n === 2) ok((await st()).does[2] === 'top', 'and the smallest on top');
      await t.shot(`tmp-shots/tidy-${n}-guard.png`);
    }
    console.log(JSON.stringify(await st()));
  }
  ok(await until(`${T}.mode === 'lie'`, 25), 'they jump in themselves');
  await t.sleep(1500);
  await t.shot('tmp-shots/tidy-4-jump.png');
  ok(await until(`${T}.mode === 'proud' && ${T}.level === 0`, 22), 'raked once more, and it starts again');
  console.log(JSON.stringify(await st()), t.logs.filter(l => /rror/.test(l)).join('\n'));
}
