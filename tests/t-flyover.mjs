// Flying over what stands higher than she flies (game/peaks.js): the meadow's mountain, and with SET=<island> the high things there. Every drawn frame, for each flight: how far her feet are over what is
// drawn right under them, how far the camera is over what is under it, whether something stands between the camera and her,
// how fast she goes up and down, and whether she keeps going. Then where she can come down on the rock, and whether she gets off again.
//   SET=kasteel ONLY=north,back,... SPEED=1 node cdp.mjs tests/t-flyover.mjs     strips tmp-shots/over-<way>.jpg
//   UP=1: a phone held upright. CLIP=1: the ways as one film, tests/tmp/film-over-<island>.webm (then sh tests/tools/film-sheet.sh over-<island>)
import fs from 'node:fs';
import { film } from './film.mjs';
const SET = process.env.SET || 'wei',
  // [the island's own 0, 0 in the world, more for its address]
  [OX, OZ, MORE = ''] = {
    wei: [44.15, 1.53],
    strand: [63.65, 33.53],
    bos: [2.04, -34.25],
    sneeuw: [8.04, -96.25],
    kasteel: [165.75, -0.57],
    regenboog: [155.05, 53.53, '&step=done']
  }[SET];
// [name, take off at, then fly to ...]
const ALL = {
  wei: {
  north: [[57.6, 0.4], [57.6, -30]],
  back: [null, [58.6, 2]],
  gorge: [null, [36, -8], [64, -8]],
  along: [null, [66, -4.6], [50, -5.2], [60, -13], [66, -17], [57, -17]],
  wall: [[56.9, -10.0], [57.4, -24]],
  turn: [[45.4, 0.3], [45.4, -6], [49, 5], [49, -8], [54, 3]]
  },
  strand: { tower: [[8, 2], [13.8, -4.6], [13.8, -16], [15, 4]] },
  bos: { oak: [[20, -3], [29.2, -4.7], [29.2, -14], [29, 4]], under: [[30.2, -3.2], [30.2, 6]] },
  sneeuw: { tree: [[0, 5], [0, -1.3], [0, -10], [-8.4, -8.4], [2, 5]] },
  kasteel: { keep: [[2, 12], [2, -31], [2, -44], [-9, -26], [15.6, -27], [26, -20], [4, 4]] },
  regenboog: {
    street: [[-16, 12], [-10, 14], [4, 14], [15, 14], [-3, 7], [-19, 6.7], [-41.6, 5], [-31, 5], [-3, 28], [-3, 18]],
    coaster: [[-22, 3], [-20, -45], [20, -46], [18, 4]],
    // (off from inside the big tent, and from inside the barn)
    tent: [[-41.6, 8.2], [-41.6, 14]],
    barn: [[13, 12.5], [13, 20]]
  }
},
  WAYS = ALL[SET];
