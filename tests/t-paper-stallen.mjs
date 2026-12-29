// The stables and the waterfall on the inner bank of Castle Island (game/stallen.js, game/waterval.js), with real touches.
//   ONLY=look     pictures of every spot by day        ONLY=nacht   ...and by night
//   ONLY=oud      she walks up, his head comes down; rubbed behind his ear; the nudge for more
//   ONLY=manen    the mane combed down, swept aside, ruffled up
//   ONLY=hooi     hay into her arms, carried to the old one; hay by the finger; thrown down for whoever can reach it
//   ONLY=rest     hay for the vain one and for the foal, his nose touched, rings in the trough
//   ONLY=weg      walked off with an armful: it stays at the yard
//   ONLY=veulen   walked at, it flees; stood still, it comes; petted; nose to nose with the unicorn
//   ONLY=samen    with the dragon after her: on foot past every spot and to the fall; the unicorn's button in the middle of it
//   ONLY=water    the fall parted by a finger; a pan under it; the big one filled, for the dipper, and poured out
//   (each part on its own: the foal remembers who it trusts)
//   SERVE=8828 PORT=9428 ONLY=oud node cdp.mjs tests/t-paper-stallen.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765,
    only = (process.env.ONLY || '').split(',').filter(Boolean),
    part = n => !only.length || only.includes(n);
  let bad = 0;
  const ok = (c, m) => {
    if (!c) bad++;
    console.log((c ? 'ok   ' : 'FAIL ') + m);
  };
  const until = async (x, s) => {
    for (let i = 0; i < s * 10; i++) {
      if (await t.ev(x)) return true;
      await t.sleep(100);
    }
    return false;
  };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.send('Emulation.setTouchEmulationEnabled', { enabled: true });
  await t.go(`http://127.0.0.1:${port}/game/?test`);
  await until('!!window.__p', 20);
  await t.ev(`__p.storyPoint('The castle island: over the bridge')`);
  await t.sleep(2500);
  await until('!!window.__p', 20);
  await t.sleep(900);
  await t.ev(`document.getElementById('devbar') && (document.getElementById('devbar').style.display = 'none')`);
  const K = () => t.ev(`__p.toy('stallen')`),
    W = () => t.ev(`__p.toy('waterval')`),
    pt = p => t.ev(`__p.point(${p.join()})`),
    shot = n => t.shot(`tmp-shots/stal-${n}.png`),
    pl = async n => (await t.ev(`__p.places('kasteel')`))[n],
    // (set down out in the yard, with room for the unicorn behind her; then she walks up)
    put = async (n, dx = 0, dz = 0) => {
      const p = await pl(n);
      await t.ev(`__p.watch('excuse', 2); __p.placeAt(${p[0] + dx}, ${p[1] + 1.7}); __p.watch('cut')`);
      await t.sleep(700);
      await walkTo(p[0] + dx, p[1] + dz);
      await t.sleep(400);
    },
    touch = (type, p) =>
      t.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1], id: 1 }] : [] }),
    tap = async p => {
      await touch('touchStart', p);
      await t.sleep(60);
      await touch('touchEnd');
      await t.sleep(80);
    },
    /** a finger along these places on the screen; `keep`: it stays down */
    finger = async (pts, ms = 500, keep = false) => {
      await touch('touchStart', pts[0]);
      const n = Math.max(2, Math.round(ms / 30 / (pts.length - 1)));
      for (let k = 1; k < pts.length; k++)
        for (let i = 1; i <= n; i++) {
          const q = i / n;
          await touch('touchMove', [
            pts[k - 1][0] + (pts[k][0] - pts[k - 1][0]) * q,
            pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * q
          ]);
          await t.sleep(16);
        }
      if (!keep) await touch('touchEnd');
    },
    near = ([x, y], dx, dy) => [x + dx, y + dy],
    walkTo = async (x, z) => {
      await t.ev(`__p.walkTo(${x}, ${z})`);
      await until(`(q => Math.hypot(q[0] - ${x}, q[1] - ${z}) < 0.3)(__p.info().girl)`, 9);
    };

  if (part('look')) {
    for (const [n, w] of [
      ['stables', 2600],
      ['oldhorse', 3800],
      ['vainhorse', 2600],
      ['hayrack', 2600],
      ['waterfall', 2800],
      ['gate', 2800],
      ['court', 2800]
    ].filter(q => !process.env.PLACES || process.env.PLACES.split(',').includes(q[0]))) {
      await put(n);
      await t.sleep(w);
      await shot('look-' + n);
      { const q = (await K()).air; ok(Math.min(...q) > 0.05, `${n}: their ears stay under the beams (${q})`); }
    }
  }
  if (part('nacht')) {
    await t.ev(`__p.evening(true)`);
    for (const [n, w] of [
      ['stables', 4200],
      ['oldhorse', 4200],
      ['vainhorse', 2600],
      ['waterfall', 2800]
    ]) {
      await put(n);
      await t.sleep(w);
      await shot('nacht-' + n);
    }
    const k = await K();
    ok(k.foal.mode === 'slaapt' && k.oud.y < -0.3, `they sleep (${k.foal.mode}, his nose ${k.oud.y})`);
    await t.ev(`__p.evening(false)`);
    await t.sleep(600);
  }
  if (part('oud')) {
    await put('stables');
    await t.sleep(1500);
    const k0 = await K();
    // (on his back: one of the dragon's smoke rings hangs before his head just then, and takes the tap)
    await tap(near(await pt(k0.spots.oudOor), 70, 35));
    ok(await until(`__p.toy('stallen').oud.y < -0.2`, 9), 'a tap on him: she walks up and his head comes down to her');
    await shot('oud-buigt');
    let k = await K(),
      p = await pt(k.spots.oudOor);
    await finger([near(p, -14, 0), near(p, 16, 4), near(p, -14, 0), near(p, 16, 4), near(p, -14, 0), near(p, 14, 4)], 2200, true);
    k = await K();
    await shot('oud-oor');
    ok(k.oud.bliss > 0.5, `rubbed behind his ear: he leans into it (${k.oud.bliss})`);
    await touch('touchEnd');
    ok(await until(`__p.toy('stallen').oud.nudge`, 3), 'let go: he nudges her for more');
    await t.sleep(350);
    await shot('oud-duwtje');
  }
  if (part('manen')) {
    await put('vainhorse');
    await t.sleep(1800);
    const a = await K(),
      p = await pt(a.spots.manen);
    await shot('manen-voor');
    for (const dx of [-46, -24, 0, 24, 44]) await finger([near(p, dx - 6, -62), near(p, dx + 6, 74)], 420);
    let b = await K();
    ok(b.ijdel.tidy > a.ijdel.tidy + 0.25, `combed down: tidier (${a.ijdel.tidy} to ${b.ijdel.tidy}), ${b.ijdel.straws} straws left`);
    await shot('manen-half');
    for (let r = 0; r < 2; r++) for (const dx of [-48, -30, -10, 10, 30, 48]) await finger([near(p, dx, -66), near(p, dx + 4, 84)], 380);
    b = await K();
    ok(b.ijdel.tidy > 0.8, `combed out (${b.ijdel.tidy})`);
    await t.sleep(500);
    await shot('manen-netjes');
    for (let r = 0; r < 2; r++) for (const dy of [-40, -5, 30]) await finger([near(p, -50, dy), near(p, 46, dy + 50)], 420);
    const c = await K();
    ok(Math.abs(c.ijdel.set - b.ijdel.set) > 0.12, `swept aside: it stays that way (${b.ijdel.set} to ${c.ijdel.set})`);
    await t.sleep(400);
    await shot('manen-opzij');
    for (const dx of [-40, -10, 20]) await finger([near(p, dx, 80), near(p, dx, -60)], 380);
    const d = await K();
    ok(d.ijdel.tidy < c.ijdel.tidy - 0.05, `ruffled upwards: messy again (${d.ijdel.tidy}), cross ${d.ijdel.cross} ${d.ijdel.shake}`);
    await shot('manen-tegen');
  }
  if (part('hooi')) {
    await put('stables');
    await t.sleep(1200);
    await tap(await pt((await K()).spots.rek));
    ok(await until(`__p.toy('stallen').hay.some(w => w.mode === 'arm')`, 8), 'a tap on the rack: an armful of hay');
    await t.sleep(1000);
    await shot('hooi-arm');
    await tap(await pt((await K()).spots.oudOor));
    ok(await until(`__p.toy('stallen').oud.chew`, 10), 'carried to the old one: he eats out of her arms');
    await shot('hooi-oud');
    ok(await until(`__p.toy('stallen').hay.every(w => w.mode === 'weg')`, 9), 'until it is gone');
    await t.sleep(400);
    await put('hayrack', -0.2, 0.2);
    await t.sleep(1800);
    let k = await K();
    const p = await pt(k.spots.rek);
    await finger([p, near(p, -60, -30), near(p, -150, 10)], 700, true);
    await shot('hooi-vinger');
    await touch('touchEnd');
    ok(await until(`__p.toy('stallen').hay.some(w => w.mode === 'ligt')`, 3), 'dragged off by the finger and let go: it falls');
    await t.sleep(300);
    await shot('hooi-grond');
  }
  if (part('rest')) {
    await put('stables');
    await t.sleep(900);
    const rack = async () => {
      await tap(await pt((await K()).spots.rek));
      return until(`__p.toy('stallen').hay.some(w => w.mode === 'arm')`, 9);
    };
    ok(await rack(), 'an armful of hay');
    await tap(await pt((await K()).spots.manen));
    ok(await until(`__p.toy('stallen').ijdel.chew`, 11), 'carried to the vain one: he eats too');
    await shot('rest-ijdel');
    ok(await until(`__p.toy('stallen').hay.every(w => w.mode !== 'arm')`, 12), 'until it is gone');
    await tap(await pt((await K()).spots.ijdelNeus));
    await t.sleep(600);
    ok((await K()).ijdel.a > 0, `his nose touched: he draws it back (${(await K()).ijdel.a})`);
    await put('hayrack', 0.8, 0.6);
    const b = (await K()).spots.bak;
    await tap(await pt(b));
    ok(await until(`__p.toy('stallen').rings > 0`, 9) && (await t.sleep(900), true), 'a tap on the trough: she walks up and touches the water');
    await t.sleep(900);
    const q = await pt(b);
    await finger([q, near(q, 60, 0)], 600);
    ok((await K()).rings > 2, `a finger draws rings (${(await K()).rings})`);
    await shot('rest-bak');
    await put('oldhorse');
    ok(await until(`__p.toy('stallen').foal.mode === 'bij'`, 20), 'the foal is with her');
    ok(await rack(), 'another armful');
    const o = await pl('oldhorse');
    await walkTo(o[0] + 3.9, o[1] + 1);
    await shot('rest-hooi');
    ok(await until(`__p.toy('stallen').hay.every(w => w.mode !== 'arm' || w.size < 0.9)`, 14), 'the foal has some out of her arms');
    await shot('rest-veulen');
  }
  if (part('weg')) {
    await put('stables');
    await t.sleep(900);
    await tap(await pt((await K()).spots.rek));
    await until(`__p.toy('stallen').hay.some(w => w.mode === 'arm')`, 9);
    const g = await pl('gate');
    await walkTo(g[0] + 6, g[1] + 0.4);
    const h = (await K()).hay.filter(w => w.mode !== 'weg');
    ok(h.length === 1 && h[0].mode === 'ligt' && h[0].x > -5.6, `walked off with hay: it lies at the edge of the yard (${JSON.stringify(h)})`);
  }
  if (part('veulen')) {
    await put('stables');
    await t.sleep(1500);
    const o = await pl('oldhorse');
    await walkTo(o[0], o[1]);
    ok(await until(`__p.toy('stallen').foal.mode === 'uit' && __p.toy('stallen').foal.z > 0`, 9), 'she stands still: the foal comes out from under him');
    await shot('veulen-komt');
    const run = Date.now();
    await walkTo(o[0] + 0.9, o[1] + 0.5);
    ok(['vlucht', 'weg', 'gluurt'].includes((await K()).foal.mode), 'she walks at it: it is gone again');
    await shot('veulen-weg');
    await walkTo(o[0], o[1]);
    ok(await until(`__p.toy('stallen').foal.mode === 'snuf'`, 16), `still again: it smells her hand (${((Date.now() - run) / 1000).toFixed(1)} s)`);
    await t.sleep(500);
    await shot('veulen-snuf');
    await until(`__p.toy('stallen').foal.tame`, 4);
    await t.sleep(300);
    const f = await pt((await K()).spots.veulen);
    await finger([near(f, -10, -8), near(f, 26, 0), near(f, -10, -8), near(f, 26, 0), near(f, -10, -8)], 1300, true);
    ok((await K()).foal.love > 0.3, `petted (${(await K()).foal.love})`);
    await shot('veulen-aai');
    await touch('touchEnd');
    ok(await until(`__p.toy('stallen').foal.mode === 'neus'`, 14), 'the unicorn comes round to it');
    await t.sleep(1900);
    await shot('veulen-neus');
    ok(await until(`__p.toy('stallen').foal.met > 0`, 5), 'nose to nose');
    await until(`__p.toy('stallen').foal.mode === 'dolt'`, 4);
    await t.sleep(900);
    await shot('veulen-dolt');
    await until(`__p.toy('stallen').foal.mode === 'bij'`, 9);
    await t.sleep(400);
    const g = await pl('gate');
    await walkTo(g[0] + 3, g[1] + 2);
    ok(await until(`['gluurt', 'weg', 'naarhuis'].includes(__p.toy('stallen').foal.mode)`, 6), 'she leaves: it goes home, and the unicorn comes along');
    ok(!(await t.ev(`__p.dbg.uni ? __p.dbg.uni.busy : false`)), 'the unicorn is hers again');
  }
  if (part('samen')) {
    // the dragon made a friend by a tap, then she is set down at the bridge and walks everywhere
    const d = await t.ev(`(f => f && [f.x, f.z])(__p.dbg.figures.find(f => f.name === 'draakje'))`);
    await t.ev(`__p.watch('excuse', 3); __p.placeAt(${d[0] + 1.6}, ${d[1] + 0.8})`);
    await t.sleep(2500);
    await t.ev(`__p.tap('draakje')`);
    await t.sleep(1500);
    console.log('     ' + JSON.stringify(await t.ev(`__p.toy('draakje')`)).slice(0, 200));
    const g = await pl('gate');
    await t.ev(`__p.watch('excuse', 4); __p.placeAt(${g[0]}, ${g[1]}); (f => ((f.x = ${g[0]} - 1.5), (f.z = ${g[1]} + 0.3)))(__p.dbg.figures.find(f => f.name === 'draakje'))`);
    await t.sleep(1500);
    for (const n of ['vainhorse', 'oldhorse']) {
      const p = await pl(n);
      await walkTo(p[0], p[1]);
      await t.sleep(2200);
      await shot('samen-' + n);
    }
    ok(await until(`__p.toy('stallen').foal.mode === 'bij'`, 20), 'with company too the foal comes');
    await t.sleep(700);
    await shot('samen-veulen');
    const b = await t.ev(`(r => [r.x + r.width / 2, r.y + r.height / 2])(document.getElementById('ride').getBoundingClientRect())`);
    await until(`__p.toy('stallen').foal.mode === 'komuni'`, 9);
    // (she is on its back at once, everywhere in the game)
    await t.ev(`__p.watch('excuse', 1)`);
    await tap(b);
    await t.sleep(700);
    const near2 = `(i => Math.hypot(i.uni[0] - i.girl[0], i.uni[1] - i.girl[1]))(__p.info())`;
    ok((await t.ev(near2)) < 0.8, `the button in the middle of it: she rides (${(await t.ev(near2)).toFixed(2)})`);
    await t.sleep(2600);
    await shot('samen-rijdt');
    const r = await pl('hayrack');
    await walkTo(r[0], r[1] + 0.5);
    ok((await t.ev(near2)) < 0.8, 'and it carries her on');
    await t.ev(`__p.watch('excuse', 1)`);
    await tap(b);
    await t.sleep(900);
    await walkTo(g[0], g[1]);
    const w = await pl('waterfall');
    await walkTo(w[0], w[1]);
    await t.sleep(2500);
    await shot('samen-waterval');
    ok((await t.ev(near2)) < 2.2, 'the unicorn is with her at the fall');
  }
  if (part('water')) {
    await put('waterfall', 0.6, 0.1);
    await t.sleep(2200);
    let w = await W();
    const p = await pt(w.spots.water);
    await shot('water-dicht');
    await finger([near(p, 30, 10), p, near(p, -10, 6), p], 1100, true);
    await t.sleep(900);
    w = await W();
    await shot('water-open');
    ok(w.finger && w.under <= 3, `a finger in it: the water parts (${w.under} strips below it), spray ${w.spray}, rainbow ${w.bow}`);
    await touch('touchEnd');
    await t.sleep(900);
    // the frying pan under the fall
    w = await W();
    let a = await pt(w.spots.pans[0]),
      f = await pt(w.spots.fall);
    await finger([a, near(f, 20, 0)], 900);
    await t.sleep(2600);
    await shot('water-pan');
    w = await W();
    ok(w.pans[0].wet && w.rings > 2, `the pan drums under it (${w.rings} notes), soot ${w.pans[0].soot}`);
    // the big one pushes the others along
    a = await pt(w.spots.pans[2]);
    await finger([a, near(f, 50, 10)], 1200);
    ok(await until(`__p.toy('waterval').pans[2].fill > 0.7`, 14), 'the big one fills');
    w = await W();
    await shot('water-vol');
    ok(w.pans[2].y < 1.75, `and hangs heavy (${w.pans[2].y})`);
    a = await pt(w.spots.pans[2]);
    await finger([a, near(a, 90, 0), near(a, 150, 0)], 1200);
    ok(await until(`__p.toy('waterval').bird.mode === 'bad'`, 12), 'out of the water and quiet: the dipper takes its bath');
    await t.sleep(700);
    await shot('water-bad');
    w = await W();
    a = await pt(w.spots.pans[2]);
    await finger([a, near(a, 0, 60), near(a, 0, 70)], 700, true);
    await t.sleep(1700);
    await shot('water-leeg');
    await touch('touchEnd');
    w = await W();
    ok(w.pans[2].fill < 0.2, `pulled down it is poured out (${w.pans[2].fill})`);
    ok(await until(`__p.toy('waterval').bird.mode === 'steen'`, 5), 'and the dipper is back on its stone');
  }
  console.log(bad ? `${bad} FAILED` : 'all ok');
}
