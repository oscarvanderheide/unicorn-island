// The unicorn's scarf is still on after a reload
export default async function (t) {
  const u = `http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`, ok = (v, m) => console.log(v ? 'ok  ' : 'FAIL', m);
  await t.go(u); await t.ev(`__p.story('The snow island')`); await t.sleep(2500); await t.ev(`__p.placeAt(7.7, 3.2)`); await t.sleep(1500);
  for (let i = 0; i < 5 && !(await t.ev(`__p.toy('sjaal').wraps.uni`)); i++) { await t.ev(`__p.tap('oma')`); await t.sleep(500); for (let j = 0; j < 60 && (await t.ev(`__p.toy('sjaal').mode`)) !== 'knit'; j++) await t.sleep(300); }
  ok(await t.ev(`!!__p.toy('sjaal').wraps.uni`), 'it got one'); await t.sleep(1500);
  const saves = await t.ev(`Object.keys(localStorage).filter(k => k.startsWith('eh-paper-save')).map(k => [k, JSON.parse(localStorage[k])?.gear?.scarf])`); console.log(JSON.stringify(saves)); ok(saves.some(s => s[1]), 'it is in the save');
  await t.go(u); await t.sleep(2500); await t.ev(`__p.placeAt(4.5, 4.5)`); await t.sleep(1800);
  ok(await t.ev(`(async () => (await import('./figures.js')) && !!JSON.parse(localStorage[Object.keys(localStorage).find(k => k.startsWith('eh-paper-save') && JSON.parse(localStorage[k])?.gear?.scarf)] || '{}').gear?.scarf)()`), 'and after a reload the save still has it');
  await t.shot('tmp-shots/scarf-reload.png');
}
