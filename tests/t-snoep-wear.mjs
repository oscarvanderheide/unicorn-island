// (SET=sneeuw WHO=rendier,pinguin2: the snow island) What the candy island's characters wear in every one of their drawings: given a boot, then frame by frame.
// WHO=alpaca,kind   SERVE=8875 PORT=9475 node cdp.mjs tests/t-snoep-wear.mjs
import { film } from './film.mjs';
const N = { tuinier: 6, grachtzwaan0: 6, grachtzwaan1: 6, rendier: 16, rendier2: 16, pinguin2: 9, pinguinkuiken: 9, alpaca: 22, kind: 7, flamingo: 10, flamingo2: 10, lollyslak: 8, spekschaap1: 11, suikerspin: 5 };
const GIFT = {};
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8803}/game/?test`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1000);
  await t.ev(`__p.story("${process.env.SET === 'sneeuw' ? 'The snow island' : process.env.SET === 'kasteel' ? 'The castle island: over the bridge' : 'Candy island: the town, the doors open'}")`); await t.sleep(3000);
  for (const w of (process.env.WHO || Object.keys(N).join()).split(',')) {
    const F = `__p.dbg.figures.find(f => f.name === '${w}')`;
    const [x, z] = await t.ev(`[${F}.x, ${F}.z]`);
    await t.ev(`__p.placeAt(${x + +(process.env.DX || 1.6)}, ${z + 0.6})`); await t.sleep(2500);
    const r = await t.ev(`__p.likesTry('${w}', '${GIFT[w] || 'laars'}', { kind: 'tulp', v: 0 })`); await t.sleep(6000);
    console.log(w, r, JSON.stringify(await t.ev(`__p.gear?.worn || __p.info().gear?.worn || null`)));
    const p = await t.ev(`((f) => __p.point(f.x, f.g.position.y + f.H * 0.5, f.z))(${F})`);
    await t.ev(`{ const f = ${F}, t0 = __p.clock(); window.__fr = 0; const px = f.x, pz = f.z; f.act = () => { f.x = px; f.z = pz; f.setFrame(window.__fr = Math.min(${N[w] - 1}, Math.floor((__p.clock() - t0) / 0.5))); }; }`);
    const f = await film(t, { every: 0.5, n: N[w], cols: 8, crop: [Math.max(0, p[0] - 60), Math.max(0, p[1] - 70), 120, 120], scale: 2, info: 'window.__fr' });
    await f.save(`tmp-shots/wear-${w}.jpg`);
  }
}
