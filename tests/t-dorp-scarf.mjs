// Grandma's scarf, as contact sheets: two taps to knit it long, the third winds it. ALONE=1: without a unicorn (a story point from
// before it hatched); PART=knit|wind|pull
import { film } from './film.mjs';
export default async function (t) {
  const port = process.env.SERVE || 8765, part = process.env.PART || 'wind', alone = !!process.env.ALONE, tag = part + (alone ? '-alone' : '');
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test` + (alone ? '' : '&set=dorp'));
  const ready = async (e, n = 100) => { for (let i = 0; i < n; i++) { if (await t.ev(`(() => { try { return !!(${e}); } catch { return false; } })()`)) return true; await t.sleep(300); } console.log('FAIL never', e); return false; };
  await ready(`window.__p && __p.clock() > 1`);
  if (alone) { console.log(JSON.stringify(await t.ev(`__p.story('${process.env.POINT || 'Morning: looking for the egg'}')`))); await t.sleep(2500); }
  // (beside grandma, and the camera come to rest there)
  for (let i = 0, was = 0; i < 40; i++) {
    await t.ev(`{ const g = __p.dbg.figures.find(f => f.kid); if (Math.hypot(g.x - 7.7, g.z - 2) > 1) __p.placeAt(7.7, 2.0); }`); await t.sleep(900);
    const w = (await t.ev(`__p.point(9.2, 0, -0.3)`))[0]; if (Math.abs(w - was) < 0.3 && w > 0 && w < 750) break; was = w;
  }
  console.log(JSON.stringify(await t.ev(`__p.who()`)));
  const S = () => t.ev(`__p.toy('sjaal')`), info = `(s => s.mode + ' ' + s.long)(__p.toy('sjaal'))`, crop = [220, 0, 400, 313];
  const until = async (m, secs = 15) => { for (let i = 0; i < secs * 5; i++) { if ((await S()).mode === m) return true; await t.sleep(200); } console.log('never', m); return false; };
  // (the camera must not zoom: how many points the house's two corners are apart, from the first tap to the end; a few
  // percent is the camera following her own steps out of the way)
  await t.ev(`{ window.__wide = []; setInterval(() => { const a = __p.point(7.1, 0, -1.6), b = __p.point(9.2, 0, -0.3); __wide.push(Math.hypot(a[0] - b[0], a[1] - b[1])); }, 200); }`);
  if (part === 'knit') {
    await t.ev(`__p.tap('oma')`); const a = await film(t, { every: 0.3, n: 5, cols: 5, crop, info }); await a.save(`tmp-shots/scarf-${tag}1.jpg`); await until('knit');
    const b = await film(t, { every: 0.35, n: 10, cols: 5, crop, info }); await t.ev(`__p.tap('oma')`); await b.save(`tmp-shots/scarf-${tag}2.jpg`);
  } else {
    for (let i = 0; i < 2; i++) { await t.ev(`__p.tap('oma')`); await t.sleep(400); await until('knit'); }
    if (part === 'wind') {
      const a = await film(t, { every: 0.5, n: 20, cols: 5, crop: [230, 0, 380, 313], scale: 1.05, info }); await t.ev(`__p.tap('oma')`); await a.save(`tmp-shots/scarf-${tag}.jpg`);
    } else {
      // a real finger: down on its end, then away over the grass, bit by bit
      const [tx, ty, tz] = (await S()).tip, [x, y] = await t.ev(`__p.screenOf(${tx}, ${ty} + 0.04, ${tz})`);
      const a = await film(t, { every: 0.4, n: 20, cols: 5, crop: [230, 0, 380, 313], scale: 1.05, info });
      const m = (type, x, y) => t.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'mouse' });
      await m('mousePressed', x, y);
      for (let i = 1; i <= 26; i++) { await m('mouseMoved', x - i * 6, y - Math.sin(i / 26 * 3) * 26); await t.sleep(130); }
      await m('mouseReleased', x - 156, y); console.log('after the pull', JSON.stringify(await S()));
      await a.save(`tmp-shots/scarf-${tag}.jpg`);
    }
  }
  const [lo, hi] = await t.ev(`[Math.min(...__wide), Math.max(...__wide)]`); console.log(hi / lo < 1.1 ? 'ok  ' : 'FAIL', `no zoom: the house is ${lo.toFixed(0)} to ${hi.toFixed(0)} points wide`, await t.ev(`JSON.stringify([...new Set(__wide.map(v => Math.round(v * 2) / 2))])`), await t.ev(`(f => [f.x.toFixed(1), f.z.toFixed(1), __p.info().shot])(__p.dbg.figures.find(f => f.kid))`));
  console.log(JSON.stringify(await S()));
}
