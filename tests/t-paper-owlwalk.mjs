// The owl's feather (Oscar, 2026-11-30, "owl C"): at night, a lantern in her hand; the owl leads the way through the dark
// forest branch by branch with hoots, past fireflies, glowing toadstools and a fox's eyes, to her nest by the big oak;
// there a feather rocks down to her. Stills: tests/tmp/owl     SERVE=8766 node cdp.mjs tests/t-paper-owlwalk.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765, fs = await import('node:fs'), dir = 'tests/tmp/owl'; fs.mkdirSync(dir, { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (expr, secs) => { for (let i = 0; i < secs * 20; i++) { const v = await t.ev(expr); if (v && !(typeof v === 'string' && v.startsWith('ERR'))) return true; await t.sleep(50); } return false; };
  const shot = async n => { const r = await t.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(`${dir}/${n}.png`, Buffer.from(r.result.data, 'base64')); };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true }); await t.go(`http://127.0.0.1:${port}/paper/?test`); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  ok(await t.ev(`__p.storyPoint("The parrot's feather: to the witch")`), 'story point'); await t.sleep(2500); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(300); await t.sleep(1000);
  await t.ev(`__p.gear({ wingTry: true, feathers: ['papegaai'] })`);
  const w = await t.ev(`__p.places('bos')`); await t.ev(`__p.placeAt(${w.grot[0]}, ${w.grot[1] + 1.2})`); await t.sleep(1500);
  await t.ev(`__p.evening(true)`); await t.sleep(2500); 
  const st = () => t.ev(`__p.toy('uilroep')`); console.log(JSON.stringify(await st()));
  ok((await st()).lantern, 'at night a lantern in her hand'); await shot('0-ledge');
  for (let i = 0; i < 4; i++) {
    const s0 = await st(); const p = await t.ev(`(() => { const f = __p.dbg.figures.find(f => f.name === 'uil'); return [f.x, f.z]; })()`);
    await t.ev(`__p.walkTo(${p[0] + .9}, ${p[1] + 1.0})`); await until(`__p.toy('uilroep').flying || __p.toy('uilroep').done`, 25); await t.sleep(400); await shot('w' + i);
    await until(`!__p.toy('uilroep').flying`, 5); await t.sleep(600); await shot('s' + i); console.log('stop', JSON.stringify(await st()));
    if ((await st()).done) break; }
  ok(await until(`__p.ride().feathers.includes('uil')`, 12), 'the owl\'s feather is hers'); await shot('z-feather');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
