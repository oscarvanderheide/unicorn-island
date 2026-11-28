// An old save (from when she grew) comes back as the baby that still rides and flies; the "falling asleep" story point;
// a second story round in the same sitting: the pumpkin big again, the sun can be put to bed again, the tower's stars dark.
//   SERVE=8766 node cdp.mjs tests/t-paper-round.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765, only = process.env.ONLY || '';
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const LAND = { width: 750, height: 313, deviceScaleFactor: 2, mobile: true };
  const until = async (expr, secs) => { for (let i = 0; i < secs * 20; i++) { const v = await t.ev(expr); if (typeof v === 'string' && v.startsWith('ERR')) { console.log('FAIL the page threw: ' + v); return false; } if (v) return true; await t.sleep(50); } return false; };
  const btn = id => t.ev(`(b => !b || b.hidden ? null : (r => [r.left + r.width / 2, r.top + r.height / 2])(b.getBoundingClientRect()))(document.getElementById('${id}'))`);
  const load = async () => { await t.send('Emulation.setDeviceMetricsOverride', LAND); await t.go(`http://127.0.0.1:${port}/paper/?test`); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500); await t.sleep(2500); };
  const point = async name => { await load(); await t.ev(`__p.storyPoint(${JSON.stringify(name)})`); await t.sleep(2500); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500); await t.sleep(2000); };
  if (!only || only === 'old') {
    await load(); const d = await t.ev(`__p.places('dorp')`);
    await t.ev(`localStorage.setItem('eh-paper-save-test', JSON.stringify({ v: 1, who: 'anna', stage: 'baby', gear: { snorkel: true, hook: true, potion: true, grown: true, wings: true, feathers: [] }, coins: 5, seen: ['ei', 'uitgekomen', 'groot'], taken: [], own: [], on: {}, where: [${d.start[0]}, ${d.start[1]}], eve: 0, t: Date.now(), point: 'old' }))`);
    await t.go(`http://127.0.0.1:${port}/paper/?test`); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500); await t.sleep(3000);
    const u = await t.ev(`(f => [f.w, f.h])(__p.dbg.figures.find(f => f.name === 'unicorn'))`); ok(u[0] === 220 && u[1] === 200, `an old save where she had grown: the baby comes back (${u})`);
    const r = await btn('ride'); ok(!!r, 'the ride button shows'); if (r) { await t.click(...r); await t.sleep(800); ok((await t.ev('__p.ride()')).on, 'she rides the baby'); const f = await btn('fly'); ok(!!f, 'and with the wings kept, she can fly'); if (f) { await t.click(...f); ok(await until(`__p.ride().fly`, 4), 'up they fly'); await t.sleep(1500); await t.shot('tmp-shots/r-old-fly-land.png'); } }
  }
  if (!only || only === 'sleepy') {
    await point('Falling asleep, and the flight home'); ok(await until(`__p.toy('zaal').sleepy`, 6), 'the point "falling asleep": it gets sleepy at once'); await t.sleep(9000); await t.shot('tmp-shots/r-sleepers-land.png');
  }
  if (!only || only === 'again') {
    await point('The flight home, and the dream again');
    ok(await until(`__p.quest().stage === 'dream'`, 60), 'home, and the dream again'); ok(await until(`__p.quest().stage === 'zoek'`, 30), 'morning: a new round');
    ok(!(await t.ev(`__p.toy('pompoen')`)).open, 'the pumpkin is big on the bridge again'); const tw = await t.ev(`__p.toy('toren')`); ok(tw.next === 0 && !tw.done, 'the tower\'s stars are dark again');
    await t.ev(`__p.keys(['d'])`); await t.sleep(300); await t.ev(`__p.keys([])`); await t.sleep(1500);   // (she gets out of bed)
    await t.ev(`__p.quest({ stage: 'ei' })`); const w = await t.ev(`__p.places('wei')`); await t.ev(`__p.placeAt(${w.top[0] + 1.6}, ${w.top[1] + .6})`); await t.sleep(2600);
    const n0 = await t.ev(`__p.toy('nest')`); ok(n0.sun === 0 && !n0.inNest, 'the nest is empty, the sun up');
    { const [sx, sy] = await t.ev(`__p.point(${n0.nestAt[0]}, ${n0.nestAt[1] + .1}, ${n0.nestAt[2]})`); await t.click(sx, sy); } ok(await until(`__p.toy('nest').inNest`, 8), 'the egg goes in again');
    await t.sleep(1200); { const sa = (await t.ev(`__p.toy('nest')`)).sunAt; const [sx, sy] = await t.ev(`__p.point(${sa[0]}, ${sa[1]}, ${sa[2]})`); await t.click(sx, sy); } await t.sleep(900); ok((await t.ev(`__p.toy('nest')`)).taps >= 1 && (await t.ev(`__p.toy('nest')`)).sun > .1, 'and the sun can be put to bed again');
  }
}
