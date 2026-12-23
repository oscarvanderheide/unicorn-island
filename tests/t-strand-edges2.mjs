// More edges of the beach: PART=pet (the turtle on her head, and down again, with its captain), horn (off the island with a
// scoop on the horn), toy (a towed child when she climbs on the duck)
export default async function (t) {
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m), W = (x, z) => `${63.65 + x}, ${33.53 + z}`;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const until = async (e, secs = 20) => { for (let i = 0; i < secs * 5; i++) { if (await t.ev(e)) return true; await t.sleep(200); } return false; };
  const put = async (x, z) => { await t.ev(`__p.watch('excuse', 3)`); await t.ev(`__p.placeAt(${W(x, z)})`); await t.sleep(2200); };
  const T = () => t.ev(`({ t: __p.toy('schildpad').at, k: __p.toy('schildkrab') })`);
  for (const p of (process.env.PART || 'pet,horn,toy').split(',')) {
    await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=strand`); await t.sleep(1500);
    if (p === 'pet') {
      await put(-8.6, 5.2); await t.click(...(await t.ev(`__p.point(${63.65 - 7.5}, -0.15, ${33.53 + 4.7})`)));
      ok(await until(`__p.toy('schildkrab').mode === 'ride' && !__p.toy('schildpad').mode`), 'the captain rides');
      await t.ev(`__p.onHead('schildpad')`); await t.sleep(400); await t.shot('tmp-shots/pet-1.png'); await t.sleep(1500); await t.shot('tmp-shots/pet-2.png'); console.log('on her head', JSON.stringify(await T()));
      await t.ev(`__p.walkTo(${W(-10.5, 5.0)})`); await t.sleep(2500);
      await t.ev(`__p.offHead('schildpad')`); await t.sleep(2500); await t.shot('tmp-shots/pet-3.png'); console.log('down again', JSON.stringify(await T()));
      const s = await T(); await t.click(...(await t.ev(`__p.point(${s.t[0]}, -0.15, ${s.t[1]})`))); await t.sleep(3000); await t.shot('tmp-shots/pet-4.png'); console.log('tapped', JSON.stringify(await T()));
    }
    if (p === 'horn') {
      await put(-1.6, 1.9); const idle = `(s => s.held && !s.mode && !s.more && !s.flying)(__p.toy('ijsverkoper'))`, ask = async () => t.click(...(await t.ev(`__p.point(${63.65 - 3.7}, 0.9, ${33.53 + 0.75})`)));
      const kids = () => t.ev(`__p.dbg.figures.find(f => f.name === 'unicorn').mesh.children.length`), n0 = await kids();
      await ask(); await until(idle); for (let i = 0; i < 3; i++) { await ask(); await until(`__p.toy('ijsverkoper').more`, 6); await until(idle); }
      ok(await until(`__p.toy('ijsverkoper').horn`), 'on the horn'); console.log('cards on it', n0, await kids());
      await t.ev(`__p.watch('excuse', 5)`); await t.ev(`__p.placeAt(0, 4)`); await t.sleep(1500); await t.ev(`__p.watch('excuse', 5)`); await t.ev(`__p.placeAt(-38, 6)`); await t.sleep(1000); console.log('at once', (await t.ev('__p.info()')).set, await kids()); await t.sleep(9000); await t.shot('tmp-shots/horn-away.png'); console.log((await t.ev('__p.info()')).set, 'cards on it', await kids());
      const g = await t.ev(`__p.dbg.figures.filter(f => f.name === 'ijsbol' || f.name === 'ijstoren').map(f => f.g.visible)`); console.log('cone cards', JSON.stringify(g));
    }
    if (p === 'toy') {
      const K = () => t.ev(`__p.toy('zwemkind')`);
      for (const how of ['duck']) {
        const k = (await K()).at; await t.ev(`__p.watch('excuse', 3)`); await t.ev(`__p.placeAt(${k[0] + 1.3}, ${k[1] + 0.5})`); await t.sleep(1800); await t.ev(`__p.tap('zwemkind')`); ok(await until(`__p.toy('zwemkind').mode === 'tow'`, 5), 'towed');
        { await t.ev(`__p.tap('badeend')`); await until(`__p.toy('badeend').mode === 'ride'`, 14); }
        ok(await until(`__p.toy('zwemkind').mode !== 'tow'`, 6), how + ': it lets go'); await t.shot(`tmp-shots/toy-${how}.png`);
        ok(await until(`!__p.toy('zwemkind').mode`, 30), 'and is back in its own swim'); 
      }
    }
  }
}
