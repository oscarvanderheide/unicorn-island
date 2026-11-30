// The dive's oar comes home (Oscar, 2026-11-30): paper bubbles at the dive spot; with the oar she rises by herself along a
// beam of light; back on the beach she holds it up, carries it on her shoulder to the boat and lays it in.
//   SERVE=8766 node cdp.mjs tests/t-paper-oarhome.mjs     (stills: tests/tmp/oar)
export default async function (t) {
  const port = process.env.SERVE || 8765, fs = await import('node:fs'), dir = 'tests/tmp/oar'; fs.mkdirSync(dir, { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (expr, secs) => { for (let i = 0; i < secs * 20; i++) { const v = await t.ev(expr); if (v && !(typeof v === 'string' && v.startsWith('ERR'))) return true; await t.sleep(50); } return false; };
  const shot = async n => { const r = await t.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(`${dir}/${n}.png`, Buffer.from(r.result.data, 'base64')); };
  const clickOn = async name => { const [sx, sy] = await t.ev(`__p.screen('${name}')`); await t.click(sx, sy); };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true }); await t.go(`http://127.0.0.1:${port}/paper/?test`); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  ok(await t.ev(`__p.storyPoint("The beach: the gull and the ice cream")`), 'story point'); await t.sleep(2500); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(300); await t.sleep(1500);
  await t.ev(`__p.gear({ oars: false })`); const b = await t.ev(`__p.places('strand')`);
  await t.ev(`__p.placeAt(${b.dive[0] - .9}, ${b.dive[1] - .9})`); await t.sleep(2600); await shot('0-bubbles');
  await t.ev(`__p.tap('duikplek')`); ok(await until(`__p.info().set === 'duik'`, 10), 'dives'); await t.sleep(2500);
  await clickOn('duikkrab'); await until(`__p.toy('duikkrab').mode !== 'on'`, 4); await t.sleep(1500);
  await clickOn('roeispaan1'); ok(await until(`__p.gear().oars`, 10), 'takes the oar'); await t.sleep(300); await shot('1-oar');
  await t.sleep(1800); await shot('2-rising'); await t.sleep(1000); await shot('3-rising');
  ok(await until(`__p.info().set === 'strand'`, 12), 'up by herself, and back at the beach'); await t.sleep(900); await shot('4-holds-up');
  ok(await until(`__p.toy('roeithuis').mode === 'carry'`, 6), 'then carries it'); await t.sleep(1500); await shot('5-carry');
  ok(await until(`__p.toy('roeithuis').mode === 'in'`, 20), 'at the boat she lays it in'); await t.sleep(700); await shot('6-in'); await t.sleep(700); await shot('7-in');
  ok(await until(`__p.toy('roeithuis').mode === null`, 6), 'done'); ok((await t.ev(`__p.toy('boot')`)).oars, 'the boat has its oar');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
