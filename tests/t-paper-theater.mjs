// The tower's second room, the theatre of memories (game/set-kasteelpuzzel2.js), played with real touches at phone size.
//   SERVE=<port> PORT=<cdp port> ONLY=<part> SPEED=3 node cdp.mjs tests/t-paper-theater.mjs
// parts: rules (what comes of every arrangement, no picture), drag (lift, put, hand over, take off, back to the tray, tap,
// crank, cord), first (memories 0-3), rest (4-6, the adventure, the key, and playing on), other (the same memories built
// another way), save (away and back), story (the same in a real save), quit (leaving in the middle of a play), clue, silly (shots of a few odd plays)
const only = (process.env.ONLY || 'drag').split(',');
const WAYS = [
  // two ways to each memory: the place, and what is put where, in the order the finger does it (a number: that spot on the boards)
  [['cave', [['egg', 0.6], ['fenna', -0.6]]], ['cave', [['pumpkin', 0], ['egg', 1.1], ['anna', -1]]]],
  [['wood', [['witch', -0.7], ['pumpkin', 0.1], ['mushroom', 'witch']]], ['wood', [['fenna', -0.9], ['witch', 0.2], ['mushroom', 'fenna']]]],
  [['hill', [['nest', 0], ['egg', 'nest']]], ['hill', [['egg', 0.9], ['nest', -0.4], ['anna', -1.1]]]],
  [['night', [['nest', 0], ['egg', 'nest']]], ['night', [['anna', 1.1], ['egg', 0.8], ['nest', -0.4]]]],
  [['orchard', [['baby', 0.6], ['fenna', -0.6], ['apple', 'fenna']]], ['orchard', [['baby', 0], ['apple', 'baby']]]],
  [['wood', [['witch', 0], ['feathers', 'witch']]], ['wood', [['witch', 0.1], ['anna', -0.9], ['feathers', 'anna'], ['baby', 1.1]]]],
  [['sky', [['baby', 0], ['wings', 'baby']]], ['sky', [['fenna', -0.8], ['baby', 0.2], ['wings', 1.1]]]]
];
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.send('Emulation.setTouchEmulationEnabled', { enabled: true });
  let bad = 0;
  const ok = (c, what, more = '') => {
    if (!c) bad++;
    console.log((c ? 'ok   ' : 'FAIL ') + what, c ? '' : typeof more === 'string' ? more : JSON.stringify(more));
  };
  const st = () => t.ev('__p.toy("puzzel2")'),
    where = n => t.ev(`__p.call('puzzel2','where',${JSON.stringify(n)})`);
  const touch = (type, p) =>
    t.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: p[0], y: p[1] }] });
  const nap = ms => new Promise(r => setTimeout(r, ms));
  const xy = p => (Array.isArray(p) ? p : [p.x, p.y]);
  const open = async (more = '') => {
    await t.go(`http://127.0.0.1:${process.env.SERVE}/game/?watch=1&${more}set=kasteelpuzzel2`);
    for (let i = 0; i < 60 && !(await t.ev('!!window.__p && !!__p.toy && !!__p.toy("puzzel2")').catch(() => 0)); i++) await nap(300);
    await nap(1500);
  };
  const drag = async (a, b, n = 7) => {
    a = xy(a);
    b = xy(b);
    await touch('touchStart', a);
    for (let i = 1; i <= n; i++) {
      await touch('touchMove', [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]);
      await nap(25);
    }
    await nap(60);
    await touch('touchEnd');
    await nap(330);
  };
  const tap = async p => {
    await touch('touchStart', xy(p));
    await nap(50);
    await touch('touchEnd');
    await nap(250);
  };
  const until = async (f, secs = 40) => {
    for (let i = 0; i < secs * 5; i++) {
      const s = await st();
      if (f(s)) return s;
      await nap(200);
    }
    return null;
  };
  /** the crank, turned round with the finger until `place` is there */
  const crankTo = async place => {
    const c = xy(await where('crank')),
      g = xy(await where('grip')),
      r = Math.hypot(g[0] - c[0], g[1] - c[1]);
    for (let k = 0; k < 7 && (await st()).place !== place; k++) {
      await touch('touchStart', [c[0], c[1] - r]);
      for (let i = 1; i <= 12; i++) {
        const a = (i / 12) * 6.2832;
        await touch('touchMove', [c[0] + Math.sin(a) * r, c[1] - Math.cos(a) * r]);
        await nap(18);
      }
      await touch('touchEnd');
      await nap(260);
    }
    await until(s => s.roll === Math.round(s.roll), 4);
    return (await st()).place === place;
  };
  const cord = async () => {
    const c = xy(await where('cord'));
    await drag(c, [c[0] + 2, c[1] + 40], 4);
  };
  /** everything off the stage, by hand */
  const clear = async () => {
    for (let i = 0; i < 9; i++) {
      const left = Object.keys((await st()).scene);
      if (!left.length) return;
      const n = left[0];
      await drag(await where(n), [620, 270]);
    }
  };
  const build = async (place, list) => {
    if (!(await crankTo(place))) console.log('  (the crank did not get to ' + place + ')');
    await clear();
    for (const [n, to] of list) await drag(await where(n), await where(to));
    return (await st()).scene;
  };
  const watch = async (shot, at = 5) => {
    await cord();
    const seen = [];
    let done = false;
    for (let i = 0; i < 400; i++) {
      const s = await st();
      if (s.beat && seen[seen.length - 1] !== s.beat) {
        seen.push(s.beat);
        if (shot && seen.length === at) await nap(500).then(() => t.shot(shot));
      }
      if (done && !s.show) break;
      if (s.show) done = true;
      if (s.final) break;
      if (!s.show && i > 12 && !done) break;
      await nap(120);
    }
    return seen;
  };
  const solve = async (k, way) => {
    const [place, list] = WAYS[k][way],
      sc = await build(place, list),
      seen = await watch(),
      s = await st();
    ok(s.back[k], `memory ${k} by hand, way ${way + 1}: ${JSON.stringify(sc)} -> ${seen.join(' ')}`, s);
  };
  const snap = async ks => {
    // (the ones another part plays, built from the same ways, put in the save)
    await t.ev(`(()=>{const q=JSON.parse(localStorage['eh-paper-play']||'{}');const m=${JSON.stringify(
      WAYS.map(([[p, list]], k) => ks.includes(k) && Object.fromEntries(list.map(([n, to]) => [n, typeof to === 'number' ? [to, 0] : [0, to]])))
    )}.map(q=>q||0);q.theater={c:0,p:0,s:[{},{},{},{},{},{}],m};localStorage['eh-paper-play']=JSON.stringify(q)})()`);
  };

  if (only.includes('rules')) {
    await open('new&');
    const r = await t.ev(`(async()=>{const p=await import('./theaterplay.js');const hit=p.MEMORIES.map(()=>0);let n=0,none=0,long=0;
      const kinds=new Set();const S=['anna','fenna','witch','egg','baby','pumpkin','nest'],I=[0,'apple','mushroom','feathers','hen','wings'];
      for(let pl=0;pl<6;pl++)for(let a=0;a<7;a++)for(let b=0;b<7;b++)for(let c=0;c<7;c++){if(a===b||b===c||a===c)continue;for(const i of I)for(let w=0;w<(i?3:1);w++){
        const sc={};p.putDown(sc,S[a],-1);p.putDown(sc,S[b],0);p.putDown(sc,S[c],1);const h=[S[a],S[b],S[c]][w];if(i&&p.takes(sc,h,i))p.putDown(sc,i,sc[h][0],h);
        const y=p.playOf(pl,sc),ev=[];let q,k=0;while((q=y.next())&&k++<30){kinds.add(q.do);if(q.what)ev.push(q.what)}n++;if(!k)none++;long=Math.max(long,k);p.remembered(pl,ev).back.forEach(z=>hit[z]++)}}
      return {n,none,long,hit,kinds:[...kinds]}})()`);
    ok(r.none === 0 && r.long < 13, `${r.n} arrangements of three: something happens in every one, longest ${r.long} beats`, r);
    ok(r.hit.every(q => q > 20), `every memory comes about in many ways: ${r.hit.join(', ')}`);
    console.log('     kinds of happening:', r.kinds.length, r.kinds.join(' '));
  }
  if (only.includes('drag')) {
    await open('new&');
    await drag(await where('witch'), await where(-0.6));
    let s = await st();
    ok(s.scene.witch && Math.abs(s.scene.witch[0] + 0.6) < 0.25, 'the witch from the tray to where the finger let go', s.scene);
    await drag(await where('apple'), await where('witch'));
    s = await st();
    ok(s.scene.apple?.[1] === 'witch', 'the apple into her hand', s.scene);
    await drag(await where('baby'), await where(0.7));
    await drag(await where('wings'), await where('baby'));
    s = await st();
    ok(s.scene.wings?.[1] === 'baby', 'the wings onto the baby', s.scene);
    await t.shot('tmp-shots/th-drag.png');
    const w = xy(await where('witch'));
    await touch('touchStart', w);
    for (let i = 1; i < 8; i++) {
      await touch('touchMove', [w[0] + i * 9, w[1] - i * 3]);
      await nap(40);
    }
    await nap(200);
    await t.shot('tmp-shots/th-held.png');
    ok((await st()).held === 'witch', 'held');
    await touch('touchEnd');
    await nap(400);
    s = await st();
    ok(s.scene.apple?.[1] === 'witch' && s.scene.witch[0] > -0.4, 'she moves along the stage with the apple in her hand', s.scene);
    await drag(await where('wings'), await where(-1.2));
    s = await st();
    ok(s.scene.wings && s.scene.wings[1] === 0, 'the wings off the baby, onto the boards', s.scene);
    await drag(await where('witch'), [620, 270]);
    s = await st();
    ok(!s.scene.witch && !s.scene.apple, 'out of the theatre: back on the steps, with the apple', s.scene);
    await tap(await where('egg'));
    s = await st();
    ok(!!s.scene.egg, 'a tap: the egg hops onto the boards by itself', s.scene);
    const was = JSON.stringify(s.scene);
    const c = xy(await where('crank'));
    await tap(c);
    s = await until(q => q.roll === 1, 5);
    ok(s && s.place === 'night' && !Object.keys(s.scene).length, 'a tap on the crank: one place on, and an empty stage', s);
    await touch('touchStart', [c[0], c[1] - 26]);
    for (let i = 1; i <= 5; i++) {
      await touch('touchMove', [c[0] - Math.sin((i / 12) * 6.28) * 26, c[1] - Math.cos((i / 12) * 6.28) * 26]);
      await nap(40);
    }
    await nap(200);
    await t.shot('tmp-shots/th-half.png');
    ok(Math.abs((await st()).roll - 0.58) < 0.08, 'half way back under the finger', await st());
    for (let i = 6; i <= 12; i++) {
      await touch('touchMove', [c[0] - Math.sin((i / 12) * 6.28) * 26, c[1] - Math.cos((i / 12) * 6.28) * 26]);
      await nap(40);
    }
    await touch('touchEnd');
    s = await until(q => q.roll === Math.round(q.roll), 5);
    ok(s.place === 'orchard' && JSON.stringify(s.scene) === was, 'and all the way back: everything stands as she left it', s);
    await cord();
    s = await until(q => q.show === 'play', 9);
    ok(!!s, 'the cord starts a play');
    await drag([250, 130], [250, 240]);
    ok((await st()).show === 'play' && JSON.stringify((await st()).scene) === was, 'nothing can be taken off the stage while it plays');
    await cord();
    s = await until(q => !q.show, 8);
    ok(s && JSON.stringify(s.scene) === was, 'the cord again ends it, and everything is where it was', s);
  }
  if (only.includes('first')) {
    await open('new&');
    for (const k of [0, 1, 2, 3]) await solve(k, 0);
    await t.shot('tmp-shots/th-four.png');
  }
  if (only.includes('other')) {
    await open('new&');
    const ks = (process.env.K || '0,1,2,3,4,5').split(',').map(Number);
    for (const k of ks) await solve(k, 1);
    await t.shot('tmp-shots/th-other.png');
  }
  if (only.includes('rest')) {
    await open('new&');
    await snap([0, 1, 2, 3]);
    await open('');
    let s = await st();
    ok(s.back.filter(Boolean).length === 4, 'four of them back from the save', s.back);
    for (const k of [4, 5, 6]) await solve(k, 0);
    s = await until(q => q.final, 12);
    ok(!!s, 'all seven back: the adventure plays by itself', await st());
    await until(q => q.show === 'play', 9);
    await nap(700);
    await t.shot('tmp-shots/th-final1.png');
    s = await until(q => q.show === 'out', 60);
    ok(!!s, 'the little unicorn flies out');
    const far = [];
    for (const i of [1, 2, 3, 4]) {
      await nap(1700 / +(process.env.SPEED || 1));
      far.push((await st()).flier);
      await t.shot(`tmp-shots/th-out${i}.png`);
    }
    ok(far.every(Boolean) && far.some(q => q[0] > 3), 'over the audience, in sight all the way', far);
    s = await until(q => q.key, 20);
    ok(!!s, 'and brings the mint key', await st());
    s = await until(q => !q.show && !q.reward, 20);
    ok(!!s, 'the theatre is hers again', await st());
    await t.shot('tmp-shots/th-after.png');
    await build('orchard', [['nest', 0], ['witch', 'nest']]);
    const seen = await watch();
    ok(seen.includes('sleep'), 'and she plays on: the witch in the nest sleeps', seen);
    s = await st();
    ok(!s.final && s.key && s.back.every(Boolean), 'nothing of it is undone', s);
  }
  if (only.includes('save')) {
    await open('new&');
    const a = await build('sky', [['egg', -0.5], ['wings', 'egg'], ['anna', 0.9]]);
    const b = await build('cave', [['witch', 0.2], ['hen', 'witch']]);
    await solve(0, 0);
    await open('');
    const s = await st();
    ok(s.place === 'cave' && s.back[0] && !s.back[1], 'back at the same place, with the picture that was found', s);
    const flat = q => JSON.stringify(Object.entries(q).sort());
    ok(flat(s.scenes[3]) === flat(a), 'and the unfinished scene in the sky', [a, s.scenes[3], b]);
    await t.shot('tmp-shots/th-save.png');
  }
  if (only.includes('story')) {
    // (in a real saved story, not a set by itself: kept in the save, and a new round of the story starts afresh)
    await t.go(`http://127.0.0.1:${process.env.SERVE}/game/?test&new`);
    await nap(9000);
    await t.ev(`__p.story('A puzzle room: the paintings');1`);
    await nap(6000);
    const there = async () => {
      await t.ev(`__p.watch('excuse', 9);__p.load('kasteelpuzzel2');1`);
      await until(q => q && q.scenes, 8);
      await nap(2500);
    };
    await there();
    const sc = await build('cave', [['egg', 0.5], ['fenna', -0.6]]);
    await watch();
    ok((await st()).back[0], 'a memory found in a saved story', sc);
    await t.go(`http://127.0.0.1:${process.env.SERVE}/game/?test`);
    await nap(9000);
    await there();
    let s = await st();
    ok(s.back[0] && s.place === 'cave' && !!s.scene.egg, 'the page loaded again: still there', s);
    await t.ev(`__p.gear({ cycle: 1 });1`);
    await nap(700);
    s = await st();
    ok(!s.back[0] && !s.scenes.some(q => Object.keys(q).length), 'a new round of the story: the theatre is as at the start', s);
  }
  if (only.includes('quit')) {
    await open('new&');
    await build('sky', [['baby', 0], ['wings', 'baby']]);
    await cord();
    await until(q => q.show === 'play', 9);
    // (out over the mat at the front, down onto the stair, and in at the door again)
    await t.key('ArrowDown', 1600);
    await nap(2500);
    const out = (await t.ev('__p.info()')).set;
    ok(out === 'kasteeltrap', 'she walks out of the room in the middle of it', out);
    await t.shot('tmp-shots/th-out-door.png');
    await t.key('ArrowUp', 1600);
    await nap(3500);
    const inn = (await t.ev('__p.info()')).set;
    ok(inn === 'kasteelpuzzel2', 'and in again', inn);
    await t.shot('tmp-shots/th-back.png');
    const s = await st();
    ok(!s.show && s.shut === 0 && s.scene.wings?.[1] === 'baby', 'away in the middle of a play: curtain open, all as she built it', s);
  }
  if (only.includes('clue')) {
    await open('new&');
    await t.ev(`__p.call('puzzel2','wait',169)`);
    const s = await until(q => q.clue !== null, 12);
    ok(!!s, 'after a long while an old picture flutters', await st());
    await nap(500);
    await t.shot('tmp-shots/th-clue.png');
    ok(!!(await until(q => q.clue === null, 9)), 'and is still again');
  }
  if (only.includes('silly')) {
    await open('new&');
    const list = [
      ['sky', { egg: [-0.6, 0], wings: [0, 'egg'], fenna: [0.7, 0] }],
      ['orchard', { nest: [0, 0], witch: [0, 'nest'], baby: [1.1, 0] }],
      ['hill', { witch: [-0.7, 0], fenna: [0.5, 0], hen: [0, 'fenna'] }],
      ['wood', { witch: [-0.2, 0], mushroom: [0, 'witch'], anna: [-1.1, 0] }],
      ['cave', { nest: [0.1, 0], pumpkin: [0, 'nest'] }],
      ['night', {}]
    ];
    for (const [i, [p, sc]] of list.entries()) {
      if (process.env.K && !process.env.K.split(',').includes('' + i)) continue;
      await t.ev(`__p.watch('excuse', 2); __p.call('puzzel2','set','${p}',${JSON.stringify(sc)})`);
      await nap(500);
      await cord();
      let n = 0,
        last = null,
        seen = [];
      for (let j = 0; j < 250; j++) {
        const s = await st();
        if (s.beat && s.beat !== last && n < 5) {
          seen.push(s.beat);
          await nap(1000 / +(process.env.SPEED || 1));
          await t.shot(`tmp-shots/th-silly${i}-${n++}.png`);
        }
        last = s.beat;
        if (j > 8 && !s.show) break;
        await nap(100);
      }
      ok(seen.length > 0, `${p} ${JSON.stringify(sc)} -> ${seen.join(' ')}`);
    }
  }
  console.log(bad ? `${bad} FAILED` : 'all well');
}
