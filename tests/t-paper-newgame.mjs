// A new game from the title (Oscar, 2026-12-07: "the character selection should be shown before the actual game starts
// with the girls in bed"). No saves: the play button; the mirror comes over the dark with nothing of the game showing;
// closed, the dark lifts off the girls asleep, and the dream comes a while later. Then the same from an emptied save card.
// Stills: tests/tmp/newgame
//   SERVE=8766 node cdp.mjs tests/t-paper-newgame.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765,
    fs = await import('node:fs'),
    dir = 'tests/tmp/newgame';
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
  // the mirror on top, over a dark that hides the game
  const mirrorFirst = async name => {
    ok(await until(`!!document.getElementById('mirrorbook')`, 5), name + ': the mirror comes');
    await t.sleep(1500);
    ok(
      await t.ev(`(() => {
        const op = document.getElementById('opening');
        if (!op || !op.classList.contains('mirror')) return false;
        const bg = getComputedStyle(op).backgroundColor;
        const top = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
        return /^rgb\\(/.test(bg) && !!top.closest('#mirrorbook');
      })()`),
      name + ': over a plain dark, the mirror on top'
    );
    await shot(name + '-1-mirror');
    await t.ev(`document.querySelector('.mir-x').click()`);
    ok(await until(`!document.getElementById('opening')`, 3), name + ': closed, the dark lifts');
    await t.sleep(400);
    await shot(name + '-2-asleep');
  };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/paper/?test`);
  await t.ev(`(() => { for (const n of [1, 2, 3]) localStorage.removeItem('eh-paper-save-' + n); localStorage.setItem('eh-paper-slot', '1'); return true; })()`);
  await t.go(`http://127.0.0.1:${port}/paper/`);
  ok(await until(`!!document.querySelector('.op-play')`, 20), 'no saves: the play button');
  await t.ev(`document.querySelector('.op-play').click()`);
  await mirrorFirst('play');
  await t.sleep(7000);
  await shot('play-3-dream');
  // a game with a save in another slot: the title shows cards; the empty one (slot 1) starts a new game the same way
  await t.ev(`(() => { localStorage.setItem('eh-paper-save-2', JSON.stringify({ v: 1, who: 'anna', stage: 'egg' })); return true; })()`);
  await t.go(`http://127.0.0.1:${port}/paper/`);
  ok(await until(`document.querySelectorAll('.op-picks .savecard').length === 3`, 20), 'cards on the title');
  await t.sleep(600);
  await t.ev(`document.querySelectorAll('.op-picks .savecard')[0].click()`);
  await mirrorFirst('card');
}
