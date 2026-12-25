// The lagoon's toys: the diving tower at the west end (up the ladder, the jump with its film), the beach balls and their
// ring, following the seals.   ONLY=board|balls|seals node cdp.mjs tests/t-paper-lagoonfun.mjs
export default async function (t) {
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    only = process.env.ONLY,
    until = async (expr, secs) => { for (let i = 0; i < secs * 5; i++) { if ((await t.ev(expr)) === true) return true; await t.sleep(200); } return false; };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const open = async () => {
    await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=strand`);
    for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
    await t.sleep(1500);
  };
  const put = async (x, z, s = 3000) => { await t.ev(`__p.placeAt(${x + 63.65}, ${z + 33.53})`); await t.sleep(s); };
  if (!only || only === 'board') {
    await open();
    // swimming below the tower: a tap on the ladder, up she goes
    await put(-8.5, 13.6); await t.shot('tmp-shots/fun-tower.png');
    await t.ev(`__p.tap('trapje')`);
    ok(await until(`__p.toy('trapje').mode === 'climb'`, 8), 'a tap on the ladder: she climbs'); await t.sleep(700); await t.shot('tmp-shots/fun-climb.png');
    ok(await until(`!__p.info().playing`, 6), 'and stands on the platform'); await t.sleep(1500); await t.shot('tmp-shots/fun-top.png');
    await t.ev(`__p.tap('springplank')`);
    ok(await until(`__p.toy('springplank').mode === 'walk'`, 8), 'a tap on the board: she walks out'); await t.sleep(250); const seenFrames = new Set();
    for (let i = 0; i < 6; i++) { seenFrames.add(JSON.stringify(await t.ev(`[__p.toy('springplank').walking, __p.toy('springplank').frame]`))); await t.sleep(60); }
    ok(seenFrames.size > 2, 'and walks, step by step ' + [...seenFrames].join(' ')); await t.shot('tmp-shots/fun-walk1.png'); await t.sleep(120); await t.shot('tmp-shots/fun-walk2.png');
    // tap as her feet meet the board: higher every time
    await t.ev(`window.__b = setInterval(() => { const s = __p.toy('springplank'); if (s.mode === 'bounce' && s.beat > 0.7) __p.toyDo('springplank', 'tap'); }, 15)`);
    ok(await until(`__p.toy('springplank').power === 2`, 8), 'two taps in time: she bounces higher'); await t.shot('tmp-shots/fun-bounce.png');
    ok(await until(`__p.toy('springplank').mode === 'fly'`, 6), 'the third: she jumps'); await t.ev('clearInterval(window.__b)'); await t.sleep(250); await t.shot('tmp-shots/fun-fly.png'); await t.sleep(250); await t.shot('tmp-shots/fun-fly2.png');
    ok(await until(`__p.toy('springplank').mode === 'in'`, 6), 'splash'); await t.sleep(500); await t.shot('tmp-shots/fun-splash.png');
    ok(await until(`!__p.info().playing`, 8), 'the toy lets go of her');
    // from the dry sand, from the shallows beside the jetty, and from the water east of the board
    for (const [n, x, z] of [['sand', -8.0, 6.2], ['shallow', -7.6, 8.0], ['east', -6.6, 13.2]]) {
      await open(); await put(x, z, 2500); await t.ev(`__p.tap('springplank')`);
      const jumped = await until(`__p.toy('springplank').mode === 'in'`, 20);
      ok(jumped, `from the ${n}: up and in`); await t.sleep(1200); await t.shot(`tmp-shots/fun-from-${n}.png`);
      if (!jumped) console.log(JSON.stringify([await t.ev(`__p.toy('springplank')`), await t.ev(`__p.info().girl`)]));
    }
  }
  if (!only || only === 'balls') {
    await open();
    await put(-1.8, 15, 3000); await t.shot('tmp-shots/fun-balls0.png');
    await t.ev(`__p.keys(['d'])`); await t.sleep(2200); await t.shot('tmp-shots/fun-balls1.png'); await t.sleep(1200); await t.ev(`__p.keys([])`); await t.sleep(600); await t.shot('tmp-shots/fun-balls2.png');
    await put(3.0, 16.0, 2500); await t.ev(`__p.toyDo('strandballen', 'drop')`);
    ok(await until(`__p.toy('strandballen').scored === 1`, 4), 'a ball in the ring: the fanfare'); await t.sleep(250); await t.shot('tmp-shots/fun-ring.png');
  }
  if (!only || only === 'seals') {
    await open();
    await put(9.3, 13.0, 3000); await t.shot('tmp-shots/fun-rock.png');
    await t.ev(`__p.tap('zeehondje')`);
    ok(await until(`__p.toy('zeehondje').mode === 'toss'`, 14), 'a tap: she swims over, a seal tosses the ball');
    await t.sleep(200); await t.shot('tmp-shots/fun-toss.png');
    await t.ev(`window.__b = setInterval(() => { const s = __p.toy('zeehondje'); if (s.mode === 'toss' && s.t > 0.7) __p.toyDo('zeehondje', 'tap'); }, 15)`);
    ok(await until(`__p.toy('zeehondje').mode === 'back'`, 6), 'she heads it back'); await t.sleep(200); await t.shot('tmp-shots/fun-head.png');
    ok(await until(`__p.toy('zeehondje').mode === 'leap'`, 30), 'six passes, then the hoop'); await t.ev('clearInterval(window.__b)'); await t.sleep(600); await t.shot('tmp-shots/fun-leap.png');
    ok(await until(`__p.toy('zeehondje').mode === 'follow'`, 8), 'they follow her');
    await t.ev(`__p.keys(['a'])`); await t.sleep(1800); await t.ev(`__p.keys([])`); await t.sleep(500); await t.shot('tmp-shots/fun-follow.png');
    console.log(JSON.stringify(await t.ev(`__p.toy('zeehondje')`)));
    ok(await until(`__p.toy('zeehondje').mode === 'rest'`, 30), 'and home onto their rock'); await t.shot('tmp-shots/fun-home.png');
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
