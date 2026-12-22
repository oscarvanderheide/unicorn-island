// The impossible staircase, the tower's third room (set-kasteelpuzzel3.js), played with real touches on a phone lying down:
//   node cdp.mjs tests/t-paper-kasteelbouw.mjs   (SERVE=port of a server in this folder)   ONLY=look | plank | kist | wip | mis | toy
//   look   what is seen on arriving, and that no tap alone gets her up
//   plank  way one: stool, blue block and plank onto the balcony; she pushes the iron weight into the basket, the lift goes
//          up without her, the ring brings it back, her step frees it, the key
//   kist   way two: the cart in under the chest, the chest rolled to the balcony, stool and plank up to it; she stands on the
//          lift while a finger puts the blue and the yellow block in the basket
//   wip    way three: the seesaw as a ramp, with blocks on its low end
//   mis    what goes wrong and how it comes right again
// The physics by itself: node tests/t-stairphysics.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765, fs = await import('node:fs'); fs.mkdirSync('tmp-shots', { recursive: true });
  const only = process.env.ONLY || 'look', want = n => only === n || only === 'all';
  const ok = (c, m, x) => console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : '  ' + JSON.stringify(x)));
  const st = () => t.ev(`__p.toy('puzzel3')`), wait = s => t.sleep(s * 1000);
  const until = async (f, secs) => { for (let i = 0; i < secs * 8; i++) { if (f(await st())) return true; await t.sleep(125); } return false; };
  const touch = (type, p) => t.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1] }] : [] });
  const at = (id, x, y) => t.ev(`__p.call('puzzel3', 'screenAt', ${JSON.stringify(id)}, ${x ?? 0}, ${y ?? 0})`);
  const tap = async (x, y) => { const p = await at(null, x, y); await touch('touchStart', p); await t.sleep(60); await touch('touchEnd'); };
  const tapId = async id => { const p = await at(id); await touch('touchStart', p); await t.sleep(60); await touch('touchEnd'); };
  const idle = async (secs = 9) => { await t.sleep(250); await until(s => !s.nav, secs); await t.sleep(200); };
  // take hold of a piece with a finger, bring its underside's middle to (x, y) in the room, let go
  const drag = async (id, x, y, hold = 0.35) => {
    const s = await st(), was = id === 'plank' ? [s.plank.x, s.plank.y] : s.pieces[id], a = await at(id), p0 = await at(null, was[0], was[1]), p1 = await at(null, x, y);
    await touch('touchStart', a); await t.sleep(80);
    for (let k = 1; k <= 10; k++) { await touch('touchMove', [a[0] + (p1[0] - p0[0]) * k / 10, a[1] + (p1[1] - p0[1]) * k / 10]); await t.sleep(35); }
    await wait(hold); await touch('touchEnd'); await wait(0.9);
    return (await st()).pieces[id];
  };
  const pullRing = async down => { const a = await at('ring'); await touch('touchStart', a); for (let k = 1; k <= 8; k++) { await touch('touchMove', [a[0], a[1] + down * k / 8]); await t.sleep(40); } await until(s => s.lift.hook, 4); await wait(0.2); await touch('touchEnd'); await wait(0.6); };
  const shot = n => t.shot(`tmp-shots/bouw-${n}.png`);
  const open = async () => { await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true }); await t.send('Emulation.setTouchEmulationEnabled', { enabled: true }); await t.go(`http://127.0.0.1:${port}/game/?test&new&set=kasteelpuzzel3`); for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(500); };
  const up = s => s.her.feet > 1.5 && s.her.feet < 1.9;

  if (want('look')) {
    await open(); await shot('look-0'); await wait(4.5); await shot('look-1');
    console.log(JSON.stringify(await st()));
    await tap(2.7, 1.62); await idle(); await shot('look-2'); ok((await st()).her.feet < 1.4, 'a tap on the balcony: she goes as near as she can, not onto it', (await st()).her);
    for (const id of ['krukje', 'kist', 'kar', 'blok']) { await tapId(id); await idle(6); await wait(1); console.log(id, JSON.stringify((await st()).her), JSON.stringify((await st()).pieces[id])); }
    await shot('look-3');
  }

  // stool, blue block, plank: a stair and a bridge to the balcony (all by finger)
  const bridge = async () => {
    await drag('wip', -3.3, 1.4); await drag('blok', -0.75, 0.3); await drag('plank', -0.1, 1.5); await drag('krukje', -1.4, 0.4);
  };
  if (want('plank')) {
    await open(); await wait(4);
    await bridge(); await shot('plank-1'); let s = await st(); console.log(JSON.stringify([s.pieces, s.plank]));
    await tap(2.7, 1.65); await idle(14); s = await st(); ok(up(s), 'over stool, block and plank she is on the balcony', s.her); await shot('plank-2');
    await tapId('ijzer'); await idle(8); await wait(1.5); s = await st(); console.log('iron', JSON.stringify(s.pieces.ijzer), JSON.stringify(s.her));
    for (let k = 0; k < 3 && (await st()).pieces.ijzer[2] !== 'mand'; k++) { await tapId('ijzer'); await idle(8); await wait(1.5); }
    s = await st(); ok(s.pieces.ijzer[2] === 'mand', 'she pushed the iron weight off the balcony into the basket', [s.pieces.ijzer, s.her]);
    await wait(1.5); s = await st(); ok(s.lift.h > 0.95, 'the empty lift went up without her', s.lift); await shot('plank-3');
    await tapId('ring'); await idle(8); ok(await until(q => q.lift.hook, 6), 'she pulls the ring: the lift is down on its hook', (await st()).lift); await shot('plank-4');
    await wait(1); const l = await at(null, 1.9, 1.6); await touch('touchStart', l); await t.sleep(60); await touch('touchEnd');
    await until(q => q.her.sup === 'lift' && q.lift.h > 0.4, 8); await shot('plank-5');
    ok(await until(q => q.reward || q.key, 9), 'she rides up and reaches the key', await st()); await wait(0.4); await shot('plank-6');
    ok(await until(q => q.key && !q.reward, 12), 'the key is hers', await st()); await wait(1); await shot('plank-7');
    await tap(1.9, 0.5); await idle(14); await wait(1); s = await st(); ok(s.her.feet < 0.05, 'and she gets down to the floor again', s.her); await shot('plank-8');
  }
}
