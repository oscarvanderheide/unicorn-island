// The dragon's waterworks (game/waterworks.js), played with a real finger on a phone lying down (750 x 313).
//   SERVE=<port> PORT=<cdp port> [ONLY=net|look|streams|saving|toys|duck] node cdp.mjs tests/t-paper-waterworks.mjs   (SPEED=3 in front: three times as fast)
// It needs the toy on the castle's set as `waterwerk`, with a place `werk` in front of it, and the mark 'kk-west'
// kept by its onDone (see waterworks.js). The win stays won, so every way of filling the bucket gets a new game.
//   net      the water counted by itself: nothing lost, which arrangements fill the bucket and which do not
//   look     the start, a wrong idea (only the ice: two thirds full), touches that change nothing
//   streams  way 1: the dragon melts the ice, the stone out, the top pipe over: two streams at once; then taken apart again
//   saving   way 2: no dragon: the stone out, the right dam shut until its pool is full, then open. Then left and loaded again
//   toys     the stone in a pool, in the bucket, let go anywhere; away and back; a long while of nothing
//   duck     into the channel, through the stone dragon, up out of the pond again
import fs from 'node:fs';
export default async function (t) {
  const site = `http://127.0.0.1:${process.env.SERVE || 8882}/game/?test`,
    base = site + '&set=kasteel',
    only = process.env.ONLY || '';
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  fs.mkdirSync('tmp-shots', { recursive: true });
  let fails = 0;
  const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
  const st = () => t.ev(`__p.toy('waterwerk')`);
  const until = async (test, secs) => {
    for (const end = Date.now() + secs * 1000; Date.now() < end;) {
      const s = await st();
      if (typeof s === 'string') { ok(false, 'the page threw: ' + s); return null; }
      if (test(s)) return s;
      await t.sleep(150);
    }
    return null;
  };
  const touch = (type, p) => t.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1] }] : [] });
  const tap = async p => { await touch('touchStart', p); await touch('touchEnd'); await t.sleep(200); };
  // (on her head: a finger lower down snaps to the buttons of the test page's readout, which the game itself has not)
  const tapHer = async () => { const p = (await st()).at.her; await tap([p[0], p[1] - 16]); };
  const drag = async (from, to) => {
    await touch('touchStart', from);
    for (let k = 1; k <= 8; k++) { await touch('touchMove', [from[0] + ((to[0] - from[0]) * k) / 8, from[1] + ((to[1] - from[1]) * k) / 8]); await t.sleep(60); }
    await touch('touchEnd');
    await t.sleep(250);
  };
  // the thing `k` by the finger, over (dx, dy) in points
  const move = async (k, dx, dy) => { const p = (await st()).at[k]; await drag(p, [p[0] + dx, p[1] + dy]); };
  const shot = n => t.shot(`tmp-shots/water-${n}.png`);
  const load = async (q, from = base) => {
    await t.go(from + q);
    for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
    await t.sleep(1500);
  };
  const open = async (story = 'The castle island: up in the court') => {
    // (only a game in the story is saved, not one started on an island with ?set)
    await load('&new', story ? site : base);
    if (story) {
      await t.ev(`__p.story(${JSON.stringify(story)})`);
      await t.sleep(4000);
    }
    const p = (await t.ev(`__p.places('kasteel')`)).werk;
    // (to one side: the unicorn is put just north of her, and she would walk through it on her way to the rock)
    await t.ev(`__p.placeAt(${p[0] + 1.8}, ${p[1]})`);
    await t.sleep(5000);
    await tap((await st()).at.stoneDragon);
    const s = await until(q => q.playing, 10);
    ok(s, 'a tap on the rock: she walks up to it and it is hers');
    // (the camera glides in)
    await t.sleep(5000);
  };
  const part = n => !only || only === n;

  if (part('net')) {
    await load('&new');
    const r = await t.ev(`import('./waterworks.js').then(({ flowNet, TICK }) => {
      const go = (set, secs, n = flowNet()) => { Object.assign(n, set); for (let i = 0; i < secs / TICK; i++) { n.tick(); if (n.full()) return { win: i * TICK, n }; } return { win: 0, n }; };
      const wins = []; let lost = 0, all = 0;
      for (const a of [1, 0, -1]) for (const b of [1, 0, -1]) for (const d1 of [0, .5, 1]) for (const d2 of [0, 1]) for (const stone of ['slot', 'pond', 'bucket', 'p1', 'p2']) for (const melt of [0, 1]) {
        const q = go({ a, b, d1, d2, stone, melt }, 90); all++;
        lost = Math.max(lost, Math.abs(q.n.given - q.n.held() - q.n.gone));
        if (q.win) wins.push({ a, b, d1, d2, stone, melt }); }
      const save = go({ a: -1, stone: 'pond', d2: 0 }, 16), early = save.win;
      return { all, wins, lost, start: go({}, 90).win, ice: go({ melt: 1 }, 90).n.level('bucket'), right: go({ a: -1, stone: 'pond' }, 90).n.level('bucket'),
        flipped: go({ a: -1, b: 1, d1: 0, d2: 0, stone: 'pond', melt: 1 }, 90).win, early, saved: go({ d2: 1 }, 20, save.n).win }; })`);
    ok(r.lost < 0.01, `no water is lost or made (${r.lost?.toFixed?.(4)}) in ${r.all} arrangements`);
    ok(r.wins.length > 4 && r.wins.every(w => w.melt && w.stone !== 'slot' && w.a < 1 && w.b < 1), `left standing, only two streams at once fill it (${r.wins.length} of ${r.all})`);
    ok(!r.start && !r.flipped, 'the start does not win by itself, nor does everything turned over once');
    ok(r.ice > 0.5 && r.ice < 0.85 && r.right > 0.5 && r.right < 0.85, `one stream alone stops at about two thirds (${r.ice.toFixed(2)}, ${r.right.toFixed(2)})`);
    ok(!r.early && r.saved > 0, `saved up behind the shut dam and let go: full in ${r.saved.toFixed(1)} s, without the dragon`);
  }

  if (part('look')) {
    await open();
    await shot('1-start');
    let s = await st();
    console.log(JSON.stringify(s), 'points to a step:', s.unit);
    for (const k of ['aL', 'aR', 'bL', 'bR', 'd1', 'd2', 'stone', 'bucket', 'duck']) await tap((await st()).at[k]);
    s = await st();
    ok(s.right.a === 0 && s.right.b === 1 && s.stone === 'slot' && !s.melt && s.playing, 'a tap on each thing only stirs it: no tap solves anything');
    await tap(s.at.ice);
    ok(await until(q => q.dragon === 'blow', 12), 'a tap on the ice: the dragon trots over and breathes');
    await t.sleep(1500);
    await shot('2-breath');
    ok(await until(q => q.melt >= 1, 12), 'the ice melts');
    await t.sleep(24000);
    s = await st();
    ok(!s.won && s.level.bucket > 0.6 && s.level.bucket < 0.8, `the one stream alone: the bucket stops at ${s.level.bucket}`);
    await shot('3-twothirds');
    ok(Math.abs(s.lost) < 0.02, `no water lost (${s.lost})`);
    await tapHer();
    ok(await until(q => !q.playing, 4), 'a tap on her lets her go');
  }

  if (part('streams')) {
    await open();
    await tap((await st()).at.ice);
    ok(await until(q => q.melt >= 1, 20), 'the dragon melts the ice');
    await move('stone', 10, 60);
    let s = await until(q => q.stone === 'pond', 5);
    ok(s, 'the stone out of the channel: it drops into the pond at the foot');
    await move('aR', 0, 40);
    s = await st();
    ok(s.right.a > 0.9, `the top pipe tipped over by its end (${s.right.a} to the right)`);
    await t.sleep(4000);
    await shot('4-streams');
    ok(await until(q => q.won, 30), 'two streams at once fill the bucket');
    await t.sleep(1400);
    await shot('5-sinking');
    s = await until(q => q.told, 8);
    ok(s && s.drop > 0.4, 'it sinks, the chain is tight, the catch is in, and the game is told');
    await t.sleep(3000);
    await shot('6-won');
    s = await st();
    await drag(s.at.stone, s.at.slot);
    await move('aL', 0, 40);
    await move('d2', 0, 40);
    ok(await until(q => q.stone === 'slot' && q.right.a < 0.1, 5), 'then she takes it all apart again');
    await t.sleep(15000);
    s = await st();
    ok(s.won && s.drop > 0.44 && s.level.bucket < 0.9, `the bucket runs down (${s.level.bucket}), the chain stays tight`);
  }

  if (part('saving')) {
    await open('The castle island');
    await move('stone', -30, 70);
    ok(await until(q => q.stone !== 'slot' && q.stone !== 'air', 5), 'the stone out');
    await move('d2', 0, 45);
    let s = await st();
    if (s.dams[1] > 0.05) await move('d2', 0, 30);
    s = await st();
    ok(s.dams[1] < 0.05, 'the right dam shut');
    await move('aL', 0, -40);
    ok((await st()).right.a > 0.9, 'the top pipe tipped to the right by its other end');
    s = await until(q => q.level.p2 > 0.97, 40);
    ok(s && !s.won, 'its pool fills behind the dam');
    await t.sleep(5000);
    ok(!(await st()).won, 'and brims over the board, too little to fill the bucket');
    await shot('7-saved');
    await move('d2', 0, -40);
    s = await until(q => q.won, 15);
    ok(s && s.melt === 0, 'the dam open: all of it at once fills the bucket, the ice still there');
    ok(await until(q => q.told, 8), 'the catch is in');
    s = await st();
    await tapHer();
    const kept = () => t.ev(`Object.values(localStorage).some(v => v.includes('kk-west'))`);
    for (let i = 0; i < 30 && !(await kept()); i++) await t.sleep(1000);
    ok(await kept(), 'she steps away, and the game keeps it');
    await load('', site);
    await t.sleep(2000);
    s = await st();
    ok(s.won && s.drop > 0.4, 'loaded again: the chain is still tight');
  }

  if (part('toys')) {
    await open();
    let s = await st();
    await drag(s.at.stone, s.at.p1);
    s = await until(q => q.stone === 'p1', 6);
    ok(s, 'the stone into the top pool: it sinks there');
    await drag(s.at.stone, s.at.bucket);
    s = await until(q => q.stone === 'bucket', 6);
    ok(s && !s.won, 'out again and into the bucket: heavy, but not heavy enough alone');
    await drag(s.at.stone, [745, 150]);
    s = await until(q => q.stone === 'pond', 6);
    ok(s && s.at.stone[0] > 20 && s.at.stone[0] < 730 && s.at.stone[1] < 300, 'let go far off the rock: it lies in the pond, in the picture');
    await drag(s.at.stone, s.at.slot);
    ok(await until(q => q.stone === 'slot', 5), 'and back in its channel');
    await move('aL', 0, -20);
    s = await st();
    const kept = JSON.stringify([s.right, s.dams, s.stone]);
    await tapHer();
    ok(await until(q => !q.playing, 4), 'she steps away');
    await t.sleep(4000);
    await tap((await st()).at.stoneDragon);
    s = await until(q => q.playing, 12);
    ok(s && JSON.stringify([s.right, s.dams, s.stone]) === kept, 'back again: everything is as she left it');
    await t.sleep(5000);
    s = await st();
    const before = JSON.stringify([s.right, s.dams, s.stone, s.melt]);
    let creak = false;
    for (let i = 0; i < 110 && !creak; i++) { await t.sleep(500); creak = Math.abs((await st()).swing) > 0.05; }
    s = await st();
    ok(creak && JSON.stringify([s.right, s.dams, s.stone, s.melt]) === before, 'a long while without a touch: the empty bucket stirs, nothing else is done for her');
  }

  if (part('duck')) {
    await open();
    let s = await st();
    ok(s.duck.at === 'pool' && s.duck.name === 'p1', 'the duck floats in the top pool');
    await move('d1', 0, -30);
    ok(await until(q => q.duck.at === 'way' && q.duck.name === 'd1', 15), 'the left dam open: he is carried out through it');
    ok(await until(q => q.duck.name === 'pond', 20), 'over the ice, down into the pond');
    await t.sleep(1500);
    await shot('8-pond');
    await move('bR', 0, -40);
    ok((await st()).right.b < 0.1, 'the lower pipe tipped to the left');
    s = await st();
    await drag(s.at.duck, s.at.p1);
    ok(await until(q => q.duck.name === 'p1' && q.duck.at === 'pool', 5), 'picked up out of the pond, back into the top pool');
    ok(await until(q => q.duck.name === 'spit', 25), 'and now he goes through the stone dragon');
    await shot('9-spit');
    ok(await until(q => q.duck.name === 'p3', 5), 'spat out into the basin');
  }
  console.log(fails ? `${fails} FAILED` : 'all good');
}
