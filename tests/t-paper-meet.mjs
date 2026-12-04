// The first meeting with the witch (Oscar, 2026-11-30): she flies in on her broom, lands, stands a moment, is delighted
// by the egg and only then lights her pot (2026-12-05), both girls think of the pumpkin, she
// gasps, thinks (hand under her chin, "..." in a cloud), has her aha, and only then thinks of her three wishes. Stills at each beat:
//   SERVE=8766 node cdp.mjs tests/t-paper-meet.mjs     (tests/tmp/meet/*.png)
export default async function (t) {
  const port = process.env.SERVE || 8765, fs = await import('node:fs');
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (expr, secs) => { for (let i = 0; i < secs * 20; i++) { const v = await t.ev(expr); if (v && !(typeof v === 'string' && v.startsWith('ERR'))) return true; await t.sleep(50); } return false; };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true }); await t.go(`http://127.0.0.1:${port}/paper/?test`); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  ok(await t.ev(`__p.storyPoint("The witch, with the egg (meeting her)")`), 'the story point'); await t.sleep(2500); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  ok(await until(`__p.toy('heks') && __p.toy('heks').mode === 'meet'`, 8), 'the meeting begins');
  const dir = 'tests/tmp/meet'; fs.mkdirSync(dir, { recursive: true });
  const AT = (process.env.AT || '1.5,3.4,4.6,5.8,6.9,8.2,8.7,10.4,11.3,12.3,14.4,16.2,18.4,21.2,23.8,25.8,29,32.2,35').split(',').map(Number);
  for (const a of AT) { await until(`__p.toy('heks').t >= ${a} || __p.toy('heks').mode !== 'meet'`, 40); const r = await t.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(`${dir}/t${String(a).padStart(4, '0')}.png`, Buffer.from(r.result.data, 'base64')); }
  ok(await until(`__p.toy('heks').mode === null`, 10), 'the film ends');
  ok((await t.ev(`__p.toy('heks')`)).here, 'she is by her pot');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
