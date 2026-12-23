// The candy island's jokes broken off halfway: picked up, tapped again, walked away from, the dance asked for in the middle.
// ONLY=pick,sack,dance,taps,far   SERVE=8875 PORT=9475 node cdp.mjs tests/t-snoep-edges.mjs
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8803}/game/?test`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1000);
  await t.ev(`__p.story('Candy island: the town, the doors open')`); await t.sleep(3000);
  const P = await t.ev(`__p.places('regenboog')`), O = [P.alpacas[0] - 12.4, P.alpacas[1] - 3.8];
  const at = async (x, z, s = 2000) => { await t.ev(`__p.placeAt(${O[0] + x}, ${O[1] + z})`); await t.sleep(s); };
  const tap = n => t.ev(`__p.tap('${n}')`), toy = n => t.ev(`__p.toy('${n}')`);
  const fig = n => t.ev(`(() => { const f = __p.dbg.figures.find(f => f.name === '${n}'); return { x: f.x, y: f.g.position.y, lift: f.lift || 0, frame: f.frame, perched: !!f.perched, floatY: f.floatY ?? null }; })()`);
  let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
  const until = async (f, secs) => { for (let i = 0; i < secs * 4; i++) { if (await f()) return true; await t.sleep(250); } return false; };
  const part = async (n, fn) => { if (!ONLY.length || ONLY.includes(n)) await fn(); };
  await part('pick', async () => {
    await at(12.4, 5.0);
    for (const s of [2300, 1800, 2600]) { await tap('alpaca2'); await t.sleep(s); }
    ok((await fig('alpaca2')).lift > 0.3, 'the bubble has it off the ground');
    await t.ev(`__p.onHead('alpaca2')`); await t.sleep(700);
    let f = await fig('alpaca2'); ok(f.perched && !f.lift, 'on her head halfway: no bubble, no lift ' + JSON.stringify(f));
    await t.shot('tmp-shots/edge-pick.png');
    await t.ev(`__p.offHead('alpaca2')`); await t.sleep(1500);
    f = await fig('alpaca2'); ok(!f.lift && f.frame < 4, 'and on its feet again after ' + JSON.stringify(f));
    await at(-6.6, -0.6);
    await tap('spekschaap2'); await until(async () => ['stick', 'trot'].includes((await toy('spekschaap2')).mode), 8);
    await t.ev(`__p.onHead('spekschaap1')`); await t.sleep(800);
    ok(!(await toy('spekschaap2')).mode || (await toy('spekschaap2')).mode === 'foot', 'the first lamb picked up while stuck: the second is free ' + (await toy('spekschaap2')).mode);
    await t.shot('tmp-shots/edge-pick2.png');
    await tap('spekschaap2'); await t.sleep(400); ok((await toy('spekschaap2')).mode === 'foot', 'without the first one its foot sticks');
    await t.sleep(3500); ok(!(await toy('spekschaap2')).mode, 'and comes loose');
    await t.ev(`__p.offHead('spekschaap1')`);
  });
  await part('sack', async () => {
    await at(12.4, 5.6);
    await t.ev(`__p.tap('suikerzakken')`);
    ok(await until(async () => (await toy('suiker')).phase === 'go', 16), 'a sack on a back');
    const who = (await toy('suiker')).who ? 'alpaca2' : 'alpaca'; console.log('  it is', who);
    await tap(who); await t.sleep(1000); await tap(who); await t.sleep(1000); if (who === 'alpaca2') { await tap(who); await t.sleep(2400); }
    await t.shot('tmp-shots/edge-sack.png');
    ok(await until(async () => (await toy('suiker')).runs === 1, 45), 'and the sugar still gets there');
    await t.ev(`__p.tap('suikerzakken')`); await until(async () => (await toy('suiker')).phase === 'go', 20);
    const w2 = (await toy('suiker')).who ? 'alpaca2' : 'alpaca'; console.log('  now', w2);
    for (const s of w2 === 'alpaca2' ? [2300, 1800, 2800] : [900]) { await tap(w2); await t.sleep(s); }
    await t.shot('tmp-shots/edge-sack2.png');
    ok(await until(async () => (await toy('suiker')).runs === 2, 45), 'the other one too');
  });
  await part('dance', async () => {
    await at(-16.9, 4.1);
    await tap('kind'); await t.sleep(2500); ok((await toy('kinderen')).knot, 'the knot');
    await tap('meiboom'); await t.sleep(1500); await t.shot('tmp-shots/edge-dance1.png');
    ok(await until(async () => !(await toy('kinderen')).knot, 9), 'undone');
    ok(await until(async () => (await toy('kinderen')).rounds === 1, 40), 'and the dance is danced ' + JSON.stringify(await toy('kinderen')));
    await t.sleep(1500); await t.shot('tmp-shots/edge-dance2.png');
  });
  await part('taps', async () => {
    await at(-16.9, 4.1);
    for (let i = 0; i < 12; i++) { await tap(i % 2 ? 'kind' : 'kind2'); await t.sleep(700); }
    await t.sleep(9000); const k = await toy('kinderen'); ok(!k.knot && !k.full && !k.bow, 'tapped all over: they end by themselves ' + JSON.stringify(k));
    await at(15.7, 20.9);
    for (let i = 0; i < 10; i++) { await tap(i % 2 ? 'flamingo' : 'flamingo2'); await t.sleep(500); }
    await t.sleep(8000); ok((await toy('flamingo')).frame === 0 && (await toy('flamingo2')).frame === 0, 'the flamingos too');
  });
  await part('far', async () => {
    await at(-6.6, -0.6); await tap('spekschaap2'); await t.sleep(2500); await at(-2, 24, 9000);
    ok(!(await toy('spekschaap2')).mode, 'she walks off: the lambs come apart ' + JSON.stringify(await toy('spekschaap2')));
    await at(-10, 34.6); await tap('baaislak'); await t.sleep(4000); await at(-2, 24, 9500);
    ok(!(await toy('baaislak')).draws, 'she walks off: the snail finishes');
    await t.sleep(27000); ok(!(await toy('baaislak')).trail, 'and the sugar melts');
  });
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l) && !/404/.test(l)).slice(0, 3)));
  console.log(bad ? `${bad} FAILED` : 'all good');
}
