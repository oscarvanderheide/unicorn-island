// Snow island: the characters' own jokes broken off halfway. ONLY=<part,...>
//   SERVE=8854 PORT=9454 ONLY=pick node cdp.mjs tests/t-sneeuw-break.mjs
export default async function (t) {
  const only = (process.env.ONLY || '').split(',').filter(Boolean),
    bad = [];
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8854}/game/?test`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1000);
  await t.ev(`__p.story('The snow island')`);
  await t.sleep(3000);
  const F = n => `__p.dbg.figures.find(f => f.name === '${n}')`,
    pos = n => t.ev(`(f => ({ x: f.x, z: f.z, y: f.y || 0, vis: f.g.visible, perched: !!f.perched, fr: f.frame, fl: f.floatY ?? null }))(${F(n)})`),
    st = () => t.ev(`__p.toy('pinguins')`),
    tap = n => t.ev(`__p.tap('${n}')`),
    by = async (n, dx, dz) => {
      const p = await pos(n);
      await t.ev(`__p.watch('excuse', 3)`);
      await t.ev(`__p.placeAt(${p.x + dx}, ${p.z + dz})`);
      await t.sleep(1200);
    },
    until = async (f, secs = 12) => {
      for (let i = 0; i < secs * 5; i++) {
        if (await f()) return true;
        await t.sleep(200);
      }
      return false;
    },
    ok = (what, v) => {
      console.log(v ? 'ok  ' : 'FAIL', what);
      if (!v) bad.push(what);
    },
    calm = () => until(async () => (await st()).jokes.every(j => !j), 40),
    out = () => until(async () => (await st()).family === 'out', 30);
  const part = async (n, f) => {
    if (only.length && !only.includes(n)) return;
    console.log('--', n);
    await f();
    ok(n + ': everybody is calm again', await calm());
    const s = await st();
    ok(n + ': nobody is left lying or floating', (await Promise.all(['pinguin', 'pinguin2', 'pinguin3', 'pinguin4', 'pinguinkuiken'].map(pos))).every(p => p.perched || (p.fr !== 6 && p.fl === null)) && !s.game);
  };
  // she taps everything all through the skittles
  await part('taps', async () => {
    await out();
    await by('pinguin', 1.2, 0.8);
    await tap('pinguin');
    for (let i = 0; i < 26; i++) {
      await tap(['pinguin', 'pinguin2', 'pinguin3', 'pinguin4', 'pinguinkuiken'][i % 5]);
      await t.sleep(350);
    }
  });
  // picked up in the middle of each
  await part('pick', async () => {
    for (const [who, wait] of [['pinguin', 3600], ['pinguin2', 1000], ['pinguin3', 1500], ['pinguinkuiken', 1500]]) {
      await out();
      await by(who, 0.7, 0.3);
      await tap(who);
      await t.sleep(wait);
      const did = await t.ev(`(() => { const f = ${F(who)}; if (!f.relocate) return 'none'; f.relocate(); return 'dropped'; })()`);
      await t.sleep(700);
      const s = await st();
      ok(`${who} let go (${did})`, !s.jokes[['pinguin', 'pinguin2', 'pinguin3', 'pinguin4', 'pinguinkuiken'].indexOf(who)]);
      await calm();
    }
  });
  // the pebble: with the hands full, given to another, carried off the island's camp
  await part('stone', async () => {
    await by('pinguin2', 1.0, 0.4);
    await tap('pinguin2');
    ok('it offers a pebble', await until(async () => (await st()).jokes[1] === 'offer'));
    await tap('pinguin2');
    ok('she has it in her hands', await until(async () => (await st()).pebble === 'hands'));
    await t.shot('tmp-shots/b-stone.png');
    await by('pinguin3', 0.8, 0.3);
    await tap('pinguin3');
    ok('given to another penguin', await until(async () => (await st()).pebble === 'ground'));
    await calm();
    await by('pinguin2', 1.0, 0.4);
    await tap('pinguin2');
    await until(async () => (await st()).jokes[1] === 'offer');
    await tap('pinguin2');
    await until(async () => (await st()).pebble === 'hands');
    // to Santa with it
    await t.ev(`__p.placeAt(...__p.places('sneeuw').santa)`);
    await t.sleep(1000);
    ok('still in her hands at Santa', (await st()).pebble === 'hands');
    await t.shot('tmp-shots/b-santa.png');
    await tap('girl');
    ok('she can put it down there', await until(async () => (await st()).pebble === 'ground'));
  });
  // far away with the follower, and with the chick on her feet
  await part('away', async () => {
    await by('pinguin3', 1.0, 0.4);
    await tap('pinguin3');
    await t.sleep(1000);
    await t.ev(`__p.placeAt(...__p.places('sneeuw').santa)`);
    await t.sleep(1200);
    ok('the follower goes home', (await st()).jokes[2] !== 'follow');
    await out();
    await by('pinguinkuiken', 0.8, 0.3);
    console.log(JSON.stringify([await pos('pinguinkuiken'), await pos('girl'), (await st()).family]));
    await tap('pinguinkuiken');
    ok('the chick gets on her feet', await until(async () => (await st()).ride === 'on girl'));
    console.log(JSON.stringify([await pos('pinguinkuiken'), await pos('girl'), await st()]));
    await t.shot('tmp-shots/b-feet.png');
    await t.ev(`__p.placeAt(...__p.places('sneeuw').santa)`);
    await t.sleep(800);
    ok('and off again', await until(async () => !(await st()).ride));
    const c = await pos('pinguinkuiken');
    ok('the chick is on its way or home', c.vis || (await st()).family === 'in');
  });
  // the reindeer: everything lit, then off with the sleigh is in t-paper-santa; here only taps
  await part('deer', async () => {
    await t.ev(`__p.placeAt(...__p.places('sneeuw').santa)`);
    await t.sleep(800);
    for (let i = 0; i < 24; i++) {
      await tap(['rendier', 'rendier2', 'rendier3'][i % 3]);
      await t.sleep(400);
    }
    await t.shot('tmp-shots/b-deer.png');
    await t.sleep(9000);
    const d = await Promise.all(['rendier', 'rendier2', 'rendier3'].map(pos));
    console.log(JSON.stringify(d.map(q => [q.fr, q.fl])));
    ok('no deer left lying', d.every(q => ![6, 7, 8].includes(q.fr)));
  });
  const hands = () => t.ev(`({ pose: ${F('girl')}.poseName, santa: __p.toy('kerstman').held })`),
    quest = async v => {
      const s = await t.ev(`(() => { dispatchEvent(new Event('pagehide')); const s = JSON.parse(localStorage['eh-paper-save-test']); s.gear = { ...s.gear, santaQuest: '${v}' }; return btoa(unescape(encodeURIComponent(JSON.stringify(s)))).replace(/\\+/g, '-').replace(/\\//g, '_').replace(/=+$/, ''); })()`);
      await t.go(`http://127.0.0.1:${process.env.SERVE || 8854}/game/?test&load=${s}`);
      for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
      await t.sleep(3000);
    },
    pebble = async () => {
      await by('pinguin2', 1.0, 0.4);
      await tap('pinguin2');
      if (!(await until(async () => (await st()).jokes[1] === 'offer'))) console.log('no offer', JSON.stringify([await st(), await pos('pinguin2'), await pos('girl')]));
      await tap('pinguin2');
      const got = await until(async () => (await st()).pebble === 'hands');
      if (!got) console.log('not taken', JSON.stringify([await st(), await pos('pinguin2'), await pos('girl')]));
      return got;
    };
  // the present and the pebble, both ways round
  await part('present', async () => {
    await quest('delivered');
    ok('the pebble in her hands', await pebble());
    await t.ev(`__p.placeAt(...__p.places('sneeuw').santa)`);
    await t.sleep(900);
    await tap('kerstman');
    ok('Santa gives his present all the same', await until(async () => (await hands()).santa));
    ok('and the pebble lies on the ground', (await st()).pebble === 'ground');
    await t.shot('tmp-shots/p-present.png');
    await by('pinguin2', 1.0, 0.4);
    await tap('pinguin2');
    ok('it offers one while she holds the present', await until(async () => (await st()).jokes[1] === 'offer'));
    await tap('pinguin2');
    await t.sleep(1500);
    const h = await hands(), q = await st();
    ok('she keeps the present, the pebble stays there', h.santa && q.pebble === 'ground');
    await t.shot('tmp-shots/p-both.png');
    await tap('kerstcadeau');
    await until(async () => !(await hands()).santa, 4);
  });
  // tapped all three, then off with the sleigh
  await part('sleigh', async () => {
    await quest('delivered');
    ok('the pebble in her hands', await pebble());
    await t.ev(`__p.placeAt(...__p.places('sneeuw').sleigh)`);
    await t.sleep(900);
    for (const n of ['rendier3', 'rendier2', 'rendier2', 'rendier2', 'rendier']) {
      await tap(n);
      await t.sleep(600);
    }
    await t.sleep(3400);
    console.log(JSON.stringify([(await t.ev(`__p.toy('rendier')`)).mode, (await t.ev(`__p.toy('rendier2')`)).lit, (await t.ev(`__p.toy('rendier3')`)).lit]));
    await tap('slee');
    await until(async () => (await t.ev(`__p.toy('slee')`)).mode === 'board');
    await t.sleep(500);
    await t.shot('tmp-shots/p-board.png');
    await until(async () => (await t.ev(`__p.toy('slee')`)).mode === 'fly');
    await t.sleep(4500);
    await t.shot('tmp-shots/p-fly.png');
    ok('home in the village', await until(async () => (await t.ev('__p.info().set')) === 'dorp' && (await t.ev(`__p.toy('slee')`)).mode !== 'fly', 60));
    await t.sleep(2500);
    const h = await hands();
    console.log(JSON.stringify([h, (await st()).pebble]));
    ok('her hands are free there', h.pose !== 'hold' && !(await st()).pebble);
    await t.shot('tmp-shots/p-home.png');
  });
  // off on the unicorn with the pebble, and with the one in her step
  await part('mount', async () => {
    await by('pinguin3', 1.0, 0.4);
    await tap('pinguin3');
    await t.sleep(900);
    await t.ev('__p.mount()');
    await t.sleep(700);
    ok('the follower goes home when she rides', (await st()).jokes[2] !== 'follow');
    await t.ev('__p.mount()');
    await t.sleep(1000);
    ok('the pebble in her hands', await pebble());
    await t.ev('__p.mount()');
    await t.sleep(800);
    ok('mounting puts it down', (await st()).pebble === 'ground');
    await t.ev('__p.fly()');
    await t.sleep(3000);
    await t.shot('tmp-shots/p-uni.png');
    await t.ev('__p.fly()');
    await t.sleep(5000);
    ok('her hands are free', (await hands()).pose !== 'hold');
  });
  // a snowball at the reindeer with its lamp on
  await part('ball', async () => {
    await quest('delivered');
    await by('rendier3', 1.8, 0.5);
    await tap('rendier3');
    await t.sleep(2500);
    await tap('sneeuwbal');
    await t.ev(`__p.placeAt(...__p.places('sneeuw').heap)`);
    await t.sleep(600);
    await tap('sneeuwhoop');
    await t.sleep(2500);
    const d = await pos('rendier3');
    await t.ev(`__p.placeAt(${d.x + 2.4}, ${d.z + 0.4})`);
    await t.sleep(900);
    const was = await t.ev(`__p.toy('sneeuwballen')`);
    await tap('rendier3');
    let seen = [];
    for (let i = 0; i < 14; i++) {
      seen.push((await pos('rendier3')).fr);
      await t.sleep(150);
    }
    await t.shot('tmp-shots/p-ball.png');
    console.log(JSON.stringify([was, await t.ev(`__p.toy('sneeuwballen')`), seen]));
    ok('its nose stays red', !seen.includes(3) && seen.some(q => q >= 10));
  });
  // no unicorn (she cannot get here without it, but everything has to work all the same)
  await part('nouni', async () => {
    await t.ev(`__p.story('Morning: looking for the egg')`);
    await t.sleep(3500);
    const s = await t.ev(`(() => { dispatchEvent(new Event('pagehide')); const s = JSON.parse(localStorage['eh-paper-save-test']);
      s.isle = 'sneeuw'; s.where = [18.8, -98.9];
      return btoa(unescape(encodeURIComponent(JSON.stringify(s)))).replace(/\\+/g, '-').replace(/\\//g, '_').replace(/=+$/, ''); })()`);
    await t.go(`http://127.0.0.1:${process.env.SERVE || 8854}/game/?test&load=${s}`);
    for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
    await t.sleep(3000);
    console.log(await t.ev(`JSON.stringify([${F('unicorn')}?.g.visible, ${F('unicorn')}?.away, __p.info().set, __p.info().stage])`));
    await by('pinguin3', 1.0, 0.4);
    await tap('pinguin3');
    await t.sleep(700);
    const g = await pos('girl');
    await t.ev(`__p.walkTo(${g.x - 3}, ${g.z + 0.3})`);
    await t.sleep(1800);
    await t.shot('tmp-shots/n-follow.png');
    const a = await pos('pinguin3'), b = await pos('girl');
    ok('it follows right behind her', (await st()).follows && Math.hypot(a.x - b.x, a.z - b.z) < 1.6);
    await t.sleep(2200);
    ok('it looks at the sky when she stops', (await st()).stops > 0);
    await t.shot('tmp-shots/n-sky.png');
    await tap('pinguin3');
    await t.sleep(900);
    await tap('pinguin3');
    await calm();
    await by('pinguin', 1.2, 0.8);
    await tap('pinguin');
    ok('skittles', await until(async () => (await st()).strikes > 0, 25));
    await t.ev(`__p.placeAt(...__p.places('sneeuw').reindeer)`);
    await t.sleep(800);
    await tap('rendier');
    await t.sleep(5000);
    await t.shot('tmp-shots/n-ice.png');
    ok('the slippery one', (await t.ev(`__p.toy('rendier')`)).falls > 0);
  });
  console.log(bad.length ? 'BAD ' + bad.join(' | ') : 'ALL OK');
}
