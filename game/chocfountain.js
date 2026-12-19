// A chocolate fountain at the east end of the candy town's market row (Oscar, 2026-12-19, picked from Claude's list instead
// of a candyfloss machine: "Chocolate fountain"). Three cream dishes on a pink wafer stand, chocolate running over each edge
// in a sheet; a cup of marshmallows on sticks on the stand. A tap and she takes a marshmallow, dips it in the chocolate,
// eats it, and walks off with a chocolate moustache for a while.
import { THREE, paper } from './kit.js';
import { run } from './sister.js';

const CHOC = '#6b3b2a',
  CHOC2 = '#7d4834';

/** a brown moustache, drawn once */
let mtex = null;
function moustache() {
  if (mtex) return mtex;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = CHOC;
  for (const s of [-1, 1]) {
    g.beginPath();
    g.moveTo(64, 26);
    g.bezierCurveTo(64 + s * 18, 6, 64 + s * 52, 10, 64 + s * 58, 34);
    g.bezierCurveTo(64 + s * 46, 28, 64 + s * 30, 50, 64, 38);
    g.closePath();
    g.fill();
  }
  // (a drip of chocolate from one side)
  g.beginPath();
  g.ellipse(84, 46, 5, 8, 0, 0, Math.PI * 2);
  g.fill();
  mtex = new THREE.CanvasTexture(c);
  mtex.colorSpace = THREE.SRGBColorSpace;
  return mtex;
}

