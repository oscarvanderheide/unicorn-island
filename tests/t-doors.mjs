// A small child at a door, on a phone: taps on the way out, beside it, just under it and held a little long all take her
// through; a tap on the floor further in does not.   ONLY=land|port node cdp.mjs tests/t-doors.mjs
// SET and DOOR: another one. SPEED=3 goes: the fingers are held in real time.
export default async function (t) {
  const port = process.env.ONLY === 'port',
    [w, h] = port ? [375, 667] : [750, 313],
    set = process.env.SET || 'huis',
    door = process.env.DOOR || 'voordeur';
  await t.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: true });
  const until = async (e, n) => {
    for (let i = 0; i < n * 10; i++) {
      if (await t.ev(e)) return true;
      await t.sleep(100);
    }
    return false;
  };
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=${set}`);
  await until('!!window.__p', 30);
  await t.ev('__p.open()');
  await t.sleep(1500);
  const d = await t.ev(`__p.dbg.doorOf('${set}', '${door}')`);
  console.log(JSON.stringify(d));
  const [ex, ez] = d.edge,
    [dx, dz] = d.dir,
    spot = (on, side) => [ex + dx * on + dz * side, ez + dz * on - dx * side],
    px = async p =>
      t.ev(
        `(() => { const v = __p.dbg.camera.position.clone().set(${p[0]}, ${d.h}, ${p[1]}).project(__p.dbg.camera); return [(v.x + 1) * ${w / 2}, (1 - v.y) * ${h / 2}]; })()`
      );
  let bad = 0;
  // [what, where she starts, where the finger goes, how far beside that on the screen, how long it is held, does she go through]
  for (const [what, from, at, off, ms, out] of [
    ['middle of the mat', [-1.2, 0], [0.1, 0], [0, 0], 40, true],
    ['top edge of the mat', [-0.65, 0], [-0.08, 0], [0, 0], 40, true],
    ['from beside it', [0.05, 2], [0.1, 0.2], [0, 0], 40, true],
    ['25 points beside it', [-1, -1.2], [0.1, d.byTap], [25, 0], 40, true],
    ['25 points under it', [-1, 1], [0.3, 0], [0, 25], 40, true],
    ['held for 0.4 s', [-1.2, 0.8], [0.1, 0], [0, 0], 400, true],
    ['held for 1.5 s', [-1.2, 0.8], [0.1, 0], [0, 0], 1500, true],
    ['the floor before it', [-1.6, 0.8], [-0.9, 0], [0, 0], 40, false],
    ['well beside it', [-1, 0], [0.1, d.byTap + 1.4], [0, 0], 40, false]
  ].filter(q => !process.env.CASE || process.env.CASE.split(',').some(c => q[0].includes(c)))) {
    if (!(await t.ev(`(__p.dbg.set.name === '${set}')`))) {
      await t.ev(`__p.placeAt(${d.stand})`);
      await t.sleep(600);
    }
    await t.ev(`__p.placeAt(${spot(...from)})`);
    // (the camera has settled on her)
    for (let i = 0, was = [0, 0]; i < 30; i++) {
      await t.sleep(400);
      const now = await px(spot(...at));
      if (Math.hypot(now[0] - was[0], now[1] - was[1]) < 1) break;
      was = now;
    }
    const [a, b] = await px(spot(...at)),
      [x, y] = [a + off[0], Math.min(h - 3, b + off[1])],
      mouse = type => t.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
    if (ms === 40 && what[0] === 'm') await t.shot(`tmp-shots/door-${set}-${port ? 'port' : 'land'}.png`);
    const hit = await t.ev(`__p.pick(${x}, ${y})`);
    await mouse('mousePressed');
    await new Promise(r => setTimeout(r, ms));
    await mouse('mouseReleased');
    const gone = await until(`!(__p.dbg.set.name === '${set}')`, out ? 5 : 2.5),
      right = gone === out;
    if (!right) bad++;
    console.log(right ? 'ok  ' : 'FAIL', what, Math.round(x), Math.round(y), gone ? 'out' : 'in', right ? '' : JSON.stringify([hit, await t.ev('__p.info().girl')]));
  }
  console.log(bad ? `FAIL ${bad}` : 'ok all');
}
