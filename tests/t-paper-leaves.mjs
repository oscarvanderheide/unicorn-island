// The forest's leaf piles (leafpile.js): she walks through each one, the leaves fly up, come down and lie where they fell.
// SERVE=<port> PORT=<cdp> node cdp.mjs tests/t-paper-leaves.mjs
import assert from 'node:assert/strict';

export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go('http://127.0.0.1:' + (process.env.SERVE || 8765) + '/game/?set=bos&test&v=' + Date.now());
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1500);
  const st = () => t.ev("__p.toy('bladeren')");
  const s0 = await st();
  for (const [i, [px, pz]] of s0.piles.entries()) {
    // (from the north: at the forest's entrance the bridge head lies west of one pile and the shore south of both)
    await t.ev(`__p.placeAt(${px + 0.1}, ${pz - 1.7})`);
    await t.sleep(2500);
    await t.shot(`tmp-shots/leaves-${i}-before.png`);
    const before = await st();
    // a tap on the ground just past the pile: she walks straight through it
    await t.ev(`__p.walkTo(${px + 0.1}, ${pz + 0.6})`);
    let flying = 0;
    for (let k = 0; k < 30 && !flying; k++) {
      await t.sleep(100);
      flying = (await st()).flying;
    }
    await t.sleep(250);
    await t.shot(`tmp-shots/leaves-${i}-burst.png`);
    const mid = await st();
    console.log('pile', i, 'flying', mid.flying, 'kicks', mid.kicks - before.kicks);
    assert(mid.kicks > before.kicks + 10, 'pile ' + i + ' kicked');
    await t.sleep(9000);
    const after = await st();
    await t.shot(`tmp-shots/leaves-${i}-after.png`);
    console.log('pile', i, 'still flying', after.flying, 'mounds', after.left);
    if (after.flying) console.log('NOT DOWN', after.flying); else console.log( 'pile ' + i + ' leaves came down');
  }
}
