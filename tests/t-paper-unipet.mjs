// What her unicorn does when she taps it (game/unipet.js), filmed: tmp-shots/uni-<NAME>.jpg.
// SET=dorp AT=x,z (the world's measure) WHO=anna|fenna COAT=0..5 WORN=crown,star,scarf,wings TAPS=5 GAP=700 (ms) WANT=lean|sniff|tip|water
// WALK=x,z: she walks off there after the last tap (it must let go at once). Every tap is a real one on the unicorn.
import { film } from './film.mjs';
export default async function (t) {
  const E = process.env, port = E.SERVE || 8765, set = E.SET || 'dorp', worn = (E.WORN || '').split(','), want = E.WANT || 'lean', ok = (v, m) => console.log((v ? 'ok   ' : 'FAIL ') + m);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true }); await t.go(`http://127.0.0.1:${port}/game/people3.html`);
  await t.ev(`localStorage.setItem('eh-paper-save-test', JSON.stringify({ v: 1, who: '${E.WHO || 'anna'}', stage: 'baby', gear: { cycle: ${E.COAT || 0}, coat: ${E.COAT || 0}, herd: [], crown: ${worn.includes('crown')}, star: ${worn.includes('star') ? "'worn'" : 'null'}, scarf: ${worn.includes('scarf')}, wings: ${worn.includes('wings')} }, coins: 5, seen: ['ei', 'uitgekomen'], taken: [], set: '${set}' }))`);
  await t.go(`http://127.0.0.1:${port}/game/?${E.SET ? 'set=' + set + '&' : ''}who=${E.WHO || 'anna'}&test`); for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250); await t.sleep(2500);
  if (E.SET) await t.ev(`__p.gear({ crown: ${worn.includes('crown')}, scarf: ${worn.includes('scarf')}, wings: ${worn.includes('wings')}, coat: ${E.COAT || 0} })`);
  await t.ev(`__p.watch('excuse', 4)`); if (E.AT) await t.ev(`__p.placeAt(${E.AT})`); await t.sleep(3500);
  const U = () => t.ev(`(u => { const p = __p.point(u.x, u.y + 0.4, u.z); return { p, x: u.x, z: u.z }; })(__p.dbg.figures.find(f => f.name === 'unicorn'))`), G = () => t.ev(`(g => [g.x, g.z, g.poseName, g.lean])(__p.dbg.figures.find(f => f.name === 'girl'))`);
  const u0 = await U(), g0 = await G(), crop = E.CROP ? E.CROP.split(',').map(Number) : [Math.max(0, Math.min(430, u0.p[0] - 160)), Math.max(0, Math.min(113, u0.p[1] - 120)), 320, 200];
  console.log('before', JSON.stringify(await t.ev(`(() => { const u = __p.dbg.figures.find(f => f.name === 'unicorn'), g = __p.dbg.figures.find(f => f.name === 'girl'); return { busy: u.busy, away: u.away, waits: u.waits, stay: u.stay, str: u.strolling, sw: u.swimming, lift: u.lift, uy: u.y, gsw: g.swimming, glift: g.lift, gy: g.y, pose: g.poseName, d: Math.hypot(u.x - g.x, u.z - g.z) }; })()`)));
  const a = await film(t, { every: +(E.EVERY || 0.25), n: +(E.N || 36), cols: 6, scale: 1, crop, info: `(s => s.act + ' ' + s.level + ' ' + s.frame)(__p.pet())` });
  for (let i = 0; i < +(E.TAPS || 1); i++) { const u = await U(); await t.click(...u.p); await t.sleep(+(E.GAP || 700)); }
  console.log('after the taps', JSON.stringify(await t.ev('__p.pet()')));
  if (E.WALK) { await t.ev(`__p.walkTo(${E.WALK})`); await t.sleep(250); const s = await t.ev('__p.pet()'), g = await G(); ok(!s.kind && !g[2] && !g[3], 'she walks off and it is over ' + JSON.stringify([s, g])); }
  await a.save(`tmp-shots/uni-${E.NAME || want}.jpg`);
  for (let i = 0; i < 60 && (await t.ev('__p.pet().kind')); i++) await t.sleep(250); const s = await t.ev('__p.pet()'), g = await G();
  ok({ lean: s.counts.lean, sniff: s.counts.sniff, tip: s.counts.tiptoe, water: s.counts.startle }[want] > 0, want + ' ' + JSON.stringify(s.counts)); ok(!s.kind && !g[2] && !g[3], 'both themselves again ' + JSON.stringify([s.frame, g, g0.slice(0, 2)]));
}
