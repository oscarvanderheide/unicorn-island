// The first time out of her front door (Oscar, 2026-12-07: "when exiting the house for the first time ... see the world
// (not fully) zoomed out a bit and in a smooth glide we zoom in"). From a new game: the dream, she wakes, walks out of the
// room; stills every 0.5 s of the glide at his phone's size, then in and out again: no second glide.
// Stills: tests/tmp/reveal
//   SERVE=8766 node cdp.mjs tests/t-paper-reveal.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765,
    fs = await import('node:fs'),
    dir = 'tests/tmp/reveal';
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
  await t.go(`http://127.0.0.1:${port}/paper/?test`);
  for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  ok(await t.ev(`__p.storyPoint("The dream (a new game)")`), 'a new game');
  await t.sleep(2500);
  for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  ok(!(await t.ev('__p.reveal().had')), 'a new game has not been out yet');
  // the dream plays, the morning comes, she wakes up
  ok(await until(`__p.info().set === 'huis'`, 5), 'in her room');
  await t.sleep(16000);
  await shot('0-room');
  // out of bed and down to the front of the room: the way out
  await t.ev(`__p.keys(['s'])`);
  ok(await until(`__p.info().set === 'dorp'`, 15), 'out of the door');
  await t.ev('__p.keys([])');
  ok(await until(`__p.reveal().t !== null`, 2), 'the first look over the village begins');
  const t0 = Date.now(),
    spans = [];
  for (let i = 0; i < 15; i++) {
    await t.sleep(Math.max(0, t0 + i * 500 - Date.now()));
    await shot('glide-' + String(i).padStart(2, '0'));
    spans.push((await t.ev('__p.reveal()')).span);
  }
  console.log('spans', spans.join(' '));
  ok(await until(`__p.reveal().t === null`, 4), 'the glide ends');
  await t.sleep(800);
  await shot('glide-zz-after');
  ok((await t.ev('__p.reveal()')).had, 'and it is remembered');
  // back in and out again: no second glide
  await t.ev(`__p.keys(['w'])`);
  ok(await until(`__p.info().set === 'huis'`, 10), 'back inside');
  await t.ev(`__p.keys(['s'])`);
  ok(await until(`__p.info().set === 'dorp'`, 10), 'out again');
  await t.ev('__p.keys([])');
  await t.sleep(300);
  ok((await t.ev('__p.reveal()')).t === null, 'no second glide');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
