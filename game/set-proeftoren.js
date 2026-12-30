// The castle's tower from inside (?set=proef&deel=toren|kantel|schaduw|top): cut open like a doll's house and as high as the sky
// it stands in, so the light goes from gold to pink to night as she climbs. Three rooms on top of each other, a flight of
// stairs with windows between every two of them, and the roof.
//   proef-fold.js    the stairs that fold          proef-tip.js   the room that tips
//   proef-shadow.js  the shadow of a heap of junk  proef-top.js   the roof: the stars, and mama
import { THREE, slab, card, paper, edgeMat } from './kit.js';
import { partCard } from './cardfield.js';
import { kit, P, reach, soft, mix, clamp } from './proef-kit.js';
import * as D from './proef-cards3.js';
import { folding } from './proef-fold.js';
import { tipping } from './proef-tip.js';
import { shadows } from './proef-shadow.js';
import { roof } from './proef-top.js';

export const LEVEL = { toren: 0, kantel: 14, schaduw: 28, top: 42 },
  RH = 8.6, // (how high a room is; the rest up to the next one is stairs)
  BACK = -2.6,
  FRONT = 2.4;
const HALF = D.TW / 2;

export default {
  name: 'proeftoren',
  build(S) {
    const { girl, uni, sfx, root } = S,
      K = kit(S);
    /* ---------------- the sky it stands in ---------------- */
    {
      const c = document.createElement('canvas');
      c.width = 8;
      c.height = 512;
      const g = c.getContext('2d'),
        q = g.createLinearGradient(0, 512, 0, 0),
        at = y => clamp((y + 14) / 90, 0, 1);
      for (const [y, col] of [[-14, '#f3e0b0'], [2, '#f7dca2'], [11, '#f6c08f'], [19, '#ec9f95'], [27, '#a97fae'], [36, '#56619f'], [44, '#2c3768'], [76, '#1a2248']]) q.addColorStop(at(y), col);
      g.fillStyle = q;
      g.fillRect(0, 0, 8, 512);
      const map = new THREE.CanvasTexture(c);
      map.colorSpace = THREE.SRGBColorSpace;
      const sky = new THREE.Mesh(new THREE.PlaneGeometry(150, 90), new THREE.MeshBasicMaterial({ map, fog: false }));
      sky.material.toneMapped = false;
      sky.position.set(0, 31, -14);
      sky.userData.live = true;
      root.add(sky);
      // (and before it, where there is a gap below: nothing but sky)
      const under = new THREE.Mesh(new THREE.PlaneGeometry(150, 60), new THREE.MeshBasicMaterial({ color: '#f3e0b0', fog: false }));
      under.rotation.x = -Math.PI / 2;
      under.position.y = -3;
      root.add(under);
    }
    const H = {
      S,
      K,
      LEVEL,
      put(spec, tall, x, y, z, o = {}) {
        const m = partCard(spec, tall, o.res || 1.5);
        m.position.set(x, y, z);
        m.castShadow = o.shadow ?? true;
        m.userData.walkIn = true;
        if (o.live) m.userData.live = true;
        (o.to || root).add(m);
        return m;
      },
      glow(size, col = '#ffc070', k = 0.5) {
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: round(), color: col, transparent: true, opacity: k, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
        s.scale.setScalar(size);
        s.userData.live = true;
        s.raycast = () => {};
        root.add(s);
        return s;
      },
      /** the picture of a room: the whole of it, always the same */
      shot: (y, o = {}) => ({ span: 21.6, tall: 14, rise: 0.05, ly: y + 3.35, fx: 1, fz: 1, lag: 1, yaw: 0, fy: 0, dof: 0.05, range: 6, haze: 0, ...o })
    };
    let roundMap = null;
    const round = () => {
      if (roundMap) return roundMap;
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const g = c.getContext('2d'),
        q = g.createRadialGradient(64, 64, 2, 64, 64, 64);
      q.addColorStop(0, 'rgba(255,255,255,1)');
      q.addColorStop(0.35, 'rgba(255,255,255,.42)');
      q.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = q;
      g.fillRect(0, 0, 128, 128);
      return (roundMap = new THREE.CanvasTexture(c));
    };
    /* ---------------- floors, walls, the flights behind ---------------- */
    const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]],
      noShade = m => (m.traverse(o => (o.castShadow = false)), m),
      FLOORS = ['#dcc59c', '#d3a98d', '#9187b0', '#7a84b8'];
    Object.values(LEVEL).forEach((y, i) => {
      root.add(noShade(slab(rect(-HALF - 0.3, BACK, HALF + 0.3, FRONT), y, 0.4, paper(FLOORS[i]), edgeMat)));
      if (i === 3) return;
      // (the ceiling, and the floor of the stairs above it)
      root.add(noShade(slab(rect(-HALF - 0.3, BACK, HALF + 0.3, FRONT - 0.5), y + RH + 0.35, 0.35, paper(FLOORS[i]), edgeMat)));
      const w = H.put(D.towerWall(LEVEL.kantel, i, 11 + i), LEVEL.kantel, 0, y, BACK, { shadow: false, res: 1.1 });
      w.receiveShadow = true;
      for (const s of [-1, 1]) {
        const side = noShade(card(rect(BACK, 0, FRONT, LEVEL.kantel), 0.3, paper(FLOORS[i]), edgeMat));
        side.rotation.y = Math.PI / 2;
        side.position.set(s * (HALF + 0.15) - 0.15, y, 0);
        side.userData.walkIn = true;
        root.add(side);
      }
    });
    const F = S.floor(0, rect(-HALF + 0.3, BACK + 0.2, HALF - 0.3, FRONT - 0.2));
    // the flights between: [from, to], and two windows by each
    const STAIRS = {
      kantel: [[6.4, 8.98], [-7.0, 14]],
      schaduw: [[0.2, 22.98], [7.3, 28]],
      top: [[-7.0, 36.98], [0.4, 42]]
    };
    Object.entries(STAIRS).forEach(([n, [a, b]], i) => {
      const w = Math.abs(b[0] - a[0]),
        h = b[1] - a[1],
        spec = D.flight(w, h, i),
        m = H.put(spec, spec.h / D.U3, (a[0] + b[0]) / 2, a[1] - 0.1, BACK + 0.35, { shadow: false, res: 1.1 });
      if (b[0] < a[0]) m.scale.x = -1;
      for (const [x, y, t] of [[[-1.6, 3.1, 2.0], [3.9, 3.4, 1.7]], [[-3.6, 1.0, 2.4], [2.3, 3.0, 1.7]], [[3.7, 1.1, 2.4], [-5.2, 2.5, 1.8]]][i]) H.put(D.windowView(i), t, x, a[1] + y - 0.9, BACK + 0.12, { shadow: false });
      void n;
    });

    // windows in the rooms too: the gardens, a step smaller on every floor
    for (const [i, x, y, t] of [[0, 6.7, 1.5, 2.6], [0, -1.6, 6.5, 1.7], [1, -2.7, 17.9, 2.5], [1, 5.4, 17.9, 2.5]]) H.put(D.windowView(i), t, x, y, BACK + 0.12, { shadow: false });
    const rooms = { toren: folding(S, K, H), kantel: tipping(S, K, H), schaduw: shadows(S, K, H), top: roof(S, K, H) };
    H.rooms = rooms;

    /* ---------------- from one floor to the next ---------------- */
    let part = ['toren', 'kantel', 'schaduw', 'top'].includes(P.at) ? P.at : 'toren',
      first = true,
      camY = 0,
      eve = 0;
    /** a line up which they go: points [x, y]; where one is after s steps */
    const along = (pts, s) => {
      for (let i = 0; i < pts.length - 1; i++) {
        const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
        if (s <= d || i === pts.length - 2) {
          const k = clamp(s / d, 0, 1);
          return [mix(pts[i][0], pts[i + 1][0], k), mix(pts[i][1], pts[i + 1][1], k), Math.sign(pts[i + 1][0] - pts[i][0]), k >= 1 && s > d];
        }
        s -= d;
      }
    };
    H.along = along;
    H.long = pts => pts.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
    /** somebody at a height, walking or not */
    H.set = (f, x, y, z, walks, face) => {
      f.x = x;
      f.z = z;
      f.floatY = f.y = y;
      f.view = 'side';
      if (face) f.face = face;
      K.walks(f, walks);
    };
    /** beats of the way up to `next`: they come out of the dark at its foot and walk past the windows */
    H.climb = next => {
      const line = STAIRS[next],
        who = [girl, K.sis(), uni],
        gap = [1.3, 0, 2.6],
        V = 2.05,
        len = H.long(line),
        y1 = LEVEL[next];
      let s = 0;
      return [
        [null, (dt, t, a) => {
          if (a) {
            for (const f of who) f.g.visible = false;
            K.look(0, 0, H.shot(line[0][1] - 1.6, { span: 17.5 }));
            K.film().rate = 1;
          }
          s += V * dt;
          let there = true;
          who.forEach((f, i) => {
            const at = s - gap[i] - 0.4;
            if (at < 0) return void (there = false);
            f.g.visible = true;
            const [x, y, face] = along(line, at),
              on = at < len;
            H.set(f, x, y, BACK + 0.75, on, face || f.face);
            if (on) there = false;
            // (each stops at a window for a look, if there is one)
          });
          K.film().shot.ly = mix(line[0][1] + 2.2, y1 + 3.0, soft(0.35 * len, len + 2, s));
          if (K.every(0.42, t, dt)) sfx.knock?.();
          return there;
        }],
        [1.6, (dt, t, a) => {
          if (a) {
            K.look(0, 0, H.shot(y1));
            who.forEach(f => K.walks(f, false));
          }
          const dir = Math.sign(-line[1][0]) || 1;
          who.forEach((f, i) => {
            const x = line[1][0] + dir * [1.7, 2.7, 0.7][i];
            f.floatY = f.y = y1;
            K.go(f, x, -0.6 + i * 0.25, dt, 1.8);
          });
        }]
      ];
    };
    H.arrive = next => {
      part = next;
      reach(next);
      F.h = LEVEL[next];
      for (const f of [girl, K.sis(), uni]) {
        f.floatY = undefined;
        f.y = LEVEL[next];
        K.walks(f, false);
        f.g.visible = true;
      }
      rooms[next].enter();
    };
    // (on the stairs in the evening a light goes along with them)
    const along2 = S.lamp(1, '#ffdcae', 8, 1.1);
    return {
      start: [0, 1],
      uni: [-1.4, 1.2],
      back: -30,
      shadow: { follow: 13 },
      shots: [{ name: 'toren', ...H.shot(0), fx: 0, fz: 0, ax: 0, az: 0, dyn: true }],
      places: {},
      info: () => ({ part, film: !!K.film(), playing: !!S.playing(), eve: +eve.toFixed(2), at: P.at, room: rooms[part].info?.() }),
      step({ dt }) {
        dt = Math.min(dt, 0.05);
        K.step(dt);
        if (first) {
          first = false;
          const y = LEVEL[part],
            z = K.sister(-1.2, -0.4);
          F.h = y;
          [girl, z, uni].forEach((f, i) => {
            K.put(f, [0, -1.2, 1.5][i], [-0.2, -0.5, 0.1][i]);
            f.y = y;
          });
          S.cut?.('another floor');
          H.arrive(part);
        }
        // (the light goes with how high they are)
        camY += (girl.y - camY) * Math.min(1, dt * 1.2);
        eve = soft(12, 40, part === 'toren' && !K.film() ? 0 : girl.y);
        S.sunset(eve);
        uni.busy = true;
        rooms[part].step(dt);
        const on = K.film() && girl.y > 30 && part === 'schaduw' ? 1 : part === 'schaduw' ? 0.6 : 0;
        along2.position.set(clamp(girl.x, -6, 6), girl.y + 2.6, 2.4);
        along2.intensity += (13 * on - along2.intensity) * Math.min(1, dt * 1.5);
        void camY;
      }
    };
  }
};
