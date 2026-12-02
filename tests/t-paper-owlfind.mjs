// The owl by night, as a child meets it (Oscar, 2026-12-02: "I don't know where to find the owl babies"): by day she sits on
// the cave's right and thinks of the night; at night she waits on her ledge and calls, and after each hoot back she flies a
// short way on. At every stop a shot from where the girl stands, so it shows whether the next branch can be seen from there.
// Stills: tests/tmp/owlfind      SERVE=8766 node cdp.mjs tests/t-paper-owlfind.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765, fs = await import('node:fs'), dir = 'tests/tmp/owlfind';
  fs.mkdirSync(dir, { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (expr, secs) => { for (let i = 0; i < secs * 20; i++) { const v = await t.ev(expr); if (v && !(typeof v === 'string' && v.startsWith('ERR'))) return true; await t.sleep(50); } return false; };
  const shot = async n => { const r = await t.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(`${dir}/${n}.png`, Buffer.from(r.result.data, 'base64')); };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/paper/?test`);
  for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  ok(await t.ev(`__p.storyPoint("The parrot's feather: to the witch")`), 'story point');
  await t.sleep(2500); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  await t.ev(`__p.gear({ wingTry: true, feathers: ['papegaai'] })`);
  await until(`!__p.playing()`, 40);
  const owl = () => t.ev(`(() => { const f = __p.dbg.figures.find(f => f.name === 'uil'); return [f.x, f.z, f.lift]; })()`);
  const st = () => t.ev(`__p.toy('uilroep')`);
  const w = await t.ev(`__p.places('bos')`);
  // by day, coming up to the cave: she is on its right; a tap: she thinks of the night
  await t.ev(`__p.placeAt(${w.grot[0]}, ${w.grot[1] + 2.4})`); await t.sleep(2500);
  const o0 = await owl(); ok(o0[0] > w.grot[0] + 1.5, 'by day she sits on the cave’s right: ' + JSON.stringify(o0));
  await shot('0-day');
  await t.ev(`__p.dbg.figures.find(f => f.name === 'uil').onTap()`); await t.sleep(1300); await shot('1-thinks');
  ok((await st()).thinking, 'she thinks of the night');
  await t.ev(`__p.placeAt(${w.grot[0] - 0.6}, ${w.grot[1] + 0.4})`); await t.sleep(1600); await shot('1b-thinks-close');
  await t.ev(`__p.dbg.figures.find(f => f.name === 'uil').onTap()`); await t.sleep(1300); await shot('1c-thinks-close');
  // night falls with her at the cave: the owl is still on her ledge, awake, and calls
  await t.ev(`__p.placeAt(${w.grot[0]}, ${w.grot[1] + 2.4})`); await t.sleep(1000);
  await t.ev(`__p.evening(true)`); await t.sleep(3000);
  if (process.env.RIDE) { await t.ev(`__p.mount()`); await t.sleep(500); ok((await t.ev(`__p.ride()`)).on, 'she rides'); }
  const o1 = await owl(); ok(Math.hypot(o1[0] - o0[0], o1[1] - o0[1]) < 0.1, 'at night she is still on her ledge: ' + JSON.stringify(o1));
  await shot('2-night-ledge');
  for (let i = 0; i < 10; i++) {
    await until(`!__p.playing()`, 6);
    const p = await owl();
    await t.ev(`__p.walkTo(${p[0] - 0.9}, ${p[1] + 1.2})`);
    ok(await until(`__p.toy('uilroep').flying || __p.toy('uilroep').done`, 25), 'stop ' + i + ': she hoots back, the owl flies on');
    await t.sleep(900); await shot('3-fly' + i);
    await until(`!__p.toy('uilroep').flying`, 8); await t.sleep(500); await shot('4-perch' + i);
    console.log('stop', JSON.stringify(await st()), JSON.stringify(await owl()));
    if (process.env.RIDE) { await until(`!__p.playing()`, 6); await t.sleep(200); ok((await t.ev(`__p.ride()`)).on, 'still on her unicorn after the glide'); }
    if ((await st()).done) break;
  }
  ok(await until(`__p.ride().feathers.includes('uil')`, 12), 'the owl’s feather is hers'); await shot('5-feather');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
