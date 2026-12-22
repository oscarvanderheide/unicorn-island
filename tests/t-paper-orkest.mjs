// The castle hall's royal orchestra (orkest.js, set-kasteelzaal.js), played with a finger: node cdp.mjs tests/t-paper-orkest.mjs
//   ONLY=enter   coming in: the low look up the walls, then the hall and the stage
//   ONLY=door    out over the mat and in again by the castle's gate; from the treasure room; the feast keeps to the hall
//   ONLY=shut    the treasury bolted while he sleeps; the jester tries; tapping him does not wake him; the chair keeps the fanfare to itself
//   ONLY=wrong   everybody up on the stage by finger; wrong notes, a right one too high; nothing lost
//   ONLY=solve   the whole thing by finger, slowly, with a long rest in the middle; the doors open; the orchestra still plays; reload
//   ONLY=conduct the baton: slow, fast, not counted as the fanfare
//   ONLY=wakker  the king awake: the orchestra and the baton still play
//   ONLY=old     a save from further on: open and awake, no puzzle
//   ONLY=extras  the chandelier, the kiss, the juggling, the way behind the hanging
export default async function (t) {
  const port = process.env.SERVE || 8765, fs = await import('node:fs'); fs.mkdirSync('tmp-shots', { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const LAND = { width: 750, height: 313, deviceScaleFactor: 2, mobile: true };
  const until = async (expr, secs) => { for (let i = 0; i < secs * 20; i++) { const v = await t.ev(expr); if (typeof v === 'string' && v.startsWith('ERR')) { console.log('FAIL the page threw: ' + v); return false; } if (v) return true; await t.sleep(50); } return false; };
  const load = async q => { await t.send('Emulation.setDeviceMetricsOverride', LAND); await t.send('Emulation.setTouchEmulationEnabled', { enabled: true }); await t.go(`http://127.0.0.1:${port}/game/?${q}`); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500); };
  const touch = (type, pts) => t.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y]) => ({ x, y })) });
  const tap = async ([x, y]) => { await touch('touchStart', [[x, y]]); await t.sleep(90); await touch('touchEnd', []); };
  const drag = async ([x0, y0], [x1, y1], n = 8) => { await touch('touchStart', [[x0, y0]]); for (let i = 1; i <= n; i++) { await t.sleep(40); await touch('touchMove', [[x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]]); } await t.sleep(160); await touch('touchEnd', []); };
  const st = () => t.ev(`__p.toy('orkest')`), zaal = () => t.ev(`__p.toy('zaal')`);
  const at = n => t.ev(`__p.call('orkest', 'screenOf', '${n}')`), cell = (c, s) => t.ev(`__p.call('orkest', 'cellScreen', ${c}, ${s})`);
  const shot = n => t.shot(`tmp-shots/k-${n}.png`);
  const only = process.env.ONLY || '', on = p => !only || only === p;
  // (a ?set= link saves nothing: what must be kept is tried in the test save, from the story book)
  const point = async name => { await load('test'); await t.ev(`__p.storyPoint(${JSON.stringify(name)})`); await t.sleep(2500); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500); await t.sleep(4500); };
  const again = async () => { await load('test'); await t.sleep(4000); console.log('after the reload:', await t.ev('__p.info().set')); if ((await t.ev('__p.info().set')) !== 'kasteelzaal') { const p = await pl(); await t.ev(`__p.placeAt(${p.start[0]}, ${p.start[1]})`); await t.sleep(5000); } };
  const pl = async () => t.ev(`__p.places('kasteelzaal')`);
  const toStage = async () => { const p = await pl(); await t.ev(`__p.placeAt(${p.stage[0]}, ${p.stage[1]})`); await t.sleep(3500); };
  const allUp = () => until(`Object.values(__p.toy('orkest').band).every(m => m.st === 'op')`, 25);
  // the instruments dragged onto the three, the trumpeter called with a tap on the royal sheet
  const bandUp = async (pairs = [['trom', 'ridder'], ['harp', 'jonkvrouw'], ['bel', 'nar']]) => {
    for (const [i, who] of pairs) { await drag(await at(i), await at(who)); await t.sleep(500); ok((await st()).band[who].inst === i, `the ${i} dragged onto the ${who}: taken`); }
    await tap(await at('blad')); return allUp();
  };
  const whoPlays = async i => Object.entries((await st()).band).find(([, m]) => m.inst === i)[0];
  // a musician dragged to a step, in his own column
  const toStep = async (i, step) => { const who = await whoPlays(i), c = (await st()).band[who].cell; if (c[1] === step) return; await drag(await at(who), await cell(c[0], step)); await until(`__p.toy('orkest').band['${who}'].st === 'op'`, 6); await t.sleep(250); const n = (await st()).band[who].cell; if (n[1] !== step) ok(false, `the ${who} dragged to step ${step} but stands on ${n}`); };
  const note = async (i, step) => { await toStep(i, step); await tap(await at(await whoPlays(i))); };

  if (on('enter')) {
    await load('new&set=kasteelzaal'); await t.sleep(700); await shot('enter-1'); await t.sleep(2200); await shot('enter-2'); await t.sleep(3200); await shot('enter-3');
    await toStage(); await shot('stage-empty'); const s = await st(); ok(s.rest.length === 3 && Object.values(s.band).every(m => !m.cell), 'the stage is empty, three instruments on its edge');
    const z = await zaal(); ok(z.asleep && !z.open && !z.door, 'the king sleeps, the golden doors are shut');
  }
  if (on('door')) {
    await point('The great hall'); await t.ev(`__p.keys(['s'])`); ok(await until(`__p.info().set !== 'kasteelzaal'`, 8), 'down off the front of the hall: outside'); await t.ev(`__p.keys([])`); await t.sleep(2500);
    await t.ev(`__p.keys(['w'])`); ok(await until(`__p.info().set === 'kasteelzaal'`, 8), 'in again by the gate'); await t.ev(`__p.keys([])`); await t.sleep(300); await shot('door-1'); await t.sleep(1200); await shot('door-2'); await t.sleep(3500); await shot('door-3');
    await point('The treasure room'); await t.ev(`__p.keys(['s'])`); ok(await until(`__p.info().set === 'kasteelzaal'`, 8), 'out of the treasure room into the hall'); await t.ev(`__p.keys([])`); await t.sleep(1500); ok((await zaal()).open && !(await zaal()).asleep, 'the doors behind her are open, the king awake'); await shot('door-4');
    await point('The feast: the music box for the dance'); const p = await pl(); await t.ev(`__p.placeAt(${p.start[0] - 4.3}, ${p.start[1]})`); await t.sleep(1500); await t.ev(`__p.keys(['a'])`); await t.sleep(2500); await t.ev(`__p.keys([])`); await t.sleep(1500); await shot('feast-west'); const g = (await t.ev('__p.info()')).girl; ok(g[0] - p.start[0] > -4.9, 'at the feast she stays in the hall');
  }
  if (on('shut')) {
    await load('new&set=kasteelzaal'); await t.sleep(5000); const p = await pl();
    await t.ev(`__p.placeAt(${p.door[0]}, ${p.door[1]})`); await t.sleep(900); await t.ev(`__p.keys(['w'])`); await t.sleep(2500); await t.ev(`__p.keys([])`); await shot('shut'); console.log('she stands', JSON.stringify((await t.ev('__p.info()')).girl), 'door spot', JSON.stringify(p.door));
    ok((await t.ev('__p.info()')).set === 'kasteelzaal' && !(await zaal()).door, 'walking at the bolted doors: they stay shut');
    await tap(await t.ev(`__p.screen('schatdeur')`)); await t.sleep(1500); ok((await t.ev('__p.info()')).set === 'kasteelzaal', 'a tap on them: they rattle, no more');
    await toStage(); await tap(await t.ev(`__p.screen('koning')`)); await t.sleep(600); ok((await zaal()).asleep, 'a tap on the king: he snores on'); await shot('snore');
  }
  if (on('wrong')) {
    await load('new&set=kasteelzaal'); await t.sleep(4500); await toStage();
    ok(await bandUp(), 'all four up on the stage'); await t.sleep(1200); await shot('band');
    ok(await until(`__p.toy('orkest').hanging === 5`, 12), 'the trumpeter plays: five shapes hang in a row'); await shot('row');
    ok((await st()).level === 0 && (await st()).played === 0, 'his playing counts for nothing');
    const F = (await st()).phrase; await note(...F[0]); await until(`__p.toy('orkest').row === 1`, 5); ok((await st()).level === 1, 'the first note settles over the king');
    await toStep(F[1][0], (F[1][1] + 1) % 3); await tap(await at(await whoPlays(F[1][0]))); await t.sleep(2200); ok((await st()).level === 2 && (await st()).row === 2, 'the right shape at the wrong height: it joins the row'); await shot('height'); await note(...F[1]); await t.sleep(2600); ok((await st()).level === 2 && (await st()).row === 2, 'again at the right height: it takes its place'); await shot('height-2');
    const bad = F.map(q => q[0]).find(n => n !== F[2][0] && n !== F[1][0] && n !== F[0][0]);
    for (const n of [1, 2, 3]) { await note(bad, 2); await t.sleep(1250); await shot('wrong-' + n); await t.sleep(900); }
    ok((await st()).row === 0 && (await zaal()).asleep, 'wrong notes: snored away, he sleeps on'); await shot('wrong-after');
    const who = await whoPlays('harp'), a = await at(who); await drag(a, [Math.min(620, a[0] + 60), 285]); ok(await until(`__p.toy('orkest').rest.includes('harp')`, 6), 'dragged off the stage: the harp lies on the edge again'); ok(await until(`__p.toy('orkest').band['${who}'].st === 'thuis'`, 12), 'and who had it is home');
    await t.sleep(700); await tap(await at('harp')); await t.sleep(500); await tap(await at(who)); await t.sleep(500); ok((await st()).band[who].inst === 'harp', 'without dragging: a tap on the harp, a tap on her, and she takes it');
  }
  if (on('bijna')) {
    // as the third blind player did it: the shapes in their order, everybody on the lowest step
    await point('The great hall'); await toStage(); await bandUp(); await t.sleep(9000);
    const F = (await st()).phrase; for (const [n] of F) await toStep(n, 0);
    for (const [n] of F) { await tap(await at(await whoPlays(n))); await t.sleep(1500); }
    await t.sleep(500); await shot('bijna-1'); ok((await zaal()).asleep && (await zaal()).win < 0, 'all the shapes, not the heights: he does not wake for good'); await t.sleep(1800); await shot('bijna-2'); await t.sleep(5500); await shot('bijna-3');
    ok((await st()).level === 0, 'and she may start again'); await t.sleep(14000); await shot('bijna-4');
    for (const q of F) { await note(...q); await t.sleep(700); } ok(await until(`__p.toy('zaal').win >= 0`, 8), 'then with the heights: he wakes');
  }
  if (on('solve')) {
    await point('The great hall'); await t.ev(`__p.tap('lier')`); await t.sleep(400); ok((await zaal()).low, 'the chandelier let down before the doors'); await toStage(); await bandUp(); await t.sleep(5500);
    const F = (await st()).phrase;
    for (let i = 0; i < F.length; i++) { await note(...F[i]); if (i < F.length - 1) { ok(await until(`__p.toy('orkest').level === ${i + 1} && __p.toy('orkest').row === ${i + 1}`, 6), `note ${i + 1} settles`); } if (i === 1) { await tap(await at('blad')); await t.sleep(14000); ok((await st()).level === 2, 'a long rest, and the fanfare once more from the trumpeter: what she had stays'); } if (i === 3) await shot('four'); }
    ok(await until(`__p.toy('zaal').win >= 0`, 6), 'the whole fanfare: he wakes'); await t.sleep(1700); await shot('wake'); await t.sleep(1900); await shot('doors-1'); await t.sleep(1900); await shot('doors-2');
    ok(await until(`__p.toy('zaal').win < 0`, 10) && (await zaal()).open, 'and the treasury is open'); ok(!(await zaal()).low, 'and the chandelier has gone up, out of the doorway'); await t.sleep(2600); await shot('after');
    const n = (await st()).played; await tap(await at(await whoPlays('harp'))); await t.sleep(900); ok((await st()).played === n + 1, 'the orchestra still plays'); ok(!(await zaal()).asleep, 'the king stays awake');
    const p = await pl(); await t.ev(`__p.placeAt(${p.door[0]}, ${p.door[1]})`); await t.sleep(2500); await shot('open'); await tap(await t.ev(`__p.screen('schatdeur')`)); ok(await until(`__p.info().set === 'schatkamer'`, 10), 'through the golden doors');
    await t.sleep(2500); await again(); ok((await zaal()).open && (await zaal()).door, 'after a reload the doors stand open'); await toStage(); const s = await st(); console.log(JSON.stringify(s.band)); ok(Object.values(s.band).filter(m => m.st === 'op').length === 4, 'and the orchestra is where she left it'); await shot('reload');
  }
  if (on('conduct')) {
    await load('new&set=kasteelzaal'); await t.sleep(4500); await toStage(); await bandUp(); await t.sleep(1500);
    await tap(await at('opstap')); ok(await until(`__p.toy('orkest').conducting`, 10), 'up on the little step, the baton in her hand'); await t.sleep(900);
    const [gx, gy] = await at('opstap'), swings = async (n, gap) => { await touch('touchStart', [[gx - 90, gy - 40]]); for (let i = 0; i < n; i++) { await t.sleep(gap); await touch('touchMove', [[gx + (i % 2 ? -90 : 90), gy - 40]]); } await t.sleep(gap); await touch('touchEnd', []); };
    await swings(6, 800); const slow = await st(); await shot('conduct'); await swings(12, 220); const fast = await st(); ok(slow.beats >= 6 && fast.beats >= slow.beats + 10 && fast.gap < slow.gap * .6, `slow swings slow music, fast swings fast (${slow.beats}/${slow.gap} then ${fast.beats}/${fast.gap})`);
    ok(fast.played === 0 && fast.level === 0 && (await zaal()).asleep, 'the king is not woken by it'); await tap([gx, gy - 45]); ok(await until(`!__p.toy('orkest').conducting`, 6), 'a tap on her: down again'); await t.sleep(800); await shot('conduct-off');
  }
  if (on('wakker')) {
    // the king awake: the orchestra stays a toy, the baton too
    await point('The great hall'); await t.ev(`__p.call('zaal', 'mark', 'kk-koning')`); await t.sleep(400); await again(); await t.sleep(2500);
    ok(!(await zaal()).asleep, 'the king is awake'); await toStage(); await bandUp(); await t.sleep(1500);
    // (the test page's own readout lies over the little step)
    await t.ev(`(() => { for (const e of document.querySelectorAll('body *')) if (/· x /.test(e.textContent) && e.children.length < 6 && !e.querySelector('canvas')) e.style.display = 'none'; return 1; })()`);
    await tap(await at('opstap')); ok(await until(`__p.toy('orkest').conducting`, 10), 'awake: up on the little step, the baton in her hand'); await t.sleep(900);
    const [gx, gy] = await at('opstap'), b0 = (await st()).beats; await touch('touchStart', [[gx - 90, gy - 40]]); for (let i = 0; i < 6; i++) { await t.sleep(500); await touch('touchMove', [[gx + (i % 2 ? -90 : 90), gy - 40]]); if (i === 3) await shot('wakker'); } await touch('touchEnd', []);
    ok((await st()).beats >= b0 + 5, 'and they play as she swings (' + (await st()).beats + ')');
    // the finger begins on the girl herself, as a child does: she stays up and swings along
    const b1 = (await st()).beats; await touch('touchStart', [[gx, gy - 40]]); await t.sleep(500); for (let i = 0; i < 6; i++) { await touch('touchMove', [[gx + (i % 2 ? -70 : 70), gy - 40]]); await t.sleep(400); } await touch('touchEnd', []); await t.sleep(300);
    ok((await st()).conducting && (await st()).beats >= b1 + 5, 'taken hold of herself she swings too (' + (await st()).beats + ')');
    await tap([gx, gy - 45]); ok(await until(`!__p.toy('orkest').conducting`, 6), 'a tap on her: down again');
  }
  if (on('old')) {
    await point('The great hall'); await t.ev(`__p.call('zaal', 'mark', 'sleutel-1')`); await t.sleep(400); await again();
    const z = await zaal(); ok(z.open && !z.asleep && z.door, 'a save from further on: the doors open, the king awake'); await shot('old'); await toStage(); await shot('old-stage');
  }
  if (on('extras')) {
    await load('new&set=kasteelzaal'); await t.sleep(5500); const p = await pl();
    await t.ev(`__p.placeAt(${p.door[0] + 2.6}, ${p.door[1] + 1})`); await t.sleep(2500); await tap(await t.ev(`__p.screen('lier')`)); await t.sleep(3000); await shot('lamp-low'); ok((await zaal()).low, 'the wheel lets the chandelier down');
    await tap(await t.ev(`__p.screen('lamp')`)); await t.sleep(700); ok((await zaal()).lit, 'a tap lights it'); await shot('lamp-burns'); await tap(await t.ev(`__p.screen('lier')`)); await t.sleep(3500); await shot('lamp-lit');
    await tap(await t.ev(`__p.screen('tapijt')`)); await t.sleep(5000); const g = (await t.ev('__p.info()')).girl; ok(g[0] - p.door[0] < -5, 'behind the hanging: out beside the stage'); await shot('hanging');
    await t.ev(`__p.placeAt(${p.lady[0] + .5}, ${p.lady[1] + .3})`); await t.sleep(2500); await tap(await t.ev(`__p.screen('jonkvrouw')`)); await t.sleep(3200); await tap(await t.ev(`__p.screen('jonkvrouw')`)); await t.sleep(2200); await shot('kiss'); ok((await zaal()).kiss, 'a kiss flutters about'); { const a = await t.ev(`__p.call('zaal', 'kissAt')`), side = await t.ev(`__p.screen('jonkvrouw')`); console.log('the kiss at', JSON.stringify(a), 'the lady at', JSON.stringify(side)); await tap(a); } ok(await until(`!__p.toy('zaal').kiss`, 2.5), 'and is caught');
for (let i = 0; i < 14 && !(await zaal()).odd; i++) { await tap(await t.ev(`__p.screen('nar')`)); await t.sleep(1400); } ok((await zaal()).odd, 'the jester juggles other things too'); await shot('juggle');
  }
}
