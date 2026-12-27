// The beach's spade (Oscar, 2026-11-30 and 2026-12-01: "holding the shovel is weird as fuck ... its just randomly floating
// next to her ... when i had to dig three times for the treasure chest i was getting quite frustrated"): a tap takes it, and
// she holds it low by the shaft; one tap on the sand digs a whole hole (three scoops in one go);
// a tap on the spot on the chart without the spade: she thinks of it; with it she digs there in a little film, the paper chest comes up, opens,
// and the snorkel is hers. All the while the grip on the card is where her hands are (`grip`: the gap in the world).
//   SERVE=8766 node cdp.mjs tests/t-paper-dig.mjs     (stills: tests/tmp/dig)
export default async function (t) {
  const port = process.env.SERVE || 8765, fs = await import('node:fs'), dir = 'tests/tmp/dig'; fs.mkdirSync(dir, { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (expr, secs) => { for (let i = 0; i < secs * 20; i++) { const v = await t.ev(expr); if (v && !(typeof v === 'string' && v.startsWith('ERR'))) return true; await t.sleep(50); } return false; };
  const shot = async n => { const r = await t.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(`${dir}/${n}.png`, Buffer.from(r.result.data, 'base64')); };
  // a close look at her (and what she holds), three times as big
  const zoom = async n => { const [x, y] = await t.ev(`__p.screen('girl')`); const r = await t.send('Page.captureScreenshot', { format: 'png', clip: { x: Math.max(0, x - 110), y: Math.max(0, y - 90), width: 220, height: 140, scale: 3 } }); fs.writeFileSync(`${dir}/z${n}.png`, Buffer.from(r.result.data, 'base64')); };
  const clickAt = async (x, y, z) => { const [sx, sy] = await t.ev(`__p.point(${x}, ${y}, ${z})`); await t.click(sx, sy); };
  const st = () => t.ev(`__p.toy('schep')`);
  let worst = 0;
  const gap = async () => { const s = await st(); if (s.held && s.grip != null) { if (s.grip > worst && process.env.V) console.log('gap', s.grip, 'scoop', s.scoop, 'lean', s.lean, 'digging', s.digging, JSON.stringify(await t.ev('[__p.info().pose, __p.info().playing, __p.view()]'))); worst = Math.max(worst, s.grip); } return s; };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true }); await t.go(`http://127.0.0.1:${port}/game/?test`); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  ok(await t.ev(`__p.storyPoint("The beach: the star seen, Captain Ko waves")`), 'story point'); await t.sleep(2500); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(300); await t.sleep(1500);
  ok(await t.ev("!__p.toy('meeuwspel').visible"),'no buckets before the witch sends her');
  for(const visit of [1,2]){
    await t.click(...await t.ev("__p.screenOf('kapitein')"));
    if(visit===1){await t.sleep(1850);await shot('ko-thought')}
    ok(await until("__p.toy('kapitein').map",6),'chart visit '+visit);
    // (a tap in its first 1.1 seconds is ignored, treasuremap.js: real ones, and t.sleep runs three times as fast)
    await t.sleep(4200);await shot('ko-map'+visit);await t.click(375,150);ok(await until("!__p.toy('kapitein').map",3),'and a tap puts it away');await t.sleep(1700);
  }
  const Y = (await t.ev(`__p.ground(...__p.toy('schep').spade)`)).h;
  let s0 = await st(); await t.ev(`__p.placeAt(${s0.spade[0] + 1.6}, ${s0.spade[1] + .8})`); await t.sleep(2500); await shot('0-spade');
  await clickAt(s0.spade[0], Y + .6, s0.spade[1]); ok(await until(`__p.toy('schep').held`, 6), 'a tap on the spade: she takes it'); await t.sleep(900); await shot('1-held'); await zoom('1-held'); await gap();
  // walking with it (the stick and the arrows walk without digging: here the test API walks her)
  const g0 = (await t.ev('__p.info()')).girl;
  await t.ev(`__p.walkTo(${g0[0] + 2.2}, ${g0[1] + 0.6})`);
  for (let i = 0; i < 10; i++) { await t.sleep(90); await gap(); if (i === 4) { await shot('2-walking'); await zoom('2-walking'); } }
  await t.sleep(1200); await t.ev(`__p.walkTo(${g0[0] + 0.4}, ${g0[1] + 1.6})`); for (let i = 0; i < 8; i++) { await t.sleep(100); await gap(); if (i === 4) { await shot('2b-walking-front'); await zoom('2b-walking-front'); } }
  await t.sleep(1500);
  // one tap on the sand: a whole hole
  const g = (await t.ev('__p.info()')).girl, spot = [63.65 + 1.5, 33.53 + 2.4];
  await clickAt(spot[0], Y, spot[1]); ok(await until(`__p.toy('schep').digging`, 6), 'a tap on the sand: she digs');
  let shots = 0;
  for (let i = 0; i < 90 && (await st()).digging; i++) { const s = await gap(); if (s.scoop === 1 && shots < 8 && i % 2 === 0) await zoom(`3-dig-${shots++}`); await t.sleep(60); }
  s0 = await st(); ok(s0.deep.includes(3), 'one tap: a hole as deep as it goes ' + JSON.stringify(s0.deep) + ' in ' + s0.digs + ' scoops'); await t.sleep(600); await shot('4-hole');
  // put it down, then a tap on the spot without it: she fetches it and digs there
  await t.ev(`__p.toy('schep')`); const [px, py] = await t.ev(`__p.screen('girl') || [0,0]`);
  await t.ev(`__p.dbg.figures.find(f => f.name === 'schep').onTap()`); ok(await until(`!__p.toy('schep').held`, 3), 'a tap on the spade in her hands: she puts it down');
  const c = s0.cross; await t.ev(`__p.placeAt(${c[0] + 2.2}, ${c[1] + .3})`); await t.sleep(1800); await shot('5-cross');
  await clickAt(c[0], Y, c[1]); await t.sleep(2500); ok(!(await st()).held && !(await st()).digging, 'a tap on the spot without the spade: she only thinks of it');
  await t.ev(`__p.dbg.figures.find(f => f.name === 'schep').onTap()`); ok(await until(`__p.toy('schep').held`, 10), 'she takes the spade again'); await t.ev(`__p.placeAt(${c[0] + 2.2}, ${c[1] + .3})`); await t.sleep(1800); await clickAt(c[0], Y, c[1]);
  ok(await until(`__p.toy('schep').digging`, 10), '... and digs between the palms');
  let sawPeek = false; shots = 0;
  for (let i = 0; i < 120 && (await st()).digging; i++) { const s = await gap(); if (s.chest && s.chest.frame === 0) sawPeek = true; if (i % 12 === 6 && shots < 6) { await shot(`6-cross-${shots}`); await zoom(`6-cross-${shots++}`); } await t.sleep(60); }
  ok(sawPeek, 'the chest\'s lid shows while she digs');
  for (let i = 0; i < 8; i++) { await t.sleep(300); const s = await st(); if (s.chest) { await shot(`7-chest-${i}`); await zoom(`7-chest-${i}`); } }
  ok((await st()).treasure, 'the chest is up'); ok(((await st()).chest || {}).frame === 2, 'the chest is open');
  ok(await until(`__p.gear().snorkel`, 8), 'the snorkel is hers'); await t.sleep(1500); await shot('8-after');
  ok(worst < 0.08, 'the grip stays in her hands: worst gap ' + worst);
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
