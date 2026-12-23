// The pond's mother duck and her four. PART=aboard: she calls them onto her back; race: the row, and the last one tapped;
// all: everything at once, in the order ORDER (m mother, r reeds, h hat duck, 0-3 a duckling), then: is everybody idle again?
import { film } from './film.mjs';
export default async function (t) {
  const port = process.env.SERVE || 8765, part = process.env.PART || 'aboard', every = +(process.env.EVERY || 0.4);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test&set=dorp`);
  await t.ev(`__p.placeAt(${process.env.AT || '-20.6, 6.6'})`); await t.sleep(3000);
  const M = () => t.ev(`__p.toy('eend2')`), info = `(s => s.mode + ' ' + s.aboard + ' ' + s.order)(__p.toy('eend2'))`, crop = [190, 30, 330, 170];
  const until = async (e, secs = 14) => { for (let i = 0; i < secs * 5; i++) { if (await t.ev(e)) return true; await t.sleep(200); } return false; };
  const idle = `(s => s.mode === 'float' && !s.out && s.kids.every(k => k === 'home'))(__p.toy('eend2')) && __p.toy('eend1').mode === 'float'`;
  const tap = c => t.ev(c === 'r' ? `__p.toyDo('riet', 'tap')` : `__p.tap('${c === 'm' ? 'eend2' : c === 'h' ? 'eend1' : 'eendje' + c}')`);
  const finger = async (x, y, z) => { const p = await t.ev(`__p.point(${x}, ${y}, ${z})`); await t.click(...p); return p; };
  if (part === 'aboard') {
    const s = await M(), a = await film(t, { every, n: 36, cols: 6, crop, info });
    console.log('finger', JSON.stringify(await finger(s.at[0], 0.25, s.at[1])));
    if (process.env.STILL && await until(`__p.toy('eend2').aboard === 4`)) { await t.sleep(900); await t.shot('tmp-shots/brood-ride.png'); }
    await a.save('tmp-shots/brood-aboard.jpg');
    console.log('idle', await until(idle, 30));
  } else if (part === 'race') {
    await tap('r'); await until(`__p.toy('riet').d > ${process.env.D || 3.4}`, 20);
    const k = (await t.ev(`__p.toy('riet')`)).at[3], a = await film(t, { every, n: 36, cols: 6, crop, info });
    console.log('finger', JSON.stringify(await finger(k[0], 0.12, k[1])), 'kid at', JSON.stringify(k));
    await a.save('tmp-shots/brood-race.jpg'); console.log(JSON.stringify(await M()));
    console.log('idle', await until(idle, 40));
  } else {
    for (const c of (process.env.ORDER || 'hrm3')) { if (c === '.') await t.sleep(1500); else if (c === '-') await t.sleep(6000); else await tap(c); }
    const t0 = await t.ev('__p.clock()'), ok = await until(idle, 80);
    console.log((ok ? 'ok   ' : 'FAIL ') + (process.env.ORDER || 'hrm3') + ' idle again after', ((await t.ev('__p.clock()')) - t0).toFixed(1), JSON.stringify(await M()));
  }
  console.log(JSON.stringify(await M()));
}
