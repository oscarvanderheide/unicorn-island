// The two children on the playground (sandkids.js): WHO=girl (three taps: bone, teapot, mole; DOG=1 her dog is with her and gets the
// bone) | boy (the robot; BONK=1 a tap on his bucket under way; RIDE=1 his bucket tapped while he is on the slide; BLOCK=1 she stands in his
// way; HEAP=1 she stays on the heap) | both (at once, she runs over the heap meanwhile)
import { film } from './film.mjs';
export default async function (t) {
  const port = process.env.SERVE || 8765, E = process.env, who = E.WHO || 'girl', tag = who + (E.DOG ? '-dog' : '') + (E.BONK ? '-bonk' : '') + (E.RIDE ? '-ride' : '') + (E.BLOCK ? '-block' : '') + (E.HEAP ? '-heap' : '');
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const ok = (v, m) => console.log((v ? 'ok   ' : 'FAIL ') + m), st = () => t.ev(`__p.toy('zandkinderen')`), until = async (e, s = 25) => { for (let i = 0; i < s * 5; i++) { if (await t.ev(e)) return true; await t.sleep(200); } return false; };
  await t.go(`http://127.0.0.1:${port}/game/?set=dorp&test`); await until('!!window.__p && !!__p.toy("zandkinderen")'); await t.sleep(1500);
  if (E.DOG) { await t.ev(`__p.placeAt(10.3, 1.6)`); await t.sleep(1500); await t.ev(`__p.tap('hond')`); await t.sleep(1000); }
  const [hx, hz] = E.HEAP ? [-27.1, -6.75] : E.BLOCK ? [-25.4, -7.1] : [-25.2, -6.0]; await t.ev(`__p.placeAt(${hx}, ${hz})`); await t.sleep(2500);
  if (E.DOG) { await until(`(d => Math.hypot(d[0] + 25.2, d[1] + 6) < 4)(__p.toy('dog').at)`, 40); await t.sleep(1500); console.log('dog', JSON.stringify(await t.ev(`__p.toy('dog')`))); }
  await t.shot(`tmp-shots/sand-${tag}-0.png`);
  const spot = n => t.ev(`(f => __p.point(f.x, 0.55, f.z))(__p.dbg.figures.find(f => f.name === '${n}'))`), info = `(s => (s.hole || '') + ' ' + (s.robot || '') + (s.robot ? '' : ' ' + (s.ride || '')))(__p.toy('zandkinderen'))`;
  const p = await spot('zandkind1'), crop = [Math.max(0, Math.min(750 - 420, p[0] - 130)), Math.max(0, Math.min(313 - 210, p[1] - 120)), 420, 210];
  if (who === 'girl') for (const f of (E.ONLY || 'bot,theepot,mol').split(',')) {
    if (E.ONLY) await t.ev(`0`);
    await until(`__p.toy('zandkinderen').hole === null && ['dig','pat','cheer'].includes(__p.toy('zandkinderen').job)`);
    const a = await film(t, { every: f === 'bot' && E.DOG ? 0.55 : 0.4, n: f === 'bot' && E.DOG ? 36 : 30, cols: 6, crop, scale: 0.75, info: E.DOG ? `(${info}) + __p.toy('dog').mode` : info });
    await t.click(...(await spot('zandkind1'))); await a.save(`tmp-shots/sand-${tag}-${f}.jpg`); const s = await st(); ok(s.holes > 0 && (await until(`__p.toy('zandkinderen').hole === null`)), f + ' ' + JSON.stringify(s)); if (E.DOG) return console.log('dog', JSON.stringify(await t.ev(`__p.toy('dog')`)));
  }
  if (who === 'boy' || who === 'both') {
    if (E.RIDE) { await t.ev(`__p.toyDo('zandkinderen', 'slide')`); await until(`__p.toy('zandkinderen').ride === 'climb'`); } else await until(`__p.toy('zandkinderen').ride === null`, 20);
    const a = await film(t, { every: 0.45, n: 36, cols: 6, crop, scale: 0.75, info }); if (E.RIDE) await t.ev(`__p.tap('zand-emmer')`); else await t.click(...(await spot('zandkind2'))); if (who === 'both') { await t.sleep(400); await t.click(...(await spot('zandkind1'))); }
    if (E.BONK) { await until(`__p.toy('zandkinderen').robot === 'walk'`); await t.sleep(900); await t.click(...(await spot('zandkind2'))); }
    await a.save(`tmp-shots/sand-${tag}.jpg`); ok(await until(`__p.toy('zandkinderen').robot === null && __p.toy('zandkinderen').robots === 1`, 30), 'the robot is a boy again'); ok(await until(`__p.toy('zandkinderen').hole === null`), 'and she digs on ' + JSON.stringify(await st()));
    await t.shot(`tmp-shots/sand-${tag}-1.png`);
  }
}
