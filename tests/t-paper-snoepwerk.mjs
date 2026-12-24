// The bears' bakery on the candy island as a room (game/set-snoepwerk.js, worksroom.js): in, the picture up to the dough, a sweet
// under the chocolate and into the oven, a real finger on a seesaw, and out again over the mat. Its physics alone: PART=ways of
// t-paper-sweetworks.mjs.      node cdp.mjs tests/t-paper-snoepwerk.mjs       Stills: tests/tmp/bakery
export default async function (t) {
  const fs = await import('node:fs'),
    dir = 'tests/tmp/bakery';
  fs.mkdirSync(dir, { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    shot = l => t.shot(`${dir}/${l}.png`),
    st = () => t.ev(`__p.toy('snoepwerken')`);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  await t.ev(`__p.storyPoint('Candy island: the town, the doors open')`);
  await t.sleep(3000);
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  await t.sleep(2500);
  await t.ev(`import('/game/sweetball.js').then(m => { window.__w = m; })`);
  await t.ev(`__p.toyDo('snoepwerk', 'inside')`);
  await t.sleep(1700);
  await shot('0-shop');
  await t.sleep(4500);
  console.log('up', JSON.stringify(await st()));
  await shot('1-up-at-the-dough');
  // the storey by itself: the picture held there, a sweet set down in it, time by hand
  const at = async (label, o, until) => {
    await t.ev(`(() => { __w.by.clear(); __w.flaps[1].side = ${o.x < 375 ? -1 : 1}; __w.by.drop(${JSON.stringify(o)}); })()`);
    let hit = false;
    for (let i = 0; i < 160 && !hit; i++) (hit = await t.ev(`(b => !!b && (${until}))(__w.focus)`)), await t.sleep(25);
    await t.ev(`__p.toyDo('snoepwerken', 'hold')`);
    await t.ev(`__w.view.look = 9; __w.view.y = 496 - __w.view.h / 2`);
    await t.sleep(1300);
    ok(hit, label + ' ' + JSON.stringify(await st()));
    await shot(label);
    await t.ev(`__p.toyDo('snoepwerken', 'go')`);
  };
  await at('2-under-the-chocolate', { x: 338, y: 440, paint: [0.4, 0, 0], air: 0.8 }, 'b.x < 232');
  await at('3-into-the-oven', { x: 470, y: 460, paint: [0, 0.5, 0], len: 1 }, `b.x > 545`);
  await at('4-it-rises', { x: 470, y: 460, paint: [0, 0, 0.5] }, `b.st === 'oven' && __w.oven.t > 0.85`);
  await at('5-the-door-pops-open', { x: 470, y: 460, paint: [0.5, 0, 0] }, `b.baked > 0 && b.x < 600`);
  // a real finger on the seesaw
  await t.ev(`__w.view.look = 9; __w.view.y = 520 - __w.view.h / 2`);
  await t.sleep(900);
  const was = await t.ev('__w.flaps[1].side');
  await t.click(375, Math.round(313 / 2 - (85 * 313) / (await t.ev('__w.view.h'))));
  await t.sleep(400);
  ok((await t.ev('__w.flaps[1].side')) === -was, 'a tap tips the seesaw');
  // out by the mat
  await t.ev(`__w.view.look = 9; __w.view.y = 9999`);
  await t.sleep(1500);
  await shot('6-shop-again');
  await t.ev(`(p => __p.walkTo(p[0], p[1] + 0.68))(__p.places('snoepwerk').start)`);
  await t.sleep(3000);
  ok((await t.ev('__p.info().set')) === 'regenboog', 'out over the mat, on the square');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 6)));
}
