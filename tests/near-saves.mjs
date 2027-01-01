// Only what is nearby (game/nearby.js) and her saved game: the same save with the whole world (near=0), with only her part, and after a visit of every
// other part. What the game writes down must be the same each time. Each save starts on the farm, which is always there
//   ROOD=0 GAME=<port> node cdp.mjs tests/near-saves.mjs
import { open, SAVE } from './near-fly.mjs';
const real = ms => new Promise(r => setTimeout(r, ms));
const on = (stage, gear, more = {}) => ({ ...SAVE, stage, gear: { feathers: [], ...gear }, ...more });
const SAVES = {
  search: on('zoek', { sawCave: true, bridgeDown: true, forestAwake: true, forestLane: [0, 1, 2, 5] }, { seen: [] }),
  egg: on('ei', { metWitch: true, bits: ['paddenstoel', 'wantje', 'knoop'], sawMural: true, sawPumpkin: true }, { seen: ['ei'], open: 'hol' }),
  done: on('baby', {
    forestAwake: true, feathers: ['uil', 'meeuw', 'papegaai'], wings: true, potion: true, metWitch: true, snorkel: true, island: true, oars: true, boat: 'regenboog', sawMama: true, star: 'worn', lambFound: true, lambHome: true, fair: { step: 'done', prints: [] },
    petSeats: { 'dorp/eend1': { name: 'ground', x: 70, z: 3, y: 0 }, 'bos/egel': { name: 'ground', x: 72, z: 4, y: 0 }, 'kasteel/pauw': { name: 'ground', x: 74, z: 2, y: 0 }, 'sneeuw/pinguin': { name: 'ground', x: 66, z: 3, y: 0 } }, sweets: 2, orkest: ['trom']
  }, { coins: 123, own: ['bril'], taken: ['dorp:1', 'kasteel:2', 'regenboog:3'] })
};
const flat = (o, at = '', out = {}) => { if (o && typeof o === 'object' && Object.keys(o).length) for (const k in o) flat(o[k], at + '.' + k, out); else out[at] = JSON.stringify(o); return out; };
const diff = (a, b) => { const [x, y] = [flat(a), flat(b)]; return [...new Set([...Object.keys(x), ...Object.keys(y)])].filter(k => x[k] !== y[k] && !/^\.(t|where|isle|look)\b/.test(k)).map(k => `${k}: ${x[k]} -> ${y[k]}`); };
export default async function (t) {
  for (const [name, sv] of Object.entries(SAVES)) {
    if (process.env.ONLY && process.env.ONLY !== name) continue;
    const got = {};
    for (const q of ['?near=0', '']) {
      await t.send('Page.addScriptToEvaluateOnNewDocument', { source: 'try { sessionStorage.removeItem("put"); } catch {}' });
      await open(t, sv, q); await real(1500);
      got[q || 'near'] = await t.ev('__p.dbg.save()');
    }
    console.log('NEAR', name, 'given -> whole world', JSON.stringify(diff(sv, got['?near=0'])).slice(0, 500));
    console.log('NEAR', name, 'whole world -> her part', JSON.stringify(diff(got['?near=0'], got.near)).slice(0, 900));
    for (const to of ['castle', 'fair']) {
      await t.ev(`__p.dbg.swapTo('${to}').then(() => 1)`);
      for (let i = 0; i < 60 && !(await t.ev("(() => { const n = __p.dbg.nearby(); return n.part === 'home' && !n.swap; })()")); i++) await real(200);
    }
    console.log('NEAR', name, 'her part -> after the castle and the fair', JSON.stringify(diff(got.near, await t.ev('__p.dbg.save()'))).slice(0, 900), await t.ev("JSON.stringify([__p.dbg.nearby(), __errs.slice(0, 2)])"));
  }
}
