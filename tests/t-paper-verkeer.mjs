// The traffic island (Oscar, 2026-12-05): drive her car round freely, wait at the lights and the train, ride the boards.
//   SERVE=8828 PORT=9428 node cdp.mjs tests/t-paper-verkeer.mjs      ONLY=look|drive|seat|zebra|wall|light|rails|tap|lay|outroad|outnear|gfar|garage|gtap|gfoot|ride|wait|board|soak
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
  const key = async (k, code, down) =>
    t.send('Input.dispatchKeyEvent', { type: down ? 'keyDown' : 'keyUp', key: k, code: k, windowsVirtualKeyCode: code });
  const hold = async (k, code, ms) => {
    await key(k, code, true);
    await t.sleep(ms);
    await key(k, code, false);
  };
  const A = () => t.ev(`__p.toy('auto')`);
  // every part starts with her car parked at its spot by the landing (an earlier part may have left it anywhere)
  const fresh = async () => {
    await t.ev(`__p.placeAt(${P.start.join(',')})`);
    await t.ev(`__p.toyDo('auto', 'back')`);
  };
  const inCar = async what => {
    if ((await t.ev(`__p.toy('auto').mode`)) === null) await t.ev(`__p.tap('auto')`);
    ok(await until(`__p.toy('auto').mode === 'drive'`, 14), 'in her car (' + what + ')');
  };
  // (her car, driving, put somewhere by hand: x, z in the world's measure, heading a)
  const put = async (x, z, a) => {
    await t.ev(`__p.watch('excuse', 2.5)`);
    await t.ev(`__p.toyDo('auto', 'put', ${x}, ${z}, ${a})`);
    await t.sleep(1500);
  };
  const outOf = async () => {
    await t.ev(`__p.toyDo('auto', 'out')`);
    return until(`__p.toy('auto').mode === null`, 14);
  };
  if (!only || only === 'drive') {
    // the stick drives her car where it points: east along the south road, north over the grass, east again
    await fresh();
    await t.sleep(1200);
    await inCar('drive');
    await t.shot('tmp-shots/verkeer-drive-01-in.png');
    let a0 = await A();
    await hold('ArrowRight', 39, 1800);
    let a = await A();
    ok(a.free && a.x > a0.x + 2.5, 'right: east, freely (' + a0.x.toFixed(1) + ' -> ' + a.x.toFixed(1) + ')');
    await t.shot('tmp-shots/verkeer-drive-02-east.png');
    a0 = a;
    await key('ArrowUp', 38, true);
    for (let i = 0; i < 4; i++) {
      await t.sleep(700);
      await t.shot(`tmp-shots/verkeer-drive-03-north${i}.png`);
    }
    await key('ArrowUp', 38, false);
    a = await A();
    ok(a.z < a0.z - 3, 'up: north over the grass (' + a0.z.toFixed(1) + ' -> ' + a.z.toFixed(1) + ', bumps ' + a.bumps + ')');
    await t.sleep(1200);
    await t.shot('tmp-shots/verkeer-drive-04-stop.png');
    ok(await outOf(), 'out off the road: ' + JSON.stringify((await A()).mode));
    await t.sleep(800);
    await t.shot('tmp-shots/verkeer-drive-05-out.png');
    // and in again from there
    await inCar('again, off the road');
  }
  if (!only || only === 'seat') {
    // in their seats, every frame: her unicorn in the trailer and the drivers in their cars drawn with them, not a frame
    // behind, and level, not up and down over the road's paint (Oscar: the unicorn jittered like crazy)
    await fresh();
    await t.sleep(1000);
    await inCar('seat');
    await t.ev(
      `window.__J = []; (function f() { const a = __p.toy('auto'); __J.push([...a.jit, a.v]); if (__J.length < 400) requestAnimationFrame(f); })()`
    );
    await t.ev(`__p.toyDo('auto', 'east')`);
    await t.sleep(6000);
    const j = await t.ev(`(() => {
      const s = __J.filter(j => Math.abs(j[5]) > 0.5), m = k => Math.max(...s.map(j => j[k])), n = k => Math.min(...s.map(j => j[k]));
      return { n: s.length, uni: m(0), drv: m(1), uy: m(2) - n(2), gy: m(4) - n(4) };
    })()`);
    ok(j.n > 60 && j.uni < 0.01 && j.drv < 0.01, 'drawn in their seats: unicorn ' + j.uni.toFixed(3) + ', drivers ' + j.drv.toFixed(3) + ' (' + j.n + ' frames)');
    ok(j.uy < 0.005 && j.gy < 0.005, 'level: unicorn ' + j.uy.toFixed(3) + ', her ' + j.gy.toFixed(3));
    await outOf();
  }
  if (!only || only === 'zebra') {
    // her car standing with its trailer on the zebra as the geese set off: they wait at the kerb, never walk through it,
    // and cross once she has driven on
    await fresh();
    await t.sleep(1000);
    await inCar('zebra');
    const Z = (await t.ev(`__p.toy('verkeer')`)).zebra;
    await put(Z[0] + 1.35, Z[1] + 0.4, 0);
    await t.ev(`__p.watch('excuse', 1.5)`);
    await t.ev(`__p.toyDo('verkeer', 'geese')`);
    let near = 9,
      held = false;
    for (let i = 0, since = 0; i < 125 && since < 20; i++) {
      const v = await t.ev(`__p.toy('verkeer')`);
      near = Math.min(near, v.gnear);
      held = held || v.gheld;
      if (held && ++since === 10) await t.shot('tmp-shots/verkeer-zebra-wait.png');
      await t.sleep(200);
    }
    ok(held && near > 0.3, 'the geese wait for her trailer on the zebra (nearest ' + near.toFixed(2) + ')');
    await t.ev(`__p.toyDo('auto', 'east')`);
    let over = false;
    for (let i = 0; i < 100 && !over; i++) {
      const v = await t.ev(`__p.toy('verkeer')`);
      near = Math.min(near, v.gnear);
      over = v.geese[1] > (await t.ev(`__p.places('verkeer')`)).start[1] - 3 || v.geese[2] !== 1;
      if (i === 25) await t.shot('tmp-shots/verkeer-zebra-cross.png');
      await t.sleep(200);
    }
    ok(over && near > 0.3, 'and cross once she has gone (nearest ' + near.toFixed(2) + ')');
    await outOf();
  }
  if (!only || only === 'wall') {
    // nose first against the houses: it stops; pointing east it backs up and turns away by itself
    await fresh();
    await t.sleep(1000);
    await inCar('wall');
    await put(-9, 0.6, Math.PI / 2);
    await key('ArrowUp', 38, true);
    await t.sleep(2500);
    let a = await A();
    await t.shot('tmp-shots/verkeer-wall-1.png');
    await key('ArrowUp', 38, false);
    ok(a.sz > -2.4, 'stopped before the houses: z ' + a.sz.toFixed(2) + ', bumps ' + a.bumps);
    const x1 = a.sx;
    await key('ArrowRight', 39, true);
    await t.sleep(3000);
    await key('ArrowRight', 39, false);
    a = await A();
    ok(a.sx > x1 + 1.5, 'pointing east: away from the wall (' + x1.toFixed(1) + ' -> ' + a.sx.toFixed(1) + ')');
    await t.shot('tmp-shots/verkeer-wall-2.png');
  }
  if (!only || only === 'light') {
    // along the main street towards the lights: she stops at red, and goes on green
    await fresh();
    await t.sleep(1000);
    await inCar('light');
    const a0 = await A();
    await until(`__p.toy('lichten').ew === 'g'`, 30);
    await until(`__p.toy('lichten').ew !== 'g'`, 30);
    await put(-6.5, 1.95, 0);
    await key('ArrowRight', 39, true);
    let waited = false;
    for (let i = 0; i < 40; i++) {
      await t.sleep(500);
      const a = await A();
      if (a.waiting === 'light' && a.v < 0.1) {
        if (!waited) await t.shot('tmp-shots/verkeer-light-wait.png');
        waited = true;
      }
      if (a.sx > 2.5) break;
    }
    await key('ArrowRight', 39, false);
    const a = await A();
    ok(waited, 'waited at the red light');
    ok(a.sx > 2.5, 'and on over the junction at green: x ' + a.sx.toFixed(1));
    await t.shot('tmp-shots/verkeer-light-on.png');
  }
  if (!only || only === 'rails') {
    // on the rails off the road: the train stops for her; on she drives, on it goes
    await fresh();
    await t.sleep(1000);
    await inCar('rails');
    await put(9, 6.6, Math.PI / 2);
    let a = await A();
    console.log('      on the rails at', a.sx.toFixed(1), a.sz.toFixed(1));
    let near = 1e9;
    for (let i = 0; i < 60; i++) {
      await t.sleep(500);
      const tr = await t.ev(`__p.toy('trein')`);
      near = Math.min(near, Math.hypot(tr.x - a.x, tr.z - a.z));
      if (near < 2.6 && tr.v < 0.05) break;
    }
    await t.shot('tmp-shots/verkeer-rails-stop.png');
    ok(near > 1.0 && near < 2.8, 'the train stopped for her: ' + near.toFixed(2) + ' away');
    await hold('ArrowUp', 38, 2200);
    await t.sleep(3000);
    a = await A();
    console.log('      off the rails at', a.sx.toFixed(1), a.sz.toFixed(1));
    const tr = await t.ev(`__p.toy('trein')`);
    ok(tr.v > 0.3, 'and on it goes when she is off the rails (' + tr.v.toFixed(2) + ')');
    await t.shot('tmp-shots/verkeer-rails-on.png');
  }
  if (!only || only === 'tap') {
    // with real taps on the screen, at his phone's size: on the car, on a spot of grass, on her
    await fresh();
    await t.sleep(1500);
    let a = await A();
    await t.click(a.scr[0], a.scr[1]);
    ok(await until(`__p.toy('auto').mode === 'drive'`, 12), 'a real tap on her car: in she gets');
    await t.sleep(800);
    a = await A();
    const gx = a.scr[0] + 220, gy = a.scr[1] - 60;
    await t.click(gx, gy);
    let moved = 0;
    for (let i = 0; i < 12; i++) {
      await t.sleep(500);
      const b = await A();
      moved = Math.max(moved, Math.hypot(b.x - a.x, b.z - a.z));
    }
    a = await A();
    ok(moved > 3, 'a real tap on the ground: she drives there (' + moved.toFixed(1) + ' moved' + ')');
    await t.shot('tmp-shots/verkeer-tap-there.png');
    await t.sleep(1500);
    a = await A();
    await t.click(a.scr[0], a.scr[1] - 18);
    ok(await until(`__p.toy('auto').mode === null`, 10), 'a real tap on her: out (' + (await t.ev(`__p.toy('auto').mode`)) + ')');
  }
  if (!only || only === 'lay') {
    // driving west along the south road, she steers onto the lay-by: the garage takes over
    await fresh();
    await t.sleep(1000);
    await inCar('lay-by');
    await put(15.5, 9.55, Math.PI);
    await t.ev(`__p.toyDo('auto', 'push', [-1, 0])`);
    await t.sleep(900);
    await t.ev(`__p.toyDo('auto', 'push', [-0.8, -0.6])`);
    const into = await until(`!!__p.toy('auto').gmode`, 6);
    await t.ev(`__p.toyDo('auto', 'push', null)`);
    ok(into, 'onto the lay-by: the garage (' + JSON.stringify(await t.ev(`__p.toy('auto').gmode`)) + ')');
    ok(await until(`__p.toy('auto').gmode === 'pump'`, 20), 'at the pump');
    await t.shot('tmp-shots/verkeer-lay-pump.png');
    ok(await until(`__p.toy('auto').gmode === null`, 60), 'out again');
    await t.sleep(1000);
    ok((await A()).free, 'free again after the garage');
  }
  // (is everybody still driving: each driver further on by at least `d` in `secs`)
  const flowing = async (secs, d = 3) => {
    const a = await t.ev(`__p.toy('verkeer').cars`);
    await t.sleep(secs * 1000);
    const b = await t.ev(`__p.toy('verkeer').cars`);
    const still = b.filter((c, i) => !['auto', 'aanhanger'].includes(c.name) && !/^wagon/.test(c.name) && c.dist - a[i].dist < d);
    return still.map(c => c.name);
  };
  if (!only || only === 'outroad') {
    // out on the wrong side of a road: she drives on to the kerb of her own side and hops out there; traffic goes on
    await fresh();
    await t.sleep(1000);
    await inCar('out on a road');
    await put(-0.45, 6.2, Math.PI / 2);
    await t.ev(`__p.toyDo('auto', 'out')`);
    await t.sleep(2500);
    await t.shot('tmp-shots/verkeer-outroad-0.png');
    ok(await until(`__p.toy('auto').mode === null`, 40), 'out: ' + JSON.stringify(await t.ev(`__p.toy('auto').mode`)));
    const a = await A();
    console.log('      parked at', a.sx.toFixed(2), a.sz.toFixed(2), 'heading', a.h.map(v => v.toFixed(2)));
    await t.shot('tmp-shots/verkeer-outroad.png');
    const still = await flowing(25);
    ok(!still.length, 'everybody drives on past it (' + still + ')');
  }
  if (!only || only === 'outnear') {
    // out on the grass with the trailer's tail near a road: on a little first, then out; traffic goes on
    await fresh();
    await t.sleep(1000);
    await inCar('out near a road');
    await put(-14, 4.35, -Math.PI / 2);
    await t.ev(`__p.toyDo('auto', 'out')`);
    ok(await until(`__p.toy('auto').mode === null`, 14), 'out: ' + JSON.stringify(await t.ev(`__p.toy('auto').mode`)));
    const a = await A();
    console.log('      parked at', a.sx.toFixed(2), a.sz.toFixed(2));
    ok(a.sz > 4.45, 'drove on a little before stopping');
    await t.shot('tmp-shots/verkeer-outnear.png');
    const still = await flowing(25);
    ok(!still.length, 'everybody drives on (' + still + ')');
  }
  if (!only || only === 'gfar') {
    // a tap on the garage from the far lane of the south road, and from the junction's mouth: onto a lane, and there
    for (const [x, z, a, what] of [
      [3, 10.45, 0, 'the far lane'],
      [1.2, 10.45, 0, 'the junction']
    ]) {
      await fresh();
      await t.sleep(1000);
      await inCar('garage from ' + what);
      await put(x, z, a);
      await t.ev(`__p.toyDo('auto', 'garage')`);
      ok(await until(`__p.toy('auto').gmode === 'pump'`, 60), 'from ' + what + ': at the pump');
      await until(`__p.toy('auto').gmode === null`, 60);
      await t.ev(`__p.toyDo('auto', 'out')`);
      await until(`__p.toy('auto').mode === null`, 14);
    }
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
    await t.sleep(500);
    await until(`!__p.toy('auto').aim`, 60);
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
    // her unicorn waits where it stood meanwhile (Oscar: it and her sister got in each other's way)
    const u0 = (await t.ev(`__p.info()`)).uni;
    ok(await t.ev(`__p.toy('verkeer').uniWaits`), 'her unicorn waits');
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
    ok(v0.sisBoard === 'ride' && zd > 1.2 && zd < 3.0, 'her sister behind her: ' + zd.toFixed(1));
    const u1 = (await t.ev(`__p.info()`)).uni;
    ok(Math.hypot(u1[0] - u0[0], u1[1] - u0[1]) < 0.1, 'her unicorn stayed: ' + Math.hypot(u1[0] - u0[0], u1[1] - u0[1]).toFixed(2));
    await t.sleep(1500);
    await t.ev(`__p.toyDo('verkeer', 'off')`);
    ok(await until(`!__p.toy('verkeer').riding`, 5), 'off the scooter');
    await t.sleep(600);
    await t.shot('tmp-shots/verkeer-board-off.png');
    ok(await until(`!__p.toy('verkeer').sisBoard`, 10), 'her sister off too, and home');
    await t.sleep(1500);
    await t.shot('tmp-shots/verkeer-board-home.png');
    ok(!(await t.ev(`__p.toy('verkeer').uniWaits`)), 'her unicorn comes along again');
    await t.sleep(2500);
    const g2 = await t.ev(`__p.info()`);
    ok(Math.hypot(g2.uni[0] - g2.girl[0], g2.uni[1] - g2.girl[1]) < 2.2, 'and is by her again');
    // the skateboard first, where it lies by its ramp (not beside the scooter): her sister takes the scooter
    const B = (await t.ev(`__p.toy('verkeer')`)).boards;
    const sk = B.find(b => b[0] === 'skate'),
      sc = B.find(b => b[0] === 'step');
    console.log('     boards apart: ' + Math.hypot(sk[1] - sc[1], sk[2] - sc[2]).toFixed(1));
    await t.ev(`__p.placeAt(${sk[1] + 1.2}, ${sk[2] + 1.0})`);
    await t.sleep(1200);
    await t.shot('tmp-shots/verkeer-board-skate0.png');
    await t.ev(`__p.tap('skateboard')`);
    ok(await until(`__p.toy('verkeer').riding === 'skate'`, 8), 'on the skateboard');
    ok(await until(`__p.toy('verkeer').sisBoard === 'ride'`, 25), 'her sister on the scooter');
    await t.shot('tmp-shots/verkeer-board-skate1.png');
    await t.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowLeft', code: 'ArrowLeft', windowsVirtualKeyCode: 37 });
    await t.sleep(2500);
    await t.shot('tmp-shots/verkeer-board-skate2.png');
    await t.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowLeft', code: 'ArrowLeft', windowsVirtualKeyCode: 37 });
    await t.sleep(1200);
    await t.ev(`__p.toyDo('verkeer', 'off')`);
    ok(await until(`!__p.toy('verkeer').sisBoard`, 12), 'both off, her sister home');
    await t.sleep(1500);
    await t.shot('tmp-shots/verkeer-board-skate3.png');
  }
}
