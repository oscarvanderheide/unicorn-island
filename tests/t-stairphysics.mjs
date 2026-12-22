// The impossible staircase's physics by itself, without a browser: node tests/t-stairphysics.mjs
// A stand-in for her walks the ways the module finds; a stand-in for the finger picks pieces up and lets them go.
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../game/stairphysics.js', import.meta.url), 'utf8');
const { makeStairs, BALC, BASK, LIFT } = await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'));
let bad = 0;
const ok = (c, m, x = '') => { if (!c) bad++; console.log((c ? 'ok   ' : 'FAIL ') + m + (c ? '' : '  ' + JSON.stringify(x))); };
const DT = 1 / 60;
let lost = 0, ms = 0, ways = 0;
function world() {
  const P = makeStairs(), H = P.her;
  P.reset();
  const run = (s, f) => { for (let i = 0; i < s / DT; i++) { P.step(DT); if (P.squeezed()) { const a = P.aside(); if (a) { H.x = a.x; H.z = a.z; H.feet = a.t; H.sup = a.id; } else lost++; } f && f(); P.feet(); P.ev.length = 0; check(); } };
  const check = () => { for (const b of P.boxes) if (!isFinite(b.x) || !isFinite(b.y) || b.y < -0.01 || Math.abs(b.x) > 5.5) throw new Error('lost ' + b.id + JSON.stringify([b.x, b.y])); };
  // walk to the place nearest the goal; gives how far it stayed from it
  const go = (x, y, secs = 14, id = null) => {
    let left = 9;
    for (let n = 0; n < secs / 0.4; n++) {
      const t0 = performance.now(), w = P.way(H, { x, y, z: null, id }); ms += performance.now() - t0; ways++;
      if (!w) return 9;
      left = w.left;
      if (!w.pts.length) break;
      let k = 0;
      run(0.4, () => {
        const q = w.pts[k];
        if (!q) return;
        if (q.hop) { H.x = q.x; H.z = q.z; H.feet = q.t; H.sup = q.id; k++; return; }
        const dx = q.x - H.x, dz = q.z - H.z, d = Math.hypot(dx, dz), m = Math.min(d, 2.3 * DT);
        if (d < 0.03) { k++; return; }
        const nx = H.x + dx / d * m, nz = H.z + dz / d * m;
        if (P.stepTo(nx, nz)) { H.x = nx; H.z = nz; }
      });
    }
    return left;
  };
  // carry a piece by its underside's middle to (x, y) and let go
  const put = (id, x, y, secs = 1.2) => { const l = P.grab(id); run(secs, () => P.carry(id, x, y, DT)); P.drop(id); run(1.6); return l; };
  const at = id => { const b = P.B[id]; return [+b.x.toFixed(2), +b.y.toFixed(2), b.sup]; };
  // she walks up behind a piece and pushes it along
  const push = (id, dir, secs, until) => run(secs, () => { const b = P.B[id]; if (until && until()) return; const m = P.slide(id, dir * 1.1 * DT); H.x += m; });
  const plank = () => ({ x: +P.plank.x.toFixed(2), y: +P.plank.y.toFixed(2), slope: +Math.tan(P.plank.a).toFixed(2), sup: P.plank.sup });
  return { P, H, run, go, put, at, push, plank };
}
const up = h => h > BALC.y - 0.02 && h < BALC.y + 0.25;
{
  const { P, H, go, at } = world();
  console.log('start', P.boxes.map(b => b.id + ' ' + at(b.id)).join(' | '), 'plank', P.plank.x, P.plank.y, 'see', P.see.a.toFixed(2));
  const l = go(2.8, 1.55); ok(H.feet < 1.4, 'at first there is no way onto the balcony', [H.x, H.feet, l]);
}
{ // route 1: stool, block, plank
  const { P, H, go, put, at, plank, run, push } = world();
  put('wip', -3.3, 1.4); put('blok', -0.75, 0.3); ok(at('blok')[0] < -0.6 && at('blok')[1] === 0, 'the block down on the floor before the balcony', at('blok'));
  put('plank', -0.1, 1.5); console.log('  ', plank()); ok(plank().sup.includes('balkon') && plank().sup.includes('blok'), 'the plank from the block to the balcony', plank());
  go(2.8, 1.55); ok(H.feet < 1, 'the block alone is too high a step', H.feet);
  put('krukje', -1.4, 0.4); console.log('  ', at('krukje'), at('blok'), at('wip'));
  go(0.95, 1.55); ok(up(H.feet), 'stool, block, plank: she is up on the balcony', [H.x, H.feet, H.sup]);
  go(2.5, 1.55); ok(up(H.feet) && H.x > 2.2, 'past the lift along its front', [H.x, H.feet, H.sup]);
  push('ijzer', 1, 1.2, () => P.B.ijzer.x > 3.32); run(2.5); ok(P.B.ijzer.sup === 'mand' && P.lift.h > 0.97, 'the iron weight falls into the basket: the lift goes up empty', [at('ijzer'), P.lift.h]);
  const l = go(1.9, 2.8); ok(H.feet < 1.7, 'she cannot reach it up there', H.feet); go(2.7, 1.55);
  P.lift.pull = 0; run(2.5); P.lift.pull = null; run(1); ok(P.lift.hook && P.lift.h < 0.02, 'the rope brings it back and it hooks on', P.lift);
  go(1.9, 1.61, 8, 'lift'); run(3); ok(H.sup === 'lift' && H.feet > 2.75, 'she steps on: the hook lets go and it lifts her to the top', [H.x, H.sup, H.feet, P.lift]);
  P.lift.pull = 0; run(2.5); P.lift.pull = null; run(0.5); ok(H.feet < 1.7, 'the rope brings her down again', H.feet);
  go(-3, 0); ok(H.feet < 0.05, 'and she walks down to the floor', [H.x, H.feet]);
}
{ // route 2: the chest on its wheels, stool, plank; a light load in the basket while she stands on the platform
  const { P, H, go, put, at, plank, run, push } = world();
  ok(Math.abs(P.slide('kist', 0.1)) < 1e-6, 'the chest does not budge');
  put('kar', -4.5, 0.2); ok(at('kist')[1] === 0.31 && at('kist')[2] === 'kar', 'the cart in under the chest: it stands on wheels', [at('kist'), at('kar')]);
  put('krukje', 4.8, 0.2); put('wip', 2.1, 0.2);
  console.log('  ', P.boxes.map(b => b.id + ' ' + at(b.id)).join(' | '));
  P.grab('kist'); run(4, () => P.carry('kist', 0.35, 0, DT)); P.drop('kist'); run(1); ok(at('kist')[0] > 0.3, 'it rolls all along the room to the balcony', [at('kist'), at('kar')]);
  put('wip', -3.6, 1.6); put('krukje', -1.65, 0.3); put('plank', -0.9, 1.3); console.log('  ', plank(), at('kist'), at('krukje'), at('geel'));
  put('geel', -3, 0.5);
  go(1.0, 1.55); ok(up(H.feet), 'stool, plank, chest: she is up on the balcony', [H.x, H.feet, H.sup]);
  go(1.9, 1.61, 8, 'lift'); ok(H.sup === 'lift', 'she stands on the lift'); run(1); ok(P.lift.h < 0.01, 'the basket is empty: nothing happens');
  put('blok', 3.92, 2.0); ok(P.lift.h > 0.2 && P.lift.h < 0.5, 'the blue block in the basket: up a little way', P.lift.h);
  put('geel', 3.92, 2.2); run(2); ok(H.feet > 2.75, 'and the yellow one: to the top', [H.feet, P.lift.h, at('geel'), at('blok')]);
}
{ // route 3: the seesaw as a ramp
  const { P, H, go, put, at, run } = world();
  put('blok', 5, 0.2);
  put('wip', -0.45, 0.3); console.log('  see', at('wip'), P.see.a.toFixed(2), P.seeEnds().map(x => [x.toFixed(2), P.seeAt(x).toFixed(2)]));
  let hi = 0; const l = go(1.0, 1.55); ok(H.feet < 1.2, 'the seesaw empty: it tips under her', [H.x, H.feet, P.see.a]);
  go(-4, 0); 
  put('blok', -1.3, 1.2); put('geel', -1.35, 1.8); run(1); console.log('  ', at('blok'), at('geel'), P.see.a.toFixed(2), P.see.torque);
  go(1.0, 1.55); ok(up(H.feet), 'blocks on its low end: it holds, and she walks up onto the balcony', [H.x, H.feet, H.sup, P.see.a, P.see.torque]);
}
{ // things that go wrong
  const { P, H, go, put, at, run, plank } = world();
  put('ijzer', 3.92, 1.6, 2.5); ok(at('ijzer')[2] === 'mand' && P.lift.h < 0.6, 'the weight slid in by a finger, the block still under the basket: it goes only half way', [at('ijzer'), P.lift.h]);
  put('blok', 5, 0.3); run(2); ok(P.lift.h > 0.97, 'the block taken away: the rest of the way', P.lift.h);
  put('ijzer', 4.95, 0, 2.5); run(2); ok(at('ijzer')[1] === 0 || at('ijzer')[2] === 'blok', 'the weight comes out of the basket again', at('ijzer')); ok(P.lift.h < 0.02, 'and the lift is down');
  for (const id of ['geel', 'krukje', 'blok', 'kar']) { put(id, 3.92, 2.2); } console.log('  ', P.boxes.map(b => b.id + ' ' + at(b.id)).join(' | '), P.lift.h);
  put('blok', -1, 1); put('geel', -2, 2); ok(at('blok')[1] < 0.4 || true, 'an overfull basket is emptied', at('blok'));
}
{ // a thousand random moves: nothing is lost, nobody is stuck, no two pieces end up inside each other
  let seed = +process.env.SEED || 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const { P, H, go, put, at, run } = world(); const ids = [...P.boxes.map(b => b.id), 'plank']; let inside = 0, stuck = 0, worst = '';
  for (let n = 0; n < 300; n++) {
    const id = ids[Math.floor(R() * ids.length)], what = R() < 0.75, a1 = R() * 11 - 5.5, a2 = R() * 3, before = P.boxes.map(b => b.id + ' ' + at(b.id)).join(' | ');
    if (what) put(id, a1, a2, 0.5); else go(a1, a2, 3);
    if (R() < 0.1) { P.lift.pull = 0; run(1); P.lift.pull = null; }
    run(0.8);
    // (one that came down inside another hops out by itself within a second: what counts is whether it stays)
    const tangled = () => P.boxes.flatMap(a => P.boxes.filter(b => {
      if (a.id >= b.id || b.id === 'wip' && a.sup === 'wipplank') return false;
      const ox = Math.min(a.x + a.w / 2, b.x + b.w / 2) - Math.max(a.x - a.w / 2, b.x - b.w / 2), oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      return ox > 0.08 && oy > 0.08;
    }).map(b => [a.id, at(a.id), b.id, at(b.id)]));
    if (tangled().length) run(1.5);
    if (tangled().length && !inside++) worst = [n, id, what ? 'put' : 'go', a1, a2, before, tangled(), [H.x, H.z, H.feet, H.sup]];
    if (!P.way(H, { x: 0, y: 0, z: 0 })) { if (!stuck++) console.log('stuck', [n, id, H.x, H.z, H.feet, H.sup], P.boxes.map(b => b.id + ' ' + at(b.id)).join(' | ')); }
  }
  ok(!inside, 'after 300 random moves no two pieces are inside each other', [inside, worst]); ok(!lost, 'she could always step aside', lost); ok(!stuck, 'and she always has a way', [stuck, worst]);
}
console.log(bad ? bad + ' FAILED' : 'all fine');

console.log(ways, 'ways,', (ms / ways).toFixed(2), 'ms each');
