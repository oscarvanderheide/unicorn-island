// From the beech's clearing to the cave and to the treehouse with real taps, as a child does it: a tap on the furthest bit of
// the way she can see, whatever is drawn over it, or at the picture's edge that way.   node cdp.mjs tests/t-bos-taps.mjs
import assert from 'node:assert/strict';
const WAYS = {
  grot: [[-2.4, -44.9], [0.6, -44.7], [2.4, -45.2], [4.2, -46.6]],
  oak: [[-1.2, -43], [2, -42.7], [5, -42.4], [7.4, -41.4], [9.4, -40.1]]
};
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  const until = async (e, n) => {
    for (let i = 0; i < n * 5; i++) {
      if (await t.ev(e)) return;
      await t.sleep(200);
    }
  };
  for (const to of (process.env.ONLY || 'grot,oak').split(',')) {
    await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
    await until('!!window.__p', 20);
    await t.ev(`__p.storyPoint('The forest awake: to the cave')`);
    await t.sleep(1500);
    await until("!!window.__p && !!__p.toy('boswakker')", 20);
    await t.sleep(2500);
    const pl = await t.ev(`__p.places('bos')`),
      // (to the treehouse through the fawn's glade)
      glade = to === 'oak' ? [pl.orchard, [pl.orchard[0] + 2.5, pl.orchard[1] + 0.6], [(pl.orchard[0] + pl.oak[0] - 2.1) / 2, (pl.orchard[1] + pl.oak[1] - 1.5) / 2], [pl.oak[0] - 4.6, pl.oak[1] - 2.1]] : [],
      way = [...WAYS[to], ...glade, pl[to]],
      end = way.at(-1);
    let n = 0,
      far = 0,
      done = 0;
    for (; n < 22; n++) {
      const [x, z] = await t.ev('__p.info().girl.slice(0, 2)');
      if ((far = Math.hypot(x - end[0], z - end[1])) < 1.3) break;
      // (the way on from where she is)
      const on = (done = Math.max(done, way.map((q, i) => [Math.hypot(q[0] - x, q[1] - z), i]).sort((a, b) => a[0] - b[0])[0][1])),
        rest = way.slice(on).filter((q, i, a) => i === a.length - 1 || Math.hypot(q[0] - x, q[1] - z) > 1.2),
        spots = await t.ev(`${JSON.stringify(rest)}.map(([x, z]) => { const v = __p.dbg.camera.position.clone().set(x, __p.info().girl[2] > -5 && __p.info().girl[2] < 5 ? __p.info().girl[2] : 0, z).project(__p.dbg.camera); return [(v.x + 1) * 375, (1 - v.y) * 156.5]; })`),
        seen = spots.filter(([a, b]) => a > 15 && a < 735 && b > 12 && b < 300 && !(b < 65 && a > 540));
      const [a, b] = seen.at(-1) || [Math.max(15, Math.min(735, spots[0][0])), Math.max(75, Math.min(290, spots[0][1]))];
      await t.click(a, b);
      await t.sleep(300);
      await until('!__p.info().girl.walking && !__p.info().target', 6);
      const now = await t.ev('__p.info().girl.slice(0, 2)');
      console.log(to, n + 1, 'tap', Math.round(a), Math.round(b), 'from', x.toFixed(1), z.toFixed(1), 'to', now.map(v => v.toFixed(1)).join());
      if (n < 5 || n > 14) await t.shot(`tmp-shots/tap-${to}-${n + 1}.png`);
    }
    assert(n < (to === 'oak' ? 21 : 9), `${to}: ${n} taps, still ${far.toFixed(1)} away`);
    console.log('ok', to, n, 'taps');
  }
}
