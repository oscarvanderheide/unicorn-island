// The carousel (game/draaimolen.js, docs/islands/kasteel-plan.md 5), played with a real finger on a phone lying down.
//   ONLY=look     pictures: from the ground, riding slowly, riding from every side
//   ONLY=choose   she takes one mount, gets off, and takes another; a tap on the ground gets her off too
//   ONLY=wind     the key turned by a finger: a little is short, a lot is long and faster; the other way round it goes backwards
//   ONLY=push     a finger on the ring takes it along, brakes it, turns it round (the spring goes along), and she gets off a wound one
//   ONLY=ring     a ring missed, a ring caught; it hangs back by itself
//   ONLY=dragon   his first round and his second, off, and at once on again
//   ONLY=round    she walks round behind it: the camera comes round, so the tent does not hide her
//   WHO=fenna     the other girl rides
//   SERVE=<port> PORT=<cdp port> ONLY=choose node cdp.mjs tests/t-paper-draaimolen.mjs     (SPEED=3 in front: three times as fast)
import fs from 'node:fs';
export default async function (t) {
  const port = process.env.SERVE || 8765,
    only = process.env.ONLY || '',
    part = n => !only || only === n;
  const ok = (c, m) => (console.log((c ? 'ok   ' : 'FAIL ') + m), c);
  fs.mkdirSync('tmp-shots', { recursive: true });
  const st = async () => {
    const s = await t.ev(`__p.toy('draaimolen')`);
    if (!s || typeof s === 'string') throw new Error('the page threw: ' + s);
    return s;
  };
  const until = async (test, secs) => {
    for (const end = Date.now() + secs * 1000; Date.now() < end; ) {
      const s = await st();
      if (test(s)) return s;
      await t.sleep(60);
    }
    return null;
  };
  const touch = (type, p) => t.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1] }] : [] });
  const tap = async p => { await touch('touchStart', p); await touch('touchEnd'); await t.sleep(120); };
  const tapOn = async k => tap((await st()).at[k]);
  const shot = n => t.shot(`tmp-shots/molen-${n}.png`);
  /** the key turned by a finger going round it: `n` turns (under 0: to the left) */
  const wind = async (n, r = 24) => {
    const c = (await st()).at.key, steps = Math.ceil(Math.abs(n) * 12), at = i => { const a = -1.57 + (Math.sign(n) * i * Math.PI) / 6; return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]; };
    await touch('touchStart', at(0));
    for (let i = 1; i <= steps; i++) { await touch('touchMove', at(i)); await t.sleep(25); }
    await touch('touchEnd');
  };
  /** a finger drawn over the front of the ring by `dx` points, held there `still` ms, and let go */
  const swipe = async (dx, still = 0) => {
    const b = (await st()).at.board, p = [b[0], b[1] - 45], x0 = p[0] - dx / 2;
    // (a little above the edge: the test page's own readout lies over the edge itself)
    await touch('touchStart', [x0, p[1]]);
    for (let i = 1; i <= 8; i++) { await touch('touchMove', [x0 + (dx * i) / 8, p[1]]); await t.sleep(30); }
    if (still) await t.sleep(still);
    await touch('touchEnd');
  };
  const open = async () => {
    await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
    await t.go(`http://127.0.0.1:${port}/game/?test${process.env.WHO ? '&who=' + process.env.WHO : ''}`);
    const up = async () => { for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(300); };
    await up();
    await t.ev(`__p.storyPoint('The castle island: over the bridge')`);
    await t.sleep(2500); await up(); await t.sleep(700);
    const p = (await t.ev(`__p.places('kasteel')`)).carousel;
    await t.ev(`__p.placeAt(${p[0]}, ${p[1]})`);
    await t.sleep(4500);
  };
  const board = async k => {
    await tapOn(k);
    const s = await until(q => q.mode === 'ride', 14);
    ok(s && s.mount === k, `a tap on the ${k}: she is on it (${s && s.mount})`);
    // (the camera comes to rest)
    await t.sleep(1000);
    return s;
  };
  const off = async (how, why) => { await how(); ok(await until(q => q.mode === null, 10), why); };
  await open();
  if (part('look')) {
    await shot('0-grond');
    await board('wit');
    await t.sleep(1200); await shot('1-op');
    await wind(3); await shot('1-gewonden');
    for (let i = 0; i < 6; i++) { await t.sleep(1300); await shot('2-rijdt-' + i); }
    await t.ev('__p.evening(true)'); await t.sleep(3000); await shot('2-avond');
    await off(() => tapOn('her'), 'a tap on her: it stops at the front and she gets off');
    await t.sleep(500); await shot('3-af');
  }
  if (part('round')) {
    const c = (await t.ev(`__p.places('kasteel')`)).carousel;
    await t.ev(`__p.placeAt(${c[0] - 0.6}, ${c[1] - 7})`); await t.sleep(1500);
    await t.ev(`__p.keys(['d'])`); await t.sleep(1500); await shot('o-achter'); await t.ev(`__p.keys([])`); await t.sleep(1500); await shot('o-stil');
    ok(await t.ev(`__p.canReach(${c[0]}, ${c[1]})`), 'behind it and back: she can walk to its front');
  }
  if (part('choose')) {
    await board('zwaan'); await t.sleep(700); await shot('k-zwaan');
    ok(Math.abs((await st()).w) < 0.05, 'nothing wound: it stands still');
    await off(() => tapOn('her'), 'a tap on her: off');
    await t.sleep(600); ok(await t.ev('__p.uniOk()') && (await t.ev('__p.info()')).lift === 0, 'they stand on the ground');
    // the one that is at the back now: the ring turns it to her
    const s0 = await st(), back = ['wit', 'nacht', 'haas', 'vos'].sort((a, b) => s0.at[a][1] - s0.at[b][1])[0];
    await board(back); await t.sleep(700); await shot('k-ander');
    // while it stands, a tap on another one: she changes over
    const s1 = await st(), other = ['wit', 'nacht', 'haas', 'vos', 'zwaan'].filter(k => k !== back).sort((a, b) => s1.at[b][1] - s1.at[a][1])[0];
    await tapOn(other); ok(await until(q => q.mode === 'ride' && q.mount === other, 16), `a tap on the ${other} from the ${back}: she changes over`);
    await t.sleep(900);
    await off(async () => tap([690, 240]), 'a tap on the grass beside it: off');
  }
  if (part('wind')) {
    // from the ground, nobody on it
    await wind(1); const g = await st(); ok(g.s > 0.7 && g.mode === null, `one turn of the key from the ground: ${g.s} wound`);
    await t.sleep(1500); ok((await st()).w > 0.5, 'and round it goes, empty'); await shot('w-leeg');
    await board('nacht');
    await t.sleep(1500); const one = await st(); ok(one.w > 0.4, `the spring goes on under her (${one.w})`);
    ok(await until(q => q.s === 0, 25), 'it runs down'); const end = await until(q => Math.abs(q.w) < 0.02, 25); ok(end && Math.abs(end.herTh - 90) < 25, `and she comes to rest in front (${end && end.herTh})`);
    await t.sleep(300); await wind(3.4); await t.sleep(2500); const full = await st(); ok(full.w > one.w + 0.25, `wound far it goes faster (${one.w}, ${full.w})`); ok(full.uni === 'on', 'the unicorn hopped on across from her'); await shot('w-vol');
    const ups = []; for (let i = 0; i < 10; i++) { ups.push((await st()).ups[2]); await t.sleep(250); } ok(Math.max(...ups) - Math.min(...ups) > 0.15, `her horse rises and falls (${Math.min(...ups)} to ${Math.max(...ups)})`);
    // the other way: first it unwinds, then it winds up the other way round, and the ring turns back
    const f0 = (await st()).s; await wind(-1.2); const un = await st(); ok(un.s < f0 - 1 && un.s > 0 && un.w > 0, `turned back a little it unwinds (${f0} to ${un.s})`);
    await wind(-3.6); const back = await until(q => q.w < -0.5, 12); ok(back, `wound to the left it slows, stands and goes backwards (${back && back.w})`); await t.sleep(900); await shot('w-achteruit');
    await off(() => tapOn('her'), 'and off');
  }
  if (part('push')) {
    await board('haas'); await t.sleep(900);
    await swipe(230); const p = await st(); ok(p.w > 0.6, `a finger drawn to the right takes it along (${p.w})`); await shot('d-duw');
    await t.sleep(900); ok((await st()).w > 0.4, 'let go, it goes on');
    await swipe(24, 900); ok(Math.abs((await st()).w) < 0.25, `a hand laid on it brakes it (${(await st()).w})`);
    // and held right at the back, behind the mast: the camera leans aside
    await swipe(200); await until(q => q.herTh > -110 && q.herTh < -75, 14); await swipe(24, 2200); await shot('d-achter');
    await wind(2.5); await t.sleep(1500); const f = await st(); ok(f.w > 0.7, `wound: ${f.w}`);
    await swipe(-260); await swipe(-260); await t.sleep(1500); const r = await st(); ok(r.w < -0.5 && r.s > 0.3, `pushed round the other way the spring goes along (${r.w})`); await shot('d-om');
    await t.ev(`__p.keys(['a'])`); await t.sleep(1700); await t.ev(`__p.keys([])`); ok((await st()).w < -3, 'the key a: fast'); await shot('d-sterren');
    await off(() => t.ev(`__p.keys(['s'])`), 'off a wound, fast one'); await t.ev(`__p.keys([])`);
    const left = await st(); await t.sleep(1500); const l2 = await st(); ok(left.s > 0 && Math.abs(l2.w) < 0.05, `it waits with its spring (${l2.s})`);
    await board('vos'); ok(await until(q => Math.abs(q.w) > 0.4, 6), 'on again, and it goes on by itself');
    await off(() => tapOn('her'), 'off');
  }
  if (part('ring')) {
    await board('wit'); await t.sleep(3000); await wind(2.2);
    await until(q => q.uni === 'on', 14);
    // a miss: reaching where no ring is
    await until(q => q.handTh < 25 && q.handTh > -60, 14); await tap([400, 26]); await t.sleep(80); const m0 = await st(); ok(m0.reach > 0, 'a tap: she reaches'); await t.sleep(900); const m = await st(); ok(m.caught === 0, 'nothing there: nothing happens'); 
    // a catch: a tap as she comes to them
    await until(q => q.handTh < 104 && q.handTh > 84, 14); await tap([400, 26]); await shot('r-reikt');
    const c = await until(q => q.caught > 0, 3); ok(c, 'a tap in time: a ring on her arm'); await t.sleep(420); await shot('r-arm');
    await until(q => q.handTh < 104 && q.handTh > 84, 14); await tap([400, 26]); const c2 = await until(q => q.rings.includes('horn') && q.rings.includes('arm'), 3); ok(c2, `a second one lands on the unicorn's horn (${c2 && c2.rings})`); await t.sleep(500); await shot('r-hoorn');
    await t.sleep(1500); await shot('r-hoorn2');
    ok(await until(q => q.rings.every(x => x === 'hook'), 16), 'after a while they hang back');
    // by a tap on the ring itself
    await until(q => q.handTh < 120 && q.handTh > 95, 14); const k = (await st()).at.rings[1]; await tap(k); ok(await until(q => q.caught > 2, 3), 'a tap on a ring itself');
    await off(() => tapOn('her'), 'off with a ring on her arm'); ok(await until(q => q.rings.every(x => x === 'hook'), 5), 'and it hangs back');
  }
  if (part('dragon')) {
    await t.ev(`(() => { __p.watch('excuse', 1.5); const f = __p.dbg.figures.find(q => q.name === 'draakje'), g = __p.dbg.figures.find(q => q.name === 'girl'); f.x = g.x - 3.4; f.z = g.z + 0.2; })()`);
    await t.sleep(300); await t.ev(`__p.tap('draakje')`); await t.sleep(2600);
    await board('wit'); await wind(3.6);
    ok(await until(q => q.dragon.mode === 'creep', 12), 'he comes closer'); await t.sleep(500); await shot('e-sluipt');
    ok(await until(q => q.dragon.mode === 'ride', 16), 'and hops on'); let n = 0;
    for (; n < 12; n++) { const s = await st(); if (s.dragon.turn > 0.97) break; if (Math.sin(((s.herTh + 36) * Math.PI) / 180) > 0.45) await shot('e-stijf-' + n); await t.sleep(450); }
    const one = await until(q => q.dragon.frame === 12, 8); ok(one && one.dragon.turn >= 0.99, `green and stiff for a whole round (${one && one.dragon.turn}), then a smoke ring`); await shot('e-rook');
    ok(await until(q => q.dragon.loves, 5), 'and then he loves it'); for (n = 0; n < 7; n++) { await t.sleep(500); await shot('e-blij-' + n); }
    await off(() => tapOn('her'), 'she gets off, and he too'); await t.sleep(700); await shot('e-nogeens');
    ok(await until(q => q.dragon.mode === null, 8), 'his own again');
    await board('zwaan'); ok(await until(q => q.dragon.mode === 'ride' && q.dragon.frame >= 13, 16), 'once more: he is on at once, wings up'); await shot('e-weer');
    await off(() => tapOn('her'), 'off'); await until(q => q.dragon.mode === null, 8);
    const f = await t.ev(`(() => { const f = __p.dbg.figures.find(q => q.name === 'draakje'); return [f.lift || 0, f.floatY ?? null, f.yaw ?? null, f.frame]; })()`); ok(f[0] === 0 && f[1] === null && f[2] === null, 'he stands on the ground as he did');
  }
}
