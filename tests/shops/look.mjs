// Sketches of an outfit shop on every island, on its real spot: the shop is a card stood in the running game, the clothes are
// drawn on the real dolls. Nothing of it is in the game.   ROOD=0 ONLY=meadow node cdp.mjs tests/shops/look.mjs -> tmp-shots/shop-<name>.png
// (forest: the wood is cleared for the sketch by leaving out, in set-bos.js's deepWood loop, x within 2.2 of bx - 3 and z from bz - 1.4 to bz + 3)
// AT=x,z stands her elsewhere; BARE=1 leaves the shop out
export default async function (t) {
  const base = `http://127.0.0.1:${process.env.SERVE || 8765}`,
    name = process.env.ONLY || 'meadow';
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: name === 'fair' ? 4 : 2, mobile: true });
  const set = { meadow: 'wei', beach: 'strand', fair: 'regenboog', forest: 'bos' }[name];
  await t.go(`${base}/game/?${name === 'fair' ? 'test' : 'set=' + set}`);
  const up = async () => {
    for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
    await t.sleep(1500);
  };
  await up();
  if (name === 'fair') {
    console.log('story', await t.ev(`__p.story('${process.env.STORY || 'The fair: together again'}')`));
    await t.sleep(2500);
    await up();
  }
  for (let i = 0; i < 40 && (await t.ev('__p.info().playing')); i++) await t.sleep(500);
  const at = process.env.AT ? process.env.AT.split(',').map(Number) : null;
  console.log(name, await t.ev(`(async () => { try {
    const { stand } = await import('/tests/shops/sketch.js');
    return JSON.stringify(await stand('${name}', ${JSON.stringify(at)}, ${!!process.env.BARE}));
  } catch (e) { return 'ERR ' + e.stack; } })()`));
  await t.sleep(5000);
  await t.shot(`tmp-shots/shop-${name}-spot${process.env.TAG || ''}.png`);
  if (process.env.BARE || process.env.TAG) return;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1500, height: 1070, deviceScaleFactor: 1, mobile: false });
  await t.go(`${base}/game/bubbles-none.html`);
  console.log(await t.ev(`(async () => { try {
    document.open(); document.write('<body style="margin:0;background:#f7f1e5"></body>'); document.close();
    const { sheet } = await import('/tests/shops/sketch.js'); document.body.append(await sheet('${name}')); return 'ok';
  } catch (e) { return 'ERR ' + e.stack; } })()`));
  await t.sleep(500);
  await t.shot(`tmp-shots/shop-${name}.png`);
}
