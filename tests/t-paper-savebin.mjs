// The bin on the title's save cards (Oscar, 2026-12-07: "when i delete a save game at the start, the game seems to sort
// of reload ... it should just delete that save"). Two saves; the bin under the one loaded behind the title is held: the
// page stays (no reload), that save is gone and stays gone, the other is kept; a tap on the emptied card then starts a
// new game in it. Stills: tests/tmp/savebin
//   SERVE=8766 node cdp.mjs tests/t-paper-savebin.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765,
    fs = await import('node:fs'),
    dir = 'tests/tmp/savebin';
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(dir)) fs.unlinkSync(`${dir}/${f}`);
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
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  // a save to copy: the test game, a little way into the story
  await t.go(`http://127.0.0.1:${port}/paper/?test`);
  for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  ok(await t.ev(`__p.storyPoint("The unicorn is out (she can ride her)")`), 'story point');
  await t.sleep(2500);
  for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  ok(await until(`localStorage.getItem('eh-paper-save-test')`, 10), 'the test game is saved');
  await t.ev(`(() => {
    const s = localStorage.getItem('eh-paper-save-test');
    localStorage.setItem('eh-paper-save-1', s);
    localStorage.setItem('eh-paper-save-2', s);
    localStorage.removeItem('eh-paper-save-3');
    localStorage.setItem('eh-paper-slot', '1');
    return true;
  })()`);
  // the title, as the girls see it
  await t.go(`http://127.0.0.1:${port}/paper/`);
  ok(await until(`document.querySelectorAll('.op-picks .savebin:not(.gone)').length === 2`, 20), 'two saves on the title');
  await t.sleep(800);
  await shot('0-cards');
  await t.ev(`window.__stay = 1`);
  // hold the bin under save 1 (the one loaded behind)
  await t.ev(`document.querySelectorAll('.op-picks .savebin')[0].dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))`);
  await t.sleep(1800);
  ok((await t.ev(`window.__stay`)) === 1, 'the page did not start again');
  ok(!(await t.ev(`localStorage.getItem('eh-paper-save-1')`)), 'save 1 is gone');
  ok(!!(await t.ev(`localStorage.getItem('eh-paper-save-2')`)), 'save 2 is kept');
  ok(await t.ev(`document.querySelectorAll('.op-picks .savebin:not(.gone)').length === 1`), 'one bin left on the cards');
  await shot('1-thrown');
  // the game behind is not written back while the cards wait, nor when the page goes
  await t.sleep(5000);
  ok(!(await t.ev(`localStorage.getItem('eh-paper-save-1')`)), 'save 1 stays gone (not written back)');
  // a tap on the emptied card: a new game in it
  await t.ev(`document.querySelectorAll('.op-picks .savecard')[0].click()`);
  await t.sleep(1500);
  ok(await until(`!!document.getElementById('mirrorbook')`, 20), 'a new game: the mirror first');
  await t.ev(`document.querySelector('.mir-x').click()`);
  ok(await until(`!document.getElementById('opening')`, 5), 'into the game');
  ok(!(await t.ev(`window.__stay`)), 'started afresh');
  await t.sleep(3000);
  await shot('2-new');
  const s1 = await t.ev(`localStorage.getItem('eh-paper-save-1')`);
  ok(!s1 || JSON.parse(s1).stage === 'dream' || !JSON.parse(s1).stage, 'save 1 is a new game: ' + (s1 ? JSON.parse(s1).stage : 'nothing yet'));
}
