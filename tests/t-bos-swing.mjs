// The swing under the old beech's bough (crossing.js, toys.js): hop on, push in time, jump off onto the lawn, and on again while
// the seat still moves. SWAP=1: the other girl; LOOK=1: only the clearing from a few spots.   pictures: tmp-shots/bswing*-*
import { film } from './film.mjs';
export default async function (t) {
  const toy = "__p.toy('verstoppertje')",
    tag = process.env.SWAP ? 'bswing2' : 'bswing',
    ok = (v, m) => console.log((v ? 'ok   ' : 'FAIL ') + m),
    until = async (e, s = 20) => {
      for (let i = 0; i < s * 10; i++) {
        if (await t.ev(e)) return true;
        await t.sleep(100);
      }
      return false;
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?set=bos&test`);
  await until(`!!window.__p && !!${toy}`, 60);
  if (process.env.SWAP) {
    await t.ev('void __p.swap()');
    await t.sleep(1500);
  }
  const [x, z] = await t.ev("__p.places('bos').crossing");
  console.log('crossing', x, z);
  const spots = { mid: [0, 0.6], swing: [-2.6, -1.3], south: [0, 3], east: [2.6, 0.8] };
  for (const [n, [dx, dz]] of Object.entries(process.env.SWAP ? { mid: spots.mid } : spots)) {
    await t.ev(`__p.placeAt(${x + dx},${z + dz})`);
    await t.sleep(2200);
    await t.shot(`tmp-shots/${tag}-0${n}.png`);
  }
  if (process.env.LOOK) return;
  await t.ev(`__p.placeAt(${x},${z})`);
  await t.sleep(1500);
  const swinging = `${toy}.swing.mode === 'swing'`;
  for (const ride of [1, 2]) {
    await t.click(...(await t.ev(`__p.point(${x - 2.24},0.62,${z - 2.6})`)));
    if (ride === 1) {
      // (from the last steps of her walk, through the hop, into the first swing)
      await until(`${toy}.swing.mode === 'board' || Math.hypot(__p.info().girl[0] - ${x - 2.24}, __p.info().girl[1] - ${z - 1.85}) < 0.6`, 8);
      const a = await film(t, { every: 0.08, n: 16, cols: 4, crop: [150, 30, 450, 250], scale: 0.8 });
      await a.save(`tmp-shots/${tag}-1on.jpg`);
    }
    ok(await until(swinging, 8), `on the swing, ride ${ride}`);
    await t.ev(`window.__push = setInterval(() => { const s = ${toy}.swing; __p.keys(s.mode !== 'swing' ? [] : s.om > .12 ? ['d'] : s.om < -.12 ? ['a'] : []); }, 25)`);
    ok(await until(`Math.abs(${toy}.swing.th) > 0.65`, 25), 'high');
    await t.shot(`tmp-shots/${tag}-2high${ride}.png`);
    await t.ev('clearInterval(__push); __p.keys([])');
    await t.click(...(await t.ev("__p.screen('girl')")));
    const b = await film(t, { every: 0.12, n: 8, cols: 4, crop: [150, 30, 450, 250], scale: 0.8, info: `${toy}.swing.mode` });
    await b.save(`tmp-shots/${tag}-3off${ride}.jpg`);
    ok(await until(`!${toy}.swing.mode`, 6), 'off');
    const g = await t.ev('__p.info()');
    ok(g.lift === 0 && !g.pose && (await t.ev(`__p.canReach(${g.girl[0]}, ${g.girl[1]})`)), 'she stands where she can walk on ' + g.girl);
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 4)));
}
