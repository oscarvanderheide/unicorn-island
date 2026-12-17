// Who likes what (likes.js): a real thing in her hands, a real tap on somebody. A dislike: they say no and it stays in her
// hands; a favourite: their own big answer. Shots at 750 x 313.
//   SERVE=8766 node cdp.mjs tests/t-paper-likes.mjs        ONLY=sock|apple|flower|bos|kasteel
export default async function (t) {
  const port = process.env.SERVE || 8765,
    only = process.env.ONLY || '';
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (expr, secs) => {
    for (let i = 0; i < secs * 20; i++) {
      if (await t.ev(expr)) return true;
      await t.sleep(50);
    }
    return false;
  };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test&set=dorp`);
  for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  await t.sleep(2500);
  await t.ev(`localStorage.removeItem('eh-paper-save-test')`);
  const at = name => t.ev(`(f => f && [f.x, f.z])(__p.dbg.figures.find(f => f.name === '${name}'))`);
  const near = async (name, dx, dz) => {
    const [x, z] = await at(name);
    await t.ev(`__p.placeAt(${x + dx}, ${z + dz})`);
    await t.sleep(1800);
  };
  const holds = () => t.ev(`__p.likes().holds`);
  /** a thing from the nearest tree, picked up */
  const fromTree = async kind => {
    await t.ev(`__p.drop('${kind}')`);
    if (!(await until(`__p.fallen().some(o => o.kind === '${kind}' && o.mode === 'lie')`, 6))) return false;
    await t.ev(`__p.tap('val-${kind}')`);
    return until(`__p.fallen().some(o => o.kind === '${kind}' && o.mode === 'held')`, 8);
  };

  if (!only || only === 'sock') {
    // grandma will not have a sock; the dog will
    await near('oma', -1.5, 1.0);
    ok(await fromTree('sok'), 'a sock from a tree in her hands');
    await near('oma', -1.3, 0.9);
    await t.ev(`__p.tap('oma')`);
    await until(`__p.likes().busy.includes('oma')`, 5);
    await t.sleep(200);
    await t.shot('tmp-shots/likes-oma-no.png');
    ok((await holds()) === 'sok', 'grandma says no: the sock is still in her hands');
    ok((await t.ev(`__p.likes().busy`)).includes('oma'), 'grandma shakes her head');
    ok(!(await t.ev(`__p.gear()`)).worn?.oma, 'and puts nothing in her hair');
    await t.sleep(1200);
    await near('hond', 1.5, 1.0);
    await t.ev(`__p.tap('hond')`);
    await until(`!__p.likes().holds`, 5);
    await t.sleep(200);
    ok((await holds()) === null, 'the dog takes the sock');
  }
  if (!only || only === 'apple') {
    // the pig loves an apple: a twirl in the air
    await near('varken', -1.8, 1.4);
    ok(await fromTree('appel'), 'an apple from a tree in her hands');
    await near('varken', -1.6, 1.2);
    await t.ev(`__p.tap('varken')`);
    ok((await holds()) === 'appel', 'she keeps the apple while walking to the pig');
    await until(`!__p.likes().holds`, 5);
    await t.sleep(200);
    ok((await holds()) === null, 'the pig takes the apple');
    ok((await t.ev(`__p.likes().busy`)).includes('varken'), 'and it is his favourite: his own answer');
    await t.sleep(400);
    await t.shot('tmp-shots/likes-pig.png');
  }
  if (!only || only === 'flower') {
    // a flower: the dog sneezes at it and she keeps it; the accordion player wears it and plays
    const k = await t.ev(`__p.holdFlower()`);
    ok(!!k && (await holds()) === 'bloem', `a flower (${k}) in her hands`);
    await near('hond', 1.5, 1.0);
    await t.shot('tmp-shots/likes-flower-held.png');
    await t.ev(`__p.tap('hond')`);
    await until(`__p.likes().busy.includes('hond')`, 5);
    await t.sleep(200);
    await t.shot('tmp-shots/likes-dog-sneeze.png');
    ok((await holds()) === 'bloem', 'the dog sneezes: the flower is still in her hands');
    await t.sleep(900);
    await near('muzikant', 1.6, 1.0);
    await t.ev(`__p.tap('muzikant')`);
    await until(`!__p.likes().holds`, 5);
    await t.sleep(200);
    ok((await holds()) === null, 'the accordion player takes it');
    ok(!!(await t.ev(`__p.gear()`)).worn?.muzikant, 'and keeps it in his cap (saved)');
    await t.sleep(1500);
    await t.shot('tmp-shots/likes-muzikant.png');
    await t.sleep(3000);
    await t.shot('tmp-shots/likes-muzikant-2.png');
  }
  if (!only || only === 'bos') {
    // the harpist loves a flower: hearts, and she sits down to listen
    await t.go(`http://127.0.0.1:${port}/game/?test&set=bos`);
    for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
    await t.sleep(2500);
    await near('harpist', 1.6, 1.2);
    const k = await t.ev(`__p.holdFlower()`);
    ok(!!k && (await holds()) === 'bloem', `a forest flower (${k}) in her hands`);
    await near('harpist', 1.6, 1.2);
    await t.ev(`__p.tap('harpist')`);
    await until(`!__p.likes().holds`, 5);
    await t.sleep(200);
    ok((await holds()) === null && (await t.ev(`__p.likes().busy`)).includes('harpist'), 'the harpist loves it');
    await t.sleep(2600);
    await t.shot('tmp-shots/likes-harpist.png');
  }
  if (!only || only === 'kasteel') {
    // the little dragon toasts a flower before he eats it
    await t.go(`http://127.0.0.1:${port}/game/?test&set=kasteel`);
    for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
    await t.sleep(2500);
    await near('draakje', -1.6, 1.2);
    const k = await t.ev(`__p.holdFlower()`);
    ok(!!k && (await holds()) === 'bloem', `a castle flower (${k}) in her hands`);
    await near('draakje', -1.5, 1.1);
    await t.ev(`__p.tap('draakje')`);
    await until(`!__p.likes().holds`, 5);
    await t.sleep(200);
    await t.shot('tmp-shots/likes-dragon.png');
    ok((await holds()) === null && (await t.ev(`__p.likes().busy`)).includes('draakje'), 'the dragon loves it');
  }
}