/** at (x, z), the set's measure, on ground of height y; she stands at its west side to dip */
export function chocolateFountain(S, x, z, y = 0, o = {}) {
  const { girl, sfx, root } = S,
    [ox, oz] = S.at([0, 0]),
    wx = x + ox,
    wz = z + oz;
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.userData.live = true;
  root.add(g);
  const cyl = (rt, rb, h, col, py, open = false, side) => {
    const m = new THREE.Mesh(
      new THREE.CylinderGeometry(rt, rb, h, 24, 1, open),
      paper(col, side ? { side: THREE.DoubleSide } : {})
    );
    m.position.y = py;
    m.castShadow = true;
    g.add(m);
    return m;
  };
  // the stand: a pink wafer drum, its grid scored round it
  cyl(0.46, 0.5, 0.52, '#f4a6c4', 0.26);
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2,
      m = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.5, 0.02), paper('#e58fb1'));
    m.position.set(Math.cos(a) * 0.485, 0.26, Math.sin(a) * 0.485);
    m.rotation.y = -a;
    g.add(m);
  }
  // the bowl at the foot, a pool of chocolate in it
  cyl(0.5, 0.36, 0.14, '#fbf5ea', 0.59);
  cyl(0.47, 0.47, 0.02, CHOC, 0.655);
  // the column and three dishes up it, smaller each, chocolate over the top of each and a sheet of it running off its edge
  cyl(0.045, 0.045, 0.85, '#fbf5ea', 1.05);
  const sheets = [];
  for (const [r, py] of [
    [0.36, 0.92],
    [0.25, 1.16],
    [0.15, 1.36]
  ]) {
    cyl(r, r * 0.55, 0.06, '#fbf5ea', py);
    cyl(r * 0.96, r * 0.96, 0.012, CHOC, py + 0.035);
    const drop = py - (sheets.length ? [0.92, 1.16][sheets.length - 1] + 0.03 : 0.66);
    const sh = cyl(r * 1.01, r * 1.05, drop, CHOC2, py - drop / 2 + 0.02, true, true);
    sheets.push(sh);
  }
  // the crown: a chocolate drop on top
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), paper(CHOC));
  crown.position.y = 1.47;
  crown.scale.y = 1.3;
  g.add(crown);
  // a cup of marshmallows on sticks on the stand's rim, on her side
  const cup = cyl(0.07, 0.06, 0.12, '#9ed9cf', 0.58);
  cup.position.set(-0.38, 0.58, 0.26);
  const stick = (len = 0.32) => {
    const s = new THREE.Group();
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, len, 6), paper('#e8d2a8'));
    st.position.y = len / 2;
    s.add(st);
    const mm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.07, 14), paper('#fff7f0'));
    mm.position.y = len;
    s.add(mm);
    const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 14), paper(CHOC));
    coat.position.y = len + 0.012;
    coat.visible = false;
    s.add(coat);
    s.userData.coat = coat;
    s.userData.mm = mm;
    return s;
  };
  for (const [dx, dz, a] of [
    [-0.02, 0, 0.15],
    [0.02, 0.02, -0.2],
    [0, -0.02, 0.05]
  ]) {
    const s = stick(0.24);
    s.position.set(-0.38 + dx, 0.6, 0.26 + dz);
    s.rotation.z = a;
    g.add(s);
  }
  S.solid({ x, z, r: 0.55 });

  // the one she holds: in the set's root, so it can go from her hand to the chocolate and to her mouth
  const held = stick(0.34);
  held.visible = false;
  // (both move: the set bakes what stands still into one)
  held.traverse(m => (m.userData.live = true));
  root.add(held);
  const mou = new THREE.Sprite(new THREE.SpriteMaterial({ map: moustache(), transparent: true }));
  mou.scale.set(0.15, 0.075, 1);
  mou.visible = false;
  mou.userData.live = true;
  mou.renderOrder = 5;
  root.add(mou);

  const STAND = [wx - 0.95, wz + 0.25];
  let t = -1,
    dips = 0,
    tash = 0;
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = k => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
  // where the marshmallow is: in her hand, in the chocolate, at her mouth (world, then into the root's measure)
  const hand = () => [girl.x + 0.2, (girl.y || 0) + 0.55, girl.z + 0.06];
  const dipAt = () => [wx - 0.42, y + 0.86, wz + 0.04];
  const mouth = () => [girl.x + 0.04, (girl.y || 0) + 0.665, girl.z + 0.12];
  const putHeld = ([px, py, pz], tilt) => {
    held.position.set(px - ox, py - 0.34, pz - oz);
    held.rotation.z = tilt;
  };
  // (her baby steps aside to watch, behind her and to the west: it stood on her)
  const ASIDE = [wx - 1.85, wz - 0.25];
  const toy = {
    cinema: false,
    look: [wx - 0.55, wz + 0.2],
    shot: { span: 4.2, fx: 1, fz: 1 },
    step(dt) {
      t += dt;
      const u = S.uni && !S.uni.away ? S.uni : null;
      if (u) {
        u.busy = true;
        if (run(u, ASIDE[0], ASIDE[1], dt, 2.2)) {
          u.walking = false;
          u.face = 1;
        }
      }
      girl.x = STAND[0];
      girl.z = STAND[1];
      girl.walking = false;
      girl.face = 1;
      girl.view = 'side';
      girl.poseName = t < 3.4 ? 'hold' : null;
      held.visible = t > 0.25 && t < 3.3;
      if (t < 0.6) putHeld(hand(), 0);
      else if (t < 1.3) {
        const k = ease((t - 0.6) / 0.7),
          a = hand(),
          b = dipAt();
        putHeld(
          [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + Math.sin(k * Math.PI) * 0.15, lerp(a[2], b[2], k)],
          -0.9 * k
        );
      } else if (t < 1.9) {
        // in the chocolate a moment, turning it round
        const b = dipAt();
        putHeld([b[0] + Math.sin((t - 1.3) * 12) * 0.02, b[1], b[2]], -0.9);
        if (t - dt < 1.4 && t >= 1.4) {
          held.userData.coat.visible = true;
          sfx.splash ? sfx.splash() : sfx.hop();
        }
      } else if (t < 2.5) {
        const k = ease((t - 1.9) / 0.6),
          a = dipAt(),
          b = mouth();
        girl.view = 'front';
        putHeld(
          [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + Math.sin(k * Math.PI) * 0.12, lerp(a[2], b[2], k)],
          -0.9 * (1 - k) + 0.6 * k
        );
      } else if (t < 3.3) {
        girl.view = 'front';
        putHeld(mouth(), 0.6);
        // two bites
        const k = (t - 2.5) / 0.8;
        held.userData.mm.scale.y = held.userData.coat.scale.y = Math.max(0.05, 1 - Math.floor(k * 2 + 0.5) * 0.45);
        if ((t - dt < 2.6 && t >= 2.6) || (t - dt < 3.0 && t >= 3.0)) sfx.munch();
      } else {
        girl.view = 'front';
        if (t - dt < 3.3) {
          held.userData.mm.scale.y = held.userData.coat.scale.y = 1;
          held.userData.coat.visible = false;
          dips++;
          tash = 9;
          (sfx.yum || sfx.giggle || sfx.hop)();
          girl.hopV = 2.0;
          S.confetti(girl.x, (girl.y || 0) + 1.1, girl.z, ['#7d4834', '#f4a6c4', '#fff7f0'], 10, undefined, 1.6);
        }
      }
      if (t > 4.4) {
        t = -1;
        girl.poseName = null;
        if (u) u.busy = false;
        S.stopPlay();
      }
    }
  };
  S.tap(
    g,
    () => {
      if (S.playing() || t >= 0) return;
      S.walkThen(
        STAND[0],
        STAND[1],
        () => {
          if (S.playing()) return;
          t = 0;
          S.play(toy);
        },
        0.4
      );
    },
    o.name || 'chocola'
  );
  return {
    spot: [x - 0.95, z + 0.25],
    state: () => ({ dips, tash: +tash.toFixed(1), playing: t >= 0 }),
    step(e) {
      const dt = e?.dt || 0;
      for (const [i, sh] of sheets.entries()) {
        const w = 1 + Math.sin((S.time?.() ?? performance.now() / 1000) * 7 + i * 1.7) * 0.015;
        sh.scale.set(w, 1, w);
      }
      // the moustache: on her for a while after, wherever she goes; it fades off at the end
      if (tash > 0) tash = Math.max(0, tash - dt);
      mou.visible = tash > 0 && !!girl.x;
      if (mou.visible) {
        const [cx, cz] = S.camAt(),
          d = Math.hypot(cx - girl.x, cz - girl.z) || 1,
          side = girl.view === 'side' ? (girl.face || 1) * 0.06 : 0;
        mou.position.set(
          girl.x + side + ((cx - girl.x) / d) * 0.12 - ox,
          (girl.y || 0) + (girl.lift || 0) + 0.665,
          girl.z + ((cz - girl.z) / d) * 0.12 - oz
        );
        mou.material.opacity = Math.min(1, tash / 1.2);
      }
    }
  };
}
