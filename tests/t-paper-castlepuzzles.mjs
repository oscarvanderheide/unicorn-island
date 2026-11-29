// The castle stair's second and third puzzle rooms (set-kasteelpuzzel.js): node cdp.mjs tests/t-paper-castlepuzzles.mjs (SERVE=port of a server in this folder)
//   2 the story: three picture blocks mixed up; a tap lifts one, a tap on another swaps them; egg, crack, baby in order gives the key
//   3 the steps: the key on a high shelf over a toy chest; the footstool pushed (a tap, and walking into it) against the chest is a step up
export default async function (t) {
  const port = process.env.SERVE || 8765, fs = await import('node:fs'); fs.mkdirSync('tmp-shots', { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const LAND = { width: 750, height: 313, deviceScaleFactor: 2, mobile: true };
  const until = async (expr, secs) => { for (let i = 0; i < secs * 20; i++) { const v = await t.ev(expr); if (typeof v === 'string' && v.startsWith('ERR')) { console.log('FAIL the page threw: ' + v); return false; } if (v) return true; await t.sleep(50); } return false; };
  const open = async q => { await t.send('Emulation.setDeviceMetricsOverride', LAND); await t.go(`http://127.0.0.1:${port}/paper/?new&set=${q}`); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500); await t.sleep(1500); };
  const tapSpot = async n => { const [x, y] = await t.ev(`__p.screen('${n}')`); await t.click(x, y); };
  const only = process.env.ONLY || '';

  if (!only || only === 'story') {
    await open('kasteelpuzzel2'); const st = () => t.ev(`__p.toy('puzzel2')`);
    ok(JSON.stringify((await st()).order) === '[2,0,1]', 'the story blocks start mixed up: the baby, the egg, the crack'); await t.shot('tmp-shots/z-puzzel2-a-land.png');
    await tapSpot('plaats0'); ok(await until(`__p.toy('puzzel2').sel === 2`, 6), 'a tap on the baby block: she walks to it and it lifts'); await t.sleep(300); await t.shot('tmp-shots/z-puzzel2-b-land.png');
    await tapSpot('plaats1'); ok(await until(`JSON.stringify(__p.toy('puzzel2').order) === '[0,2,1]'`, 6), 'a tap on the egg block: the two swap places'); await t.sleep(900);
    ok(!(await st()).key, 'not in order yet: no key');
    await tapSpot('plaats1'); ok(await until(`__p.toy('puzzel2').sel === 2`, 6), 'the baby lifted again'); await tapSpot('plaats2'); ok(await until(`__p.toy('puzzel2').solved`, 6), 'swapped with the crack: egg, crack, baby, the story is right');
    await t.sleep(1500); await t.shot('tmp-shots/z-puzzel2-c-land.png'); ok(await until(`__p.toy('puzzel2').key`, 9), 'the story plays and the key comes out to her'); await t.shot('tmp-shots/z-puzzel2-d-land.png');
  }

  if (!only || only === 'steps') {
    await open('kasteelpuzzel3'); const st = () => t.ev(`__p.toy('puzzel3')`), pl = await t.ev(`__p.places('kasteelpuzzel3')`), ox = pl.start[0], oz = pl.start[1] - .85, TX = .2;
    await t.shot('tmp-shots/z-puzzel3-a-land.png');
    // the chest is too high to climb from the floor
    await t.ev(`__p.placeAt(${ox + TX}, ${oz + .2})`); await t.sleep(600); await t.ev(`__p.keys(['w'])`); await t.sleep(1500); await t.ev(`__p.keys([])`);
    ok((await t.ev('__p.info()')).girl[2] < .1, 'walking at the toy chest: it is too high to step onto');
    await tapSpot('sleutel'); await t.sleep(2600); ok(!(await st()).key, 'a tap on the key from the floor: on tiptoe, but it is too high'); await t.shot('tmp-shots/z-puzzel3-b-land.png');
    // a tap on the stool from its left: she steps round and pushes it right
    await t.ev(`__p.placeAt(${ox - 2.55}, ${oz + .3})`); await t.sleep(700); const s0 = (await st()).stool; await tapSpot('krukje');
    ok(await until(`__p.toy('puzzel3').stool[0] > ${s0[0] + .4}`, 6), 'a tap on the footstool: she pushes it away from her'); await t.sleep(600);
    // walking into it: right until it is lined up with the chest, then up against it
    { const s1 = (await st()).stool; await t.ev(`__p.placeAt(${ox + s1[0] - .7}, ${oz + s1[1]})`); await t.sleep(500); await t.ev(`__p.keys(['d'])`); ok(await until(`__p.toy('puzzel3').stool[0] > ${TX - .15}`, 8), 'walking into it: it slides the way she walks'); await t.ev(`__p.keys([])`); }
    { const s2 = (await st()).stool; await t.ev(`__p.placeAt(${ox + s2[0]}, ${oz + s2[1] + .75})`); await t.sleep(500); await t.ev(`__p.keys(['w'])`); ok(await until(`__p.toy('puzzel3').docked`, 8), 'pushed up against the chest: it clicks into place as a step'); await t.ev(`__p.keys([])`); }
    await t.sleep(600); await t.shot('tmp-shots/z-puzzel3-c-land.png');
    await tapSpot('sleutel'); ok(await until(`__p.toy('puzzel3').onTop`, 8), 'a tap on the key: up the stool and onto the chest'); await t.shot('tmp-shots/z-puzzel3-d-land.png');
    ok(await until(`__p.toy('puzzel3').key`, 8), 'from the top of the chest she reaches the key'); await t.sleep(500); await t.shot('tmp-shots/z-puzzel3-e-land.png');
  }
}
