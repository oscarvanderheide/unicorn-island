// The village's walks with real taps at a phone's size (docs/islands/dorp-v3-plan.md, "Crossings and walks"): from each
// place to the next along its lane, there and back, a finger taps the furthest ground along the way that it can reach
// (not under a button, not at the very edge). It counts the taps of each leg; more than four is too many. A picture is
// kept at the end of every leg (tmp-shots/walk-<n>-<leg>.png), so the walk can be looked at in order.
//   SERVE=8818 PORT=9418 node cdp.mjs tests/t-dorp-walk.mjs        ONLY=home (a walk by name)   BACK=0 (one way only)
const P = {
  door: [-9.9, -11.5],
  bend: [-4.5, -9.7],
  stairfoot: [-4.1, -3.9],
  corner: [-2.0, -0.9],
  square: [-0.6, 1.4],
  westrim: [-5.0, 1.1],
  arch: [-13.0, -0.8],
  fork: [-18.4, -0.8],
  play: [-22.6, -6.6],
  pondbank: [-23.5, 3.2],
  hut: [-37.4, 5.9],
  southrim: [-0.4, 3.8],
  bridge1n: [-1.9, 6.5],
  bridge1s: [-1.9, 9.4],
  well: [-1.9, 16.2],
  shed: [2.4, 18.6],
  bridge2s: [4.6, 10.4],
  bridge2n: [4.6, 7.3],
  eastrim: [4.6, 3.4],
  jetty: [9.6, 7.3],
  meadow: [12.6, 4.05],
  eastlane: [8.8, 3.5],
  forest: [10.2, -8.4],
  pole: [12.4, -6.1]
};
const WALKS = {
  home: ['door', 'bend', 'stairfoot', 'corner', 'square'],
  park: ['square', 'westrim', 'arch', 'fork', 'play'],
  hut: ['fork', 'pondbank', 'hut'],
  gardens: ['square', 'southrim', 'bridge1n', 'bridge1s', 'well', 'shed'],
  jetty: ['eastrim', 'jetty'],
  meadow: ['square', 'eastlane', 'meadow'],
  forest: ['eastlane', 'forest'],
  zipline: ['pole', 'eastlane', 'square']
};
// the lanes' own bends between two places, where a straight line would leave the lane
const VIA = {
  'door-bend': [[-10.3, -11.0], [-8.6, -10.3], [-6.25, -10.2]],
  'bend-stairfoot': [[-4.1, -8.4], [-4.1, -6.2]],
  'stairfoot-corner': [[-3.8, -3.0], [-3.1, -1.9]],
  'westrim-arch': [[-7.6, 1.75], [-10.6, 0.6], [-12.0, -0.3]],
  'arch-fork': [[-14.2, -1.25], [-16.0, -1.6]],
  'fork-play': [[-19.3, -1.7], [-20.4, -3.6], [-21.2, -5.6]],
  'fork-pondbank': [[-20.4, -0.7], [-22.2, 0.3], [-23.4, 1.6]],
  'pondbank-hut': [[-25.0, 4.3], [-26.2, 4.6], [-29.4, 4.6], [-32.2, 4.6], [-35.2, 4.6]],
  'southrim-bridge1n': [[-1.5, 5.8]],
  'bridge1s-well': [[-1.9, 11.0], [-1.9, 13.2]],
  'well-shed': [[-1.9, 17.4], [-1.3, 18.9], [0.1, 19.5], [1.2, 19.4]],
  'shed-bridge2s': [[1.2, 17.4], [0.0, 15.0], [0.0, 12.2], [3.0, 11.6]],
  'bridge2n-eastrim': [[5.0, 5.9]],
  'eastrim-jetty': [[5.0, 5.2], [7.4, 6.0]],
  'eastlane-meadow': [[11.0, 3.95]],
  'eastlane-forest': [[10.9, 3.0], [10.6, 0.6], [10.5, -1.8], [10.6, -4.4], [10.3, -6.6]],
  'pole-eastlane': [[11.4, -4.6], [10.6, -1.8], [10.6, 0.6], [10.9, 3.0]],
  'square-eastlane': [[4.2, 1.2], [6.4, 2.4]]
};
const via = (a, b) => VIA[`${a}-${b}`] || (VIA[`${b}-${a}`] ? VIA[`${b}-${a}`].slice().reverse() : []);
export default async function (t) {
  const W = 750,
    H = 313,
    fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  await t.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8818}/game/?set=dorp`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1500);
  await t.ev(`__p.speed && __p.speed(${process.env.SPEED || 3})`);
  // where a finger may tap: not the buttons in the corners, not the edge
  const tappable = (x, y) =>
    x > 0.05 * W &&
    x < 0.95 * W &&
    y > 0.12 * H &&
    y < 0.92 * H &&
    !(x > 0.84 * W && y > 0.66 * H) &&
    !(x > 0.76 * W && y < 0.3 * H) &&
    !(x < 0.14 * W && y > 0.66 * H);
  let bad = 0,
    n = 0;
  const leg = async (a, b, first) => {
    const to = [...via(a, b), P[b]];
    if (first) {
      await t.ev(`__p.placeAt(${P[a][0]}, ${P[a][1]})`);
      await t.sleep(3500);
    }
    let taps = 0,
      g = (await t.ev('__p.info()')).girl,
      nearest = 99;
    const far = () => {
      const d = Math.hypot(g[0] - P[b][0], g[1] - P[b][1]);
      nearest = Math.min(nearest, d);
      return d;
    };
    while (far() > 1.5 && nearest > 1.5 && taps < 7) {
      // the furthest point of the way still ahead of her that a finger can reach
      const end = P[b],
        left = q => Math.hypot(q[0] - end[0], q[1] - end[1]),
        here = [g[0], g[1]],
        // (the way's points not yet passed: from the one after the nearest point to her on)
        near = to.reduce((m, q, i) => (Math.hypot(q[0] - here[0], q[1] - here[1]) < Math.hypot(to[m][0] - here[0], to[m][1] - here[1]) ? i : m), 0),
        way = [here, ...to.slice(left(to[near]) < left(here) ? near : near + 1)];
      const me = await t.ev(`__p.screenOf(${g[0]}, ${g[2] || 0}, ${g[1]})`);
      // (and a little past the goal, as a finger aims: the goal itself may lie under her own card)
      {
        const a = way[way.length - 2],
          b = way[way.length - 1],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        way.push([b[0] + ((b[0] - a[0]) / l) * 2.2, b[1] + ((b[1] - a[1]) / l) * 2.2]);
      }
      let pick = null;
      // (on the way itself; and when that all lies behind her own card or her unicorn's, as it does walking straight
      // away from a low camera, a little to one side of it, where a finger goes then)
      for (const off of [0, 0.7, -0.7]) {
      if (pick) break;
      outer: for (let i = 0; i < way.length - 1; i++)
        for (let k = 0.05; k <= 1.001; k += 0.05) {
          const x = way[i][0] + (way[i + 1][0] - way[i][0]) * k + off,
            z = way[i][1] + (way[i + 1][1] - way[i][1]) * k,
            y = await t.ev(`__p.dbg.heightAt(${x}, ${z}) ?? 0`),
            s = await t.ev(`__p.screenOf(${x}, ${y}, ${z})`);
          // (not on her own card: a tap there is a tap on her; and only ground she sees: on a hedge, a house or a
          // flower the finger does something else)
          if (!s || !tappable(s[0], s[1]) || (Math.abs(s[0] - me[0]) < 26 && s[1] > me[1] - 62 && s[1] < me[1] + 16)) {
            if (pick && !s) break outer;
            continue;
          }
          const hit = await t.ev(`__p.tapPoint(${s[0]}, ${s[1]})`);
          if (Array.isArray(hit) && Math.hypot(hit[0] - x, hit[1] - z) < 0.7) pick = s;
          else if (process.env.DEBUG) console.log('   no', x.toFixed(1), z.toFixed(1), JSON.stringify(hit && hit.map ? hit.map(v => +v.toFixed(1)) : hit));
        }
      }
      if (!pick) break;
      await t.click(pick[0], pick[1]);
      taps++;
      // (until she stands still, or long enough)
      let last = g;
      for (let w = 0; w < 14; w++) {
        await t.sleep(450);
        g = (await t.ev('__p.info()')).girl;
        far();
        if (w > 1 && Math.hypot(g[0] - last[0], g[1] - last[1]) < 0.02) break;
        last = g;
      }
    }
    await t.sleep(1800);
    const ok = (far() <= 1.5 || nearest <= 1.5) && taps <= 4,
      info = await t.ev('__p.info()');
    if (!ok) bad++;
    n++;
    console.log((ok ? 'ok   ' : 'HARD ') + `${a} -> ${b}`.padEnd(24), 'taps', taps, 'shot', info.shot, 'at', g[0].toFixed(1), g[1].toFixed(1));
    await t.shot(`tmp-shots/walk-${String(n).padStart(2, '0')}-${a}-${b}.png`);
  };
  for (const [name, stops] of Object.entries(WALKS)) {
    if (process.env.ONLY && process.env.ONLY !== name) continue;
    console.log('--- ' + name);
    for (let i = 0; i < stops.length - 1; i++) await leg(stops[i], stops[i + 1], i === 0);
    if (process.env.BACK === '0') continue;
    console.log('--- ' + name + ', back');
    for (let i = stops.length - 1; i > 0; i--) await leg(stops[i], stops[i - 1], false);
  }
  // the brook is crossed by its two footbridges only: with their planks taken out of it, a flood over the ground from the
  // north bank (by her own rule: dry ground free of solids, no step higher than 0.34) must not come out on the south bank
  // anywhere from the pond's rim to the surf. Water is left out: the pond's open middle and the sea are hers to swim.
  if (!process.env.ONLY || process.env.ONLY === 'brook') {
    const r = await t.ev(`(() => {
      const H = __p.dbg.heightAt, F = __p.dbg.dryFree, st = 0.12, x0 = -17.9, x1 = 11.5, z0 = 2.4, z1 = 20.6;
      const deck = (x, z) => (Math.abs(x + 1.9) < 0.8 && z > 6.8 && z < 9.1) || (Math.abs(x - 4.6) < 0.8 && z > 7.55 && z < 10.1);
      const seen = new Map(), key = (i, j) => i * 4096 + j, at = (i, j) => [x0 + i * st, z0 + j * st];
      const seed = [Math.round((-8 - x0) / st), Math.round((6.4 - z0) / st)], todo = [seed];
      seen.set(key(...seed), H(...at(...seed)));
      while (todo.length) {
        const [i, j] = todo.pop(), h = seen.get(key(i, j));
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const [x, z] = at(i + a, j + b);
          if (x < x0 || x > x1 || z < z0 || z > z1 || seen.has(key(i + a, j + b)) || deck(x, z)) continue;
          const g = H(x, z);
          if (g === null || !F(x, z, h)) continue;
          seen.set(key(i + a, j + b), g);
          todo.push([i + a, j + b]);
        }
      }
      const got = (x, z) => seen.has(key(Math.round((x - x0) / st), Math.round((z - z0) / st)));
      return { cells: seen.size, north: [[-12, 5], [3, 6.6], [7.5, 9.5]].map(q => got(...q)), south: [[-12.4, 7.4], [-8, 9.5], [1.5, 9.4], [6.3, 11.3], [6.6, 13.6]].map(q => got(...q)) };
    })()`);
    const ok = r.north.every(Boolean) && !r.south.some(Boolean);
    if (!ok) bad++;
    console.log((ok ? 'ok   ' : 'FAIL ') + 'the brook is crossed only over its bridges', JSON.stringify(r));
  }
  console.log(bad ? `${bad} things are wrong` : 'every leg can be tapped');
}
