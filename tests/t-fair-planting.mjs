// The planting round the garden's rides: pictures from every ride, whether anything of it hides her where she can walk, and getting on
// the swing ride, the wheel and the cups with it standing there. ONLY=looks,white,hides,solid,on,rails; RIDE=swings only that one (node cdp.mjs tests/t-fair-planting.mjs)
const W = 750,
  H = 313,
  O = [155.05, 53.53];
export default async t => {
  const js = async e => JSON.parse(await t.ev(`JSON.stringify(${e})`)),
    only = (process.env.ONLY || 'looks,hides,on').split(',');
  let bad = 0;
  const ok = (c, s) => {
      if (!c) bad++;
      console.log((c ? 'ok   ' : 'FAIL ') + s);
      return c;
    },
    shot = n => t.shot('tmp-shots/plant-' + n + '.png'),
    until = async (f, secs) => {
      for (let i = 0; i < secs * 4; i++) {
        if (await f()) return true;
        await t.sleep(250);
      }
      return false;
    },
    stand = async (x, z, ms = 1800) => {
      await t.ev(`__p.placeAt(${O[0] + x}, ${O[1] + z})`);
      await t.sleep(ms);
    };
  await t.send('Emulation.setDeviceMetricsOverride', {
    width: W,
    height: H,
    deviceScaleFactor: +(process.env.DPR || 1),
    mobile: true
  });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  for (let i = 0; i < 80 && !(await t.ev('!!(window.__p && __p.info)').catch(() => false)); i++) await t.sleep(250);
  await t.sleep(1500);
  const white = only.includes('white');
  await t.ev(
    `__p.story('${white ? 'The fair: through the great doors, all white' : 'The fair: the star is hers, the sea is open'}')`
  );
  await t.sleep(3000);
  if (only.includes('looks') || white)
    for (const [n, x, z] of [
      ['swings', -30.2, 9.6],
      ['wheel', -20.4, 12.2],
      ['cups', -41.4, 10.0],
      ['way', -30.5, 16.6],
      ['way-west', -39.5, 17.2]
    ]) {
      await stand(x, z);
      await shot((white ? 'white-' : '') + n);
    }
  if (only.includes('hides')) {
    // every two steps over the garden: how much of her (nine spots on her card) is behind a plant, from where the camera then is
    await t.ev(`import(new URL('kit.js', location.href).href).then(({ THREE }) => (window.behind = () => {
      const { camera, scene } = __p.dbg, girl = __p.dbg.girl(), ray = new THREE.Raycaster(), on = [], C = new THREE.Vector3(), P = new THREE.Vector3();
      let top = girl.g; while (top.parent) top = top.parent;
      top.traverse(o => o.name === 'planten' && o.visible && o.traverse(m => m.isMesh && m.parent.name === 'baked' && m.parent.parent.visible && on.push(m)));
      camera.getWorldPosition(C);
      let n = 0;
      for (const u of [-0.22, 0, 0.22]) for (const y of [0.3, 0.7, 1.1]) {
        P.set(girl.x + u, girl.y + y, girl.z);
        const d = P.distanceTo(C);
        ray.set(C, P.sub(C).normalize());
        ray.far = d - 0.1;
        if (ray.intersectObjects(on, false).length) n++;
      }
      return { n, meshes: on.length, at: [girl.x, girl.z] };
    }))`);
    await t.sleep(400);
    const rows = [];
    for (let z = 1; z <= 15; z += 2) {
      let row = String(z).padStart(3) + ' ';
      for (let x = -47; x <= -23; x += 1.5) {
        await stand(x, z, 330);
        const b = await js('window.behind()'),
          off = Math.hypot(b.at[0] - O[0] - x, b.at[1] - O[1] - z) > 0.5;
        row += off ? '  .' : String(b.n).padStart(3);
      }
      rows.push(row);
    }
    console.log('how many of nine spots on her are behind a plant (x -47 .. -23, z down)\n' + rows.join('\n'));
  }
  if (only.includes('solid'))
    // (from two steps south of it straight on north, by the arrow key; her unicorn is put down north of her, so not nearer or it stands in the thing)
    for (const [n, x, z, stops] of [
      ['a blossom tree', -26, 1.2, true],
      ['the willow', -23.9, 10.4, true],
      ['a poplar', -25.1, 13, true],
      ['a tub', -38.8, 9.7, true],
      ['the tent', -44.9, 1.8, true],
      ['the lamp', -22.6, 15.3, true],
      ['the flowers', -25.4, 2, false]
    ]) {
      await stand(x, z + 2.4, 900);
      for (const type of ['keyDown', 'keyUp']) {
        await t.send('Input.dispatchKeyEvent', { type, key: 'ArrowUp', code: 'ArrowUp', windowsVirtualKeyCode: 38 });
        await t.sleep(type === 'keyDown' ? 1700 : 100);
      }
      const { girl } = await js('__p.info()'),
        [dx, dz] = [girl[0] - O[0] - x, girl[1] - O[1] - z],
        through = dz < 0 && Math.abs(dx) < 0.15;
      // (stopped before it, or led round it)
      ok(
        through !== stops,
        `${n} ${stops ? 'stops her' : 'lets her through'} (she is at ${dx.toFixed(2)}, ${dz.toFixed(2)} from it)`
      );
    }
  if (only.includes('on'))
    for (const [n, toy, x, z, tx, y, tz, secs] of [
      ['swings', 'zweefmolen', -31, 9.4, -31, 3.7, 6, 25],
      ['wheel', 'kermisrad', -19.4, 11.8, -19.4, 3.2, 7, 85],
      ['cups', 'kopjes', -41.6, 10.0, -41.6, 0.6, 7, 50]
    ].filter(([n]) => !process.env.RIDE || process.env.RIDE === n)) {
      await stand(x, z);
      const s = await js(`__p.screenOf(${O[0] + tx}, ${y}, ${O[1] + tz})`),
        on = async () =>
          (await js(`__p.dbg.set && __p.info().playing || null`)) || (await js(`__p.toy('${toy}')`)).riding;
      await t.click(...s);
      ok(await until(on, 12), `${n}: a tap from the end of the path, and she gets on (${s.map(Math.round)})`);
      await t.sleep(3500);
      await shot('on-' + n);
      for (let i = 0; i < 5; i++) {
        await t.click(90, 250);
        await t.sleep(500);
      }
      await t.sleep(900);
      await shot('fast-' + n);
      console.log(
        '     ',
        JSON.stringify(await js(`__p.toy('${toy}')`)),
        JSON.stringify(await js(`__p.toy('planten')`))
      );
      ok(await until(async () => !(await on()), secs), `${n}: and off again by herself`);
    }
  if (only.includes('rails')) {
    // the ordinary cart, once round: what stands before her at the back is out of the picture there, and nowhere else
    await stand(-43.6, 16.4);
    const s = await js(`__p.screenOf(${O[0] - 46}, 1.0, ${O[1] + 14})`),
      z = async () => (await js('__p.info()')).girl.map((v, i) => +(v - (O[i] ?? 0)).toFixed(1));
    await t.click(...s);
    let gone = 0,
      wrong = 0,
      far = 0;
    for (let i = 0, n = 0; i < 110; i++) {
      const at = await z(),
        shown = await js(`__p.toy('planten')`),
        there = [0, 1, 2].map(k => shown[k]);
      far = Math.max(far, at[0]);
      if (at[1] < 0 && there.every(v => !v)) gone++;
      if (at[1] > 1.5 && there.some(v => !v)) wrong++;
      if (at[1] < 0 && at[0] < -14 && i % 3 === 0 && n < 8) await shot('rails-' + n++);
      if (far > 0 && at[0] < -42 && at[1] > 13) break;
      await t.sleep(400);
    }
    ok(far > 0, `round the fair by cart (as far east as ${far})`);
    ok(gone > 0 && !wrong, `out of the picture at the back (${gone} looks), there everywhere else (${wrong} wrong)`);
  }
  console.log(bad ? bad + ' FAILED' : 'all well');
};
