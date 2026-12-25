// The unicorn over the gorge's stones and the mountain's needles, both ways: beside her and ridden.
//   ONLY=needles,gorge HOW=foot,ride,stop node cdp.mjs tests/t-wei-unistones.mjs     strips tmp-shots/us-<place>-<how>-<way>.jpg
// It prints, at every hop, how high each is over the way, and where she or the unicorn comes off it
import { film } from './film.mjs';
const O = [44.15, 1.53];
export default async function (t) {
  const list = (process.env.ONLY || 'needles,gorge').split(','), hows = (process.env.HOW || 'foot,ride,stop').split(',');
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE}/game/?set=wei&test`);
  for (let i = 0; i < 240 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(2500);
  const RUNS = {
    needles: [['west', [64.0, -10.4], [58.6, -11.2]], ['east', [58.6, -11.2], [64.0, -10.4]]],
    gorge: [['farm', [54.6, -0.8], [36.2, 0.2]], ['mountain', [36.2, 0.2], [55.6, -1.0]]]
  };
  for (const place of list) for (const how of hows.filter(h => h !== 'stop')) for (const [way, a, b] of RUNS[place]) {
    if ((await t.ev('__p.ride().on')) !== (how === 'ride')) { await t.ev('__p.mount()'); await t.sleep(1800); }
    // (back from where the way there ended, the unicorn beside her by itself)
    if (way === RUNS[place][0][0]) { await t.ev(`__p.watch('excuse', 3); __p.placeAt(${a[0] + O[0]}, ${a[1] + O[1]})`); await t.sleep(4500); } else await t.sleep(1500);
    await t.ev(`{ const L = (window.__log = []), u = __p.dbg.figures.find(f => f.name === 'unicorn'), g = __p.dbg.figures.find(f => f.name === 'girl') || __p.dbg.figures[0], t0 = __p.clock();
      window.__going = true; const f = () => { if (!window.__going) return; const h = q => __p.heightAt ? __p.heightAt(q.x, q.z) : null;
        L.push([+(__p.clock() - t0).toFixed(2), ...[g, u].flatMap(q => [+(q.x - ${O[0]}).toFixed(2), +(q.z - ${O[1]}).toFixed(2), +q.g.position.y.toFixed(2)])]); requestAnimationFrame(f); }; requestAnimationFrame(f); }`);
    const secs = place === 'gorge' ? 8 : 3.2, r = await film(t, { every: secs / 20, n: 20, cols: 5, crop: [120, 20, 510, 293], scale: 0.62, info: `__p.info().girl[0].toFixed(1)` });
    await t.ev(`__p.walkTo(${b[0] + O[0]}, ${b[1] + O[1]})`);
    await r.save(`tmp-shots/us-${place}-${how}-${way}.jpg`);
    let done = false;
    for (let i = 0; i < 60 && !done; i++) { done = await t.ev(`Math.abs(__p.info().girl[0] - ${b[0] + O[0]}) < 0.8`); if (!done) await t.sleep(250); }
    // (and left there: does it come to rest on something?)
    const L = await t.ev('(window.__going = false, window.__log)'), IN = place === 'gorge' ? [39.4, 52.4] : [59.05, 62.95];
    const tops = i => { let n = 0, was = null, up = false, hi = 0; for (const q of L) { const x = q[1 + i], y = q[3 + i]; if (x < IN[0] || x > IN[1]) continue; hi = Math.max(hi, y); if (was !== null) { if (y < was - 0.004 && up) n++; if (Math.abs(y - was) > 0.004) up = y > was; } was = y; } return n + ' hops, highest ' + hi.toFixed(2); };
    // (riding: how far she is above the unicorn, over the row: always the same, or she leaves its back)
    const seat = L.filter(q => q[1] > IN[0] && q[1] < IN[1]).map(q => q[3] - q[6]);
    console.log(done ? 'ok  ' : 'FAIL', place, how, way, L.length, 'frames; she', tops(0), '; unicorn', tops(3), how === 'ride' ? `; seat ${Math.min(...seat).toFixed(2)}..${Math.max(...seat).toFixed(2)}` : '');
    if (process.env.RAW) console.log(L.map(q => [q[0], q[4], q[6]].join(' ')).join(' | '));
  }
  // she stops on every stone in turn: where does the unicorn come to rest?
  if (hows.includes('stop')) for (const place of list) {
    if (await t.ev('__p.ride().on')) { await t.ev('__p.mount()'); await t.sleep(1200); }
    const row = place === 'gorge' ? [52.4, 51.4, 48.4, 40.4, 39.4, 40.4] : [61.65, 60.3];
    await t.ev(`__p.watch('excuse', 3); __p.placeAt(${(place === 'gorge' ? 54.6 : 64) + O[0]}, ${(place === 'gorge' ? -0.8 : -10.4) + O[1]})`); await t.sleep(4000);
    const S = await t.ev(`__p.toy('${place === 'gorge' ? 'stenen' : 'pilaren'}').at`);
    for (const x of row) {
      const s = S.reduce((b, q) => (Math.abs(q[0] - x) < Math.abs(b[0] - x) ? q : b));
      await t.ev(`__p.walkTo(${s[0] + O[0]}, ${s[1] + O[1]})`); await t.sleep(place === 'gorge' ? 4500 : 3500);
      const u = await t.ev(`(u => [u.x - ${O[0]}, u.z - ${O[1]}, u.g.position.y])(__p.dbg.figures.find(f => f.name === 'unicorn'))`), g = await t.ev('__p.info().girl'),
        // (past the row's end it must stand on the bank, not on the water)
        wet = (await t.ev(`__p.toy('${place === 'gorge' ? 'stenen' : 'pilaren'}').wet`))[1],
        off = Math.min(...S.map(q => Math.hypot(q[0] - u[0], q[1] - u[1])));
      console.log(off < (place === 'gorge' ? 0.37 : 0.4) || (place === 'gorge' ? !wet : u[0] > 62.7) ? 'ok  ' : 'FAIL', place, 'she stops at', (g[0] - O[0]).toFixed(2), 'the unicorn at', u.map(v => v.toFixed(2)).join(' '), off.toFixed(2), 'from the middle of a stone', wet ? 'over the water' : '');
      await t.shot(`tmp-shots/us-stop-${place}-${x}.png`);
    }
  }
}
