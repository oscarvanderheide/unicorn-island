// The poles along the village's two long bridges are solid: she pushes along the north bridge hugging each edge, both ways,
// from the grass to the forest and back, and never comes within a pole or gets stuck; and she taps across.
//   SERVE=8852 PORT=9452 node cdp.mjs tests/t-paper-bridgepoles.mjs   (WAY=east: the meadow's bridge, the first stretch; RUN=0..3: one of the runs)
export default async function (t) {
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    at = () => t.ev('(i => [i.girl ? i.girl[0] : i.x, i.girl ? i.girl[1] : i.z])(__p.info())');
  const key = (type, k) => t.send('Input.dispatchKeyEvent', { type, key: k, code: k });
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?set=dorp`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1500);
  console.log(JSON.stringify(await t.ev('__p.info()')).slice(0, 300));
  const east = process.env.WAY === 'east',
    mid = east ? 4.08 : 10.2,
    runs = east ? [['ArrowRight', 'ArrowDown', 13, 1], ['ArrowRight', 'ArrowUp', 13, 1]] : [['ArrowUp', 'ArrowRight', -8, -1], ['ArrowUp', 'ArrowLeft', -8, -1], ['ArrowDown', 'ArrowRight', -21, 1], ['ArrowDown', 'ArrowLeft', -21, 1]];
  // (the poles are the only solids of this size on the bridge: S.solid in set-dorp.js)
  const poles = (await t.ev(`__p.solids('dorp')`)).filter(o => o.r === 0.06);
  ok(poles.length > 10, poles.length + ' poles');
  for (const [go, side, from, dir] of process.env.RUN ? [runs[+process.env.RUN]] : runs) {
    // (she sets out half a step off the middle, to the side she will hug: straight at the first pole)
    const lean = side === 'ArrowRight' || side === 'ArrowDown' ? 0.45 : -0.45;
    await t.ev(east ? `__p.placeAt(${from}, ${mid + lean})` : `__p.placeAt(${mid + lean}, ${from})`);
    await t.sleep(1500);
    await key('keyDown', go);
    let far = from,
      near = 9;
    for (let i = 0; i < 22; i++) {
      if (i === 9) await key('keyDown', side);
      await t.sleep(200);
      if (i === 15) await t.shot(`tmp-shots/poles-${go}-${side}.png`);
      const p = await at(),
        along = east ? p[0] : p[1];
      far = along;
      near = Math.min(near, ...poles.map(o => Math.hypot(o.x - p[0], o.z - p[1])));
    }
    await key('keyUp', side);
    await key('keyUp', go);
    ok((far - from) * dir > (east ? 2.5 : 5), `${go} with ${side}: she gets along (from ${from} to ${far.toFixed(2)})`);
    ok(near > 0.22, `and never walks through a pole (nearest ${near.toFixed(2)})`);
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /Uncaught|SyntaxError/i.test(l)).slice(0, 3)));
}
