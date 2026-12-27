// Odds and ends of the square's round 3: the unicorn is drawn in only once she is well away from her house; the dog
// comes for the song; a finger on the bucket on his head goes bonk.
export default async function (t) {
  const port = process.env.SERVE || 8765, ok = (v, m) => console.log((v ? 'ok   ' : 'FAIL ') + m), until = async (e, s = 15) => { for (let i = 0; i < s * 10; i++) { if (await t.ev(e)) return true; await t.sleep(100); } return false; };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?set=dorp&test`); await until(`!!window.__p && !!__p.toy('postbode')`, 30); await t.sleep(2000); const drawn = () => t.ev(`__p.toy('postbode').bag.drawn`);
  await t.ev(`__p.placeAt(-9.6, -8.9)`); await t.sleep(1500); await t.ev(`__p.gear({ tekening: { uni: null } })`); await t.sleep(1500); ok((await drawn()) === 0, 'before her house, with a unicorn: still the open spot ' + (await drawn())); await t.ev(`__p.placeAt(4, 0.5)`); await t.sleep(800); ok((await drawn()) > 0, 'out of its sight: drawn in ' + (await drawn()));
  await t.ev(`__p.placeAt(10.3, 1.6)`); await t.sleep(1000); await t.ev(`__p.tap('hond')`); await t.sleep(600); await t.ev(`__p.placeAt(3.6, -1.6)`); await t.sleep(5000); await t.ev(`__p.tap('muzikant')`); ok(await until(`__p.toy('dog').job === 'howl'`, 5), 'the dog comes for the song');
  await t.ev(`__p.keys(['a'])`); await t.sleep(200); await t.ev(`__p.keys([])`);
  await t.ev(`__p.placeAt(-25.2, -5.4)`); await t.sleep(1800); await until(`__p.toy('zandkinderen').ride === null || __p.toy('zandkinderen').ride === 'back'`, 12); await t.ev(`__p.tap('zandkind2')`); await until(`__p.toy('zandkinderen').robot === 'walk'`, 15);
  const p = await t.ev(`(f => __p.point(f.x, 0.7, f.z))(__p.dbg.figures.find(f => f.name === 'zandkind2'))`); await t.click(...p); await t.sleep(200); ok((await t.ev(`__p.toy('zandkinderen').bonks`)) === 1, 'a finger on the bucket: bonk'); await until(`__p.toy('zandkinderen').robot === null`, 25);
  const q = await t.ev(`(f => __p.point(f.x, 0.15, f.z))(__p.dbg.figures.find(f => f.name === 'zand-emmer'))`); await t.click(...q); await t.sleep(400); ok(!!(await t.ev(`__p.toy('zandkinderen').robot`)), 'a finger on the bucket in the sand: he puts it on');
}
