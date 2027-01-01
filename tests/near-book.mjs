// Only what is nearby (game/nearby.js): the story book (?dev) opens with the part its point is in. ONLY=<words in a point's name>
const real = ms => new Promise(r => setTimeout(r, ms));
export default async function (t) {
  const base = process.env.SITE || `http://127.0.0.1:${process.env.GAME || 8941}/game/`;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__errs = []; addEventListener('error', e => __errs.push(String(e.error?.stack || e.message).slice(0, 300)));` });
  await t.send('Page.navigate', { url: base + '?dev' });
  const ready = async () => { for (let i = 0; i < 80 && !(await t.ev('!!window.__p && __p.stats().sets.length > 5')); i++) await real(200); await real(2500); };
  await ready();
  const names = JSON.parse(await t.ev('JSON.stringify(__p.storyPoints())')), want = [/washed ashore/, /square|great doors/, /seven rings/, /[Cc]astle|[Mm]ama/, /forest asleep/];
  for (const w of want) {
    const n = names.find(q => w.test(q)); if (!n) { console.log('NEAR no point', String(w)); continue; }
    t.ev(`__p.storyPoint(${JSON.stringify(n)}); 1`); await real(1500); await ready();
    console.log('NEAR book', n, await t.ev('JSON.stringify([__p.dbg.nearby().part, __p.stats().set, __p.stats().sets.length, [__p.dbg.girl().x, __p.dbg.girl().z].map(Math.round), __errs.slice(0, 2)])'));
  }
}
