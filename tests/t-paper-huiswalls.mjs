// The girls' bedroom (set-huis.js): she walks into the beds and the table from every open side and stops clear of them,
// and only the doormat lets her out. Shots in tmp-shots/huiswalls-*.png.
//   SERVE=8765 PORT=9334 node cdp.mjs tests/t-paper-huiswalls.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765,
    fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test&set=huis`);
  for (let i = 0; i < 30 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  await t.sleep(2500);
  // the room's middle is [-260, 0] (lands.js); a card is about 0.7 wide
  const OX = -260,
    HALF = 0.33;
  const at = () => t.ev('(() => { const i = __p.info(); return [i.x ?? i.girl?.[0], i.z ?? i.girl?.[1]]; })()');
  console.log('info', JSON.stringify(await t.ev('__p.info()')).slice(0, 500));
  // [name, start, key, the thing's box x0 z0 x1 z1]
  const BED = s => [s * 1.45 - 0.8, -1.5, s * 1.45 + 0.8, -0.57],
    TABLE = [2.52, 0.87, 3.18, 1.37];
  for (const [name, x, z, key, box] of [
    ['bed-left-front', -1.45, 0.1, 'w', BED(-1)],
    ['bed-right-front', 1.45, 0.1, 'w', BED(1)],
    ['bed-left-inside', 0, -0.9, 'a', BED(-1)],
    ['bed-right-inside', 0, -0.9, 'd', BED(1)],
    ['bed-right-outside', 2.75, -0.7, 'a', BED(1)],
    ['bed-left-outside', -2.9, -0.9, 'd', BED(-1)],
    ['table-left', 1.6, 1.1, 'd', TABLE],
    ['table-behind', 2.85, 0.3, 's', TABLE]
  ]) {
    await t.ev(`__p.placeAt(${OX + x}, ${z})`);
    await t.sleep(400);
    await t.ev(`__p.keys(['${key}'])`);
    await t.sleep(1500);
    await t.ev('__p.keys([])');
    await t.sleep(300);
    const [gx, gz] = await at(),
      lx = gx - OX;
    const into = lx + HALF > box[0] + 0.04 && lx - HALF < box[2] - 0.04 && gz > box[1] && gz < box[3];
    ok(!into, `${name}: stands at ${lx.toFixed(2)}, ${gz.toFixed(2)}`);
    await t.shot(`tmp-shots/huiswalls-${name}.png`);
  }
  // down off the front of the room: only the mat is the way out
  for (const [x, out] of [
    [-2.8, false],
    [-1.2, false],
    [1.2, false],
    [2.1, false],
    [0, true]
  ]) {
    await t.ev(`__p.placeAt(${OX + x}, 0.9)`);
    await t.sleep(400);
    await t.ev(`__p.keys(['s'])`);
    await t.sleep(1500);
    await t.ev('__p.keys([])');
    await t.sleep(900);
    const [gx, gz] = await at();
    ok((Math.abs(gx - OX) > 5) === out, `down at ${x}: ${out ? 'outside' : 'still in the room'} (${gx.toFixed(2)}, ${gz.toFixed(2)})`);
    if (!out) await t.shot(`tmp-shots/huiswalls-down${x}.png`);
  }
}
