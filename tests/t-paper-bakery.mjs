// The meadow's bakery: make a cake of your own (Oscar, 2026-11-30). A tap on the house opens the sheet; three layers, icing,
// things on top, done; she carries the cake to the long table (yardfeast.js), and bites take it away.   SERVE=8781 node cdp.mjs tests/t-paper-bakery.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765, fs = await import('node:fs'); fs.mkdirSync('tmp-shots', { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const LAND = { width: 750, height: 313, deviceScaleFactor: 2, mobile: true };
  const until = async (expr, secs) => { for (let i = 0; i < secs * 20; i++) { if (await t.ev(expr) === true) return true; await t.sleep(50); } return false; };
  await t.send('Emulation.setDeviceMetricsOverride', LAND); await t.go(`http://127.0.0.1:${port}/game/?set=wei`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1500);
  await t.ev(`__p.placeAt(...(([x, z]) => [x - .6, z + 1.6])(__p.places('wei').bakery))`); await t.sleep(2500);
  await t.shot('tmp-shots/bake-0-house.png');
  await t.ev(`__p.call('bakkerij', 'tap')`);
  ok(await until(`!!document.getElementById('bakebook')`, 8), 'a tap on the bakery: she goes to its door and the sheet opens');
  await t.sleep(500); await t.shot('tmp-shots/bake-1-sheet.png');
  const tap = async sel => { const r = await t.ev(`(() => { const b = document.querySelectorAll('${sel}'); return [...b].map(e => { const q = e.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; }); })()`); return r; };
  const rows = await tap('.bake-row');
  const cards = async i => t.ev(`[...document.querySelectorAll('.bake-row')[${i}].querySelectorAll('.bake-card')].map(e => { const q = e.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; })`);
  const lay = await cards(0);
  for (const k of [1, 2, 0]) { await t.click(...lay[k]); await t.sleep(700); }
  await t.shot('tmp-shots/bake-2-layers.png');
  const ice = await cards(1); await t.click(...ice[0]); await t.sleep(1100);
  await t.shot('tmp-shots/bake-3-icing.png');
  const tops = await cards(2); for (const k of [0, 1, 5, 5, 3, 6, 2, 4]) { await t.click(...tops[k]); await t.sleep(150); }
  const st = await t.ev(`(() => { const q = document.querySelector('.bake-stand').getBoundingClientRect(); return [q.left, q.top, q.width]; })()`);
  for (const [x, y] of [[80, 150], [140, 150], [110, 120]]) await t.click(st[0] + x / 220 * st[2], st[1] + (y - 18) / 220 * st[2]);
  await t.sleep(300); await t.shot('tmp-shots/bake-4-decorated.png');
  const done = await tap('.bake-end.done'); await t.click(...done[0]);
  console.log(await t.ev(`JSON.stringify([!!document.getElementById('bakebook'), __p.toy('bakkerij')])`));
  ok(await until(`!document.getElementById('bakebook') && __p.toy('bakkerij').cake && __p.toy('bakkerij').cake.layers === 3`, 3), 'done: the sheet closes, and her cake of three layers is in her hands');
  await t.sleep(800);
  await t.ev(`__p.tap('tafel')`);
  ok(await until(`__p.toy('picknick').done === true && __p.toy('picknick').phase === null && !__p.info().playing`, 40), 'set on the long table: the picnic, and it ends');
  await t.sleep(1500); await t.shot('tmp-shots/bake-5-outside.png');
  for (let i = 0; i < 5; i++) { await t.ev(`__p.tap('taart')`); await t.sleep(1800); if (i === 1) await t.shot('tmp-shots/bake-6-bites.png'); }
  ok(await until(`__p.toy('bakkerij').cake === null && __p.toy('bakkerij').eaten === 1`, 4), 'five bites and it is all gone');
  await t.shot('tmp-shots/bake-7-gone.png');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 3)));
}
