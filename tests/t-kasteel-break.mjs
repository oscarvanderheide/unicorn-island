// Castle island: the characters' own jokes broken off halfway, all at once, and with no unicorn (docs/characters-plan.md, section 4).
//   SERVE=8854 PORT=9454 ONLY=taps,bridge,mill,nouni,evening node cdp.mjs tests/t-kasteel-break.mjs
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const U = `http://127.0.0.1:${process.env.SERVE || 8854}/game/?test`;
  const ready = async () => { for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(250); await t.sleep(1500); };
  await t.go(U); await ready();
  const F = n => `__p.dbg.figures.find(f => f.name === '${n}')`;
  const story = async n => { await t.ev(`__p.story('${n}')`); await t.sleep(3500); };
  const at = async (x, z, s = 1800) => { await t.ev(`__p.watch('excuse', 2)`); await t.ev(`__p.placeAt(${159.749 + x}, ${-0.57 + z})`); await t.sleep(s); };
  const tap = n => t.ev(`__p.tap('${n}')`), toy = n => t.ev(`__p.toy('${n}')`);
  const until = async (js, s = 15) => { for (let i = 0; i < s * 5; i++) { if (await t.ev(js)) return true; await t.sleep(200); } return false; };
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const calm = `(o => o.swans.every(s => !s.mode || s.mode === 'float'))(__p.toy('orde')) && !__p.toy('rozen').mode && __p.toy('kasteel').jokes.every(j => j < 0)`;
  const part = async (n, f) => { if (ONLY.length && !ONLY.includes(n)) return; console.log('--', n); await f(); };
  const say = async () => console.log(JSON.stringify([(await toy('orde')).swans, await toy('rozen'), (await toy('kasteel')).jokes]));

  await part('taps', async () => {
    await story('The castle island: over the bridge'); await at(4.6, -17.6);
    for (let i = 0; i < 40; i++) { await tap(['grachtzwaan0', 'tuinier', 'grachtzwaan1', 'raam0', 'rozenstruik', 'raam1', 'raam2', 'trompetter'][i % 8]); await t.sleep(330); }
    await say(); ok(await until(calm, 60), 'forty taps on everybody: calm again'); await say(); await t.shot('tmp-shots/b-taps.png');
  });
  await part('bridge', async () => {
    await story('The castle island: both chains tight'); { const p = await t.ev(`__p.places('kasteel').lion`); await t.ev(`__p.placeAt(${p.join()})`); await t.sleep(3500); }
    await tap('grachtzwaan0'); await tap('grachtzwaan1'); await t.sleep(1500);
    await until(`(() => { const a = __p.screen('draakje'); return a && a[0] > 20 && a[0] < 730 && a[1] > 0 && a[1] < 313; })()`, 12); const press = async n => { const q = await t.ev(`__p.screenOf(${(await toy('leeuw')).spots[n]})`); await t.click(q[0], q[1]); }; await press('bal'); await t.sleep(300); console.log(JSON.stringify(await toy('leeuw')).slice(0, 200)); await until(`__p.toy('leeuw').place === 'arms' && !__p.toy('leeuw').film`, 14); await t.sleep(800); await press('kop'); const g = await until(`__p.toy('leeuw').place === 'in'`, 12); console.log('ball in', g);
    for (let i = 0; i < 16; i++) { await tap('grachtzwaan' + (i % 2)); await t.sleep(700); }
    ok(await until(`__p.toy('orde').bridge === 1`, 20), 'the bridge comes down through the jokes of the swans'); await t.shot('tmp-shots/b-bridge.png');
    ok(await until(`!__p.toy('leeuw').film && ${calm}`, 40), 'and all is calm'); await say();
    await tap('grachtzwaan1'); await t.sleep(1500); ok((await toy('orde')).swans[1].mode, 'with the bridge down the sailing swan sails'); await until(calm, 30);
  });
  await part('mill', async () => {
    await story('The castle island: over the bridge'); await at(-11.6, 8.0);
    const M = () => toy('drakenmolen'); await tap('watervalletje'); await t.sleep(1500); await tap('molenmuis'); await t.sleep(900);
    for (const k of ['brake', 'wheel', 'brake', 'wheel']) { const p = (await M()).spots[k]; if (p) { const q = await t.ev(`__p.point(${p.join()})`), b0 = (await M()).brake; await t.click(q[0], q[1]); await t.sleep(900); console.log(k, b0, (await M()).brake, (await M()).w, 'mouse', (await M()).muis); } }
    await tap('molenmuis'); await tap('meelzak'); const tr = []; for (let i = 0; i < 40; i++) { tr.push((await M()).muis); await t.sleep(400); } console.log(tr.join(' ')); ok(tr.some(v => v > 9), 'the mouse finishes its walk'); await t.sleep(2500); console.log('again', (await M()).muis);
    await at(4, 0); await t.sleep(14000); ok((await M()).muis < 0 && !(await t.ev(`${F('molenmuis')}.g.visible`)), 'she left: the mouse is home, behind its falls');
  });
  await part('evening', async () => {
    await story('The castle island: over the bridge'); await at(1.0, -24.2); await t.ev(`__p.night && __p.night(true)`); await t.sleep(2500);
    await tap('raam0'); await t.sleep(2000); await t.shot('tmp-shots/b-eve.png');
  });
  await part('nouni', async () => {
    await story('The castle island: over the bridge');
    const s = await t.ev(`(() => { dispatchEvent(new Event('pagehide')); const s = JSON.parse(localStorage['eh-paper-save-test']); s.stage = 'zoek'; s.point = '';
      return btoa(unescape(encodeURIComponent(JSON.stringify(s)))).replace(/\\+/g, '-').replace(/\\//g, '_').replace(/=+$/, ''); })()`);
    await t.go(U + '&load=' + s); await ready(); await t.sleep(2500);
    console.log('no unicorn:', await t.ev(`JSON.stringify({ uni: ${F('unicorn')}?.g.visible, away: ${F('unicorn')}?.away, set: __p.info().set, stage: __p.info().stage })`));
    await at(-1.4, -17.9); await tap('grachtzwaan0'); await tap('grachtzwaan1'); await t.sleep(2500); await say(); await t.shot('tmp-shots/b-nu1.png');
    await at(11.4, -13.1); await tap('tuinier'); await t.sleep(2500); await say(); await t.shot('tmp-shots/b-nu2.png');
    await at(-11.6, 8.0); await tap('watervalletje'); await t.sleep(1500); await tap('molenmuis'); await t.sleep(4800); console.log((await toy('drakenmolen')).muis); await t.shot('tmp-shots/b-nu3.png'); ok(await until(`__p.toy('drakenmolen').muis < 0`, 20), 'the mouse gets home');
  });
}
