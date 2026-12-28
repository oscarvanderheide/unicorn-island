// The ball bath in the fair's garden (game/fair-bath.js), as strips of pictures by the game's own clock.
//   ONLY=steps SPEED=1 node cdp.mjs tests/t-fair-bath.mjs    up the soft steps and into the balls, both girls, with the unicorn; and pushed
//                                                            against the steps from every side: nobody gets into them
//   ONLY=moves WAYS=hop,crawl,back SPEED=1 node cdp.mjs tests/t-fair-bath.mjs    a strip of each way she goes about in the balls,
//                                                            to the left and to the right (without WAYS: all six)
//                                                            (CLOSE=230: close up from there on, for what she has in her hands)
//   ONLY=taps node cdp.mjs tests/t-fair-bath.mjs             taps as they come, also in the middle of one and out of the pit again
//   ONLY=beside SPEED=1 node cdp.mjs tests/t-fair-bath.mjs    a tap on her sister, also in the middle of a move; and with a flower in her hands
//   KID=fenna: she plays instead of her sister
import { film } from './film.mjs';
export default async function (t) {
  const only = process.env.ONLY || 'steps',
    kid = process.env.KID || 'anna',
    js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    toy = () => js(`__p.toy('ballenbak')`),
    ready = async () => {
      for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
      await t.sleep(2500);
      await t.ev(`(() => { const e = document.getElementById('devfast'); if (e) (e.parentElement === document.body ? e : e.parentElement).style.display = 'none'; })()`);
    },
    until = async (f, secs = 12) => {
      for (let i = 0; i < secs * 5; i++) {
        if (await f()) return true;
        await t.sleep(200);
      }
      return false;
    },
    quiet = () => until(async () => !(await js('__p.info()')).playing, 40),
    o = [155.05, 53.53],
    at = async () => (await js('__p.info()')).girl.slice(0, 2).map((v, i) => +(v - o[i]).toFixed(2)),
    tap = async (x, y, z) => {
      const s = await js(`__p.screenOf(${o[0] + x}, ${y}, ${o[1] + z})`);
      if (!s) return console.log('     not in the picture', x, y, z);
      await t.click(s[0], s[1]);
    },
    say = (ok, ...a) => console.log(ok ? 'ok   ' : 'FAIL ', ...a);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await ready();
  if ((await t.ev(`__p.story('The fair: together again')`)) !== true) console.log('FAIL no such story point');
  await t.sleep(2500);
  await ready();
  if ((await js('__p.who().girl')) !== kid) await t.ev('__p.swap()');
  const put = async (x, z) => {
    await t.ev(`__p.placeAt(${o[0] + x}, ${o[1] + z})`);
    await t.sleep(1800);
  };
  await put(-24.4, 23);
  await quiet();
  await t.sleep(1500);
  if (only === 'steps') {
    // who stands in the steps, in any frame: her place, the pit's middle taken off
    await t.ev(`(() => { const f = __p.dbg.figures; window.__in = {}; const t0 = __p.clock();
      const look = () => { for (const q of f) { if (!q.g.visible || (q.lift || 0) > 0.15) continue;
        const x = q.x - ${o[0]} + 31.6, z = q.z - ${o[1]} - 23, u = (x - 3.3 * 0.995) * 0.995 + (z - 2.5 * 0.0998) * 0.0998, v = (z - 2.5 * 0.0998) * 0.995 - (x - 3.3 * 0.995) * 0.0998;
        if (u > 0.6 && u < 2.3 && Math.abs(v) < 0.84) { const e = (__in[q.name] ||= { n: 0 }); e.n++; e.at = [+u.toFixed(2), +v.toFixed(2), +(q.lift || 0).toFixed(2), +(__p.clock() - t0).toFixed(1)]; } }
        requestAnimationFrame(look); }; requestAnimationFrame(look); })()`);
    const reel = await film(t, { every: 0.14, n: 72, crop: [150, 20, 500, 270], cols: 6, scale: 0.6 });
    await tap(-27.4, 0.7, 23.4);
    await until(async () => (await js('__p.info()')).playing, 8);
    await reel.save(`tmp-shots/bath-steps-${kid}.jpg`);
    await quiet();
    say((await toy()).jumps === 1, 'one tap on the steps, one jump; she is at', JSON.stringify(await at()));
    console.log('who was in the steps on foot:', JSON.stringify(await js('__in')));
    // pushed against them, by a tap on the other side
    for (const [n, a, b] of [
      ['from the south', [-27, 25.4], [-27, 21.4]],
      ['from the north', [-27, 21.4], [-27, 25.4]],
      ['from the pit', [-29.6, 23.2], [-24.6, 23.6]]
    ]) {
      await put(...a);
      await t.ev('window.__in = {}');
      await tap(b[0], 0, b[1]);
      await t.sleep(5500);
      const p = await at(),
        inn = await js('__in');
      say(!Object.keys(inn).length, n, 'she got to', JSON.stringify(p), 'in the steps:', JSON.stringify(inn));
    }
    await t.shot('tmp-shots/bath-round.png');
  }
  if (only === 'moves') {
    await put(-33.4, 23);
    await t.sleep(1500);
    let left = true;
    // (the first tap only wakes her: a throw is never the first)
    for (const w of (process.env.WAYS || 'hop,crawl,back,roll,dive,throw').split(',')) {
      const to = left ? -29.7 : -33.5;
      await t.ev(`__p.toyDo('ballenbak', 'only', ${JSON.stringify(w)})`);
      const reel = await film(t, { every: 0.12, n: 28, crop: process.env.CLOSE ? [+process.env.CLOSE || 230, 90, 220, 130] : [120, 60, 480, 190], cols: 4, scale: process.env.CLOSE ? 2 : 0.95, info: "JSON.stringify(__p.toy('ballenbak').moves).replaceAll('\"', '')" });
      await tap(to, 0.05, 23.1);
      await reel.save(`tmp-shots/bath-${w}-${kid}.jpg`);
      await until(async () => !(await toy()).moves.length, 6);
      const p = await at();
      say(w === 'throw' || Math.hypot(p[0] - to, p[1] - 23.1) < 0.7, w, 'she is at', JSON.stringify(p), 'for', to);
      if (w !== 'throw') left = !left;
      await t.sleep(700);
    }
  }
  if (only === 'beside') {
    const both = () => js(`(() => { const [a, b] = ['anna', 'fenna'].map(k => __p.dbg.figures.find(f => f.kid === k)); return { d: +Math.hypot(a.x - b.x, a.z - b.z).toFixed(2), zus: (f => [f.x - ${o[0]}, f.z - ${o[1]}])(__p.who().girl === 'anna' ? b : a) }; })()`),
      rest = () => until(async () => !(await toy()).moves.length, 7);
    await put(-33.4, 23);
    await t.sleep(1500);
    for (const [w, late] of [['roll', 0], ['back', 0], ['crawl', 700], ['dive', 700]]) {
      await t.ev(`__p.toyDo('ballenbak', 'only', '${w}')`);
      const from = (await at())[0];
      if (late) {
        await tap(from < -31.6 ? -29.8 : -33.4, 0.05, 23.6);
        await t.sleep(late);
      }
      const [x, z] = (await both()).zus;
      await tap(x, 0.05, z);
      await t.sleep(600);
      let least = 9;
      for (let i = 0; i < 24; i++) {
        const [q, m] = [await both(), (await toy()).moves];
        if (!m.length) least = Math.min(least, q.d);
        await t.sleep(200);
      }
      await rest();
      say(least > 0.6, w, late ? 'then on her sister' : 'on her sister', 'they end', (await both()).d, 'apart, least at rest', least);
    }
    await t.ev(`__p.holdFlower('rose')`);
    await t.ev(`__p.toyDo('ballenbak', 'only', 'back')`);
    const x = (await at())[0];
    await tap(x < -31.6 ? -29.8 : -33.4, 0.05, 23.6);
    await t.sleep(700);
    const m = (await toy()).moves;
    say(m.length && m[0][1] === 'hop', 'with a flower in her hands she hops', JSON.stringify(m));
    await t.shot('tmp-shots/bath-flower.png');
  }
  if (only === 'taps') {
    await put(-33.4, 23);
    const seen = new Set();
    for (const [x, z, wait] of [[-29.8, 23.2, 3500], [-33, 22.4, 700], [-31, 24.4, 700], [-33.6, 23.4, 4000], [-31.4, 21.6, 3500], [-31.6, 24.6, 3500], [-29.6, 23, 3500], [-33.4, 23, 3500], [-29.8, 24, 3500], [-33, 23.6, 3500]]) {
      await tap(x, 0.05, z);
      for (let i = 0; i < wait / 250; i++) {
        for (const [, w] of (await toy()).moves) seen.add(w);
        await t.sleep(250);
      }
    }
    console.log('     ways seen:', [...seen].join(' '));
    say(seen.size >= 5, 'nearly every way came by');
    await tap(-31.6, 0, 26.6);
    say(await until(async () => (await at())[1] > 26, 9), 'and out of it again', JSON.stringify(await at()));
    const g = await js('(f => ({ lift: f.lift, lean: f.lean, sink: f.sink, pivot: f.pivot, acting: !!f.acting }))(__p.dbg.figures.find(f => f.kid === __p.who().girl))');
    say(!g.lift && !g.lean && !g.sink && !g.pivot && !g.acting, 'she stands on her feet', JSON.stringify(g));
    await t.shot('tmp-shots/bath-out.png');
  }
}
