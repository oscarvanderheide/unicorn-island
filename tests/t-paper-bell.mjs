// The giant's bell (Oscar, 2026-12-01): found in the cave behind the waterfall, it wakes the sleeping giant, who throws her
// into the sky; she floats down under his hanky.   SERVE=8766 node cdp.mjs tests/t-paper-bell.mjs   ONLY=cave|giant
export default async function (t) {
  const port = process.env.SERVE || 8765, only = process.env.ONLY || '', fs = await import('node:fs'); fs.mkdirSync('tmp-shots', { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const LAND = { width: 750, height: 313, deviceScaleFactor: 2, mobile: true };
  const until = async (expr, secs) => { for (let i = 0; i < secs * 20; i++) { const v = await t.ev(expr); if (typeof v === 'string' && v.startsWith('ERR')) { console.log('FAIL the page threw: ' + v); return false; } if (v) return true; await t.sleep(50); } return false; };
  const clickOn = async name => { const [sx, sy] = await t.ev(`__p.screen('${name}')`); await t.click(sx, sy); };
  const open = async set => { await t.send('Emulation.setDeviceMetricsOverride', LAND); await t.go(`http://127.0.0.1:${port}/paper/?set=${set}`); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500); await t.sleep(2500); };
  const errs = () => t.logs.filter(l => /error|Uncaught/i.test(l) && !/favicon/.test(l)).slice(0, 3);

  if (!only || only === 'cave') {
    await open('wei');
    ok(!(await t.ev(`__p.gear().bell`)), 'no bell at the start');
    const w = await t.ev(`__p.places('wei')`);
    await t.ev(`__p.placeAt(${w.pool[0] - .6}, ${w.pool[1] + 1.4})`); await t.sleep(2200);
    await t.ev(`__p.walkTo(${w.fall[0]}, ${w.fall[1] - .75})`);
    ok(await until(`__p.info().set === 'grot'`, 14), 'under the waterfall: in the cave'); await t.sleep(2500);
    ok(await t.ev(`__p.toy('bel').here`), 'the bell hangs in its hollow'); await t.shot('tmp-shots/bell-0-cave-land.png');
    await clickOn('bel');
    ok(await until(`__p.toy('bel').film`, 8), 'a tap on the bell: it floats down to her'); await t.sleep(1900); await t.shot('tmp-shots/bell-1-fanfare-land.png');
    ok(await until(`__p.gear().bell`, 8), 'and it is hers'); await t.sleep(500);
    ok(await t.ev(`!!document.querySelector('#coins img.bel')`), 'the bell shows in her row'); await t.shot('tmp-shots/bell-2-row-land.png');
  }
  if (!only || only === 'giant') {
    if (only) { await open('wei'); await t.ev(`__p.gear({ bell: true })`); }
    const g = await t.ev(`(() => { const f = __p.dbg.figures.find(f => f.name === 'reus'); return [f.x, f.z]; })()`);
    await t.ev(`__p.placeAt(${g[0] - 2.6}, ${g[1] + 1.8})`); await t.sleep(2600);
    await clickOn('reusoor');
    ok(await until(`__p.toy('reus').mode === 'wake'`, 6), 'a tap on his head with the bell: she rings it'); await t.sleep(900); await t.shot('tmp-shots/bell-3-ring-land.png');
    await t.sleep(1900); await t.shot('tmp-shots/bell-4-yawn-land.png');
    ok(await until(`__p.toy('reus').awake`, 6), 'he wakes up'); await t.sleep(800); await t.shot('tmp-shots/bell-5-awake-land.png');
    ok(await until(`!__p.toy('reus').mode && !__p.info().playing`, 6), 'the film ends');
    await clickOn('reusoor');
    ok(await until(`__p.toy('reus').fly === 'lift'`, 8), 'awake, a tap on his head: he scoops her up'); await t.sleep(1300); await t.shot('tmp-shots/bell-6-hand-land.png');
    ok(await until(`__p.toy('reus').fly === 'up'`, 5), 'and throws her'); await t.sleep(900); await t.shot('tmp-shots/bell-7-up-land.png');
    ok(await until(`__p.toy('reus').fly === 'down'`, 5), 'the hanky opens at the top'); await t.sleep(300);
    console.log('     top: ' + (await t.ev(`__p.toy('reus').lift`)).toFixed(1)); await t.sleep(600); await t.shot('tmp-shots/bell-8-chute-land.png');
    { const x0 = (await t.ev(`__p.info().girl`))[0];
      await t.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowLeft', code: 'ArrowLeft', windowsVirtualKeyCode: 37 }); await t.sleep(1500);
      await t.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowLeft', code: 'ArrowLeft', windowsVirtualKeyCode: 37 });
      ok((await t.ev(`__p.info().girl`))[0] < x0 - 1, 'a push to the left steers her left under the hanky'); }
    await t.sleep(2500); await t.shot('tmp-shots/bell-9-low-land.png');
    ok(await until(`!__p.toy('reus').fly`, 16), 'she lands'); await t.sleep(400);
    const inf = await t.ev(`__p.info()`); ok(!inf.playing && Math.abs(inf.lift) < 0.01, 'down on the grass, hers again'); await t.shot('tmp-shots/bell-10-landed-land.png');
    console.log('     stars sung: ' + (await t.ev(`__p.toy('reus').caught`)));
    ok(await until(`!__p.toy('reus').mode`, 4), 'he has laughed');
    await t.ev(`__p.placeAt(${g[0] - 0.6}, ${g[1] + 1.6})`); await t.sleep(1200);
    await clickOn('reusbuik'); ok(await until(`__p.toy('reus').jumps >= 3`, 8), 'awake, a tap on his belly: she bounces, higher each time');
    await t.sleep(300); await t.shot('tmp-shots/bell-11-bounce-land.png');
    ok(await until(`__p.toy('reus').mode === 'laugh'`, 8) && (await t.ev(`__p.toy('reus').awake`)), 'and he laughs, still awake');
  }
  const e = errs(); ok(!e.length, 'no errors' + (e.length ? ': ' + e.join(' | ') : ''));
}
