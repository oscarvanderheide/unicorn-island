// Weather (Oscar, 2026-12-04: rain "doesnt really need to be a third sky mode that we can always choose because it serves
// no story purpose. its more like a nice gimmick"; the shape below is Claude's, and he said "do 1 to 3"):
//   the sky button is day and evening again; rain is not chosen, it comes;
//   now and then, when she comes onto an island by day (one visit in six or so, never two in a row), after a little while
//   a shower starts by itself: about two minutes of rain, then the rainbow, and the puddles dry slowly (rain.js);
//   and now and then (one visit in five or so) a little grey paper cloud hangs low on its thread and drifts after her
//   over the island. A tap and it shivers and lets the rain go: the girls' own way to make puddles when they want them.
//   It stays over her while it rains, and is pulled up out of sight after, or when she leaves the island. Left alone it
//   drifts off after 15 to 20 seconds, and none comes again for three minutes: there is not always a cloud overhead.
// Never in the evening, never in a film, only on the islands that have puddles (not the moon, the sea's floor, indoors).
import { THREE, card, paper, whiteEdge } from './kit.js';
import { PUDDLES } from './rain.js';

const SHOWER = 120; // (seconds of rain)
const REST = 180; // (seconds after a little cloud has gone before another may come)
const AWAY = 6; // (seconds it takes to drift off)
const V = new THREE.Vector3();
let auto = typeof location === 'undefined' || !/[?&]test\b/.test(location.search);
/** a cloud's outline, `k` wide about 1.3: the edge of three round tops and a rounded bottom, seen from its middle */
function puff(k) {
  const blobs = [
      [-0.38, 0.0, 0.27],
      [0.02, 0.12, 0.36],
      [0.4, 0.0, 0.25]
    ],
    inside = (x, y) =>
      blobs.some(([cx, cy, r]) => (x - cx) ** 2 + (y - cy) ** 2 < r * r) ||
      (Math.abs(x) < 0.5 && y < 0.05 && y > -0.2 - 0.06 * Math.cos((x / 0.5) * 1.57) + 0.06 * (x / 0.5) ** 6),
    pts = [];
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    let r = 0;
    while (r < 1 && inside(Math.cos(a) * (r + 0.01), 0.02 + Math.sin(a) * (r + 0.01))) r += 0.01;
    pts.push([Math.cos(a) * r * k, (0.02 + Math.sin(a) * r) * k]);
  }
  return pts;
}

/** (for tests) weather by itself on or off; off in a test page, so nothing rains in the middle of a test */
export const weatherAuto = on => (auto = on);

/**
 * W: { scene, girl(), camera, set() the set she stands on, eve() the evening's target (0 or 1), busy() a film or the
 *      air, raining() 0..1, flies() her unicorn has its wings, start() rain on, stop(bow) rain off (with a rainbow), tapTarget(obj, fn), sfx, heightAt }
 */
