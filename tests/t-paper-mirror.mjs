// The mirror and the rocking unicorn in her bedroom (set-huis.js, mirrorui.js, kids.js setLook, hobbel.js): node cdp.mjs tests/t-paper-mirror.mjs (SERVE=port of a server in this folder)
// A tap on the mirror: she walks up to it and the sheet opens; every card changes her (a boy, curls, black hair, dark skin,
// glasses), in the sheet's mirror and in the world; her reflection shows in the glass; the look is saved, and each sister keeps her own.
export default async function (t) {
  const port = process.env.SERVE || 8765, fs = await import('node:fs'); fs.mkdirSync('tmp-shots', { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const LAND = { width: 750, height: 313, deviceScaleFactor: 2, mobile: true };
  const until = async (expr, secs) => { for (let i = 0; i < secs * 20; i++) { const v = await t.ev(expr); if (typeof v === 'string' && v.startsWith('ERR')) { console.log('FAIL the page threw: ' + v); return false; } if (v) return true; await t.sleep(50); } return false; };
  const open = async q => { await t.send('Emulation.setDeviceMetricsOverride', LAND); await t.go(`http://127.0.0.1:${port}/game/${q}`); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500); };
  const card = (kind, val) => t.ev(`document.querySelector('.mir-card[data-kind=${kind}][data-val=${val}]').click()`);
  const look = () => t.ev('__p.look()');

  await open('?set=huis'); await t.sleep(2000); await t.shot('tmp-shots/m-0-room-land.png');
  await t.ev(`__p.tap('spiegel')`);
  ok(await until(`!!document.getElementById('mirrorbook')`, 6), 'a tap on the mirror: she walks up to it and the sheet opens');
  ok(await t.ev(`__p.info().reflection === true`), 'her reflection shows in the glass');
  ok(await t.ev(`document.querySelectorAll('#mirrorbook .mir-grid .mir-card').length === 20 && document.querySelectorAll('#mirrorbook .mir-pair .mir-card').length === 2 && document.querySelectorAll('#mirrorbook .mir-tab').length === 2`), 'three rows of cards, the glasses pair under the mirror, two tabs');
  ok(await t.ev(`(() => { const r = [...document.querySelectorAll('#mirrorbook .mir-card')].map(b => b.getBoundingClientRect()); return r.every((a, i) => r.every((b, j) => i === j || a.right + 8 <= b.left || b.right + 8 <= a.left || a.bottom + 8 <= b.top || b.bottom + 8 <= a.top)); })()`), 'every card has room round it (no rings running into each other)');
  ok(await t.ev(`(() => { const r = document.querySelector('.mir-wrap').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth; })()`), 'the sheet fits a phone lying down');
  await t.shot('tmp-shots/m-1-sheet-land.png');
  await card('body', 'jongen'); ok((await look()).body === 'jongen' && (await look()).style === 'kort', 'a boy (with short hair to start with)');
  await card('style', 'krul'); await card('hair', 'zwart'); await card('skin', 'bruin'); await card('bril', 'met');
  const l = await look(); ok(l.style === 'krul' && l.hair === 'zwart' && l.skin === 'bruin' && l.bril, 'curls, black hair, brown skin, glasses: ' + JSON.stringify(l));
  ok(await t.ev(`['jongen', 'krul', 'zwart', 'bruin', 'met'].every(v => document.querySelector('.mir-card[data-val=' + v + ']').classList.contains('on'))`), 'what she has is ringed');
  await card('bril', 'zonder'); ok(!(await look()).bril, 'glasses off again with the other one of the pair'); await card('bril', 'met');
  await t.ev(`document.querySelector('.mir-glass').click()`); await t.sleep(600); await t.shot('tmp-shots/m-2-sheet-changed-land.png');
  // the other tab: her sister in the mirror; a card changes her sister, not her
  const mine = JSON.stringify(await look());
  await t.ev(`document.querySelectorAll('.mir-tab')[1].click()`); await t.sleep(300);
  await card('hair', 'blauw'); await card('style', 'knot');
  ok(JSON.stringify(await look()) === mine, 'on the second tab, her own look stays');
  ok(await t.ev(`document.querySelector('.mir-card[data-val=blauw]').classList.contains('on') && document.querySelectorAll('.mir-tab')[1].classList.contains('on')`), 'her sister now has blue hair, and her tab is the one open');
  await t.shot('tmp-shots/m-2b-sister-tab-land.png');
  await t.ev(`document.querySelectorAll('.mir-tab')[0].click()`); await t.sleep(300);
  await t.ev(`document.querySelector('.mir-x').click()`); ok(await until(`!document.getElementById('mirrorbook')`, 2), 'the ✕ closes it');
  await t.sleep(1200); await t.shot('tmp-shots/m-3-room-after-land.png');
  { const b = (await t.ev(`__p.places('huis')`)).bed; await t.ev(`__p.walkTo(${b[0]}, ${b[1]})`); } ok(await until(`__p.info().reflection === false`, 6), 'walking away, the glass is empty again');

  // the rocking unicorn left of Anna's bed (hobbel.js): on, rocked high by pushing in time, off again
  await t.ev(`__p.tap('hobbel')`); ok(await until(`__p.toy('hobbel').mode === 'rock'`, 6), 'a tap on the rocking unicorn: she climbs on');
  await t.ev(`window.__push = setInterval(() => { const s = __p.toy('hobbel'); __p.keys(s.om > .2 ? ['a'] : s.om < -.2 ? ['d'] : s.th > .05 ? ['d'] : ['a']); }, 30)`);
  ok(await until(`Math.abs(__p.toy('hobbel').th) > .3`, 6), 'pushing in time rocks it high');
  await t.ev(`clearInterval(window.__push); __p.keys(['d'])`); await t.sleep(400); const fwd = await t.ev(`__p.toy('hobbel').th`); await t.ev(`__p.keys([])`);
  ok(fwd < 0, 'right tips it forward, over its head (' + fwd.toFixed(2) + ')');
  await t.ev(`window.__push = setInterval(() => { const s = __p.toy('hobbel'); __p.keys(s.om > .2 ? ['a'] : s.om < -.2 ? ['d'] : s.th > .05 ? ['d'] : ['a']); }, 30)`); await until(`Math.abs(__p.toy('hobbel').th) > .3`, 6);
  await t.shot('tmp-shots/m-5-rocking-land.png'); await t.ev(`clearInterval(window.__push); __p.keys([])`);
  await t.ev(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }))`); await t.sleep(80);
  ok(await t.ev(`__p.toy('hobbel').on && __p.toy('hobbel').braking`), 'Enter while it rocks: she stays on, and it brakes');
  ok(await until(`!__p.toy('hobbel').braking`, 3), 'it comes to a stop');
  // a tap on her pushes (one push per swing, so tapping along rocks it high); a tap further off gets her off
  { const t0 = Date.now(); let best = 0; while (Date.now() - t0 < 5000) { const [hx, hy] = await t.ev(`__p.screen('girl')`); await t.click(hx, hy - 10); await t.sleep(140); best = Math.max(best, Math.abs((await t.ev(`__p.toy('hobbel')`)).th)); }
    const s = await t.ev(`__p.toy('hobbel')`); ok(s.on && best > .25, `taps on her rock it, and she stays on (${best.toFixed(2)} high, ${s.taps} pushes)`); }
  await t.shot('tmp-shots/m-6-tap-rocking-land.png');
  { const [hx, hy] = await t.ev(`__p.screen('girl')`); await t.click(hx + 260, hy + 40); }
  ok(await until(`!__p.toy('hobbel').on && __p.info().lift === 0`, 3), 'a tap further off: she hops off');

  // saved with the game, each sister her own
  await open('?test&new'); await t.ev(`__p.storyPoint('Morning: looking for the egg')`); await t.sleep(2500); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500); await t.sleep(1500);
  const who = (await t.ev('__p.who()')).girl;
  await t.ev(`__p.look({ body: 'jongen', style: 'lang', hair: 'rood', skin: 'donker', bril: true })`); await t.ev('__p.swap()'); await t.sleep(400);
  ok(!(await look()).body, 'her sister still looks like herself');
  await t.ev(`__p.look({ style: 'twee', hair: 'roze' })`); await t.ev('__p.swap()'); await t.sleep(400);
  ok((await look()).hair === 'rood', 'swapped back, she has her own look again');
  await t.sleep(4500); await open('?test'); await t.sleep(3000);
  const back = await look(); ok((await t.ev('__p.who()')).girl === who && back.hair === 'rood' && back.skin === 'donker' && back.bril, 'after a reload the look is still hers: ' + JSON.stringify(back));
  await t.ev('__p.swap()'); await t.sleep(300); ok((await look()).hair === 'roze', 'and her sister\'s too');
  await t.shot('tmp-shots/m-4-reloaded-land.png');
}
