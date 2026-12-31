// Out of a place by taps only (a phone lying down): the way out is asked of the game, then a finger takes the furthest bit
// of it that is in the picture, again and again, until she is there.
//   ROOD=0 node cdp.mjs tests/t-taps-out.mjs      (OFF=1: without the camera's rule that keeps ground below her)
// [set, camera, from which place, to which place]
const WAYS = {
  swine: ['bos', 'zwijnen', 'outfits', 'clearing'],
  // (the beach's outfit shop in the sea: off to the ship and to the boat)
  badhuis: ['strand', 'pier', [83, 26], 'captain'],
  badhuisboot: ['strand', 'pier', [83, 26], [85.8, 33.5]]
};
// (and straight south from a spot: the ones tests/t-south.mjs found, [set, camera, [x, z]])
for (const [n, s, at] of [['eik', 'bos', [29.3, -36.7]], ['kruispunt', 'bos', [-8.7, -40.7]], ['vijver', 'dorp', [-22, 9]], ['ooirand', 'wei', [50.4, 6.7]], ['uitzicht', 'wei', [96.4, 4.7]], ['schip', 'strand', [70.3, 32.1]], ['poort', 'kasteel', [166.1, -29.1]], ['stal', 'kasteel', [172.1, -25.1]], ['molen', 'kasteel', [150.1, 8.9]], ['hof', 'kasteel', [158.1, -11.1]]])
  WAYS[n] = [s, null, at, [at[0], at[1] + +(process.env.FAR || 3.5)]];
export default async function (t) {
  const fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=bos`);
  for (let i = 0; i < 200 && !(await t.ev('!!(window.__p && __p.clock() > 1)')); i++) await t.sleep(300);
  if (process.env.OFF) await t.ev('__p.dbg.noRoom(true)');
  const girl = () => t.ev('(g => [g.x, g.z])(__p.dbg.girl())');
  for (const [name, [set, shot, a, b]] of Object.entries(WAYS)) {
    if (process.env.ONLY && !process.env.ONLY.split(',').includes(name)) continue;
    const places = await t.ev(`__p.dbg.sets().find(s => s.name === '${set}').places`);
    const start = Array.isArray(a) ? a : [places[a][0] + 1, places[a][1] + 0.5];
    await t.ev(`__p.placeAt(${start})`);
    await t.sleep(300);
    await t.ev(`__p.watch('cut')`);
    await t.sleep(1500);
    const from = await girl();
    // the way out, as the game would walk it
    const way = await t.ev(`__p.walkTo(${Array.isArray(b) ? b : places[b]})`);
    await t.ev(`__p.placeAt(${from})`);
    await t.sleep(500);
    console.log(name, await t.ev('__p.shots().on'), 'from', from.map(v => v.toFixed(1)).join(','), 'way', JSON.stringify(way));
    if (!way.length) {
      // (the game names no way: then simply a finger low in the picture, under her and a little to either side)
      let best = 0;
      for (const px of [375, 300, 450]) {
        await t.ev(`__p.placeAt(${a})`);
        await t.sleep(1500);
        const was = await girl();
        await t.click(px, 264);
        for (let w = 0; w < 30 && (await t.sleep(200), await t.ev('!!__p.goal()')); w++);
        best = Math.max(best, (await girl())[1] - was[1]);
      }
      console.log(best > 0.4 ? 'ok  ' : 'FAIL', name, 'a finger low in the picture took her', best.toFixed(1), 'south');
      continue;
    }
    const end = way[way.length - 1];
    let i = 0, tap = 0;
    for (; tap < 10; tap++) {
      const g = await girl();
      if (Math.hypot(g[0] - end[0], g[1] - end[1]) < 0.8) break;
      // points along the way, from where she is nearest to it
      const line = [g, ...way.slice(i)];
      let at = null;
      for (let k = 1; k < line.length; k++) {
        const [a, b] = [line[k - 1], line[k]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.3);
        for (let j = 1; j <= n; j++) {
          const x = a[0] + ((b[0] - a[0]) * j) / n, zz = a[1] + ((b[1] - a[1]) * j) / n;
          if (Math.hypot(x - g[0], zz - g[1]) < 0.6) continue;
          const [px, py] = await t.ev(`__p.point(${x}, __p.dbg.heightAt(${x}, ${zz}) ?? 0, ${zz})`);
          if (px > 90 && px < 660 && py > 0 && py < 272) at = [px, py, x, zz];
        }
      }
      if (!at) {
        console.log('     nothing of the way is in the picture at', g.map(v => v.toFixed(1)).join(','), await t.ev('__p.shots().on'));
        await t.shot(`tmp-shots/to-${name}.png`);
        break;
      }
      if (tap === 2) {
        console.log('     under the finger', await t.ev(`(h => h && JSON.stringify([h.path, h.figure, h.partOf, h.point, h.tap]))(__p.pick(${at[0]}, ${at[1]}))`), 'finger means', at.slice(2).map(v => v.toFixed(1)).join(','), await t.ev(`document.elementFromPoint(${at[0]}, ${at[1]}).outerHTML.slice(0, 80)`));
        await t.shot(`tmp-shots/to-${name}-stuck.png`);
      }
      await t.click(at[0], at[1]);
      for (let w = 0; w < 40 && (await t.sleep(200), await t.ev('!!__p.goal()')); w++);
      await t.sleep(1000);
      const now = await girl();
      while (i < way.length - 1 && way[i][1] < now[1] + 0.2) i++;
      console.log('     tap', tap, g.map(v => v.toFixed(1)).join(','), '->', now.map(v => v.toFixed(1)).join(','), await t.ev('__p.shots().on'), 'finger', Math.round(at[0]), Math.round(at[1]));
    }
    const g = await girl();
    console.log(Math.hypot(g[0] - end[0], g[1] - end[1]) < 1.2 ? 'ok  ' : 'FAIL', name, 'ended at', g.map(v => v.toFixed(1)).join(','), 'of', end.join(','));
  }
}
