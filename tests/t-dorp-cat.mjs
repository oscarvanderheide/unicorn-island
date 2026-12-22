// The cat on grandma's sill: the pot in three taps (the first a real finger), or stroked until it slides off, as a contact sheet.
// PART=pot|stroke
import { film } from './film.mjs';
export default async function (t) {
  const port = process.env.SERVE || 8765, part = process.env.PART || 'pot';
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test&set=dorp`);
  await t.ev(`__p.placeAt(8.3, 2.1)`); await t.sleep(3000);
  const S = () => t.ev(`__p.toy('dorpskat')`), info = `(s => s.mode + ' ' + s.at)(__p.toy('dorpskat'))`;
  const until = async (e, secs = 12) => { for (let i = 0; i < secs * 5; i++) { if (await t.ev(e)) return true; await t.sleep(200); } return false; };
  if (part === 'pot') {
    await t.shot('tmp-shots/cat-before.png');
    const s = await S(), p = await t.ev(`__p.point(${s.pot[0]}, ${s.pot[1] + 0.15}, ${s.pot[2]})`); console.log('finger at', JSON.stringify(p));
    const a = await film(t, { every: 0.45, n: 6, cols: 6, crop: [230, 0, 300, 313], info });
    await t.click(...p); await a.save('tmp-shots/cat-pot1.jpg'); console.log('after the finger', JSON.stringify(await S()));
    await t.ev(`__p.tap('dorpskat')`); await until(`__p.toy('dorpskat').mode === 'paw'`);
    const b = await film(t, { every: 0.3, n: 18, cols: 6, crop: [230, 0, 300, 313], info });
    await t.ev(`__p.tap('dorpskat')`); await b.save('tmp-shots/cat-pot2.jpg');
  } else {
    await t.ev(`__p.toyDo('dorpskat', 'stroke', 0.02)`); await t.ev(`__p.toyDo('dorpskat', 'unstroke')`); await t.sleep(2200);
    const a = await film(t, { every: 0.3, n: 24, cols: 6, crop: [230, 0, 300, 313], info });
    // (the strokes run inside the page, by the game's clock)
    await t.ev(`{ const i = setInterval(() => { if (__p.toy('dorpskat').slides) return clearInterval(i); __p.toyDo('dorpskat', 'stroke', 0.045); }, 40); }`);
    await a.save('tmp-shots/cat-stroke.jpg');
  }
  console.log(JSON.stringify(await S()));
}
