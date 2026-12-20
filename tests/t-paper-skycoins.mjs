// The giant's sky coins (Oscar, 2026-12-20: "add twice as many coins. but its bugged now that the coins reappear so its an
// infinite money glitch"): sixteen coins hang in the air on the way down under the hanky, and one caught is gone for good.
// Two tosses in a row, steering left and right: a coin caught on the first is not there on the second.
//   SERVE=8766 node cdp.mjs tests/t-paper-skycoins.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765;
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (expr, secs) => {
    for (let i = 0; i < secs * 20; i++) {
      if (await t.ev(expr)) return true;
      await t.sleep(50);
    }
    return false;
  };
  const clickOn = async name => {
    const [sx, sy] = await t.ev(`__p.screen('${name}')`);
    await t.click(sx, sy);
  };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?set=wei&test`);
  for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  await t.sleep(2500);
  await t.ev(`__p.gear({ bell: true })`);
  const p = await t.ev(`(() => { const f = __p.dbg.figures.find(f => f.name === 'reus'); return [f.x, f.z]; })()`);
  await t.ev(`__p.placeAt(${p[0] - 2.6}, ${p[1] + 2.4})`);
  await t.sleep(2600);
  await clickOn('reus'); // (his feet stand past the right edge of a phone lying down)
  ok(await until(`__p.toy('reus').awake && !__p.toy('reus').mode && !__p.info().playing`, 20), 'the bell wakes him');
  await t.sleep(1000);
  const count = () => t.ev(`(() => { const n = __p.dbg.figures.filter(f => /^reus-munt/.test(f.name)).length; return n; })()`);
  ok((await count()) === 16, 'sixteen sky coins (' + (await count()) + ')');
  let caughtBefore = 0;
  for (const [n, key, code] of [
    [1, 'ArrowLeft', 37],
    [2, 'ArrowRight', 39]
  ]) {
    console.log('     head at ' + JSON.stringify(await t.ev(`__p.screen('reuskop')`)));
    await clickOn('reuskop');
    ok(await until(`__p.toy('reus').fly === 'down'`, 15), `toss ${n}: the hanky opens`);
    for (let i = 0; i < 6; i++) {
      const k = i % 2 ? (key === 'ArrowLeft' ? ['ArrowRight', 39] : ['ArrowLeft', 37]) : [key, code];
      await t.send('Input.dispatchKeyEvent', { type: 'keyDown', key: k[0], code: k[0], windowsVirtualKeyCode: k[1] });
      await t.sleep(700);
      await t.send('Input.dispatchKeyEvent', { type: 'keyUp', key: k[0], code: k[0], windowsVirtualKeyCode: k[1] });
    }
    ok(await until(`!__p.toy('reus').fly`, 25), `toss ${n}: she lands`);
    await t.sleep(1500);
    const caught = (await t.ev(`__p.toy('reus')`)).caught;
    console.log(`     toss ${n}: caught ${caught - caughtBefore} (all together ${caught})`);
    caughtBefore = caught;
    await until(`!__p.toy('reus').mode`, 5);
    await t.sleep(500);
  }
  ok(caughtBefore <= 16, 'never more than the sixteen');
}
