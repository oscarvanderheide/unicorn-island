// The lifeguard's eyes, her whistle, the hands in the bay, and the gull that borrows the whistle (beach2.js, lagoon.js,
// critters2.js). PART=eyes,blow,take,gull,back   BUSY=1: the swimmers are in the middle of something when she whistles
import { film } from './film.mjs';
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=strand`);
  await t.ev(`__p.watch('excuse', 2)`); await t.ev(`__p.placeAt(70.6, 39.2)`); await t.sleep(3000);
  const st = () => t.ev(`({ g: __p.toy('badmeester'), m: __p.toy('meeuw'), k: __p.toy('zwemkind').frame, p: __p.toy('drijver').frame, b: __p.toy('snorkelaar').frame })`);
  const info = `(s => [s.mode, s.held, s.frame, __p.toy('zwemkind').frame, __p.toy('drijver').frame, __p.toy('snorkelaar').frame].join(' '))(__p.toy('badmeester'))`;
  const until = async (e, secs = 25) => { for (let i = 0; i < secs * 5; i++) { if (await t.ev(e)) return true; await t.sleep(200); } return false; };
  const tap = async (x, y, z) => t.click(...(await t.ev(`__p.point(${x}, ${y}, ${z})`)));
  const guard = () => tap(72.85, 1.3, 38.03), bird = async () => { const [x, y, z] = (await st()).m.pos; await tap(x, y + 0.3, z); };
  const steps = { eyes: [guard, 12, 0.35], blow: [guard, 24, 0.45], take: [bird, 16, 0.35], gull: [bird, 20, 0.45], back: [guard, 20, 0.4] };
  const parts = (process.env.PART || 'eyes,blow,take,gull,back').split(',');
  for (const [n, [go, count, every]] of Object.entries(steps)) {
    const show = parts.includes(n), f = show && await film(t, { every, n: count, cols: 4, crop: [0, 0, 750, 313], info });
    if (n === 'blow' && process.env.BUSY) { for (const q of ['zwemkind', 'drijver', 'snorkelaar']) await t.ev(`__p.tap('${q}')`); await t.sleep(400); }
    await go();
    if (f) await f.save(`tmp-shots/w-${n}.jpg`); else await t.sleep(count * every * 1000);
    console.log(n, JSON.stringify(await st()));
    if (n === 'blow') console.log('gull on the parasol', await until(`__p.toy('meeuw').out && !__p.toy('meeuw').flying`));
    else await until(`!__p.toy('badmeester').mode && !__p.toy('meeuw').flying`);
  }
}
