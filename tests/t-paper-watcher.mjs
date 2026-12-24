// The birdwatcher hiding on every island (watcher.js): a spot clear of everything, a shot of him hiding and one after a tap.
//   SERVE=8766 node cdp.mjs tests/t-paper-watcher.mjs        SETS=dorp,bos
export default async function (t) {
  const port = process.env.SERVE || 8765;
  const sets = (process.env.SETS || 'dorp,bos,wei,strand,regenboog,kasteel,sneeuw').split(',');
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  for (const s of sets) {
    await t.go(`http://127.0.0.1:${port}/game/?test&set=${s}`);
    for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
    await t.sleep(2500);
    const w = await t.ev(`__p.watcher('${s}')`);
    if (!w) {
      ok(false, `${s}: no birdwatcher`);
      continue;
    }
    const [x, z] = w.at;
    // what stands near him: other figures, the island's trees
    const near = await t.ev(`__p.dbg.figures.filter(f => f.g.visible && !/vogelaar|^munt|^kolf|^rozenstruik$|^girl$|^unicorn$|^zus/.test(f.name) && Math.hypot(f.x - ${x}, f.z - ${z}) < 1.6).map(f => f.name + ' ' + Math.hypot(f.x - ${x}, f.z - ${z}).toFixed(1))`);
    const edge = await t.ev(`[[1.3,0],[-1.3,0],[0,1.3],[0,-1.3]].filter(([a, b]) => __p.ground(${x} + a, ${z} + b) == null).length`);
    ok(!near.length, `${s}: nobody within 1.6 of him ${near.join(', ')}`);
    ok(!edge, `${s}: ground all round him (${edge} sides without)`);
    await t.ev(`__p.placeAt(${x - 1.6}, ${z + 1.9})`);
    await t.sleep(2600);
    await t.shot(`tmp-shots/watch-${s}.png`);
    await t.ev(`__p.tap('vogelaar-${s}')`);
    await t.sleep(1100);
    await t.shot(`tmp-shots/watch-${s}-tap.png`);
    ok((await t.ev(`__p.watcher('${s}')`)).found === 1, `${s}: a tap reaches him`);
    if (s !== 'dorp') continue;
    // one man: while he is out of a tree, his hiding place stands empty
    await t.ev(`__p.drop('vogelaar')`);
    await t.sleep(1500);
    const out = await t.ev(`__p.fallen().some(o => o.kind === 'vogelaar')`);
    ok(out && !(await t.ev(`__p.watcher('${s}')`)).shown, `${s}: out of a tree, not in his hiding place as well`);
    for (let i = 0; i < 30 && (await t.ev(`__p.fallen().some(o => o.kind === 'vogelaar')`)); i++) await t.sleep(500);
    await t.sleep(300);
    ok((await t.ev(`__p.watcher('${s}')`)).shown, `${s}: gone off, and back in his hiding place`);
  }
}
