// The traffic island (Oscar, 2026-12-05): drive her car round, wait at the lights and the train, ride the boards.
//   SERVE=8828 PORT=9428 node cdp.mjs tests/t-paper-verkeer.mjs      ONLY=look|drive|board|wait
export default async function (t) {
  const port = process.env.SERVE || 8765,
    only = process.env.ONLY || '',
    fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (cond, secs) => {
    for (let i = 0; i < secs * 5; i++) {
      if (await t.ev(cond)) return true;
      await t.sleep(200);
    }
    return false;
  };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/paper/?set=verkeer&test`);
  for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  await t.sleep(3000);
  const P = await t.ev(`__p.places('verkeer')`);
  const errs = await t.ev(`(window.__errors || []).slice(0, 5)`);
  if (errs && errs.length) console.log('     errors:', JSON.stringify(errs));
  if (!only || only === 'look') {
    for (const k of ['start', 'kruispunt', 'straat', 'station', 'vijver', 'noord', 'oost', 'west']) {
      await t.ev(`__p.placeAt(${P[k].join(',')})`);
      await t.sleep(1800);
      await t.shot(`tmp-shots/verkeer-place-${k}.png`);
    }
  }
  if (!only || only === 'drive') {
    await t.ev(`__p.placeAt(${P.start.join(',')})`);
    await t.sleep(1200);
    await t.ev(`__p.tap('auto')`);
    ok(await until(`__p.toy('auto').mode === 'drive'`, 12), 'a tap on her car: she gets in and drives');
    await t.shot('tmp-shots/verkeer-drive-01-in.png');
    // a tap on the far east of the main street: the car drives there by the roads
    await t.ev(`__p.toyDo('auto', 'east')`);
    for (let i = 0; i < 14; i++) {
      await t.sleep(2000);
      const s = await t.ev(`__p.toy('auto')`);
      console.log('     ', s.seg, s.from, '->', s.to, 'v', s.v.toFixed(2), 'waiting', s.waiting, 'route', s.route);
      if (i % 3 === 1) await t.shot(`tmp-shots/verkeer-drive-${String(i).padStart(2, '0')}.png`);
      if (!s.route && s.v < 0.05 && i > 2) break;
    }
    const s = await t.ev(`__p.toy('auto')`);
    ok(Math.hypot(s.x - (P.oost[0] - 5.3), s.z - P.oost[1] - 0.5) < 3, 'got there: ' + s.x.toFixed(1) + ', ' + s.z.toFixed(1));
    // out
    await t.ev(`__p.toyDo('auto', 'out')`);
    ok(await until(`!__p.toy('auto').playing`, 10), 'a tap on her: she parks and gets out (' + JSON.stringify(await t.ev(`__p.toy('auto').mode`)) + ')');
    await t.shot('tmp-shots/verkeer-drive-out.png');
  }
  if (!only || only === 'wait') {
    for (let i = 0; i < 6; i++) {
      await t.sleep(3000);
      const v = await t.ev(`__p.toy('verkeer')`);
      const tr = await t.ev(`__p.toy('trein')`);
      console.log('     ', v.cars.map(c => c.name + ':' + c.v.toFixed(1) + (c.waiting ? '(' + c.waiting + ')' : '')).join(' '), 'train shut', tr.shut.join(','));
    }
    const tr = await t.ev(`__p.toy('trein')`);
    await t.ev(`__p.placeAt(${tr.crossings[0][0] - 1.5}, ${tr.crossings[0][1] + 3})`);
    await t.sleep(8000);
    await t.shot('tmp-shots/verkeer-crossing.png');
  }
  if (!only || only === 'board') {
    await t.ev(`__p.placeAt(${P.rek.join(',')})`);
    await t.sleep(1200);
    await t.ev(`__p.tap('step')`);
    await t.sleep(3000);
    ok((await t.ev(`__p.toy('verkeer').riding`)) === 'step', 'on the scooter');
    await t.shot('tmp-shots/verkeer-board.png');
    // ride east along the bike path with the arrow key held, then off
    await t.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 });
    await t.sleep(2500);
    await t.shot('tmp-shots/verkeer-board-ride.png');
    await t.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 });
    const g0 = await t.ev(`__p.info().girl`);
    ok(g0[0] > P.rek[0] + 4, 'rode east: ' + g0[0].toFixed(1));
    await t.sleep(1500);
    await t.ev(`__p.toyDo('verkeer', 'off')`);
    ok(await until(`!__p.toy('verkeer').riding`, 5), 'off the scooter');
    await t.shot('tmp-shots/verkeer-board-off.png');
  }
}
