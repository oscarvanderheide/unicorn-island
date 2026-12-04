// The camera (camera.js, set-huis.js): the morning after her first whole round a present stands on the rug at home; a real
// tap and she unwraps the camera, which takes its first picture by itself; the button bottom left takes more; the prints
// are kept (a key of their own beside the save) and are still there after a reload; the cork board over Fenna's bed shows
// them, and a tap on it brings them up big.
//   SERVE=8844 PORT=9444 node cdp.mjs tests/t-paper-camera.mjs      (ONLY=get|layout)
export default async function (t) {
  const port = process.env.SERVE || 8765,
    only = process.env.ONLY || '',
    fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const LAND = { width: 750, height: 313, deviceScaleFactor: 2, mobile: true };
  const until = async (expr, secs) => {
    for (let i = 0; i < secs * 20; i++) {
      const v = await t.ev(expr);
      if (typeof v === 'string' && v.startsWith('ERR')) {
        console.log('FAIL the page threw: ' + v);
        return false;
      }
      if (v) return true;
      await t.sleep(50);
    }
    return false;
  };
  const ready = async () => {
    for (let i = 0; i < 30 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
    await t.sleep(2500);
  };
  const open = async q => {
    await t.send('Emulation.setDeviceMetricsOverride', LAND);
    await t.go(`http://127.0.0.1:${port}/paper/${q}`);
    await ready();
  };
  const btn = id =>
    t.ev(
      `(b => !b || b.hidden ? null : (r => [r.left + r.width / 2, r.top + r.height / 2, r.left, r.top, r.right, r.bottom])(b.getBoundingClientRect()))(document.getElementById('${id}'))`
    );
  /** how different the pixels of a stored print are (a blank or one-colour picture is about 0) */
  const spread = i =>
    t.ev(`(async () => {
      const a = JSON.parse(localStorage.getItem(__p.camera().key) || '[]'), p = a[${i}];
      if (!p) return -1;
      const im = new Image(); im.src = p.d; await im.decode();
      const c = document.createElement('canvas'); c.width = 48; c.height = 36;
      const g = c.getContext('2d'); g.drawImage(im, 0, 0, 48, 36);
      const d = g.getImageData(0, 0, 48, 36).data; let s = 0, s2 = 0, n = 0;
      for (let k = 0; k < d.length; k += 4) { const v = (d[k] + d[k + 1] + d[k + 2]) / 3; s += v; s2 += v * v; n++; }
      return Math.sqrt(s2 / n - (s / n) ** 2);
    })()`);

  if (!only || only === 'get') {
    await open('?test&new');
    await t.ev(`__p.storyPoint('The morning after a round: a present (the camera)')`);
    await t.sleep(1500);
    await ready();
    let c = await t.ev('__p.camera()');
    ok(!c.has && c.n === 0 && !c.button, 'before the present: no camera, no prints, no button');
    ok(await t.ev('__p.info().present === true'), 'the present stands on the rug the morning after a round');
    ok(await t.ev('__p.info().board === false'), 'no board on the wall yet');
    await t.shot('tmp-shots/cam-1-present-land.png');
    // a real tap on the present (she stands to the side, so nothing is in front of it)
    const [px, py] = await t.ev(`__p.screen('cadeau')`);
    await t.click(px, py + 8);
    if (await until('!!__p.playing()', 8)) {
      await t.sleep(1300);
      await t.shot('tmp-shots/cam-2a-gift-land.png');
    }
    ok(await until(`__p.camera().has`, 12), 'a tap on the present: she walks up, unwraps it, and the camera is hers');
    await t.sleep(300);
    await t.shot('tmp-shots/cam-2-unwrapped-land.png');
    ok(await until(`__p.camera().n === 1`, 4), 'it takes its first picture by itself');
    ok(await t.ev('__p.info().present === false && __p.info().board === true'), 'the present is gone, the board is on the wall');
    ok((await spread(0)) > 8, `the first print is a real picture (spread ${(await spread(0)).toFixed(1)})`);
    await t.sleep(1800);
    // the button, with a real click
    const b = await btn('camera');
    ok(!!b, 'the camera button shows');
    if (b) {
      await t.click(b[0], b[1]);
      ok(await until(`__p.camera().n === 2`, 3), 'a tap on the button: a photo');
      await t.sleep(250);
      await t.shot('tmp-shots/cam-3-flash-land.png');
      await t.sleep(1200);
      await t.click(b[0], b[1]);
      await until(`__p.camera().n === 3`, 3);
    }
    ok((await t.ev('__p.camera()')).n === 3, 'three prints');
    // out to the village for one of the world
    await t.ev(`(p => __p.placeAt(p.start[0] + 1.5, p.start[1] + 2))(__p.places('dorp'))`);
    await t.sleep(3000);
    if (b) {
      await t.click(b[0], b[1]);
      await until(`__p.camera().n === 4`, 3);
    }
    await t.sleep(1500);
    await t.shot('tmp-shots/cam-4-village-land.png');
    const n0 = (await t.ev('__p.camera()')).n;
    ok((await spread(n0 - 1)) > 8, `the newest print is a real picture too (${n0} prints)`);
    // kept: after a reload, the same prints, and the board shows them
    await t.sleep(4500);
    await open('?test');
    c = await t.ev('__p.camera()');
    ok(c.has && c.n === n0 && c.button, `after a reload: the camera, ${c.n} prints, the button`);
  }
  if (!only || only === 'get' || only === 'wall') {
    // the wall at home: in the room, the board with the prints; a tap on it opens them big
    if (only === 'wall') await open('?test');
    const at = await t.ev(`__p.places('huis')`);
    await t.ev(`__p.placeAt(${at.start[0]}, ${at.start[1]})`);
    // (no door: the camera glides over from the village, so wait till it has come to rest)
    for (let i = 0, was = ''; i < 40; i++) {
      await t.sleep(400);
      const c = JSON.stringify((await t.ev('__p.cam()')).pos.map(v => v.toFixed(2)));
      if (c === was) break;
      was = c;
    }
    ok(await t.ev('__p.info().board === true'), 'the board is on the wall at home');
    await t.shot('tmp-shots/cam-5-wall-land.png');
    const [bx, by] = await t.ev(`__p.screen('board')`);
    await t.click(bx, by);
    ok(await until(`!!document.getElementById('photobook')`, 3), 'a tap on the board: the prints come up big');
    const n = await t.ev(`document.querySelectorAll('#photobook .pb-print').length`);
    ok(n === (await t.ev('__p.camera()')).n && n > 0, `every print on the sheet (${n})`);
    ok(
      await t.ev(
        `(() => { const r = document.querySelector('.pb-sheet').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth; })()`
      ),
      'the sheet fits a phone lying down'
    );
    await t.sleep(500);
    await t.shot('tmp-shots/cam-6-book-land.png');
    await t.ev(`document.querySelector('#photobook .pb-print').click()`);
    await t.sleep(500);
    ok(await t.ev(`!!document.querySelector('.pb-big')`), 'a tap on a print: it fills the screen');
    await t.shot('tmp-shots/cam-7-big-land.png');
    await t.ev(`document.querySelector('.pb-big').click()`);
    await t.ev(`document.querySelector('.pb-x').click()`);
    ok(await until(`!document.getElementById('photobook')`, 2), 'and the ✕ closes it');
  }
  if (!only || only === 'layout') {
    // the worst case for the buttons: riding with wings (ride and fly both showing), feathers in the coin row
    await open('?set=wei&test');
    await t.ev(`__p.coins && __p.coins(88)`);
    const r = await btn('ride');
    if (r) {
      await t.click(r[0], r[1]);
      await t.sleep(900);
    }
    const ids = ['camera', 'ride', 'fly', 'sky', 'who', 'saves'],
      boxes = {};
    for (const id of ids) boxes[id] = await btn(id);
    ok(!!boxes.camera, 'on a ?set= link she has the camera');
    const hit = (a, b) => a && b && a[2] < b[4] && b[2] < a[4] && a[3] < b[5] && b[3] < a[5];
    const clash = ids.flatMap((a, i) => ids.slice(i + 1).filter(b => hit(boxes[a], boxes[b])).map(b => a + '/' + b));
    ok(!clash.length, 'no two buttons on top of each other ' + (clash.join(' ') || ''));
    const c = boxes.camera;
    ok(c && c[2] >= 0 && c[5] <= 313, 'the camera button is on the screen, bottom left');
    await t.shot('tmp-shots/cam-8-buttons-land.png');
  }
}
