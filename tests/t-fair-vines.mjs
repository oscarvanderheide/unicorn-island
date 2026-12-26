// The three vines that hold the fair's great doors shut (game/fair-vines.js), by taps from the landing to the white street: the round leaves tried too
// soon, the bell with the vines still on, the chameleon, a page opened again halfway, the swing left early and then swung, the leaves, the bell again.
//   node cdp.mjs tests/t-fair-vines.mjs      UP=1 on a phone held upright      AT=look only a picture of each place
//   FROM=blue|pink|yellow|open   from there on, with what came before it done (a minute instead of four)
export default async function (t) {
  const fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  const js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    up = !!process.env.UP,
    shot = n => t.shot(`tmp-shots/vines${up ? '-up' : ''}-${n}.png`),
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
    v = () => toy('ranken'),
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
  await shot('0-landing');
  if (process.env.AT === 'look') {
    await t.ev(`__p.placeAt(${OX - 18.2}, ${OZ + 38})`);
    await t.sleep(2200);
    await shot('look-swing');
    await t.ev(`__p.placeAt(${OX - 10}, ${OZ + 35.2})`);
    await t.sleep(2200);
    await shot('look-way');
    return;
  }
  const from = ['', 'blue', 'pink', 'yellow', 'open'].indexOf(process.env.FROM || '');
  if (from > 0) {
    await t.ev(`__p.placeAt(${OX - 3.2}, ${OZ + 33.4})`);
    await until(async () => (await toy('reuzenbladeren')).film < 0 && (await toy('reuzenbladeren')).open, 25);
    await free();
    for (const n of ['blue', 'pink', 'yellow'].slice(0, from - 1)) await t.ev(`__p.toyDo('ranken', 'free', '${n}')`);
    await t.ev(`__p.placeAt(${OX - 4}, ${OZ + 30.2})`);
    await t.sleep(1500);
  }
  if (from <= 0) {
  // too soon: she can bounce, and nothing comes loose
  await click(-26.35, 0.55, 35.0);
  ok(await until(async () => (await v()).leaf === 0, 8), 'on the first round leaf');
  await shot('1-leaf');
  for (let i = 0; i < 5; i++) {
    await click(-23.6, 3.4, 34.9);
    await t.sleep(700);
  }
  ok((await v()).leaf === 2 && !(await v()).loose.length, `on the highest, and nothing is loose yet: ${JSON.stringify(await v())}`);
  await shot('1-high');
  ok(await until(async () => (await v()).leaf === null, 15), 'left alone she hops off by herself');
  // along the path, past the parrot, to the leaves and the doors
  await walk([-22.4, 37.6], [-19.6, 38.2], [-16.6, 37.2]);
  await click(-14.2, 0, 35.5);
  await until(async () => (await toy('kermispapegaai')).meet > 0, 12);
  await free();
  await walk([-9.6, 35.2], [-6.4, 35.4]);
  if (!(await toy('reuzenbladeren')).open) await click(-3.2, 1.6, 32);
  ok(await until(async () => (await toy('reuzenbladeren')).open, 20), 'the leaves are apart');
  await until(async () => (await toy('reuzenbladeren')).film > 7, 10);
  await shot('2-wonder');
  await free();
  await walk([-4, 30.2]);
  await t.sleep(900);
  await shot('3-tied');
  }
  if (from <= 1) {
  await click(-5.88, 1.9, 28.9);
  ok(await until(async () => (await toy('kermisdeuren')).film > 3.6, 12), 'the bell, and the eyes see the knot');
  await shot('3-eyes');
  await until(async () => (await toy('kermisdeuren')).film > 4.8, 6);
  await shot('3-pull');
  await free();
  ok(!(await toy('kermisdeuren')).open && (await v()).loose.length === 0, 'still shut');
  ok(await until(async () => (await v()).aim === 'blue', 5), 'the parrot goes to the nearest: ' + JSON.stringify(await v()));
  await t.sleep(900);
  await shot('4-shy');
  // the chameleon
  for (const [n, want] of [['4-eye', 2], ['4-pink', 3], ['4-loose', 5]]) {
    await click(0.75, 0.9, 29.7);
    ok(await until(async () => (await v()).mood === want, 8), `the chameleon, ${want}`);
    await t.sleep(n === '4-loose' ? 900 : 600);
    await shot(n);
    if (n !== '4-loose') await t.sleep(400);
  }
  await free();
  ok((await v()).loose.join() === 'blue', 'the blue one is loose');
  // opened again halfway
  await t.sleep(900);
  await t.go(url);
  await ready();
  await free();
  ok((await v()).loose.join() === 'blue' && (await toy('reuzenbladeren')).open, 'opened again: the same one loose, the leaves apart ' + JSON.stringify(await v()));
  await shot('5-again');
  }
  if (from <= 2) {
  // to the swing by the parrot, and off again too soon
  await walk([-3, 31.4], [-4.6, 35.0], [-9.6, 35.2], [-14.2, 35.8], [-16.9, 37.4]);
  await t.sleep(900);
  await shot('6-swing');
  await click(-18.2, 1.8, 36.55);
  ok(await until(async () => (await v()).pushes === 0, 8), 'on the swing');
  ok(await until(async () => (await v()).pushes === null, 30), 'without a push she hops off');
  ok((await v()).loose.join() === 'blue', 'and it holds');
  await t.sleep(400);
  await t.sleep(600);
  await click(-18.2, 1.8, 36.55);
  await until(async () => (await v()).pushes === 0, 8);
  for (let i = 0; i < 3; i++) {
    await t.sleep(1100);
    await click(-15.5, 1.5, 36.55);
  }
  await until(async () => Math.abs((await v()).swing) > 0.5, 5);
  await shot('6-high');
  ok(await until(async () => (await v()).loose.includes('pink'), 15), 'three pushes, and the pink one is loose');
  await until(async () => (await v()).slip > 3.4, 6);
  await shot('6-slips');
  await free();
  await t.sleep(300);
  await shot('6-back');
  }
  if (from === 3) {
    await t.ev(`__p.placeAt(${OX - 18}, ${OZ + 37.8})`);
    await t.sleep(1500);
  }
  if (from <= 3) {
  // the leaves
  await walk([-20, 38.2], [-22.6, 37.4], [-25, 36.6]);
  await click(-26.35, 0.55, 35.0);
  await until(async () => (await v()).leaf === 0, 8);
  for (let i = 0; i < 9 && (await v()).leaf !== null; i++) {
    await click(-23.6, 3.8, 34.9);
    await t.sleep(900);
    if (i === 4) await shot('7-up');
  }
  ok(await until(async () => (await v()).loose.length === 3, 12), 'the yellow one is loose');
  await until(async () => (await v()).slip > 4.6, 6);
  await shot('7-last');
  await free();
  // back, and in
  await walk([-22.4, 37.6], [-19.6, 38.2], [-16.6, 37.2], [-14.2, 35.6], [-9.6, 35.2], [-4.6, 35.0], [-3, 31.4], [-4, 30.2]);
  }
  await t.sleep(600);
  await shot('8-free');
  await click(-5.88, 1.9, 28.9);
  ok(await until(async () => (await toy('kermisdeuren')).film > 14, 25), 'the bell, and the doors open');
  await shot('8-open');
  for (const s of [17, 17.8, 18.4, 18.9]) {
    await until(async () => {
      const { film } = await toy('kermisdeuren');
      return film > s || film < 0;
    }, 6);
    await shot(`8-sink${s}`);
  }
  ok(await until(async () => (await toy('kermis')).step === 'square', 15), 'she is in the white street');
  await t.sleep(900);
  await shot('9-in');
  for (const l of t.logs) if (/error|not a|undefined/i.test(l)) console.log('LOG', l.slice(0, 300));
}
