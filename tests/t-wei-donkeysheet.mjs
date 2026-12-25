// The faces of the donkey and its foal close by, beside the baby unicorn and the calf; ALL=1: every drawing of both, small.
//   node cdp.mjs tests/t-wei-donkeysheet.mjs      -> tmp-shots/donkey-sheet.png
export default async function (t) {
  const base = process.env.SERVE ? `http://127.0.0.1:${process.env.SERVE}/game/` : t.base,
    all = !!process.env.ALL;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1180, height: all ? 1100 : 860, deviceScaleFactor: 1, mobile: false });
  await t.go(`${base}animals.html`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__ready')); i++) await t.sleep(300);
  console.log('bad', JSON.stringify((await t.ev('window.__bad')).filter(b => /ezel/.test(b))));
  console.log(await t.ev(`(async () => {
    const { FIGS, cutout, paperCanvas } = await import('./figures.js'), { ANIMALS2 } = await import('./animals2.js'),
      { DONKEY } = await import('./donkey.js'), { FOAL } = await import('./foalcard.js'), grain = paperCanvas(512, 7);
    document.body.innerHTML = ''; document.body.style.padding = '10px';
    const add = (a, f, px) => { if (!a) return; const c = cutout(a.w, a.h, g => a.draw(g, f), grain, 3);
      c.style.height = a.size * px + 'px'; c.style.margin = '4px'; document.body.append(c); };
    if (${all}) { for (const a of [DONKEY, FOAL]) for (let f = 0; f < a.frames; f++) add(a, f, 130); }
    else { add(DONKEY, 0, 250); add(FOAL, 0, 300); add(FIGS.baby, 0, 300); add(ANIMALS2.kalf, 0, 300); add(DONKEY, 7, 210); add(FOAL, 6, 260); add(FOAL, 8, 260); }
    return Object.keys(ANIMALS2).join(' ');
  })()`));
  await t.sleep(500);
  await t.shot('tmp-shots/donkey-sheet.png');
}
