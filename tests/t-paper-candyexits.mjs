// Candy town: can she get from each area to the next by taps alone (Oscar, 2026-12-18: "its tricky to walk back because we
// need to get like almost outside of the visible part of the screen ... especially difficult when tapping")? For each way
// she stands inside an area and a finger taps the furthest ground it can reach towards the next area: not under the buttons,
// not at the very edge. It counts the taps until the next area's camera is on; more than four is too many.
const O = [155.049, 53.53];
const ALL = [
  // from, where she starts, the way a child would tap along (the set's measure), the area that should come
  [
    'plein',
    [-6, 22.5],
    [
      [-6, 25],
      [-6, 31]
    ],
    'biscuit'
  ],
  [
    'wolkenbos',
    [-19.6, 9.4],
    [
      [-18.6, 12],
      [-17.6, 15],
      [-17.6, 18.2]
    ],
    'westbocht'
  ],
  [
    'westbocht',
    [-17.6, 18.2],
    [
      [-17.6, 15],
      [-18.6, 12],
      [-19.6, 9.4]
    ],
    'wolkenbos'
  ],
  [
    'westbocht',
    [-17.0, 16.6],
    [
      [-17.6, 18.2],
      [-14.4, 19.7],
      [-10.9, 19.4],
      [-7, 18]
    ],
    'plein'
  ],
  [
    'plein',
    [-6, 19],
    [
      [-10.9, 19.4],
      [-14.4, 19.7],
      [-17.6, 18.2]
    ],
    'westbocht'
  ],
  [
    'oostbocht',
    [6.0, 17.5],
    [
      [8.6, 17.4],
      [11.6, 13.6],
      [13.4, 10.0]
    ],
    'palet'
  ],
  [
    'palet',
    [17.0, 9.8],
    [
      [13.4, 10.2],
      [11.6, 13.6],
      [7.6, 19.2]
    ],
    'oostbocht'
  ],
  [
    'oostbocht',
    [6.0, 17.5],
    [
      [7.6, 19.2],
      [3, 20.6],
      [-1, 19.4],
      [-5, 18]
    ],
    'plein'
  ],
  [
    'plein',
    [-6, 19],
    [
      [-1, 19.4],
      [3, 20.6],
      [7.6, 19.2]
    ],
    'oostbocht'
  ]
];
const WAYS = process.env.ONLY ? ALL.filter(w => process.env.ONLY.split(',').includes(`${w[0]}-${w[3]}`)) : ALL;
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8803}/game/?test`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1200);
  await t.ev(`__p.story('Candy island: the town, the doors open')`);
  await t.ev(`__p.speed(${process.env.SPEED || 3})`);
  await t.sleep(3500);
  const W = 750,
    H = 313;
  // where a finger may tap: not the coin and buttons at the top, not the unicorn's button at the bottom right, not the edge
  const tappable = (x, y) =>
    x > 0.05 * W &&
    x < 0.95 * W &&
    y > 0.12 * H &&
    y < 0.92 * H &&
    !(x > 0.84 * W && y > 0.66 * H) &&
    !(x > 0.66 * W && y < 0.3 * H) &&
    !(x < 0.14 * W && y < 0.3 * H) &&
    true;
  // (the test page's own readout lies over the ground at the foot of the picture; the game has none)
  await t.ev(
    `(() => { const e = document.getElementById('devfast'); if (e) (e.parentElement === document.body ? e : e.parentElement).style.display = 'none'; })()`
  );
  let bad = 0;
  for (const [from, at, to, next] of WAYS) {
    await t.ev(`__p.placeAt(${O[0] + at[0]}, ${O[1] + at[1]})`);
    await t.sleep(4500);
    let shot = (await t.ev('__p.info()')).shot,
      taps = 0,
      lows = [];
    while (shot !== next && taps < 6) {
      const g = (await t.ev('__p.info()')).girl;
      const me = await t.ev(`__p.screenOf(${g[0]}, ${(g[2] || 0) + 0.6}, ${g[1]})`);
      lows.push(+(me[1] / H).toFixed(2));
      // the furthest point along the way the finger can reach
      let pick = null;
      // (the way on from her: the points of the way still ahead, closer to its end than she is)
      const here = [g[0] - O[0], g[1] - O[1]],
        end = to[to.length - 1],
        left = q => Math.hypot(q[0] - end[0], q[1] - end[1]),
        way = [here, ...to.filter(q => left(q) < left(here))];
      outer: for (let i = 0; i < way.length - 1; i++)
        for (let k = 0; k <= 1.001; k += 0.05) {
          const x = O[0] + way[i][0] + (way[i + 1][0] - way[i][0]) * k,
            z = O[1] + way[i][1] + (way[i + 1][1] - way[i][1]) * k,
            y = await t.ev(`__p.dbg.heightAt(${x}, ${z}) ?? 0`),
            s = await t.ev(`__p.screenOf(${x}, ${y}, ${z})`);
          if (s && tappable(s[0], s[1])) pick = s;
          else if (pick) break outer;
        }
      if (!pick) break;
      if (process.env.DEBUG)
        console.log(
          '   tap',
          pick.map(v => Math.round(v)),
          'her',
          me.map(v => Math.round(v))
        );
      await t.click(pick[0], pick[1]);
      taps++;
      await t.sleep(400);
      await t.sleep(2600);
      shot = (await t.ev('__p.info()')).shot;
      if (process.env.DEBUG) {
        const q = (await t.ev('__p.info()')).girl;
        console.log('   she is at', (q[0] - O[0]).toFixed(1), (q[1] - O[1]).toFixed(1), shot);
      }
    }
    const ok = shot === next && taps <= 4;
    if (!ok) bad++;
    const e = (await t.ev('__p.info()')).girl;
    console.log(
      (ok ? 'ok   ' : 'HARD ') + `${from} -> ${next}`.padEnd(26),
      'taps',
      taps,
      'now',
      shot,
      'at',
      +(e[0] - O[0]).toFixed(1),
      +(e[1] - O[1]).toFixed(1),
      'her height on screen',
      lows.join(' ')
    );
    if (!ok) await t.shot(`tmp-shots/exit-${from}-${next}.png`);
  }
  console.log(bad ? `${bad} ways are hard to tap` : 'every way can be tapped');
}
