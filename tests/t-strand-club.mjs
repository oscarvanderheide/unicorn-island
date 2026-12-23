// The beach club's dancers beside the girls, the guitarist and villagers, all at the same scale. An earlier version saved as game/oldclub.js is drawn too.
// SETS=beach: the other beach people. Pictures in tmp-shots/club-*.png
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1500, height: 900, deviceScaleFactor: 1, mobile: false });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/people2.html`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__ready')); i++) await t.sleep(500);
  await t.ev(`(async () => {
    const imp = f => import('/game/' + f).catch(() => ({}));
    const [F, P1, P2, P3, CL, OLD, C3, C4, KO] = await Promise.all(['figures.js', 'people.js', 'people2.js', 'people3.js', 'beachclub.js', 'oldclub.js', 'cards3.js', 'cards4.js', 'captain.js'].map(imp));
    const { cutout, paperCanvas } = await imp('cut.js');
    const grain = paperCanvas(512, 7);
    const card = (f, fr, px) => { const c = cutout(f.w, f.h, g => f.draw(g, fr), grain); c.style.cssText = 'height:' + f.size * px + 'px;width:' + (f.size * px * f.w) / f.h + 'px;filter:drop-shadow(2px 5px 5px rgba(60,40,30,.35))'; return c; };
    window.__rows = (name, rows, px) => {
      document.body.innerHTML = '';
      for (const r of rows) { const d = document.createElement('div'); d.style.cssText = 'display:flex;align-items:flex-end;gap:14px;padding:16px 20px 0'; for (const [f, fr] of r) if (f) d.append(card(f, fr, px)); document.body.append(d); }
    };
    const D = CL.DANCERS || {}, old = OLD.dancer ? [OLD.dancer('#ae6245', '#4ba79c', '#362b3b', true), OLD.dancer('#e8aa78', '#e76d57', '#794430', false)] : [];
    const all = f => f ? Array.from({ length: f.frames }, (_, i) => [f, i]) : [];
    window.__sets = {
      family: [[[F.FIGS.anna, 0], [F.FIGS.fenna, 0], [P3.PEOPLE3.raamvrouw, 0], [P1.PEOPLE.oma, 0], [P3.PEOPLE3.vader, 0], [P3.PEOPLE3.plukster, 0], [P2.PEOPLE2.gitarist, 0]].concat(old.map(f => [f, 0])), [[P3.PEOPLE3.plukster, 0], [P3.PEOPLE3.vader, 0], [D.salsa, 0], [D.rumba, 0], [D.salsa, 2], [D.rumba, 3]]],
      frames: [[...all(D.salsa)], [...all(D.rumba)]],
      before: [[[F.FIGS.anna, 0], [P1.PEOPLE.oma, 0], [P3.PEOPLE3.plukster, 0], [P2.PEOPLE2.gitarist, 0], [old[0], 0], [old[1], 0]], [[F.FIGS.anna, 0], [P1.PEOPLE.oma, 0], [P3.PEOPLE3.plukster, 0], [P2.PEOPLE2.gitarist, 0], [D.salsa, 0], [D.rumba, 0]]],
      beach: [[[P3.PEOPLE3.plukster, 0], [C3.CARDS3.ijsverkoper, 0], [C3.CARDS3.badmeester, 0], [KO.KAPITEIN, 0], [P2.PEOPLE2.krabber, 0]], [[C3.CARDS3.zonnebader, 0], [P2.PEOPLE2.visvrouw, 0], [C4.CARDS4.vader, 0], [C4.CARDS4.peuter, 0], [C4.CARDS4.zwemkind, 0], [C4.CARDS4.drijver, 0], [C4.CARDS4.snorkelaar, 0]]],
      old: [[...all(old[0]), ...all(old[1])]],
    };
  })()`);
  // the sheet's own checks, for the two dancers
  console.log('sheet:', JSON.stringify(await t.ev(`__bad.filter(b => /salsa|rumba/.test(b))`)), 'room', JSON.stringify(await t.ev(`[__room.salsa, __room.rumba]`)));
  for (const n of (process.env.SETS || 'family,frames').split(',')) {
    await t.ev(`__rows('${n}', __sets['${n}'], ${n === 'old' ? 210 : n === 'beach' ? 140 : n === 'before' ? 175 : 175})`); if (n === 'before') await t.ev(`document.querySelectorAll('body > div').forEach((d, i) => { const h = document.createElement('div'); h.textContent = ['Before', 'After'][i]; h.style.cssText = 'font:700 26px sans-serif;width:90px;align-self:center'; d.prepend(h); })`);
    await t.sleep(400); await t.shot(`tmp-shots/club-${n}.png`);
  }
}
