// The tumble bar with nothing but a finger, as on a phone: tapping on and on, beside her and on her, and a finger kept down.
//   node cdp.mjs tests/t-wei-bartaps.mjs
export default async function (t) {
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    bar = () => t.ev(`__p.toy('duikelrek')`),
    finger = (type, x = 0, y = 0) =>
      t.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }),
    tap = async (x, y) => (await finger('touchStart', x, y), await t.sleep(50), await finger('touchEnd')),
    begin = async () => {
      const [x, z] = await t.ev(`__p.places('wei').hill`);
      await t.ev(`__p.placeAt(${x}, ${z})`);
      await t.sleep(1500);
      await t.ev(`__p.tap('duikelrek')`);
      for (let i = 0; i < 80 && (await bar()).mode !== 'rol'; i++) await t.sleep(50);
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.send('Emulation.setTouchEmulationEnabled', { enabled: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?set=wei`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1000);
  for (const [name, x, y] of [
    ['beside her', 520, 200],
    ['on her', 270, 130]
  ]) {
    await begin();
    const was = await bar(),
      seen = [];
    let amp = 0,
      b;
    for (let i = 0; i < 90; i++) {
      await tap(x, y);
      await t.sleep(230);
      b = await bar();
      if (b.mode === 'vleermuis') amp = Math.max(amp, b.amp);
      const m = b.mode + (b.fast ? '!' : '');
      if (seen.at(-1) !== m) seen.push(m);
      if (!b.mode || b.mode === 'hoera') break;
    }
    ok(seen.includes('rol!') && seen.includes('vleermuis') && b.done.sprong > (was.done.sprong || 0), `tapping on ${name}: ${seen.join(' ')}, ${b.turns - was.turns} turns, swing ${amp}`);
    for (let i = 0; i < 40 && (await bar()).mode; i++) await t.sleep(100);
    await t.sleep(1500);
  }
  await begin();
  await finger('touchStart', 520, 200);
  const a = (await bar()).turns;
  await t.sleep(3500);
  const c = await bar();
  ok(c.mode === 'rol' && c.turns - a >= 4, `a finger kept down: ${c.turns - a} turns in 3.5 s`);
  await finger('touchEnd');
  for (let i = 0; i < 40 && (await bar()).mode !== 'rust'; i++) await t.sleep(100);
  ok((await bar()).mode === 'rust', 'let go: up on the bar again');
  // one tap at a time: a trick each, and she jumps off by herself after one tap in the bat
  await tap(520, 200);
  for (let i = 0; i < 40 && (await bar()).mode !== 'vleermuis'; i++) await t.sleep(100);
  ok((await bar()).mode === 'vleermuis', 'one tap: the bat');
  await t.sleep(2500);
  ok((await bar()).mode === 'vleermuis', 'left alone she goes on hanging');
  await tap(270, 130);
  for (let i = 0; i < 80 && (await bar()).mode; i++) await t.sleep(100);
  ok(!(await bar()).mode, 'one tap: she lets go');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 3)));
}
