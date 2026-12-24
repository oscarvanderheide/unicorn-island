// The candy island's story from the town on, by a real finger on the ground and on the things, nothing set by hand:
//   PART=middle    the bear's clue, one sweet from the bakery, the lamb down with nine balloons, away to the village and a reload,
//                  their own paper, the bear wraps, the hats
//   PART=friends   in the cloud wood: a balloon dragged onto her sister and onto the baby, who then will not come down
//   PART=around    after the story: once round the tall cake
// Stills: tests/tmp/story      PART=middle node cdp.mjs tests/t-paper-candystory.mjs
export default async function (t) {
  const fs = await import('node:fs'),
    dir = 'tests/tmp/story',
    part = process.env.PART || 'middle',
    O = [155.049, 53.53],
    W = 750,
    H = 313;
  fs.mkdirSync(dir, { recursive: true });
  const ok = (c, m) => (console.log((c ? 'ok   ' : 'FAIL ') + m), !!c),
    shot = n => t.shot(`${dir}/${part}-${n}.png`),
    toy = n => t.ev(`__p.toy('${n}')`),
    wood = () => toy('wolkenbos'),
    until = async (get, f, secs = 15) => {
      for (const t0 = Date.now(); Date.now() - t0 < secs * 1000; await t.sleep(120)) {
        const v = await get();
        if (v && f(v)) return v;
      }
      return null;
    },
    mouse = (type, x, y) =>
      t.send('Input.dispatchMouseEvent', {
        type,
        x,
        y,
        button: 'left',
        buttons: type === 'mouseReleased' ? 0 : 1,
        clickCount: 1
      }),
    load = async () => {
      await t.sleep(3000);
      for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
      await t.sleep(2500);
      // (the test page's own readout lies over the ground at the foot of the picture)
      await t.ev(
        `(() => { const e = document.getElementById('devfast'); if (e) (e.parentElement === document.body ? e : e.parentElement).style.display = 'none'; })()`
      );
    },
    me = async () => {
      const g = (await t.ev('__p.info()')).girl;
      return [g[0] - O[0], g[1] - O[1]];
    },
    open = (x, y) =>
      x > 0.05 * W &&
      x < 0.95 * W &&
      y > 0.12 * H &&
      y < 0.95 * H &&
      !(x > 0.84 * W && y > 0.66 * H) &&
      !(x > 0.66 * W && y < 0.3 * H) &&
      !(x < 0.18 * W && y < 0.3 * H),
    on = (x, z, up = 0) =>
      t.ev(`__p.point(${O[0] + x}, (__p.dbg.heightAt(${O[0] + x}, ${O[1] + z}) ?? 0) + ${up}, ${O[1] + z})`);
  /** along these points of the island by taps on the ground, each as far ahead as a finger can reach */
  const walk = async (way, near = 1) => {
    let i = 0,
      taps = 0;
    for (; taps < way.length * 4 + 4;) {
      const p = await me();
      // (she may cut a corner: past any later point, the ones before it are done)
      for (let n = way.length - 1; n >= i; n--)
        if (Math.hypot(p[0] - way[n][0], p[1] - way[n][1]) < (n < way.length - 1 ? 1.6 : near)) i = n + 1;
      if (i === way.length) return taps;
      const path = [p, ...way.slice(i)];
      let pick = null;
      far: for (let n = 0; n < path.length - 1; n++)
        for (let k = 0.1; k <= 1.001; k += 0.1) {
          const s = await on(
            path[n][0] + (path[n + 1][0] - path[n][0]) * k,
            path[n][1] + (path[n + 1][1] - path[n][1]) * k
          );
          if (s && open(s[0], s[1]) && !(await t.ev(`__p.direct(${s[0]}, ${s[1]})`))) pick = s;
          else if (pick) break far;
        }
      if (!pick) break;
      await t.click(pick[0], pick[1]);
      taps++;
      let was = null;
      for (let n = 0; n < 14; n++) {
        await t.sleep(450);
        const q = await me();
        if (was && Math.hypot(q[0] - was[0], q[1] - was[1]) < 0.05) break;
        was = q;
      }
    }
    const p = await me();
    ok(
      false,
      `stuck at ${p.map(v => v.toFixed(1))} on the way to ${way[Math.min(i, way.length - 1)]} (${(await t.ev('__p.info()')).shot})`
    );
    await shot('stuck-' + way[way.length - 1].join('_'));
    return taps;
  };
  await t.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(400);
  const point = `Candy island: ${part === 'around' ? 'the parrot and the drums' : 'the town, the doors open'}`;
  ok(await t.ev(`__p.storyPoint('${point}')`), point);
  await load();
  const P = Object.fromEntries(
    Object.entries(await t.ev(`__p.places('regenboog')`)).map(([k, v]) => [k, [v[0] - O[0], v[1] - O[1]]])
  );

  // (ZONES=1: tries the bend's camera off the cloud wood's ground, before set-regenboog.js has it)
  const zones = () =>
    t.ev(`(() => { const q = __p.dbg.sets().find(s => s.name === 'regenboog').shots, o = [${O}], a = q.find(s => s.name === 'westbocht'), b = q.find(s => s.name === 'wolkenbos');
      const top = a.zone[1]; a.zone = [a.zone[0], o[1] + 14.9, a.zone[2], a.zone[3]]; b.zone = [b.zone[0], top, a.zone[2], b.zone[3]]; return [a.zone, b.zone]; })()`);
  if (process.env.ZONES) console.log('zones', JSON.stringify(await zones()));

  /** a bud held until it is full; false when none can be reached */
  const pickOne = async () => {
    const b = (await wood()).buds.filter(q => q && open(...q.at))[0];
    if (!b) return false;
    await mouse('mousePressed', ...b.at);
    await until(wood, z => (z.buds.find(q => q?.i === b.i)?.size || 1) > 0.93, 4);
    await mouse('mouseReleased', ...b.at);
    await t.sleep(250);
    return true;
  };
  const pickTo = async n => {
    for (let i = 0; i < n * 3 && (await wood()).n < n; i++) if (!(await pickOne())) await t.sleep(800);
    return (await wood()).n;
  };
  const errors = () =>
    console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 5)));

  if (part === 'around') {
    await t.ev(`__p.placeAt(...__p.places('regenboog').square)`);
    await t.sleep(2500);
    const c = [-6, 14],
      r = 5.2,
      a0 = Math.atan2((await me())[1] - c[1], (await me())[0] - c[0]);
    let taps = 0;
    for (let k = 1; k <= 8; k++) {
      const a = a0 + (k * Math.PI) / 4;
      taps += await walk([[c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]], 1.5);
      if (k % 2) await shot('at-' + k);
    }
    ok(true, `round the cake in ${taps} taps`);
    return errors();
  }
  const toWood = [[-10.9, 19.4], [-14.4, 19.7], [-17.6, 18.2], [-17.6, 15], P.cloudwood];
  if (part === 'friends') {
    await walk(toWood);
    ok((await pickTo(3)) >= 3, 'three picked by finger');
    ok(await until(wood, z => z.riders.some(r => r[3]), 15), 'her sister comes');
    await t.sleep(3000);
    /** the nearest balloon of her bunch dragged onto somebody */
    const drag = async who => {
      const b = (await wood()).bunch.find(q => open(...q)),
        s = await wood(),
        g = s.where[who === 'zus' ? s.riders.findIndex(r => r[3]) : 1];
      if (!b || !g) return;
      await mouse('mousePressed', ...b);
      for (let k = 1; k <= 8; k++)
        (await mouse('mouseMoved', b[0] + ((g[0] - b[0]) * k) / 8, b[1] + ((g[1] - b[1]) * k) / 8), await t.sleep(60));
      await mouse('mouseReleased', ...g);
      await t.sleep(500);
    };
    await drag('zus');
    ok(
      (await wood()).riders.some(r => r[3] && r[1] > 0),
      'dragged onto her sister: tied on'
    );
    await shot('1-sister');
    for (let i = 0; i < 9 && (await wood()).riders[1][1] < 3; i++) {
      if (!(await wood()).n) await pickTo(1);
      await drag('uni');
    }
    console.log('riders', JSON.stringify((await wood()).riders));
    ok(await until(wood, z => z.riders[1][2] > 0.8, 8), 'dragged onto the baby: she hangs');
    await shot('2-baby');
    // (her balloons let go by a tap on each)
    const high = (await wood()).riders[1][2];
    await t.ev(`__p.toyDo('wolkenbos', 'loose', __p.toy('wolkenbos').riders[1][0])`);
    await t.sleep(1500);
    const q = (await wood()).riders[1];
    ok(q[1] === 0 && q[2] > 0.5, `without balloons she stays up a while (${high} -> ${q[2]})`);
    await shot('3-stays-up');
    ok(await until(wood, z => z.riders[1][2] < 0.05, 15), 'and is down again');
    return errors();
  }

  /* ---- the bear and his clue ---- */
  await walk([[-2.6, 18.6], P.bear]);
  ok(
    await until(
      () => toy('vouwtaart'),
      q => q.found,
      8
    ),
    'she walks up to the bear: found'
  );
  ok(
    await until(
      () => toy('vouwtaart'),
      q => q.thinks !== null,
      8
    ),
    'he thinks of what is missing'
  );
  await t.sleep(500);
  await shot('1-clue');
  await t.sleep(9000);

  /* ---- the bakery ---- */
  await walk(
    [
      [-6, 19.4],
      [-9.6, 17.6],
      [-10.4, 13.2]
    ],
    1.4
  );
  await shot('2-by-the-bakery');
  const inside = () => t.ev(`!!document.getElementById('sweetworks')`);
  for (const [x, up, z] of [
    [-10.9, 1, 7.8],
    [-10.9, 1.6, 7.6],
    [-10.4, 0.8, 7.8]
  ]) {
    const p = await on(x, z, up);
    if (open(...p)) await t.click(...p);
    if (await until(inside, v => v, 8)) break;
  }
  if (!ok(await inside(), 'a finger on the bakery: she goes in')) await t.ev(`__p.tap('snoepwerk')`);
  await t.sleep(1500);
  await t.ev(`import('/game/sweetroad.js').then(m => { window.__w = m.works; })`);
  const things = [
    [190, 120],
    [440, 60],
    [250, 120]
  ];
  for (let i = 0; i < 3; i++) {
    await until(
      () => t.ev(`__w.balls.some(b => b.st === 'free' && Math.abs(b.x - __w.stops[${i}]) < 20 && b.still > 0.3)`),
      v => v,
      15
    );
    await t.sleep(700);
    await t.click(...things[i]);
    await t.sleep(2400);
    if (i === 1) await shot('3-bakery');
    await t.click(
      ...(await t.ev('(b => [(b.x - __w.view.x) * __w.view.k, (b.y - __w.view.y) * __w.view.k])(__w.balls[0])'))
    );
  }
  ok(
    await until(
      () => t.ev('__w.balls.some(b => b.x > 2600 && b.still > 0.3)'),
      v => v,
      15
    ),
    'one sweet on the plate'
  );
  await t.click(719, 31);
  ok(
    await until(
      () => toy('feesttafel'),
      q => q.sweets >= 1 && !q.flying,
      12
    ),
    'her sweet lies on the table'
  );
  await t.sleep(1500);
  await shot('4-table-with-sweet');

  /* ---- the cloud wood ---- */
  await walk([[-9.6, 18.4], ...toWood]);
  ok((await pickTo(6)) >= 6, 'six picked by finger');
  await t.sleep(2500);
  await shot('5-six');
  const got = await pickTo(9);
  ok(got >= 9, `nine picked by finger, hanging (${got})`);
  if ((await wood()).lamb === 'up') {
    // (under the lamb: a tap on the ground there)
    const P2 = [P.cloudwood[0] + 0.6, P.cloudwood[1] - 1.7];
    for (let i = 0; i < 4 && !(await until(wood, z => z.lamb === 'with', 5)); i++) {
      const p = await on(...P2);
      console.log('tap under the lamb', p.map(Math.round), JSON.stringify((await me()).map(v => +v.toFixed(1))));
      if (p[1] < 305) await t.click(...p);
      else await t.click(Math.min(700, Math.max(60, p[0])), 285);
    }
  }
  ok(await until(wood, z => z.lamb === 'with', 8), 'the lamb hops on');
  await shot('6-lamb');
  for (let i = 0; i < 14 && (await wood()).n > 4; i++) {
    const b = (await wood()).bunch.find(q => open(...q));
    if (b) await t.click(...b);
    await t.sleep(500);
  }
  ok(await until(wood, z => z.lamb === 'home', 20), 'down again with the lamb');

  /* ---- away while its three balloons are still flying, and a reload ---- */
  await t.sleep(900);
  await t.ev(`__p.placeAt(...__p.places('dorp').start || Object.values(__p.places('dorp'))[0])`);
  await t.sleep(5000);
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await load();
  if (process.env.ZONES) await zones();
  await t.ev(`__p.placeAt(...__p.places('regenboog').table)`);
  await t.sleep(5000);
  const kept = await toy('feesttafel');
  ok(kept.sweets >= 1 && !kept.flying, 'away, loaded again and back: ' + JSON.stringify(kept));
  ok(
    (await wood()).lamb === 'home' && !(await wood()).n,
    'the lamb is home, no balloons left hanging: ' + JSON.stringify((await wood()).riders.map(r => r[1]))
  );
  await shot('7-back-at-the-table');

  /* ---- the paper works ---- */
  await walk([[-9.6, 17.6], [-6, 19.4], [-1, 19.4], [3, 20.6], [7.6, 19.2], [11.6, 13.6], [12.6, 9.8], P.paint], 1.3);
  const C = [P.paint[0] + 4, P.paint[1] - 0.2];
  for (const [x, z] of [
    [-2.4, 1.0],
    [-0.4, 0.8],
    [1.0, 0.2],
    [-0.6, -0.6],
    [-2.4, -1.0],
    [-0.8, 0.1],
    [0.6, 0.7]
  ]) {
    const p = await on(C[0] + x, C[1] + z);
    await t.click(...p);
    await t.sleep(1900);
  }
  const a = await toy('verf');
  ok(a.onSheet >= 5 && a.hooves > 0, `prints of both on the sheet: ${JSON.stringify(a)}`);
  await shot('8-prints');
  await t.click(...(await on(C[0] + 1.95, C[1], 0.4)));
  await t.sleep(2200);
  const b = await toy('verf');
  ok(b.paper > 0, `a finger on the roll: wrapped ${b.wrapped}, paper for the table`);
  await shot('9-wrapped');
  await t.sleep(5000);

  /* ---- the bear wraps, and the party begins ---- */
  await walk(
    [
      [12.6, 9.4],
      [11.6, 13.6],
      [7.6, 19.2],
      [3, 20.6],
      [-1, 19.4]
    ],
    1.4
  );
  ok(
    await until(
      () => toy('vouwtaart'),
      q => q.wrapped,
      25
    ),
    'all three are there: the bear wraps'
  );
  await t.sleep(1500);
  await shot('10-evening');
  for (let i = 0; i < 4 && (await toy('vouwtaart')).ph !== 'hats'; i++) {
    await t.click(...(await on(P.bear[0] + 1.6, P.bear[1] - 1.2, 1)));
    await until(
      () => toy('vouwtaart'),
      q => q.ph === 'hats',
      5
    );
  }
  const h = await until(
    () => toy('vouwtaart'),
    q => q.button,
    20
  );
  ok(h, 'a finger on the bear: hats, and he holds out the button');
  await t.sleep(500);
  await shot('11-button');
  errors();
}
