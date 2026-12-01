// Candy island, the first time (Oscar, 2026-12-01): the oar floats off the jetty and the boat cannot go; her baby leads her
// across the island and up the macaron hill; on the top the mama film. Stills: tests/tmp/lead
//   SERVE=8766 node cdp.mjs tests/t-paper-candylead.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765, fs = await import('node:fs'), dir = 'tests/tmp/lead'; fs.mkdirSync(dir, { recursive: true }); for (const f of fs.readdirSync(dir)) fs.unlinkSync(dir + '/' + f);
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (expr, secs) => { for (let i = 0; i < secs * 20; i++) { const v = await t.ev(expr); if (v && !(typeof v === 'string' && v.startsWith('ERR'))) return true; await t.sleep(50); } return false; };
  const shot = async n => { const r = await t.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(`${dir}/${n}.png`, Buffer.from(r.result.data, 'base64')); };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true }); await t.go(`http://127.0.0.1:${port}/paper/?test`); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  ok(await t.ev(`__p.storyPoint("Candy island, after the blast")`), 'story point'); await t.sleep(2500); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(300); await t.sleep(800);
  // the boat: the oar floats, she cannot go
  const b = await t.ev(`__p.toy('boot')`); ok(!b.oars, 'the boat has no oar: ' + JSON.stringify(await t.ev('__p.gear().parrotOar')));
  await t.ev(`__p.tap('boot')`); await t.sleep(2600); await shot('0-boat'); ok((await t.ev(`__p.info()`)).set === 'regenboog' && !(await t.ev(`__p.info().playing`)), 'and she stays on the island');
  ok(await until(`__p.toy('mamavlucht').lead`, 8), 'her baby starts to lead'); await t.sleep(2500); await shot('1-lead');
  let n = 2; for (let i = 0; i < 140; i++) { const m = await t.ev(`__p.toy('mamavlucht')`); if (m.film || m.lead === 'top') break;
    const u = (await t.ev('__p.info()')).uni; if (m.stair >= 0) { const S = await t.ev('__p.hillSteps()'); const g = (await t.ev('__p.info()')).girl; let at = 0, bd = 9; S.forEach((p, j) => { const d = Math.hypot(p[0] - g[0], p[1] - g[1]); if (d < bd) { bd = d; at = j; } }); const k = Math.min(S.length - 1, bd > 1.2 ? 0 : at + 1); await t.ev(`__p.walkTo(${S[k][0]}, ${S[k][1]})`); } else await t.ev(`__p.walkTo(${u[0] - .9}, ${u[1] + .4})`);
    await t.sleep(700); if (i % 6 === 0) { await shot('w' + String(n++).padStart(2, '0')); console.log('lead', JSON.stringify(m), JSON.stringify((await t.ev('__p.info()')).uni)); } }
  ok((await t.ev(`__p.toy('mamavlucht')`)).lead === 'top' || (await t.ev(`__p.toy('mamavlucht')`)).film, 'the baby waits on the top');
  const S2 = await t.ev('__p.hillSteps()'); for (const p of S2.slice(-4)) { await t.ev(`__p.walkTo(${p[0]}, ${p[1]})`); await t.sleep(900); }
  const top = await t.ev('__p.hillTop()'); await t.ev(`__p.walkTo(${top[0]}, ${top[2]})`);
  await t.sleep(1200); for (let b = 0; b < 3; b++) { await t.ev(`__p.tap('aardbei')`); await t.sleep(b === 2 ? 3800 : 3000); } 
  ok(await until(`__p.toy('mamavlucht').film`, 10), 'on the top, the strawberry eaten up: the film'); await shot('f0');
  for (const a of [3, 7, 11.5, 15, 19, 22.6, 26, 31, 36]) { await until(`__p.toy('mamavlucht').t >= ${a} || !__p.toy('mamavlucht').film`, 30); await shot('f' + a); }
  ok(await until(`__p.gear().sawMama`, 10), 'seen');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
