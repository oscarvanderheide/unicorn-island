// The parrot fetches the oar out of the water (Oscar, 2026-12-01): it floats off the jetty; after the mama film, near the
// boat, the parrot flies out, takes it in its claws, lifts it dripping out of the water, flies it to the jetty, takes it in
// its beak and drags it to its drums. Stills every .25 s: tests/tmp/oarwater     SERVE=8766 node cdp.mjs tests/t-paper-oarwater.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765, fs = await import('node:fs'), dir = 'tests/tmp/oarwater'; fs.mkdirSync(dir, { recursive: true }); for (const f of fs.readdirSync(dir)) fs.unlinkSync(dir + '/' + f);
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (expr, secs) => { for (let i = 0; i < secs * 20; i++) { const v = await t.ev(expr); if (v && !(typeof v === 'string' && v.startsWith('ERR'))) return true; await t.sleep(50); } return false; };
  const shot = async n => { const r = await t.send('Page.captureScreenshot', { format: 'jpeg', quality: 80 }); fs.writeFileSync(`${dir}/${n}.jpg`, Buffer.from(r.result.data, 'base64')); };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true }); await t.go(`http://127.0.0.1:${port}/paper/?test`); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  ok(await t.ev(`__p.storyPoint("Candy island: the parrot and the drums")`), 'story point'); await t.sleep(2500); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(300); await t.sleep(1000);
  const w = await t.ev(`__p.places('regenboog')`); await t.ev(`__p.placeAt(${w.start[0] + 2.5}, ${w.start[1] + .4})`); await t.sleep(2500); await shot('a-floats');
  ok(await t.ev(`__p.gear().parrotOar === 'water'`), 'the oar is in the water');
  await t.ev(`__p.tap('boot')`); ok(await until(`__p.toy('papegaairiem').mode === 'aside'`, 10), 'near the boat: the parrot comes');
  let n = 0; const modes = []; for (let i = 0; i < 80; i++) { const m = await t.ev(`__p.toy('papegaairiem').mode`); if (modes[modes.length - 1] !== m) modes.push(m); if (m === 'band') break; await shot('f' + String(n++).padStart(3, '0')); await t.sleep(200); }
  console.log('modes', modes.join(' > ')); ok(modes.includes('pluck') && modes.includes('band'), 'out of the water, to the jetty, to its drums');
  const s = await t.ev(`__p.toy('papegaairiem')`); console.log('worst', JSON.stringify(s.worst));
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
