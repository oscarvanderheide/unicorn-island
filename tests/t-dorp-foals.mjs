// The foals in the village's pen (game/pen.js), filmed one by one: PART=jumper|chaser|hider|sleeper|copycat|girl|alone|two
// (girl: the copycat in a new round, without a unicorn). Contact sheets in tmp-shots/foal-<part>.jpg. HERD=0,1,2,3,4
import { film } from './film.mjs';
export default async function (t) {
  const port = process.env.SERVE || 8765, part = process.env.PART || 'jumper', ok = (v, m) => console.log((v ? 'ok   ' : 'FAIL ') + m);
  const HERD = part === 'alone' ? [1] : process.env.HERD === undefined && part === 'one' ? [0] : part === 'two' ? [0, 1] : (process.env.HERD || '0,1,2,3,4').split(',').map(Number), NOUNI = part === 'girl' || !!process.env.NOUNI;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/people3.html`);
  await t.ev(`localStorage.setItem('eh-paper-save-test', JSON.stringify({ v: 1, who: 'anna', stage: '${NOUNI ? 'zoek' : 'baby'}', gear: { cycle: ${HERD.length}, coat: ${HERD.at(-1) + 1}, herd: ${JSON.stringify(HERD)} }, coins: 5, seen: ${NOUNI ? '[]' : "['ei', 'uitgekomen']"}, taken: [], set: 'dorp' }))`);
  await t.go(`http://127.0.0.1:${port}/game/?test`); for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250); await t.sleep(2500);
  await t.ev(`__p.watch('excuse', 4)`); await t.ev(`__p.placeAt(${process.env.AT || (part === 'copycat' || part === 'girl' ? '-3.6, -10.7' : '-2.9, -10.9')})`); await t.sleep(4500);
  const st = () => t.ev(`__p.toy('hek')`), F = i => t.ev(`(f => ({ x: f.x, y: f.y, z: f.z, lean: f.lean }))(__p.dbg.figures.find(f => f.name === 'veulen${i}'))`), KIND = ['copycat', 'hider', 'jumper', 'chaser', 'sleeper'];
  const tap = async (i, up = 0.35) => { const f = await F(i), p = await t.ev(`__p.point(${f.x}, ${f.y + up}, ${f.z})`); await t.click(...p); };
  const done = async (k, secs = 25) => { for (let i = 0; i < secs * 5; i++) { const s = await st(); if (!s.acts[k] && s.home[k]) return true; await t.sleep(200); } return false; };
  const info = `(s => JSON.stringify(s.acts).replace(/[^a-z:,]|null/g, '').slice(0, 60))(__p.toy('hek'))`, crop = JSON.parse(process.env.CROP || "[190, 0, 380, 215]");
  console.log('there:', JSON.stringify((await st()).herd), 'unicorn', await t.ev(`__p.dbg.figures.find(f => f.name === 'unicorn').g.visible`));
  const go = async (i, name, every, n, taps = 1, gap = 700) => {
    const a = await film(t, { every, n, cols: 6, scale: 1, crop, info }); for (let j = 0; j < taps; j++) { await tap(i); await t.sleep(gap); } await a.save(`tmp-shots/foal-${name}.jpg`);
    const s = await st(); ok(Object.keys(s.counts).some(k => k.startsWith(KIND[i]) || k.startsWith('tickle')), KIND[i] + ' did it ' + JSON.stringify(s.counts)); ok(await done(KIND[i]), KIND[i] + ' is herself again, at her place'); };
  if (part === 'jumper') { await go(2, 'jumper', 0.35, 30); await go(2, 'jumper-back', 0.6, 18); }
  if (part === 'chaser') await go(3, 'chaser', 0.2, 36);
  if (part === 'hider') await go(1, 'hider', 0.45, 30);
  if (part === 'alone' || part === 'two') { await go(1, part, 0.45, 30); console.log((await st()).counts); }
  if (part === 'sleeper') await go(4, 'sleeper', 0.25, 30, 3, 1100);
  if (part === 'copycat' || part === 'girl') {
    const a = await film(t, { every: 0.35, n: 36, cols: 6, crop: [150, 0, 420, 225], info: `(s => JSON.stringify(s.counts))(__p.toy('hek'))` });
    await t.ev(`__p.walkTo(-2.2, -10.6)`); await t.sleep(2500); await t.ev(`__p.walkTo(-4.2, -10.2)`); await t.sleep(3500); await t.ev(`__p.tap('${NOUNI ? 'girl' : 'unicorn'}')`); await t.sleep(2500);
    await a.save(`tmp-shots/foal-${part}.jpg`); let s = await st(); ok(s.counts.copywalk > 5, 'it walks after her'); ok(NOUNI ? s.counts.copyfloss > 0 : s.counts.copyhop > 0, 'and does the rest too ' + JSON.stringify(s.counts));
    const b = await film(t, { every: 0.3, n: 18, cols: 6, crop: [150, 0, 420, 225], info: `(s => JSON.stringify(s.counts))(__p.toy('hek'))` }); await tap(0); await b.save(`tmp-shots/foal-${part}-tap.jpg`);
    s = await st(); ok(s.counts[NOUNI ? 'girlafter' : 'uniafter'] > 0, 'tapped: it sways, and she does it after it ' + JSON.stringify(s.counts));
  }
}
