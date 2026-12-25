// The lagoon's seals (game/sealplay.js), as film strips from the game's own camera: tmp-shots/seal-<part>-<n>.png.
//   ONLY=rest,come,leap,hoop,follow,alone,sand,home node cdp.mjs tests/t-strand-seals.mjs      each part opens the game by itself
export default async function (t) {
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    only = (process.env.ONLY || 'rest,come,leap,hoop,follow,alone,sand,home').split(','),
    st = () => t.ev(`__p.toy('zeehondje')`),
    until = async (expr, secs) => { for (let i = 0; i < secs * 10; i++) { if ((await t.ev(expr)) === true) return true; await t.sleep(100); } return false; },
    mode = i => `__p.toy('zeehondje').modes[${i}]`;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const open = async (x, z) => {
    await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=strand`);
    for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
    await t.sleep(700); await t.ev('__p.speed(3)');
    await t.ev(`__p.placeAt(${x + 63.65}, ${z + 33.53})`); await t.sleep(1300);
  };
  // a picture every `gap` milliseconds of the game's own time, in slow motion
  const film = async (name, n, gap = 110) => {
    await t.ev(`__p.speed(${gap < 300 ? 0.25 : 1})`); let at = await t.ev('__p.clock()');
    for (let i = 0; i < n; i++) { await t.shot(`tmp-shots/seal-${name}-${String(i).padStart(2, '0')}.png`); at += gap / 1000; while ((await t.ev('__p.clock()')) < at) await t.sleep(15); }
    await t.ev('__p.speed(3)');
  };
  const come = async who => { for (const i of who) { await t.ev(`__p.toyDo('zeehondje', 'tap', ${i})`); await t.sleep(300); } return until(`[${who}].every(i => ['swim','peek','roll','float'].includes(__p.toy('zeehondje').modes[i]))`, 14); };
  if (only.includes('rest')) { await open(8.4, 13.2); await film('rest', 3, 1500); }
  if (only.includes('come')) {
    await open(7.4, 14.2); await t.ev(`__p.tap('zeehondje')`);
    ok(await until(`${mode(0)} !== 'rest'`, 3), 'a tap on the big one: off it goes');
    ok(await until(`${mode(0)} === 'slide'`, 5), 'and slides in'); await film('off', 9, 80);
    ok(await until(`${mode(0)} === 'peek'`, 8), 'and up beside her'); await film('peek', 3, 250); console.log(JSON.stringify(await st()));
  }
  if (only.includes('leap')) {
    await open(1.5, 14.2);
    ok(await come([0, 1, 2]), 'all three with her');
    // (away from the hoop, so that they go over her)
    await t.ev(`__p.placeAt(${0.6 + 63.65}, ${14.2 + 33.53})`); await t.sleep(2500);
    for (const i of [0, 1, 2]) {
      await t.ev(`__p.toyDo('zeehondje', 'tap', ${i})`);
      ok(await until(`${mode(i)} === 'leap'`, 5), `a tap on ${i} in the water: it leaps`); await film('leap' + i, 9, 100); console.log(JSON.stringify((await st()).over));
      await until(`__p.toy('zeehondje').modes.every(m => m !== 'leap' && m !== 'trick')`, 8); await t.sleep(700);
    }
    await t.ev(`__p.toyDo('zeehondje', 'tap', 0)`); await until(`${mode(0)} === 'leap'`, 5); await t.sleep(330); await t.ev(`__p.toyDo('zeehondje', 'tap', 0)`); await film('flip', 7, 60);
    console.log(JSON.stringify(await st()));
  }
  if (only.includes('hoop')) {
    await open(6.0, 14.4);
    ok(await come([1]), 'one with her by the hoop');
    await t.ev(`__p.toyDo('zeehondje', 'tap', 1)`); ok(await until(`${mode(1)} === 'leap'`, 5), 'it leaps'); await film('hoop', 11, 60);
  }
  if (only.includes('follow')) {
    await open(8.0, 13.8); ok(await come([0, 1, 2]), 'all three with her');
    await t.ev(`__p.keys(['a'])`); await film('follow', 14, 330); await t.ev(`__p.keys([])`); await film('stay', 10, 700); console.log(JSON.stringify(await st()));
  }
  if (only.includes('alone')) {
    // one goes for a swim by itself, and back onto the rock; then all three beside her
    await open(8.4, 13.2);
    await t.ev(`(() => { const k = setInterval(() => { if (__p.toy('zeehondje').modes.includes('haul')) { __p.speed(0.25); window.__haul = 1; clearInterval(k); } }, 5); })()`);
    ok(await until(`window.__haul === 1`, 25), 'by itself: a swim, and out onto the rock'); await film('haul', 12, 120);
    await t.ev(`__p.placeAt(${3 + 63.65}, ${14 + 33.53})`); await come([0, 1, 2]); await t.sleep(600); await film('beside', 3, 900);
  }
  if (only.includes('sand')) {
    // tapped from the dry sand: it waits for her. Then real taps on it in the water
    await open(8.0, 5); await t.sleep(5000); await t.ev(`__p.toyDo('zeehondje', 'tap', 0)`);
    let back = false; const inW = async () => (await t.ev('__p.girl ? [__p.girl.x, __p.girl.z] : null'));
    for (let i = 0; i < 60; i++) { const q = await st(); if (q.modes[0] === 'haul' || q.homes[0]) back = true; if (i % 12 === 0) console.log(q.modes[0], q.t[0], JSON.stringify(q.at[0]), JSON.stringify(await inW())); await t.sleep(150); }
    ok(!back, 'it does not go home before she is there');
    await t.ev(`__p.placeAt(${2 + 63.65}, ${14 + 33.53})`); ok(await until(`${mode(0)} === 'peek'`, 10), 'up beside her'); await t.sleep(250);
    const n = (await st()).leaps[0]; await t.ev(`__p.tap('zeehondje')`);
    ok(await until(`['trick','leap'].includes(${mode(0)})`, 2), 'a real tap on it in the water: it dives'); ok(await until(`__p.toy('zeehondje').leaps[0] > ${n}`, 5), 'and leaps'); console.log(JSON.stringify(await inW()));
  }
  if (only.includes('home')) {
    await open(8.6, 13.6); ok(await come([2]), 'the little one with her');
    await t.ev(`__p.placeAt(${8.0 + 63.65}, ${5 + 33.53})`);
    for (let i = 0; i < 150 && (await st()).modes[2] !== 'haul' && !(await st()).homes[2]; i++) { if (i % 8 === 0) console.log(JSON.stringify(await st())); await t.sleep(60); }
    console.log(JSON.stringify(await st())); ok((await st()).modes[2] === 'haul', 'she is out of the water: it goes home'); await t.ev(`__p.placeAt(${8.6 + 63.65}, ${13.4 + 33.53})`);
    await film('haul', 12, 90); ok(await until(`__p.toy('zeehondje').homes[2] > 0 && ${mode(2)} === 'rest'`, 6), 'and lies on its rock again');
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
