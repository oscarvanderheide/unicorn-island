// The story without the hookshot (2026-11-29): the baby leaps the gap in the beach bridge, the snorkel lies in the red
// cross's treasure, the boat has no oars until she dives for them under the pier (seen from the side), the owl gives her
// feather at night, and the baby thinks of what is next.   SERVE=8766 node cdp.mjs tests/t-paper-dive.mjs   ONLY=gap|snorkel|dive|owl|hint
export default async function (t) {
  const port = process.env.SERVE || 8765, only = process.env.ONLY || '', fs = await import('node:fs'); fs.mkdirSync('tmp-shots', { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const LAND = { width: 750, height: 313, deviceScaleFactor: 2, mobile: true };
  const until = async (expr, secs) => { for (let i = 0; i < secs * 20; i++) { const v = await t.ev(expr); if (typeof v === 'string' && v.startsWith('ERR')) { console.log('FAIL the page threw: ' + v); return false; } if (v) return true; await t.sleep(50); } return false; };
  const clickOn = async name => { const [sx, sy] = await t.ev(`__p.screen('${name}')`); await t.click(sx, sy); };
  const point = async name => { await t.send('Emulation.setDeviceMetricsOverride', LAND); await t.go(`http://127.0.0.1:${port}/paper/?test`); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
    ok(await t.ev(`__p.storyPoint(${JSON.stringify(name)})`), `the story point "${name}"`); await t.sleep(2500); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500); await t.sleep(1500); };
  const toy = n => t.ev(`__p.toy('${n}')`);
  const errs = () => t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 3);

  if (!only || only === 'gap') {
    await point('The gap in the beach bridge: the baby leaps it');
    const b = await t.ev(`__p.places('strand')`);
    ok((await toy('kloof')).crossings === 0, 'the gap is there'); await t.shot('tmp-shots/dv-0-gap-land.png');
    await clickOn('paalnoord'); await t.sleep(900); await t.shot('tmp-shots/dv-1-leap-land.png');
    ok(await until(`__p.toy('kloof').crossings === 1`, 8), 'a tap on the tape: the baby leaps over with her on its back');
    await t.sleep(600); ok((await t.ev('__p.info()')).girl[1] > b.lip[1] - 2.5, 'she is on the beach side: ' + JSON.stringify((await t.ev('__p.info()')).girl)); await t.shot('tmp-shots/dv-2-landed-land.png');
    await clickOn('paal'); ok(await until(`__p.toy('kloof').crossings === 2`, 8), 'and back the same way');
    console.log('errors', JSON.stringify(errs()));
  }
  if (!only || only === 'snorkel') {
    await point('The beach: the red cross (the snorkel)');
    const b = await t.ev(`__p.places('strand')`);
    await t.ev(`__p.placeAt(${b.boat ? b.boat[0] : 14}, ${b.start[1] + 7})`);
    // the boat without oars
    const bs = (await toy('boot')).stands[0]; await t.ev(`__p.placeAt(${bs[0] - 2}, ${bs[1]})`); await t.sleep(2400); await t.ev(`__p.tap('boot')`); ok(await until(`__p.toy('boot').wishing`, 8), 'a tap on the boat without oars: she thinks of the oars under the waves'); await t.sleep(400); await t.shot('tmp-shots/dv-3-no-oars-land.png');
    ok((await toy('boot')).mode === null, 'and the boat does not go');
    // the dive spot without a snorkel
    await t.ev(`__p.placeAt(${b.dive[0] - .8}, ${b.dive[1] - 1.6})`); await t.sleep(2400); await clickOn('duikplek'); ok(await until(`__p.toy('duikplek').wishing`, 8), 'a tap on the bubbles without a snorkel: she thinks of it'); await t.sleep(300); await t.shot('tmp-shots/dv-4-bubbles-land.png');
    ok((await t.ev('__p.info()')).set === 'strand', 'and does not dive');
    // dig at the cross
    await t.ev(`__p.placeAt(${b.spade[0] + .6}, ${b.spade[1] + .6})`); await t.sleep(2400); await clickOn('schep'); await t.sleep(1800);
    await t.ev(`__p.walkTo(${b.cross[0]}, ${b.cross[1] - .6})`); ok(await until(`__p.gear().snorkel`, 14), 'she digs at the red cross: the flippers and the snorkel are hers'); await t.sleep(400); await t.shot('tmp-shots/dv-5-snorkel-land.png');
    console.log('errors', JSON.stringify(errs()));
  }
  if (!only || only === 'dive') {
    await point('The beach: the gull and the ice cream');
    await t.ev(`__p.gear({ oars: false })`);
    const b = await t.ev(`__p.places('strand')`);
    await t.ev(`__p.placeAt(${b.dive[0] - .9}, ${b.dive[1] - .9})`); await t.sleep(2400); await t.shot('tmp-shots/dv-6-spot-land.png');
    await clickOn('duikplek'); ok(await until(`__p.info().set === 'duik'`, 10), 'with the snorkel she swims onto the bubbles and dives'); await t.sleep(2500); await t.shot('tmp-shots/dv-7-under-land.png');
    ok((await toy('duik')).playing, 'she swims down there');
    await clickOn('duikschelp'); await t.sleep(600); ok((await toy('duikschelp')).open, 'the clam opens on a pearl'); await t.shot('tmp-shots/dv-11-clam-land.png');
    await clickOn('roeispaan1'); await t.sleep(1500); ok((await toy('duik')).held === 0, 'the crab sits on the first oar');
    await clickOn('duikkrab'); ok(await until(`__p.toy('duikkrab').mode !== 'on'`, 4), 'a tap on the crab: it scuttles off'); await t.sleep(1500);
    await clickOn('roeispaan1'); ok(await until(`__p.toy('duik').held === 1`, 10), 'she swims down and takes the first oar: ' + JSON.stringify(await toy('duik'))); await t.shot('tmp-shots/dv-8-oar1-land.png');
    await clickOn('duikrog'); ok(await until(`__p.toy('duikrog').mode !== 'on'`, 4), 'a tap on the ray: it glides away'); await t.sleep(1200); await t.shot('tmp-shots/dv-9-ray-land.png');
    await clickOn('roeispaan2'); ok(await until(`__p.toy('duik').held === 2 && __p.gear().oars`, 12), 'and the second: the oars are hers'); await t.sleep(600); await t.shot('tmp-shots/dv-10-both-land.png');
    await t.sleep(1500); await t.shot('tmp-shots/dv-10b-way-up-land.png');
    // swim up: a tap up in the air above the water
    { const [sx, sy] = await t.ev(`__p.point(...(() => { const i = __p.info(); return [i.girl[0], 4.6, i.girl[1]]; })())`); await t.click(sx, Math.max(30, sy));
      ok(await until(`__p.info().set === 'strand'`, 10), 'a tap above the water: she swims up, and at the surface she is back at the beach'); }
    await t.sleep(1500); await t.shot('tmp-shots/dv-12-back-land.png');
    ok((await toy('boot')).oars, 'the boat has its oars');
    console.log('errors', JSON.stringify(errs()));
  }
  if (!only || only === 'owl') {
    await point('The beach: the gull and the ice cream');
    const u = await t.ev(`(() => { const f = __p.dbg.figures.find(f => f.name === 'uil'); return [f.x, f.z]; })()`);
    await t.ev(`__p.placeAt(${u[0] + 1.6}, ${u[1] + 1.4})`); await t.sleep(2800);
    await t.ev(`__p.tap('uil')`); await t.sleep(1200); ok((await toy('uilroep')).thinking, 'by day the owl wakes for a moment and thinks of the moon'); await t.shot('tmp-shots/dv-13-owl-day-land.png');
    ok(!(await t.ev('__p.fallen()')).some(o => o.kind === 'veer-uil'), 'and gives no feather');
    await t.ev('__p.evening(true)'); await t.sleep(1500);
    for (let i = 0; i < 3; i++) { await t.ev(`__p.tap('uil')`); await t.sleep(1500); }
    await t.sleep(2500); await t.shot('tmp-shots/dv-14-owl-night-land.png');
    ok((await t.ev('__p.fallen()')).some(o => o.kind === 'veer-uil'), 'at night: three hoots back and forth, and her feather drifts down');
    console.log('errors', JSON.stringify(errs()));
  }
  if (!only || only === 'hint') {
    await point('The beach: the red cross (the snorkel)');
    const want = async (gear, k, name) => { await t.ev(`__p.gear(${JSON.stringify(gear)})`); await t.sleep(300); await t.ev(`__p.tap('unicorn')`); await t.sleep(700); const h = await t.ev('__p.hint()'); ok(h.last === k && h.on, 'a tap on the baby: she thinks of ' + name + ' (' + h.last + ')'); await t.shot(`tmp-shots/dv-h-${k}-land.png`); await t.sleep(2800); };
    await want({ snorkel: false }, 'schat', 'the treasure');
    await want({ snorkel: true, oars: false }, 'roeispanen', 'the oars under the waves');
    await want({ oars: true, island: false }, 'boot', 'the boat');
    await want({ island: true, feathers: ['meeuw'] }, 'papegaai', 'the parrot');
    await want({ feathers: ['meeuw', 'papegaai'] }, 'uil', 'the owl');
    await want({ feathers: ['uil', 'meeuw', 'papegaai'] }, 'heks', 'the witch');
    await want({ wings: true }, 'kasteel', 'the castle');
    console.log('errors', JSON.stringify(errs()));
  }
  if (!only || only === 'pad') {
    await point('The dive under the pier: the oars'); await t.sleep(1500);
    const x = async n => { for (let i = 0; i < n; i++) { await t.send('Input.dispatchKeyEvent', { type: 'keyDown', key: ' ', code: 'Space', windowsVirtualKeyCode: 32 }); await t.send('Input.dispatchKeyEvent', { type: 'keyUp', key: ' ', code: 'Space', windowsVirtualKeyCode: 32 }); await t.sleep(1900); } };   // (the space bar is ✕ while she plays)
    await x(4); ok(await until(`__p.toy('duik').held === 2`, 6), 'with ✕ alone: the crab, an oar, the ray, the other oar: ' + JSON.stringify(await toy('duik')));
    await t.ev('__p.evening(true)'); await t.sleep(1500); await t.shot('tmp-shots/dv-15-night-land.png');
    await x(1); ok(await until(`__p.info().set === 'strand'`, 10), 'and ✕ once more: up and out');
    console.log('errors', JSON.stringify(errs()));
  }
}
