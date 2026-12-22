// The postman's letters in a game taken up again: those not home lie where they blew to; ALL=1 with all five home and no cap
// yet, he still brings it (the save is read after the island is built)
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 375, height: 157, deviceScaleFactor: 1, mobile: true });
  const all = process.env.ALL, got = all ? [0, 1, 2, 3, 4] : [0, 2], U = `http://127.0.0.1:${process.env.SERVE}/game/?test`;
  await t.go(`http://127.0.0.1:${process.env.SERVE}/game/people3.html`);
  await t.ev(`localStorage.setItem('eh-paper-save-test', ${JSON.stringify(JSON.stringify({ v: 1, who: 'anna', stage: 'baby', gear: { grown: false, feathers: [], post: { drop: true, got, cap: false } }, coins: 5, seen: ['ei', 'uitgekomen'], taken: [], set: 'dorp', at: [2.2, -2.2], x: 2.2, z: -2.2 }))})`);
  await t.go(U);
  for (let i = 0; i < 100 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  for (let i = 0; i < 50; i++) { await t.sleep(1500); const s = await t.ev(`__p.toy('postbode')`); if (s && s.letters && s.drop && (!all || s.cap)) break; }
  await t.sleep(3000);
  console.log(JSON.stringify(await t.ev(`__p.toy('postbode')`)), JSON.stringify((await t.ev(`__p.info()`)).set));
  console.log(await t.ev(`localStorage.getItem('eh-paper-save-test').slice(0, 700)`));
}
