// The window lady's rug and watering can, as contact sheets: PART=worn|lie|water
import { film } from './film.mjs';
export default async function (t) {
  const port = process.env.SERVE || 8765, part = process.env.PART || 'worn', S = () => t.ev(`__p.toy('kleed')`), info = `(s => s.mode + ' ' + s.frame)(__p.toy('kleed'))`;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test&set=dorp`);
  await t.ev(part === 'lie' ? `__p.placeAt(2.2, -1.4)` : `__p.placeAt(0.1, -2.3)`); await t.sleep(2500);
  const crop = [170, 10, 400, 300], reel = (n, every) => film(t, { every, n, cols: 5, crop, scale: 1, info });
  const until = async (m, secs = 12) => { for (let i = 0; i < secs * 5; i++) { if ((await S()).mode === m) return true; await t.sleep(200); } console.log('never', m, JSON.stringify(await S())); return false; };
  if (part === 'water') {
    await t.ev(`__p.toyDo('kleed', 'tap')`); await until('worn'); await t.sleep(800); await t.ev(`__p.toyDo('kleed', 'up')`); await until('home'); await t.sleep(1500);
    const a = await reel(15, 0.45); await t.ev(`__p.toyDo('kleed', 'tap')`); await a.save('tmp-shots/rug-water.jpg');
    await t.ev(`__p.keys(['s'])`); await t.sleep(700); await t.shot('tmp-shots/rug-flower.png'); await t.ev(`__p.keys([])`);
  } else {
    const a = await reel(15, 0.4); await t.ev(`__p.toyDo('kleed', 'tap')`); await a.save(`tmp-shots/rug-${part}1.jpg`);
    const b = await reel(20, 0.4);
    if (part === 'worn') for (const k of ['s', 'a', 'd', 'w']) { await t.ev(`__p.keys(['${k}'])`); await t.sleep(1000); }
    await t.ev(`__p.keys([])`); await t.sleep(400);
    // a real finger on the rug
    const [x, y] = await t.ev(`(s => s.mode === 'worn' ? (i => __p.screenOf(i[0], 0.6, i[1]))((g => [g.x, g.z])(__p.dbg.figures.find(f => f.kid))) : __p.screenOf(s.at[0], s.at[1], s.at[2]))(__p.toy('kleed'))`);
    await t.click(x, y); await t.sleep(200); console.log('after the finger', (await S()).mode);
    await b.save(`tmp-shots/rug-${part}2.jpg`);
  }
  console.log(JSON.stringify(await S()));
}
