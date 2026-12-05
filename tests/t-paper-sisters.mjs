// Moments for the two sisters (sister.js): node cdp.mjs tests/t-paper-sisters.mjs (SERVE=port of a server in this folder; ONLY=sneeuw,wei,bos)
//   sneeuw  her first snowball and her sister comes running; a ball at her and she plops in the snow; she throws one back
//   wei     on the trampoline her sister bounces with her
//   bos     at the picnic her sister sits down with her and eats along
// and every time: off the island, and she is home in bed again
export default async function (t) {
  const port = process.env.SERVE || 8765, fs = await import('node:fs'); fs.mkdirSync('tmp-shots', { recursive: true });
  const only = (process.env.ONLY || 'sneeuw,wei,bos').split(',');
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const LAND = { width: 750, height: 313, deviceScaleFactor: 2, mobile: true };
  const until = async (expr, secs) => { for (let i = 0; i < secs * 20; i++) { const v = await t.ev(expr); if (typeof v === 'string' && v.startsWith('ERR')) { console.log('FAIL the page threw: ' + v); return false; } if (v) return true; await t.sleep(50); } return false; };
  const open = async q => { await t.send('Emulation.setDeviceMetricsOverride', LAND); await t.go(`http://127.0.0.1:${port}/paper/${q}`); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500); await t.sleep(1500); };
  const Z = `__p.dbg.figures.find(f => f.name === 'zus')`;
  const zus = () => t.ev(`(() => { const z = ${Z}; return { out: !!z.out, owner: !!z.owner, at: [+z.x.toFixed(2), +z.z.toFixed(2)], pose: z.poseName, kid: z.kid }; })()`);

  if (only.includes('sneeuw')) {
    await open('?set=sneeuw');
    const SB = `__p.dbg.set.toys.sneeuwballen.state()`;
    const [hx, , hz] = await t.ev(`__p.dbg.set.spots.sneeuwhoop`);
    await t.ev(`__p.placeAt(${hx + 1.2}, ${hz + .7})`); await t.sleep(300);
    ok(!(await zus()).out, 'her sister is asleep at home to begin with');
    await t.ev(`__p.tap('sneeuwhoop')`);
    ok(await until(`${SB}.held`, 6), 'a tap on the heap: she makes a snowball');
    ok(await until(`${SB}.sister.here`, 2), 'and her sister comes out to play');
    ok(await until(`${SB}.sister.mode === 'ready' && ${SB}.sister.held`, 8), 'she runs over and scoops one of her own');
    await t.shot('tmp-shots/s-1-snow-both-land.png');
    await t.ev(`__p.tap('zus')`);
    ok(await until(`${SB}.sister.hit + ${SB}.sister.ducks >= 1`, 4), 'a tap on her sister: thrown at her, and it hits (or she hops out of the way)');
    await t.sleep(250); await t.shot('tmp-shots/s-2-snow-plop-land.png');
    ok(await until(`${SB}.sister.throws >= 1`, 6), 'she throws one back');
    ok(await until(`${SB}.sister.hitHer >= 1 || (${SB}.sister.throws >= 1 && ${SB}.flying === 0 && ${SB}.sister.mode !== 'throw')`, 4), 'it comes down (on her, standing still: ' + JSON.stringify((await t.ev(SB)).sister) + ')');
    // a few rounds more, and swapping the sisters in the middle
    for (let i = 0; i < 3; i++) { await until(`${SB}.held`, 6); await t.ev(`__p.tap('zus')`); await t.sleep(1800); }
    const s1 = (await t.ev(SB)).sister; ok(s1.throws >= 2 && s1.hitHer >= 1, 'she keeps answering, and hits her now and then: ' + JSON.stringify(s1));
    const who0 = (await t.ev('__p.who()')).girl; await t.ev('__p.swap()'); await t.sleep(600);
    ok((await t.ev('__p.who()')).girl !== who0 && (await zus()).out, 'swapped: the other one plays on, her sister still there');
    await until(`${SB}.held`, 6); await t.ev(`__p.tap('zus')`); ok(await until(`${SB}.sister.throws > ${s1.throws}`, 5), 'and still answers');
    await t.ev('__p.swap()'); await t.sleep(300);
    // off the island: home to bed
    await t.ev(`__p.load('dorp')`); await t.sleep(1500);
    const z1 = await zus(); ok(!z1.out && !z1.owner, 'she leaves the snow (here: the world built again at the village): her sister is home in bed ' + JSON.stringify(z1) + ' ' + (await t.ev('__p.info().set')) + ' ' + JSON.stringify((await t.ev('__p.stats()')).sets));
  }
  if (only.includes('wei')) {
    await open('?set=wei');
    const TS = `__p.dbg.set.toys.trampoline.state()`;
    const [tx, tz] = await t.ev(`__p.dbg.set.places.trampoline`);   // (the world's measure)
    await t.ev(`__p.placeAt(${tx}, ${tz + .3})`); await t.sleep(300);
    await t.ev(`__p.tap('trampoline')`);
    ok(await until(`${TS}.mode === 'air' || ${TS}.mode === 'mat'`, 5), 'a tap on the trampoline: she climbs on and bounces');
    ok(await until(`${TS}.sister.here`, 2), 'her sister comes out to play');
    ok(await until(`${TS}.sister.mode === 'air' || ${TS}.sister.mode === 'mat'`, 6), 'she climbs on from the other side and bounces too');
    // push in time (a key just as she lands) for a while: both go higher, and they throw each other up now and then
    let side = 0; const push = () => { const k = side++ % 2 ? 'ArrowLeft' : 'ArrowRight'; return `(() => { dispatchEvent(new KeyboardEvent('keydown', { key: '${k}' })); setTimeout(() => dispatchEvent(new KeyboardEvent('keyup', { key: '${k}' })), 90); })()`; };
    let shot = false;
    for (let i = 0; i < 400; i++) { const st = await t.ev(TS); if (st.mode === 'mat') { await t.ev(push()); await t.sleep(250); } else await t.sleep(30);
      if (!shot && st.sister.h > 1.0 && st.mode === 'air') { await t.shot('tmp-shots/s-3-tramp-both-land.png'); shot = true; } }
    const st = await t.ev(TS); ok(st.sister.bounces >= 8, 'she keeps bouncing with her: ' + JSON.stringify(st));
    ok(st.sister.thrown + st.sister.threw >= 1, 'now and then one lands while the other is down in the mat, and throws her up');
    ok(st.sister.flips >= 1 || st.flips >= 1, 'high up: somersaults');
    await t.ev(`(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' })); dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter' })); })()`);
    ok(await until(`!${TS}.mode`, 8), 'a press of the jump key: she climbs off (or tumbles off the edge)');
    ok(await until(`!${TS}.sister.here && !${TS}.sister.mode`, 6), 'her sister has a last bounce and runs off home');
    ok(await until(`!${Z}.out`, 3), 'and is in her bed again');
    await t.ev(`__p.tap('trampoline')`); ok(await until(`${TS}.sister.mode === 'air' || ${TS}.sister.mode === 'mat'`, 10), 'on again: so is she');
    await t.ev(`__p.load('dorp')`); await t.sleep(1200); ok(!(await zus()).out, 'the world built again elsewhere: she is in bed');
  }
  if (only.includes('bos')) {
    await open('?set=bos');
    const PS = `__p.toy('picknick')`, pl = await t.ev('__p.places()');
    await t.ev(`__p.placeAt(${pl.picnic[0] + 1.6}, ${pl.picnic[1] + 1.4})`); await t.sleep(800);
    await t.ev(`__p.tap('picknick')`).catch(() => {});
    if (!(await until(`${PS}.mode === 'sit'`, 6))) { const [sx, sy] = await t.ev(`__p.point(${pl.picnic[0] - .3}, .1, ${pl.picnic[1] - 1.5})`); await t.click(sx, sy); }
    ok(await until(`${PS}.mode === 'sit'`, 6), 'she sits down on the picnic cloth');
    ok(await until(`${PS}.sister.here`, 2), 'her sister comes out to join her');
    ok(await until(`${PS}.sister.mode === 'sit'`, 8), 'and sits down across the cloth');
    await t.sleep(1500); await t.shot('tmp-shots/s-4-picnic-both-land.png');
    await t.ev(`__p.tap('appels')`); ok(await until(`${PS}.sister.eating === 'appel'`, 2), 'she takes an apple: so does her sister');
    await t.sleep(1300); await t.shot('tmp-shots/s-5-picnic-apples-land.png');
    ok(await until(`${PS}.sister.apples === 1`, 4), 'and eats it along with her');
    await t.ev(`__p.tap('noten')`); ok(await until(`${PS}.sister.nuts === 1`, 4), 'a nut each');
    await t.ev(`__p.keys(['d'])`); await t.sleep(150); await t.ev('__p.keys([])'); ok(await until(`${PS}.mode === null`, 3), 'a push and she is up');
    ok(await until(`!${Z}.out`, 4), 'her sister gets up too and runs home to bed');
  }
  const errs = t.logs.filter(l => /^(EXC|LOG)/.test(l) && !/favicon/.test(l)); ok(!errs.length, 'no errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
}
