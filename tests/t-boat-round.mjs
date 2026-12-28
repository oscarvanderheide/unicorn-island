// The rowing boat goes round what lies in the sea (game/afloat.js): rowed straight at other boats, a sandbank, the whale, the turtle and the
// rings from eight sides, with a tap beyond it, and with a tap right on it. How close its card came (`gap`, under 0 is through it), whether it
// got past and how long that took. Then it is put in between a boat and the shore, and has to come out of there.
//   node cdp.mjs tests/t-boat-round.mjs     SIDES=4   STORY=<a story point>
export default async function (t) {
  // (QUICK=1: one sandbank, and whoever is in the water by the islands)
  const QUICK = !!process.env.QUICK;
  const SIDES = +(process.env.SIDES || 6);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  const ready = async () => {
    for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
    await t.sleep(900);
  };
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await ready();
  console.log(await t.ev(`__p.story(${JSON.stringify(process.env.STORY || 'By boat to the castle: the feather, on to the witch')})`));
  await t.sleep(2000);
  await ready();
  await t.ev(`__p.watch('excuse', 999); __p.speed(3)`);
  await t.sleep(3000);
  // (it takes minutes: it runs in the page by itself, and is asked now and then how far it is)
  await t.ev(`(async () => { try {
    const B = () => __p.toy('boot'), wait = ms => new Promise(r => setTimeout(r, ms)), things = () => __p.call('boot', 'afloat'), say = (window.__say = []);
    // how far the hull is from the edge of a thing: its real length and width, laid over each other
    const gap = (b, o) => { let g = 9; for (let p = -1.2; p <= 1.35; p += 0.15) { const x = b.boat[0] + Math.cos(b.a) * p, z = b.boat[1] - Math.sin(b.a) * p, dx = x - Math.max(o.x - (o.l || 0), Math.min(o.x + (o.l || 0), x)); g = Math.min(g, Math.hypot(dx, z - o.z) - o.r - (p > 0.68 ? 0.42 * (1.4 - p) / 0.72 : 0.42)); } return g; };
    // (the same one again: the nearest of its kind to where it was; whales come and go, so its place in the list changes)
    const again = o => { let q = null; for (const p of things()) if (p.r === o.r && (p.l || 0) === (o.l || 0) && Math.hypot(p.x - o.x, p.z - o.z) < 12 && (!q || Math.hypot(p.x - o.x, p.z - o.z) < Math.hypot(q.x - o.x, q.z - o.z))) q = p; if (q) { o.x = q.x; o.z = q.z; } return q; };
    const dry = (x, z) => { const f = __p.dbg.floorAt(x, z); return !!f && !f.swim; };
    for (let i = 0; i < 60 && B().mode !== 'sail'; i++) await wait(200);
    // (a story that starts at sea begins with a look ahead: she steers only after that)
    for (let i = 0, seen = false; i < 60; i++) { const c = B().cine || B().film; if (c && !seen) say.push('     (the look ahead has the boat)'); if (c) seen = true; else if (seen) break; await wait(200); }
    // (brought in at a jetty by the last round: back in, and out)
    const sails = async () => { if (B().mode === 'sail') return; for (let i = 0; i < 40 && B().mode; i++) await wait(100); __p.toyDo('boot', 'launch', 'regenboog'); for (let i = 0; i < 40 && B().mode !== 'sail'; i++) await wait(100); };
    const kinds = {};
    for (const o of things()) { const k = [o.r, o.l || 0].join('/'); (kinds[k] ||= []).push({ ...o }); }
    say.push('things: ' + JSON.stringify(Object.fromEntries(Object.entries(kinds).map(([k, v]) => [k, v.length]))));
    for (const [k, list] of Object.entries(kinds)) for (const [i, it] of list.slice(0, ${QUICK} ? (k === '1.5/0' ? 1 : 0) : 2).entries()) for (const on of [0, 1]) {
      let worst = 9, stuck = 0, longest = 0, n = 0, jump = 0;
      for (let s = 0; s < ${SIDES}; s++) {
        const o = again(it) || it, u = s / ${SIDES} * 6.283 + 0.2, far = 5 + (o.l || 0), at = [o.x + Math.cos(u) * far, o.z + Math.sin(u) * far], goal = on ? [o.x, o.z] : [o.x - Math.cos(u) * far, o.z - Math.sin(u) * far];
        if ([at, goal].some(([x, z]) => [0, 1, 2, 3].some(q => dry(x + Math.cos(q * 1.57) * 2, z + Math.sin(q * 1.57) * 2))) && !on) continue;
        if (dry(...at)) continue;
        n++; await sails(); __p.toyDo('boot', 'goTo', at[0], at[1], Math.atan2(goal[1] - at[1], -(goal[0] - at[0])) + Math.PI, 2); await wait(30); __p.sail(...goal);
        const t0 = __p.clock(); let last = B().boat, done = false, tl = t0;
        while (__p.clock() - t0 < 11) { await new Promise(requestAnimationFrame); const b = B(), q = again(it), c = __p.clock(); if (!q) break; if (b.mode !== 'sail') { done = 1; break; } worst = Math.min(worst, gap(b, q)); jump = Math.max(jump, Math.hypot(b.boat[0] - last[0], b.boat[1] - last[1]) / Math.max(0.008, c - tl)); last = b.boat; tl = c; if (Math.hypot(b.boat[0] - goal[0], b.boat[1] - goal[1]) < 1.4) { done = true; break; } if (on && b.v < 0.3 && c - t0 > 3) { done = true; break; } }
        longest = Math.max(longest, __p.clock() - t0); if (!done) { stuck++; const b = B(); say.push('     from ' + at.map(v => v.toFixed(1)) + ' to ' + goal.map(v => v.toFixed(1)) + ' round ' + [o.x, o.z].map(v => v.toFixed(1)) + ' it is at ' + b.boat.map(v => v.toFixed(1)) + ' v' + b.v.toFixed(1) + ' a' + b.a.toFixed(1) + ' ' + b.mode); }
      }
      say.push((worst < -0.03 || stuck || jump > 7 ? 'FAIL ' : 'ok   ') + k + ' no ' + i + (on ? ' tap on it' : ' tap beyond') + ': ' + n + ' sides, gap ' + worst.toFixed(2) + ', not past it ' + stuck + ', longest ' + longest.toFixed(1) + ' s, fastest ' + jump.toFixed(1));
    }
    // whoever is in the water by the islands: they only count when the boat is near (paper.js seaAfloat)
    for (const [name, x, z] of [['mermaid', 56.3, 17.7], ['snorkeller', 67.1, 42.7], ['buoy', 72.7, 42.4], ['duck', 61.1, 46], ['beach ball', 58, 44.6], ['seals', 74.5, 49]]) {
      let worst = 9, n = 0, held = 0, seen = new Set();
      for (let s = 0; s < 6; s++) {
        const u = s / 6 * 6.283 + 0.4, at = [x + Math.cos(u) * 4, z + Math.sin(u) * 4], goal = [x - Math.cos(u) * 4, z - Math.sin(u) * 4];
        if ([0, 1, 2, 3, 4].some(q => dry(at[0] + (q && Math.cos(q * 1.57) * 1.5), at[1] + (q && Math.sin(q * 1.57) * 1.5)))) continue;
        n++; await sails(); __p.toyDo('boot', 'goTo', at[0], at[1], Math.atan2(goal[1] - at[1], -(goal[0] - at[0])) + Math.PI, 1); await wait(80); __p.sail(...goal);
        const t0 = __p.clock(); while (__p.clock() - t0 < 6) { await new Promise(requestAnimationFrame); const b = B(); if (b.mode !== 'sail') break; for (const q of things()) if (Math.hypot(q.x - x, q.z - z) < 3) { seen.add(q.x.toFixed(0) + ' ' + q.z.toFixed(0)); if (__p.clock() - t0 > 0.3) worst = Math.min(worst, gap(b, q)); } if (Math.hypot(b.boat[0] - goal[0], b.boat[1] - goal[1]) < 1.6) break; }
      }
      say.push((worst < -0.05 ? 'FAIL ' : 'ok   ') + name + ': ' + n + ' sides, ' + seen.size + ' of them in the list, gap ' + worst.toFixed(2));
    }
    // between a boat and the shore: a thing with land not far from it, our boat in the gap, then out to open sea
    let tight = 0, out = 0;
    for (const o of things()) { for (let q = 0; q < 24 && tight < 8; q++) { const u = q / 24 * 6.283; let d = 0; while (d < 6 && !dry(o.x + Math.cos(u) * d, o.z + Math.sin(u) * d)) d += 0.2; if (d >= 6 || d < 1.6 || ${QUICK}) continue;
        if ([4, 5.5, 7].some(k => dry(o.x - Math.cos(u) * k, o.z - Math.sin(u) * k))) continue;
        tight++; await sails(); __p.toyDo('boot', 'goTo', o.x + Math.cos(u) * (o.r + d) / 2, o.z + Math.sin(u) * (o.r + d) / 2, u + 1.6, 0); await wait(60); let into = 9;
        // (pushed at the shore first, as a child would)
        __p.sail(o.x + Math.cos(u) * d, o.z + Math.sin(u) * d); for (let i = 0; i < 12; i++) { await wait(40); if (i > 5) into = Math.min(into, gap(B(), again(o) || o)); }
        const goal = [o.x - Math.cos(u) * 7, o.z - Math.sin(u) * 7]; __p.sail(...goal); const t0 = __p.clock(); let ok = false; while (__p.clock() - t0 < 14) { await wait(40); const b = B(); if (b.mode !== 'sail' || Math.hypot(b.boat[0] - goal[0], b.boat[1] - goal[1]) < 2) { ok = true; break; } }
        say.push('     in the gap: ' + into.toFixed(2)); if (ok) out++; else say.push('     held at ' + B().boat.map(v => v.toFixed(1)) + ' by ' + JSON.stringify(o)); for (let i = 0; i < 80 && B().mode !== 'sail'; i++) { if (!B().mode) { __p.tap('boot'); } await wait(200); if (i > 20) break; } break; } }
    say.push((out === tight ? 'ok   ' : 'FAIL ') + 'out from between a thing and the shore: ' + out + ' of ' + tight);
    } catch (e) { window.__say.push('FAIL ' + e.stack); } window.__done = true; })(); 1`);
  for (let i = 0; i < 400 && !(await t.ev('!!window.__done')); i++) {
    await t.sleep(1500);
    for (const l of JSON.parse(await t.ev('JSON.stringify(window.__say.splice(0))'))) console.log(l);
  }
  for (const l of JSON.parse(await t.ev('JSON.stringify(window.__say.splice(0))'))) console.log(l);
  await t.ev(`__p.speed(1); __p.toyDo('boot', 'goTo', 74.7, 43.2, 3.1, 1); __p.sail(69, 41.6)`);
  await t.sleep(1800);
  await t.shot('tmp-shots/boat-round.png');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
