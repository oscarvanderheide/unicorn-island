// The traffic island (Oscar, 2026-12-05): drive her car round, wait at the lights and the train, ride the boards.
//   SERVE=8828 PORT=9428 node cdp.mjs tests/t-paper-verkeer.mjs      ONLY=look|drive|board|wait
export default async function (t) {
  const port = process.env.SERVE || 8765,
    only = process.env.ONLY || '',
    fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (cond, secs) => {
    for (let i = 0; i < secs * 5; i++) {
      if (await t.ev(cond)) return true;
      await t.sleep(200);
    }
    return false;
  };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/paper/?set=verkeer&test`);
  for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  await t.sleep(3000);
  const P = await t.ev(`__p.places('verkeer')`);
  const errs = await t.ev(`(window.__errors || []).slice(0, 5)`);
  if (errs && errs.length) console.log('     errors:', JSON.stringify(errs));
  if (!only || only === 'look') {
    for (const k of ['start', 'kruispunt', 'straat', 'achter', 'station', 'vijver', 'noord', 'oost', 'west']) {
      await t.ev(`__p.placeAt(${P[k].join(',')})`);
      await t.sleep(1800);
      await t.shot(`tmp-shots/verkeer-place-${k}.png`);
    }
  }
  if (!only || only === 'drive') {
    await t.ev(`__p.placeAt(${P.start.join(',')})`);
    await t.sleep(1200);
    await t.ev(`__p.tap('auto')`);
    ok(await until(`__p.toy('auto').mode === 'drive'`, 12), 'a tap on her car: she gets in and drives');
    await t.shot('tmp-shots/verkeer-drive-01-in.png');
    // a tap on the far east of the main street: the car drives there by the roads
    await t.ev(`__p.toyDo('auto', 'east')`);
    for (let i = 0; i < 14; i++) {
      await t.sleep(2000);
      const s = await t.ev(`__p.toy('auto')`);
      console.log('     ', s.seg, s.from, '->', s.to, 'v', s.v.toFixed(2), 'waiting', s.waiting, 'route', s.route);
      if (i % 3 === 1) await t.shot(`tmp-shots/verkeer-drive-${String(i).padStart(2, '0')}.png`);
      if (!s.route && s.v < 0.05 && i > 2) break;
    }
    const s = await t.ev(`__p.toy('auto')`);
    ok(Math.hypot(s.x - (P.oost[0] - 5.3), s.z - P.oost[1] - 0.5) < 3, 'got there: ' + s.x.toFixed(1) + ', ' + s.z.toFixed(1));
    // out
    await t.ev(`__p.toyDo('auto', 'out')`);
    ok(await until(`!__p.toy('auto').playing`, 10), 'a tap on her: she parks and gets out (' + JSON.stringify(await t.ev(`__p.toy('auto').mode`)) + ')');
    await t.shot('tmp-shots/verkeer-drive-out.png');
  }
  const key = async (k, code, down) =>
    t.send('Input.dispatchKeyEvent', { type: down ? 'keyDown' : 'keyUp', key: k, code: k, windowsVirtualKeyCode: code });
  // every part starts with her car parked at its spot by the landing (an earlier part may have left it anywhere)
  const fresh = async () => {
    await t.ev(`__p.placeAt(${P.start.join(',')})`);
    await t.ev(`__p.toyDo('auto', 'back')`);
  };
  if (!only || only === 'tap') {
    // with real taps on the screen, at his phone's size: on the car, on a road, on her
    await fresh();
    await t.sleep(1500);
    let a = await t.ev(`__p.toy('auto')`);
    await t.click(a.scr[0], a.scr[1]);
    ok(await until(`__p.toy('auto').mode === 'drive'`, 12), 'a real tap on her car: in she gets');
    await t.sleep(800);
    a = await t.ev(`__p.toy('auto')`);
    await t.click(a.road[0], a.road[1]);
    await t.sleep(600);
    ok((await t.ev(`__p.toy('auto')`)).route, 'a real tap on the main street: a way there');
    for (let i = 0; i < 12 && (await t.ev(`__p.toy('auto').route`)); i++) await t.sleep(1500);
    a = await t.ev(`__p.toy('auto')`);
    ok(Math.hypot(a.x - (P.straat[0]), a.z - (P.straat[1] - 1.6)) < 4, 'drove there: ' + a.x.toFixed(1) + ', ' + a.z.toFixed(1));
    await t.shot('tmp-shots/verkeer-tap-there.png');
    a = await t.ev(`__p.toy('auto')`);
    await t.click(a.scr[0], a.scr[1] - 18);
    ok(await until(`__p.toy('auto').mode === null`, 10), 'a real tap on her: out (' + (await t.ev(`__p.toy('auto').mode`)) + ')');
  }
  if (!only || only === 'north') {
    await fresh();
    await t.sleep(1200);
    if ((await t.ev(`__p.toy('auto').mode`)) === null) await t.ev(`__p.tap('auto')`);
    ok(await until(`__p.toy('auto').mode === 'drive'`, 14), 'in for the north road');
    await t.ev(`__p.toyDo('auto', 'north')`);
    for (let i = 0; i < 16 && (await t.ev(`__p.toy('auto').route`)); i++) {
      await t.sleep(1500);
      if (i % 4 === 3) await t.shot(`tmp-shots/verkeer-north-${i}.png`);
    }
    await t.shot('tmp-shots/verkeer-north-there.png');
    await t.ev(`__p.toyDo('auto', 'out')`);
    await until(`__p.toy('auto').mode === null`, 10);
  }
  if (!only || only === 'garage') {
    // a tap on the garage from her car: there by the roads, onto the lay-by, the pump, the wash, out onto the road again
    await fresh();
    await t.sleep(1000);
    await t.ev(`__p.tap('auto')`);
    ok(await until(`__p.toy('auto').mode === 'drive'`, 14), 'in for the garage');
    await t.ev(`__p.toyDo('auto', 'garage')`);
    ok(await until(`__p.toy('auto').gmode === 'pump'`, 60), 'at the pump');
    await t.sleep(600);
    await t.shot('tmp-shots/verkeer-garage-1-out.png');
    await t.sleep(2200);
    await t.shot('tmp-shots/verkeer-garage-2-fill.png');
    ok(await until(`__p.toy('auto').gmode === 'wash'`, 20), 'on to the wash (filled ' + (await t.ev(`__p.toy('auto').fills`)) + ')');
    for (const [k, w] of [['3-foam', 2400], ['4-foamed', 2200], ['5-water', 2400], ['6-dry', 4000], ['7-dry2', 1600]]) {
      await t.sleep(w);
      await t.shot(`tmp-shots/verkeer-garage-${k}.png`);
    }
    ok(await until(`__p.toy('auto').gmode === 'shine'`, 10), 'washed');
    await t.sleep(900);
    await t.shot('tmp-shots/verkeer-garage-8-shine.png');
    ok(await until(`__p.toy('auto').gmode === null`, 30), 'out onto the road again');
    const a = await t.ev(`__p.toy('auto')`);
    ok(a.mode === 'drive' && a.lat < 0.3 && a.fills === 1 && a.washes === 1, 'driving on: ' + JSON.stringify([a.mode, a.lat, a.fills, a.washes]));
    await t.sleep(1500);
    await t.shot('tmp-shots/verkeer-garage-9-on.png');
    await t.ev(`__p.toyDo('auto', 'out')`);
    await until(`__p.toy('auto').mode === null`, 12);
    await t.ev(`__p.placeAt(${P.garage.join(',')})`);
    await t.sleep(2000);
    await t.shot('tmp-shots/verkeer-garage-foot.png');
  }
  if (!only || only === 'gtap') {
    // real taps from her car: on the pump (there, and in), then on the south road beside the lay-by (only a way there)
    await fresh();
    await t.sleep(1000);
    await t.ev(`__p.tap('auto')`);
    ok(await until(`__p.toy('auto').mode === 'drive'`, 14), 'in, for real taps on the garage');
    await t.ev(`__p.toyDo('auto', 'south')`);
    await until(`!__p.toy('auto').route`, 60);
    await t.sleep(1500);
    let a = await t.ev(`__p.toy('auto')`);
    await t.shot('tmp-shots/verkeer-gtap-0.png');
    const seen = p => !!p && p[0] > 20 && p[0] < 730 && p[1] > 20 && p[1] < 300;
    ok(seen(a.pump), 'the pump on the screen: ' + JSON.stringify(a.pump));
    if (a.pump) await t.click(a.pump[0], a.pump[1]);
    ok(await until(`__p.toy('auto').gmode === 'pump'`, 40), 'a real tap on the pump: there, and in');
    ok(await until(`__p.toy('auto').gmode === null`, 60), 'and out again');
    await t.sleep(1000);
    a = await t.ev(`__p.toy('auto')`);
    await t.shot('tmp-shots/verkeer-gtap-1.png');
    ok(seen(a.layRoad), 'the road beside the wash on the screen: ' + JSON.stringify(a.layRoad));
    if (a.layRoad) await t.click(a.layRoad[0], a.layRoad[1]);
    await t.sleep(600);
    a = await t.ev(`__p.toy('auto')`);
    ok(a.route && !a.gwant && !a.gmode, 'a real tap on the road beside it: a way there, not the garage (' + [a.route, a.gwant, a.gmode] + ')');
    let into = false;
    for (let i = 0; i < 60 && (await t.ev(`__p.toy('auto').route`)); i++) {
      await t.sleep(500);
      if (await t.ev(`__p.toy('auto').gmode`)) into = true;
    }
    ok(!into, 'drove there without turning in');
    await t.shot('tmp-shots/verkeer-gtap-2.png');
    await t.ev(`__p.toyDo('auto', 'out')`);
    await until(`__p.toy('auto').mode === null`, 12);
  }
  if (!only || only === 'gfoot') {
    // on foot right by the pump and the wash frame: is she seen, does anything run into her
    for (const k of ['pomp', 'wasstraat']) {
      await t.ev(`__p.placeAt(${P[k].join(',')})`);
      await t.sleep(2500);
      await t.shot(`tmp-shots/verkeer-foot-${k}.png`);
    }
  }
  if (!only || only === 'ride') {
    // a tap on the coach: to the platform, in when it stands there, once round the town, off at the station
    await t.ev(`__p.placeAt(${P.station.join(',')})`);
    await t.sleep(1200);
    await t.ev(`__p.tap('koets')`);
    if (await until(`__p.toy('trein').rmode === 'wait'`, 30)) {
      await until(`__p.toy('trein').sis === 'wait'`, 6);
      await t.shot('tmp-shots/verkeer-ride-wait.png');
      if (await until(`__p.toy('trein').rmode === 'in'`, 40)) await t.shot('tmp-shots/verkeer-ride-arrive.png');
    }
    ok(await until(`__p.toy('trein').rmode === 'ride'`, 60), 'in the coach');
    ok(await until(`__p.toy('trein').sis === 'ride'`, 5), 'her sister beside her');
    const r0 = await t.ev(`__p.toy('trein')`);
    await t.shot('tmp-shots/verkeer-ride-0-in.png');
    for (let i = 1; i <= 6; i++) {
      await t.sleep(2600);
      await t.shot(`tmp-shots/verkeer-ride-${i}.png`);
    }
    ok(await until(`__p.toy('trein').rounds >= 1`, 40), 'once round the town (' + r0.trips + ' trip)');
    await t.ev(`__p.toyDo('trein', 'off')`);
    ok(await until(`__p.toy('trein').rmode === null`, 60), 'off at the station');
    const r = await t.ev(`__p.toy('trein')`);
    ok(Math.hypot(r.girlAt[0] - P.station[0], r.girlAt[1] - P.station[1]) < 1.6, 'on the platform: ' + r.girlAt.map(v => v.toFixed(1)));
    ok(!r.sis, 'her sister off too (' + r.sis + ')');
    await t.sleep(800);
    await t.shot('tmp-shots/verkeer-ride-off.png');
  }
  if (!only || only === 'stick') {
    await fresh();
    await t.sleep(1200);
    if ((await t.ev(`__p.toy('auto').mode`)) === null) await t.ev(`__p.tap('auto')`);
    ok(await until(`__p.toy('auto').mode === 'drive'`, 14), 'in again');
    await key('ArrowUp', 38, true);
    let sawNorth = false;
    for (let i = 0; i < 16; i++) {
      await t.sleep(500);
      const a = await t.ev(`__p.toy('auto')`);
      if (a.to === 'C' || a.to === 'D') sawNorth = true;
    }
    await key('ArrowUp', 38, false);
    ok(sawNorth, 'holding up: at the junction she turns north (' + JSON.stringify(await t.ev(`__p.toy('auto').to`)) + ')');
    await t.shot('tmp-shots/verkeer-stick-up.png');
    await t.sleep(1500);
    // (the down arrow is 'off the toy' in this game, as on the boat: turning round is the stick's, or a tap behind her)
    const before = await t.ev(`__p.toy('auto')`);
    await t.ev(`__p.toyDo('auto', 'home')`);
    await t.sleep(100);
    let turned = false;
    for (let i = 0; i < 20 && !turned; i++) {
      await t.sleep(300);
      const a = await t.ev(`__p.toy('auto')`);
      if (a.seg === 'turn' || (a.seg === 'lane' && a.to !== before.to)) turned = true;
    }
    ok(turned, 'a tap on the road behind her: she turns round (' + before.to + ')');
    await t.shot('tmp-shots/verkeer-stick-back.png');
    await t.ev(`__p.toyDo('auto', 'out')`);
    await until(`__p.toy('auto').mode === null`, 10);
  }
  if (only === 'soak') {
    // three minutes of traffic with her on the lawn in the north-west: nobody ever stuck for good
    await t.ev(`__p.placeAt(-46, 57.6)`);
    let last = await t.ev(`__p.toy('verkeer').cars`);
    let stuck = 0;
    for (let k = 0; k < 6; k++) {
      await t.sleep(30000);
      const now = await t.ev(`__p.toy('verkeer').cars`);
      const still = now.filter((c, i) => c.name !== 'auto' && c.dist - last[i].dist < 3);
      console.log('     ' + (k + 1) * 30 + ' s: ' + now.map((c, i) => c.name + ' ' + (c.dist - last[i].dist).toFixed(0)).join(', '));
      stuck += still.length;
      last = now;
    }
    ok(!stuck, 'everybody kept going (' + stuck + ' stuck stretches)');
  }
  if (!only || only === 'wait') {
    for (let i = 0; i < 6; i++) {
      await t.sleep(3000);
      const v = await t.ev(`__p.toy('verkeer')`);
      const tr = await t.ev(`__p.toy('trein')`);
      console.log('     ', v.cars.map(c => c.name + ':' + c.v.toFixed(1) + (c.waiting ? '(' + c.waiting + ')' : '')).join(' '), 'train shut', tr.shut.join(','));
    }
    const tr = await t.ev(`__p.toy('trein')`);
    await t.ev(`__p.placeAt(${tr.crossings[0][0] - 1.5}, ${tr.crossings[0][1] + 3})`);
    await t.sleep(8000);
    await t.shot('tmp-shots/verkeer-crossing.png');
  }
  if (!only || only === 'board') {
    await t.ev(`__p.placeAt(${P.rek.join(',')})`);
    await t.sleep(1200);
    await t.ev(`__p.tap('step')`);
    await t.sleep(3000);
    ok((await t.ev(`__p.toy('verkeer').riding`)) === 'step', 'on the scooter');
    await t.shot('tmp-shots/verkeer-board.png');
    // her sister comes running and takes the skateboard
    ok(await until(`__p.toy('verkeer').sisBoard === 'ride'`, 15), 'her sister on the skateboard');
    await t.shot('tmp-shots/verkeer-board-sis.png');
    // ride east along the bike path with the arrow key held, then off
    await t.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 });
    await t.sleep(2500);
    await t.shot('tmp-shots/verkeer-board-ride.png');
    await t.sleep(1500);
    await t.shot('tmp-shots/verkeer-board-ride2.png');
    await t.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 });
    const g0 = await t.ev(`__p.info().girl`),
      v0 = await t.ev(`__p.toy('verkeer')`);
    ok(g0[0] > P.rek[0] + 4, 'rode east: ' + g0[0].toFixed(1));
    const zd = Math.hypot(v0.zus[0] - g0[0], v0.zus[1] - g0[1]);
    ok(v0.sisBoard === 'ride' && zd > 1.6 && zd < 3.6, 'her sister behind her: ' + zd.toFixed(1));
    await t.sleep(1500);
    await t.ev(`__p.toyDo('verkeer', 'off')`);
    ok(await until(`!__p.toy('verkeer').riding`, 5), 'off the scooter');
    await t.sleep(600);
    await t.shot('tmp-shots/verkeer-board-off.png');
    ok(await until(`!__p.toy('verkeer').sisBoard`, 10), 'her sister off too, and home');
    await t.sleep(1500);
    await t.shot('tmp-shots/verkeer-board-home.png');
  }
}
