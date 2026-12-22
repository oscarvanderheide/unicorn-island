// The owl's hide and seek by night (Oscar, 2026-12-03; game/owlseek.js), played as a child plays it, on his phone's
// screen: by day she thinks of the night; at night a tap on her on her ledge and she flies off; at each of her four hiding
// places the test checks she landed out of the picture, walks the girl over, takes a shot, and taps the real screen where
// her head shows; then her nest in the old hollow tree, and the feather.
// Stills: tests/tmp/owlfind      SERVE=8766 node cdp.mjs tests/t-paper-owlfind.mjs      (RIDE=1: riding her unicorn)
export default async function (t) {
  const port = process.env.SERVE || 8765,
    fs = await import('node:fs'),
    dir = 'tests/tmp/owlfind',
    W = 750,
    H = 313;
  fs.mkdirSync(dir, { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (expr, secs) => {
    for (let i = 0; i < secs * 20; i++) {
      const v = await t.ev(expr);
      if (v && !(typeof v === 'string' && v.startsWith('ERR'))) return true;
      await t.sleep(50);
    }
    return false;
  };
  const shot = async n => {
    const r = await t.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(`${dir}/${n}.png`, Buffer.from(r.result.data, 'base64'));
  };
  await t.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test`);
  for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  ok(await t.ev(`__p.storyPoint("The owl: in the forest")`), 'story point');
  await t.sleep(2500);
  for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  await until(`!__p.playing()`, 40);
  const st = () => t.ev(`__p.toy('uilroep')`);
  const screen = p => t.ev(`__p.screenOf(${p[0]}, ${p[1]}, ${p[2]})`);
  const inside = ([x, y]) => x > 4 && x < W - 4 && y > 4 && y < H - 4;
  const w = await t.ev(`__p.places('bos')`);
  // by day: she sits on the cave's right; a tap and she thinks of the night
  await t.ev(`__p.placeAt(${w.grot[0]}, ${w.grot[1] + 2.4})`);
  await t.sleep(2500);
  await shot('0-day');
  await t.ev(`__p.dbg.figures.find(f => f.name === 'uil').onTap()`);
  await t.sleep(1300);
  await shot('1-thinks');
  ok((await st()).thinking, 'by day she thinks of the night');
  ok(!(await st()).owlets, 'no owlets to be seen before the game');
  // night falls: she is awake on her ledge and calls
  await t.ev(`__p.evening(true)`);
  await t.sleep(3000);
  if (process.env.RIDE) {
    await t.ev(`__p.mount()`);
    await t.sleep(500);
  }
  let s = await st();
  ok(s.lantern && s.at === 0 && s.mode === 'wait', 'at night: the lantern, and the owl waits on her ledge: ' + s.mode);
  await shot('2-night-ledge');
  for (let i = 0; i <= s.n; i++) {
    s = await st();
    // hidden behind something she only peeks out now and then: wait for a peek, and tap her then
    if (i > 0) {
      await shot(`5-hidden${i}-down`);
      ok(await until(`__p.toy('uilroep').peeking`, 10), `stop ${i}: she peeks out`);
      await t.sleep(450);
      await shot(`5-hidden${i}-peek`);
      // (a peek lasts 1.8 s of the game, a third of that here: the picture can take so long that she has ducked before the
      // tap, so tap on the next one)
      await until(`!__p.toy('uilroep').peeking`, 10);
      await until(`__p.toy('uilroep').peeking`, 10);
      await t.sleep(450);
      s = await st();
    }
    // tap her where she shows on the screen
    const p = await screen(s.head);
    ok(inside(p), `stop ${i}: her head is in the picture at ${p.map(Math.round)}`);
    await t.click(p[0], p[1]);
    ok(await until(`__p.toy('uilroep').mode === 'found'`, 2), `stop ${i}: a tap on her finds her`);
    if ((await st()).mode !== 'found') await t.ev(`__p.dbg.figures.find(f => f.name === 'uil').onTap()`);
    await t.sleep(700);
    await shot(`3-found${i}`);
    ok(await until(`__p.toy('uilroep').mode === 'fly'`, 4), `stop ${i}: she flies off`);
    await t.sleep(1200);
    await shot(`4-fly${i}`);
    ok(await until(`__p.toy('uilroep').mode === 'wait' || __p.toy('uilroep').mode === 'nest'`, 12), `stop ${i}: she lands`);
    s = await st();
    const landed = await screen(s.head);
    console.log(`  landed at ${s.at} (${s.mode}) head on screen ${landed.map(Math.round)} cam ${JSON.stringify((await t.ev('__p.cam()')).pos.map(v => +v.toFixed(1)))}`);
    // (slightly out: no further than half a picture past its edge)
    const near = landed[0] > -W / 2 && landed[0] < W * 1.5 && landed[1] > -H / 2 && landed[1] < H * 1.5;
    ok((!inside(landed) && near) || s.mode === 'nest', `stop ${i}: she lands just out of the picture`);
    if (s.mode === 'nest') break;
    // the girl walks over to where she hides (to the camera's side of it) and looks
    const [hx, hz] = s.spots[s.at - 1];
    await t.ev(`__p.walkTo(${hx - 1.2}, ${hz + 1.7})`);
    await until(`(() => { const [gx, gz] = __p.info().girl; return Math.hypot(gx - ${hx - 1.2}, gz - ${hz + 1.7}) < 0.4 })()`, 30);
    await t.sleep(300);
  }
  // her nest: the girl walks to the old tree, and the feather comes
  s = await st();
  ok(s.mode === 'nest', 'she flew home to her nest');
  await t.ev(`__p.walkTo(${s.nest[0] - 0.6}, ${s.nest[1] + 1.5})`);
  // (from her last hiding place by the witch it is a walk: past the boars and along their secret way)
  await until(`(() => { const [gx, gz] = __p.info().girl; return Math.hypot(gx - ${s.nest[0] - 0.6}, gz - ${s.nest[1] + 1.5}) < 0.4 })()`, 70);
  await t.sleep(1500);
  await shot('6-nest');
  ok(!(await st()).owlets && !(await st()).done, 'at the nest: no owlets yet, and no feather');
  const hp = await screen((await st()).head);
  await t.click(hp[0], hp[1]);
  ok(await until(`__p.toy('uilroep').mode === 'reveal'`, 2), 'a tap on her on her branch');
  // (halfway up, each: nothing of them below the hole)
  await t.sleep(450);
  await shot('6a-rising1');
  await t.sleep(250);
  await shot('6a-rising2');
  await t.sleep(250);
  await shot('6a-rising3');
  await t.sleep(200);
  await shot('6b-owlets');
  ok((await st()).owlets, 'her owlets come up out of the hole');
  ok(await until(`__p.toy('uilroep').done`, 6), 'at the nest: done');
  await t.sleep(1500);
  await shot('7-feather');
  ok(await until(`__p.ride().feathers.includes('uil')`, 12), 'the owl’s feather is hers');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
