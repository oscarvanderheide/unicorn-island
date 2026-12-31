// She kicks a ball, picture by picture, at normal speed. ONLY=seal: the beach's ball to the seal and back, both girls (the ball
// is one ball of one size all the way, and leaves when her toe is on it); ONLY=ways: the village's ball from every side (WHO=anna or fenna: only her)
import { film } from './film.mjs';
export default async function (t) {
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    seal = process.env.ONLY !== 'ways';
  const until = async (js, s) => { for (let i = 0; i < s * 10; i++) { if (await t.ev(js)) return true; await t.sleep(100); } return false; };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=${seal ? 'strand' : 'dorp'}`);
  await until('!!window.__p && !!__p.places', 20);
  const name = seal ? 'zeehondbal' : 'ball',
    at = () => t.ev(`(b => b.at || [b.x, b.z])(__p.toy('${name}'))`);
  // (where her card, her pose and the ball are in every picture)
  await t.ev(`window.__log = []; (function f() { const b = __p.toy('${name}'), h = __p.info(); __log.push({ c: __p.clock(), pose: h.pose, ...b }); requestAnimationFrame(f); })()`);
  if (seal) {
    for (const who of ['anna', 'fenna']) {
      const [x, z] = await at();
      await t.ev(`__p.placeAt(${x} - 1.5, ${z} + ${who === 'anna' ? 0 : 0.5})`); await t.sleep(2500);
      await t.ev('__log.length = 0');
      await t.ev(`__p.tap('strandbal')`); await until(`__p.info().pose === 'schop'`, 5);
      const reel = await film(t, { every: 0.083, n: 44, cols: 6, scale: 1.3, crop: [285, 160, 225, 75], info: `__p.toy('${name}').mode` });
      await reel.save(`tmp-shots/kick-seal-${who}.jpg`);
      await until(`!__p.toy('${name}').mode`, 5); await t.sleep(700);
      const s = await t.ev(`({ sizes: [...new Set(__log.map(q => q.size))], catches: __log.at(-1).catches, modes: [...new Set(__log.map(q => q.mode))], at: __log.at(-1).at, pose: __p.info().pose })`);
      ok(s.catches && s.sizes.length === 1 && s.sizes[0] > 0 && !s.pose, who + ' ' + JSON.stringify(s));
      await t.ev('__p.swap()'); await t.sleep(1500);
    }
    await t.ev(`__p.tap('zeehond')`); await t.sleep(600); await t.ev(`__p.tap('zeehond')`); await t.sleep(400); await t.shot('tmp-shots/kick-asks.png');
  } else {
    // (open ground: the spot near where she starts that is furthest from anything solid)
    const [X, Z] = await t.ev(`(() => { const s = __p.solids('dorp'), [gx, gz] = __p.info().girl, L = [];
      for (let x = gx - 9; x < gx + 9; x += 0.9) for (let z = gz - 6; z < gz + 7; z += 0.9) L.push([x, z]);
      const near = [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]], can = __p.reach(0.15, L.flatMap(([x, z]) => near.map(([a, b]) => [x + a, z + b]))).extra;
      let best = [-9];
      L.forEach(([x, z], i) => { if (!near.every((_, j) => can[i * 5 + j])) return;
        const d = Math.min(...s.map(q => Math.hypot(q.x - x, q.z - z) - q.r), 4) - Math.hypot(x - gx, z - gz) * 0.05; if (d > best[0]) best = [d, x, z]; });
      return best.slice(1); })()`);
    console.log('open ground', X, Z);
    for (const who of ['anna', 'fenna']) {
      if (process.env.WHO && process.env.WHO !== who) { await t.ev('__p.swap()'); await t.sleep(1200); continue; }
      for (const [way, dx, dz] of [['right', -1.2, 0], ['left', 1.2, 0], ['up', 0, 1.2], ['down', 0, -1.2]]) {
        await t.ev(`(__p.toyDo('ball', 'put', ${X}, ${Z}), __p.placeAt(${X + dx}, ${Z + dz}))`); await t.sleep(1700);
        await t.ev(`__p.tap('bal')`);
        const hit = await until(`__p.info().pose === 'schop'`, 4);
        const reel = await film(t, { every: 0.083, n: 12, cols: 6, scale: 1.2, crop: [285, 90, 180, 150], info: "'" + way + "'" });
        await reel.save(`tmp-shots/kick-${who}-${way}.jpg`);
        const [x, z] = await at();
        ok(hit && (x - X) * -dx + (z - Z) * -dz > 0.2, `${who} ${way}: it went ${(x - X).toFixed(1)}, ${(z - Z).toFixed(1)}`);
      }
      await t.ev('__p.swap()'); await t.sleep(1200);
    }
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /Uncaught|EXC/i.test(l)).slice(0, 4)));
}
