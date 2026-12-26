// The fair (docs/islands/regenboog-fair-plan.md): a picture of each step, opened from the story book, and what the page complains of.
//   STEPS=jungle,square,asked,party node cdp.mjs tests/t-fair-look.mjs
const NAMES = {
  jungle: 'The fair: alone in the jungle',
  square: 'The fair: through the great doors, all white',
  asked: 'The fair: the fairy has asked, the stage door is open',
  paper: 'The fair: the paper is a roll, too big',
  small: 'The fair: the roll is small, to the fairy',
  party: 'The fair: surprise, two parcels',
  ribbon: 'The fair: together again, along the ribbon',
  boat: 'The fair: the boat on its rails',
  done: 'The fair: the star is hers, the sea is open'
};
export default async function (t) {
  const fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  const ready = async () => {
    for (let i = 0; i < 50 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
    if (!(await t.ev('!!window.__p'))) {
      console.log('FAIL the game does not start');
      for (const l of t.logs) console.log('LOG', l.slice(0, 500));
      return false;
    }
    await t.sleep(2500);
    return true;
  };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  if (!(await ready())) return;
  for (const step of (process.env.STEPS || Object.keys(NAMES).join()).split(',')) {
    const went = await t.ev(`__p.story(${JSON.stringify(NAMES[step])})`);
    if (went !== true) console.log('FAIL no story point', step, went);
    await t.sleep(2500);
    if (!(await ready())) return;
    const s = JSON.parse(await t.ev(`JSON.stringify({ ...__p.toy('kermis'), girl: __p.info().girl })`));
    console.log((s.step === step ? 'ok   ' : 'FAIL ') + step, JSON.stringify(s));
    await t.shot(`tmp-shots/fair-${step}.png`);
  }
  for (const l of t.logs) if (/error|undefined|not a/i.test(l)) console.log('LOG', l.slice(0, 300));
}
