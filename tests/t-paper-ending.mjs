// The end of the story (2026-11-28): the tower's stars, mama comes down and lands, they fly down to the feast; the dance; falling
// asleep at mama's feet with the camera rising; the flight home on two unicorns.   SERVE=8766 node cdp.mjs tests/t-paper-ending.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765, only = process.env.ONLY || '', fs = await import('node:fs'); fs.mkdirSync('tmp-shots', { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const LAND = { width: 750, height: 313, deviceScaleFactor: 2, mobile: true };
  const until = async (expr, secs) => { for (let i = 0; i < secs * 20; i++) { const v = await t.ev(expr); if (typeof v === 'string' && v.startsWith('ERR')) { console.log('FAIL the page threw: ' + v); return false; } if (v) return true; await t.sleep(50); } return false; };
  const point = async name => { await t.send('Emulation.setDeviceMetricsOverride', LAND); await t.go(`http://127.0.0.1:${port}/game/?test`); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
    await t.ev(`__p.storyPoint(${JSON.stringify(name)})`); await t.sleep(2500); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500); await t.sleep(1500); };
  if (!only || only === 'view') {   // the view from the top, then a dip back to her, the camera rising from close by her to the stars
    await point('The tower top: the stars, and mama comes'); await t.ev(`__p.toyDo('toren', 'view')`); await t.sleep(1500); await t.shot('tmp-shots/e-view-land.png');
    await t.sleep(14600); await t.shot('tmp-shots/e-view-dark-land.png'); await t.sleep(1600); await t.shot('tmp-shots/e-view-close-land.png'); await t.sleep(4500); await t.shot('tmp-shots/e-view-sky-land.png');
    ok(await t.ev(`!__p.info().playing`), 'and she is free to draw the stars');
  }
  if (!only || only === 'tower') {
    await point('The tower top: the stars, and mama comes'); ok(await t.ev(`__p.info().set === 'kasteeltoren'`), 'at the top of the tower');
    await t.ev(`(() => { const v = __p.toy('toren'); return v; })()`);
    for (let i = 1; i <= 22; i++) { await t.ev(`__p.tap('ster${i}')`); await t.sleep(350); }
    // (the tip of the horn is the lost star's: her baby gives it, t-paper-loststar.mjs)
    ok(await until(`__p.toy('toren').cloud`, 20), 'all but one: her baby thinks of the star'); await t.ev(`__p.tap('ster0')`);
    ok(await until(`__p.toy('toren').done`, 20), 'all the stars: the picture is drawn'); await t.sleep(2600); await t.shot('tmp-shots/e-alive-land.png');
    ok(await until(`__p.toy('toren').mama > 1`, 6), 'mama steps out of the picture'); await t.sleep(1200); await t.shot('tmp-shots/e-mama-flies-land.png');
    await t.sleep(2400); await t.shot('tmp-shots/e-mama-lands-land.png');
    await t.sleep(2400); await t.shot("tmp-shots/e-nuzzle-land.png"); await t.sleep(2500); await t.shot("tmp-shots/e-nuzzle2-land.png");
    await t.sleep(3000); await t.shot('tmp-shots/e-sister-land.png');
    await t.sleep(2200); await t.shot('tmp-shots/e-climb-land.png');
    await t.sleep(1600); await t.shot('tmp-shots/e-takeoff-land.png');
    ok(await until(`__p.info().set === 'kasteelzaal'`, 8), 'and down to the hall'); await t.sleep(3000); await t.shot('tmp-shots/e-unfold-land.png');
    await t.sleep(6000); await t.shot('tmp-shots/e-unfold2-land.png');
    ok(await until(`__p.toy('zaal').dancing`, 16), 'the party: the dance starts by itself, the tables stay'); await t.sleep(2500); await t.shot('tmp-shots/e-dance-movie-land.png');
    const inTable = new Set();
    for (const who of ['girl', 'zus', 'witch']) {
      let seen = false;
      for (let i = 0; i < 200 && !seen; i++) { const z = await t.ev(`__p.toy('zaal')`); for (const n of z.inTable || []) inTable.add(n); seen = z.solo === who; if (!seen) await t.sleep(60); }
      ok(seen, 'her solo: ' + who); await t.sleep(1900); await t.shot(`tmp-shots/e-solo-${who}-a-land.png`); await t.sleep(900); await t.shot(`tmp-shots/e-solo-${who}-b-land.png`);
      for (const n of (await t.ev(`__p.toy('zaal')`)).inTable || []) inTable.add(n);
    }
    ok(!inTable.size, 'nobody stands inside a table: ' + [...inTable].join(' '));
    ok(await until(`__p.toy('zaal').sleepy`, 20), 'one dance, and it gets sleepy'); await t.sleep(6000); await t.shot('tmp-shots/e-sleep-movie-land.png');
    ok(await until(`__p.info().set !== 'kasteelzaal'`, 20), 'and home they fly, nobody touching anything'); await t.sleep(5000); await t.shot('tmp-shots/e-flight-movie-land.png');
    ok(await until(`__p.info().set === 'huis'`, 30), 'home');
  }
  if (!only || only === 'sleep') {
    await point('The feast: the music box for the dance'); ok(await t.ev(`__p.info().set === 'kasteelzaal'`), 'in the hall at the feast'); await t.sleep(1500); await t.shot('tmp-shots/e-feast2-land.png');
    await t.ev(`__p.tap('muziekdoos')`); await t.sleep(5000); await t.shot('tmp-shots/e-dance-land.png');
    for (let r = 0; r < 3; r++) { await until(`__p.toy('zaal').frozen || !__p.toy('zaal').dancing`, 14); if (!(await t.ev(`__p.toy('zaal').dancing`))) break; await t.sleep(400); if (r < 2) await t.ev(`__p.tap('muziekdoos')`); await t.sleep(600); }
    ok(await until(`__p.toy('zaal').sleepy`, 20), 'after the dances it gets sleepy'); await t.sleep(4500); await t.shot('tmp-shots/e-sit-land.png');
    await t.sleep(3500); await t.shot('tmp-shots/e-asleep-land.png'); await t.sleep(4000); await t.shot('tmp-shots/e-rise-land.png'); await t.sleep(4500); await t.shot('tmp-shots/e-hall-land.png');
    ok(await until(`__p.info().set !== 'kasteelzaal'`, 12), 'and home they fly'); await t.sleep(6000); await t.shot('tmp-shots/e-flight-land.png');
    await t.sleep(14000); await t.shot('tmp-shots/e-flight2-land.png'); ok(await until(`__p.info().set === 'huis'`, 20), 'home'); await t.sleep(4000); await t.shot('tmp-shots/e-bed-land.png'); await t.sleep(5000); await t.shot('tmp-shots/e-leave-land.png');
  }
}
