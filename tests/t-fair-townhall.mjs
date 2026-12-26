// The town hall at the end of the fair's street: the clock asleep and awake, the paper figures on the balcony, the door, the steps, the gumballs.
//   ONLY=white|gay|goes|steps|gum|lend node cdp.mjs tests/t-fair-townhall.mjs     (goes: GO=fat|late|wrong|wave|well)
export default async function (t) {
  const fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  const only = process.env.ONLY || 'white',
    js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    hall = () => js(`__p.toy('stadhuis')`),
    shot = n => t.shot(`tmp-shots/th-${n}.png`),
    ready = async () => {
      for (let i = 0; i < 50 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
      if (!(await t.ev('!!window.__p'))) throw new Error('the game does not start');
      await t.sleep(2000);
      await t.ev(`(() => { const e = document.getElementById('devfast'); if (e) (e.parentElement === document.body ? e : e.parentElement).style.display = 'none'; })()`);
    },
    o = [155.05, 53.53],
    ok = (is, what, more) => console.log(is ? 'ok   ' : 'FAIL ', what, more === undefined ? '' : JSON.stringify(more)),
    at = async (x, z) => {
      await t.ev(`__p.placeAt(${o[0] + x}, ${o[1] + z})`);
      await t.sleep(1800);
    },
    tap = async (x, y, z) => {
      const s = await js(`__p.screenOf(${o[0] + x}, ${y}, ${o[1] + z})`);
      console.log('     tap on', await t.ev(`JSON.stringify(__p.tapPoint(${s[0]}, ${s[1]}))`));
      await t.click(s[0], s[1]);
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await ready();
  const story = async name => {
    const is = await t.ev(`__p.story(${JSON.stringify(name)})`);
    if (is !== true) console.log('FAIL no story point', name, is);
    await t.sleep(2000);
    await ready();
  };
  await story(only === 'white' ? 'The fair: through the tiny door, all white' : 'The fair: together again, along the ribbon');
  const CLOCK = [-3, 4.7, 6.75];
  if (only === 'white') {
    // (from just inside the doors: nearer by the fairy's film begins)
    await shot('white-0');
    await tap(...CLOCK);
    await t.sleep(450);
    ok((await hall()).eyes[1] > 0.5, 'one eye opens', await hall());
    await shot('white-2');
    await t.sleep(1800);
    ok((await hall()).eyes[1] < 0.5, 'asleep again', await hall());
  }
  if (only === 'gay') {
    await shot('gay-0');
    await at(-3.4, 21);
    await shot('gay-1');
    await at(-3.6, 12.6);
    await shot('gay-2');
    await tap(...CLOCK);
    await t.sleep(900);
    await shot('gay-3');
    await t.sleep(700);
    await shot('gay-4');
    ok((await hall()).goes, 'they march', await hall());
  }
  if (only === 'goes') {
    const go = process.env.GO || 'fat';
    await at(-3.6, 12.6);
    await t.ev(`__p.toyDo('stadhuis', 'start', ${JSON.stringify(go)})`);
    for (let i = 0; i < 16; i++) {
      await t.sleep(170);
      await shot(`goes-${go}-${String(i).padStart(2, '0')}`);
      console.log('    ', JSON.stringify((await hall()).row));
    }
    for (let i = 0; i < 60 && (await hall()).goes; i++) await t.sleep(200);
    ok(!(await hall()).goes, 'and they are all in again');
  }
  if (only === 'steps') {
    await at(-3, 10.4);
    await tap(-4.2, 0.62, 6.95);
    for (let i = 0; i < 40 && (await hall()).step !== 4; i++) await t.sleep(100);
    const g = (await js('__p.info()')).girl;
    ok((await hall()).step === 4, 'she is up the steps', [g, (await hall()).step]);
    await t.sleep(600);
    await shot('steps-0');
    await tap(-3, 2.0, 6.8);
    let peeps = false;
    for (let i = 0; i < 20 && !peeps; i++) {
      await t.sleep(80);
      peeps = (await hall()).peeps;
    }
    ok(peeps, 'two eyes in the letter flap');
    await shot('steps-1');
    await tap(-3, 0.02, 11);
    await t.sleep(1500);
    ok((await hall()).step === 0, 'and down again');
    await shot('steps-2');
  }
  if (only === 'gum') {
    await at(-3.4, 19);
    await tap(1.62, 1.1, 10.4);
    for (let i = 0; i < 6; i++) {
      await t.sleep(420);
      await shot('gum-' + i);
    }
    const q = await js(`__p.toy('ballenbak')`),
      g = (await js('__p.info()')).girl;
    ok(q.gums.gums[0] && Math.hypot(q.gums.gums[0][0] - (g.x ?? g[0]), q.gums.gums[0][1] - (g.z ?? g[1])) < 2.2, 'the gumball came to her', [q.gums.gums, g]);
  }
  // the street's animals lent to the theatre, in the middle of a parade, and back
  if (only === 'lend') {
    const lent = () => js(`__p.toy('uitlenen')`),
      parade = async () => (await js(`__p.toy('optocht')`)).does;
    await at(-3.4, 19);
    await t.ev(`__p.toyDo('optocht', 'go')`);
    for (let i = 0; i < 40 && (await parade()) !== 'march'; i++) await t.sleep(200);
    ok((await parade()) === 'march', 'they march');
    await t.ev(`__p.toyDo('uitlenen', 'lend', true)`);
    await t.sleep(500);
    ok((await lent()).seen === 0 && !(await parade()), 'nobody is there, and no parade', await lent());
    await t.ev(`__p.toyDo('optocht', 'go')`);
    await t.ev(`__p.toyDo('popcornkar', 'go')`);
    await t.sleep(2500);
    ok((await lent()).seen === 0 && !(await parade()) && !(await js(`__p.toy('popcornkar')`)).tour, 'and it stays that way');
    await shot('lend-0');
    await t.ev(`__p.toyDo('uitlenen', 'lend', false)`);
    await t.sleep(500);
    ok((await lent()).seen === 7, 'all seven are home', await lent());
    await shot('lend-1');
    await t.ev(`__p.toyDo('uitlenen', 'lend', true)`);
    await t.sleep(300);
    // (where the theatre asks for it: she stands on the jungle's path; and later in the story too)
    for (const name of ['The fair: together again, along the ribbon', 'The fair: the star is hers, the sea is open']) {
      await story(name);
      ok((await lent()).seen === 7, 'a jump in the story ends it: ' + name, await lent());
      await at(-12.5, 34.4);
      await t.ev(`__p.toyDo('uitlenen', 'lend', true)`);
      await t.sleep(2000);
      const mole = (await js(`__p.toy('mol')`)).wish;
      ok((await lent()).seen === 0 && (await lent()).lent, 'lent from the jungle, and it lasts', [await lent(), (await js('__p.info()')).girl, mole]);
      await t.ev(`__p.toyDo('uitlenen', 'lend', false)`);
      await t.sleep(300);
      ok((await lent()).seen === 7, 'and back');
    }
    await t.ev(`__p.toyDo('uitlenen', 'lend', true)`);
    await story('The fair: through the tiny door, all white');
    ok((await lent()).seen === 7 && !(await lent()).lent, 'white paper ends it by itself', await lent());
  }
}
