// The fox by the forest's signpost (game/fox.js), with real taps at phone size. ONLY=beats,ferns,mash,stand,hide  NOUNI=1
//   beats  a tap on the fox for each beat, a picture of each (tmp-shots/fox-<beat>.png)
//   ferns  a tap on each fern
//   mash   tapped 40 times without waiting; walked off halfway and back
//   stand  the clearing from where she comes in and goes out, and her walking over its resting place
//   hide   a round of hide and seek with it there
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const url = `http://127.0.0.1:${process.env.SERVE}/game/`;
  await t.go(url + '?test&set=bos');
  await t.sleep(2500);
  const js = async q => JSON.parse(await t.ev(`JSON.stringify(${q} ?? null)`)),
    pl = await js(`__p.places('bos')`),
    c = pl.crossing;
  if (process.env.NOUNI) {
    const save = { v: 1, who: 'anna', stage: 'zoek', gear: { oars: true, island: true }, seen: ['ei', 'eiland', 'buiten'], where: c };
    await t.go(url + '?test&load=' + Buffer.from(JSON.stringify(save)).toString('base64url'));
    await t.sleep(3500);
    console.log('no unicorn:', await t.ev(`JSON.stringify([__p.info().set, __p.info().stage])`));
  }
  const st = () => js(`__p.toy('bosvos')`),
    F = n => js(`(f => ({ x: f.x, z: f.z, y: f.y || 0, H: f.H, lift: f.lift || 0, vis: f.g.visible, fr: f.frame }))(__p.dbg.figures.find(f => f.name === '${n}'))`),
    ok = (v, m) => console.log((v ? 'ok   ' : 'FAIL ') + m),
    put = async (x, z, s = 4000) => (await t.ev(`__p.watch('excuse', 3); __p.placeAt(${x}, ${z})`), await t.sleep(s)),
    until = async (f, s = 14) => { for (let i = 0; i < s * 5; i++) { if (await f()) return true; await t.sleep(200); } return false; },
    is = p => async () => (await st()).phase === p,
    press = async (n, up = 0.35) => { const f = await F(n), p = await js(`__p.point(${f.x}, ${f.y + f.lift + f.H * up}, ${f.z})`); await t.click(p[0], p[1]); },
    pic = n => t.shot(`tmp-shots/fox-${process.env.NOUNI ? 'nouni-' : ''}${n}.png`),
    part = async (n, f) => { if (ONLY.length && !ONLY.includes(n)) return; console.log('--', n); try { await f(); } catch (e) { ok(false, n + ': ' + e.message); } };
  await part('beats', async () => {
    await put(...c); await pic('sits');
    await press('bosvos'); ok(await until(is('stuck')), 'a tap: it dives in'); await t.sleep(500); await pic('stuck');
    ok(await until(is('peek')), 'it comes out, the mouse looks on'); await t.sleep(1700); await pic('peek');
    await press('bosvos'); ok(await until(is('stuck')), 'the next: it dives again'); await t.sleep(1700); await pic('climbs');
    ok(await until(is('ride')), 'the mouse on its head'); await t.sleep(2600); await pic('ride');
    await press('bosvos'); ok(await until(is('up'), 4), 'the next: it looks up'); await t.sleep(700); await pic('up');
    ok(await until(is('sleep')), 'and sleeps'); await t.sleep(1500); await pic('sleep');
    await press('bosvos', 0.15); ok(await until(is('wake'), 4), 'the next: one eye'); await t.sleep(400); await pic('wake');
    ok(await until(is('stretch'), 5), 'it stretches'); ok(await until(is('idle'), 6), 'and sits as it did');
  });
  await part('ferns', async () => {
    await put(...c);
    for (const i of (process.env.FERNS || '1,2,3').split(',').map(Number)) {
      await until(is('idle'), 25); await press('vossenvaren' + i, 0.3); await t.sleep(300);
      const s = await st(); ok(s.at === i - 1 && s.phase !== 'idle', `a tap on fern ${i}: after that one ${JSON.stringify([s.phase, s.at])}`);
      ok(await until(is('stuck')), 'and into it'); await t.sleep(400); await pic('fern' + i); ok(await until(is('peek')), 'and out'); 
    }
  });
  await part('mash', async () => {
    await put(...c);
    const seen = new Set();
    for (let i = 0; i < 60; i++) { await t.ev(`__p.tap('bosvos')`); await t.sleep(400); seen.add((await st()).phase); }
    console.log([...seen].join(' ')); ok(seen.has('sleep') || seen.has('wake'), 'tapped without waiting, it goes through all its beats');
    await until(is('idle'), 30); await t.ev(`__p.tap('bosvos')`); await until(is('fly'));
    await put(...pl.harp, 3000); await put(...c);
    const s = await st(), f = await F('bosvos'); ok(s.phase === 'idle' && !f.lift && s.mouse === 'in', 'she left halfway and came back: it sits ' + JSON.stringify([s, f]));
  });
  await part('stand', async () => {
    for (const [n, dx, dz] of [['east', 2.2, -0.2], ['south', 1.2, 1.2], ['west', -2.8, -1.1], ['north', 1.1, -2.6]]) { await put(c[0] + dx, c[1] + dz); await pic('from-' + n); }
    await put(...c); const f = await F('bosvos'); await t.ev(`__p.go ? 0 : 0`);
    const p = await js(`__p.point(${f.x + 0.1}, 0.05, ${f.z + 0.55})`); await t.click(p[0], p[1]); await t.sleep(5000); await pic('close');
    const g = await F('bosvos'), h = await js(`__p.dbg.figures.filter(f => f.kid).map(f => [f.x, f.z])[0]`);
    ok(Math.hypot(g.x - h[0], g.z - h[1]) > 0.5, 'she walked to where it sat, it is not under her ' + JSON.stringify([g.x, g.z, h]));
  });
  await part('hide', async () => {
    await put(...c);
    await t.ev(`__p.toy('verstoppertje')`); const b = await js(`__p.point(${c[0] - 0.14}, 0.9, ${c[1] - 2.68})`); await t.click(b[0], b[1]);
    ok(await until(async () => (await js(`__p.toy('verstoppertje').mode`)) === 'count', 8), 'she counts'); await t.sleep(2500); await pic('count');
    const s = await st(); await t.ev(`__p.tap('bosvos')`); ok((await st()).phase === s.phase, 'no tap on the fox meanwhile');
    ok(await until(async () => (await js(`__p.toy('verstoppertje').mode`)) === 'seek', 14), 'she seeks'); await pic('seek');
    await t.ev(`__p.tap('bosvos')`); ok(await until(is('stuck')), 'and the fox plays while she seeks'); await pic('seek-fox');
  });
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 3)));
}
