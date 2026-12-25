// The donkey, its foal and the baby unicorn's poses with it, every drawing beside Anna.   node cdp.mjs tests/t-wei-donkeysheet.mjs
export default async function (t) {
  const base = process.env.SERVE ? `http://127.0.0.1:${process.env.SERVE}/game/` : t.base;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1180, height: 1560, deviceScaleFactor: 1, mobile: false });
  await t.go(`${base}animals.html`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__ready')); i++) await t.sleep(500);
  console.log('bad', JSON.stringify((await t.ev('window.__bad')).filter(b => /ezel/.test(b))));
  console.log('room', JSON.stringify(await t.ev(`[window.__room.ezel, window.__room.ezelveulen]`)));
  await t.ev(`(async () => {
    const { FIGS, cutout, babyPose } = await import('./figures.js');
    const keep = ['row-ezel', 'row-ezelveulen'], all = document.getElementById('dieren');
    for (const q of [...document.body.children]) if (q.id !== 'sheet') q.remove();
    document.getElementById('dingen').remove();
    for (const r of [...all.children]) if (!keep.includes(r.id)) r.remove();
    const row = document.createElement('div'); row.className = 'row';
    for (const n of [0, 'kick', 'back', 'back2', 'sniff', 'lean1']) {
      const c = cutout(FIGS.baby.w, FIGS.baby.h, g => FIGS.baby.draw(g, n ? babyPose(n) : 0));
      c.style.height = '150px'; row.append(c);
    }
    all.prepend(row); scrollTo(0, 0);
  })()`);
  await t.sleep(800);
  await t.shot('tmp-shots/donkey-sheet.png');
}
