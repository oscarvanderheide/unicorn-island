// The beach's digging, the odd cases (sandfield.js, beach2.js): two taps while she digs (one scoop more; the next hole after it), walking
// off halfway, a hole by the slope and one by the boards, over the heap and through the hole, the evening. Pictures: tmp-shots/odd-*.png
export default async function (t) {
  const port = process.env.SERVE || 8765, ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (e, s = 20) => { for (let i = 0; i < s * 20; i++) { if ((await t.ev(e)) === true) return true; await t.sleep(50); } return false; };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?set=strand&test`); await until('!!window.__p && !!__p.toy("schep")'); await t.sleep(1500);
  const st = () => t.ev(`__p.toy('schep')`), s0 = await st(), W = (x, z) => [x + s0.spade[0] + 2, z + s0.spade[1] - 3.75], Y = -0.32;
  const tap = async (x, z) => { const [a, b] = W(x, z), p = await t.ev(`__p.point(${a}, ${Y}, ${b})`); await t.click(p[0], p[1]); };
  const put = async (x, z) => { const [a, b] = W(x, z); await t.ev(`__p.placeAt(${a}, ${b})`); await t.sleep(2600); };
  const idle = () => until(`!__p.toy('schep').digging && !__p.toy('schep').next`, 25), digs = () => until(`__p.toy('schep').digging`, 8);
  await t.ev(`__p.placeAt(${s0.spade[0] + 0.5}, ${s0.spade[1] + 0.5})`); await t.sleep(1200); await t.ev(`__p.tap('schep')`); ok(await until(`__p.toy('schep').held`), 'she has the spade');
  // two taps while she digs
  await put(3.2, 4.0); await tap(4.4, 4.2); ok(await digs(), 'digs'); await t.sleep(500);
  const b4 = await st(), o4 = (await t.ev('__p.info()')).girl; await tap(4.4, 4.2); await t.sleep(100); console.log('taps while she digs: scoop', b4.scoop, 'of', b4.many, 'then', (await st()).many, JSON.stringify(o4), JSON.stringify(b4.heaps), JSON.stringify(W(4.4, 4.2))); await idle();
  let s = await st(); ok(s.digs === 4 && s.holes === 1, `a tap on her hole while she digs: a scoop more (${s.digs} scoops, ${s.holes} hole) ${JSON.stringify(s.sand)}`); await t.shot('tmp-shots/odd-1-more.png');
  await t.sleep(5000); await tap(5.6, 3.4); ok(await digs(), 'digs again'); await t.sleep(400); await tap(7.0, 3.6); await t.sleep(200); ok(!!(await st()).next, 'a tap further on is kept'); await idle(); await t.sleep(300); await digs(); await idle();
  s = await st(); ok(s.holes === 3, 'and she digs there next: holes ' + s.holes); await t.sleep(800); await t.shot('tmp-shots/odd-2-three.png');
  if (process.env.SHORT) return;
  // off halfway
  await tap(5.0, 5.0); await digs(); await t.sleep(1100); const [a, b] = W(7.5, 3.6); await t.ev(`__p.walkTo(${a}, ${b})`); ok(await until(`!__p.toy('schep').digging`, 3), 'sent off halfway: she goes'); await t.sleep(1800);
  s = await st(); ok(s.held && s.grip < 0.08, 'the spade is still in her hands, gap ' + s.grip); await t.shot('tmp-shots/odd-3-off.png');
  // close to the slope and to the boards
  await put(5.2, 5.0); await tap(6.4, 4.7); ok(await digs(), 'a hole by the slope'); await idle(); await t.sleep(700); await t.shot('tmp-shots/odd-4-slope.png');
  await put(1.2, 2.6); await tap(0.35, 2.4); const by = await digs(); console.log('by the boards:', by); await idle(); await t.sleep(700); await t.shot('tmp-shots/odd-5-boards.png');
  // through a hole and over a heap on foot
  s = await st(); const h = s.holes; ok(h > 0, 'holes ' + h); const heap = s.heaps[0];
  await t.ev(`__p.placeAt(${heap[0]}, ${heap[1] + 0.9})`); await t.sleep(2600); await t.ev(`__p.walkTo(${heap[0]}, ${heap[1]})`); await t.sleep(900);
  const her = await t.ev('__p.info()'), g = await t.ev(`__p.ground(${her.girl[0]}, ${her.girl[1]})`); console.log('on the heap', JSON.stringify(her.girl), JSON.stringify(g), 'heights', JSON.stringify(s.sand[0])); await t.shot('tmp-shots/odd-6-heap.png');
  // down into a hole and out on its other side
  { const [px, pz] = s.heaps[0], hx = px + 2.14, low = []; await t.ev(`__p.placeAt(${hx + 0.95}, ${pz})`); await t.sleep(2600); await t.ev(`__p.walkTo(${hx - 1.0}, ${pz})`);
    for (let i = 0; i < 30; i++) { const g = (await t.ev('__p.info()')).girl; low.push([+g[0].toFixed(2), +g[2].toFixed(2), +g[1].toFixed(2)]); if (Math.abs(g[0] - hx) < 0.12) await t.shot('tmp-shots/odd-8-in.png'); await t.sleep(60); }
    console.log('the hole at', hx, pz, 'her way', JSON.stringify(low.slice(0, 14)));
    ok(Math.min(...low.map(q => q[1])) < -0.4, 'she goes down into the hole'); ok(low.at(-1)[0] < hx - 0.7 && low.at(-1)[1] > -0.4, 'and out on the other side ' + JSON.stringify(low.at(-1))); }
  await t.click(691, 43); await t.sleep(5000); await t.shot('tmp-shots/odd-7-evening.png');
  console.log(JSON.stringify((await st()).field), 'stats', JSON.stringify(await t.ev('(({ fps, worst, calls, tris }) => ({ fps, worst, calls, tris }))(__p.stats())'))); console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
