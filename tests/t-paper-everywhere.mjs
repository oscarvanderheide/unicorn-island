// The play table on every island (play-table.js): an animal of each lifted onto her head, a flower of each carried.
// SERVE=<port> PORT=<cdp> node cdp.mjs tests/t-paper-everywhere.mjs   (ONLY=strand to do one island)
import assert from 'node:assert/strict';

const PETS = { strand: 'schildpad', regenboog: 'flamingo', kasteel: 'pauw', sneeuw: null };
const FLOWERS = { regenboog: 'pompom', kasteel: 'rose' };

export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  const touch = (type, p) => t.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1] }] : [] });
  const table = () => t.ev("__p.toy('playTable')");
  const only = process.env.ONLY;
  // a clean table to start from; after that each island's animal goes on top of what rides on her head already
  await t.go('http://127.0.0.1:' + (process.env.SERVE || 8765) + '/paper/?set=dorp&test');
  await t.ev('localStorage.clear()');
  for (const set of Object.keys(PETS)) {
    if (only && only !== set) continue;
    await t.go('http://127.0.0.1:' + (process.env.SERVE || 8765) + '/paper/?set=' + set + '&test&v=' + Date.now());
    for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
    await t.sleep(1500);
    const name = PETS[set] || (await t.ev("__p.dbg.figures.find(f=>f.name.startsWith('pinguin') && f.name!=='pinguinkuiken' && f.g.visible)?.name"));
    const pet = `__p.dbg.figures.find(f=>f.name==='${name}')`;
    assert(await t.ev(`!!${pet}`), set + ': ' + name + ' exists');
    await t.ev(`{const f=${pet}; __p.placeAt(f.x-1.2,f.z+1.3)}`);
    await t.sleep(2500);
    const p = await t.ev(`((f)=>__p.point(f.x,f.g.position.y+f.H*.45,f.z))(${pet})`);
    await touch('touchStart', p);
    await t.sleep(400);
    const head = await t.ev("((f)=>__p.point(f.x,f.g.position.y+f.H*.9,f.z))(__p.dbg.figures.find(f=>f.name==='girl'))");
    for (let k = 1; k <= 6; k++) {
      await touch('touchMove', [p[0] + ((head[0] - p[0]) * k) / 6, p[1] + ((head[1] - p[1]) * k) / 6]);
      await t.sleep(60);
    }
    await t.sleep(900);
    await touch('touchEnd');
    await t.sleep(900);
    const att = (await table()).attached;
    await t.shot('tmp-shots/everywhere-' + set + '.png');
    // on her head, or on top of what already rides there (the save keeps what the last island put there)
    const seat = att.find(([n]) => n === name)?.[1];
    assert(seat === 'head' || seat?.startsWith('hat'), set + ': ' + name + ' on her head, got ' + JSON.stringify(att));
    console.log('ok   ' + set + ': ' + name + ' on ' + seat);
    // walk a little: it comes along
    await t.key('ArrowLeft', 700);
    await t.sleep(600);
    assert(await t.ev(`((f,g)=>Math.hypot(f.x-g[0],f.z-g[1])<0.6)(${pet},__p.info().girl)`), set + ': rides along');
    const kind = FLOWERS[set];
    if (kind) {
      let at = null;
      for (let y = 300; y > 60 && !at; y -= 8)
        for (let x = 20; x < 740 && !at; x += 8)
          if (await t.ev(`((h,g)=>h?.card==='${kind}' && Math.hypot(h.at[0]-g[0],h.at[2]-g[1])<5)(__p.pick(${x},${y}),__p.info().girl)`))
            at = [x, y];
      if (!at) {
        console.log('--   ' + set + ': no ' + kind + ' on screen here, flower not tried');
        continue;
      }
      const before = (await table()).items.length;
      await touch('touchStart', at);
      await t.sleep(400);
      const to = [at[0] + 60, at[1] + 30];
      for (let k = 1; k <= 5; k++) {
        await touch('touchMove', [at[0] + (60 * k) / 5, at[1] + (30 * k) / 5]);
        await t.sleep(60);
      }
      await touch('touchEnd');
      await t.sleep(800);
      const after = await table();
      if (after.items.length <= before) console.log('flower at', at, JSON.stringify(await t.ev(`__p.pick(${at})`)), JSON.stringify(after));
      await t.shot('tmp-shots/everywhere-' + set + '-flower.png');
      assert(after.items.length > before, set + ': the ' + kind + ' was carried and set down (' + before + ' -> ' + after.items.length + ')');
      console.log('ok   ' + set + ': ' + kind + ' carried to ' + to);
    }
  }
  assert.deepEqual(t.logs.filter(l => l.startsWith('EXC')), []);
}
