// In disguise (game/fair-disguise.js), by taps from the landing to the white street: the round leaves tried too soon, the lion who goes in while she
// hides, the refusal and the parrot's hint, the berry, a page opened again halfway, half an outfit at the bell, the swing, the leaves, the doors, off with it.
//   node cdp.mjs tests/t-fair-disguise.mjs      UP=1 on a phone held upright
//   FROM=lion|bell|berry|half|swing|leaves|open   from there on, with what came before it done; TO=<one of these> stops before it
export default async function (t) {
  const fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  const js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    up = !!process.env.UP,
    shot = n => t.shot(`tmp-shots/disguise${up ? '-up' : ''}-${n}.png`),
    ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    until = async (f, secs = 12) => {
      for (let i = 0; i < secs * 8; i++) {
        if (await f()) return true;
        await t.sleep(125);
      }
      return false;
    },
    ready = async () => {
      await until(() => t.ev('!!window.__p'), 30);
      await t.sleep(1500);
      await t.ev(
        `(() => { const e = document.getElementById('devfast'); if (e) (e.parentElement === document.body ? e : e.parentElement).style.display = 'none'; })()`
      );
    },
    toy = n => js(`__p.toy('${n}')`),
    v = () => toy('vermomming'),
    free = (secs = 30) => until(async () => !(await js('__p.info()')).playing, secs),
    [OX, OZ] = [155.05, 53.53],
    // (the bird is drawn on a set's own measure plus this)
    click = async (x, y, z) => {
      const s = await js(`__p.screenOf(${OX + x}, ${y}, ${OZ + z})`);
      await t.click(s[0], s[1]);
    },
    her = async () => (await js('__p.info()')).girl.map((q, i) => +(q - [OX, OZ, 0][i]).toFixed(1)),
    // (as a finger does it: on the ground she sees, as far in that direction as the picture goes)
    walk = async (...way) => {
      const [W, H] = up ? [390, 844] : [750, 313];
      for (const [x, z] of way)
        for (let n = 0; n < 9; n++) {
          const [px, pz] = await her();
          if (Math.hypot(px - x, pz - z) < 0.9) break;
          let k = 1,
            s;
          for (; k > 0.1; k -= 0.15) {
            s = await js(`__p.screenOf(${OX + px + (x - px) * k}, 0, ${OZ + pz + (z - pz) * k})`);
            if (s && s[0] > 40 && s[0] < W - 40 && s[1] > 60 && s[1] < H - 20) break;
          }
          if (n > 5) console.log(`     on the way to ${x}, ${z} she is at ${px}, ${pz}`);
          await t.click(s[0], s[1]);
          await t.sleep(1200);
        }
    };
  await t.send('Emulation.setDeviceMetricsOverride', { ...(up ? { width: 390, height: 844 } : { width: 750, height: 313 }), deviceScaleFactor: 1.5, mobile: true });
  const url = `http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`;
  await t.go(url);
  await ready();
  // (from the story book: that is a game that is kept, and can be opened again)
  await t.ev(`__p.story('The fair: alone in the jungle')`);
  await t.sleep(1500);
  await ready();
  await free();
  const PARTS = ['start', 'lion', 'bell', 'berry', 'half', 'swing', 'leaves', 'open', 'end'],
    from = PARTS.indexOf(process.env.FROM || 'start'),
    to = PARTS.indexOf(process.env.TO || 'end'),
    does = n => PARTS.indexOf(n) >= from && PARTS.indexOf(n) < to,
    put = async (x, z) => {
      await t.ev(`__p.placeAt(${OX + x}, ${OZ + z})`);
      await t.sleep(1500);
    },
    wear = n => t.ev(`__p.toyDo('vermomming', 'wear', '${n}')`),
    // pictures of a film at these moments of its own clock
    film = async (key, name, times) => {
      await until(async () => (await v())[key] >= 0, 14);
      for (const s of times) {
        await until(async () => {
          const q = (await v())[key];
          return q >= s || q < 0;
        }, 14);
        if ((await v())[key] < 0) return;
        await shot(`${name}-${s}`);
      }
    };
  if (from > 0) {
    await put(-3.2, 33.6);
    await until(async () => (await toy('reuzenbladeren')).film < 0 && (await toy('reuzenbladeren')).open, 25);
  }
  if (from > 1) {
    await t.ev(`__p.toyDo('vermomming', 'saw')`);
    await free();
  }
  if (from > 2) for (const n of ['n', 's', 'm'].slice(0, from < 4 ? 0 : from < 6 ? 1 : from < 7 ? 2 : 3)) await wear(n);
  if (from === 3) await t.ev(`__p.toyDo('vermomming', 'refused')`);
  if (does('start')) {
    await shot('0-landing');
    // too soon: she can bounce, and the flower stays where it is
    await click(-26.35, 0.55, 35.0);
    ok(await until(async () => (await v()).leaf === 0, 8), 'on the first round leaf');
    for (let i = 0; i < 5; i++) {
      await click(-23.6, 3.4, 34.9);
      await t.sleep(700);
    }
    ok((await v()).leaf === 2 && !(await v()).worn, `on the highest, and nothing comes along yet: ${JSON.stringify(await v())}`);
    await shot('0-high');
    ok(await until(async () => (await v()).leaf === null, 15), 'left alone she hops off by herself');
    await walk([-22.4, 37.6], [-19.6, 38.2], [-16.6, 37.2]);
    await click(-14.2, 0, 35.5);
    await until(async () => (await toy('kermispapegaai')).meet > 0, 12);
    await free();
    await walk([-9.6, 35.2], [-6.4, 35.4]);
    if (!(await toy('reuzenbladeren')).open) await click(-3.2, 1.6, 32);
    ok(await until(async () => (await toy('reuzenbladeren')).open, 20), 'the leaves are apart');
  }
  if (does('lion')) {
    ok(await until(async () => (await v()).see > 0, 25), 'steps, and she hides');
    await film('see', '1-lion', [1.6, 3.0, 5.2, 6.6, 8.2, 9.6, 11, 12.2, 13.6, 15, 16.4, 18, 19.6, 21, 22.4]);
    await free();
    ok((await v()).lion && !(await toy('kermisdeuren')).open, 'he is in, and they are shut again');
    await t.sleep(700);
    await shot('1-after');
  }
  if (does('bell')) {
    // (upright the bell is out of the picture from behind the bush: a few steps nearer first)
    if (from === 2) await put(-4, 30.2);
    else await walk([-3, 31.4], [-4, 30.2]);
    await click(-5.88, 1.9, 28.9);
    ok(await until(async () => (await v()).no >= 0, 12), 'she rings');
    await film('no', '2-no', [0.6, 3.3, 4.4, 5.4, 7.0, 8.6, 10.2, 11.6, 13.2]);
    await free();
    ok((await v()).seen && !(await toy('kermisdeuren')).open, 'she may not come in');
    ok(await until(async () => (await v()).aim === 'n', 6), 'the parrot goes to the nearest thing: ' + JSON.stringify(await v()));
  }
  if (does('berry')) {
    if (from === 3) await put(-3.4, 30.0);
    await t.sleep(900);
    await shot('3-shy');
    for (const [n, want] of [['3-eye', 2], ['3-pink', 3]]) {
      await click(0.95, 0.9, 29.7);
      ok(await until(async () => (await v()).mood === want, 8), `the chameleon, ${want}`);
      await t.sleep(600);
      await shot(n);
    }
    await click(0.95, 0.9, 29.7);
    await until(async () => (await v()).lick > 0, 8);
    await film('lick', '3-lick', [0.6, 0.92, 1.3, 1.8, 2.8]);
    await free();
    ok((await v()).worn === 'n', 'a berry on her nose');
    await t.sleep(900);
    await t.go(url);
    await ready();
    await free();
    ok((await v()).worn === 'n' && (await toy('reuzenbladeren')).open && (await v()).see < 0, 'opened again: still on her nose ' + JSON.stringify(await v()));
    await shot('3-again');
  }
  if (does('half')) {
    if (from === 4) await put(-4, 30.2);
    await click(-5.88, 1.9, 28.9);
    ok(await until(async () => (await v()).no >= 0, 12), 'with only a nose she rings');
    await film('no', '4-half', [3.3, 4.2, 5.4, 6.4]);
    await free();
    ok(!(await toy('kermisdeuren')).open, 'no');
  }
  if (does('swing')) {
    if (from === 5) await put(-16.9, 37.6);
    else await walk([-3, 31.4], [-4.6, 35.0], [-9.6, 35.2], [-14.2, 35.8], [-16.9, 37.4]);
    await t.sleep(900);
    await shot('5-swing');
    await click(-18.2, 1.8, 36.55);
    await until(async () => (await v()).pushes === 0, 8);
    ok(await until(async () => (await v()).pushes === null, 30), 'without a push she hops off');
    ok(!(await v()).worn.includes('s'), 'and the tassel stays up there');
    // (the picture has to have come to rest)
    await t.sleep(2600);
    await click(-18.2, 1.8, 36.55);
    await until(async () => (await v()).pushes === 0, 8);
    let taps = 0;
    while (taps < 9 && (await v()).grabs < 0) {
      await t.sleep(900);
      if ((await v()).grabs >= 0) break;
      await click(up ? -17 : -15.5, 1.5, 36.55);
      taps++;
    }
    ok(taps > 2 && taps < 7, `${taps} pushes, and she can reach it`);
    await shot('5-grab');
    ok(await until(async () => (await v()).worn.includes('s'), 15), 'and she has a tail');
    await shot('5-tail');
    await free();
    await t.sleep(500);
    await shot('5-glad');
  }
  if (does('leaves')) {
    if (from === 6) await put(-24.6, 36.6);
    else await walk([-20, 38.2], [-22.6, 37.4], [-25, 36.6]);
    await t.sleep(900);
    await shot('6-flower');
    await click(-26.35, 0.55, 35.0);
    await until(async () => (await v()).leaf === 0, 8);
    for (let i = 0; i < 12 && (await v()).grab < 0 && (await v()).leaf !== null; i++) {
      await click(-23.6, 3.4, 34.9);
      for (let k = 0; k < 7 && (await v()).grab < 0; k++) await t.sleep(110);
      if (i === 3) await shot('6-up');
    }
    await film('grab', '6-grab', [0.1, 0.5, 0.9]);
    ok(await until(async () => (await v()).worn === 'msn', 12), 'a mane, and she is a whole lion');
    await shot('6-mane');
    await free();
    await t.sleep(500);
    await shot('6-lion');
    await walk([-22.4, 37.6], [-19.6, 38.2], [-16.6, 37.2], [-14.2, 35.6], [-9.6, 35.2], [-4.6, 35.0], [-3, 31.4], [-4, 30.2]);
  }
  if (does('open')) {
    if (from === 7) await put(-4, 30.2);
    await shot('7-back');
    await click(-5.88, 1.9, 28.9);
    const at = async s =>
      until(async () => {
        const { film } = await toy('kermisdeuren');
        return film > s || film < 0;
      }, 25);
    await until(async () => (await toy('kermisdeuren')).film > 0, 10);
    for (const s of [0.6, 6.6, 7.2, 13.4, 16.6, 18.6]) {
      await at(s);
      await shot(`7-open${s}`);
    }
    await film('shed', '8-shed', [0.4, 1.2, 1.9, 2.3, 2.8, 3.6]);
    ok(await until(async () => (await toy('kermis')).step === 'square', 15), 'she is in the white street');
    ok(!(await v()).worn || (await js('__p.info()')).step !== 'jungle', 'as herself');
    await t.sleep(900);
    await shot('9-in');
  }
  for (const l of t.logs) if (/error|not a|undefined/i.test(l)) console.log('LOG', l.slice(0, 300));
}