export default async function (t) {
  const only = (process.env.ONLY || Object.keys(WAYS).join()).split(','),
    ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    until = async (e, s) => {
      for (let i = 0; i < s * 10; i++) {
        if (await t.ev(e)) return true;
        await t.sleep(100);
      }
      return false;
    };
  await t.send('Emulation.setDeviceMetricsOverride', { ...(process.env.UP ? { width: 390, height: 760 } : { width: 750, height: 313 }), deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE}/game/?set=${SET}&test${MORE}`);
  await until('!!window.__p', 30);
  await t.sleep(2500);
  await t.ev(`(__p.hatched(), __p.gear({ wings: true, bell: true }), true)`);
  await t.ev(`(async () => {
    const { THREE } = await import(new URL('kit.js', location.href).href), { scene, camera, figures } = __p.dbg;
    const ray = new THREE.Raycaster(), down = new THREE.Vector3(0, -1, 0), v = new THREE.Vector3(), w = new THREE.Vector3();
    // the island's rock and planting that stands still; not figures, not what floats in the sky
    const things = [];
    scene.getObjectByName('${SET}').traverse(o => {
      if (!o.isMesh || o.isInstancedMesh || !o.visible || o.userData.fig) return;
      for (let q = o; q; q = q.parent) if (!q.visible || (q.userData.live && '${SET}' !== 'regenboog')) return;
      const b = new THREE.Box3().setFromObject(o);
      if (${SET === 'wei' ? `b.max.y > 1.5 && b.max.x > ${OX + 36} && b.min.y < 11` : `b.max.y > 3.4 && b.min.y < 12 && o.name !== 'sea' && !(o.material.transparent && o.material.opacity < 0.6)`}) things.push(o);
    });
    const top = (x, z) => { ray.set(v.set(x, 60, z), down); ray.far = 80; const h = ray.intersectObjects(things, false)[0]; return h ? h.point.y : 0; };
    window.__over = null;
    let last = null;
    const step = () => {
      requestAnimationFrame(step);
      const L = window.__over;
      if (!L) return (last = null);
      const i = __p.info(), c = __p.clock(), alt = __p.ride().alt, girl = __p.dbg.girl();
      const [x, z] = i.girl, y = (girl.y || 0) + alt, p = camera.position;
      if (last && c === last.c) return;
      const s = __p.screenOf(x, y + 0.9, z), r = { c, x: x - ${OX}, z: z - ${OZ}, y, alt, over: y - top(x, z), cam: p.y - top(p.x, p.z), sx: s && s[0], sy: s && s[1] };
      w.set(x, y + 0.9, z).sub(p); ray.far = w.length() - 0.8; ray.set(p, w.normalize()); r.hid = ray.intersectObjects(things, false).length > 0;
      if (last) { const d = c - last.c; r.v = Math.hypot(r.x - last.x, r.z - last.z) / d; r.up = (y - last.y) / d; }
      L.push(r); last = r;
    };
    requestAnimationFrame(step);
    return things.length;
  })()`);
  const info = await t.ev(`JSON.stringify(__p.info())`);
  console.log('     ' + info.slice(0, 400));
  const clip = process.env.CLIP;
  if (clip)
    await t.ev(`(() => { const c = document.querySelector('canvas'), r = (window.__rec = new MediaRecorder(c.captureStream(25), { mimeType: 'video/webm', videoBitsPerSecond: 5e6 })), b = (window.__bits = []); r.ondataavailable = e => b.push(e.data); r.start(500); return true; })()`);
  // on each little cap: down among the coins, off the unicorn, on again, and away
  if (only.includes('caps'))
    for (const [n, x, z, h] of [
      ['west', 41.0, -6.4, 5.0],
      ['tree', 45.5, -7.0, 6.6],
      ['high', 52.6, -7.4, 7.0],
      ['south', 45.9, 3.1, 5.5]
    ]) {
      if (!(await t.ev('__p.ride().on'))) await t.ev('__p.mount()');
      if (!(await t.ev('__p.ride().fly'))) await t.ev('__p.fly()');
      const coins = () => t.ev(`__p.fallen().filter(o => o.kind === 'munt').length`),
        was = await coins();
      for (let i = 0; i < 90 && !(await t.ev(`(__p.flyTo(${x + OX}, ${z + OZ}), Math.hypot(__p.info().girl[0] - ${x + OX}, __p.info().girl[1] - ${z + OZ}) < 0.15)`)); i++) await t.sleep(150);
      await t.sleep(1200);
      ok((await coins()) === was, `${n}: no coin taken from the air (${was} lie there)`);
      await t.shot(`tmp-shots/cap-${n}-air.png`);
      await t.ev('__p.fly()');
      const down = await until('!__p.ride().fly', 12);
      await t.sleep(1800);
      const y = await t.ev('__p.dbg.girl().y');
      ok(down && Math.abs(y - h) < 0.1, `${n}: she stands on the cap (${y.toFixed(2)}), coins left ${await coins()}, shot ${await t.ev('__p.info().shot')}`);
      await t.shot(`tmp-shots/cap-${n}-down.png`);
      await t.ev('__p.mount()');
      await t.sleep(900);
      const u = await t.ev('__p.dbg.heightAt(...__p.info().uni)');
      console.log(`     off the unicorn: it stands at ${u}`);
      // (a tap beside her, at the mountain's side of the picture: she stays up here, whole)
      await t.click(690, 120);
      await t.sleep(1500);
      const y2 = await t.ev('__p.dbg.girl().y');
      ok(Math.abs(y2 - h) < 0.1 && !(await t.ev('__p.info().playing')), `${n}: a tap to the side leaves her on the cap (${y2.toFixed(2)})`);
      await t.ev('__p.mount()');
      await t.sleep(700);
      const uy = await t.ev(`__p.dbg.figures.find(f => f.name === 'unicorn').y`);
      ok(Math.abs(uy - h) < 0.1, `${n}: on again at the edge, the unicorn on the cap too (${uy.toFixed(2)})`);
      await t.ev('__p.fly()');
      ok(await until('__p.ride().alt > 2', 6), `${n}: and off again`);
    }
  for (const n of only) {
    if (!WAYS[n]) continue;
    const [from, ...to] = WAYS[n];
    if (from) {
      if (await t.ev('__p.ride().fly')) {
        await t.ev('__p.fly()');
        await until('!__p.ride().fly', 15);
      }
      await t.ev(`(__p.watch('excuse', 3), __p.placeAt(${from[0] + OX}, ${from[1] + OZ}), true)`);
      await t.sleep(3500);
      if (!(await t.ev('__p.ride().on'))) await t.ev('__p.mount()');
      await t.sleep(700);
    }
    await t.ev('(window.__over = [], true)');
    const reel = clip ? null : await film(t, { every: 0.45, n: 24, cols: 6, ...(process.env.UP ? { crop: [0, 0, 390, 760], scale: 0.4 } : { crop: [150, 0, 450, 313], scale: 0.62 }), info: '__p.ride().alt.toFixed(1)' });
    if (from) await t.ev('__p.fly()');
    for (const [x, z] of to) {
      // (told again and again, as a finger held down)
      for (let i = 0; i < 90; i++) {
        await t.ev(`(__p.flyTo(${x + OX}, ${z + OZ}), true)`);
        if (await t.ev(`Math.hypot(__p.info().girl[0] - ${x + OX}, __p.info().girl[1] - ${z + OZ}) < 0.4`)) break;
        await t.sleep(150);
      }
    }
    const L = JSON.parse(await t.ev('JSON.stringify(window.__over)'));
    await t.ev('(window.__over = null, true)');
    if (reel) await reel.save(`tmp-shots/over-${n}.jpg`);
    const min = (k, f = () => true) => L.filter(f).reduce((a, r) => (r[k] < a[k] ? r : a), { [k]: 1e9 }),
      up = L.filter(r => r.alt > 0.6),
      at = r => (r.x === undefined ? 'nowhere' : `${r.x.toFixed(1)}, ${r.z.toFixed(1)} (feet ${r.y.toFixed(1)})`),
      low = min('over', r => r.alt > 1.2),
      cam = min('cam', r => r.alt > 1.2),
      hid = up.filter(r => r.hid),
      vs = up.map(r => r.up || 0),
      kink = up.reduce((a, r, i) => (i && Math.abs((r.up - up[i - 1].up) / (r.c - up[i - 1].c)) > a[0] ? [Math.abs((r.up - up[i - 1].up) / (r.c - up[i - 1].c)), r] : a), [0, {}]),
      off = up.filter(r => r.sx < 60 || r.sx > (process.env.UP ? 330 : 690) || r.sy < 25 || r.sy > (process.env.UP ? 720 : 290));
    ok(low.over > 0.7, `${n}: ${L.length} frames, never nearer to what is under her than ${low.over.toFixed(2)} at ${at(low)}`);
    ok(cam.cam > 0.5, `${n}: the camera at least ${cam.cam.toFixed(2)} over what is under it, she at ${at(cam)}`);
    ok(!hid.length, `${n}: hidden behind the rock in ${hid.length} frames` + (hid[0] ? `, first at ${at(hid[0])}` : ''));
    ok(!off.length, `${n}: near the picture's edge in ${off.length} frames` + (off[0] ? `, first at ${at(off[0])} ${off[0].sx.toFixed(0)},${off[0].sy.toFixed(0)}` : ''));
    console.log(`     up ${Math.max(...vs).toFixed(1)} and down ${(-Math.min(...vs)).toFixed(1)} a second at most, highest ${Math.max(...L.map(r => r.y)).toFixed(1)}, slowest along the way ${Math.min(...up.slice(20, -20).map(r => r.v)).toFixed(1)}, sharpest change ${kink[0].toFixed(0)} at ${at(kink[1])}`);
  }
  if (clip) {
    const b64 = await t.ev(`new Promise(res => { __rec.onstop = () => { const f = new FileReader(); f.onload = () => res(f.result.split(',')[1]); f.readAsDataURL(new Blob(__bits)); }; __rec.stop(); })`);
    fs.mkdirSync('tests/tmp', { recursive: true });
    fs.writeFileSync(`tests/tmp/film-over-${SET}.webm`, Buffer.from(b64, 'base64'));
  }
}
