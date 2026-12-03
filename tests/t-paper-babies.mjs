// Every round its own baby (figures.js COATS, paper.js wearCoat), the babies of rounds gone by in the village's pen (pen.js).
//   SERVE=8766 node cdp.mjs tests/t-paper-babies.mjs        ONLY=pen|coats|round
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
  const fig = name =>
    t.ev(`(f => f && { x: f.x, y: f.y, z: f.z, hop: f.hop, shown: f.g.visible, w: f.w })(__p.dbg.figures.find(f => f.name === '${name}'))`);
  if (!only || only === 'pen') {
    await load('&set=dorp');
    await t.ev(`__p.coat(0, [])`);
    await t.sleep(300);
    ok(!(await fig('veulen0')).shown, 'before any round is over the pen is empty');
    await t.ev(`__p.coat(5, [0, 1, 2, 3, 4])`);
    await t.sleep(500);
    const shown = [];
    for (let i = 0; i < 5; i++) shown.push((await fig('veulen' + i)).shown);
    ok(shown.every(Boolean), 'five babies of rounds gone by stand in the pen');
    await t.ev(`__p.placeAt(1.4, 10.2)`);
    await t.sleep(2500);
    await t.shot('tmp-shots/babies-pen.png');
    const f = await fig('veulen1');
    const [sx, sy] = await t.ev(`__p.point(${f.x}, ${f.y + 0.45}, ${f.z})`);
    await t.click(sx, sy);
    await t.sleep(120);
    ok((await fig('veulen1')).hop > 0, 'a tap on one: she hops');
    await t.sleep(500);
    await t.shot('tmp-shots/babies-pen-hello.png');
    ok(await until(`__p.dbg.figures.find(f => f.name === 'veulen4').hop > 0`, 3), 'and the others answer one by one');
    await t.sleep(1500);
    await t.ev(`__p.placeAt(6.2, 10.6)`);
    await t.sleep(2500);
    await t.shot('tmp-shots/babies-pen-front.png');
  }
  if (!only || only === 'coats') {
    await load('&set=wei');
    for (const n of [0, 1, 2, 3, 4, 5]) {
      await t.ev(`__p.coat(${n})`);
      await t.sleep(900);
      await t.shot(`tmp-shots/babies-coat${n}.png`);
    }
    ok((await fig('unicorn')).w === 220, 'her baby is still the baby');
  }
  if (!only || only === 'round') {
    await load();
    await t.ev(`__p.storyPoint('The flight home, and the dream again')`);
    await t.sleep(2500);
    for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
    await t.ev(`__p.coat(2, [0, 1])`);
    ok(await until(`__p.quest().stage === 'dream'`, 60), 'home, and the dream again');
    const c = await t.ev(`__p.coat()`);
    ok(c.coat === 3 && c.herd.join() === '0,1,2', `her baby went to the pen and the next egg is another baby (${JSON.stringify(c)})`);
    await t.sleep(1500);
    await t.shot('tmp-shots/babies-bed.png');
    ok(await until(`__p.quest().stage === 'zoek'`, 40), 'morning: a new round');
    await t.ev(`__p.placeAt(1.4, 10.2)`);
    await t.sleep(2500);
    await t.shot('tmp-shots/babies-pen-after.png');
    ok((await fig('veulen2')).shown && !(await fig('veulen3')).shown, 'three in the pen now');
  }
}
