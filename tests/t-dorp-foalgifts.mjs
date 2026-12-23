// What she gives the pen's foals and what they wear. PART=worn: each wears something through every drawing of theirs, a picture of
// each (tmp-shots/foalworn.jpg). PART=gift: a boot given to the sleeper (up for it, down again) and to the chaser in the middle of
// its round: the gift goes first, and it is worn.
export default async function (t) {
  const port = process.env.SERVE || 8765, ok = (v, m) => console.log((v ? 'ok   ' : 'FAIL ') + m), worn = process.env.PART === 'worn', until = async (e, s = 15) => { for (let i = 0; i < s * 10; i++) { if (await t.ev(e)) return true; await t.sleep(100); } return false; };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 3, mobile: true }); await t.go(`http://127.0.0.1:${port}/game/people3.html`);
  await t.ev(`localStorage.setItem('eh-paper-save-test', JSON.stringify({ v: 1, who: 'anna', stage: 'baby', gear: { cycle: 5, coat: 5, herd: [0, 1, 2, 3, 4], worn: ${worn ? "{ veulen0: 'sok', veulen1: 'laars', veulen2: 'sok', veulen3: 'laars', veulen4: 'sok' }" : '{}'} }, coins: 5, seen: ['ei', 'uitgekomen'], taken: [], set: 'dorp' }))`);
  await t.go(`http://127.0.0.1:${port}/game/?test`); await until(`!!window.__p && __p.info().set === 'dorp' && !!__p.toy('hek')`, 30); await t.sleep(2000); await t.ev(`__p.placeAt(-3.5, -10.9)`); await t.sleep(4000);
  if (worn) {
    // (every foal in every pose of its own, held still, cut out of the picture)
    const P = await t.ev(`(async () => { const F = await import('./foals.js'); return F.FOALS.map(k => F.foalSpec(0, k).frames); })()`);
    await t.ev(`{ window.__cv = document.createElement('canvas'); __cv.width = 9 * 170; __cv.height = 5 * 150; window.__put = (i, j, x, y) => new Promise(r => requestAnimationFrame(() => { const c = document.querySelector('canvas'), k = c.width / c.getBoundingClientRect().width; __cv.getContext('2d').drawImage(c, (x - 46) * k, (y - 52) * k, 92 * k, 81 * k, j * 170, i * 150, 170, 150); r(1); })); }`);
    for (let i = 0; i < 5; i++) for (let j = 0, f = 0; f < P[i]; f = f ? f + 1 : i ? 13 : 4, j++) {
      const p = await t.ev(`(f => { f.act = () => f.setFrame(${f}); return __p.point(f.x, f.y + 0.4, f.z); })(__p.dbg.figures.find(f => f.name === 'veulen${i}'))`); await t.sleep(260); await t.ev(`__put(${i}, ${j}, ${p[0]}, ${p[1]})`); if (j > 7) break; }
    const fs = await import('node:fs'); fs.writeFileSync('tmp-shots/foalworn.jpg', Buffer.from((await t.ev(`__cv.toDataURL('image/jpeg', .92)`)).split(',')[1], 'base64')); return;
  }
  for (const [k, n, what] of [['sleeper', 4, 'laars'], ['chaser', 3, 'sok'], ['copycat', 0, 'appel']]) {
    await t.ev(`__p.drop('${what}')`); await until(`__p.fallen().some(o => o.kind === '${what}' && o.mode === 'lie')`, 10); await t.ev(`__p.tap('val-${what}')`); ok(await until(`__p.fallen().some(o => o.kind === '${what}' && o.mode === 'held')`, 20), what + ' in her hand');
    if (k === 'chaser') await t.ev(`__p.toyDo('hek', 'tap', 'chaser')`); const c = JSON.stringify((await t.ev(`__p.toy('hek')`)).counts[k] || 0);
    await t.ev(`__p.tap('veulen${n}')`); const got = await until(what === 'appel' ? `!__p.fallen().some(o => o.kind === 'appel' && o.mode === 'held')` : `(__p.gear().worn || {}).veulen${n} === '${what}'`, 25), s = await t.ev(`__p.toy('hek')`); await t.shot(`tmp-shots/foalgift-${k}.png`);
    ok(got && JSON.stringify(s.counts[k] || 0) === c, k + ' takes it first ' + JSON.stringify([s.acts[k], s.frames[k]])); ok(await until(`(s => !s.acts.${k} && s.frames.${k} === ${k === 'sleeper' ? 13 : 0})(__p.toy('hek'))`, 12), k + ' is itself again');
  }
}
