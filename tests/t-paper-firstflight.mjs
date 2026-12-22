// The end of the witch's wings film and the first flight (Oscar, 2026-12-03: "she gets like additional wings that are used
// in the flying animation ... that part feels rushed ... cant we do something cool with the camera"). Shots through the
// try-out flap (one pair of wings only), the walk to the unicorn, and the first flight's film every 0.7 s.
// Stills: tests/tmp/firstflight
//   SERVE=8766 node cdp.mjs tests/t-paper-firstflight.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765,
    fs = await import('node:fs'),
    dir = 'tests/tmp/firstflight';
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(dir)) fs.unlinkSync(`${dir}/${f}`);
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
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test`);
  for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  ok(await t.ev(`__p.storyPoint("Three feathers: to the witch")`), 'the story point');
  await t.sleep(2500);
  ok(await until(`__p.toy('heks').mode === 'wings'`, 20), 'the wings film begins');
  for (const a of [11.4, 12.4, 13.4, 14.8, 16.2, 17.2, 17.9]) {
    await until(`__p.toy('heks').mode !== 'wings' || __p.toy('heks').t >= ${a}`, 60);
    await shot('film-' + String(a).padStart(4, '0'));
  }
  ok(await until(`__p.ride().fly`, 10), 'up they go');
  // (by the film's own clock: it looks out to the castle at its end, 18.2 s, when the star hangs on her ribbon)
  for (let i = 0; i < 26; i++) {
    await until(`__p.ride().film === null || __p.ride().film >= ${i * 0.7}`, 60);
    await shot('fly-' + String(i).padStart(2, '0'));
  }
  await until(`__p.ride().film === null`, 60);
  await t.sleep(1500);
  await shot('fly-zz-after');
  ok(!(await t.ev(`document.getElementById('fly').hidden`)), 'the wing button is back after the first flight');
  console.log('ride', JSON.stringify(await t.ev('__p.ride()')));
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
