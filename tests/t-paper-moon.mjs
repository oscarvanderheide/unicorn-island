// The rocket islet and the moon (Oscar, 2026-12-01). The launch film beat by beat, the moon's arrival, walking round (upside
// down underneath), a pebble thrown, the dust crater, the flag, and home again under parachutes.
//   SERVE=8815 PORT=9414 node cdp.mjs tests/t-paper-moon.mjs      ONLY=launch|moon|home
export default async function (t) {
  const port = process.env.SERVE || 8765,
    only = process.env.ONLY || '',
    fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const LAND = { width: 750, height: 313, deviceScaleFactor: 2, mobile: true };
  const until = async (expr, secs) => {
    for (let i = 0; i < secs * 20; i++) {
      const v = await t.ev(expr);
      if (typeof v === 'string' && v.startsWith('ERR')) {
        console.log('FAIL the page threw: ' + v);
        return false;
      }
      if (v) return true;
      await t.sleep(50);
    }
    return false;
  };
  const clickOn = async name => {
    const [sx, sy] = await t.ev(`__p.screen('${name}')`);
    await t.click(sx, sy);
  };
  const open = async set => {
    await t.send('Emulation.setDeviceMetricsOverride', LAND);
    await t.go(`http://127.0.0.1:${port}/paper/?set=${set}&watch`);
    for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
    await t.sleep(2500);
  };
  const errs = () => t.logs.filter(l => /error|Uncaught/i.test(l) && !/favicon/.test(l)).slice(0, 3);
  const r = () => t.ev(`__p.toy('raket')`);
  const m = () => t.ev(`__p.toy('maan')`);
  const shot = n => t.shot(`tmp-shots/moon-${n}.png`);

  if (!only || only === 'launch') {
    await open('raket');
    await t.ev(`__p.placeAt(${(await t.ev(`__p.places('raket')`)).start.join(',')})`);
    await t.sleep(2000);
    await shot('00-islet');
    await clickOn('raket');
    ok(await until(`__p.toy('raket').mode === 'launch'`, 10), 'a tap on the rocket: the launch begins');
    ok(await until(`__p.toy('raket').beat === 'ramp'`, 8), 'her sister came: up the ramp');
    await t.sleep(1500);
    await shot('01-ramp');
    await t.sleep(2200);
    await shot('02-ramp-in');
    ok(await until(`__p.toy('raket').beat === 'window'`, 8), 'the window: their faces');
    await t.sleep(1500);
    await shot('03-window');
    await t.click(375, 160);
    ok(await until(`__p.toy('raket').beat === 'lamps'`, 5), 'a tap presses the button: the lamps');
    await t.sleep(1500);
    await shot('04-lamps');
    ok(await until(`__p.toy('raket').beat === 'fire'`, 5), 'lift-off');
    await t.sleep(900);
    await shot('05-fire');
    await t.sleep(1300);
    await shot('06-rise');
    await t.sleep(1200);
    await shot('07-rise2');
    ok(await until(`__p.toy('raket').beat === 'clouds'`, 8), 'through the clouds');
    await t.sleep(1000);
    await shot('08-clouds');
    ok(await until(`__p.toy('raket').beat === 'world'`, 6), 'the whole world below');
    await t.sleep(1500);
    await shot('09-world');
    await t.sleep(3000);
    await shot('10-world2');
    ok(await until(`__p.info().set === 'maan'`, 10), 'and to the moon');
    await t.sleep(2000);
    await shot('11-drift');
    await t.sleep(3500);
    await shot('12-drift2');
    await t.sleep(3500);
    await shot('13-approach');
    await t.sleep(2500);
    await shot('14-land');
    ok(await until(`__p.toy('maan').mode === 'walk'`, 10), 'out they hop: walking on the moon');
    await t.sleep(800);
    await shot('15-walk');
  }
  if (!only || only === 'moon') {
    if (only) {
      await open('maan');
      await t.sleep(1000);
    }
    ok((await m()).mode === 'walk', 'on the moon, walking');
    // walk round to the right with the arrow key
    await t.send('Input.dispatchKeyEvent', {
      type: 'keyDown',
      key: 'ArrowRight',
      code: 'ArrowRight',
      windowsVirtualKeyCode: 39
    });
    await t.sleep(2500);
    await shot('20-walk-right');
    await t.sleep(2500);
    const s1 = await m();
    await shot('21-side');
    ok(s1.th > 0.6, 'the right arrow walks her round clockwise: ' + s1.th.toFixed(2));
    ok(await until(`__p.toy('maan').th > 2.6`, 12), 'held down, the arrow carries her on round the side and under');
    await shot('22-lower');
    await t.send('Input.dispatchKeyEvent', {
      type: 'keyUp',
      key: 'ArrowRight',
      code: 'ArrowRight',
      windowsVirtualKeyCode: 39
    });
    await t.sleep(600);
    // to the dust crater: a tap on it
    await clickOn('stofkuil');
    ok(
      await until(`__p.toy('maan').mode === 'gift'`, 12),
      'at the bottom, upside down: the dust crater gives the pouch'
    );
    await t.sleep(1500);
    await shot('23-dust-upside-down');
    ok(await until(`__p.gear().moonDust`, 6), 'moon dust is hers');
    ok(await t.ev(`!!document.querySelector('#coins img.stof')`), 'the pouch is in her row');
    await t.sleep(800);
    const s2 = await m();
    ok(
      Math.abs(Math.abs(s2.th) - Math.PI) < 0.25,
      'she is underneath: ' + s2.th.toFixed(2) + ' lean ' + s2.lean.toFixed(2)
    );
    await shot('24-after-dust');
    // a long leap: a tap far up the moon's side
    await t.click(130, 70);
    ok(await until(`__p.toy('maan').leap`, 3), 'a tap far away: one long floating leap');
    await t.sleep(900);
    await shot('25-leap');
    await until(`!__p.toy('maan').leap`, 6);
    await t.ev(`__p.toyDo('maan', 'pebbles')`);
    ok(await until(`__p.toy('maan').held`, 14), 'at the heap she picks up a pebble');
    await t.sleep(500);
    // a throw, far up and to the left: hard
    await t.click(260, 110);
    ok(await until(`__p.toy('maan').flying`, 2), 'a tap: she throws it');
    await t.sleep(600);
    await shot('26-throw');
    ok(
      await until(`!__p.toy('maan').flying`, 16),
      'it came down, bonked her or became a star: ' + JSON.stringify(await m())
    );
    console.log('     ' + JSON.stringify(await m()));
    // back up to the rocket with the left arrow
    await t.send('Input.dispatchKeyEvent', {
      type: 'keyDown',
      key: 'ArrowLeft',
      code: 'ArrowLeft',
      windowsVirtualKeyCode: 37
    });
    ok(await until(`Math.abs(__p.toy('maan').th) < 0.5`, 12), 'the left arrow takes her back up');
    await t.send('Input.dispatchKeyEvent', {
      type: 'keyUp',
      key: 'ArrowLeft',
      code: 'ArrowLeft',
      windowsVirtualKeyCode: 37
    });
    await clickOn('vlag');
    ok(await until(`__p.toy('maan').flag`, 8), 'the flag is planted');
    await t.sleep(1500);
    await shot('27-flag');
    await t.ev(`__p.toyDo('maan', 'rocket')`);
    ok(await until(`__p.toy('maan').mode === 'leave'`, 12), 'at the rocket: they get in');
  }
  if (!only || only === 'home') {
    if (only) {
      await open('maan');
      await t.sleep(1000);
      await clickOn('maanraket');
      ok(await until(`__p.toy('maan').mode === 'leave'`, 12), 'at the rocket: they get in');
    }
    await t.sleep(3000);
    await shot('30-leave-in');
    await t.sleep(3000);
    await shot('31-liftoff');
    ok(await until(`__p.info().set === 'raket'`, 12), 'home to the rocket islet');
    await t.sleep(1500);
    await shot('32-chutes');
    await t.sleep(3000);
    await shot('33-chutes-low');
    ok(await until(`__p.toy('raket').beat === 'out'`, 12), 'down on the pad');
    await t.sleep(2500);
    await shot('34-out');
    ok(await until(`!__p.toy('raket').mode && !__p.info().playing`, 10), 'and out, hers again');
    await t.sleep(600);
    await shot('35-home');
  }
  const e = errs();
  ok(!e.length, 'no errors' + (e.length ? ': ' + e.join(' | ') : ''));
}
