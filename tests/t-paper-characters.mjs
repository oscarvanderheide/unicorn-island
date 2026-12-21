// A memorable character for the meadow, the beach and the candy island (Oscar, 2026-11-30): the sleeping giant, Captain
// Ko on his stuck ship, the giant gummy bear in the lemonade.   SERVE=8766 node cdp.mjs tests/t-paper-characters.mjs   ONLY=giant|captain|gummy|gumball
export default async function (t) {
  const port = process.env.SERVE || 8765, only = process.env.ONLY || '', fs = await import('node:fs'); fs.mkdirSync('tmp-shots', { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const LAND = { width: 750, height: 313, deviceScaleFactor: 2, mobile: true };
  const until = async (expr, secs) => { for (let i = 0; i < secs * 20; i++) { const v = await t.ev(expr); if (typeof v === 'string' && v.startsWith('ERR')) { console.log('FAIL the page threw: ' + v); return false; } if (v) return true; await t.sleep(50); } return false; };
  const clickOn = async name => { const [sx, sy] = await t.ev(`__p.screen('${name}')`); await t.click(sx, sy); };
  const open = async set => { await t.send('Emulation.setDeviceMetricsOverride', LAND); await t.go(`http://127.0.0.1:${port}/game/?set=${set}`); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500); await t.sleep(2500); };
  const toy = n => t.ev(`__p.toy('${n}')`);
  const errs = () => t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 3);

  if (!only || only === 'giant') {
    await open('wei');
    const g = await t.ev(`(() => { const f = __p.dbg.figures.find(f => f.name === 'reus'); return [f.x, f.z]; })()`);
    await t.ev(`__p.placeAt(${g[0] - 1.2}, ${g[1] + 1.6})`); await t.sleep(3000); await t.shot('tmp-shots/ch-giant-0-land.png');
    await clickOn('reusneus'); ok(await until(`__p.toy('reus').sneezes === 1`, 3), 'a tap on his nose'); await t.sleep(1150); await t.shot('tmp-shots/ch-giant-1-sneeze-land.png');
    await t.sleep(1500); await clickOn('reusbuik'); ok(await until(`__p.toy('reus').jumps >= 1`, 6), 'a tap on his belly: she climbs up and bounces on it'); await t.sleep(400); await t.shot('tmp-shots/ch-giant-2-bounce-land.png');
    ok(await until(`__p.toy('reus').jumps >= 4 && __p.toy('reus').bird`, 10), 'four bounces, then it rumbles and the bird pops out of his beard'); await t.sleep(900); await t.shot('tmp-shots/ch-giant-2-bird-land.png');
    await t.sleep(3500); await clickOn('reustenen'); ok(await until(`__p.toy('reus').giggles === 1`, 3), 'a tap on his toes: he giggles'); await t.sleep(400); await t.shot('tmp-shots/ch-giant-3-giggle-land.png');
    console.log('errors', JSON.stringify(errs()));
  }
  if (!only || only === 'captain') {
    await open('strand');
    await t.ev("__p.gear({snorkel:true})"); // after the hunt Ko plays his old ship games
    await t.ev("__p.placeAt(...__p.places('strand').club)"); await t.sleep(2000);
    await t.shot('tmp-shots/strand-club.png');
    await t.click(...await t.ev("__p.screenOf('salsa')"));
    ok(await until("__p.toy('club').music > 0",2),'the dancers start their song');
    const k = await t.ev(`(() => { const f = __p.dbg.figures.find(f => f.name === 'kapitein'); return [f.x, f.z]; })()`);
    await t.ev(`__p.placeAt(${k[0] + .8}, ${k[1] + 3.2})`); await t.sleep(3000); await t.shot('tmp-shots/ch-captain-0-land.png');
    await clickOn('kapitein'); ok(await until(`__p.toy('kapitein').horns === 1`, 3), 'a tap on Captain Ko: he blows his horn'); await t.sleep(600); await t.shot('tmp-shots/ch-captain-1-horn-land.png');
    await t.sleep(2000); await clickOn('kapitein'); await t.sleep(700); await t.shot('tmp-shots/ch-captain-2-wave-land.png'); await t.sleep(2200);
    await clickOn('kapitein'); await t.sleep(900); await t.shot('tmp-shots/ch-captain-3-look-land.png'); await t.sleep(2200);
    await clickOn('stuurwiel'); ok(await until(`__p.toy('kapitein').spins === 1`, 3), 'a tap on the wheel: it spins, the ship rocks'); await t.sleep(600); await t.shot('tmp-shots/ch-captain-4-wheel-land.png');
    await t.sleep(2500); await clickOn('kanon'); ok(await until(`__p.toy('kapitein').booms === 1`, 3), 'a tap on the cannon: boom, confetti'); await t.sleep(250); await t.shot('tmp-shots/ch-captain-5-boom-land.png');
    console.log('errors', JSON.stringify(errs()));
  }
  if (!only || only === 'gummy') {
    await open('regenboog'); await t.ev('__p.rise && __p.rise(true)'); await t.sleep(1500);
    const b = await t.ev(`(() => { const f = __p.dbg.figures.find(f => f.name === 'gombeer'); return [f.x, f.z]; })()`);
    await t.ev(`__p.placeAt(${b[0] + 2.4}, ${b[1] + 3.0})`); await t.sleep(3000); await t.shot('tmp-shots/ch-gummy-0-land.png');
    await clickOn('gombeer'); ok(await until(`__p.toy('gombeer').hugs === 1 && __p.toy('gombeer').paws`, 6), 'a tap on him: she wades in and hugs him, his paws round her'); await t.sleep(500); await t.shot('tmp-shots/ch-gummy-1-hug-land.png'); ok(await until(`!__p.toy('gombeer').mode && !__p.info().playing`, 5), 'and lets go'); await t.sleep(800);
    await t.ev(`__p.placeAt(${b[0] + .5}, ${b[1] + 2.4})`); await t.sleep(800); await t.key('ArrowUp', 1400); ok(await until(`__p.toy('gombeer').hugs === 2`, 3), 'walking into him through the lemonade: a hug too'); await t.sleep(2600);
    await clickOn('snoeppot'); ok(await until(`__p.toy('gombeer').holding >= 0`, 6), 'a tap on the bowl: she takes a sweet'); await t.sleep(400);
    await clickOn('gombeer'); ok(await until(`__p.toy('gombeer').colour === 'groen'`, 8), 'and gives it to him: he gobbles it and turns green'); await t.sleep(500); await t.shot('tmp-shots/ch-gummy-2-green-land.png'); await t.sleep(1500);
    for (let i = 0; i < 2; i++) { await clickOn('snoeppot'); await until(`__p.toy('gombeer').holding >= 0`, 6); await t.sleep(300); await clickOn('gombeer'); await until(`!__p.toy('gombeer').mode && __p.toy('gombeer').holding < 0`, 8); await t.sleep(600); }
    ok((await toy('gombeer')).colour === 'regenboog', 'three sweets later: a rainbow bear'); await t.shot('tmp-shots/ch-gummy-3-rainbow-land.png');
    await clickOn('gombeerhoofd'); ok(await until(`__p.toy('gombeer').slides === 1`, 6), 'a tap on his head: she climbs up'); await t.sleep(1300); await t.shot('tmp-shots/ch-gummy-4-top-land.png');
    ok(await until(`!__p.toy('gombeer').mode && !__p.info().playing`, 6), 'and slides down his tummy into the lemonade'); await t.shot('tmp-shots/ch-gummy-5-splash-land.png');
    console.log('errors', JSON.stringify(errs()));
  }
  if (!only || only === 'gumball') {   // the gumball machine on the round place in the middle (gumball.js)
    await open('regenboog'); await t.ev('__p.rise && __p.rise(true)'); await t.sleep(1500);
    const g = () => toy('kauwgom'), m = await t.ev(`(() => { const f = __p.dbg.figures.find(f => f.name === 'kauwgomautomaat'); return [f.x, f.z]; })()`);
    ok((await g()).out === 0 && !(await g()).bubble, 'no gumball or bubble lies about before she turns the crank');
    await t.ev(`__p.placeAt(${m[0] - 1.3}, ${m[1] + 2.0})`); await t.sleep(2500);
    await clickOn('kauwgomautomaat'); ok(await until(`__p.toy('kauwgom').out === 1 && !__p.info().playing`, 6), 'a tap on the machine: she turns the crank, a gumball rolls out'); await t.shot('tmp-shots/ch-gumball-1-out-land.png');
    await t.ev(`__p.placeAt(${m[0]}, ${m[1] + 1.8})`); await t.sleep(1200); await t.key('ArrowUp', 900); ok(await until(`__p.toy('kauwgom').cranks === 2 && __p.toy('kauwgom').out === 2`, 5), 'walking into its front turns the crank too');
    await t.sleep(2000); const gum = (await g()).gums[0]; await t.ev(`__p.placeAt(${gum[0] + .8}, ${gum[1] + .6})`); await t.sleep(1200);
    await clickOn('kauwgom0'); ok(await until(`__p.toy('kauwgom').bubble && __p.toy('kauwgom').lift > .5`, 6), 'a tap on a gumball: she chews and blows a bubble that lifts her up'); await t.shot('tmp-shots/ch-gumball-2-bubble-land.png');
    ok(await until(`__p.toy('kauwgom').pops === 1 && !__p.toy('kauwgom').mode && !__p.info().lift`, 6), 'pop, and down she comes');
    console.log('errors', JSON.stringify(errs()));
  }
}
