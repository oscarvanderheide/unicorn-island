// The bouncy ball with ears on the village playground (hopball.js).
//   PART=sheet | hop | film | edges | slide | seesaw | plain | other | wall | door  node cdp.mjs tests/t-dorp-hopball.mjs      pictures in tmp-shots/hop-*.jpg
import fs from 'node:fs';
import { film } from './film.mjs';
export default async function (t) {
  const port = process.env.SERVE || 8765,
    part = process.env.PART || 'hop',
    ok = (v, m) => console.log((v ? 'ok   ' : 'FAIL ') + m),
    until = async (e, s = 20) => {
      for (let i = 0; i < s * 10; i++) {
        const v = await t.ev(e);
        if (typeof v === 'string' && v.startsWith('ERR')) return console.log('FAIL', v), false;
        if (v) return true;
        await t.sleep(100);
      }
      return false;
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?set=dorp&test`);
  await until(`!!window.__p && !!__p.toy('swing')`);
  if (part === 'sheet') {
    // both sisters on it, from every side, on the ball round and flat: her card and the ball's, laid over each other as in the game
    const url = await t.ev(`(async () => {
      const { cutout } = await import('./cut.js'), { drawKid, KID, kidPoints } = await import('./kids.js'), { HOPBALL: B } = await import('./hopball.js');
      const c = document.createElement('canvas'), K = 1.5; c.width = 8 * 170 * K; c.height = 2 * 330 * K; const g = c.getContext('2d'); g.fillStyle = '#ecd3a0'; g.fillRect(0, 0, c.width, c.height); g.scale(K, K);
      ['anna', 'fenna'].forEach((who, r) => [['side', 0], ['side', 2], ['front', 0], ['front', 2], ['back', 0], ['back', 2], ['free', 0], ['free', 2]].forEach(([view, f], i) => {
        const x = i * 170, y = r * 330 + 70, ball = q => g.drawImage(cutout(B.w, B.h, q, null, 2), x + 5, y + 10, 160, 240);
        const kid = v => { const h = KID[who].foot + 18, seat = kidPoints(who, 'side', 'sit').seat[1] + 4, top = y + 10 + 240 - 10 - 120 * [1, .88, .7][f];
          g.drawImage(cutout(200, h, q => drawKid(q, who, { view: v, pose: 'bal', f: 0, wear: {} }), null, 2), x + 85 - 100 - (v === 'side' ? 6 : 0), top + 6 - seat, 200, h); };
        if (view === 'side') ball(q => B.draw(q, f)), kid('side');
        else if (view === 'free') ball(q => B.front(q, f));
        else kid(view), ball(q => B[view](q, f + (view === 'front' ? 4 + 4 * r : 0)));
      }));
      return c.toDataURL('image/jpeg', .9); })()`);
    if (!url.startsWith('data')) return console.log('FAIL', url);
    fs.mkdirSync('tmp-shots', { recursive: true });
    fs.writeFileSync('tmp-shots/hop-sheet.jpg', Buffer.from(url.split(',')[1], 'base64'));
    return;
  }
  const push = keys => t.ev(`__p.keys(${JSON.stringify(keys)})`),
    st = () => t.ev(`__p.toy('skippybal')`),
    info = `(() => { const s = __p.toy('skippybal'); return s.mode + ' ' + s.b + ' ' + s.power.toFixed(1); })()`;
  if (part === 'hop') {
    await t.ev(`__p.placeAt(-27.4, -5.6)`);
    await t.sleep(2500);
    await t.shot('tmp-shots/hop-lies.png');
    await t.click(...(await t.ev(`__p.screen('skippybal')`)));
    ok(await until(`__p.toy('skippybal').mode === 'held'`, 8), 'she is on it');
    await t.sleep(400);
    for (const [name, keys] of [['east', ['d']], ['front', ['s']], ['back', ['w']], ['west', ['a']]]) {
      await push(keys);
      const a = await film(t, { every: 0.1, n: 12, cols: 4, crop: [225, 40, 300, 200], scale: 1.4, info });
      await a.save(`tmp-shots/hop-${name}.jpg`);
      await push([]);
      await t.sleep(300);
    }
    await t.click(...(await t.ev(`__p.screen('girl')`)));
    const b = await film(t, { every: 0.12, n: 12, cols: 4, crop: [225, 40, 300, 200], scale: 1.4, info });
    await b.save(`tmp-shots/hop-off.jpg`);
    const g = await t.ev('__p.info()');
    ok((await st()).mode === 'free' && g.lift === 0 && !g.pose, 'off it, on her feet');
    console.log(JSON.stringify(await st()));
  }
  if (part === 'film') {
    // off to the pond on it, and into the dive there, a film: she stands on her own feet, the ball is gone, and afterwards it lies on the playground
    await t.ev('__p.gear({ snorkel: true, crown: false })');
    await t.ev('__p.placeAt(-19.0, 7.5)');
    await t.sleep(1500);
    await t.ev(`__p.toyDo('skippybal', 'bring')`);
    await t.ev(`__p.toyDo('skippybal', 'tap')`);
    ok(await until(`__p.toy('skippybal').mode === 'held'`, 6), 'on the ball by the pond');
    await t.ev('__p.tap("vijverduik")');
    ok(await until(`__p.toy('skippybal').mode === 'gone'`, 12), 'the film begins, the ball goes');
    const a = await film(t, { every: 0.12, n: 12, cols: 4, crop: [150, 20, 450, 270], scale: 1, info: info });
    await a.save('tmp-shots/hop-film.jpg');
    ok(!/bal/.test((await t.ev('__p.info()')).pose || ''), 'not sitting on it any more');
    ok(await until('!!__p.toy("vijverdiep") && __p.toy("vijverdiep").playing', 12), 'the dive goes on');
    console.log(JSON.stringify(await st()));
  }
  if (part === 'edges') {
    // over the lawn and the step down to the beach, along the water
    await t.ev('__p.placeAt(-32.6, -9.6)');
    await t.sleep(1500);
    await t.ev(`__p.toyDo('skippybal', 'bring')`);
    await t.ev(`__p.toyDo('skippybal', 'tap')`);
    ok(await until(`__p.toy('skippybal').mode === 'held'`, 6), 'on the ball');
    await push(['a']);
    const a = await film(t, { every: 0.14, n: 20, cols: 4, crop: [225, 40, 300, 200], scale: 1.2, info });
    await a.save('tmp-shots/hop-edges.jpg');
    await push([]);
    const g = await t.ev('__p.info()');
    console.log(JSON.stringify(g.girl), JSON.stringify(await st()));
    await t.click(...(await t.ev(`__p.screen('girl')`)));
    await t.sleep(1500);
    const s = await st();
    ok(s.mode === 'free' && (await t.ev(`__p.canReach(${s.at[0]}, ${s.at[1]})`)), 'off again, and she can walk to it: ' + s.at);
  }
  if (part === 'slide' || part === 'seesaw') {
    const name = part === 'slide' ? 'slide' : 'wip';
    await t.ev(part === 'slide' ? '__p.placeAt(-26.2, -7.6)' : '__p.placeAt(-33.6, -7.0)');
    await t.sleep(1500);
    for (let i = 0; i < (part === 'slide' ? 2 : 1); i++) {
      await t.ev(`__p.toyDo('skippybal', 'bring')`);
      await t.ev(`__p.toyDo('skippybal', 'tap')`);
      ok(await until(`__p.toy('skippybal').mode === 'held'`, 6), 'on the ball');
      await t.sleep(500);
      await t.click(...(await t.ev(part === 'slide' ? '__p.point(-22.6, 0.95, -9.5)' : '__p.point(-30.9, 0.56, -8.1)')));
      ok(await until(`__p.toy('skippybal').mode === 'toy'`, 10), 'the ' + part + ' has it');
      const a = await film(t, { every: 0.17, n: 24, cols: 6, crop: part === 'slide' ? [250, 0, 450, 300] : [0, 0, 450, 300], scale: 0.7, info: `__p.toy('${name}').mode + ' ' + __p.toy('skippybal').mode` });
      await a.save(`tmp-shots/hop-${part}${i}.jpg`);
      if (part === 'seesaw') {
        ok(await until(`__p.toy('wip').throws >= 2`, 8), 'thrown up more than once');
        await t.click(...(await t.ev(`__p.screen('girl')`)));
      }
      ok(await until(`!__p.toy('${name}').mode && __p.toy('skippybal').mode === 'free'`, 15), 'done, the ball is loose again');
      await t.sleep(2500);
      const s = await st(),
        g = await t.ev('__p.info()');
      ok(g.lift === 0 && !g.pose && (await t.ev(`__p.canReach(${s.at[0]}, ${s.at[1]})`)), 'on her feet, and she can walk to the ball: ' + s.at);
    }
  }
  if (part === 'plain') {
    // without the ball both are as they always were: down the slide, and up and down with her sister
    await t.ev('__p.placeAt(-26.2, -7.6)');
    await t.sleep(1500);
    await t.click(...(await t.ev('__p.point(-22.6, 0.95, -9.5)')));
    ok(await until(`__p.toy('slide').mode === 'whoosh'`, 10), 'down the slide by herself');
    ok(await until(`!__p.toy('slide').mode`, 8), 'and off it');
    await t.ev('__p.placeAt(-33.6, -7.0)');
    await t.sleep(1500);
    await t.click(...(await t.ev('__p.point(-30.9, 0.56, -8.1)')));
    ok(await until(`!!__p.toy('wip').mode && __p.toy('wip').sister`, 12), 'her sister comes to the seesaw');
    const a = await film(t, { every: 0.3, n: 12, cols: 4, crop: [0, 0, 450, 300], scale: 0.7, info: `__p.toy('wip').mode + ''` });
    await a.save('tmp-shots/hop-plain.jpg');
    await t.click(...(await t.ev(`__p.screen('girl')`)));
    ok(await until(`!__p.toy('wip').mode && !__p.toy('wip').sister`, 15), 'both off it');
    ok((await st()).mode === 'free', 'the ball stayed where it lay');
  }
  if (part === 'other') {
    // the sisters change places while she sits on it; then her unicorn's back; and a film while it lies in its own place
    await t.ev(`__p.placeAt(-27.4, -5.6)`);
    await t.sleep(1500);
    ok((await st()).mode === 'free', 'it lies there');
    await t.click(...(await t.ev(`__p.screen('skippybal')`)));
    ok(await until(`__p.toy('skippybal').mode === 'held'`, 8), 'she is on it');
    await t.sleep(400);
    await t.ev('__p.swap()');
    await t.sleep(1500);
    const s = await st(),
      g = await t.ev('__p.info()');
    console.log('after the change: ' + s.mode + ' lift ' + g.lift + ' pose ' + g.pose);
    if (s.mode !== 'held') {
      ok(g.lift === 0 && !g.pose, 'the other one stands on her feet');
      await t.click(...(await t.ev(`__p.screen('skippybal')`)));
      ok(await until(`__p.toy('skippybal').mode === 'held'`, 8), 'and she is on it too');
      await t.sleep(400);
    }
    for (const [name, keys] of [['back', ['w']]]) {
      await push(keys);
      const a = await film(t, { every: 0.12, n: 6, cols: 3, crop: [265, 50, 220, 165], scale: 2, info });
      await a.save(`tmp-shots/hop-other-${name}.jpg`);
      await push([]);
    }
    await t.ev(`document.getElementById('ride').click()`);
    await t.sleep(1500);
    ok((await t.ev('__p.ride().on')) === true && (await st()).mode === 'free', 'up on her unicorn: off the ball');
    await t.ev(`document.getElementById('ride').click()`);
    await t.sleep(1000);
    await t.ev('__p.gear({ snorkel: true, crown: false })');
    await t.ev('__p.placeAt(-19.0, 7.5)');
    await t.sleep(1500);
    ok(await until(`__p.toy('skippybal').mode === 'free'`, 8), 'loose again');
    await t.ev('__p.tap("vijverduik")');
    ok(await until(`__p.toy('skippybal').mode === 'gone'`, 12), 'a film: gone, though nobody sat on it');
  }
  if (part === 'door') {
    // in at every door of the village on it: it waits beside the door, and out she comes without touching it
    const doors = await t.ev(`__p.dbg.sets().find(q => q.name === 'dorp').doors.filter(d => !d.ok || d.ok()).map(d => d.name)`);
    console.log('doors', JSON.stringify(doors));
    const tapDoor = async (set, name) => {
      const d = await t.ev(`__p.dbg.doorOf('${set}', '${name}')`);
      await t.click(...(await t.ev(`__p.point(${d.edge[0]}, ${d.h}, ${d.edge[1]})`)));
    };
    for (const name of (process.env.DOORS ? process.env.DOORS.split(',') : doors)) {
      const d = await t.ev(`__p.dbg.doorOf('dorp', '${name}')`);
      await t.ev(`__p.placeAt(${d.stand[0] - d.dir[0] * 1.2}, ${d.stand[1] - d.dir[1] * 1.2})`);
      await t.sleep(1500);
      await t.ev(`__p.toyDo('skippybal', 'bring')`);
      await t.ev(`__p.toyDo('skippybal', 'tap')`);
      if (!(await until(`__p.toy('skippybal').mode === 'held'`, 6))) {
        console.log('FAIL not on it at ' + name);
        continue;
      }
      await t.sleep(300);
      console.log(name, 'riding', JSON.stringify(await st()), JSON.stringify((await t.ev('__p.info()')).girl));
      await tapDoor('dorp', name);
      if (!(await until(`__p.dbg.set.name !== 'dorp'`, 10))) {
        console.log('FAIL not in at ' + name);
        continue;
      }
      await t.sleep(200);
      const inside = await t.ev(`__p.dbg.set.name`),
        s = await st();
      ok(s.mode === 'free', name + ' (' + inside + '): stand ' + d.stand.map(v => v.toFixed(2)) + ', ball ' + s.at);
      await t.sleep(400);
      // (out by walking, as she does: the inner door is at the front of the room)
      await push([d.dir[1] < 0 ? 's' : 'w']);
      const out = await until(`__p.dbg.set.name === 'dorp'`, 10);
      await push([]);
      ok(out, 'out again');
      await t.sleep(name === 'voordeur' ? 3500 : 700);
      await t.shot(`tmp-shots/hop-door-${name}.png`);
      const a = await st();
      ok(Math.hypot(a.at[0] - s.at[0], a.at[1] - s.at[1]) < 0.1, 'the ball lay still: ' + a.at);
    }
  }
  if (part === 'wall') {
    // along the raised lawn right of the slide and into its corners: never is half the ball in it; and up the stairs she still can
    await t.ev('__p.placeAt(-19.5, -8.2)');
    await t.sleep(800);
    await t.ev(`__p.toyDo('skippybal', 'bring')`);
    await t.ev(`__p.toyDo('skippybal', 'tap')`);
    ok(await until(`__p.toy('skippybal').mode === 'held'`, 6), 'on the ball');
    await t.sleep(500);
    for (const [n, [x, z]] of Object.entries({ 'her front door': [-10, -11.3], 'the square': [0, 0], 'the pond': [-19, 7.5], 'the beach': [-36, -9.3] }))
      ok(await t.ev(`__p.canReach(${x}, ${z})`), 'on the ball she can get to ' + n);
    let bad = 0;
    for (const [k, s] of [[['d'], 1300], [['d', 'w'], 1500], [['w'], 1300], [['d', 's'], 1300], [['d', 'w'], 900]]) {
      await push(k);
      for (let i = 0; i < s / 150; i++) {
        await t.sleep(150);
        if (Math.abs(await t.ev(`(() => { const g = __p.info().girl; return __p.dbg.banked(g[0], g[1], g[2], 0.3); })()`)) === 1) bad++;
      }
      await push([]);
    }
    ok(!bad, 'never in the bank: ' + bad);
  }
}
