// The cat on grandma's sill and the roofs. PART=route: a real finger sends it from roof to roof, down with a bump and home, as contact sheets, and
// the camera stays where it is. PART=spots: at every place it can be tapped, from `AT` (x,z). PART=stroke: stroked on the sill
// until it slides off, then by a real finger there and on a roof
import fs from 'node:fs';
import { film } from './film.mjs';
export default async function (t) {
  const port = process.env.SERVE || 8765, part = process.env.PART || 'route', ok = (v, m) => console.log(v ? 'ok  ' : 'FAIL', m);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test&set=dorp`);
  fs.mkdirSync('tmp-shots', { recursive: true });
  await t.sleep(9000); await t.ev(`__p.placeAt(8.3, 2.1)`); await t.sleep(3000);
  const S = () => t.ev(`__p.toy('dorpskat')`), info = `(s => s.mode + ' ' + s.beat + s.home)(__p.toy('dorpskat'))`;
  const until = async (e, secs = 30) => { for (let i = 0; i < secs * 5; i++) { if (await t.ev(e)) return true; await t.sleep(200); } return false; };
  const quiet = () => until(`['sit', 'proud'].includes(__p.toy('dorpskat').mode)`);
  // (the middle of the cat itself, not of its wide card)
  const mid = () => t.ev(`(f => { const o = (262 / 2 - 100) / 290 * f.face, y = f.yaw || 0; return __p.point(f.x - o * Math.cos(y), f.y + 0.6, f.z + o * Math.sin(y)); })(__p.dbg.figures.find(f => f.name === 'dorpskat'))`);
  if (part === 'route') {
    const eye = () => t.ev(`__p.point(8.15, 0, -0.95)`), still = async () => { for (let i = 0, a = await eye(); i < 20; i++) { await t.sleep(700); const b = await eye(); if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.3) return b; a = b; } return eye(); }, was = await still();
    const legs = [1, 2, 3, 0, 1]; // (the fourth: the birds, the fall and the way home)
    for (const [i, home] of legs.entries()) {
      const p = await mid(), a = await film(t, { every: home ? 0.24 : 0.55, n: home ? 16 : 42, cols: 6, crop: home ? [130, 0, 350, 150] : [40, 0, 420, 200], info });
      await t.click(...p); await until(`__p.toy('dorpskat').mode === 'go'`, 4); await until(`__p.toy('dorpskat').mode !== 'go'`); await a.save(`tmp-shots/cat-${i}.jpg`);
      const s = await S(); ok(s.home === home, `a finger at ${p.map(Math.round)}: it is at place ${s.home}, meant ${home}`);
      await quiet(); await t.shot(`tmp-shots/cat-at${i}.png`);
    }
    const now = await still(); ok(Math.hypot(now[0] - was[0], now[1] - was[1]) < 2, `the camera stayed: ${was.map(Math.round)} ${now.map(Math.round)}`);
  } else if (part === 'spots') {
    const [x, z] = (process.env.AT || '7,1.5').split(',').map(Number);
    for (let i = 0; i < 5; i++) {
      await t.ev(`__p.placeAt(${x}, ${z})`); await t.sleep(1600); await quiet();
      const a = await S(), p = await mid(); await t.click(...p); const went = await until(`__p.toy('dorpskat').trips > ${a.trips}`, 6), b = await S(), g = await t.ev(`(f => [f.x, f.z].map(v => +v.toFixed(1)))(__p.dbg.figures.find(f => f.kid))`);
      ok(went, `from ${x}, ${z} at place ${a.home}, finger ${p.map(Math.round)}: to ${b.home} (she is at ${g})`); await until(`__p.toy('dorpskat').mode !== 'go'`);
    }
  } else {
    await t.ev(`__p.toyDo('dorpskat', 'stroke', 0.02)`); await t.ev(`__p.toyDo('dorpskat', 'unstroke')`); await t.sleep(2200);
    const a = await film(t, { every: 0.3, n: 24, cols: 6, crop: [230, 0, 300, 313], info });
    // (the strokes run inside the page, by the game's clock)
    await t.ev(`{ const i = setInterval(() => { if (__p.toy('dorpskat').slides) return clearInterval(i); __p.toyDo('dorpskat', 'stroke', 0.045); }, 40); }`);
    await a.save('tmp-shots/cat-stroke.jpg'); await quiet();
    const m = (type, x, y) => t.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'mouse' });
    const rub = async () => { const [x, y] = await mid(), seen = []; await m('mousePressed', x, y); for (let i = 1; i <= 12; i++) { await m('mouseMoved', x + Math.sin(i) * 8, y + (i % 2) * 3); await t.sleep(120); seen.push((await S()).mode); } await m('mouseReleased', x, y); return [...new Set(seen)].join(' '); };
    ok((await rub()).includes('lean'), 'stroked with a finger on the sill it leans'); await quiet(); await t.sleep(600);
    await t.ev(`__p.tap('dorpskat')`); await until(`__p.toy('dorpskat').mode === 'sit' && __p.toy('dorpskat').home === 1`);
    const r = await rub(), s = await S(); ok(r.includes('purr') && s.home === 1, `and on the roof it purrs and stays: ${r}`); await t.shot('tmp-shots/cat-purr.png');
  }
  console.log(JSON.stringify(await S()));
}
