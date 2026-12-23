// The scan operator's hand in bones on her screen: three taps, whole phone pictures (tmp-shots/hand-<n>.jpg), and the five
// drawings themselves (tmp-shots/hand-draw.png)
import { film } from './film.mjs';
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE}/game/?test&set=mri`); await t.sleep(4000);
  for (let i = 1; i <= 3; i++) {
    const reel = await film(t, { every: 0.4, n: 9, cols: 3, crop: [0, 0, 750, 313] });
    if (process.env.REAL) await t.click(...(await t.ev(`__p.screenOf('laborant')`))); else await t.ev(`__p.tap('laborant')`);
    await reel.save(`tmp-shots/hand-${i}.jpg`); await t.sleep(1500);
  }
  await t.ev(`(async () => { const { scanHand } = await import('./scan.js'); document.body.innerHTML = ''; for (const [k, f] of [['zwaai', 0], ['zwaai', 1], ['duim', 0], ['hond', 0], ['hond', 1]]) { const c = scanHand(k, f); c.style.width = '240px'; document.body.append(c); } })()`);
  await t.sleep(500); await t.shot('tmp-shots/hand-draw.png');
}
