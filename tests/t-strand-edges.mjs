// The beach characters at their edges: PART=leave (she leaves the island while the gull has the whistle), hats (what they wear
// in the new drawings), music (the turtle and its captain with the guitarist), alone (before the unicorn)
export default async function (t) {
  const port = process.env.SERVE || 8765, ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const until = async (e, secs = 20) => { for (let i = 0; i < secs * 5; i++) { if (await t.ev(e)) return true; await t.sleep(200); } return false; };
  const W = (x, z) => `${63.65 + x}, ${33.53 + z}`, put = async (x, z) => { await t.ev(`__p.watch('excuse', 3)`); await t.ev(`__p.placeAt(${W(x, z)})`); await t.sleep(2200); };
  const parts = (process.env.PART || 'leave,hats,music,alone').split(',');
  for (const p of parts) {
    await t.go(`http://127.0.0.1:${port}/game/?test${p === 'alone' ? '' : '&set=strand'}`);
    if (p === 'leave') {
      const G = () => t.ev(`__p.toy('badmeester')`);
      const take = async () => {
        await put(6.95, 5.67);
        await t.ev(`__p.tap('badmeester')`); await until(`!__p.toy('badmeester').mode`); await t.ev(`__p.tap('badmeester')`);
        await until(`__p.toy('meeuw').out && !__p.toy('meeuw').flying`); await until(`!__p.toy('badmeester').mode`);
        await t.ev(`__p.tap('baaimeeuw')`); await t.ev(`__p.tap('meeuw')`);
        return until(`__p.toy('badmeester').held === 'gull'`);
      };
      ok(await take(), 'the gull has the whistle');
      await put(-18, 0); await t.sleep(6000);
      ok((await G()).held === 'her', 'she walks to the jetty: the whistle is back ' + JSON.stringify(await G()));
      ok(await until(`!__p.toy('meeuw').out && !__p.toy('meeuw').flying`), 'and the gull is home ' + JSON.stringify(await t.ev(`__p.toy('meeuw')`)));
      ok(await take(), 'again');
      await t.ev(`__p.watch('excuse', 5)`); await t.ev(`__p.placeAt(2, 3)`); await t.sleep(5000);
      console.log('in', (await t.ev(`__p.info()`)).set); await put(6.95, 5.67); await t.sleep(1500);
      ok((await G()).held === 'her', 'off the island and back: the whistle is hers ' + JSON.stringify(await G()));
    }
    if (p === 'hats') {
      await put(4.7, 2.55);
      for (const n of ['zonnebader', 'schildpad', 'zwemkind', 'drijver', 'snorkelaar']) console.log(n, await t.ev(`__p.likesTry('${n}', 'laars')`));
      await t.sleep(4000); await t.shot('tmp-shots/hat-1.png');
      await t.ev(`__p.tap('zonnebader')`); await t.sleep(1700); await t.shot('tmp-shots/hat-2.png'); await t.sleep(1500); await t.shot('tmp-shots/hat-3.png');
      await until(`!__p.toy('zonnebader').mode`);
      await t.ev(`__p.likesTry('zonnebader', 'bloem')`); await t.sleep(2500); await t.shot('tmp-shots/hat-4.png');
      await put(6.95, 5.67); await t.ev(`__p.tap('badmeester')`); await until(`!__p.toy('badmeester').mode`); await t.ev(`__p.tap('badmeester')`); await t.sleep(5600); await t.shot('tmp-shots/hat-5.png');
      await until(`!__p.toy('badmeester').mode`); await put(-8.6, 5.2); await t.ev(`__p.likesTry('zonnebader', 'laars')`); await t.ev(`__p.tap('schildpad')`); await t.sleep(2600); await t.shot('tmp-shots/hat-6.png');
    }
    if (p === 'hats') {
      await put(4.7, 2.55); await t.sleep(2500); await t.ev(`__p.tap('zonnebader')`); await t.sleep(1700); await t.shot('tmp-shots/hat-7.png'); await t.sleep(1500); await t.shot('tmp-shots/hat-8.png');
    }
    if (p === 'music') {
      await put(-8.6, 5.2); await t.ev(`__p.tap('schildpad')`); await until(`__p.toy('schildkrab').mode === 'ride' && !__p.toy('schildpad').mode`);
      await put(-1.3, -3.4); await t.ev(`__p.tap('luisterdoek')`); ok(await until(`__p.toy('gitarist').playing === true`, 25), 'music'); await t.sleep(5000); await t.shot('tmp-shots/music.png');
      console.log('at the music', JSON.stringify(await t.ev(`({ t: __p.posOf('schildpad'), k: __p.toy('schildkrab') })`)));
      await t.ev(`__p.keys(['d'])`); await t.sleep(150); await t.ev(`__p.keys([])`); console.log('stopped', await until(`!__p.toy('gitarist').playing`, 40)); await t.sleep(9000);
      console.log('after', JSON.stringify(await t.ev(`({ t: __p.toy('schildpad'), k: __p.toy('schildkrab') })`)));
    }
    if (p === 'alone') {
      await t.ev(`__p.story('Morning: looking for the egg')`); await t.sleep(2500);
      await put(-8.6, 5.2); await t.sleep(4000); await t.click(...(await t.ev(`__p.point(${W(-7.5, 4.7)}, 0)`.replace(/point\((.*), (.*), 0\)/, 'point($1, -0.15, $2)')))); ok(await until(`__p.toy('schildkrab').mode === 'ride' && !__p.toy('schildpad').mode`), 'the turtle and its captain');
      await put(6.95, 5.67); await t.ev(`__p.tap('badmeester')`); await until(`!__p.toy('badmeester').mode`); await t.ev(`__p.tap('badmeester')`); ok(await until(`__p.toy('snorkelaar').frame === 4`), 'hands up');
      await put(4.7, 2.55); await t.ev(`__p.tap('zonnebader')`); ok(await until(`__p.toy('zonnebader').stage === 1`), 'the sand on her');
    }
  }
}
