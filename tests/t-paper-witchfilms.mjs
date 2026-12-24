// The witch's two feather films (Oscar, 2026-12-02): the try (aha, she asks for the feather in the girl's hair, the pot, the
// steam, red wings onto the baby, the plop, then the owl and the gull in her bubbles) and the good wings (all three feathers
// into the pot, the wings out of the steam, and they fly off). Stills: tests/tmp/witchfilms
//   SERVE=8766 node cdp.mjs tests/t-paper-witchfilms.mjs    (ONLY=try|birds|wings; AT=... seconds into the film)
export default async function (t) {
  const port = process.env.SERVE || 8765,
    only = process.env.ONLY || '',
    fs = await import('node:fs'),
    dir = 'tests/tmp/witchfilms';
  fs.mkdirSync(dir, { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (expr, secs) => {
    for (let i = 0; i < secs * 20; i++) {
      const v = await t.ev(expr);
      if (v && !(typeof v === 'string' && v.startsWith('ERR'))) return true;
      await t.sleep(50);
    }
    return false;
  };
  const shot = async n => {
    const r = await t.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(`${dir}/${n}.png`, Buffer.from(r.result.data, 'base64'));
  };
  const point = async name => {
    await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
    await t.go(`http://127.0.0.1:${port}/game/?test`);
    for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
    ok(await t.ev(`__p.storyPoint(${JSON.stringify(name)})`), `the story point "${name}"`);
    await t.sleep(2500);
    for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  };
  const film = async (mode, ats, pre) => {
    for (const a of ats) {
      await until(`__p.toy('heks').mode !== '${mode}' || __p.toy('heks').t >= ${a}`, 60);
      await shot(pre + String(a).padStart(4, '0'));
    }
  };
  if (!only || only === 'try') {
    await point("The parrot's feather: to the witch");
    ok(await until(`__p.toy('heks').mode === 'try'`, 10), 'her try begins');
    await film(
      'try',
      (process.env.AT || '3,5,9,11.2,12.6,14,15.3,16.5,18.8,19.6,20.6,22.5,24,26.4,28,29.6,33').split(',').map(Number),
      'try-'
    );
    ok(await until(`__p.gear().wingTry`, 30), "she asks for the owl's and the gull's");
    await until(`!__p.playing()`, 20);
    ok((await t.ev(`__p.ride().feathers`)).includes('papegaai'), "the parrot's feather is still hers");
    await t.sleep(600);
    await shot('try-zz-after');
  }
  if (!only || only === 'birds') {
    await t.sleep(500);
    await t.ev(`__p.dbg.figures.find(f => f.name === 'heks').onTap()`);
    ok(await until(`__p.toy('heks').mode === 'birds'`, 3), 'a tap: she thinks of the birds again');
    await t.sleep(1200);
    await shot('birds-1');
    await t.sleep(3400);
    await shot('birds-2');
  }
  if (!only || only === 'wings') {
    await point('Three feathers: to the witch');
    ok(await until(`__p.toy('heks').mode === 'wings'`, 20), 'with all three feathers the wings film begins');
    await film(
      'wings',
      (process.env.AT || '1,3,4.2,5.4,7,8.4,9.6,10.6,12.2,13,14.4,15.6').split(',').map(Number),
      'wings-'
    );
    ok(await until(`__p.gear().wings`, 20), 'the baby has her wings');
    ok(await until(`__p.ride().fly`, 25), 'and they are up in the air: ' + JSON.stringify(await t.ev('__p.ride()')));
    for (let i = 0; i < 12; i++) {
      await t.sleep(450);
      await shot('wings-zz-flying-' + String(i).padStart(2, '0'));
    }
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
