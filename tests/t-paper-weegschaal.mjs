// The royal scales in the treasure room (game/weegschaal.js, docs/islands/kasteel-plan.md 9), played with a finger.
//   ONLY=look    the room on entering, the scales from close by
//   ONLY=wrong   a wrong heap, nearly right, taking things off, a drop beside the pan, a tap that only hefts; nothing opens
//   ONLY=win     two treasures level: down it goes, she walks up to the stair; after a reload it is still open
//   ONLY=other   three other treasures level; afterwards the pans on the floor go on weighing
//   ONLY=both    a treasure on the unicorn's side too: level counts whatever way it was made
//   ONLY=marks   an older save that has been on the stair finds it open; the chests, gems, crown and heaps still work
//   ONLY=dream   a new dream: the balance stands up again, every treasure back in its place
//   ONLY=doors   from the hall and back; the scales stand in the way of the stair
//   ONLY=stuck   a minute of nothing: a creak and some dust, nothing solved
//   SERVE=8824 PORT=9424 ONLY=win node cdp.mjs tests/t-paper-weegschaal.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765, only = process.env.ONLY || '', fs = await import('node:fs'); fs.mkdirSync('tmp-shots', { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m), part = n => !only || only === n;
  const until = async (x, s) => { for (let i = 0; i < s * 10; i++) { const v = await t.ev(x); if (typeof v === 'string' && v.startsWith('ERR')) { console.log('FAIL the page threw: ' + v); return false; } if (v) return true; await t.sleep(100); } return false; };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  const W = () => t.ev(`__p.toy('weegschaal')`), pt = p => t.ev(`__p.point(${p.join()})`), shot = n => t.shot(`tmp-shots/ws-${n}.png`);
  const up = async () => { await t.sleep(2500); await until('!!window.__p', 20); await t.sleep(1200); };
  const open = async () => { await t.go(`http://127.0.0.1:${port}/game/?test`); await until('!!window.__p', 20); await t.ev(`__p.storyPoint('The treasure room')`); await up(); };
  const touch = (type, p) => t.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1], radiusX: 8, radiusY: 8, force: 1 }] : [] });
  const tap = async p => { await touch('touchStart', p); await t.sleep(70); await touch('touchEnd'); await t.sleep(120); };
  // she walks up to the scales by a tap on the empty pan
  const come = async () => { await tap(await pt((await W()).pans[1])); ok(await until(`__p.shots().on === 'schaal'`, 6), 'a tap on the empty pan: she walks up to the scales'); await t.sleep(3000); };
  // a finger takes a treasure by its middle to a place on the screen, in steps, and lets go
  const drag = async (name, to, hold = 0) => { const a = await pt((await W()).spots[name]); await touch('touchStart', a); await t.sleep(60); for (let i = 1; i <= 10; i++) { await touch('touchMove', [a[0] + (to[0] - a[0]) * i / 10, a[1] + (to[1] - a[1]) * i / 10]); await t.sleep(35); } if (hold) await t.sleep(hold); await touch('touchEnd'); await t.sleep(420); };
  const pan = async k => { const p = (await W()).pans[k]; return pt([p[0], p[1] + 0.3, p[2]]); };
  const onto = async (name, k = 1) => { await drag(name, await pan(k)); const w = await W(); ok(w[k ? 'right' : 'left'].includes(name), `${name} lies on the ${k ? 'empty' : "unicorn's"} pan (difference ${w.diff})`); };
  const off = async name => { await drag(name, [375, 285]); ok(await until(`__p.toy('weegschaal').at.${name} === 'home'`, 3), `${name} taken off: back in its own place`); };
  const rest = () => until(`Math.abs(__p.toy('weegschaal').omega) < .004`, 9);

  if (part('look')) {
    await open(); await shot('room'); await tap(await pt((await W()).spots.kroon)); ok(await until(`__p.shots().on === 'schaal'`, 6), 'a tap on a treasure from the door: she comes over first'); await t.sleep(3000); await shot('near');
    const w = await W(), size = {}; for (const [n, p] of Object.entries(w.spots)) size[n] = (await pt(p)).map(Math.round); console.log('treasures on the screen', JSON.stringify(size));
    console.log('her and the shot', JSON.stringify((await t.ev('__p.info()')).girl), (await t.ev('__p.shots()')).on);
    const sol = await t.ev(`__p.call('weegschaal', 'solutions')`); console.log('level: ' + sol.map(l => l.join(' + ')).join(' | '));
    ok(sol.length >= 4 && new Set(sol.map(l => l.length)).size >= 2 && !sol.some(l => l.length < 2), `${sol.length} heaps are as heavy as the unicorn, none of them a single treasure`);
  }
  if (part('wrong')) {
    await open(); await come(); let w = await W(); ok(w.theta < -0.25 && !w.open, `the unicorn's side hangs deep (${w.theta})`);
    await tap(await pt(w.spots.kroon)); await t.sleep(250); await shot('heft'); w = await W(); ok(w.at.kroon === 'home', 'a tap only tries its heft');
    await drag('robijn', [375, 200]); ok(await until(`__p.toy('weegschaal').at.robijn === 'home'`, 3), 'let go beside the pans: it goes back to its place');
    const a = await pt(w.spots.kroon), b = await pan(1); await touch('touchStart', a); for (let i = 1; i <= 8; i++) { await touch('touchMove', [a[0] + (b[0] - a[0]) * i / 14, a[1] - 20 * i / 14]); await t.sleep(40); } await t.sleep(500); await shot('held'); await touch('touchEnd'); await t.sleep(900);
    await onto('kroon'); await rest(); w = await W(); const t1 = w.theta; ok(t1 < -0.25, `the enormous crown hardly moves it (${t1})`);
    await onto('staaf'); await rest(); w = await W(); ok(w.theta > t1 + 0.05, `the little bar does (${w.theta})`); await shot('tilted');
    await onto('beker'); await rest(); w = await W(); ok(w.diff === -1 && Math.abs(w.theta) > 0.04 && Math.abs(w.theta) < 0.08, `one too light: nearly level (${w.theta})`); await shot('nearly'); await t.sleep(2500); ok(!(await W()).open, 'and nearly is not level');
    await onto('buidel'); await rest(); w = await W(); ok(w.theta > 0.15, `too much: her side goes down (${w.theta})`); await shot('toomuch');
    await off('buidel'); await off('beker'); w = await W(); ok(w.right.join() === 'kroon,staaf' || w.right.join() === 'staaf,kroon', 'the others stayed: ' + w.right);
    for (const n of ['theepot', 'robijn', 'beker', 'buidel', 'hoefijzer']) await onto(n); await rest(); await shot('everything');
    for (const n of ['theepot', 'robijn', 'beker', 'buidel', 'hoefijzer', 'kroon', 'staaf']) await off(n); await rest(); w = await W(); ok(w.theta < -0.25 && !w.right.length, 'all off again, as it was');
  }
  const film = async n => { ok(await until(`__p.toy('weegschaal').film !== null`, 12), 'level and at rest: it begins to sink'); ok((await W()).theta < 0.01, 'level'); for (const [s, k] of [[1.5, 'level'], [4, 'sinks1'], [6, 'sinks2'], [9.6, 'stair']]) { await until(`(__p.toy('weegschaal').film ?? 99) > ${s}`, 8); await shot(n + k); } ok(await until(`__p.toy('weegschaal').film === null`, 6), 'and it is over'); await t.sleep(2200); const w = await W(); ok(w.open && w.sunk === 1, 'the balance is in the floor'); await shot(n + 'after'); };
  if (part('win')) {
    await open(); await come(); await onto('staaf'); await onto('buidel'); await film('');
    ok(await until(`(__p.tap('goudbergje'), true)`, 1), 'the heap still jingles');
    await t.ev('(location.reload(), 1)'); await up(); let w = await W(); ok(w.open, 'after a reload the stair is still free'); await shot('reload');
    await come(); await shot('reload-near'); await until(`__p.toy('weegschaal').sunk === 1`, 2);
    for (let i = 0; i < 2 && (await t.ev('__p.info()')).set === 'schatkamer'; i++) { await tap(await pt([-259.52, 0.02, 490 - 1.95])); await until(`__p.info().set === 'kasteeltrap'`, 5); } ok((await t.ev('__p.info()')).set === 'kasteeltrap', 'a tap on the carpet at the door: up to the stair'); await t.sleep(1500); await t.ev(`__p.keys(['s'])`); ok(await until(`__p.info().set === 'schatkamer'`, 8), 'and down again, out between the pans'); await t.ev('__p.keys([])'); await t.sleep(1500); await shot('down'); await t.sleep(1500);
  }
  if (part('other')) {
    await open(); await come(); await onto('buidel'); await onto('robijn'); await onto('beker'); await film('b-');
    await off('robijn'); await rest(); let w = await W(); ok(w.theta < -0.1 && w.open, `robijn off: it still weighs, the stair stays free (${w.theta})`); await shot('b-play'); await onto('hoefijzer'); await onto('theepot'); await rest(); await shot('b-play2'); w = await W(); ok(w.theta > 0.1 && w.sunk === 1 && w.wins === 1, 'more on it: down it goes, and no second film');
    await tap(await pt([-260, 0.9, 490 - 2.3])); ok(await until(`__p.info().set === 'kasteeltrap'`, 8), 'and up the stair she goes'); await t.sleep(1500);
  }
  if (part('both')) {
    await open(); await come(); await onto('kroon', 0); await onto('theepot', 0); await rest(); await shot('c-left'); await onto('staaf'); await onto('hoefijzer'); await rest(); let w = await W(); ok(w.diff === -2 && !w.open, 'thirteen against fifteen: not yet'); await off('theepot'); ok(await until(`__p.toy('weegschaal').film !== null`, 12), 'bar and horseshoe against unicorn and crown: level too'); await shot('c-level'); await until(`__p.toy('weegschaal').film === null`, 16);
  }
  // the story point's save with other marks in it, as if it were an older game
  const older = async more => {
    await t.go(`http://127.0.0.1:${port}/game/?test`); await until('!!window.__p', 20); await t.ev(`__p.storyPoint('The treasure room')`); await up();
    const key = await t.ev(`Object.keys(localStorage).find(k => (localStorage[k] || '').includes('"point":"The treasure room"'))`), base = JSON.parse(await t.ev(`localStorage[${JSON.stringify(key)}]`)); base.seen.push(...more);
    const { identifier } = await t.send('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage[${JSON.stringify(key)}] = ${JSON.stringify(JSON.stringify(base))}` }); await t.ev('(location.reload(), 1)'); await up(); await t.send('Page.removeScriptToEvaluateOnNewDocument', { identifier });
  };
  if (part('marks')) {
    for (const m of ['trap-gezien', 'poort-2', 'sleutel-1']) {
      await older([m, 'kist-1']); const w = await W(), s = await t.ev(`__p.toy('schat')`); ok(w.open && w.sunk === 1 && s.chests.join() === 'false,true,false', `an older save with ${m}: the scales are in the floor already, chest 1 is open`); if (process.env.ONE) break;
    }
    await t.ev(`__p.tap('kist0')`); ok(await until(`__p.toy('schat').chests[0]`, 6), 'a chest opens'); await t.sleep(1800); await t.ev(`__p.tap('kist0')`); await t.sleep(900); await shot('odd'); await t.sleep(2500);
    const c0 = (await t.ev(`__p.toy('schat')`)).heap.join(); await t.ev(`__p.tap('goudberg')`); await t.sleep(300); ok((await t.ev(`__p.toy('schat')`)).heap.join() !== c0, 'the heap gives a coin'); await shot('heap');
    await t.ev(`__p.tap('kroon')`); ok(await until(`__p.toy('schat').crown`, 6), 'she takes the crown'); await t.sleep(1700); await shot('crown'); await t.sleep(3200); await t.ev(`__p.tap('edelstenen')`); await t.sleep(200);
  }
  if (part('dream')) {
    await older(['trap-gezien']); await come(); await onto('staaf'); await onto('buidel'); await rest(); ok((await W()).wins === 0, 'level on the floor: nothing sinks again');
    await t.ev('__p.ending()'); ok(await until(`__p.info().set === 'huis'`, 90), 'the flight home, a new dream'); await t.sleep(3000); await until('!__p.info().playing && !__p.info().dreaming', 60); await t.sleep(500);
    await t.ev(`__p.watch('excuse', 3); __p.placeAt(-260, 491.4)`); await until(`__p.info().set === 'schatkamer'`, 5); await t.sleep(2500); const w = await W(); ok(!w.open && w.sunk === 0 && !w.right.length && w.theta < -0.25, `the balance stands again, its pan empty (${w.right}, ${w.theta})`); await shot('dream');
  }
  if (part('doors')) {
    await open(); await t.ev(`__p.keys(['s'])`); ok(await until(`__p.info().set === 'kasteelzaal'`, 8), 'down off the front of the room: the hall'); await t.ev('__p.keys([])'); await t.sleep(1500); await t.ev(`__p.keys(['w'])`); ok(await until(`__p.info().set === 'schatkamer'`, 8), 'and through the golden door back in'); await t.ev('__p.keys([])'); await t.sleep(1500); await shot('back');
    await t.ev(`__p.keys(['w'])`); await t.sleep(5000); await t.ev('__p.keys([])'); const i = await t.ev('__p.info()'); ok(i.set === 'schatkamer' && i.girl[1] > 489.15, `the scales are in the way of the stair (${i.girl})`);
    for (const k of ['a', 'd']) { await t.ev(`__p.keys(['${k}', 'w'])`); await t.sleep(4000); } await t.ev('__p.keys([])'); ok((await t.ev('__p.info()')).set === 'schatkamer', 'and no way round behind them: ' + (await t.ev('__p.info()')).girl);
  }
  if (part('stuck')) {
    await open(); await come(); const c = `__p.toy('weegschaal')`; await onto('staaf'); await rest(); let moved = false; const right = (await W()).right.join();
    for (let i = 0; i < 260 && !moved; i++) { moved = Math.abs((await W()).omega) > 0.02; if (moved) await shot('stuck'); await t.sleep(200); }
    const w = await W(); ok(moved, 'after a long while it creaks'); ok(!w.open && w.right.join() === right, 'and nothing else happened');
  }
}
