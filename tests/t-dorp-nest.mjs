// The baby birds on the pink house's sill as contact sheets: the little circle (the first tap a real finger), then the fall.
// PART=circle|fall|back|far (back: how the mother brings it home; FLOWERS=1: a bouquet in the box; NIGHT=1; UP=1: the phone upright; FAR=1: the fall from across the square; far: tapped from across the square)
import { film } from './film.mjs';
export default async function (t) {
  const port = process.env.SERVE || 8765, part = process.env.PART || 'circle';
  await t.send('Emulation.setDeviceMetricsOverride', { ...(process.env.UP ? { width: 390, height: 760 } : { width: 750, height: 313 }), deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test&set=dorp`);
  await t.ev(part === 'far' || process.env.FAR ? `__p.placeAt(1.5, 1.5)` : `__p.placeAt(-2.35, -2.4)`); await t.sleep(3000);
  if (process.env.FLOWERS) await t.ev(`__p.toyDo('bloemenvrouw', 'fill', 'raam', [['rose', 0], ['sun', 0], ['rose', 1]])`);
  if (process.env.NIGHT) { await t.ev(`__p.evening(1)`); await t.sleep(5000); }
  const S = () => t.ev(`__p.toy('nestje')`), info = `(s => (s.beat || '-') + ' ' + s.t.toFixed(1))(__p.toy('nestje'))`;
  const until = async (e, secs = 12) => { for (let i = 0; i < secs * 5; i++) { if (await t.ev(e)) return true; await t.sleep(200); } return false; };
  const crop = process.env.UP ? [0, 0, 390, 760] : [150, 0, 400, 260];
  if (part === 'circle' || part === 'far') {
    await t.shot('tmp-shots/nest-before.png');
    const p = await t.ev(`__p.screenOf('nestkaart')`); console.log('finger at', JSON.stringify(p));
    const a = await film(t, { every: part === 'far' ? 0.6 : 0.35, n: 20, cols: 5, crop, info });
    await t.click(p[0], p[1] - 4); await a.save(`tmp-shots/nest-${part}${process.env.FLOWERS ? '-flowers' : process.env.NIGHT ? '-night' : process.env.UP ? '-up' : process.env.FAR ? '-far' : ''}.jpg`);
    console.log('after', JSON.stringify(await S()));
  } else {
    await t.ev(`__p.toyDo('nestje', 'tap')`); await until(`__p.toy('nestje').circles === 1 && !__p.toy('nestje').beat`, 14);
    const c0 = await t.ev('__p.clock()'); await t.ev(`__p.toyDo('nestje', 'tap')`);
    console.log('tapped at', c0, 'then', await t.ev('__p.clock()'), JSON.stringify(await S()));
    const b = await film(t, part === 'back' ? { every: 0.3, n: 44, cols: 8, crop: process.env.UP ? crop : [270, 0, 230, 240], scale: process.env.UP ? 0.5 : 1.2, info } : { every: 0.35, n: 20, cols: 5, crop, info });
    // (a tap in the middle of it changes nothing)
    await t.ev(`__p.toyDo('nestje', 'tap')`);
    await b.save(`tmp-shots/nest-${part}${process.env.FLOWERS ? '-flowers' : process.env.NIGHT ? '-night' : process.env.UP ? '-up' : process.env.FAR ? '-far' : ''}.jpg`);
    await until(`!__p.toy('nestje').beat`, 6); console.log('after', JSON.stringify(await S()));
  }
}
