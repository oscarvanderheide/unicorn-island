// The tortoise on the islet: tucked in, its head out at the back, and tapped as it walks. PART=tuck|rush
import { film } from './film.mjs';
export default async function (t) {
  const port = process.env.SERVE || 8765, part = process.env.PART || 'tuck';
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test&set=dorp`);
  await t.ev(`__p.placeAt(-37.5, 7.4)`); await t.sleep(4000);
  const T = () => t.ev(`__p.toy('schildpad')`), info = `(s => s.mode + ' ' + s.frame)(__p.toy('schildpad'))`;
  const until = async (e, secs = 12) => { for (let i = 0; i < secs * 5; i++) { if (await t.ev(e)) return true; await t.sleep(200); } return false; };
  if (part === 'tuck') {
    const s = await T(), p = await t.ev(`__p.point(${s.at[0]}, 0.25, ${s.at[1]})`);
    const a = await film(t, { every: 0.4, n: 18, cols: 6, crop: [130, 90, 250, 170], scale: 1, info });
    await t.click(...p); await a.save('tmp-shots/tort-tuck.jpg');
  } else {
    await t.ev(`__p.tap('schildpad')`); await until(`__p.toy('schildpad').mode === 'walk'`); await t.sleep(800);
    const x0 = (await T()).at, a = await film(t, { every: 0.3, n: 18, cols: 6, crop: [130, 90, 250, 170], info });
    await t.ev(`__p.tap('schildpad')`); await t.sleep(600); await t.ev(`__p.tap('schildpad')`); await a.save('tmp-shots/tort-rush.jpg');
    console.log('back to walking', await until(`__p.toy('schildpad').mode === 'walk'`), 'and there', await until(`!__p.toy('schildpad').mode`, 20));
  }
  console.log(JSON.stringify(await T()));
}
