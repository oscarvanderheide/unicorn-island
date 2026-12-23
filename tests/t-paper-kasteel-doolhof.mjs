// The rose maze (game/rozendoolhof.js, docs/islands/kasteel-plan.md 3).
//   ONLY=rules  no browser play: every arrangement she can come to has a way out, and the shortest way
//   ONLY=look   a picture at each landmark
//   ONLY=walk   the whole way with real taps: five quarters, from the fork to the stairs, the unicorn with her
//   ONLY=hand   an arm turned by a finger, half a push that falls back, the unicorn over a closed hedge
//   SERVE=8830 PORT=9430 ONLY=walk node cdp.mjs tests/t-paper-kasteel-doolhof.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765, only = process.env.ONLY || '', ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (x, s) => { for (let i = 0; i < s * 10; i++) { if (await t.ev(x)) return true; await t.sleep(100); } return false; };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test`); await until('!!window.__p', 20); await t.ev(`__p.storyPoint('The castle island: the arch is open')`); await t.sleep(2500); await until('!!window.__p', 20); await t.sleep(700);
  if (!only || only === 'rules') {
    const r = await t.ev(`import('./rozendoolhof.js').then(({ rooms, HANDLE_ROOM, START }) => {
      const key = (r, b) => [...r].sort().join('') + b.join(''), first = { room: 'S', b: START, way: [] }, seen = new Map([[key(rooms('S', START), START), first]]), q = [first];
      while (q.length) { const s = q.shift(), got = rooms(s.room, s.b); HANDLE_ROOM.forEach((h, i) => { if (!got.has(h)) return; const b = s.b.slice(); b[i] ^= 1; const k = key(rooms(h, b), b); if (!seen.has(k)) { const n = { room: h, b, way: [...s.way, i] }; seen.set(k, n); q.push(n); } }); }
      const all = [...seen.values()], out = s => { const vis = new Set(), go = [s]; while (go.length) { const u = go.shift(), got = rooms(u.room, u.b); if (got.has('X')) return true; const k = key(got, u.b); if (vis.has(k)) continue; vis.add(k); HANDLE_ROOM.forEach((h, i) => { if (got.has(h)) { const b = u.b.slice(); b[i] ^= 1; go.push({ room: h, b }); } }); } return false; };
      const wins = all.filter(s => rooms(s.room, s.b).has('X')); return { n: all.length, stuck: all.filter(s => !out(s)).length, short: Math.min(...wins.map(s => s.way.length)), way: wins[0].way, noHandle: all.filter(s => !HANDLE_ROOM.some(h => rooms(s.room, s.b).has(h))).length }; })`);
    ok(r.stuck === 0 && r.noHandle === 0, `${r.n} arrangements, ${r.stuck} without a way out, ${r.noHandle} without a handle; shortest way ${r.short} (${r.way})`);
  }
  const pl = await t.ev(`__p.places('kasteel')`), [OX, OZ] = [pl.maze[0] - 8.9, pl.maze[1] - 0.3], D = () => t.ev(`__p.toy('doolhof')`), shot = n => t.shot(`tmp-shots/kk-${n}.png`);
  const put = async n => { const p = pl[n]; await t.ev(`__p.watch('excuse', 2); __p.placeAt(${p[0]}, ${p[1]}); __p.watch('cut')`); await t.sleep(1500); };
  const tapAt = async (x, z, y = 1.1) => { const p = await t.ev(`__p.point(${x + OX}, ${y}, ${z + OZ})`); if (p[0] < 5 || p[0] > 745 || p[1] < 5 || p[1] > 308) return false; await t.click(...p); return true; };
  // by taps, a few steps at a time, along the way the game itself would find
  const walk = async (x, z) => { for (let i = 0; i < 9; i++) { const g = (await t.ev('__p.info()')).girl, d = Math.hypot(g[0] - x - OX, g[1] - z - OZ); if (d < 0.75) return true; if (!(await tapAt(x, z))) { const k = 2.4 / d; await tapAt(g[0] - OX + (x + OX - g[0]) * k, g[1] - OZ + (z + OZ - g[1]) * k); } for (let k = 0, was = null; k < 14; k++) { await t.sleep(350); const q = (await t.ev('__p.info()')).girl; if (was && Math.hypot(q[0] - was[0], q[1] - was[1]) < 0.05) break; was = q; } } return false; };
  const POSTS = [[7.85, -0.42], [-6.1, -4.7], [-1.15, -5.8]];
  const push = async i => { const [x, z] = POSTS[i], n = (await D()).pushes[i]; for (let k = 0; k < 4; k++) { if (await tapAt(x, z, 1.6)) break; await t.sleep(400); } return (await until(`__p.toy('doolhof').pushes[${i}] > ${n}`, 12)) && until(`__p.toy('doolhof').mode === null`, 6); };
  if (!only || only === 'look') for (const n of ['maze', 'barrow', 'peacock', 'rabbit', 'white', 'stoneuni', 'foot']) { await put(n); await shot('dool-' + n); }
  // what she can walk to in each arrangement, over the real ground: from the arch, with both ramps shut
  if (!only || only === 'reach') {
    const names = ['maze', 'barrow', 'peacock', 'rabbit', 'white', 'stoneuni', 'foot', 'court'], want = { 110: 'maze barrow', '010': 'maze barrow peacock rabbit white', '000': 'maze barrow peacock foot court', '001': 'maze barrow peacock foot court', '011': 'maze barrow peacock rabbit foot court' };
    for (const [k, w] of Object.entries(want)) { await t.ev(`__p.toyDo('doolhof', 'set', { bits: [${[...k]}] })`); await t.sleep(2500); const got = (await t.ev(`(() => { const p = __p.places('kasteel'), n = ${JSON.stringify(names)}, e = __p.reach(0.15, n.map(k => p[k])).extra; return n.filter((k, i) => e[i]); })()`)).join(' '); ok(got === w, `arrangement ${k}: ${got}`); }
  }
  if (!only || only === 'walk') {
    await put('maze');
    const p0 = push(0); await t.sleep(2600); await shot('dool-draai'); ok(await p0, 'the red handle: a quarter');
    const steps = [
      ['the fork to the long way, and into the white garden', [[5.4, -3.0], [2.3, -0.4], [-2.6, -0.4], [-6.0, -2.6]], 1],
      ['back round to the stone unicorn', [[-3, -0.6], [1.7, -0.6], [-0.6, -3.1], [-3, -4.4], [-2.0, -6.1]], 2],
      ['through to the white garden', [[-3.2, -4.5], [-5.4, -3.1]], 1],
      ['back to the stone unicorn', [[-3.4, -4.2], [-2.0, -6.1]], 2]
    ];
    for (const [m, way, h] of steps) { let good = true; for (const [x, z] of way) { const w = await walk(x, z); if (!w) console.log('      not at', x, z, JSON.stringify((await t.ev('__p.info()')).girl.map((v, i) => +(v - [OX, OZ, 0][i]).toFixed(2)))); good = w && good; } ok(good, m); const q = push(h); if (h === 1) { await t.sleep(3200); await shot('dool-ver'); } ok(await q, `handle ${h}: ${JSON.stringify((await D()).bits)}`); }
    ok(await walk(-3, -4.4) && await walk(-0.5, -3.0) && await walk(1.8, -4.4) && await walk(2, -6.4), 'to the foot of the stairs'); await t.sleep(1500); await shot('dool-uit'); const d = await D(); ok(d.room === 'X', `she is there (${d.room}, the unicorn in ${d.uniRoom})`);
  }
  if (!only || only === 'hand') {
    await put('maze'); await t.ev(`__p.watch('excuse', 2); __p.placeAt(${OX + 8.6}, ${OZ - 0.2})`); await t.sleep(1200); const at = a => t.ev(`__p.point(${OX + 7.85 + Math.cos(0) * 0}, 1.62, ${OZ - 0.42})`).then(async () => t.ev(`__p.point(${OX + 7.85 + Math.cos(a) * 0.45}, 1.1, ${OZ - 0.42 + Math.sin(a) * 0.45})`));
    const m = (type, p) => t.send('Input.dispatchMouseEvent', { type, x: p[0], y: p[1], button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
    const drag = async (a0, a1) => { await m('mousePressed', await at(a0)); for (let i = 1; i <= 14; i++) { await m('mouseMoved', await at(a0 + (a1 - a0) * i / 14)); await t.sleep(90); } await t.sleep(500); const d = await D(); await m('mouseReleased', await at(a1)); await until(`__p.toy('doolhof').mode === null`, 8); return d; };
    const b0 = (await D()).bits[0], d1 = await drag(0.1, 1.5); ok(d1.turned > 0.5, `the hedge follows the finger (${d1.turned})`); ok((await D()).bits[0] !== b0, 'and falls into its notch'); const d2 = await drag(1.5, 0.2); ok(d2.turned < -0.5 && (await D()).bits[0] === b0, `and back the other way (${d2.turned})`);
    await t.ev(`__p.toyDo('doolhof', 'set', { bits: [0, 1, 0] })`); await t.ev(`__p.placeAt(${pl.peacock[0]}, ${pl.peacock[1]})`); await t.sleep(900); await t.ev(`__p.toyDo('doolhof', 'set', { bits: [1, 1, 0] })`); await t.ev(`__p.watch('excuse', 1); __p.placeAt(${pl.maze[0]}, ${pl.maze[1]})`); ok(await until(`__p.toy('doolhof').uniRoom === __p.toy('doolhof').room`, 8), 'the unicorn is with her again');
    await put('barrow'); await tapAt(12.2, -3.2, 1.45); await t.sleep(900); await tapAt(12.2, -3.2, 1.45); await t.sleep(600); ok((await t.ev(`__p.toy('slaper')`)).awake, 'the gardener wakes at the second tap'); await shot('dool-wakker');
  }
}
