// Every spot of every place, on a phone lying down: where there is ground to walk on just south of her (towards us), it
// is in the picture, so a tap can take her there. Measured without the camera's rule (`noRoom`) and with it, and where
// the rule moves the camera, whether that puts something before her that was not there.
//   SETS=dorp,bos ROOD=0 node cdp.mjs tests/t-south.mjs      (no SETS: lists the places)
export default async function (t) {
  const fs = await import('node:fs');
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=${process.env.SET || process.env.SETS?.split(',')[0] || 'dorp'}`);
  for (let i = 0; i < 200 && !(await t.ev('!!(window.__p && __p.clock() > 1)')); i++) await t.sleep(300);
  const names = process.env.SETS?.split(',');
  if (!names) {
    console.log(await t.ev(`JSON.stringify(__p.dbg.sets().map(s => [s.name, s.floors.length, Math.round(s.box[2] - s.box[0]), Math.round(s.box[3] - s.box[1])]))`));
    return;
  }
  await t.ev(`(${setup})()`);
  // (AT='x,z;x,z': pictures of those spots, without the rule and with it)
  if (process.env.AT) {
    if (process.env.ROOMS) await t.ev(`Object.entries(${process.env.ROOMS}).forEach(([n, r]) => (__p.dbg.sets().find(s => s.name === n).room = r))`);
    fs.mkdirSync('tmp-shots', { recursive: true });
    for (const [i, at] of process.env.AT.split(';').entries())
      for (const off of [true, false]) {
        console.log(at, off ? 'without' : 'with   ', await t.ev(`__south.at(${at}, ${off})`));
        await t.shot(`tmp-shots/south-${i}-${off ? 'a' : 'b'}.png`);
      }
    return;
  }
  const step = +process.env.STEP || 1.5;
  for (const name of names) {
    const n = await t.ev(`__south.points(${JSON.stringify(name)}, ${step})`);
    let done = 0;
    while (done < n) done = await t.ev(`__south.run(${done}, ${done + 25})`);
    console.log(await t.ev(`__south.report(${JSON.stringify(name)})`));
  }
}
/** in the page */
async function setup() {
  const { THREE } = await import(new URL('kit.js', location.href).href);
  const ray = new THREE.Raycaster(), v = new THREE.Vector3();
  const frames = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  let pts = [], out = [];
  const look = async (x, z, off) => {
    __p.dbg.noRoom(off);
    __p.placeAt(x, z);
    __p.watch('cut');
    await frames();
    __p.watch('cut');
    await frames();
    const { camera } = __p.dbg, g = __p.dbg.girl(), h = __p.dbg.heightAt(g.x, g.z + 1.5);
    const way = h !== null && Math.abs(h - g.y) < 0.8;
    const low = way ? v.set(g.x, h, g.z + 1.5).project(camera).y : 0;
    const feet = v.set(g.x, g.y, g.z).project(camera).y;
    return { way, low, feet, cam: camera.position.clone(), shot: __p.shots().on, x: g.x, z: g.z, y: g.y };
  };
  // how much of her is behind something of the place she is on
  const hidden = m => {
    const { camera } = __p.dbg;
    let n = 0;
    for (const dx of [-0.2, 0, 0.2]) for (const y of [0.25, 0.65, 1.0]) {
      v.set(m.x + dx, m.y + y, m.z).sub(camera.position);
      ray.far = v.length() - 0.3;
      ray.set(camera.position, v.normalize());
      ray.camera = camera;
      const hit = ray.intersectObject(__p.dbg.set.root, true).some(q => {
        if (!q.object.isMesh || q.object.userData.walkIn) return false;
        for (let o = q.object; o; o = o.parent) if (!o.visible || o.userData.fig) return false;
        return [].concat(q.object.material).some(k => k.visible && k.opacity > 0.5);
      });
      if (hit) n++;
    }
    return n / 9;
  };
  window.__south = {
    async at(x, z, off) {
      await look(x, z, off);
      await new Promise(r => setTimeout(r, 700));
      const m = await look(x, z, off);
      return JSON.stringify({ shot: m.shot, set: __p.dbg.set.name, her: [+m.x.toFixed(1), +m.z.toFixed(1)], feet: +m.feet.toFixed(2), ground: +m.low.toFixed(2), way: m.way, hidden: hidden(m), cam: m.cam.toArray().map(c => +c.toFixed(1)) });
    },
    points(name, step) {
      const s = __p.dbg.sets().find(q => q.name === name);
      pts = [];
      out = [];
      for (let x = s.box[0] + 1.2; x < s.box[2] - 1; x += step)
        for (let z = s.box[1] + 1.2; z < s.box[3] - 1; z += step) {
          const h = __p.dbg.heightAt(x, z), k = __p.dbg.heightAt(x, z + 1.5);
          if (h !== null && k !== null && Math.abs(h - k) < 0.8) pts.push([x, z]);
        }
      return pts.length;
    },
    async run(from, to) {
      for (const [x, z] of pts.slice(from, to)) {
        const a = await look(x, z, true);
        if (!a.way) continue;
        const was = a.low < -0.93;
        const hidWas = hidden(a);
        const b = await look(x, z, false);
        const moved = b.cam.distanceTo(a.cam) > 0.15;
        const is = b.way && b.low < -0.93;
        const hid = moved ? hidden(b) : hidWas;
        out.push({ x: +x.toFixed(1), z: +z.toFixed(1), set: __p.dbg.set.name, shot: b.shot, was, is, moved, newHid: hid - hidWas > 0.3, low: +b.low.toFixed(2) });
      }
      return Math.min(to, pts.length);
    },
    report(name) {
      const by = f => {
        const m = {};
        for (const o of out.filter(f)) (m[o.shot] ||= []).push(o);
        return Object.entries(m).map(([k, l]) => `${k} ${l.length} (at ${l[0].x},${l[0].z}; feet/ground ${l[0].low})`).join('; ') || 'none';
      };
      __p.dbg.noRoom(false);
      return `${name}: ${out.length} spots\n  stuck without the rule: ${by(o => o.was)}\n  stuck with it: ${by(o => o.is)}\n  newly behind something: ${by(o => o.newHid)}`;
    }
  };
}
