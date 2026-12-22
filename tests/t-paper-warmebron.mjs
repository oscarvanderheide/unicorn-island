// The castle's warm springs (game/warmebron.js), played with real touches at the phone's size.
//   ONLY=water  rings and a wake, from the edge   ONLY=duck    dunked, over the lip, under the stone, thrown by a flower
//   ONLY=bath   in and out, cheeks, eyes, splash   ONLY=steam   pushed aside and back, a shape, the bud opens
//   ONLY=cave   the dragon in and out, his rings, the stones; then she goes to the rock face and he is free for it
//   ONLY=look   pictures: the place by day and by night, and the way in
//   SERVE=8832 PORT=9432 ONLY=bath node cdp.mjs tests/t-paper-warmebron.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765,
    only = process.env.ONLY || '',
    fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (x, s) => {
    for (let i = 0; i < s * 10; i++) {
      const v = await t.ev(x);
      if (typeof v === 'string' && v.startsWith('ERR')) {
        console.log('FAIL the page threw: ' + v);
        return false;
      }
      if (v) return true;
      await t.sleep(100);
    }
    return false;
  };
  const wide = process.env.TALL ? { width: 313, height: 750 } : { width: 750, height: 313 };
  await t.send('Emulation.setDeviceMetricsOverride', { ...wide, deviceScaleFactor: 2, mobile: true });
  await t.send('Emulation.setTouchEmulationEnabled', { enabled: true });
  await t.go(`http://127.0.0.1:${port}/game/?test&new&set=kasteel`);
  await until('!!window.__p', 30);
  await t.sleep(2000);
  const pl = await t.ev(`__p.places('kasteel')`),
    OX = pl.west[0] + 16,
    OZ = pl.west[1] + 11;
  if (!(await t.ev(`!!__p.toy('warmebron')`))) return ok(false, 'the springs are not mounted in game/set-kasteel.js');
  await t.ev(`__p.toyDo('orde', 'openGate')`);
  const D = () => t.ev(`__p.toy('warmebron')`),
    Q = `__p.toy('warmebron')`,
    shot = n => t.shot(`tmp-shots/bron-${n}${process.env.TALL ? '-tall' : ''}.png`);
  const put = async (x, z, wait = 3000) => {
    await t.ev(`__p.watch('excuse', 2.5); __p.placeAt(${x + OX}, ${z + OZ}); __p.watch('cut')`);
    await t.sleep(wait);
  };
  const touch = (type, p) =>
    t.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: p[0], y: p[1], id: 1 }] });
  const down = p => touch('touchStart', p),
    to = p => touch('touchMove', p),
    up = () => touch('touchEnd');
  const drag = async (a, b, n = 12, gap = 30) => {
    await down(a);
    for (let i = 1; i <= n; i++) {
      await to([a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]);
      await t.sleep(gap);
    }
  };
  const tap = async p => {
    await down(p);
    await t.sleep(60);
    await up();
  };
  const on = p => p && p[0] > 3 && p[0] < wide.width - 3 && p[1] > 3 && p[1] < wide.height - 3;
  const want = n => !only || only.split(',').includes(n);
  const bath = async () => {
    const s = await D(),
      near = Math.round(Math.hypot(s.at.duck[0] - s.at.water[0], s.at.duck[1] - s.at.water[1]));
    await down(s.at.water);
    await t.sleep(60);
    const hit = (await D()).held;
    await up();
    // (a tap on the duck is the duck's: say so, or a missed bath is a riddle)
    if (hit !== 'water') console.log(`     the tap found: ${hit}, the duck ${near} points away`);
    const r = await until(`${Q}.phase === 'sit' && ${Q}.uni === true`, 14);
    await t.sleep(2200);
    return r;
  };

  if (want('look')) {
    await put(-9.4, -14.6);
    await shot('weg');
    await put(-14.6, -10.6);
    await shot('bron');
    const s = await D();
    ok(on(s.at.water) && on(s.at.lower) && on(s.at.bud), 'both pools and the bud are in the picture');
    await t.ev(`document.getElementById('sky').click()`);
    await t.sleep(7000);
    await shot('nacht');
    await t.ev(`document.getElementById('sky').click()`);
    await t.sleep(3000);
  }
  if (want('water')) {
    await put(-14.6, -10.6);
    const a = await D();
    await t.ev(`__p.toyDo('warmebron', 'putDuck', 'w')`);
    await drag(a.at.water2, a.at.water, 14, 40);
    const b = await D();
    await shot('ringen');
    await up();
    ok(
      b.held === 'water' && b.stir[0] > a.stir[0] * 1.5 + 1,
      `a finger drawn through the pool: its wake runs out (${a.stir[0]} to ${b.stir[0]})`
    );
    ok(b.phase === null, 'and she stays where she is');
    await t.sleep(4500);
    const c = await D();
    ok(c.stir[0] < b.stir[0] * 0.6, `it comes to rest again (${c.stir[0]})`);
    const s0 = (await D()).stir[1];
    await down(a.at.lower);
    await t.sleep(200);
    const e = await D();
    await up();
    ok(e.stir[1] > s0, `the lower pool answers too (${s0} to ${e.stir[1]})`);
  }
  if (want('duck')) {
    await put(-14.6, -10.6);
    await t.ev(`__p.toyDo('warmebron', 'putDuck', 'u')`);
    await t.sleep(300);
    let s = await D();
    await down(s.at.duck);
    await t.sleep(700);
    const low = await D();
    await shot('eend-onder');
    await up();
    let top = 0;
    for (let i = 0; i < 12; i++) {
      top = Math.max(top, (await D()).duck.y);
      await t.sleep(40);
    }
    ok(
      low.duck.dunk && low.duck.y < 0.36 && top > 0.6,
      `held it goes under (${low.duck.y}), let go it pops up (${top})`
    );
    // lifted, and let fall in the lower pool
    await t.sleep(800);
    s = await D();
    await drag(s.at.duck, [s.at.lower[0], s.at.lower[1] - 50], 14);
    const h = await D();
    await up();
    ok(h.duck.at === 'held' && h.duck.y > 0.7, 'lifted out of the water');
    ok(await until(`${Q}.duck.at === 'pool' && ${Q}.duck.pool === 'w'`, 4), 'and let fall into the lower pool');
    // by itself: out of the lower pool, under the stone, up in the spring, and over the lip again
    ok(
      await until(`${Q}.duck.at === 'away' || ${Q}.duck.at === 'under'`, 30),
      'the water takes it round and away under the stone'
    );
    await shot('eend-weg');
    ok(await until(`${Q}.duck.laps > 0`, 8), 'it comes up in the spring');
    await shot('eend-bron');
    ok(await until(`${Q}.duck.at === 'fall'`, 45), 'and drifts over the lip');
    await t.sleep(300);
    await shot('eend-val');
    ok(await until(`${Q}.duck.pool === 'w' && ${Q}.duck.at === 'pool'`, 4), 'down the steps into the lower pool');
    // on a flower
    s = await D();
    const f = s.at.flowers.findIndex((p, i) => i < 4 && on(p) && p[1] > 20 && p[0] < 600);
    await drag(s.at.duck, s.at.flowers[f], 16);
    await t.sleep(250);
    await up();
    await t.sleep(900);
    const g = await D();
    await shot('eend-bloem');
    ok(g.duck.at === 'flower' && g.bend[f] < -0.3, `put on a flower: it bows under the duck (${g.bend[f]})`);
    ok(await until(`${Q}.duck.flung > 0 && ${Q}.duck.at === 'pool'`, 6), 'and throws it back in the water');
    // dropped over the grass it is not lost
    await t.sleep(500);
    s = await D();
    await drag(s.at.duck, s.at.side, 12);
    await up();
    ok(await until(`${Q}.duck.at === 'pool'`, 4), 'let go beside the pool it sails back in');
    // a flower pulled down by hand
    s = await D();
    const p = s.at.flowers[f];
    await drag(p, [p[0] + 10, p[1] + 70], 12);
    const q = await D();
    await shot('bloem');
    await up();
    await t.sleep(170);
    const r = await D();
    ok(
      q.bend[f] < -0.5 && r.bend[f] > q.bend[f] + 0.3,
      `a flower pulled down (${q.bend[f]}) whips back (${r.bend[f]})`
    );
  }
  if (want('bath')) {
    await put(-14.6, -10.6);
    ok(await bath(), 'a tap on the pool: she climbs in, and the unicorn after her');
    await shot('bad');
    const s = await D();
    ok(on(s.at.water) && on(s.at.steam) && on(s.at.duck) !== false, 'water and steam are within reach');
    await down(s.at.water2);
    await t.sleep(120);
    await drag(s.at.water2, s.at.water, 12, 40);
    const b = await D();
    await shot('bad-ringen');
    await up();
    ok(b.stir[0] > s.stir[0] + 1, `splashing in it (${s.stir[0]} to ${b.stir[0]})`);
    ok((await D()).phase === 'sit', 'she stays in');
    ok(await until(`${Q}.asleep && ${Q}.cheeks > 0.95`, 20), 'a quiet while: rosy cheeks, eyes shut');
    await shot('bad-stil');
    // (with the duck floating right against her: she must still be able to get out)
    await t.ev(`__p.toyDo('warmebron', 'putDuck', 'u', 0.6, -0.2)`);
    await t.sleep(400);
    const at = (await D()).at.her;
    await tap([at[0], at[1] - 4]);
    ok(await until(`${Q}.phase === null`, 6), 'a tap on herself: out again');
    await t.sleep(1800);
    await shot('eruit');
    const i = await t.ev('__p.info()');
    ok(!i.playing && i.pose === null && Math.abs(i.girl[2] - 3.1) < 0.25, 'on her own feet beside it');
    ok(await bath(), 'and in again');
    const e = await D();
    const out = on(e.at.side) ? e.at.side : e.at.front;
    console.log(`     beside the pool: ${out}`);
    await down(out);
    await t.sleep(300);
    await up();
    ok(await until(`${Q}.phase === null`, 6), 'a tap beside the pool: out as well');
  }
  if (want('steam')) {
    await put(-14.6, -10.6);
    ok(await bath(), 'she sits in the water');
    let s = await D();
    const x0 = s.steam.x,
      [sx, sy] = s.at.steam;
    for (let i = 0; i < 3; i++) {
      await drag([sx + 60, sy + i * 14 - 10], [s.at.steamL[0], s.at.steamL[1] + i * 14 - 10], 9, 26);
      await up();
      await t.sleep(60);
      if (i === 1) await shot('stoom-weg');
    }
    const a = await D();
    ok(a.steam.x < x0 - 0.35, `the steam goes with the finger (${x0} to ${a.steam.x})`);
    for (let i = 0; i < 9 && (await D()).bud.warm < 0.85; i++) {
      s = await D();
      await drag([sx + 40, sy + (i % 3) * 16], [s.at.bud[0] + 10, s.at.bud[1]], 10, 30);
      await t.sleep(200);
      await up();
      await t.sleep(1100);
    }
    const b = await D();
    ok(b.bud.warm > 0.8, `pushed over the shy bud it opens in the warmth (${b.bud.warm})`);
    await t.sleep(1500);
    await shot('knop');
    ok(b.bud.bee || (await D()).bud.opened > 0, 'and the bee takes a turn');
    for (let i = 0; i < 8 && !(await D()).steam.form; i++) {
      await drag([sx - 90, sy + 14], [sx + 60, sy - 20], 8, 24);
      await up();
      await drag([sx + 60, sy - 20], [sx - 90, sy + 20], 8, 24);
      await up();
      await t.sleep(700);
    }
    ok(await until(`${Q}.steam.formed > 0`, 12), 'after a good stir it is something for a moment');
    await t.sleep(400);
    await shot('stoom-vorm');
    ok(await until(`!${Q}.steam.form`, 9), 'and then only steam');
    await t.sleep(5000);
    const c = await D();
    ok(Math.abs(c.steam.x - x0) < 0.5, `it comes back over the pool (${c.steam.x})`);
  }
  if (want('cave')) {
    const dr = `__p.dbg.figures.find(f => f.name === 'draakje' && f.homeSet.name === 'kasteel')`;
    await put(-18.2, 7.6);
    for (let i = 0; i < 5 && !(await t.ev(`!!__p.toy('draakje').friend`)); i++) {
      await tap(await t.ev(`__p.screen('draakje')`));
      await t.sleep(900);
    }
    ok(await t.ev(`!!__p.toy('draakje').friend`), 'the dragon is her friend');
    await t.ev(`__p.watch('excuse', 4)`);
    await put(-15.2, -10.2, 300);
    await t.ev(`(() => { const d = ${dr}; d.x = ${OX} - 14.2; d.z = ${OZ} - 10.8; })()`);
    ok(await until(`${Q}.dragon !== 'out'`, 6), 'he knows the cave');
    await t.sleep(900);
    await shot('grot-in');
    ok(await until(`${Q}.dragon === 'lie'`, 14), 'he runs in, turns round and lies down');
    ok(await until(`${Q}.purrs > 1`, 9), 'he purrs');
    await t.sleep(900);
    await shot('grot');
    ok(await bath(), 'she takes a bath');
    ok((await D()).dragon === 'lie', 'he stays asleep in it');
    await shot('grot-bad');
    let s = await D();
    await tap([s.at.her[0], s.at.her[1] - 4]);
    await until(`${Q}.phase === null`, 6);
    await t.sleep(1500);
    // his stones, his rings and himself, from where she stands
    s = await D();
    const st = s.at.stones[1];
    await tap([st[0] - 4, st[1] + 9]);
    await t.sleep(300);
    ok((await D()).rung === s.rung + 1, `a tap beside a small warm stone: it glows up and rings (${st})`);
    await until(`!!${Q}.at.ring`, 6);
    await tap((await D()).at.ring);
    await t.sleep(200);
    ok((await D()).popped === 1, 'a tap on one of his rings: pop');
    await tap((await D()).at.dragon);
    await t.sleep(250);
    ok((await D()).peep && (await D()).dragon === 'lie', 'a tap on him: he looks up, and stays');
    if (!(await t.ev(`!!__p.toy('waterwerk')`))) {
      console.log('     (no waterworks mounted: handing him over is not tried)');
      return;
    }
    // on to the rock face: he is up and with her before it needs him
    const p = await t.ev(`__p.point(${OX} - 16, 4.6, ${OZ} - 17.6)`);
    await tap(p);
    ok(await until(`${Q}.dragon === 'up' || ${Q}.dragon === 'out'`, 8), 'she goes to the rock face: he gets up');
    await shot('grot-uit');
    ok(await until(`__p.toy('waterwerk') && __p.toy('waterwerk').playing`, 14), 'the waterworks begin');
    await t.sleep(5000);
    await shot('waterwerk');
    ok((await D()).dragon === 'out' && (await t.ev(`${dr}.frame`)) !== 3, 'and have the dragon to themselves');
    await t.ev(`__p.keys(['s'])`);
    await t.sleep(400);
    await t.ev(`__p.keys([])`);
    await t.sleep(800);
    await t.ev(`__p.keys(['s'])`);
    await until(`${Q}.dragon !== 'out'`, 10);
    await t.ev(`__p.keys([])`);
    ok(await until(`${Q}.dragon === 'lie'`, 16), 'back at the springs he goes home again');
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC|shader/i.test(l)).slice(0, 4)));
}
