// The fair's square, step by step, in pictures: the fairy at work, her asking, the giving, black, the surprise, the parcels.
//   ONLY=ask|give|party|white|gay|play|lawn|cups|shy|guests node cdp.mjs tests/t-fair-square.mjs
export default async function (t) {
  const fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  const only = process.env.ONLY,
    js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    fee = () => js(`__p.toy('fee')`),
    step = async () => (await js(`__p.toy('kermis')`)).step,
    shot = n => t.shot(`tmp-shots/sq-${n}.png`),
    ready = async () => {
      for (let i = 0; i < 50 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
      await t.sleep(2500);
      await t.ev(
        `(() => { const e = document.getElementById('devfast'); if (e) (e.parentElement === document.body ? e : e.parentElement).style.display = 'none'; })()`
      );
    },
    until = async (f, secs = 12) => {
      for (let i = 0; i < secs * 10; i++) {
        if (await f()) return true;
        await t.sleep(100);
      }
      console.log('FAIL waited in vain', String(f), JSON.stringify(await fee()));
      return false;
    },
    // (a picture as the film passes these moments)
    film = async (name, times) => {
      await until(async () => (await fee()).film === name, 6);
      for (const s of times) {
        await until(async () => {
          const q = await fee();
          return q.film !== name || q.t >= s;
        }, 20);
        await shot(`${name}-${String(s).padStart(4, '0')}`);
      }
      await until(async () => !(await fee()).film, 40);
    },
    story = async name => {
      const ok = await t.ev(`__p.story(${JSON.stringify(name)})`);
      if (ok !== true) console.log('FAIL no story point', name, ok);
      await t.sleep(2500);
      await ready();
    },
    O = async () => {
      const [x, z] = await js(`__p.places('regenboog').inside ?? null`).catch(() => [0, 0]);
      return [x + 1.9, z - 24.2];
    },
    tap = async (x, y, z) => {
      const s = await js(`__p.screenOf(${o[0] + x}, ${y}, ${o[1] + z})`);
      if (!s) return console.log('     not in the picture', x, y, z);
      console.log('     tap on', await t.ev(`JSON.stringify(__p.tapPoint(${s[0]}, ${s[1]}))`));
      await t.click(s[0], s[1]);
    };
  let o = [155.05, 53.53];
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await ready();
  if (!only || only === 'ask') {
    await story('The fair: through the tiny door, all white');
    const g = (await js('__p.info()')).girl;
    o = [g[0] + 1.9, g[1] - 24.2];
    console.log('origin', o);
    await shot('0-enter');
    await t.sleep(1800);
    await shot('1-pop');
    await tap(-4.8, 0, 20.6);
    await film('fee-vraagt'.slice(4), [0.8, 3.4, 5.4, 6.7, 9.6, 14.6, 17.4, 19.6]);
    await t.sleep(2500);
    await shot('2-asked');
    console.log('step', await step(), JSON.stringify(await js(`__p.toy('plein')`)));
    // a tap on the fairy, who stands at the open door: in she goes
    await t.sleep(2500);
    const [fx, fz] = (await fee()).at;
    await tap(fx - o[0], 0.5, fz - o[1]);
    await t.sleep(2000);
    await shot('3-to-the-door');
    await until(async () => (await js('__p.info()')).girl[0] - o[0] > 7.6, 10);
    await shot('3b-inside');
    const her = (await js('__p.info()')).girl;
    console.log(her[0] - o[0] > 7.6 ? 'ok   ' : 'NOT  ', 'a tap on the fairy sends her in: she is at', her[0] - o[0], her[1] - o[1]);
  }
  if (!only || only === 'give') {
    await story('The fair: the roll is small, to the fairy');
    await shot('4-waits');
    await tap(9.1, 0.5, 16.9);
    await until(async () => (await fee()).film === 'krijgt', 8);
    for (const [s, n] of [[1.2, 'hug'], [2.5, 'taken'], [4.6, 'door']]) {
      await until(async () => (await fee()).t >= s, 8);
      await shot('krijgt-' + n);
    }
    // (from here counted from when both stand in their places)
    await until(async () => (await fee()).beat > 0, 12);
    // (the surprise, fair-fairy.js: eyes, the little light from lamp to lamp, the clock, the colour, and they all come)
    const at = process.env.AT ? process.env.AT.split(',').map(Number) : [2.6, 10.6, 14.6, 17, 19.2, 20.8, 22.4, 24.4, 27, 29.6, 31.8, 33, 34, 35.4, 37.4, 39.6, 41, 43];
    for (const s of at) {
      await until(async () => (await fee()).beat >= s, 40);
      await shot('krijgt-beat-' + String(s).padStart(4, '0'));
    }
    await until(async () => !(await fee()).film, 12);
    await t.sleep(1500);
    await shot('5-party');
  }
  // the story book in the middle of the surprise: the street is whole again, in white and in colour
  if (only === 'break') {
    for (const [s, name] of [[27, 'The fair: through the tiny door, all white'], [34.5, 'The fair: together again, along the ribbon']]) {
      await story('The fair: the roll is small, to the fairy');
      await tap(9.1, 0.5, 16.9);
      await until(async () => (await fee()).beat >= s, 45);
      await story(name);
      await t.sleep(1200);
      const p = await js(`__p.toy('plein')`);
      console.log(!p.held && !(await fee()).film && p.guests.every(k => k === (p.white ? 0 : 1)) ? 'ok   ' : 'FAIL ', 'broken off, and whole again', JSON.stringify(p.guests), p.white);
      await shot('broken-' + s);
    }
  }
  if (!only || only === 'party') {
    if (only) await story('The fair: surprise, two parcels');
    await t.sleep(600);
    await shot('5-party');
    await tap(-4.1, 0.8, 20.1);
    await t.sleep(500);
    await shot('6-torn');
    await t.sleep(process.env.OUT ? +process.env.OUT : 450);
    await shot('6a-hurray');
    await t.sleep(1700);
    await shot('6b-out');
    await tap(-2.1, 0.6, 20.1);
    await t.sleep(1500);
    await shot('7-torn-more');
    await film('samen', [3.4, 7.4, 12, 15.4, 20.6, 24.4, 27.8, 29, 30.6]);
    await shot('8-ribbon-0');
    await t.sleep(2600);
    await shot('8-ribbon');
    console.log('step', await step(), JSON.stringify(await fee()));
    // (the lion and the parrot go back to the jungle, the cart to its own place)
    for (let i = 0; i < 60 && (await js(`__p.toy('popcornkar').lion`)); i++) await t.sleep(200);
    await t.sleep(2500);
    const home = await js(`({ kar: __p.toy('popcornkar'), wie: __p.dbg.figures.filter(f => /^kermis(leeuw|papegaai)$/.test(f.name)).map(f => [f.name, +(f.x - ${o[0]}).toFixed(1), +(f.z - ${o[1]}).toFixed(1), f.frame, f.g.visible]) })`);
    console.log(home.kar.lion ? 'FAIL ' : 'ok   ', 'the lion and the parrot are home', JSON.stringify(home.wie), 'the cart at', JSON.stringify(home.kar.at));
    await shot('9-after');
  }
  // the ball bath in the garden (the gumballs: t-fair-townhall.mjs ONLY=gum)
  if (only === 'play') {
    await story('The fair: together again, along the ribbon');
    await t.sleep(1500);
    const toy = () => js(`__p.toy('ballenbak')`);
    await t.ev(`__p.placeAt(${o[0] - 28.6}, ${o[1] + 24.6})`);
    await t.sleep(2200);
    await shot('p2-bath');
    await tap(-31.6, 0.6, 23);
    for (let i = 0; i < 4; i++) {
      await t.sleep(i ? 700 : 1300);
      await shot('p3-jump' + i);
    }
    console.log(JSON.stringify(await toy()));
  }
  // the street: seen from everywhere she comes, white and in colour, and walked through both gates by finger
  if (only === 'white' || only === 'gay') {
    await story(only === 'white' ? 'The fair: through the tiny door, all white' : 'The fair: together again, along the ribbon');
    await t.sleep(1200);
    const W = only === 'white' ? 'v-' : 'w-';
    await shot(W + '0');
    for (const [n, x, z] of only === 'white' ? [['middle', -3, 22.6], ['north', -6.6, 14.3]] : [['middle', -3, 20.6], ['west', -7.4, 18.6], ['north', -0.4, 15.2], ['alleyw', -11.3, 17], ['alleye', 5.2, 17], ['garden', -17, 17]]) {
      await t.ev(`__p.placeAt(${o[0] + x}, ${o[1] + z})`);
      await t.sleep(2200);
      await shot(W + n);
    }
  }
  // the garden from where she comes and goes: the bridge, before each ride, the wide way, the maypole
  if (only === 'lawn') {
    await story('The fair: together again, along the ribbon');
    for (const [n, x, z] of [['bridge', -14.9, 17], ['wheel', -19.4, 11.6], ['swings', -31, 9.4], ['cups', -41.6, 10], ['way', -36, 16.6], ['pole', -20.6, 25.4]]) {
      await t.ev(`__p.placeAt(${o[0] + x}, ${o[1] + z})`);
      await t.sleep(1900);
      await shot('l-' + n);
      const s = await js(`__p.screenOf(__p.info().girl[0], 0.8, __p.info().girl[1])`).catch(() => null);
      console.log(n, JSON.stringify(s));
    }
  }
  // the teacups: a ride. Taps on her own cup and on her sister's; all of them flat out; and out at the front
  if (only === 'cups') {
    const cups = () => js(`__p.toy('kopjes')`),
      say = async n => console.log(n, JSON.stringify(await cups()));
    await story('The fair: together again, along the ribbon');
    await t.sleep(1200);
    await t.ev(`__p.placeAt(${o[0] - 41.6}, ${o[1] + 10})`);
    await t.sleep(2500);
    // (past the bridge for the first time: they look up at the star)
    await until(async () => !(await js('__p.info()')).playing, 40);
    await t.sleep(2000);
    await shot('c1-colour');
    const touch = async i => {
      const [x, y] = (await cups()).cups[i].at;
      await t.click(x, y);
    };
    // the capybara in the last cup: under, up, and the orange on the jet, higher with every tap
    const bath = async (does, n) => {
      await until(async () => (await cups()).bath === does, 8);
      await t.sleep(does === 'blow' ? 450 : 300);
      if (n) await shot(n);
    };
    await touch(3);
    await bath('under', 'b1-under');
    await bath('blow', 'b2-blows');
    await touch(3);
    await touch(3);
    await t.sleep(350);
    await shot('b3-higher');
    await bath('land', 'b4-lands');
    await bath('calm', 'b5-calm');
    console.log((await cups()).going ? 'FAIL ' : 'ok   ', 'a tap on the bather is no ride');
    // (it may just be behind the pot: again, then)
    for (let i = 0; i < 6 && !(await cups()).going; i++) {
      await touch(1);
      await until(async () => (await cups()).going, 2.5);
    }
    await shot('c2-comes');
    await until(async () => (await cups()).cups[1].who === 'kid', 10);
    await t.sleep(500);
    await shot('c3-in');
    await t.sleep(1500);
    await say('going');
    await shot('c4-going');
    for (let i = 0; i < 3; i++) await touch(1);
    await t.sleep(300);
    await shot('c5-fast');
    for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) await touch(i);
    await say('all');
    await shot('c6-all');
    await t.sleep(500);
    await shot('c7-lid');
    // (a tap beside the saucer: out)
    await t.click(70, 270);
    await until(async () => (await cups()).leave, 4);
    await say('leaves');
    for (let i = 1; i < 5; i++) {
      await t.sleep(500);
      await shot('c8-off' + i);
    }
    await until(async () => !(await cups()).going, 14);
    await t.sleep(1500);
    await shot('c9-done');
    await say('done');
    console.log((await cups()).cups[3].who === 'bath' ? 'ok   ' : 'FAIL ', 'the bather stays in its cup');
  }
  // the first moments: nobody; a hiccup; two eyes over the sheet; the guests turn behind her back; she is stared at
  if (only === 'shy') {
    await story('The fair: through the tiny door, all white');
    const g = (await js('__p.info()')).girl;
    o = [g[0] + 1.9, g[1] - 24.2];
    await shot('y0-enter');
    for (const s of [3.3, 5.3, 5.9, 6.9, 8.5]) {
      await until(async () => (await fee()).shy >= s, 14);
      await shot('y1-' + s);
    }
    await until(async () => (await fee()).shy >= 9.4, 8);
    await tap(-8, 0, 20);
    await t.sleep(1900);
    await shot('y2-west');
    await tap(0, 0, 24);
    await t.sleep(1300);
    await shot('y3-back');
    await t.sleep(1200);
    await tap(-0.4, 0, 20.2);
    for (let i = 0; i < 4; i++) {
      await t.sleep(500);
      await shot('y4-near' + i);
    }
    console.log(JSON.stringify(await fee()));
  }
  // the six guests: three taps each, with pictures while it does it (WHO=zebra: only that one)
  if (only === 'guests') {
    const { GUESTS } = await import('../game/fair-guests.js').catch(() => ({}));
    const list = GUESTS?.map(g => [g[0], g[2]]) ?? [['kangoeroe', [-9, 14]], ['giraf', [-7.4, 10.5]], ['nijlpaard', [-9.8, 22.2]], ['olifant', [1.3, 11]], ['stelten', [3.5, 13.8]], ['zebra', [-0.1, 22.9]]];
    await story('The fair: together again, along the ribbon');
    await t.sleep(1500);
    const beats = { kangoeroe: [600, 3300, 700], giraf: [1900, 2200, 2300], nijlpaard: [700, 2900, 900], olifant: [2400, 2000, 3200], stelten: [500, 2400, 900], zebra: [700, 1200, 1400] };
    for (const [i, [name, [x, z]]] of list.entries()) {
      if (process.env.WHO && process.env.WHO !== name) continue;
      await t.ev(`__p.placeAt(${o[0] + x + (name === 'giraf' ? -1.6 : x < -5 ? 1.7 : -1.7)}, ${o[1] + z + 1.2})`);
      await t.sleep(1800);
      for (let b = 0; b < 3; b++) {
        await tap(x, name === 'stelten' && b === 2 ? 0.7 : 0.8, z);
        await t.sleep(beats[name][b]);
        await shot(`g-${name}-${b + 1}`);
        await until(async () => !(await js(`__p.toy('plein')`)).acts[i].on, 9);
      }
      console.log(name, JSON.stringify((await js(`__p.toy('plein')`)).acts[i]));
    }
  }
  for (const l of t.logs) if (/EXC|error|undefined/i.test(l)) console.log('LOG', l.slice(0, 400));
}
