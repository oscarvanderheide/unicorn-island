// The swan gardens (game/zwanenmeer.js, docs/islands/kasteel-plan.md 2).
//   ONLY=look   pictures from the path and out of the boat, all round the lake
//   ONLY=sail   in by a tap, steered with taps on the water, gliding on, a bump, under the bridge, out at the island, and back
//   ONLY=droom | blad | lamp   each cygnet its own way: rings, the leaf pushed to a bank, the lantern towed to the tunnel; home
//   SERVE=8830 PORT=9430 ONLY=sail node cdp.mjs tests/t-paper-kasteel-meer.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765, only = process.env.ONLY || '', ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (x, s) => { for (let i = 0; i < s * 10; i++) { if (await t.ev(x)) return true; await t.sleep(100); } return false; };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test`); await until('!!window.__p', 20); await t.ev(`__p.storyPoint('The castle island: the arch is open')`); await t.sleep(2500); await until('!!window.__p', 20); await t.sleep(700);
  const pl = await t.ev(`__p.places('kasteel')`), [OX, OZ] = [pl.start[0] + 21.2, pl.start[1] - 9], B = () => t.ev(`__p.toy('zwaanboot')`), shot = n => t.shot(`tmp-shots/kk-${n}.png`);
  const put = async n => { const p = pl[n]; await t.ev(`__p.watch('excuse', 2); __p.placeAt(${p[0]}, ${p[1]}); __p.watch('cut')`); await t.sleep(1400); };
  // a finger on the water at (x, z) of the set
  const tap = async (x, z) => { const p = await t.ev(`__p.point(${x + OX}, 0.4, ${z + OZ})`); if (p[0] < 5 || p[0] > 745 || p[1] < 5 || p[1] > 308) return false; await t.click(...p); return true; };
  // sail towards (x, z), a tap at a time, as far as the picture reaches
  const sail = async (x, z, close = 1.4, secs = 24) => { for (let i = 0; i < secs; i++) { const b = await B(); const dx = x - b.x, dz = z - b.z, d = Math.hypot(dx, dz); if (d < close) return true; const k = Math.min(1, 2.6 / d); await tap(b.x + dx * k, b.z + dz * k); await t.sleep(700); } return false; };
  const board = async () => { await put('lake'); await t.ev(`__p.tap('zwaanboot')`); return until(`__p.toy('zwaanboot').mode === 'sail'`, 12); };
  if (!only || only === 'look') {
    await put('lobby'); await shot('meer-poort'); await put('lake'); await shot('meer-pad'); await put('grotto'); await shot('meer-grot'); await put('picnic'); await shot('meer-eiland');
    await board(); await t.sleep(900); await shot('boot-steiger');
    for (const [n, x, z, h] of [['riet', -2.2, 7.6, 3.9], ['zwanen', 0.8, 7.6, 0], ['brug', 5.2, 6.2, 0], ['tunnel', 12.2, 5.6, 1.4], ['oost', 12.4, 8.6, 0.6]]) { await t.ev(`__p.watch('excuse', 2); __p.toyDo('zwaanboot', 'set', { x: ${x}, z: ${z}, h: ${h} }); __p.watch('cut')`); await t.sleep(1300); await shot('boot-' + n); }
  }
  if (!only || only === 'sail') {
    ok(await board(), 'a tap on the boat: she walks to the jetty and steps in');
    const b0 = await B(); await tap(b0.x + 3, b0.z + 0.6); await t.sleep(1200); const b1 = await B(); ok(b1.x > b0.x + 0.6 && b1.v > 0.5, `a tap on the water: it goes there (${b0.x} to ${b1.x}, ${b1.v})`);
    await until(`__p.toy('zwaanboot').v < 1.3`, 5); const b2 = await B(); await t.sleep(900); const b3 = await B(); ok(Math.hypot(b3.x - b2.x, b3.z - b2.z) > 0.15, `and glides on (${b2.v} to ${b3.v})`);
    ok(await sail(5.6, 6.2, 0.6) && (await tap(8.8, 6.2), await until(`__p.toy('zwaanboot').x > 6.6`, 6), await shot('boot-onder'), await sail(8.6, 6.2, 0.8)), 'under the bridge to the east'); await shot('boot-door'); console.log('     ', JSON.stringify(await B()));
    ok(await sail(6.0, 6.2, 0.8), 'and back'); const p = await t.ev(`__p.point(${pl.picnic[0]}, 0.52, ${pl.picnic[1]})`); await t.click(...p); ok(await until(`__p.toy('zwaanboot').mode === null`, 16), 'a tap on the island: the boat goes to its jetty and lets her out'); const g = await t.ev('__p.info()'); ok(Math.abs(g.girl[2] - 0.5) < 0.1 && g.h !== null && !g.playing, `she stands on it (${JSON.stringify(g.girl)})`); await t.sleep(700); await shot('boot-eraf');
    ok(await t.ev(`__p.canReach(${pl.lake[0]}, ${pl.lake[1]})`), 'and can walk back over the bridge');
  }
  // (each part starts with the boat near the place: the way there is `sail`)
  const at = async o => { await t.ev(`__p.watch('excuse', 2); __p.toyDo('zwaanboot', 'set', ${JSON.stringify(o)}); __p.watch('cut')`); await t.sleep(900); };
  const kid = async i => (await B()).kids[i];
  if (!only || only === 'droom') {
    ok(await board(), 'in the boat'); ok(await sail(-2.0, 7.4, 1.2), 'by the reeds'); await t.sleep(900); await shot('kuiken-spiegel'); ok(await kid(0) === 'weg', 'sailing by quietly does not wake it');
    for (const type of ['keyDown', 'keyUp']) await t.send('Input.dispatchKeyEvent', { type, key: ' ', code: 'Space', windowsVirtualKeyCode: 32 });
    ok(await until(`__p.toy('zwaanboot').kids[0] !== 'weg'`, 6), 'rings over the mirror: the dreamer looks up, and comes'); await shot('kuiken-volgt'); await sail(0.6, 7.6, 0.7); ok(await until(`__p.toy('zwaanboot').kids[0] === 'thuis'`, 8), 'and it is home');
  }
  if (!only || only === 'blad') {
    ok(await board(), 'in the boat'); let b = await B(); await at({ x: b.pad[0] - 1.9, z: b.pad[1] - 0.3, h: 0 });
    for (let i = 0; i < 12 && (await kid(1)) === 'weg'; i++) { b = await B(); await sail(b.pad[0] + 0.5, b.pad[1], 0.5, 2); if (i === 1) await shot('kuiken-blad'); }
    ok(await kid(1) !== 'weg', `the leaf pushed to a bank: the castaway comes (${JSON.stringify((await B()).pad)})`); await sail(1.2, 7.4, 0.7); ok(await until(`__p.toy('zwaanboot').kids[1] === 'thuis'`, 10), 'and it is home');
  }
  if (!only || only === 'lamp') {
    ok(await board(), 'in the boat'); await at({ x: 10.2, z: 7.4, h: -0.4 }); let b = await B(); await tap(b.lantern[0], b.lantern[1]); ok(await until(`__p.toy('zwaanboot').towed`, 6), 'bump the lantern: its line hooks on');
    await sail(13.4, 7.0, 0.7, 6); await shot('kuiken-lamp'); await sail(12.6, 5.6, 0.5, 6); await sail(10.8, 5.7, 0.8, 6); ok(await until(`__p.toy('zwaanboot').lantern[2]`, 8), `the lantern in the tunnel (${JSON.stringify((await B()).lantern)})`); await t.sleep(1300); await shot('kuiken-tunnel');
    ok(await until(`__p.toy('zwaanboot').kids[2] !== 'weg'`, 9), 'light: the scared one comes out'); await t.ev(`__p.toyDo('zwaanboot', 'set', { found: [0, 1] })`); await at({ x: 3.6, z: 6.6, h: 3.4 }); await sail(1.4, 7.4, 0.7); ok(await until(`__p.toy('zwaanboot').kids.every(k => k === 'thuis')`, 24), `home, all three (${(await B()).kids})`); for (const n of [1, 2]) { await t.sleep(2600); await shot('kuiken-hart' + n); }
  }
}