export function weather(W) {
  let here = null,
    lastWet = false,
    showerT = 0, // (seconds of rain left; 0: no shower of the weather's own)
    waitRain = -1, // (seconds until the shower of this visit; -1: none coming)
    waitCloud = -1, // (seconds until the little cloud comes down; -1: none coming)
    wob = 0,
    rest = 0; // (seconds till a little cloud may come again)

  // the little cloud: a puffy grey paper cloud on a thread (three round tops on a rounded bottom), with a paler one
  // glued on its face a little up and left, as the light falls on it
  const cloud = new THREE.Group(),
    body = new THREE.Group();
  {
    const c = card(puff(1), 0.06, paper('#8e99a6'), whiteEdge);
    const b = card(puff(0.62), 0.03, paper('#aab4bf'));
    b.position.set(-0.1, 0.1, 0.05);
    c.castShadow = b.castShadow = false;
    const thread = new THREE.Mesh(
      new THREE.CylinderGeometry(0.01, 0.01, 20, 4),
      new THREE.MeshStandardMaterial({ color: '#efe8dc', roughness: 1 })
    );
    thread.position.y = 10.4;
    body.add(c, b);
    body.position.y = 0.15;
    cloud.add(body, thread);
  }
  cloud.visible = false;
  W.scene.add(cloud);
  // (k: how far down its thread it is let, 0..1; stay: seconds it still hangs about untapped; go: how far it has drifted off, 0..1)
  const C = { on: false, k: 0, stay: 0, go: 0, x: 0, z: 0, y: 0 };
  function come() {
    C.on = true;
    C.stay = 15 + Math.random() * 5;
    C.go = 0;
  }
  /** gone at once, without a move: she is somewhere else */
  function gone() {
    C.on = cloud.visible = false;
    C.k = C.go = 0;
  }
  W.tapTarget(body, () => tapCloud());

  const out = s => !!s && !!PUDDLES[s.name];
  const may = () => out(W.set()) && !W.eve() && !W.busy();

  function startShower(len = SHOWER) {
    if (showerT > 0) return;
    showerT = len;
    lastWet = true;
    W.start();
  }
  function tapCloud() {
    wob = 1;
    // (tapped on its way off, it comes back and rains)
    C.stay = Math.max(C.stay, 1);
    W.sfx.rustle();
    if (showerT <= 0 && !W.eve()) startShower();
  }
  /** she came onto island `s` (by day or not): throw the dice for this visit */
  function arrive(s) {
    waitRain = waitCloud = -1;
    // (none until her unicorn flies: Oscar, 2026-12-21, rain on her first step out of the house was not nice; with flying
    // the world opens for exploring and finding secrets, and rain belongs to that)
    if (!auto || !out(s) || !W.flies()) return;
    const wet = lastWet;
    lastWet = false;
    if (showerT > 0) return;
    if (!wet && Math.random() < 1 / 6) waitRain = 15 + Math.random() * 30;
    else if (rest <= 0 && Math.random() < 1 / 5) waitCloud = 6 + Math.random() * 12;
  }

  return {
    get shower() {
      return showerT;
    },
    get cloud() {
      return { on: C.on, k: C.k, x: C.x, y: C.y, z: C.z, shown: cloud.visible };
    },
    /** (for tests) a shower now (of `len` seconds) / the little cloud now / nothing */
    rainNow(len) {
      startShower(len);
    },
    /** (for tests) the middle of the little cloud, in the world */
    at: () => body.getWorldPosition(new THREE.Vector3()),
    cloudNow() {
      come();
      C.k = 0;
    },
    clear() {
      waitRain = waitCloud = -1;
      C.on = false;
      if (showerT > 0) {
        showerT = 0;
        W.stop(false);
      }
    },
    tap: () => tapCloud(),
    step(dt) {
      const s = W.set();
      if (s !== here) {
        const was = here && here.name;
        here = s;
        if (s && s.name !== was) {
          // (the little cloud does not come along, except while it is raining on another island)
          if (!out(s) || showerT <= 0) gone();
          arrive(s);
        }
      }
      // a shower of this visit, or the little cloud, when the time comes (and it is day, and no film plays)
      if (waitRain >= 0 && (waitRain -= dt) < 0) {
        if (may()) startShower();
        else waitRain = 5;
      }
      if (waitCloud >= 0 && (waitCloud -= dt) < 0) {
        if (may() && !(W.raining() > 0.05)) come();
        else waitCloud = 5;
      }
      // the shower ends by itself, with a rainbow; the evening ends it without one (paper.js: night stops the rain)
      if (showerT > 0) {
        showerT -= dt;
        if (W.eve()) showerT = 0;
        else if (showerT <= 0) {
          showerT = 0;
          W.stop(true);
          C.on = false;
        }
      }
      if (W.eve()) C.on = false;
      // nobody taps it: after a while it drifts off; a tap on the way brings it back
      if (showerT > 0) C.go = Math.max(0, C.go - dt / 2);
      else if (C.on && (C.stay -= dt) < 0 && (C.go += dt / AWAY) >= 1) gone();
      const leaving = C.go > 0 && showerT <= 0;
      // the little cloud: let down near her, drifting after her a little behind and above (as the camera sees it)
      const g = W.girl(),
        cam = W.camera.position;
      let dx = g.x - cam.x,
        dz = g.z - cam.z;
      const d = Math.hypot(dx, dz) || 1;
      dx /= d;
      dz /= d;
      // (beside her, to the left as the camera sees it, so it is not over the buttons at the top right; and as low as it has to be
      // to stay in the picture: a phone lying down sees little above her head)
      const ground = (g.y || 0) - (g.lift || 0),
        tx = g.x + dz * 0.75,
        tz = g.z - dx * 0.75,
        low = ground + (g.H || 1) + 0.35;
      let ty = ground + (g.H || 1) + 1.1;
      for (let i = 0; i < 6 && ty > low; i++) {
        V.set(tx, ty + 0.45, tz).project(W.camera);
        if (V.y < 0.86) break;
        ty = Math.max(low, ty - 0.15);
      }
      if (!cloud.visible && C.on) {
        C.x = tx;
        C.z = tz;
        C.y = ty;
      }
      const f = Math.min(1, dt * 0.5);
      // (on its way off it stops following her)
      if (!leaving) {
        C.x += (tx - C.x) * f;
        C.z += (tz - C.z) * f;
        C.y += (ty - C.y) * Math.min(1, dt * 0.8);
      }
      C.k += ((C.on ? 1 : 0) - C.k) * Math.min(1, dt * (C.on ? 0.7 : 1.1));
      cloud.visible = C.k > 0.01;
      if (cloud.visible) {
        rest = REST;
        const t = performance.now() / 1000;
        wob = Math.max(0, wob - dt * 1.4);
        // off to the left as the camera sees it, slowly at first, smaller, and up out of the picture at the end
        const e = C.go * C.go * (3 - 2 * C.go);
        cloud.position.set(C.x + dz * 5 * e, C.y + (1 - C.k) * 9 + 3 * e * e + Math.sin(t * 0.9) * 0.08, C.z - dx * 5 * e);
        cloud.scale.setScalar(1 - 0.7 * e);
        // it faces the camera, as every card does, and shivers when tapped
        cloud.rotation.y = Math.atan2(cam.x - C.x, cam.z - C.z);
        cloud.rotation.z = Math.sin(t * 18) * 0.12 * wob + Math.sin(t * 0.7) * 0.03;
      } else rest = Math.max(0, rest - dt);
    }
  };
}
