// The fair's swing ride: by taps onto it, pushed to flat out, a twirl, and out again by themselves. ONLY=ride,white,calm,off
// (node cdp.mjs tests/t-fair-swings.mjs). It goes where the ride stands, wherever that is.
const W = 750,
  H = 313;
export default async t => {
  const js = async e => JSON.parse(await t.ev(`JSON.stringify(${e})`)),
    only = (process.env.ONLY || 'ride').split(','),
    state = () => js(`__p.toy('zweefmolen')`);
  let bad = 0;
  const ok = (c, s) => {
      if (!c) bad++;
      console.log((c ? 'ok   ' : 'FAIL ') + s);
      return c;
    },
    shot = n => t.shot('tmp-shots/swings-' + n + '.png'),
    until = async (f, secs) => {
      for (let i = 0; i < secs * 4; i++) {
        if (await f()) return true;
        await t.sleep(250);
      }
      return false;
    },
    tap = async (x, y, z) => {
      const s = await js(`__p.screenOf(${x}, ${y}, ${z})`);
      if (s[0] < 0 || s[1] < 0 || s[0] > W || s[1] > H) return ok(false, `a tap outside the picture: ${s}`);
      await t.click(...s);
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: +(process.env.DPR || 1), mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  for (let i = 0; i < 80 && !(await t.ev('!!(window.__p && __p.info)').catch(() => false)); i++) await t.sleep(250);
  await t.sleep(1500);
  await t.ev(`__p.story('${only.includes('white') ? 'The fair: through the great doors, all white' : 'The fair: the star is hers, the sea is open'}')`);
  await t.sleep(3000);
  const [X, Z] = (await state()).at;
  await t.ev(`__p.placeAt(${X + 1.4}, ${Z + 3.6})`);
  await t.sleep(2500);
  await shot('0-waits');
  if (only.includes('white')) {
    await tap(X, 0.15, Z + 1.9);
    await t.sleep(700);
    await shot('white');
    console.log('     ', JSON.stringify(await state()));
    ok(await until(async () => (await state()).mode === 'still', 30), 'it comes to rest by itself');
  } else {
    // (a tap on the guinea pig: its chair round its own strings)
    await tap(X - 1.55, 1.05, Z - 0.7);
    await t.sleep(350);
    await shot('0-twirl');
    const spun = (await state()).twist;
    await t.sleep(1500);
    ok(spun > 1 && !(await state()).riding, `a tap on who sits in it only twirls that chair (${spun})`);
    await tap(X, 0.15, Z + 1.9);
    ok(await until(async () => (await state()).riding, 10), 'she goes to it');
    await t.sleep(500);
    await shot('1-hop');
    ok(await until(async () => (await state()).mode === 'go', 10), 'it sets off');
    await t.sleep(700);
    await shot('2-slow');
    if (only.includes('calm')) {
      const t0 = Date.now();
      ok(await until(async () => !(await state()).riding, 60), `out again by herself, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    } else {
      for (let k = 1; k <= 7; k++) {
        await t.click(60, 200);
        await t.sleep(430);
        if (k % 2) await shot('3-push-' + k);
      }
      const s = await state();
      console.log('     ', JSON.stringify(s));
      ok(s.w > 1.9 && s.out > 1, 'flat out');
      for (let k = 0; k < 4; k++) {
        await t.sleep(260);
        await shot('4-fast-' + k);
      }
      const g = (await js('__p.info()')).girl;
      const h = await js(`__p.screenOf(${g[0]}, ${(await state()).her + 0.5}, ${g[1]})`);
      if (only.includes('off')) await t.click(...h);
      ok(await until(async () => (await state()).mode === 'stop', 30), 'it slows down');
      await t.sleep(1200);
      await shot('5-slows');
      ok(await until(async () => !(await state()).riding, 60), 'out again');
    }
    await t.sleep(500);
    await shot('6-out');
    console.log('     ', JSON.stringify(await state()), JSON.stringify((await js('__p.info()')).girl));
  }
  console.log(bad ? bad + ' FAILED' : 'all well');
};
