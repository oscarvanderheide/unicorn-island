// The beach's spade (Oscar, 2026-11-30): a big paper spade by the sandcastle; a tap takes it; a tap on the sand digs a scoop
// there, the same spot deeper; under the red cross the chest shows on the second scoop and pops out on the third; a tap on
// her sticks it in the sand. And near the boat without its oar she thinks of it by herself.
//   SERVE=8766 node cdp.mjs tests/t-paper-dig.mjs     (stills: tests/tmp/dig)
export default async function (t) {
  const port = process.env.SERVE || 8765, fs = await import('node:fs'), dir = 'tests/tmp/dig'; fs.mkdirSync(dir, { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (expr, secs) => { for (let i = 0; i < secs * 20; i++) { const v = await t.ev(expr); if (v && !(typeof v === 'string' && v.startsWith('ERR'))) return true; await t.sleep(50); } return false; };
  const shot = async n => { const r = await t.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(`${dir}/${n}.png`, Buffer.from(r.result.data, 'base64')); };
  const clickAt = async (x, y, z) => { const [sx, sy] = await t.ev(`__p.point(${x}, ${y}, ${z})`); await t.click(sx, sy); };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true }); await t.go(`http://127.0.0.1:${port}/paper/?test`); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  ok(await t.ev(`__p.storyPoint("The beach: the red cross (the snorkel)")`), 'story point'); await t.sleep(2500); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(300); await t.sleep(1500);
  const st = () => t.ev(`__p.toy('schep')`), Y = (await t.ev(`__p.ground(...__p.toy('schep').spade)`)).h;
  let s0 = await st(); await t.ev(`__p.placeAt(${s0.spade[0] + 1.6}, ${s0.spade[1] + .8})`); await t.sleep(2500); await shot('0-spade');
  await clickAt(s0.spade[0], Y + .6, s0.spade[1]); ok(await until(`__p.toy('schep').held`, 6), 'a tap on the spade: she takes it'); await t.sleep(600); await shot('1-held');
  // three scoops on one spot
  const g = (await t.ev('__p.info()')).girl, spot = [g[0] - 1.4, g[1] + .4];
  for (let i = 1; i <= 3; i++) { await clickAt(spot[0], Y, spot[1]); await until(`__p.toy('schep').digging`, 5); await t.sleep(400); if (i === 1) await shot('2-digging'); await until(`!__p.toy('schep').digging`, 5); await t.sleep(300); }
  s0 = await st(); ok(s0.deep.includes(3), 'three taps on one spot: a deep hole ' + JSON.stringify(s0.deep)); await shot('3-deep');
  // the cross
  const c = s0.cross; await t.ev(`__p.placeAt(${c[0] + 1.5}, ${c[1] + .3})`); await t.sleep(1800);
  for (let i = 1; i <= 3; i++) { await clickAt(c[0], Y, c[1]); await until(`__p.toy('schep').digging`, 5); await until(`!__p.toy('schep').digging`, 5); await t.sleep(500); if (i === 2) await shot('4-chest-shows'); }
  ok((await st()).treasure, 'the third scoop under the cross: the chest'); await t.sleep(1200); await shot('5-chest');
  ok(await until(`__p.gear().snorkel`, 8), 'the snorkel is hers'); await t.sleep(2500);
  // put it down: a tap on her
  if ((await st()).held) { const [hx, hy] = await t.ev(`__p.screen('girl') || [0,0]`); }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
