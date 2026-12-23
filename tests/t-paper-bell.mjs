// The giant's bell (Oscar, 2026-12-01): in the chest in the cave behind the flowers on the mountain; it wakes the sleeping giant, who stands
// up, throws her into the sky (she floats down under his hanky) and stomps.   SERVE=8766 node cdp.mjs tests/t-paper-bell.mjs   ONLY=cave|giant
export default async function (t) {
  const port = process.env.SERVE || 8765, only = process.env.ONLY || '', fs = await import('node:fs'); fs.mkdirSync('tmp-shots', { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const LAND = { width: 750, height: 313, deviceScaleFactor: 2, mobile: true };
  const until = async (expr, secs) => { for (let i = 0; i < secs * 20; i++) { const v = await t.ev(expr); if (typeof v === 'string' && v.startsWith('ERR')) { console.log('FAIL the page threw: ' + v); return false; } if (v) return true; await t.sleep(50); } return false; };
  const clickOn = async name => { const [sx, sy] = await t.ev(`__p.screen('${name}')`); await t.click(sx, sy); };
  const open = async set => { await t.send('Emulation.setDeviceMetricsOverride', LAND); await t.go(`http://127.0.0.1:${port}/game/?set=${set}&test`); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500); await t.sleep(2500); };
  const errs = () => t.logs.filter(l => /error|Uncaught/i.test(l) && !/favicon/.test(l)).slice(0, 3);
  const g = () => t.ev(`__p.toy('reus')`);

  if (!only || only === 'cave') {
    await open('wei');
    ok(!(await t.ev(`__p.gear().bell`)), 'no bell at the start');
    const w = await t.ev(`__p.places('wei')`);
    // out of the gorge the cave is not to be seen, on the ledge only its flowers are (flowercave.js)
    await t.ev(`__p.placeAt(${w.view[0]}, ${w.view[1]})`); await t.sleep(2500); await t.shot('tmp-shots/bell-a-view.png');
    await t.ev(`__p.placeAt(${w.climb[0]}, ${w.climb[1]})`); await t.sleep(2500); await t.shot('tmp-shots/bell-b-foot.png');
    await clickOn('bloemengrot'); ok(await until(`Math.abs(__p.info().girl[2] - 3.2) < .1 && !__p.info().playing`, 25), 'a tap on the flowers from the foot of the mountain: up to the ledge'); await t.sleep(2500);
    ok(await t.ev(`__p.info().set === 'wei'`), 'and not into the cave yet'); await t.shot('tmp-shots/bell-b2-up.png');
    await t.ev(`__p.placeAt(${w.goat[0]}, ${w.goat[1]})`); await t.sleep(2500); await t.ev(`__p.tap('bloemengrot')`);
    ok(await until(`__p.info().girl[0] < ${w.bridge[0] - .5}`, 25), 'from the goat\'s half: over the bridge to them'); await t.sleep(1500);
    await t.ev(`__p.placeAt(${w.bridge[0]}, ${w.bridge[1]})`); await t.sleep(2500); await t.shot('tmp-shots/bell-c-ledge.png');
    await until(`__p.toy('bloemengrot').puff > .7`, 20); await t.shot('tmp-shots/bell-d-breath.png');
    await clickOn('bloemengrot'); await until(`__p.toy('bloemengrot').open > .4`, 10); await t.shot('tmp-shots/bell-e-part.png');
    ok(await until(`__p.info().set === 'grot'`, 14), 'a real tap on the flowers: they part, and she is in the cave'); await t.sleep(2500); await t.shot('tmp-shots/bell-0-cave-land.png');
    ok((await t.ev(`__p.toy('kist')`)).bell, 'the bell is in the chest'); await t.shot('tmp-shots/bell-0-cave-land.png');
    await clickOn('belkist');
    ok(await until(`__p.toy('kist').film`, 8), 'a tap on the chest: it opens and the bell rises out of it'); await t.sleep(2600); await t.shot('tmp-shots/bell-1-fanfare-land.png'); await t.sleep(160); await t.shot('tmp-shots/bell-1b-fanfare-land.png');
    ok(await until(`__p.gear().bell`, 8), 'and it is hers'); await t.sleep(1200);
    ok(await t.ev(`!!document.querySelector('#coins img.bel')`), 'the bell shows in her row'); await t.shot('tmp-shots/bell-2-row-land.png');
    const g0 = await t.ev(`__p.places('grot')`); await t.sleep(1500); await t.ev(`__p.walkTo(${g0.start[0]}, ${g0.start[1] + 1.2})`);
    ok(await until(`__p.info().set === 'wei'`, 12), 'out at the front: on the ledge again'); await t.sleep(3000); await t.shot('tmp-shots/bell-2b-out.png');
    ok(await t.ev(`__p.info().set === 'wei' && Math.abs(__p.info().girl[2] - 3.2) < .1`), 'and she stays there, on the ledge');
  }
  if (!only || only === 'giant') {
    if (only) { await open('wei'); await t.ev(`__p.gear({ bell: true })`); }
    const p = await t.ev(`(() => { const f = __p.dbg.figures.find(f => f.name === 'reus'); return [f.x, f.z]; })()`);
    await t.ev(`__p.placeAt(${p[0] - 2.6}, ${p[1] + 2.4})`); await t.sleep(2600); await t.shot('tmp-shots/bell-3-asleep-land.png');
    await clickOn('reustenen');
    ok(await until(`__p.toy('reus').mode === 'wake'`, 8), 'with the bell, a tap anywhere on him: the film'); await t.sleep(2200); await t.shot('tmp-shots/bell-4-ring-land.png');
    await t.sleep(2300); await t.shot('tmp-shots/bell-5-yawn-land.png');
    ok(await until(`__p.toy('reus').standing`, 6), 'in a puff he stands up'); await t.sleep(1200); await t.shot('tmp-shots/bell-6-up-land.png');
    ok(await until(`!__p.toy('reus').mode && !__p.info().playing`, 6), 'the film ends'); await t.sleep(1200); await t.shot('tmp-shots/bell-7-standing-land.png');
    await clickOn('reuskop');
    ok(await until(`__p.toy('reus').fly === 'lift'`, 8), 'a tap on his head: his hand comes down and she climbs in'); await t.sleep(1300); await t.shot('tmp-shots/bell-8-hand-land.png');
    ok(await until(`__p.toy('reus').fly === 'pop'`, 5), 'a flick: she pops up out of his hand'); await t.sleep(900); await t.shot('tmp-shots/bell-9-pump-land.png');
    ok(await until(`__p.toy('reus').fly === 'crouch'`, 5), 'he crouches'); await t.sleep(450); await t.shot('tmp-shots/bell-9b-crouch-land.png');
    ok(await until(`__p.toy('reus').fly === 'up'`, 5), 'and flings her up'); await t.sleep(700); await t.shot('tmp-shots/bell-10-up-land.png');
    ok(await until(`__p.toy('reus').fly === 'down'`, 6), 'the hanky opens at the top');
    console.log('     top: ' + (await g()).lift.toFixed(1)); await t.sleep(900); await t.shot('tmp-shots/bell-11-chute-land.png');
    { const x0 = (await t.ev(`__p.info().girl`))[0];
      await t.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowLeft', code: 'ArrowLeft', windowsVirtualKeyCode: 37 }); await t.sleep(1500);
      await t.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowLeft', code: 'ArrowLeft', windowsVirtualKeyCode: 37 });
      ok((await t.ev(`__p.info().girl`))[0] < x0 - 1, 'a push to the left steers her left under the hanky'); }
    await t.sleep(5000); await t.shot('tmp-shots/bell-12-low-land.png');
    ok(await until(`!__p.toy('reus').fly`, 20), 'she lands'); await t.sleep(400);
    const inf = await t.ev(`__p.info()`); ok(!inf.playing && Math.abs(inf.lift) < 0.01, 'down on the grass, hers again'); await t.shot('tmp-shots/bell-13-landed-land.png');
    console.log('     coins caught: ' + (await g()).caught);
    ok(await until(`!__p.toy('reus').mode`, 4), 'he has laughed');
    await clickOn('reusvoeten'); ok(await until(`__p.toy('reus').mode === 'stomped'`, 4), 'a tap on his feet: he jumps and lands with a THUMP');
    await t.sleep(150); await t.shot('tmp-shots/bell-14-stomp-land.png');
    ok(await until(`!__p.toy('reus').mode && __p.toy('reus').awake`, 4), 'still awake');
  }
  const e = errs(); ok(!e.length, 'no errors' + (e.length ? ': ' + e.join(' | ') : ''));
}
