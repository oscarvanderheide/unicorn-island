// What she does in the meadow's farm: ONLY=plants (every plant stands on the field's soil), catapult (the catapult:
// SHOTS=1 for pictures), soup (a vegetable into the pan by the field), flute (the animals come out to the flute player),
// field (what stands in the field, the sprinkler out of the barn and into the field; SHOTS=1), row (a vegetable from the back
// row into the pan and into the catapult, the can on three holes at once), bottle (the bottle from its table, always full), cake (the baker's cake starts the picnic)
const O = [44.15, 1.53];
export default async function (t) {
  const only = process.env.ONLY || 'catapult',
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
  const spots = () => t.ev(`__p.toy('moestuin').spots`),
    count = (q, n) => q.filter(o => o.stage === n).length;
  if (only === 'field') {
    await put(15.7, -2.4);
    const q = await spots();
    console.log('holes', q.length, 'grown', count(q, 2), 'sprouts', count(q, 1), 'stats', JSON.stringify(await t.ev(`__p.stats()`)).slice(0, 400));
    ok(count(q, 2) === 8 && count(q, 1) === 4 && q.length > 50, 'a few vegetables, many holes');
    await shot('field-0start');
    if (process.env.JUST === 'look') return;
    await put(26.6, -14.6);
    await t.ev(`__p.tap('boerenschuur')`);
    ok(await until(`__p.toy('boerenschuur').open > 0.97`, 10), 'the barn opens');
    await t.sleep(1200);
    await shot('field-1barn');
    await t.ev(`__p.toyDo('veldsproeier', 'tap')`);
    ok(await until(`__p.toy('veldsproeier').mode === 'held'`, 10), 'the sprinkler in her hands');
    await put(15.4, -8.6);
    await t.ev(`__p.toyDo('veldsproeier', 'tap')`);
    ok(await until(`__p.toy('veldsproeier').mode === 'down'`, 5), 'down in the field');
    for (let i = 1; i < 4; i++) {
      await t.sleep(3300);
      const n = await spots();
      console.log('after', (i * 3.3).toFixed(0), 's grown', count(n, 2), 'sprouts', count(n, 1));
    }
    await shot('field-2sprinkler');
    ok(count(await spots(), 2) > 14, 'what it wets grows');
    console.log('stats', JSON.stringify(await t.ev(`__p.stats()`)).slice(0, 400), JSON.stringify(await toy('veldsproeier')));
    await t.ev(`__p.toyDo('veldsproeier', 'tap')`);
    ok(await until(`__p.toy('veldsproeier').mode === 'held'`, 10), 'picked up again');
    await put(26.6, -14.6);
    await t.ev(`__p.tap('boerenschuur')`);
    ok(await until(`__p.toy('veldsproeier').mode === 'shed'`, 10), 'and back in the barn');
  }
  if (only === 'row') {
    const back = async what => {
      const i = (await spots()).findIndex(o => o.stage === 2),
        o = (await spots())[i];
      await put(o.at[0] - O[0] - 1.2, o.at[1] - O[1] + 0.4);
      await t.ev(`__p.toyDo('moestuin', 'tapAt', ${i})`);
      ok(await until(`!!__p.toy('moestuin').holding`, 10), what + ': ' + o.kind + ' pulled, hole ' + i);
      return o.kind;
    };
    await back('the pan');
    await put(20.4, -2.6);
    await t.ev(`__p.tap('soeppan')`);
    ok(await until(`__p.toy('soeppan').items.length === 1`, 10), 'in the pan');
    await back('the catapult');
    await put(20.4, -3.2);
    await t.ev(`__p.tap('katapult')`);
    ok(await until(`__p.toy('katapult').load.length === 5`, 10), 'in the catapult');
    // the can: one pour, three holes
    await put(20.6, -5.6);
    await t.ev(`__p.tap('wei-gieter')`);
    ok(await until(`__p.toy('moestuin').held`, 10), 'the can');
    await t.ev(`__p.toyDo('moestuin', 'fill')`);
    const q = await spots(),
      i = q.findIndex((o, k) => k > 1 && [k - 1, k, k + 1].every(m => q[m]?.stage === 0 && Math.abs(q[m].at[1] - o.at[1]) < 0.4));
    await put(q[i].at[0] - O[0] - 1, q[i].at[1] - O[1] + 0.5);
    await t.ev(`__p.toyDo('moestuin', 'tapAt', ${i})`);
    ok(await until(`[${i - 1}, ${i}, ${i + 1}].every(k => __p.toy('moestuin').spots[k].stage === 2)`, 12), 'one pour, three grow');
    ok((await toy('moestuin')).full === 5, 'five pours left');
  }
  if (only === 'catapult') {
    await put(20.0, -3.2);
    const at = () => toy('katapult');
    await shot('kata-0rest');
    ok((await at()).load.length === 4, 'four vegetables in it from the start');
    if (process.env.JUST === 'look') return;
    await take('wortel');
    await t.ev(`__p.tap('katapult')`);
    ok(await until(`__p.toy('katapult').load.length === 5`, 8), 'hers goes in with them');
    await t.sleep(1500);
    await shot('kata-1load');
    await t.ev(`__p.tap('katapult')`);
    ok(await until(`__p.toy('katapult').thrown === 5`, 8), 'all five fly');
    await shot('kata-2fly');
    await t.sleep(300);
    await shot('kata-3fly');
    ok(await until(`__p.toy('katapult').lying.every(q => q.state !== 'fly' && q.who)`, 8), 'down, each has its eater');
    console.log(JSON.stringify(await at()));
    await shot('kata-4down');
    await until(`__p.toy('katapult').lying.some(q => q.state === 'eat')`, 14);
    await shot('kata-5eat');
    ok(await until(`__p.toy('katapult').eaten === 5`, 40), 'all eaten: ' + JSON.stringify((await at()).lying));
    ok(await until(`__p.toy('katapult').mode === 'rest'`, 8), 'wound down again');
    await t.ev(`__p.tap('katapult')`);
    ok(await until(`__p.toy('katapult').mode === 'up'`, 8), 'empty it goes too');
    await shot('kata-6empty');
  }
  if (only === 'soup') {
    await put(20.4, -2.6);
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
    ok(await until(`__p.toy('bakkerij').cake && __p.toy('bakkerij').where === 'door'`, 6), 'the cake stands by the door');
    await t.sleep(1500);
    ok(await t.ev(`__p.toy('bakkerij').where === 'door'`), 'and stays there');
    await shot('cake-door');
    for (const n of [1, 2]) {
      await t.ev(`__p.tap('taart')`);
      ok(await until(`__p.toy('bakkerij').cake.bites === ${n}`, 10), 'a tap: bite ' + n);
    }
    await shot('cake-bitten');
    await t.ev(`__p.tap('tafel')`);
    ok(await until(`__p.toy('bakkerij').where === 'hands'`, 12), 'a tap on the table: she fetches it');
    await shot('cake-carry');
    ok(await until(`__p.toy('bakkerij').where === 'table' && __p.toy('picknick').done`, 25), 'and sets it before the baker');
    await t.sleep(600);
    ok(await t.ev(`!__p.info().playing`), 'no film');
    await shot('cake-table');
    for (let i = 0; i < 3; i++) {
      await t.ev(`__p.tap('taart')`);
      await t.sleep(2200);
    }
    ok(await until(`__p.toy('bakkerij').cake === null && __p.toy('bakkerij').where === 'door'`, 8), 'five bites and it is gone');
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 5)), 'failed', bad);
}
