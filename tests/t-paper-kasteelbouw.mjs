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
  // on the stair's landing: a tap on the room's own door
  const doorIn = async () => { await touch('touchStart', [352, 85]); await t.sleep(60); await touch('touchEnd'); for (let i = 0; i < 60 && (await t.ev('__p.info().set')) !== 'kasteelpuzzel3'; i++) await t.sleep(100); await wait(0.9); };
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

  if (want('kist')) {
    await open(); await wait(4); let s;
    s = await drag('kist', -3, 0); ok(Math.abs(s[0] + 4.7) < 0.01, 'the chest is too heavy to shift', s); await shot('kist-0');
    s = await drag('kar', -4.5, 0.2); s = (await st()).pieces; ok(s.kist[2] === 'kar', 'the cart in under it: it stands on wheels', s); await shot('kist-1');
    await drag('krukje', 4.8, 0.2); await drag('wip', 2.1, 0.2);
    s = await drag('kist', 0.35, 0.31, 3.5); ok(s[0] > 0.25, 'and rolls to the balcony', s);
    await drag('wip', -3.6, 1.6); await drag('krukje', -1.65, 0.3); await drag('plank', -0.9, 1.3); await drag('geel', -3, 0.5); await shot('kist-2');
    console.log(JSON.stringify([(await st()).pieces, (await st()).plank]));
    await tap(1.1, 1.62); await idle(14); s = await st(); ok(up(s), 'over stool, plank and chest she is on the balcony', s.her);
    const l = await at(null, 1.9, 1.6); await touch('touchStart', l); await t.sleep(60); await touch('touchEnd'); await idle(); s = await st(); ok(s.her.sup === 'lift' && s.lift.h < 0.02, 'on the lift, with nothing in the basket, she stays where she is', s.lift);
    await drag('blok', 3.92, 2.0); await wait(1.5); s = await st(); ok(s.lift.h > 0.2 && s.lift.h < 0.5, 'the blue block in the basket lifts her a little', s.lift); await shot('kist-3');
    await drag('geel', 3.92, 2.2); ok(await until(q => q.reward || q.key, 9), 'the yellow one as well: up to the key', await st()); await shot('kist-4');
    ok(await until(q => q.key && !q.reward, 12), 'the key is hers', await st());
  }
  if (want('wip')) {
    await open(); await wait(4); let s;
    await drag('wip', -0.45, 0.3); await tap(1.1, 1.62); await idle(12); s = await st(); ok(s.her.feet < 1.2, 'the empty seesaw tips under her', s.her); await shot('wip-1');
    await tap(1.9, 0.4); await idle(12);
    await drag('blok', -1.3, 1.2); await drag('geel', -1.35, 1.8); await shot('wip-2');
    await tap(1.1, 1.62); await idle(14); s = await st(); ok(up(s), 'with blocks on its low end it holds: she walks up it', [s.her, s.pieces, s.see]); await shot('wip-3');
  }
  if (want('mis')) {
    await open(); await wait(4); let s;
    s = await drag('ijzer', 3.92, 1.6, 1); ok(s[2] === 'mand', 'the iron weight slid in by a finger', s); await wait(1.5); s = await st(); ok(s.lift.h > 0.1 && s.lift.h < 0.6, 'the blue block under the basket: it stops half way', s.lift); await shot('mis-1');
    await drag('blok', 5, 0.3); await wait(2); s = await st(); ok(s.lift.h > 0.95, 'the block out from under it: the lift is up, and empty', s.lift);
    await pullRing(90); s = await st(); ok(s.lift.hook, 'a finger on the ring brings the lift back from upstairs', s.lift); await shot('mis-2');
    await pullRing(60).catch(() => 0); await wait(2); s = await st(); ok(!s.lift.hook && s.lift.h > 0.9, 'another tug lets it go again', s.lift);
    await drag('krukje', 3.92, 2); await drag('geel', 3.92, 2.3); await shot('mis-3a'); s = await drag('ijzer', 5, 0.2, 1); ok(s[2] === 'mand', 'with two things on top of it the weight stays where it is', s); s = await drag('geel', 1.2, 0.4); await shot('mis-3b'); console.log(JSON.stringify([s, await at('krukje')])); s = await drag('krukje', 0.2, 0.4); ok(s[1] < 0.05, 'the stool is off it', s); await drag('ijzer', 5, 0.2, 1.5); await wait(1); s = await st(); console.log('overloaded, iron out:', JSON.stringify([s.pieces, s.lift])); ok(s.pieces.ijzer[2] !== 'mand', 'the weight comes out again', s.pieces); await shot('mis-3');
    await drag('plank', -0.2, 1.4); s = await st(); ok(s.plank.sup.length === 2, 'a plank that reaches nothing lies on something all the same', s.plank);
    await drag('plank', 2, 0.1); await tap(-2.45, 0.2); await idle(); console.log(JSON.stringify((await st()).her)); await shot('mis-4');
  }
  if (want('stok')) {
    // by the arrow keys: she pushes, climbs and hops off by herself
    await open(); await wait(4); let s; const keys = k => t.ev(`__p.keys(${JSON.stringify(k)})`);
    await tapId('krukje'); await idle(); s = await st(); ok(s.her.sup === 'krukje', 'a tap on the stool: she stands on it', s.her);
    await keys(['d']); await wait(1.2); await keys([]); await wait(0.6); s = await st(); ok(s.her.feet < 0.05 || s.her.sup === 'wipplank', 'she steps off its side', s.her); await shot('stok-1');
    await tapId('blok'); await idle(); await wait(1.2); const b0 = (await st()).pieces.blok[0]; await shot('stok-2'); ok(Math.abs(b0 - 3.92) > 0.3, 'a tap on the blue block: she goes and pushes it', b0);
    await keys(['d']); await wait(1.5); await keys([]); s = await st(); ok(s.pieces.blok[0] > b0 + 0.2 || b0 > 5, 'she pushes on by the arrow', [b0, s.pieces.blok, s.her]);
    await tapId(null); await t.ev(`__p.call('puzzel3', 'wait')`); await wait(1.6); await shot('stok-3');
  }
  if (want('pijl')) {
    // the bridge by finger, everything after that by the arrow keys
    await open(); await wait(4); let s; const keys = k => t.ev(`__p.keys(${JSON.stringify(k)})`);
    await bridge(); await tapId('krukje'); await idle(); s = await st(); ok(s.her.sup === 'krukje', 'on the stool', s.her);
    await keys(['d']); await until(q => q.pieces.ijzer[2] === 'mand' || q.her.sup === 'lift' && q.her.x > 2.6, 8); await wait(0.5); s = await st(); await shot('pijl-1'); await wait(1); await keys([]); s = await st();
    ok(s.pieces.ijzer[2] === 'mand', 'holding right she climbs up, crosses over and pushes the weight into the basket', [s.her, s.pieces.ijzer, s.lift]);
    await wait(1); await keys(['s']); await wait(1.4); await keys([]); s = await st(); ok(s.her.feet < 0.05, 'holding down she hops off the balcony', s.her); await shot('pijl-2');
  }
  if (want('uit')) {
    // out over the mat and in again: what she built still stands; and the room on a phone held upright
    await open(); await wait(4); let s; await drag('krukje', 0.6, 0.3); const p = await t.ev(`__p.point(-317.4, 0.02, 490.98)`); console.log('mat', JSON.stringify(p));
    const q = Array.isArray(p) ? p : [p.x, p.y]; await touch('touchStart', q); await t.sleep(60); await touch('touchEnd'); await wait(4); const w = await t.ev('__p.info()'); console.log(JSON.stringify(w).slice(0, 300)); await shot('uit-1');
    ok(JSON.stringify(w).indexOf('kasteelpuzzel3') < 0, 'a tap on the front edge of the floor: she walks out');
    await doorIn();
    await shot('uit-2'); await wait(4.5); s = await st(); ok((await t.ev('__p.info().set')) === 'kasteelpuzzel3' && Math.abs(s.pieces.krukje[0] - 0.6) < 0.1 && s.her.feet === 0, 'in again by the door: she stands on the floor, the stool where she left it', [s.her, s.pieces.krukje]); await shot('uit-3');
    await t.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 760, deviceScaleFactor: 2, mobile: true }); await t.go(`http://127.0.0.1:${port}/game/?test&new&set=kasteelpuzzel3`); for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
    await wait(5); await shot('uit-staand');
  }
  if (want('haar')) {
    // it comes right from wherever she is: on the balcony, up on the lift, on the very thing the finger takes hold of
    await open(); await wait(4); let s; await bridge();
    const mid = await at(null, 0.1, 1.24); await touch('touchStart', mid); await t.sleep(60); await touch('touchEnd'); await idle(); s = await st(); ok(s.her.sup === 'plank', 'she stands half way up the plank', s.her);
    const x0 = s.plank.x; await drag('plank', -3, 1.5); s = await st(); ok(Math.abs(s.plank.x - x0) < 0.05 && s.her.sup === 'plank', 'the plank she stands on does not come away', [s.plank, s.her]);
    await drag('blok', -3, 0.5); await wait(0.5); s = await st(); console.log('the block under the plank pulled:', JSON.stringify([s.pieces.blok, s.plank, s.her])); await shot('haar-1');
    await tap(1.1, 1.62); await idle(); s = await st();
    if (!up(s)) { await drag('plank', 2, 0.1); await tap(3, 0.3); await idle(); await drag('blok', -0.75, 0.3); await drag('krukje', -1.4, 0.4); await drag('plank', -0.1, 1.5); await tap(1.1, 1.62); await idle(14); s = await st(); }
    ok(up(s), 'built again, she is on the balcony', [s.her, s.pieces, s.plank]);
    await drag('plank', 2.2, 0.1); await shot('haar-2'); await tap(1.9, 0.4); await idle(); s = await st(); ok(s.her.feet < 0.1, 'the plank taken away while she is up: she hops down', s.her);
    console.log(JSON.stringify([s.plank, s.pieces, await at('plank')])); await drag('plank', -0.1, 1.5, 1.6); await shot('haar-3'); await tap(1.1, 1.62); await idle(14); s = await st(); ok(up(s), 'laid back, and she is up again', [s.her, s.plank, s.pieces]);
  }
  if (want('haar2')) {
    await open(); await wait(4); let s; await bridge(); const l = await at(null, 1.9, 1.6);
    await tap(1.1, 1.62); await idle(14); await touch('touchStart', l); await t.sleep(60); await touch('touchEnd'); await idle(); s = await st(); ok(s.her.sup === 'lift', 'she stands on the lift', s.her);
    await drag('ijzer', 3.92, 1.6, 0.6); await until(q => q.lift.h > 0.5 || q.key, 4); await until(q => q.key && !q.reward, 14); ok((await st()).key, 'a finger slides the weight into the basket under her weight: up, and the key', await st()); await wait(1);
    await drag('ijzer', 5.1, 0.2, 1.2); await wait(2); s = await st(); console.log(JSON.stringify([s.pieces.ijzer, s.lift, s.her])); ok(s.lift.h < 0.05 && s.her.feet < 1.7, 'the basket emptied while she is up: it brings her down gently', [s.lift, s.her]); await shot('haar2-1');
    // with the key hers: out, and in again
    const q = await t.ev(`__p.point(-317.4, 0.02, 490.98)`); await touch('touchStart', q); await t.sleep(60); await touch('touchEnd'); await until(() => true, 1); await wait(6); console.log(await t.ev('__p.info().set')); await shot('haar2-2');
    await doorIn(); await shot('haar2-3'); await wait(2); s = await st(); ok(s.key && s.her.feet === 0, 'in again after winning', s);
    await drag('blok', 3.92, 2.0); await drag('geel', 3.92, 2.3); await wait(1.5); s = await st(); ok(s.lift.h > 0.95, 'and the lift still plays', [s.lift, s.pieces]); await shot('haar2-4');
  }
}
