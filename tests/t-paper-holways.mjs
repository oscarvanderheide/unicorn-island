// The egg's cave (set-hol.js): through its rooms and out again with taps alone, at 750 x 313 (Oscar, 2026-12-20:
// "changing rooms and walking out of the cave is kinda tricky for my kids on phone"). With every gate open, a tap on an
// open gate walks her through it into the next room and the camera goes with her; a tap on the daylight at the way out
// takes her out into the forest. Shots of every room and of the nest.
//   SERVE=<port> PORT=<cdp> node cdp.mjs tests/t-paper-holways.mjs
import assert from 'node:assert/strict';

export default async function (t) {
  const port = process.env.SERVE || 8765;
  const until = async (expr, secs) => {
    for (let k = 0; k < secs * 5; k++) {
      if (await t.ev(expr)) return true;
      await t.sleep(200);
    }
    return false;
  };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test`);
  await until('!!window.__p', 20);
  await t.ev(`__p.storyPoint('The forest awake: to the cave')`);
  await t.sleep(1500);
  await until('!!window.__p', 20);
  await t.sleep(2500);
  const bos = await t.ev(`__p.places('bos')`);
  await t.ev(`__p.placeAt(${bos.grot[0]}, ${bos.grot[1] + 0.9})`);
  await t.sleep(2400);
  await t.ev(`__p.walkTo(${bos.grot[0]}, ${bos.grot[1] - 0.7})`);
  assert(await until(`__p.info().set === 'hol'`, 6), 'into the cave by its mouth');
  await t.sleep(1500);
  await t.shot('tmp-shots/holways-0-in.png');
  await t.ev(`__p.toyDo('hol', 'openGate')`);
  const pl = await t.ev(`__p.places('hol')`),
    ox = pl.start[0] + 14.2,
    GX = [-8.2, 0, 8.2].map(x => x + ox);
  const room = async () => {
    const x = (await t.ev('__p.info()')).girl[0];
    return GX.filter(g => x > g).length;
  };
  const tapSpot = async n => {
    const [x, y] = await t.ev(`__p.screen('${n}')`);
    await t.click(x, y);
  };
  // (on the light in gate i's gap, a little on her side of it: the gate itself is at the picture's edge)
  const tapGate = async i => {
    const g = (await t.ev('__p.info()')).girl,
      side = g[0] < GX[i] ? -1 : 1,
      [x, y] = await t.ev(`__p.point(${GX[i] + side * 0.7}, 0.1, ${pl.start[1] - 1.5 + 0.3})`);
    await t.click(x, y);
  };
  await t.sleep(1200);
  for (const i of [0, 1, 2]) {
    await tapGate(i);
    assert(await until(`__p.info().girl[0] > ${GX[i] + 1.2}`, 10), `a tap on gate ${i}: she walks through it`);
    await t.sleep(1800);
    assert.equal(await room(), i + 1);
    await t.shot(`tmp-shots/holways-room${i + 2}.png`);
  }
  // back, room by room
  for (const i of [2, 1, 0]) {
    await tapGate(i);
    assert(await until(`__p.info().girl[0] < ${GX[i] - 1.2}`, 10), `back through gate ${i}`);
    await t.sleep(1800);
  }
  assert.equal(await room(), 0);
  await t.shot('tmp-shots/holways-back.png');
  await tapSpot('uit');
  assert(await until(`__p.info().set === 'bos'`, 10), 'a tap on the daylight: out into the forest');
  await t.sleep(1500);
  await t.shot('tmp-shots/holways-out.png');
}
