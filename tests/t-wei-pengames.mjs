// The little ones of the pasture and her baby unicorn (pengames.js): she comes near, they meet, and play one game after
// another each time she comes back. Pictures: tmp-shots/pen-*.png. FROM=n starts with the n-th game, without the meeting
export default async function (t) {
  const base = process.env.SERVE ? `http://127.0.0.1:${process.env.SERVE}/game/` : t.base,
    O = [44.15, 1.53];
  let bad = 0;
  const ok = (v, what) => (console.log(v ? 'ok  ' : 'FAIL', what), v || bad++),
    st = () => t.ev(`__p.toy('weispel')`),
    until = async (js, s = 20) => {
      for (const end = Date.now() + s * 1000; Date.now() < end; await t.sleep(80)) if ((await t.ev(js)) === true) return true;
      return false;
    },
    ready = async () => {
      for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
      await t.sleep(1200);
    },
    shot = n => t.shot(`tmp-shots/pen-${n}.png`),
    put = (x, z) => t.ev(`__p.watch('excuse', 3); __p.placeAt(${x + O[0]}, ${z + O[1]})`);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`${base}?test`);
  await ready();
  await t.ev(`__p.storyPoint('The unicorn is out (she can ride her)')`);
  await t.sleep(1500);
  await ready();
  const from = process.env.FROM;
  if (from) await t.ev(`__p.gear({ penFriends: true }); __p.toyDo('weispel', 'next', ${+from}); 1`);
  await put(31.6, -0.6);
  ok(await until(`__p.toy('weispel').mode === 'in'`, 15), 'near the pen it begins ' + JSON.stringify(await st()));
  await t.sleep(250);
  await shot('0in');
  if (!from) {
    ok(await until(`__p.toy('weispel').t > 101.2`, 15), 'nose to nose');
    await shot('1nose');
    await until(`__p.toy('weispel').t > 105.6`, 15);
    await shot('2friends');
  }
  const times = { tag: [4.5, 9, 14], leap: [2.6, 3.6, 6, 9], song: [5, 9, 12] };
  for (let i = +from || 0; i < 3; i++) {
    ok(await until(`__p.toy('weispel').mode === 'play'`, 25), 'they play');
    const g = (await st()).game;
    for (const at of times[g]) {
      await until(`(q => q.mode !== 'play' || q.t > ${at})(__p.toy('weispel'))`, 30);
      await shot(`${g}-${at}`);
    }
    ok(await until(`__p.toy('weispel').mode !== 'play'`, 30), g + ' is over ' + JSON.stringify(await st()));
    ok(await until(`__p.toy('weispel').mode === null`, 20), 'and she comes back');
    if (process.env.ONE) break;
    await put(24, 2);
    await t.sleep(1500);
    await put(31.6, -0.6);
  }
  const i = await t.ev('__p.info()');
  ok(Math.hypot(i.uni[0] - i.girl[0], i.uni[1] - i.girl[1]) < 6, 'the unicorn is with her');
  console.log(bad ? bad + ' FAILED' : 'all ok');
}
