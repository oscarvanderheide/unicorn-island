// The forest's jokes broken off halfway: tapped mid-beat, asked to the picnic and to the harp, she walks off, the sisters
// swap, the fawn far from its glade, and all of it without a unicorn. ONLY=taps,picnic,harp,off,swap,fawn NOUNI=1
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const TOY = { hert: 'herten', zwijn: 'schurker', eekhoorn: 'graver', eekhoorn3: 'wangen' };
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const url = `http://127.0.0.1:${process.env.SERVE}/game/`;
  await t.go(url + '?test&set=bos');
  await t.sleep(2500);
  const js = async q => JSON.parse(await t.ev(`JSON.stringify(${q} ?? null)`)),
    pl = await js(`__p.places('bos')`);
  if (process.env.NOUNI) {
    const save = { v: 1, who: 'anna', stage: 'zoek', gear: { oars: true, island: true }, seen: ['ei', 'eiland', 'buiten'], where: pl.hert };
    await t.ev(`localStorage.setItem('eh-paper-save-test', '${JSON.stringify(save)}')`);
    await t.go(url + '?test&load=' + Buffer.from(JSON.stringify(save)).toString('base64url'));
    await t.sleep(3500);
    console.log('no unicorn:', await t.ev(`JSON.stringify([__p.info().set, __p.info().stage])`));
  }
  const tap = n => t.ev(`__p.tap('${n}')`),
    st = n => js(`__p.toy('${TOY[n]}')`),
    F = n => js(`(f => ({ x: f.x, z: f.z, lift: f.lift || 0, tilt: f.tilt || 0, lean: f.lean || 0, floatY: f.floatY ?? null, vis: f.g.visible, fr: f.frame }))(__p.dbg.figures.find(f => f.name === '${n}'))`),
    ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    put = async (x, z, s = 2500) => (await t.ev(`__p.watch('excuse', 3); __p.placeAt(${x}, ${z})`), await t.sleep(s)),
    by = async (n, dx = -1.6, dz = 0.7) => { const f = await F(n); await put(f.x + dx, f.z + dz); },
    until = async (f, s = 20) => { for (let i = 0; i < s * 4; i++) { if (await f()) return true; await t.sleep(250); } return false; },
    flat = f => !f.lift && Math.abs(f.tilt) < 0.02 && !f.lean && f.floatY === null,
    part = async (n, f) => { if (ONLY.length && !ONLY.includes(n)) return; console.log('--', n); try { await f(); } catch (e) { ok(false, n + ': ' + e.message); } };
  const WHO = Object.keys(TOY);
  await part('taps', async () => {
    for (const n of WHO) {
      await by(n);
      for (let i = 0; i < 26; i++) { await tap(n); await t.sleep(420); }
      ok(await until(async () => !(await st(n)).phase, 40), `${n}: tapped 26 times without waiting, it ends by itself`);
      const f = await F(n); ok(flat(f), `${n} is back flat on the ground ${JSON.stringify(f)}`);
    }
  });
  await part('picnic', async () => {
    await put(pl.picnic[0] + 1.6, pl.picnic[1] + 1.4);
    for (const n of WHO) await tap(n);
    await t.sleep(900);
    console.log(JSON.stringify(await Promise.all(WHO.map(async n => (await st(n)).phase))));
    const p = await js(`__p.point(${pl.picnic[0] - 0.3}, 0.1, ${pl.picnic[1] - 1.5})`); await t.click(p[0], p[1]);
    ok(await until(() => t.ev(`__p.toy('picknick').mode === 'sit'`), 8), 'she sits down at the picnic');
    ok(await until(() => t.ev(`__p.toy('picknick').there.length === 4`), 25), 'all four guests come');
    for (const n of ['hert', 'eekhoorn', 'eekhoorn3']) { ok(!(await st(n)).phase, n + ': no joke at the picnic'); ok(flat(await F(n)), n + ' sits flat'); }
    await t.shot('tmp-shots/break-picnic.png');
    await t.ev(`__p.keys(['d'])`); await t.sleep(150); await t.ev('__p.keys([])'); ok(await until(() => t.ev(`__p.toy('picknick').mode === null`), 5), 'up again');
    ok(await until(() => t.ev(`!__p.toy('eekhoorn').there && !__p.toy('eekhoorn3').there && !__p.info().playing`), 20), 'and they go home');
    await t.sleep(6000);
    for (const n of ['eekhoorn', 'eekhoorn3']) { await tap(n); await t.sleep(300); ok(!!(await st(n)).phase, n + ': a tap at home works again'); }
  });
  await part('harp', async () => {
    await put(...pl.concert);
    for (const n of WHO) await tap(n);
    await t.sleep(900);
    const was = await Promise.all(WHO.map(async n => (await st(n)).phase));
    await tap('harpist'); await t.sleep(9000);
    const now = await Promise.all(WHO.map(async n => [(await st(n)).phase, flat(await F(n))]));
    console.log('before', JSON.stringify(was), 'at the music', JSON.stringify(now)); await t.shot('tmp-shots/break-harp.png');
    ok(now.every(([p]) => !p), 'at the harp nobody is in a joke');
    for (const n of WHO) if (!flat(await F(n))) ok(false, n + ' ' + JSON.stringify(await F(n)));
    await put(...pl.oak, 12000);
    for (const n of WHO) { const f = await F(n); ok(flat(f), `${n} afterwards ${JSON.stringify(f)}`); }
  });
  await part('off', async () => {
    for (const n of WHO) { await by(n); await tap(n); await t.sleep(700); await put(...pl.nook, 1500); }
    ok(await until(async () => (await Promise.all(WHO.map(async n => (await st(n)).phase))).every(p => !p), 40), 'she walks off: each ends by itself');
    for (const n of WHO) ok(flat(await F(n)), n + ' flat');
  });
  await part('swap', async () => {
    await by('hert'); await tap('hert'); await t.sleep(900); await t.ev('__p.swap()'); await t.sleep(3000);
    await tap('hert'); await t.sleep(700); ok(!!(await st('hert')).phase, 'the sister plays on: ' + JSON.stringify(await st('hert')));
  });
  await part('fawn', async () => {
    await by('hert', -1.6, 0.5); ok(await until(() => t.ev(`__p.toy('hert').friend`), 15), 'the fawn comes to her');
    await put(pl.oak[0] - 1, pl.oak[1] + 0.8, 6000);
    for (let i = 1; i <= 3; i++) { await tap('hert'); await t.sleep(300); await until(async () => (await st('hert')).phase === 'stand', 12); ok((await st('hert')).bounds === i, `far from its glade: ${i} bound(s) on the spot`); }
    await put(pl.picnic[0], pl.picnic[1] + 1, 9000); const f = await F('hert'); ok(Math.hypot(f.x - pl.picnic[0], f.z - pl.picnic[1] - 1) < 3, 'and it follows her on ' + JSON.stringify(f));
  });
}
