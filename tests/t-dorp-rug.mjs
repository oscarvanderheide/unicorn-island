// The window lady's rug and watering can, as contact sheets: PART=worn|lie|water (with OFF=flower|girl: where the finger takes the flower off)
import { film } from './film.mjs';
export default async function (t) {
  const port = process.env.SERVE || 8765, part = process.env.PART || 'worn', S = () => t.ev(`__p.toy('kleed')`), info = `(s => s.mode + ' ' + s.frame)(__p.toy('kleed'))`;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test&set=dorp`);
  for (let i = 0; i < 100; i++) { if (await t.ev(`!!window.__p && __p.clock() > 1`)) break; await t.sleep(300); }
  // (on her spot, and the camera come to rest there)
  const [px, pz] = part === 'lie' ? [2.2, -1.4] : [0.1, -2.3];
  for (let i = 0, was = 0; i < 40; i++) {
    await t.ev(`{ const g = __p.dbg.figures.find(f => f.kid); if (Math.hypot(g.x - ${px}, g.z - ${pz}) > 1) __p.placeAt(${px}, ${pz}); }`); await t.sleep(900);
    const w = (await t.ev(`__p.point(0, 0, -3.4)`))[0]; if (Math.abs(w - was) < 0.3 && w > 0 && w < 750) break; was = w;
  }
  const wide = () => t.ev(`((a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]))(__p.point(-2, 0, -3.4), __p.point(0, 0, -3.4))`), wide0 = await wide();
  await t.ev(`{ window.__wide = []; setInterval(() => { const a = __p.point(-2, 0, -3.4), b = __p.point(0, 0, -3.4); if (!window.__stop) __wide.push(Math.hypot(a[0] - b[0], a[1] - b[1])); }, 200); }`);
  const crop = [170, 10, 400, 300], reel = (n, every) => film(t, { every, n, cols: 5, crop, scale: 1, info });
  const until = async (m, secs = 12) => { for (let i = 0; i < secs * 5; i++) { if ((await S()).mode === m) return true; await t.sleep(200); } console.log('never', m, JSON.stringify(await S())); return false; };
  if (part === 'water') {
    await t.ev(`__p.toyDo('kleed', 'tap')`); await until('worn'); await t.sleep(800); await t.ev(`__p.toyDo('kleed', 'up')`); await until('home'); await t.sleep(1500);
    const a = await reel(15, 0.45); await t.ev(`__p.toyDo('kleed', 'tap')`); await a.save('tmp-shots/rug-water.jpg');
    await t.ev(`window.__stop = true`);
    await t.ev(`__p.keys(['s'])`); await t.sleep(700); await t.shot('tmp-shots/rug-flower.png'); await t.ev(`__p.keys([])`);
    // off again: a finger on the flower, or (OFF=girl) on the girl herself
    const what = process.env.OFF || 'flower';
    await t.sleep(900);
    const [x, y] = await t.ev(`(g => __p.screenOf(g.x, g.y + g.H + ${what === 'girl' ? -0.7 : 0.08}, g.z))(__p.dbg.figures.find(f => f.name === 'girl'))`);
    console.log('flower on:', (await S()).flower, '| the finger hits:', await t.ev(`__p.tapPoint(${x}, ${y})`));
    const c = await film(t, { every: 0.12, n: 10, cols: 5, crop: [x - 75, y - 50, 150, 130], scale: 2 });
    await t.click(x, y); await c.save(`tmp-shots/rug-off-${what}.jpg`); await t.sleep(600);
    console.log((await S()).flower ? 'FAIL' : 'ok  ', 'off by a finger on the', what);
  } else {
    const a = await reel(15, 0.4); await t.ev(`__p.toyDo('kleed', 'tap')`); await a.save(`tmp-shots/rug-${part}1.jpg`);
    const b = await reel(20, 0.4);
    await t.sleep(2000); await t.ev(`window.__stop = true`);
    if (part === 'worn') for (const k of ['s', 'a', 'd', 'w']) { await t.ev(`__p.keys(['${k}'])`); await t.sleep(1000); }
    await t.ev(`__p.keys([])`); await t.sleep(400);
    // a real finger on the rug
    const [x, y] = await t.ev(`(s => s.mode === 'worn' ? (i => __p.screenOf(i[0], 0.6, i[1]))((g => [g.x, g.z])(__p.dbg.figures.find(f => f.kid))) : __p.screenOf(s.at[0], s.at[1], s.at[2]))(__p.toy('kleed'))`);
    await t.click(x, y); await t.sleep(200); console.log('after the finger', (await S()).mode);
    await b.save(`tmp-shots/rug-${part}2.jpg`);
  }
  // (no zoom while she stands still: the house's foot stays as wide)
  const [lo, hi] = await t.ev(`[Math.min(...__wide), Math.max(...__wide)]`); console.log(hi / lo < 1.1 ? 'ok  ' : 'FAIL', `no zoom: ${wide0.toFixed(0)} at first, then ${lo.toFixed(0)} to ${hi.toFixed(0)}`);
  console.log(JSON.stringify(await S()));
}
