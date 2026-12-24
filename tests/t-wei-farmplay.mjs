// What she does in the meadow's farm: ONLY=plants (every plant stands on the field's soil), spoon (the big wooden spoon:
// SHOTS=1 for pictures), soup (a vegetable into the pan by the field), flute (the animals come out to the flute player),
// bottle (the bottle from its table, always full), cake (the baker's cake starts the picnic)
const O = [44.15, 1.53];
export default async function (t) {
  const only = process.env.ONLY || 'spoon',
    base = process.env.SERVE ? `http://127.0.0.1:${process.env.SERVE}/game/` : t.base;
  let bad = 0;
  const ok = (v, what) => (console.log(v ? 'ok  ' : 'FAIL', what), v || bad++);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: +(process.env.DPR || 1), mobile: true });
  await t.go(`${base}?test&set=wei${process.env.SHOTS ? '&dof=0' : '&px=.12&msaa=0&dof=0'}`);
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1000);
  if (process.env.SHOTS)
    await t.ev(`(cv => { for (const el of document.body.querySelectorAll('*')) if (el !== cv && !el.contains(cv)) el.style.visibility = 'hidden'; })(document.querySelector('canvas'))`);
  // (without pictures only one frame in 1.5 s is drawn: the game's own clock then keeps up on a slow machine)
  await t.ev(`(r => { const draw = r.render.bind(r); let at = 0; window.__draw = false; r.render = (...a) => { if (!__draw && performance.now() - at < ${process.env.SHOTS ? 6000 : 1500}) return; draw(...a); at = performance.now(); }; })(__p.dbg.renderer)`);
  const toy = n => t.ev(`__p.toy('${n}')`),
    put = async (x, z) => {
      await t.ev(`__p.watch('excuse', 3); __p.placeAt(${x + O[0]}, ${z + O[1]})`);
      await t.sleep(600);
      await t.ev(`__p.tuneShot('wei', {})`);
      await t.sleep(1200);
    },
    until = async (js, s = 10) => {
      for (const end = Date.now() + s * 1000; Date.now() < end; await t.sleep(60)) if ((await t.ev(js)) === true) return true;
      return false;
    },
    shot = async n => {
      if (!process.env.SHOTS) return;
      await t.ev(`new Promise(done => { __draw = true; requestAnimationFrame(() => requestAnimationFrame(() => { __draw = false; done(1); })); })`);
      await t.shot(`tmp-shots/farm-${n}.png`);
    };
  const take = async kind => {
    await t.ev(`__p.toyDo('moestuin', 'pick', '${kind}', ${22.9 + O[0]}, ${-4.4 + O[1]})`);
    return ok(await until(`__p.toy('moestuin').holding === '${kind}'`, 6), kind + ' in her hands');
  };
  if (only === 'plants') {
    const out = await t.ev(`import('./fieldfolk.js').then(({ ACRE: A }) => {
      const line = way => Array.from({ length: 80 }, (_, i) => { const r = A.z[0] + ((A.z[1] - A.z[0]) * i) / 79, x = A.side(r, way); return [x, r + A.bend(x)]; }),
        top = r => Array.from({ length: 80 }, (_, i) => { const a = A.side(r, -1), x = a + ((A.side(r, 1) - a) * i) / 79; return [x, r + A.bend(x)]; }),
        edge = [...line(-1), ...line(1), ...top(A.z[0]), ...top(A.z[1])],
        far = __p.toy('moestuin').spots.map(q => [q.at[0] - ${O[0]}, q.at[1] - ${O[1]}]).map(([x, z]) => {
          const r = z - A.bend(x), inside = x > A.side(r, -1) && x < A.side(r, 1) && r > A.z[0] && r < A.z[1];
          return (inside ? 1 : -1) * Math.min(...edge.map(([a, b]) => Math.hypot(a - x, b - z)));
        });
      return far.map(v => +v.toFixed(2));
    })`);
    console.log(JSON.stringify(out));
    ok(out.length && Math.min(...out) >= 0.3, 'every vegetable at least .3 inside the field: ' + Math.min(...out));
  }
  if (only === 'spoon') {
    await put(23.4, -4.0);
    const kinds = (process.env.KIND || 'wortel,tomaat,kool,pompoen').split(',');
    for (const [i, kind] of kinds.entries()) {
      const pulls = +(process.env.PULLS || (i % 3) + 1);
      await take(kind);
      await t.ev(`__p.tap('houten-lepel')`);
      ok(await until(`__p.toy('lepel').load === '${kind}'`, 8), 'it lies in the spoon');
      await shot(kind + '-0load');
      await t.ev(`__p.tap('houten-lepel')`);
      await until(`__p.toy('lepel').pulls === 1`, 8);
      for (let n = 1; n < pulls; n++) await t.ev(`__p.tap('houten-lepel')`);
      ok((await toy('lepel')).pulls === pulls, pulls + ' pulls');
      await t.sleep(90);
      await shot(kind + '-1pull');
      ok(await until(`__p.toy('lepel').thrown === ${i + 1}`, 8), 'thrown');
      await t.sleep(130);
      await shot(kind + '-2fly');
      ok(await until(`__p.toy('lepel').lying.some(q => q.state === 'lie')`, 8), 'down: ' + JSON.stringify((await toy('lepel')).lying));
      await shot(kind + '-3down');
      ok(await until(`__p.toy('lepel').lying.some(q => q.state === 'eat')`, 14), 'somebody comes: ' + JSON.stringify((await toy('lepel')).lying));
      await shot(kind + '-4eat');
      ok(await until(`__p.toy('lepel').eaten === ${i + 1}`, 8), 'eaten');
    }
    await t.ev(`__p.tap('houten-lepel')`);
    ok(await until(`__p.toy('lepel').pulls === 1`, 8), 'empty it can be pulled too');
    await until(`__p.toy('lepel').pulls === 0`, 8);
    ok(await until(`Math.abs(__p.toy('lepel').lean - .72) < .05`, 8), 'and stands still again');
  }
  if (only === 'soup') {
    await put(22.9, -3.6);
    await take('tomaat');
    await t.ev(`__p.tap('soeppan')`);
    ok(await until(`__p.toy('soeppan').items.length === 1`, 10), 'the tomato is in the pan');
    await t.sleep(500);
    await t.ev(`__p.tap('soeppan')`);
    ok(await until(`__p.toy('soeppan').stirred`, 12), 'stirred');
    await t.ev(`__p.tap('soeppan')`);
    ok(await until(`__p.toy('soeppan').bowl`, 10), 'a bowl of soup in her hands');
    await shot('soup');
  }
  if (only === 'flute') {
    await put(31.0, 8.6);
    await t.ev(`__p.tap('fluitist')`);
    const who = ['schaap', 'schaap2', 'lam', 'big', 'big2'],
      at = () =>
        t.ev(`__p.dbg.figures.filter(f => ${JSON.stringify(who)}.includes(f.name)).map(f => [f.name, +(f.x - ${O[0]}).toFixed(1), +(f.z - ${O[1]}).toFixed(1)])`);
    const all = await until(`__p.dbg.figures.filter(f => ${JSON.stringify(who)}.includes(f.name)).every(f => f.z > ${O[1]} + 6)`, 50);
    ok(all, 'the animals come out to him: ' + JSON.stringify(await at()));
    await t.sleep(1500);
    await shot('flute');
  }
  if (only === 'bottle') {
    await put(31.4, -3.4);
    await t.ev(`__p.tap('melkfles')`);
    ok(await until(`__p.toy('fles').held`, 10), 'the bottle in her hands');
    for (const [i, who] of ['kalf', 'koe', 'kalf', 'koe', 'kalf'].entries()) {
      await t.ev(`__p.tap('${who}')`);
      ok(await until(`__p.toy('fles').drunk === ${i + 1}`, 14), who + ' drinks');
      ok(await until(`__p.toy('fles').held`, 6), 'and she still has it');
    }
    await shot('bottle');
    await t.ev(`__p.tap('melkfles')`);
    ok(await until(`__p.toy('fles').home`, 10), 'back on its table');
  }
  if (only === 'cake') {
    await put(26.4, -10.6);
    await t.ev(`__p.call('bakkerij', 'tap')`);
    ok(await until(`!!document.getElementById('bakebook')`, 20), 'the farmhouse: the sheet opens');
    await t.sleep(600);
    const at = sel =>
      t.ev(`[...document.querySelectorAll('${sel}')].map(e => { const q = e.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; })`);
    await t.click(...(await at('.bake-card'))[0]);
    await t.sleep(900);
    await t.click(...(await at('.bake-end.done'))[0]);
    ok(await until(`__p.toy('bakkerij').where === 'hands'`, 6), 'the cake is in her hands');
    await t.ev(`__p.tap('tafel')`);
    ok(await until(`__p.toy('picknick').done`, 25), 'on the table: the picnic starts');
    ok(await until(`__p.toy('picknick').phase === null && !__p.info().playing`, 40), 'and it ends');
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 5)), 'failed', bad);
}
