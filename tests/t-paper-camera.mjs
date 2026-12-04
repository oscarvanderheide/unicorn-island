// The camera (camera.js, set-huis.js): after her first whole round a present stands in the front left corner at home,
// there already at bedtime; a real tap and she unwraps the camera, which shows what it does by itself (into her eyes,
// click, out). The button bottom left opens the view from her eyes (first person): the camera at her eyes, a wider lens,
// she hidden; a drag turns her head; the shutter takes a photo. The prints are kept in the browser's database and are still
// there after a reload; the photo book on the little table shows them, a page at a time.
//   SERVE=8843 PORT=9443 node cdp.mjs tests/t-paper-camera.mjs      (ONLY=get|book|layout|bed)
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
  const btn = sel =>
    t.ev(
      `(b => !b || b.hidden ? null : (r => [r.left + r.width / 2, r.top + r.height / 2, r.left, r.top, r.right, r.bottom])(b.getBoundingClientRect()))(document.querySelector('${sel}'))`
    );
  const cam = () => t.ev('__p.camera()');
  /** how different the pixels of a print are (a blank or one-colour picture is about 0) */
  const spread = i =>
    t.ev(`(async () => {
      const u = __p.camera().urls[${i}];
      if (!u) return -1;
      const im = new Image(); im.src = u; await im.decode();
      const c = document.createElement('canvas'); c.width = 48; c.height = 36;
      const g = c.getContext('2d'); g.drawImage(im, 0, 0, 48, 36);
      const d = g.getImageData(0, 0, 48, 36).data; let s = 0, s2 = 0, n = 0;
      for (let k = 0; k < d.length; k += 4) { const v = (d[k] + d[k + 1] + d[k + 2]) / 3; s += v; s2 += v * v; n++; }
      return Math.sqrt(s2 / n - (s / n) ** 2);
    })()`);
  const settle = async () => {
    for (let i = 0, was = ''; i < 40; i++) {
      await t.sleep(400);
      const c = JSON.stringify((await t.ev('__p.cam()')).pos.map(v => v.toFixed(2)));
      if (c === was) break;
      was = c;
    }
  };

  if (!only || only === 'get') {
    await open('?test&new');
    await t.ev(`__p.storyPoint('The morning after a round: a present (the camera)')`);
    await t.sleep(1500);
    await ready();
    let c = await cam();
    ok(!c.has && c.n === 0 && !c.button, 'before the present: no camera, no prints, no button');
    ok(await t.ev('__p.info().present === true'), 'the present stands low on the left');
    ok(await t.ev('__p.info().album === false'), 'no photo book yet');
    await t.shot('tmp-shots/cam-1-present-land.png');
    const [px, py] = await t.ev(`__p.screen('cadeau')`);
    await t.click(px, py + 8);
    if (await until('!!__p.playing()', 8)) {
      await t.sleep(1300);
      await t.shot('tmp-shots/cam-2a-gift-land.png');
    }
    ok(await until(`__p.camera().has`, 12), 'a tap on the present: she walks up, unwraps it, and the camera is hers');
    ok(await until(`__p.camera().eye > .9`, 3), 'by itself the view glides into her eyes');
    ok(await until(`__p.camera().n === 1`, 4), 'and it takes its first picture');
    ok(await until(`__p.camera().eye === 0 && !__p.camera().finder`, 5), 'and glides back out');
    ok(await t.ev('__p.info().present === false && __p.info().album === true'), 'the present is gone, the book on the table');
    ok((await spread(0)) > 8, `the first print is a real picture (spread ${(await spread(0)).toFixed(1)})`);
    await t.sleep(1500);
    // the button: first person
    const b = await btn('#camera');
    ok(!!b, 'the camera button shows');
    if (b) {
      await t.click(b[0], b[1]);
      ok(await until(`__p.camera().eye >= 1`, 3), 'a tap on the button: the view glides into her eyes');
      c = await cam();
      ok(c.fromEyes < 0.05 && c.herHidden && c.fov > 50, `the camera at her eyes (${c.fromEyes.toFixed(3)}), she hidden, a wider lens (${c.fov.toFixed(0)})`);
      await t.sleep(800);
      ok(await t.ev(`!!document.querySelector('#vf .shoot') && getComputedStyle(document.getElementById('camera')).opacity === '0'`), 'the viewfinder is up, the other buttons out of the way');
      await t.sleep(400);
      await t.shot('tmp-shots/cam-3-eyes-land.png');
      // a drag turns her head
      const dir = `(v => [v.x, v.z])(__p.dbg.camera.getWorldDirection(__p.dbg.camera.position.clone()))`,
        look0 = await t.ev(dir);
      await t.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: 300, y: 160, button: 'left', clickCount: 1 });
      for (let i = 1; i <= 10; i++) {
        await t.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 300 + i * 25, y: 160, button: 'left', buttons: 1 });
        await t.sleep(30);
      }
      await t.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 550, y: 160, button: 'left', clickCount: 1 });
      await t.sleep(300);
      const look1 = await t.ev(dir);
      const turned = Math.abs(Math.atan2(look1[0], -look1[1]) - Math.atan2(look0[0], -look0[1]));
      ok(turned > 0.2, `a finger dragged turns her head (${turned.toFixed(2)} rad)`);
      await t.shot('tmp-shots/cam-4-turned-land.png');
      const s = await btn('#vf .shoot');
      await t.click(s[0], s[1]);
      ok(await until(`__p.camera().n === 2`, 3), 'the shutter: a photo');
      await t.sleep(250);
      await t.shot('tmp-shots/cam-5-flash-land.png');
      await t.sleep(1300);
      await t.click(s[0], s[1]);
      await until(`__p.camera().n === 3`, 3);
      const x = await btn('#vf .vfx');
      await t.click(x[0], x[1]);
      ok(await until(`__p.camera().eye === 0 && !__p.camera().herHidden`, 3), 'the ✕: the view glides back out, and she is there again');
    }
    // the village, from her eyes
    await t.ev(`(p => __p.placeAt(p.start[0] + 1.5, p.start[1] + 2))(__p.places('dorp'))`);
    await settle();
    await t.ev('__p.eye(true)');
    await until(`__p.camera().eye >= 1`, 3);
    await t.sleep(500);
    await t.shot('tmp-shots/cam-6-village-eyes-land.png');
    await t.ev('__p.camera(true)');
    await until(`__p.camera().n === 4`, 3);
    await t.ev('__p.eye(false)');
    const n0 = (await cam()).n;
    ok((await spread(n0 - 1)) > 8, `the newest print is a real picture too (${n0} prints)`);
    ok(await until('__p.camera().settled', 5), 'all of them written');
    await t.sleep(4500);
    await open('?test');
    ok(await until('__p.camera().settled', 5), 'read back after a reload');
    c = await cam();
    ok(c.has && c.n === n0 && c.button, `after a reload: the camera, ${c.n} prints, the button`);
    ok((await spread(0)) > 8, 'and they are still pictures');
  }
  if (!only || only === 'get' || only === 'book') {
    if (only === 'book') await open('?test');
    const at = await t.ev(`__p.places('huis')`);
    await t.ev(`__p.placeAt(${at.start[0]}, ${at.start[1]})`);
    await settle();
    ok(await t.ev('__p.info().album === true'), 'the photo book lies on its table at home');
    await t.shot('tmp-shots/cam-7-room-land.png');
    const [bx, by] = await t.ev(`__p.screen('fotoboek')`);
    await t.click(bx, by);
    ok(await until(`!!document.getElementById('photobook')`, 6), 'a tap on the book: she walks up and it opens');
    await t.sleep(500);
    const n = (await cam()).n;
    const shown = await t.ev(`document.querySelectorAll('#photobook .shot').length`);
    ok(shown === (n % 2 || 2), `it opens at the newest pages (${shown} on them)`);
    ok(
      await t.ev(
        `(() => { const r = document.querySelector('.pbk').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && r.left >= 60 && r.right <= innerWidth - 60; })()`
      ),
      'the book and its arrows fit a phone lying down'
    );
    await t.shot('tmp-shots/cam-8-book-land.png');
    const pv = await btn('.pb-turn.prev');
    await t.click(pv[0], pv[1]);
    await t.sleep(600);
    ok((await t.ev(`document.querySelectorAll('#photobook .shot').length`)) === 2, 'the arrow turns back a page');
    await t.shot('tmp-shots/cam-9-page-land.png');
    await t.ev(`document.querySelector('#photobook .shot').click()`);
    await t.sleep(500);
    ok(await t.ev(`!!document.querySelector('.pb-big')`), 'a tap on a print: it fills the screen');
    await t.shot('tmp-shots/cam-10-big-land.png');
    await t.ev(`document.querySelector('.pb-big').click()`);
    await t.ev(`document.querySelector('.pb-x').click()`);
    ok(await until(`!document.getElementById('photobook')`, 2), 'and the ✕ closes it');
  }
  if (!only || only === 'bed') {
    // the round's end: the present is there already while the unicorns bring them to bed
    await open('?test&new');
    await t.ev(`__p.storyPoint('The flight home, and the dream again')`);
    await t.sleep(1500);
    await ready();
    ok(await until(`__p.info().present === true`, 60), 'home in the night: the present stands in its corner');
    await t.sleep(2500);
    await t.shot('tmp-shots/cam-11-bedtime-land.png');
  }
  if (!only || only === 'layout') {
    // the worst case for the buttons: riding with wings (ride and fly both showing)
    await open('?set=wei&test');
    const r = await btn('#ride');
    if (r) {
      await t.click(r[0], r[1]);
      await t.sleep(900);
    }
    const ids = ['camera', 'ride', 'fly', 'sky', 'who', 'saves'],
      boxes = {};
    for (const id of ids) boxes[id] = await btn('#' + id);
    ok(!!boxes.camera, 'on a ?set= link she has the camera');
    const hit = (a, b) => a && b && a[2] < b[4] && b[2] < a[4] && a[3] < b[5] && b[3] < a[5];
    const clash = ids.flatMap((a, i) => ids.slice(i + 1).filter(b => hit(boxes[a], boxes[b])).map(b => a + '/' + b));
    ok(!clash.length, 'no two buttons on top of each other ' + (clash.join(' ') || ''));
    await t.shot('tmp-shots/cam-12-buttons-land.png');
    // riding, from her eyes: she and her unicorn out of the way, and the ride goes on
    if (boxes.camera) {
      await t.click(boxes.camera[0], boxes.camera[1]);
      await until(`__p.camera().eye >= 1`, 3);
      ok((await t.ev('__p.ride().on')) && (await cam()).herHidden, 'riding, the view from her eyes: she still rides');
      await t.sleep(400);
      await t.shot('tmp-shots/cam-13-riding-eyes-land.png');
      await t.ev('__p.eye(false)');
    }
  }
}
