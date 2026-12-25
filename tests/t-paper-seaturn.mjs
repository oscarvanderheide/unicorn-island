// The sea whose rows turn with the camera (game/turnsea.js): a strip of the walk from the jetty up the dune, and stills of the
// shore of each island and out in the boat's water. ONLY=turn,strand,dorp,bos,wei,regenboog,sneeuw,kasteel,map
import { film } from './film.mjs';
export default async function (t) {
  const port = process.env.SERVE || 8765,
    only = process.env.ONLY?.split(','),
    want = n => !only || only.includes(n);
  const until = async (e, s = 60) => {
    for (let i = 0; i < s * 5; i++) {
      if (await t.ev(e)) return true;
      await t.sleep(200);
    }
    return false;
  };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?set=strand&test`);
  await until('!!window.__p && !!__p.toy("schep")');
  await t.sleep(1500);
  const L = await t.ev(`__p.places('strand')`),
    [ox, oz] = [L.north[0], L.square[1] + 1.3],
    stat = async n => console.log(n, JSON.stringify(await t.ev('(s => [s.calls, s.tris, Math.round(s.fps)])(__p.stats())')), JSON.stringify(await t.ev('__p.dbg.sea?.state()')));
  if (want('turn')) {
    const way = [[-15, -12.25], [-24.5, -12.25], [-24.5, -1.7], [-11.9, -1.7], [-7.5, -1.2]];
    await t.ev(`__p.placeAt(${way[0][0] + ox}, ${way[0][1] + oz})`);
    await t.sleep(3500);
    await stat('jetty');
    const strip = await film(t, { every: 0.8, n: 24, cols: 4, crop: [0, 0, 750, 313], scale: 0.6 });
    for (const [x, z] of way.slice(1)) {
      await t.ev(`__p.walkTo(${x + ox}, ${z + oz})`);
      await until(`(g => Math.hypot(g[0] - ${x + ox}, g[1] - ${z + oz}) < 0.35)(__p.info().girl)`, 30);
      await stat([x, z].join());
    }
    await strip.save('tmp-shots/seaturn.jpg');
  }
  for (const [set, names] of Object.entries({ strand: ['start', 'steiger', 'square'], dorp: ['start', 'south'], bos: ['start'], wei: ['start'], regenboog: ['start'], sneeuw: ['start'], kasteel: ['start'] })) {
    if (!want(set)) continue;
    const P = await t.ev(`__p.places('${set}')`);
    console.log(set, Object.keys(P).join(' '));
    for (const n of (process.env.PLACES || names.join()).split(',').filter(q => P[q])) {
      await t.ev(`__p.placeAt(${P[n][0]}, ${P[n][1]})`);
      await t.sleep(3000);
      await t.shot(`tmp-shots/seaturn-${set}-${n}.png`);
      await stat(set + ' ' + n);
    }
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|warn/i.test(l)).slice(0, 5)));
}
