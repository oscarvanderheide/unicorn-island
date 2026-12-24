// The candy island's square (docs/islands/regenboog-party-plan.md, step 2; foldcake.js, partytable.js), with real taps:
//   PART=joke   the star tapped: FWOOP, and tapped on while it goes up and sinks nothing starts again; pulled by a finger
//   PART=ride   on her unicorn, the film seen already: the star tapped, the bear lifts them up, and the cake brings them down
//   PART=bear   he shuts his eyes when she comes, peeks when she goes, is found; the things on the table hop
// Stills: tests/tmp/square-<part>      PART=joke node cdp.mjs tests/t-paper-square.mjs
export default async function (t) {
  const part = process.env.PART || 'joke',
    fs = await import('node:fs'),
    dir = 'tests/tmp/square-' + part;
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(dir)) fs.unlinkSync(`${dir}/${f}`);
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const cake = () => t.ev(`__p.toy('vouwtaart')`);
  const until = async (fn, n = 200) => {
    for (let i = 0; i < n; i++) {
      const v = await fn(await cake());
      if (v) return v;
      await t.sleep(90);
    }
    return null;
  };
  const shot = l => t.shot(`${dir}/${l}.png`);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  ok(await t.ev(`__p.storyPoint('Candy island: ${part === 'ride' ? 'the parrot and the drums' : 'the town, the doors open'}')`), 'story point');
  await t.sleep(3000);
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  await t.sleep(2500);
  await shot('a-square');
  if (part === 'joke') {
    const at = await t.ev(`__p.point(149.05, __p.toy('vouwtaart').top + 0.25, 68.13)`);
    await t.click(at[0], at[1]);
    ok(await until(q => q.joke >= 0), 'a tap on the star: she goes to it and it is off');
    let tapped = 0;
    const top = [];
    for (let i = 0; i < 40; i++) {
      const q = await cake();
      if (q.joke < 0) break;
      top.push(q.top);
      if (q.joke > 0.35 && !fs.existsSync(`${dir}/b-peak.png`)) await shot('b-peak');
      // (on the cake itself, wherever its top is by now)
      const p = await t.ev(`__p.point(149.05, __p.toy('vouwtaart').top + 0.25, 68.13)`);
      await t.click(p[0], p[1] + 14);
      tapped++;
      if (q.joke > 1.6 && !fs.existsSync(`${dir}/c-sinks.png`)) await shot('c-sinks');
      await t.sleep(120);
    }
    const q = await cake();
    ok(q.jokes === 1, `tapped ${tapped} times while it went up and sank: ${q.jokes} joke; its top came to ${Math.max(...top)}`);
    await t.sleep(900);
    ok((await cake()).jokes === 1, 'and none of those taps starts one afterwards');
    await shot('d-flat');
    await t.click(at[0], at[1]);
    ok(await until(q => q.jokes === 2), 'a new tap: again');
    await until(q => q.joke < 0);
    await t.sleep(1500);
    // pulled up by a finger, sideways, and let go
    const p = await t.ev(`__p.point(149.05, __p.toy('vouwtaart').top + 0.25, 68.13)`),
      mouse = (type, x, y) =>
        t.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: 1, clickCount: 1, pointerType: 'mouse' });
    await mouse('mousePressed', p[0], p[1]);
    for (let i = 1; i <= 10; i++) {
      await mouse('mouseMoved', p[0] + i * 5, p[1] - i * 12);
      await t.sleep(40);
    }
    await t.sleep(400);
    const held = await cake();
    ok(held.grabbed && held.top > 1.4, 'a finger pulls it up: ' + held.top);
    await shot('e-pulled');
    await mouse('mouseReleased', p[0] + 50, p[1] - 120);
    ok(await until(q => !q.grabbed && q.top < 0.95), 'let go it springs back');
    ok((await cake()).jokes === 2, 'and that was no tap');
  }
  if (part === 'ride') {
    await t.ev(`(P => __p.placeAt(P[0], P[1]))(__p.places('regenboog').square)`);
    await t.sleep(1500);
    ok(await t.ev('__p.mount()'), 'she rides her unicorn');
    await t.sleep(600);
    await t.ev(`__p.tap('vouwtaart')`);
    ok(await until(q => q.jokes === 1), 'riding: a tap on the cake, the joke');
    await t.sleep(500);
    await shot('b-riding-joke');
    await until(q => q.joke < 0);
    const P = await t.ev(`__p.places('regenboog')`);
    await t.ev(`__p.walkTo(${P.bear[0]}, ${P.bear[1]})`);
    ok(await until(q => q.found), 'found');
    await t.sleep(1200);
    await t.ev(`__p.tap('gombeer')`);
    ok(await until(q => q.ph === 'hop'), 'he lifts them on');
    await t.sleep(700);
    await shot('c-hop');
    ok(await until(q => q.open === 4), 'the cake opens');
    await t.sleep(1200);
    await shot('d-top');
    ok(await until(q => q.state === 'fold'), 'no film this time: down again');
    await t.sleep(3000);
    await shot('e-down');
    ok(await until(q => q.state === 'flat'), 'flat again');
    await t.sleep(1500);
    const i = await t.ev('__p.info()');
    ok(!i.playing && Math.abs(i.girl[2] || 0) < 0.1 && !(i.lift > 0), 'and she can walk: ' + JSON.stringify([i.girl, i.uni, i.lift]));
    await t.ev(`__p.walkTo(${P.table[0]}, ${P.table[1] + 1})`);
    await t.sleep(3500);
    const w = (await t.ev('__p.info()')).girl;
    ok(Math.hypot(w[0] - P.table[0], w[1] - P.table[1] - 1) < 0.7, 'she walks to the table');
    await shot('f-after');
  }
  if (part === 'bear') {
    const P = await t.ev(`__p.places('regenboog')`);
    ok(await until(q => q.frame === 0), 'she stands with her back to him: he peeks');
    await shot('b-peeks');
    await t.ev(`__p.walkTo(${P.bear[0] - 1.6}, ${P.bear[1]})`);
    ok(await until(q => q.frame === 8), 'she comes his way: eyes shut');
    await shot('c-hides');
    await t.sleep(2500);
    await t.ev(`__p.walkTo(${P.bear[0]}, ${P.bear[1]})`);
    await t.sleep(1500);
    const b = await t.ev(`__p.screenOf('gombeer')`);
    if (!(await cake()).found) await t.click(b[0] + 26, b[1]);
    ok(await until(q => q.found), 'found');
    ok(await until(q => q.thinks), 'and he thinks of the star');
    await t.sleep(1200);
    await shot('d-found');
    await t.ev(`__p.placeAt(${P.table[0]}, ${P.table[1]})`);
    await t.sleep(2000);
    await shot('e-table');
    for (const n of ['feestsnoep', 'feestballonnen', 'cadeautje', 'feesthoed3']) await t.ev(`__p.tap('${n}')`);
    ok((await t.ev(`__p.toy('feesttafel').hopping`)) === 4, 'the things on the table hop');
    await t.sleep(300);
    await shot('f-hop');
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
