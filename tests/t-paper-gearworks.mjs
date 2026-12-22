// The toymaker's workshop (game/gearworks.js), with real touches on a phone lying down:
//   SERVE=<port> PORT=<cdp port> ONLY=sums|look|gears|belt|partial|jam|save node cdp.mjs tests/t-paper-gearworks.mjs
// It needs the workshop on the castle's island as the toy `werkplaats` (how: the head of game/gearworks.js), with the
// place `werkplaats` in front of it. The moves are made with touches only; the toy's own calls just say where parts are.
export default async function (t) {
  const port = process.env.SERVE || 8765, only = process.env.ONLY || '', fs = await import('node:fs'); fs.mkdirSync('tmp-shots', { recursive: true });
  const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); return !!c; };
  const T = `__p.toy('werkplaats')`, st = () => t.ev(T);
  const until = async (expr, secs) => { for (let i = 0; i < secs * 20; i++) { const v = await t.ev(expr); if (typeof v === 'string' && v.startsWith('ERR')) { console.log('FAIL the page threw: ' + v); return false; } if (v) return true; await t.sleep(50); } return false; };
  const shot = n => t.shot(`tmp-shots/z-werk-${n}.png`);
  const touch = (type, p) => t.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1], id: 1 }] : [] });
  const spot = n => t.ev(`__p.call('werkplaats', 'spot', ${JSON.stringify(n)})`);
  const unit = async () => { const a = await spot([0, 1]), b = await spot([1, 1]); return b[0] - a[0]; };
  // from one place on the screen to another, as a finger goes
  const slide = async (a, b, n = 9) => { for (let i = 1; i <= n; i++) { await touch('touchMove', [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]); await t.sleep(22); } };
  const move = async (from, to, dy = 0) => { const a = Array.isArray(from) ? from : await spot(from), b0 = Array.isArray(to) ? to : await spot(to), b = [b0[0], b0[1] + dy]; await touch('touchStart', a); await t.sleep(40); await slide(a, b); await t.sleep(160); await touch('touchEnd'); await t.sleep(330); };
  // (a gear lies a little above the finger: her finger ends that much under the peg)
  const gear = async (i, peg) => { await move('gear' + i, peg, .12 * await unit()); };
  // the big wheel, turned round by a finger on it: `turns` with the sign of the turning seen from the front (+ is anticlockwise)
  const crank = async (turns, { stop = null, end = true, secs = 1.1 } = {}) => {
    const c = await spot('D'), r = .4 * await unit(), n = Math.round(Math.abs(turns) * 26), s = Math.sign(turns), at = i => { const a = .4 + s * i / 26 * Math.PI * 2; return [c[0] + Math.cos(a) * r, c[1] - Math.sin(a) * r]; };
    await touch('touchStart', at(0));
    for (let i = 1; i <= n; i++) { await touch('touchMove', at(i)); await t.sleep(secs * 1000 / 26); if (stop && i % 6 === 0 && await t.ev(stop)) break; }
    if (end) { await touch('touchEnd'); await t.sleep(120); }
  };
  const load = async (q = 'new') => { await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true }); await t.send('Emulation.setTouchEmulationEnabled', { enabled: true }); await t.go(`http://127.0.0.1:${port}/game/?test`); for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(500); await t.sleep(1200); if (q === 'new') { await t.ev(`__p.storyPoint('The castle island: up in the court')`); await t.sleep(3500); for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(500); await t.sleep(1200); } };
  const enter = async () => {
    const [x, z] = (await t.ev(`__p.places('kasteel')`)).werkplaats; await t.ev(`__p.placeAt(${x}, ${z})`); await t.sleep(2200); await shot('0-outside');
    const p = await spot([0, 2.0]); await touch('touchStart', p); await touch('touchEnd');
    const r = ok(await until(T + '.on', 12), 'a tap on the workshop: she walks up beside it and starts'); await t.sleep(3800); return r;
  };
  const there = async () => ok(await st(), 'the workshop is on the castle island (if not: mount it as the head of game/gearworks.js says)');
  const open = async () => { await load(); return (await there()) && enter(); };
  // the wheel turned while the finger stays on it: what goes how fast at that moment
  const turning = async (turns, name) => { await crank(turns, { end: false }); const s = await st(); if (name) await shot(name); await touch('touchEnd'); await t.sleep(120); return s; };
  const part = n => !only || only === n;

  if (part('sums')) {
    await load(); if (!(await there())) return; const room = await t.ev(`__p.call('werkplaats', 'room')`); console.log('     room it takes: ' + room); ok(room[4] <= 3.6 && room[3] - room[0] <= 7.45, 'no higher than 3.6'); const c = await t.ev(`__p.call('werkplaats', 'census')`);
    console.log(`     ${c.all} arrangements; the drum turns by gears alone in ${c.winGears.length}, with a belt in ${c.winBelt.length}; ${c.jams} jam; fewest moves ${c.least}`);
    console.log('     ' + c.winGears.join('  ')); console.log('     ' + c.winBelt.slice(0, 8).join('  '));
    ok(c.winGears.length > 1 && c.winBelt.length > 1, 'more than one way by gears alone, more than one with a belt'); ok(c.least >= 2, 'no way with one part alone'); ok(c.jams > 0 && c.partial > 0, 'some arrangements jam, some only drive a little figure');
  }
  if (part('look')) { if (await open()) { await shot('1-start'); console.log(JSON.stringify(await st()));
    // nothing done for a long while: once the chain creaks and sways, and that is all the help there is
    await t.ev('__p.speed(3)'); ok(await until(T + '.hints === 1', 60), 'stuck a long while: the chain stirs once'); const s = await st(); ok(!Object.keys(s.mounted).length && s.wound === 0, 'and nothing is done for her'); await t.ev('__p.speed(1); __p.watch("excuse", 3)');
    await t.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true }); await t.sleep(4500); await shot('1-upright'); } }
  if (part('gears') && await open()) {
    await crank(.5); let s = await st(); ok(s.drive > 1 && s.wound === 0, 'the bare wheel turns under her finger, the drum does not');
    const d0 = s.drive; await t.sleep(400); ok((await st()).drive > d0 + .05, 'and it coasts on when she lets go');
    await gear(0, '1'); s = await st(); ok(!s.mounted[1], 'the biggest gear does not fit on the first peg'); await t.sleep(600); ok((await st()).gears[0].home, 'and goes back to its shelf');
    await gear(2, '1'); ok((await st()).mounted[1] === 'M', 'a middle gear on the first peg'); s = await turning(.6, '2-partial'); ok(Math.abs(s.omega['1'] / s.omega.D + 4 / 3) < .02, 'it turns the other way round from her wheel, and a third faster');
    await gear(3, '2'); s = await st(); ok(s.mounted[2] === 'M' && !s.jam, 'a second one on the next peg: up to the drum'); await crank(1.0, { end: false }); s = await st(); await shot('3-gears-turning'); await touch('touchEnd');
    ok(s.wound > .1 && !s.won, `the drum winds (${s.wound})`); ok(Math.abs(s.autos.vogel.w) > .3 && s.autos.kikker.w === 0, 'the bird flaps, the frog sits still');
    await t.sleep(2500); const t0 = (await st()).turned; await crank(-3); s = await st(); ok(s.turned * t0 < 0 && !s.won, `turned back, the chain runs off again and on the other way round (${t0}, then ${s.turned})`);
    await crank(-4, { stop: T + '.won' }); ok(await until(T + '.won', 3), 'wound far enough: the pawl drops'); await t.sleep(700); await shot('4-won'); s = await st(); ok(s.wins === 1 && s.drop === 1, 'once');
    ok(await t.ev(`JSON.stringify(${T}.mounted)`) === '{"1":"M","2":"M"}', 'by gears alone');
    s = await turning(2); ok(s.wound === 1 && s.wins === 1 && Math.abs(s.omega.W) > .3, 'turned back afterwards: the rim turns, the chain stays tight');
    await gear(3, '1'); await t.sleep(900); s = await st(); ok(s.mounted[1] === 'M' && !s.mounted[2] && s.gears[2].home, 'a gear put on a taken peg: the one that was there goes home'); await gear(2, '2'); ok((await st()).mounted[2] === 'M', 'and can go anywhere else');
    await gear(3, [60, 60]); s = await st(); ok(!s.mounted[1] && s.wound === 1, 'a gear off again: still tight'); await shot('5-after');
    await gear(0, '3'); await gear(1, '4'); s = await st(); ok(s.mounted[3] === 'L' && s.mounted[4] === 'S', 'and the other way round by gears can be built'); await crank(.8, { end: false }); s = await st(); await shot('6-other'); await touch('touchEnd'); ok(Math.abs(s.omega.W) > .3 && Math.abs(s.autos.kikker.w) > .2, 'it drives the drum too, and the frog');
  }
  if (part('belt') && await open()) {
    await gear(3, '2'); await move('belt0', 'D'); let s = await st(); ok(s.belts[0][0] === 'D' && !s.belts[0][1], 'a belt on her wheel: it hangs there'); await crank(.4); await shot('7-belt-hangs');
    await move('belt0', 'W'); s = await st(); ok(!s.belts[0][1], 'it does not reach the drum: back it springs');
    await move('belt0', '2'); s = await st(); ok(s.belts[0].join() === 'D,2' && !s.jam, 'but it goes round the gear by the drum, over the gap');
    await crank(1, { end: false }); s = await st(); await shot('8-belt-turning'); await touch('touchEnd'); ok(s.omega['2'] * s.omega.D > 0 && s.wound > .05, 'the two on the belt turn the same way, and the drum winds');
    await crank(4, { stop: T + '.won' }); s = await st(); ok(s.won && s.wins === 1, 'a second way to win: a belt over the gap'); await t.sleep(600); await shot('9-belt-won');
    const m = await spot([1.06, 1.55]); await move(m, [m[0] + 210, m[1] + 40]); s = await st(); ok(!s.belts[0][1], 'the belt pulled by its middle comes off one end'); await shot('10-belt-off');
  }
  if (part('partial') && await open()) {
    await gear(2, '1'); await gear(1, '5'); let s = await st(); ok(s.mounted[1] === 'M' && s.mounted[5] === 'S', 'two gears towards the knight'); await crank(.6, { end: false }); s = await st(); await shot('11-knight'); const f = s.autos.ridder; await touch('touchEnd');
    ok(Math.abs(f.w) > .3 && !('W' in s.omega && s.omega.W), 'the knight marches, the drum stands still'); await crank(-.6, { end: false }); s = await st(); await shot('12-knight-back'); await touch('touchEnd'); ok(s.autos.ridder.dir === -f.dir, 'turned the other way he marches the other way');
    ok(Math.abs(s.omega['5']) > Math.abs(s.omega['1']) * 1.3, 'the small gear goes faster than the middle one');
    // interrupted: a drag that is cancelled, then a tap on her, and she walks off
    const a = await spot('gear0'); await touch('touchStart', a); await slide(a, [a[0] + 120, a[1] + 30]); await touch('touchCancel'); await t.sleep(900); ok((await st()).gears[0].home, 'a drag cut off half way: the gear goes home');
    const [hx, hy] = await t.ev(`(() => { const g = __p.info().girl; return __p.point(g[0], g[2] + .5, g[1]); })()`); console.log('     her at', hx, hy); await touch('touchStart', [hx, hy]); await touch('touchEnd'); ok(await until(`!${T}.on`, 2), 'a tap on her: she is free again'); s = await st(); ok(s.mounted[1] === 'M', 'and her machine stays as she built it'); await t.sleep(1500); await shot('13-left');
  }
  if (part('jam') && await open()) {
    await gear(2, '1'); await gear(3, '2'); await gear(1, '5'); let s = await st(); ok(s.mounted[5] === 'S' && s.jam, 'three gears in a ring that all touch: jammed'); const w = s.wound, d = s.drive;
    await crank(.7, { end: false }); s = await st(); await shot('14-jam'); await touch('touchEnd'); ok(s.shake > .2 && Math.abs(s.drive - d) < .02 && s.wound === w, 'it strains and rattles and does not turn');
    await gear(1, [60, 60]); s = await st(); ok(!s.jam && !s.mounted[5], 'the odd one out again'); await crank(.5); ok((await st()).wound > w, 'and it runs');
    await move('belt1', 'D'); await move('belt1', '1'); s = await st(); ok(s.belts[1][1] === '1' && s.jam, 'a belt between two wheels that already mesh jams too'); await gear(2, [60, 60]); s = await st(); ok(!s.jam && !s.belts[1][1], 'take the gear away and the belt is loose again');
  }
  if (part('save')) {
    // (a page with ?set= keeps no save: this one plays in the story, in the tests' own save)
    const story = async () => { await t.sleep(2500); for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(500); await t.sleep(2500); };
    await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true }); await t.send('Emulation.setTouchEmulationEnabled', { enabled: true });
    await t.go(`http://127.0.0.1:${port}/game/?test`); await story(); ok(await t.ev(`__p.storyPoint('The castle island')`), 'the castle island in the story'); await story(); if (!(await there())) return;
    ok(!(await st()).won, 'not won yet'); await enter(); await gear(2, '1'); await gear(3, '2'); await crank(4, { stop: T + '.won' }); ok(await until(T + '.won', 2), 'won');
    const g = await t.ev('__p.info().girl'), [hx, hy] = await t.ev(`__p.point(${g[0]}, ${g[2] + .5}, ${g[1]})`); await touch('touchStart', [hx, hy]); await touch('touchEnd'); ok(await until(`!${T}.on`, 2), 'she leaves it'); await t.sleep(7000);
    await t.go(`http://127.0.0.1:${port}/game/?test`); await story(); let s = await st(); ok(s && s.won && s.wound === 1 && s.drop === 1 && s.wins === 0, 'after a reload the chain is tight and the pawl down, and nobody is told again'); ok(s && Object.keys(s.mounted).length === 0, 'the parts are on their shelves');
    await enter(); await shot('15-reloaded'); await gear(2, '1'); ok((await st()).mounted[1] === 'M', 'and it can be played with');
  }
}
