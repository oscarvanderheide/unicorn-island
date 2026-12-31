// The story's new parts (2026-11-28): the hatching on the hill (the nest, the sun put to bed, the look up at the castle), the
// pumpkin and the witch's shrinking potion, the feathers' episodes.   SERVE=8766 node cdp.mjs tests/t-paper-story.mjs   ONLY=hatch
export default async function (t) {
  const port = process.env.SERVE || 8765, only = process.env.ONLY || '', fs = await import('node:fs'); fs.mkdirSync('tmp-shots', { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const LAND = { width: 750, height: 313, deviceScaleFactor: 2, mobile: true };
  const until = async (expr, secs) => { for (let i = 0; i < secs * 20; i++) { const v = await t.ev(expr); if (typeof v === 'string' && v.startsWith('ERR')) { console.log('FAIL the page threw: ' + v); return false; } if (v) return true; await t.sleep(50); } return false; };
  const clickAt = async (x, y, z) => { const [sx, sy] = await t.ev(`__p.point(${x}, ${y}, ${z})`); await t.click(sx, sy); };
  const clickOn = async name => { const [sx, sy] = await t.ev(`__p.screen('${name}')`); await t.click(sx, sy); };
  const point = async name => { await t.send('Emulation.setDeviceMetricsOverride', LAND); await t.go(`http://127.0.0.1:${port}/game/?test`); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
    ok(await t.ev(`__p.storyPoint(${JSON.stringify(name)})`), `the story point "${name}"`); await t.sleep(2500); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500); await t.sleep(1500); };
  if (!only || only === 'hatch') {
    await point('The meadow: the egg to the nest on the hill');
    const w = await t.ev(`__p.places('wei')`), nest = () => t.ev(`__p.toy('nest')`);
    ok(await t.ev(`__p.quest().stage === 'ei'`), 'the egg is with her'); await t.shot('tmp-shots/h-0-land.png');
    await t.ev(`__p.placeAt(${w.top[0] + 1.6}, ${w.top[1] + .6})`); await t.sleep(2600); await t.shot('tmp-shots/h-1-nest-glows-land.png');
    { const n = (await nest()).nestAt; await clickAt(n[0], n[1] + .1, n[2]); } ok(await until(`__p.toy('nest').inNest`, 8), 'a finger on the nest: the egg hops in'); await t.sleep(1500); await t.shot('tmp-shots/h-2-in-nest-land.png');
    await t.sleep(2800); await t.shot('tmp-shots/h-3-sun-land.png'); for (let i = 0; i < 3; i++) { const sa = (await nest()).sunAt; await clickAt(...sa); await t.sleep(2200); ok((await nest()).taps === i + 1, `a finger on the sun: yawn, eyes shut, tucked in (${i + 1})`); await t.shot(`tmp-shots/h-3${'abc'[i]}-sun-land.png`); }
    ok(await until(`__p.toy('nest').hatching`, 14), 'three taps put the sun to bed: night, and the egg begins to hatch');
    const at = async (secs, name) => { await until(`__p.toy('nest').t >= ${secs}`, 40); await t.shot(`tmp-shots/${name}-land.png`); };
    await at(3, 'h-4-fireflies'); await at(8.8, 'h-4b-crack'); await at(10.8, 'h-4c-horn'); await at(12.2, 'h-5-burst');
    ok(await t.ev(`__p.quest().stage === 'baby'`), 'it hatches: the baby unicorn');
    await at(14.3, 'h-6-hello');
    ok(await until(`__p.toy('nest').looked`, 40), 'the look up is over'); console.log('nest', JSON.stringify(await t.ev(`__p.toy('nest')`))); await t.sleep(4000); await t.shot('tmp-shots/h-10-after-land.png');
  }
  if (!only || only === 'potion') {
    await point('The pumpkin on the bridge');
    const toy = n => t.ev(`__p.toy('${n}')`), bos = await t.ev(`__p.places('bos')`), d = await t.ev(`__p.places('dorp')`), w = await t.ev(`__p.places('wei')`), hut = await t.ev(`__p.places('boomhut')`), at = n => t.ev(`(f => [f.x, f.z])(__p.dbg.figures.find(f => f.name === '${n}'))`);
    const toWitch = async () => { await t.ev(`__p.placeAt(${bos.witch[0] - 9}, ${bos.witch[1] + 2})`); await t.sleep(1500); await t.ev(`__p.placeAt(${bos.witch[0] - .9}, ${bos.witch[1] + .3})`); await t.sleep(2600); };
    ok(!(await t.ev(`__p.canReach(${w.cross[0]}, ${w.cross[1]})`)), 'the pumpkin shuts the bridge to the meadow');
    await t.ev(`__p.placeAt(${d.thorns[0]}, ${d.thorns[1]})`); await t.sleep(2400); await clickAt(d.thorns[0] + 1.6, 1.2, d.thorns[1]); ok(await until(`__p.toy('pompoen').wondering`, 6), 'a tap on the pumpkin before she has met the witch: bonk, and she wonders (...)'); await t.sleep(500); await t.shot('tmp-shots/p-1-pumpkin-land.png');
    // before the witch is met, nothing for the potion can be found: the piglets only squeal and run
    { const z = await at('zwijn'); await t.ev(`__p.placeAt(${z[0] + 1.4}, ${z[1] + .8})`); await t.sleep(2400); await clickOn('zwijn'); await t.sleep(3500); const m = await toy('rodepaddenstoel'); ok(!m.digging && !m.dug, 'before the witch: a tap on the piglets digs up no mushroom'); }
    // the first meeting: a little film
    await point('The witch, with the egg (meeting her)');
    ok(await until(`__p.toy('heks').mode === 'meet'`, 4), 'coming near the witch\'s pot with the egg: the meeting begins');
    ok(await t.ev(`document.body.classList.contains('cinema')`), 'film bars');
    await until(`__p.toy('heks').t >= 1.6`, 6); await t.shot('tmp-shots/p-2a-pot-wakes-land.png');
    await until(`__p.toy('heks').t >= 2.9`, 6); await t.shot('tmp-shots/p-2b-out-of-the-pot-land.png');
    for (const [i, k] of [[0, 'mushroom'], [1, 'mitten'], [2, 'button']]) { await until(`__p.toy('heks').t >= ${32.2 + i * 3.2}`, 40); await t.shot(`tmp-shots/p-2c-thinks-${k}-land.png`); }
    ok(await until(`__p.toy('heks').mode === null && !__p.info().playing && !document.body.classList.contains('cinema')`, 16), 'the film ends: she is there and the bars are gone');   // (the bars go on the frame after the film's last one)
    ok((await toy('heks')).here, 'the witch stays by her pot');
    // the mushroom: the piglets root it up
    { const z = await at('zwijn'); await t.ev(`__p.placeAt(${z[0] + 1.4}, ${z[1] + .8})`); await t.sleep(2600); await clickOn('zwijn'); ok(await until(`__p.toy('rodepaddenstoel').digging`, 6), 'a tap on the piglets: they root'); await until(`__p.toy('rodepaddenstoel').lies`, 30); await t.sleep(300); await t.shot('tmp-shots/p-3-mushroom-land.png');
      ok(await until(`__p.toy('rodepaddenstoel').dug > 0`, 10), 'up comes the red mushroom: it goes to her row'); await t.sleep(800); await t.shot('tmp-shots/p-4-row-land.png'); }
    // the mitten in the treehouse
    // (the mushroom going to her row is still a little film: a tap during it does nothing, so wait for its end)
    await until(`!__p.info().playing`, 8);
    await t.ev(`__p.placeAt(${bos.oak[0] - 1.4}, ${bos.oak[1] + 1.6})`); await t.sleep(2600); await t.ev(`__p.tap('ladder')`); await until(`__p.toy('boomhut').mode === 'ladder'`, 5); await t.ev(`__p.keys(['w'])`); ok(await until(`__p.info().set === 'boomhut'`, 8), 'up the ladder into the treehouse'); await t.ev('__p.keys([])'); await t.sleep(1500); await t.shot('tmp-shots/p-5-treehouse-land.png'); await clickOn('marter'); ok(await until(`__p.toy('marter').state === 'offer' && !__p.toy('marter').busy`, 14), 'the marten searches, and the mitten is on his tail'); await t.shot('tmp-shots/p-5b-mitten-land.png'); await t.ev(`__p.tap('marterkast')`); ok(await until(`__p.toy('marter').given > 0`, 8), 'a tap, and he gives the tiniest mitten'); await t.sleep(800);
    // out again by the zipline (the mitten is in her row, so it comes along)
    await t.ev(`__p.placeAt(${bos.start[0]}, ${bos.start[1]})`); await t.sleep(2000); ok((await t.ev('__p.ride()')).feathers !== undefined, '(back outside)');
    // grandma's button
    const o = await at('oma'); await t.ev(`__p.placeAt(${o[0] - 1.4}, ${o[1] + 1.0})`); await t.sleep(2600); await clickOn('oma');
    // (her cat runs off with it: along the thread to the shop, a tap on the cat, and back to grandma; t-dorp-wool.mjs looks at it closely)
    const wool = async m => { for (let i = 0; i < 100; i++) { if (JSON.parse(await t.ev(`JSON.stringify(__p.toy('wol'))`)).mode === m) return true; await t.sleep(300); } return false; };
    ok(await wool('tied'), 'the cat ran off with the wool');
    await t.ev(`__p.placeAt(${o[0] - 17.4}, ${o[1] - 0.8})`); await t.sleep(1500); await clickOn('dorpskat'); ok(await wool('haul'), 'grandma hauls it in');
    await t.ev(`__p.placeAt(${o[0] - 2.3}, ${o[1] + 0.8})`); ok(await wool('sneeze'), 'it is back at her feet'); await t.sleep(1800); await t.shot('tmp-shots/p-6-button-land.png');
    // to the witch: in they go, she brews, tastes, and her hat shrinks
    await toWitch(); await clickOn('heks'); ok(await until(`__p.toy('heks').on || __p.info().playing`, 6), 'a tap on the witch: she walks up to the pot'); await t.sleep(1700); await t.shot('tmp-shots/p-6b-into-the-pot-land.png'); ok(await until(`__p.toy('heks').mode === 'brew'`, 10), 'one by one the three fly into the pot, and she brews');
    ok(await until(`__p.toy('heks').mode === 'hat'`, 5), 'she takes off her hat and puts it on the ground'); await t.sleep(1300); await t.shot('tmp-shots/p-7-hat-land.png');
    ok(await until(`__p.toy('heks').mode === 'pourhat'`, 3), 'she tips the potion over it'); await t.sleep(2500); await t.shot('tmp-shots/p-8-hat-small-land.png');
    ok(await until(`__p.toy('heks').mode === 'think'`, 4), 'the hat is small: she thinks of the pumpkin'); await t.sleep(1200); await t.shot('tmp-shots/p-8b-think-land.png');
    ok(await until(`__p.toy('heks').potion`, 8), 'the little hat on her head, and the potion is hers'); await t.sleep(400); await t.shot('tmp-shots/p-8c-tiny-hat-land.png');
    // the pumpkin shrinks
    await t.ev(`__p.placeAt(${d.thorns[0]}, ${d.thorns[1]})`); await t.sleep(2400); await clickAt(d.thorns[0] + 1.6, 1.2, d.thorns[1]); ok(await until(`__p.toy('pompoen').pouring`, 6), 'a tap on the pumpkin: she walks up and tips the potion over it'); await t.sleep(1300); await t.shot('tmp-shots/p-9-pouring-land.png'); await t.sleep(2600); await t.shot('tmp-shots/p-9b-shrinking-land.png');
    ok(await until(`__p.toy('pompoen').open`, 8), 'poured over the pumpkin: it shrinks, and the way is open'); await t.sleep(800); await t.shot('tmp-shots/p-10-small-land.png');
    ok(await t.ev(`__p.canReach(${w.cross[0]}, ${w.cross[1]})`), 'the meadow can be walked to');
  }
  if (!only || only === 'crossing') {
    // the forest's crossing: the paths start at the old beech; hide and seek with her sister (crossing.js)
    await t.send('Emulation.setDeviceMetricsOverride', LAND); await t.go(`http://127.0.0.1:${port}/game/?set=bos`); for (let i = 0; i < 30 && !(await t.ev('!!window.__p')); i++) await t.sleep(500); await t.sleep(2500);
    const b = await t.ev(`__p.places('bos')`);
    for (const k of ['grot', 'witch', 'atelier', 'orchard', 'oak', 'picnic', 'harp', 'nook', 'zwijn']) ok(await t.ev(`__p.canReach(${b[k][0]}, ${b[k][1]})`), 'from the bridge she can walk to: ' + k);
    await t.ev(`__p.placeAt(${b.crossing[0] + .4}, ${b.crossing[1] + 1.2})`); await t.sleep(2500); await t.shot('tmp-shots/x-1-crossing-land.png');
    await t.ev(`__p.tap('beuk')`); ok(await until(`__p.toy('verstoppertje').mode === 'count'`, 6), 'a tap on the beech: she counts against the trunk'); await t.sleep(2200); await t.shot('tmp-shots/x-2-count-land.png');
    ok(await until(`__p.toy('verstoppertje').mode === 'seek'`, 12), 'done counting: her sister is hiding'); await t.sleep(1200);
    const st = await t.ev(`__p.toy('verstoppertje')`), wrong = (st.at + 1) % 4;
    await t.ev(`__p.toyDo('verstoppertje','look',${wrong})`); await t.sleep(3500); await t.shot('tmp-shots/x-3-wrong-land.png'); ok((await t.ev(`__p.toy('verstoppertje').mode`)) === 'seek', 'the wrong pine: a bird, and still looking');
    await t.ev(`__p.toyDo('verstoppertje','look',${st.at})`); ok(await until(`__p.toy('verstoppertje').mode === 'found'`, 8), 'the right pine: found her'); await t.sleep(300); await t.shot('tmp-shots/x-4-found-land.png');
    ok(await until(`__p.toy('verstoppertje').mode === 'again'`, 5), 'she waits by the beech');
    await t.ev(`__p.tap('beuk')`); ok(await until(`__p.toy('verstoppertje').mode === 'count'`, 6), 'a tap on the beech: again');
  }
  if (!only || only === 'feathers') {
    await point('The beach: the boat, the seven rings and the star');
    await t.ev(`__p.gear({ wingTry: true, feathers: ['papegaai'] })`);   // (the gull's feather is wanted once the witch asked for it)
    const at = n => t.ev(`(f => [f.x, f.z])(__p.dbg.figures.find(f => f.name === '${n}'))`);
    const v = await at('ijsverkoper'); await t.ev(`__p.placeAt(${v[0] + 1.6}, ${v[1] + 1.2})`); await t.sleep(2600); await t.ev(`__p.tap('ijsverkoper')`); ok(await until(`__p.toy('ijsverkoper').held`, 6), 'the ice cream man gives her an ice cream');
    await t.ev(`__p.walkTo(${v[0] + 3.5}, ${v[1] + 1.6})`); await t.sleep(1200);
    ok(await until(`__p.toy('dief').mode === 'swoop'`, 6), 'the gull swoops down'); await t.sleep(700); await t.shot('tmp-shots/f-1-swoop-land.png');
    ok(await until(`__p.toy('dief').mode === 'off' || __p.toy('dief').mode === 'perch'`, 4) && !(await t.ev(`__p.toy('ijsverkoper').held`)), 'and steals her ice cream'); await t.sleep(1500); await t.shot('tmp-shots/f-2-stolen-land.png');
    ok(await until(`__p.toy('dief').mode === 'perch'`, 4), 'off to the far post with it');
    await clickOn('meeuw'); await t.sleep(2400); await t.shot('tmp-shots/f-3-drop-land.png');
    const fv = (await t.ev('__p.fallen()')).find(o => o.kind === 'veer-meeuw'); ok(!!fv, 'scared: it drops the ice cream and a feather drifts down');
    if (fv) { await t.ev(`__p.walkTo(${fv.at[0]}, ${fv.at[1]})`); ok(await until(`__p.ride().feathers.includes('meeuw')`, 8), 'she walks over it: the gull\'s feather is hers'); }
    await point('Candy island, after the blast');
    const p = await at('papegaai'); await t.ev(`__p.placeAt(${p[0] - .6}, ${p[1] + 2.4})`); await t.sleep(2600); await t.shot('tmp-shots/f-4-drums-land.png');
    for (let r = 0; r < 3; r++) { for (const i of [0, 2, 1, 3].slice(0, 2 + r)) { const a = (await t.ev(`__p.toy('trommels')`)).at[i]; await clickAt(...a); await t.sleep(350); } ok(await until(`__p.toy('trommels').playing`, 4), `tune ${r + 1}: the parrot plays it back`); if (r === 0) { await t.sleep(900); await t.shot('tmp-shots/f-5-parrot-land.png'); } await until(`!__p.toy('trommels').playing`, 6); }
    ok((await t.ev(`__p.toy('trommels')`)).copies >= 3, 'three tunes copied'); await t.sleep(1800); await t.shot('tmp-shots/f-6-feather-land.png');
    ok(!(await t.ev('__p.fallen()')).some(o => o.kind === 'veer-papegaai'), 'but its feather comes only with the oar (t-paper-parrotoar.mjs)');
  }
  if (!only || only === 'mountain') {
    await t.send('Emulation.setDeviceMetricsOverride', LAND); await t.go(`http://127.0.0.1:${port}/game/?set=wei`); await t.sleep(3500); await t.ev(`__p.gear({ wings: false })`);
    const w = await t.ev(`__p.places('wei')`); const ox = w.far[0] - 28.4, oz = w.far[1] + 2.6;
    await t.ev(`__p.placeAt(${29.7 + ox}, ${-5 + oz})`); await t.sleep(2000);
    for (const [x, z] of [[29.7, -7.6], [28.7, -7.6], [28.0, -7.8], [27.6, -7.8], [27.1, -8.0], [26.2, -8.0], [24.0, -8.0]]) { await t.ev(`__p.walkTo(${x + ox}, ${z + oz})`); await t.sleep(2200); }
    ok(Math.abs((await t.ev('__p.info()')).h - 3.1) < .05, 'up the steps to the top of the mountain by the waterfall');
    ok(await until(`__p.toy('summit').t > 0`, 4), 'at the top: evening, their backs to us, the sky'); await until(`__p.toy('summit').t >= 8`, 12); await t.shot('tmp-shots/m-stars-half-land.png'); await until(`__p.toy('summit').t >= 14`, 8); await t.shot('tmp-shots/m-stars-land.png');
    ok((await t.ev(`__p.toy('summit')`)).stars >= 23, 'star by star the picture lights up'); await until(`__p.toy('summit').t >= 17.6`, 6); await t.shot('tmp-shots/m-stars-alive-land.png'); ok(await until(`__p.toy('summit').t < 0`, 12), 'and then the day comes back');
  }
}
