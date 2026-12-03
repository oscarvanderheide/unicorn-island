// Every gift its own answer (gifts.js): grandma's flower in her hair, the pig's boot hat, the lamb's flower, the dog's sock,
// the fisherman's boot, the giant's burp. Shots at 750 x 313 of each, to look for things running into each other.
//   SERVE=8766 node cdp.mjs tests/t-paper-gifts.mjs        ONLY=dorp|wei|reload
export default async function (t) {
  const port = process.env.SERVE || 8765,
    only = process.env.ONLY || '';
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const LAND = { width: 750, height: 313, deviceScaleFactor: 2, mobile: true };
  const until = async (expr, secs) => {
    for (let i = 0; i < secs * 20; i++) {
      if (await t.ev(expr)) return true;
      await t.sleep(50);
    }
    return false;
  };
  const load = async (q = '') => {
    await t.send('Emulation.setDeviceMetricsOverride', LAND);
    await t.go(`http://127.0.0.1:${port}/paper/?test${q}`);
    for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
    await t.sleep(2500);
  };
  const at = name => t.ev(`(f => f && [f.x, f.z])(__p.dbg.figures.find(f => f.name === '${name}'))`);
  const flower = () => t.ev(`import('./cardfield.js').then(m => [...m.HOLDS.keys()])`);
  const near = async (name, dx, dz) => {
    const [x, z] = await at(name);
    await t.ev(`__p.placeAt(${x + dx}, ${z + dz})`);
    await t.sleep(2200);
  };
  if (!only || only === 'dorp') {
    await load('&set=dorp');
    await t.ev(`localStorage.removeItem('eh-paper-save-test')`);
    const kinds = await flower();
    ok(kinds.length > 0, `flowers to give are known (${kinds.slice(0, 6).join(', ')})`);
    // grandma: a flower in her hair
    await near('oma', -1.6, 1.0);
    await t.ev(`__p.gift('oma', 'bloem', { kind: '${kinds[0]}', v: 0 })`);
    await t.sleep(900);
    await t.shot('tmp-shots/gift-oma.png');
    await t.sleep(2500);
    await t.shot('tmp-shots/gift-oma-after.png');
    // the pig: a boot as a hat
    await near('varken', -1.7, 1.2);
    await t.ev(`__p.gift('varken', 'laars')`);
    await t.sleep(1500);
    await t.shot('tmp-shots/gift-pig.png');
    ok((await t.ev(`__p.gear()`)).worn?.varken === 'laars', 'the pig keeps the boot (saved)');
    // the fisherman: a boot thrown back, a fish at once
    await near('visser', 1.8, 1.3);
    await t.ev(`__p.gift('visser', 'laars')`);
    await t.sleep(1300);
    await t.shot('tmp-shots/gift-fisher.png');
    // the dog: a real sock from a tree, picked up and given
    const [hx, hz] = await at('hond');
    await t.ev(`__p.placeAt(${hx + 1.5}, ${hz + 1.0})`);
    await t.sleep(1500);
    await t.ev(`__p.drop('sok')`);
    ok(await until(`__p.fallen().some(o => o.kind === 'sok' && o.mode !== 'fall')`, 6), 'a sock falls from the nearest tree');
    await t.ev(`__p.tap('val-sok')`);
    ok(await until(`__p.fallen().some(o => o.kind === 'sok' && o.mode === 'held')`, 8), 'she picks it up');
    await t.sleep(500);
    await t.ev(`__p.tap('hond')`);
    await t.sleep(1800);
    await t.shot('tmp-shots/gift-dog.png');
    ok((await t.ev(`__p.call ? 1 : 0`)) && (await t.ev(`__p.dbg.figures.find(f => f.name === 'hond').walking`)), 'the dog races round her with the sock');
    await t.sleep(3500);
    await t.shot('tmp-shots/gift-dog-roll.png');
  }
  if (!only || only === 'reload') {
    // a story game (it is saved): the boot given, a reload, and the pig still wears it
    await load('');
    await t.ev(`localStorage.removeItem('eh-paper-save-test')`);
    await load('');
    await t.ev(`__p.quest({ stage: 'baby' })`);
    await near('varken', -1.7, 1.2);
    await t.ev(`__p.gift('varken', 'laars')`);
    await t.sleep(5000);
    await load('');
    await near('varken', -1.7, 1.2);
    await t.sleep(800);
    ok((await t.ev(`__p.gear()`)).worn?.varken === 'laars', 'after a reload the pig still has the boot');
    await t.shot('tmp-shots/gift-pig-reload.png');
  }
  if (!only || only === 'dog') {
    await load('&set=dorp');
    const [hx, hz] = await at('hond');
    await t.ev(`__p.placeAt(${hx + 1.2}, ${hz + 0.8})`);
    await t.sleep(2500);
    await t.ev(`__p.gift('hond', 'sok')`);
    for (const k of [0.4, 1.2, 2.0, 3.0]) {
      await t.sleep(k === 0.4 ? 400 : 800);
      await t.shot(`tmp-shots/gift-dog-${k}.png`);
    }
  }
  if (!only || only === 'wei') {
    await load('&set=wei');
    const kinds = await flower();
    await near('lam', -1.6, 1.0);
    await t.ev(`__p.gift('lam', 'bloem', { kind: '${kinds.includes('tulip') ? 'tulip' : kinds[0]}', v: 0 })`);
    await t.sleep(300);
    await t.shot('tmp-shots/gift-lamb-leap.png');
    await t.sleep(1800);
    await t.shot('tmp-shots/gift-lamb.png');
    await near('reus', 2.5, 3.2);
    await t.ev(`__p.gift('reus', 'broodje')`);
    await t.sleep(1000);
    await t.shot('tmp-shots/gift-giant-chew.png');
    await t.sleep(1050);
    await t.shot('tmp-shots/gift-giant-burp.png');
  }
}
