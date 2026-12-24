// The sweet works on the candy island (docs/islands/regenboog-party-plan.md, step 5; game/sweetworks.js): in by the bakery's door, a few
// pictures with a real finger, and once every way down (the four tipping planks, 16 ways) for the biggest star and the longest
// sweet, by its own clock.      node cdp.mjs tests/t-paper-sweetworks.mjs     PART=ways or PART=look for only one. Stills: tests/tmp/works
export default async function (t) {
  const fs = await import('node:fs'),
    part = process.env.PART,
    dir = 'tests/tmp/works';
  fs.mkdirSync(dir, { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    shot = l => t.shot(`${dir}/${l}.png`);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  const mod = `import('/game/sweetworks.js').then(m => m.works)`;
  if (part === 'ways' || !part) {
    // (the wall by itself, without the game's picture: only its physics)
    const out = await t.ev(`(async () => {
      const w = await ${mod}, res = [];
      for (const [kind, o] of [['star', { air: 1 }], ['long', { len: 1.7 }]])
        for (let n = 0; n < 16; n++) {
          w.clear();
          w.flaps.forEach((f, i) => { f.side = n & (1 << i) ? 1 : -1; f.a = f.side * 0.38; });
          const b = w.drop({ x: 84, y: 30, vx: 50, ...o });
          let s = 0, hops = 0, was = 0, deep = 0, still = 0;
          // (down: on the plate, on the floor, or in the lift that takes it up again)
          while (s < 90 && !(b.y > 905) && b.st !== 'lift') {
            const v = b.vy;
            w.step(1 / 240);
            s += 1 / 240;
            for (const q of w.balls.filter(q => q !== b)) w.lose(q);
            if (b.y < 130 && Math.abs(b.x - 375) < 20 && b.still > 0.3) w.open(b);
            if (v > -90 && b.vy === -120) hops++;
            if (b.len0 === undefined && o.air) b.air = 1;
          }
          res.push({ kind, n, s: +s.toFixed(1), y: Math.round(b.y), x: Math.round(b.x), hops, st: b.st, len: +b.len.toFixed(2) });
        }
      w.clear();
      return res;
    })()`);
    for (const r of out) ok((r.y > 900 || r.st === 'lift') && r.hops === 0, `${r.kind} way ${r.n}: ${JSON.stringify(r)}`);
  }
  if (part === 'ways') return console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
  ok(await t.ev(`__p.storyPoint('Candy island: the town, the doors open')`), 'story point');
  await t.sleep(3000);
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  await t.sleep(2500);
  await t.ev(`__p.placeAt(...__p.places('regenboog').square)`);
  await t.sleep(1200);
  await t.ev(`__p.tap('snoepwerk')`);
  let open = false;
  for (let i = 0; i < 60 && !open; i++) (open = await t.ev(`!!document.getElementById('sweetworks')`)), await t.sleep(200);
  ok(open, 'a tap on the bakery: she goes in');
  await t.ev(`${mod}.then(m => { window.__w = m; })`);
  await t.sleep(3000);
  await shot('1-top');
  const mouse = (type, x, y) =>
    t.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
  // red and blue on the dough in the first dish, then its bottom opens
  for (const x of [303, 447]) {
    await mouse('mousePressed', x, 28);
    await t.sleep(700);
    await mouse('mouseReleased', x, 28);
  }
  await t.sleep(400);
  const b = await t.ev('(b => b && [b.x, b.y - __w.cam, b.paint])(__w.balls.find(b => b.y < 150 && Math.abs(b.x - 375) < 40))');
  ok(b && b[2][0] > 0.1 && b[2][2] > 0.1, 'the taps colour it: ' + JSON.stringify(b));
  await shot('2-paint');
  if (b) await t.click(b[0], b[1]);
  await t.sleep(2600);
  await shot('3-on-its-way');
  // the end of the wall, with one of every kind, and each of the three eats one
  await t.ev(`__w.drop({ x: 505, y: 915, paint: [0.5, 0, 0.4], choc: 0.6, len: 1.2 })`);
  await t.sleep(1800);
  await shot('4-below');
  await t.ev(`(() => { const mk = o => __w.drop(o); [[0, { paint: [0, 0, 0.6], choc: 1 }], [1, { paint: [0.6, 0, 0], choc: 1, air: 0.7 }], [2, { paint: [0, 0.6, 0.3], len: 1.6 }]].forEach(([i, o]) => __w.eat(__w.folk[i], mk({ x: 505, y: 880, ...o }))); })()`);
  await t.sleep(2600);
  await shot('5-eaten');
  // three sweets have come all the way down: they go out with her
  await t.ev(`[[0.6, 0, 0, 0, 1.4, 0], [0, 0.6, 0, 1, 0, 0], [0, 0.3, 0.5, 0, 0, 1]].forEach(([r, y, b, air, len, choc], i) => __w.drop({ x: 330 + i * 60, y: 990, paint: [r, y, b], air, len, choc }))`);
  await t.sleep(300);
  await t.click(719, 31);
  await t.sleep(500);
  ok(!(await t.ev(`!!document.getElementById('sweetworks')`)), 'out again by the x');
  await shot('6-outside');
  await t.sleep(900);
  await shot('7-sweets-fly');
  await t.sleep(2600);
  const table = await t.ev(`__p.toy('feesttafel')`);
  ok(table.sweets === 3 && !table.flying, 'her sweets lie on the party table: ' + JSON.stringify(table));
  console.log('outside', JSON.stringify(await t.ev(`__p.toy('snoepwerk')`)));
  await shot('8-on-the-table');
  // she walks on: what the sweets did goes on for a while, then only the colour is left
  await t.ev(`(P => __p.walkTo(P[0] + 1, P[1]))(__p.places('regenboog').table)`);
  await t.sleep(2500);
  await shot('9-by-the-table');
  await t.sleep(9000);
  const left = await t.ev(`__p.toy('snoepwerk')`);
  ok(left.girl?.tint && !left.girl.choc && left.girl.up < 0.02, 'only the colour is left: ' + JSON.stringify(left));
  await shot('10-only-colour');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
