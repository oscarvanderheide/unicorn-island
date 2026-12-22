// Grandma's scarf, as contact sheets: two taps to knit it long, the third winds it. ALONE=1: without a unicorn (a story point from
// before it hatched); PART=knit|wind|pull
import { film } from './film.mjs';
export default async function (t) {
  const port = process.env.SERVE || 8765, part = process.env.PART || 'wind', alone = !!process.env.ALONE, tag = part + (alone ? '-alone' : '');
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test` + (alone ? '' : '&set=dorp'));
  if (alone) { console.log(JSON.stringify(await t.ev(`__p.story('${process.env.POINT || 'Morning: looking for the egg'}')`))); await t.sleep(2500); }
  await t.ev(`__p.placeAt(7.7, 2.0)`); await t.sleep(2500);
  console.log(JSON.stringify(await t.ev(`__p.who()`)));
  const S = () => t.ev(`__p.toy('sjaal')`), info = `(s => s.mode + ' ' + s.long)(__p.toy('sjaal'))`, crop = [170, 0, 400, 313];
  const until = async (m, secs = 15) => { for (let i = 0; i < secs * 5; i++) { if ((await S()).mode === m) return true; await t.sleep(200); } console.log('never', m); return false; };
  if (part === 'knit') {
    await t.ev(`__p.tap('oma')`); const a = await film(t, { every: 0.3, n: 5, cols: 5, crop, info }); await a.save(`tmp-shots/scarf-${tag}1.jpg`); await until('knit');
    const b = await film(t, { every: 0.35, n: 10, cols: 5, crop, info }); await t.ev(`__p.tap('oma')`); await b.save(`tmp-shots/scarf-${tag}2.jpg`);
  } else {
    for (let i = 0; i < 2; i++) { await t.ev(`__p.tap('oma')`); await t.sleep(400); await until('knit'); }
    if (part === 'wind') {
      const a = await film(t, { every: 0.5, n: 20, cols: 5, crop: [150, 40, 380, 273], scale: 1.05, info }); await t.ev(`__p.tap('oma')`); await a.save(`tmp-shots/scarf-${tag}.jpg`);
    } else {
      // a real finger: down on its end, then away over the grass, bit by bit
      const [tx, ty, tz] = (await S()).tip, [x, y] = await t.ev(`__p.screenOf(${tx}, ${ty} + 0.04, ${tz})`);
      const a = await film(t, { every: 0.4, n: 20, cols: 5, crop: [150, 40, 380, 273], scale: 1.05, info });
      const m = (type, x, y) => t.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'mouse' });
      await m('mousePressed', x, y);
      for (let i = 1; i <= 26; i++) { await m('mouseMoved', x - i * 6, y - Math.sin(i / 26 * 3) * 26); await t.sleep(130); }
      await m('mouseReleased', x - 156, y); console.log('after the pull', JSON.stringify(await S()));
      await a.save(`tmp-shots/scarf-${tag}.jpg`);
    }
  }
  console.log(JSON.stringify(await S()));
}
