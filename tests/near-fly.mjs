// Only what is nearby (game/nearby.js): her own game, from home by air to the castle and back, and to the fair. Says which part is there, what the swap took and what is there twice
//   ROOD=0 GAME=<port> node cdp.mjs tests/near-fly.mjs
// (`where` in the island's own measure: `isle` says it lay at 0, 0)
export const SAVE = { v: 1, who: 'anna', stage: 'baby', gear: { forestAwake: true, feathers: [], wings: true, potion: true, island: true, oars: true, star: 'worn', fair: { step: 'done' } }, coins: 5, seen: ['ei', 'pompoen', 'vliegen'], taken: [], own: [], on: {}, eve: 0, t: 1, where: [0, 0], isle: ['wei', 0, 0] };
export async function open(t, save = SAVE, query = '') {
  const url = (process.env.SITE || `http://127.0.0.1:${process.env.GAME || 8941}/game/`) + query;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.send('Page.addScriptToEvaluateOnNewDocument', { source: `if (!sessionStorage.put) { sessionStorage.put = 1; localStorage.setItem('eh-paper-save-1', ${JSON.stringify(JSON.stringify(save))}); } window.__errs = []; addEventListener('error', e => __errs.push(String(e.error?.stack || e.message).slice(0, 400))); addEventListener('unhandledrejection', e => __errs.push('rej ' + String(e.reason?.stack || e.reason).slice(0, 400)));` });
  await t.send('Page.navigate', { url });
  for (let i = 0; i < 100 && !(await t.ev("!!window.__p && !!document.querySelector('.op-picks .savecard.cur, .op-play')")); i++) await new Promise(r => setTimeout(r, 200));
  await new Promise(r => setTimeout(r, 1500));
  await t.ev("document.querySelector('.op-picks .savecard.cur, .op-play')?.click(); 1");
  await new Promise(r => setTimeout(r, 2200));
}
export const say = async (t, what) => console.log('NEAR', what, await t.ev("JSON.stringify({ ...__p.dbg.nearby(), set: __p.stats().set, n: __p.stats().sets.length, figs: __p.dbg.figures ? undefined : 0, at: [__p.dbg.girl().x, __p.dbg.girl().z].map(Math.round), errs: __errs.slice(0, 3) })"));
/** she flies to (x, z), a step at a time as the stick would take her */
export async function flyTo(t, x, z, shots = {}) {
  for (let i = 0; i < 90; i++) {
    const d = JSON.parse(await t.ev(`(() => { const g = __p.dbg.girl(), n = __p.dbg.nearby(); if (n.swap !== 'busy') __p.dbg.flyOn(${x}, ${z}); return JSON.stringify([Math.hypot(g.x - ${x}, g.z - ${z}), n.swap]); })()`));
    if (d[1] && shots[d[1]]) { await t.shot(shots[d[1]]); delete shots[d[1]]; }
    if (d[0] < 1.5 && !d[1]) return true;
    await new Promise(r => setTimeout(r, 180));
  }
  return false;
}
export default async function (t) {
  await open(t);
  await say(t, 'start');
  await t.shot('tmp-shots/near-0.png');
  console.log('NEAR up', await t.ev('__p.dbg.up()'));
  await new Promise(r => setTimeout(r, 1500));
  console.log('NEAR there', await flyTo(t, 165, -5, { closing: 'tmp-shots/near-1.png', busy: 'tmp-shots/near-2.png', opening: 'tmp-shots/near-3.png' }));
  await say(t, 'castle'); await t.shot('tmp-shots/near-4.png');
  console.log('NEAR there', await flyTo(t, 70, 0, { opening: 'tmp-shots/near-5.png' }));
  await say(t, 'farm'); await t.shot('tmp-shots/near-6.png');
  console.log('NEAR there', await flyTo(t, 140, 75, { opening: 'tmp-shots/near-7.png' }));
  await say(t, 'fair'); await t.shot('tmp-shots/near-8.png');
  await t.ev('1');
}
