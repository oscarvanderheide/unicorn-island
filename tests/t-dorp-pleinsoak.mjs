// Everybody of the square and the playground tapped at random (SEED, SECS), with the ball, the heap, the kennel and running about in
// between: nobody gets stuck, the dog has one errand at a time and is hers again afterwards, no errors on the page.
export default async function (t) {
  const port = process.env.SERVE || 8765, ok = (v, m) => console.log((v ? 'ok   ' : 'FAIL ') + m); let seed = +(process.env.SEED || 1); const R = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/people3.html`);
  await t.ev(`localStorage.setItem('eh-paper-save-test', ${JSON.stringify(JSON.stringify({ v: 1, who: 'anna', stage: process.env.STAGE || 'baby', gear: { grown: false, feathers: [], tekening: { uni: null }, post: { drop: true, got: [0, 1, 2, 3, 4], cap: true } }, coins: 5, seen: ['ei', 'uitgekomen'], taken: [], set: 'dorp' }))})`);
  await t.go(`http://127.0.0.1:${port}/game/?test`); for (let i = 0; i < 60 && !(await t.ev(`!!window.__p && __p.info().set === 'dorp' && !!__p.toy('postbode')`)); i++) await t.sleep(300);
  await t.ev(`window.__errs = []; addEventListener('error', e => __errs.push(e.message)); __p.watch('excuse', 9999)`); await t.ev(`__p.placeAt(-0.5, 2.4)`); await t.sleep(1200); await t.ev(`__p.tap('hond')`);
  const all = () => t.ev(`({ p: __p.toy('postbode').bag, m: __p.toy('muzikant').mode, d: __p.toy('dog'), z: __p.toy('zandkinderen'), v: __p.toy('duiven').at[2][2] })`);
  const SQ = [[2.6, -2.0], [3.6, -0.8], [0, 2], [5, 0.6]], PL = [[-25.2, -6], [-26.4, -5.6], [-24, -5.8], [-27.2, -6.9]], seen = {}, note = k => (seen[k] = (seen[k] || 0) + 1); let at = 'sq';
  const t0 = Date.now(); while (Date.now() - t0 < +(process.env.SECS || 70) * 1000) {
    const r = R(); if (r < 0.1) { at = at === 'sq' ? 'pl' : 'sq'; const [x, z] = (at === 'sq' ? SQ : PL)[0]; await t.ev(`__p.placeAt(${x}, ${z})`); }
    else if (r < 0.3) { const [x, z] = (at === 'sq' ? SQ : PL)[Math.floor(R() * 4)]; await t.ev(`__p.walkTo(${x}, ${z})`); }
    else { const who = at === 'sq' ? ['postbode', 'postbode', 'muzikant', 'muzikant', 'muzikant', 'duif3', 'hond'] : ['zandkind1', 'zandkind2', 'zandkind2', 'zand-emmer', 'hond', 'bal']; const w = who[Math.floor(R() * who.length)]; await t.ev(`(f => f && __p.tap('${w}'))(__p.dbg.figures.find(f => f.name === '${w}'))`); }
    await t.sleep(300 + R() * 2500); const s = await all(); note('post ' + (s.p.act || s.p.trail && 'trail' || '-')); note('music ' + s.m); note('dog ' + s.d.mode + (s.d.job ? ':' + s.d.job : '')); note('girl ' + (s.z.hole || s.z.job)); note('boy ' + (s.z.robot || s.z.ride)); note('duif ' + s.v);
  }
  console.log(JSON.stringify(seen)); await t.ev(`__p.placeAt(-25.2, -6)`); await t.sleep(30000); let e = await all(); ok(!e.z.hole && !e.z.robot && ['wait', 'follow'].includes(e.d.mode), 'the playground comes to rest ' + JSON.stringify(e.z) + JSON.stringify(e.d));
  await t.ev(`__p.placeAt(4, 0.5)`); await t.sleep(30000); e = await all(); ok(!e.p.act && !e.p.trail && !e.m && !e.d.job, 'the square comes to rest ' + JSON.stringify(e)); const errs = await t.ev('__errs'); ok(!errs.length, 'no errors ' + JSON.stringify(errs));
}
