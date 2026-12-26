// The donkey's foal (foal.js): what it does at a tap, and its games with the baby unicorn. Pictures: tmp-shots/foal-*.png
//   ONLY=tap|play node cdp.mjs tests/t-wei-foal.mjs      GAME=0..2 only that game, without the meeting; TO=n: n games
export default async function (t) {
  const base = process.env.SERVE ? `http://127.0.0.1:${process.env.SERVE}/game/` : t.base,
    only = process.env.ONLY,
    one = process.env.GAME,
    F = `__p.toy('ezelveulen')`,
    D = `__p.toy('ezeltje')`;
  let bad = 0;
  const ok = (v, what) => (console.log(v ? 'ok  ' : 'FAIL', what), v || bad++),
    clock = async () => +(await t.ev('__p.clock()')) || 0,
    st = async () => JSON.stringify(await t.ev(F)) + ' ' + JSON.stringify(await t.ev(D)),
    until = async (js, s = 20) => {
      // (by the game's own clock: a busy Mac plays slower than a second a second)
      const end = (await clock()) + s;
      for (const stop = Date.now() + s * 5000; Date.now() < stop && (await clock()) < end; await t.sleep(60)) if ((await t.ev(js)) === true) return true;
      return false;
    },
    ready = async () => {
      for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
      await t.sleep(1200);
    },
    shot = n => t.shot(`tmp-shots/foal-${n}.png`),
    put = (x, z) => t.ev(`__p.watch('excuse', 3); __p.placeAt(${x + 44.15}, ${z + 1.53})`);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`${base}?test${only === 'tap' ? '&set=wei' : ''}`);
  await ready();
  if (only !== 'play') {
    if (only !== 'tap') await t.go(`${base}?test&set=wei`), await ready();
    await t.ev(`__p.toyDo('ezelveulen', 'alone'); 1`);
    await put(13.6, 9.2);
    await t.sleep(1500);
    await shot('0');
    for (const [n, at] of [['kick', [1.3, 2.2]], ['zoom', [1.5, 2.4]], ['drink', [2.5]]]) {
      await t.ev(`__p.tap('ezelveulen')`);
      ok(await until(`${F}.mode === '${n}'`, 6), n + ' ' + (await st()));
      for (const s of at) {
        await until(`${F}.t > ${s} || ${F}.mode !== '${n}'`, 10);
        await shot(`${n}-${s}`);
      }
      ok(await until(`${F}.mode === null`, 25), 'and back ' + (await st()));
    }
  }
  if (only !== 'tap') {
    await t.ev(`__p.storyPoint('The unicorn is out (she can ride her)')`);
    await t.sleep(1500);
    await ready();
    if (one) await t.ev(`__p.gear({ foalFriend: true }); __p.toyDo('ezelveulen', 'next', ${+one}); 1`);
    for (let i = +one || 0; i < (+process.env.TO || 3); i++) {
      await put(13.6, 9.2);
      ok(await until(`${F}.mode === 'hello' || ${F}.mode === 'play'`, 15), 'they begin ' + (await st()));
      if (!one && i === 0) {
        await until(`${F}.pose === 'sniff2'`, 15);
        await shot('hello1');
        await until(`${F}.shown === 6`, 15);
        await shot('hello2');
        await until(`${F}.mode === 'play'`, 15);
      }
      const g = (await t.ev(F)).game;
      // (a picture at each new pose, and every two seconds)
      let last = '', n = 0, when = 0;
      for (const end = Date.now() + 25000; Date.now() < end; await t.sleep(120)) {
        const s = await t.ev(F);
        if (s.mode !== 'play') break;
        const key = [s.shown > 10 && s.shown < 13 ? 11 : s.shown, String(s.pose).replace(/\d/, '')].join();
        if ((key !== last || Date.now() - when > 900) && n < 14) {
          last = key;
          when = Date.now();
          await shot(`${g}-${n++}`);
        }
      }
      ok(await until(`${F}.mode === null && ${D}.mode === null && ${D}.home`, 40), g + ' is over ' + (await st()));
      if (one) break;
      await put(34, 9);
      await t.sleep(1500);
    }
    const i = await t.ev('__p.info()');
    ok(Math.hypot(i.uni[0] - i.girl[0], i.uni[1] - i.girl[1]) < 14, 'the unicorn is with her');
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /Uncaught|EXC|TypeError/i.test(l)).slice(0, 5)));
  console.log(bad ? bad + ' FAILED' : 'all ok');
}
