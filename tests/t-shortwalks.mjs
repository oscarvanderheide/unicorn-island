// Where does she walk to a thing that is tapped, end short of where it needs her, so that nothing happens? Worked out, not walked.
//   node cdp.mjs tests/t-shortwalks.mjs   (SETS=dorp,bos)
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  for (let i = 0; i < 120 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.ev('__p.open()');
  await t.sleep(2000);
  const sets = process.env.SETS ? process.env.SETS.split(',') : await t.ev('__p.dbg.sets().map(q => q.name)');
  for (const s of sets) {
    const r = await t.ev(`(() => { try { __p.dbg.footing(null, ['${s}']); return __p.dbg.shortWalks('${s}'); } catch (e) { return { err: String(e) }; } })()`);
    console.log(s, r?.err || `${r?.n} taps`);
    for (const o of r?.out || []) console.log('   ', o.join(' '));
  }
}
