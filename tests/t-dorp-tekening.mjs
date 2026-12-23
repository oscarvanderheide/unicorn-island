// The village's drawing on her house (postbag.js): hung in the days without a unicorn (an open spot), then she has one: it is drawn in
// while she is out, never before her eyes, and stays in it in a later round without a unicorn.
export default async function (t) {
  const port = process.env.SERVE || 8765, ok = (v, m) => console.log((v ? 'ok   ' : 'FAIL ') + m), st = () => t.ev(`__p.toy('postbode').bag`);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const start = async (stage, gear) => {
    await t.go(`http://127.0.0.1:${port}/game/people3.html`);
    await t.ev(`localStorage.setItem('eh-paper-save-test', ${JSON.stringify(JSON.stringify({ v: 1, who: 'anna', stage, gear: { grown: false, feathers: [], post: { drop: true, got: [0, 1, 2, 3, 4], cap: true }, ...gear }, coins: 5, seen: stage === 'baby' ? ['ei', 'uitgekomen'] : [], taken: [], set: 'dorp' }))})`);
    await t.go(`http://127.0.0.1:${port}/game/?test`); for (let i = 0; i < 60 && !(await t.ev(`!!window.__p && __p.info().set === 'dorp' && !!__p.toy('postbode')`)); i++) await t.sleep(300);
    await t.sleep(1500);
  };
  // ('dream' is never taken up from a save: that is a new game)
  for (const stage of ['ei', 'zoek']) { await start(stage, { tekening: { uni: null } }); const s = await st(); ok(s.hangs && s.drawn === 0, stage + ': hangs, with an open spot ' + JSON.stringify(s)); }
  await start('baby', { tekening: { uni: null } }); await t.ev(`__p.placeAt(-9.6, -8.9)`); await t.sleep(1500); const a = await st(); await t.shot('tmp-shots/tek-near.png');
  await t.ev(`__p.placeAt(4, 0.5)`); await t.sleep(1500); await t.ev(`__p.placeAt(-9.6, -8.9)`); await t.sleep(2500); const b = await st(); await t.shot('tmp-shots/tek-in.png');
  ok(b.drawn === 1, `a unicorn: drawn in (near the house first ${a.drawn}, after a walk ${b.drawn})`);
  await start('zoek', { cycle: 1, coat: 1, tekening: { uni: 0 } }); const c = await st(); ok(c.hangs && c.drawn === 1, 'a later round without one: the first one stays on it ' + JSON.stringify(c));
}
