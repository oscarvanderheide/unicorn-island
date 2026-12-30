// Air under the castle. When it fell flat on its back one bubble of air stayed underneath, like under wallpaper: a round lump
// that slides away from whoever comes near. Under a window it blows the shutters open, and up comes whoever lives behind it.
// Who stands on a window himself hears somebody knock back. A lump that cannot get away shoots off under her feet and tosses her up.
import { THREE, lazyTex, PAPER } from './kit.js';
import { cutout, piece, ink, line, P as Po } from './cut.js';
import { partCard } from './cardfield.js';
import { DOORZ, TALL } from './proef-land.js';
import { TRY } from './proef-cards.js';
import * as D from './proef-cards2.js';
import { pudding } from './proef-cards3.js';
import { soft, mix, clamp } from './proef-kit.js';

const U = TALL / 900,
  LOW = 0.1,
  HIGH = 0.84,
  WIDE = 1.55;
/** where its middle can be, on the castle's own card (x, and up from its foot): the walls, the keep, the great tower */
const ROOMS = [[-5.2, 1.3, 5.2, 8.2], [-1.9, 7, 1.3, 9.8], [2.3, 7, 3.0, 15.4]];
/** the windows on the card in pixels (middle, sill, wide, high), and who is behind each */
const WINDOWS = [
  [494, 250, 36, 62, 'slaapmuis'], [494, 380, 36, 62, 'kaars'], [494, 510, 36, 62, 'helm'], [350, 560, 62, 88, 'eten'],
  [140, 580, 38, 62, 'pudding'], [622, 580, 38, 62, 'beeld'], [246, 774, 52, 72, 'hoeden'], [518, 774, 52, 72, 'kok']
];
/** a shutter: the window as it is painted on the castle, so that nothing changes before it opens */
const archPts = (w, h, r = 0) => {
  const L = [[-w / 2 - r, r]];
  for (let i = 0; i <= 10; i++) L.push([-(Math.cos((Math.PI * i) / 10) * (w + r * 2)) / 2, -h + w / 2 - (Math.sin((Math.PI * i) / 10) * (w + r * 2)) / 2]);
  L.push([w / 2 + r, r]);
  return L;
};

export function airBubble(S, K, L, I) {
  const { girl, uni } = S,
    snd = n => S.sfx[n]?.(),
    house = L.house.g,
    bub = L.house.bub,
    free = () => ['om', 'tuin'].includes(I.stage) && L.house.lean > 1.565 && !K.film();

  /* ---------------- the windows ---------------- */
  const card = (d, tall) => {
    const m = partCard(d, tall);
    m.visible = false;
    m.userData.walkIn = true;
    S.root.add(m);
    return m;
  };
  const still = (d, f) => ({ ...d, draw: g => d.draw(g, f) });
  const windows = WINDOWS.map(([px, py, w, h, who], i) => {
    const g = new THREE.Group(),
      W = w + 16,
      H = h + 16,
      tex = draw => {
        const t = lazyTex(() => cutout(W, H, c => {
          c.translate(W / 2, H - 8);
          draw(c);
        }, PAPER, 3, 0));
        t.colorSpace = THREE.SRGBColorSpace;
        return t;
      },
      hole = new THREE.Mesh(new THREE.PlaneGeometry(W * U, H * U), new THREE.MeshBasicMaterial({ map: tex(c => piece(c, '#4B3324', Po(archPts(w, h, 1)), 0)), alphaTest: 0.5 })),
      leafMap = tex(c => {
        piece(c, '#9C5F2C', Po(archPts(w, h, 4)), 0);
        ink(c, '#7FB0C4', Po(archPts(w - 6, h - 6)));
        line(c, '#9C5F2C', 3, [[0, 0], [0, -h]]);
      }),
      leaves = [-1, 1].map(s => {
        const geo = new THREE.PlaneGeometry((W * U) / 2, H * U).translate((-s * W * U) / 4, 0, 0),
          uv = geo.attributes.uv;
        for (let k = 0; k < uv.count; k++) uv.setX(k, uv.getX(k) / 2 + (s > 0 ? 0.5 : 0));
        const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: leafMap, emissiveMap: leafMap, emissive: 0x6a6a6a, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.92 }));
        m.position.set((s * W * U) / 2, 0, 0.045);
        m.castShadow = true;
        g.add(m);
        return m;
      });
    hole.position.z = 0.03;
    g.add(hole);
    const x = (px - 380) * U,
      y = (880 - py + h / 2) * U;
    g.position.set(x, y, 0);
    g.visible = false;
    g.userData.live = g.userData.walkIn = true;
    house.add(g);
    return {
      i, x, y, who, g, leaves, cool: 0, knock: 0, t: -1, open: 0, times: 0,
      z: DOORZ - y,
      set(k) {
        this.open = k;
        g.visible = k > 0.004;
        leaves[0].rotation.y = -k * 1.95;
        leaves[1].rotation.y = k * 1.95;
        // (it lies on the paper, also where the air lifts that)
        g.position.z = over(x, DOORZ - y);
      }
    };
  });

  /* ---------------- who lives behind them ---------------- */
  // each: how long it is up, and where everything of it is at time t with the head k out (0 below, 1 out; over 1 on the spring)
  const up = (m, w, tall, k, dx = 0, dy = 0, dz = 0) => {
    m.visible = k > 0.02;
    m.position.set(w.x + dx, LOW + (k - 1) * tall + dy, w.z + 0.1 + dz);
  };
  const burst = (cards, tall) => ({
    secs: 2.1,
    step(w, t) {
      cards.forEach((m, j) => {
        const q = t - j * 0.13,
          y = 4.6 * q - 4.4 * q * q;
        m.visible = q > 0 && y > -tall;
        // (out like a fountain, and back in where it came from)
        m.position.set(w.x + Math.sin(j * 2.3 + w.times) * 0.75 * Math.sin(clamp(q / 1.05, 0, 1) * Math.PI), LOW + y, w.z + 0.1 + j * 0.03);
        m.rotation.z = q * (j % 2 ? 5 : -6);
      });
    },
    start: () => snd('pop')
  });
  const mouse = card(still(TRY.dormouse, 0), 0.62),
    lamp = [0, 1, 2].map(f => card(still(D.candle, f), 1.15)),
    helm = card(D.ARMOUR[3], 0.78),
    plume = card(D.ARMOUR[4], 0.55),
    pud = card(pudding, 0.72),
    stone = [0, 1].map(f => card(still(D.bust, f), 1.1)),
    cook = card(still(TRY.cook, 0), 1.5),
    cake = card(D.pancake, 0.24);
  const WHO = {
    // asleep, and the air carries him up; he turns over and does not wake
    slaapmuis: { secs: 4.2, start: () => snd('snore'), step(w, t, k) {
      up(mouse, w, 0.62, k, Math.sin(t * 1.7) * 0.18, 1.5 * soft(0.2, 1.6, t) * soft(4, 2.6, t));
      mouse.rotation.z = Math.sin(t * 1.4) * 0.22;
    } },
    // blown awake: it looks round, and is glad
    kaars: { secs: 2.6, start: () => snd('fwoop'), step(w, t, k) {
      const f = t < 0.5 || t > 2.3 ? 0 : t < 1.2 ? 1 : 2;
      lamp.forEach((m, j) => (up(m, w, 1.15, j === f ? k : 0), (m.scale.x = t > 0.8 && t < 1.2 ? -1 : 1)));
    } },
    // a helmet looks left, looks right, and there is nobody in it
    helm: { secs: 2.7, start: () => snd('clang'), step(w, t, k) {
      const turn = t < 0.9 ? 1 : t < 1.7 ? -1 : 1,
        hop = t > 1.75 && t < 2.35 ? Math.sin(((t - 1.75) / 0.6) * Math.PI) * 0.7 : 0;
      up(helm, w, 0.78, k, 0, hop);
      up(plume, w, 0.78, k, -0.04 * turn, 0.66 + hop * 1.35, -0.02);
      helm.scale.x = plume.scale.x = turn;
    } },
    eten: burst([0, 1, 2, 3, 4].map(f => card(D.foods[f], 0.7)), 0.7),
    // it goes on wobbling for a long time
    pudding: { secs: 2.6, start: () => snd('blub'), step(w, t, k) {
      up(pud, w, 0.72, k);
      const s = Math.sin(t * 15) * 0.24 * Math.exp(-t * 0.9);
      pud.scale.set(1 + s, 1 - s, 1);
    } },
    // very dignified, until it cannot help it
    beeld: { secs: 2.8, start: () => snd('thud'), step(w, t, k) {
      const f = t > 1 ? 1 : 0;
      stone.forEach((m, j) => (up(m, w, 1.1, j === f ? k : 0, 0, f ? Math.abs(Math.sin(t * 13)) * 0.05 : 0), (m.rotation.z = f ? Math.sin(t * 13) * 0.05 : 0)));
      if (f && !w.laughed) (w.laughed = true), snd('giggle');
    } },
    hoeden: burst(D.HATS.slice(0, 4).map(h => card(h, h.tall * 1.35)), 0.6),
    // the cook has not noticed anything: he tosses his pancake
    kok: { secs: 3.1, start: () => snd('hello'), step(w, t, k) {
      up(cook, w, 1.5, k);
      const q = clamp((t - 0.7) / 1.1, 0, 1);
      cook.rotation.z = Math.sin(clamp((t - 0.55) / 0.3, 0, 1) * Math.PI) * 0.08;
      cake.visible = q > 0 && q < 1;
      cake.position.set(w.x - 0.52, LOW + 0.72 + Math.sin(q * Math.PI) * 1.7, w.z + 0.16);
      cake.rotation.z = q * Math.PI * 4;
      if (q >= 1 && !w.laughed) (w.laughed = true), snd('pop');
    } }
  };
  const shut = w => {
    w.t = -1;
    w.set(0);
    WHO[w.who].step(w, 99, 0);
  };
  /** the head's way: out on a spring, there, and back in */
  const head = (t, secs) => (t < 0.45 ? 1 - Math.cos(Math.min(1, t / 0.26) * Math.PI * 0.5) + Math.sin(clamp((t - 0.2) / 0.25, 0, 1) * Math.PI) * 0.12 : 1 - soft(secs - 0.35, secs, t));

  /* ---------------- the lump itself ---------------- */
  // x, y on the castle's card; h how high it stands, w how wide
  const b = { x: 4.7, y: 5.6, vx: 0, vy: 0, h: 0, dash: 0, in: null, said: 0, wob: 0 };
  let clock = 0;
  /** how high it lifts what lies on the castle at (x, z) */
  const over = (x, z) => {
    const q = 1 - ((x - b.x) ** 2 + (DOORZ - z - b.y) ** 2) / (WIDE * WIDE);
    return q > 0 ? b.h * q * q : 0;
  };
  const pushers = () => [[girl, 1], [S.zus(), 0.8], [uni, 0.8]].filter(([f]) => f.g.visible);
  const inside = () => {
    let best = null,
      far = 1e9;
    for (const [x0, y0, x1, y1] of ROOMS) {
      const x = clamp(b.x, x0, x1),
        y = clamp(b.y, y0, y1),
        d = Math.hypot(x - b.x, y - b.y);
      if (d < far) (far = d), (best = [x, y]);
    }
    if (far > 1e-4) {
      // (along the edge it keeps its speed, into the edge it bounces a little)
      const nx = (best[0] - b.x) / far,
        ny = (best[1] - b.y) / far,
        into = b.vx * nx + b.vy * ny;
      if (into < 0) (b.vx -= nx * into * 1.35), (b.vy -= ny * into * 1.35);
      [b.x, b.y] = best;
    }
  };
  const blow = w => {
    b.in = w;
    b.vx = b.vy = 0;
    w.t = 0;
    w.times++;
    w.laughed = false;
    snd('puff');
    WHO[w.who].start();
    if (w.times === 1 && w.i % 2) S.coins.earn(w.x, 1.2, w.z, 1);
  };
  const slide = dt => {
    const gy = DOORZ - girl.z,
      dx = b.x - girl.x,
      dy = b.y - gy,
      d = Math.hypot(dx, dy) || 0.01,
      down = !S.flying();
    b.dash = Math.max(0, b.dash - dt);
    if (down && b.dash <= 0) {
      if (d < 1.05 && b.h > 0.5) {
        // nowhere to go: off it shoots, under her feet, and up she goes
        b.dash = 0.55;
        b.vx = (-dx / d) * 9;
        b.vy = (-dy / d) * 9;
        girl.hopV = 3.4;
        snd('boing');
      } else
        for (const [f, k] of pushers()) {
          const ex = b.x - f.x,
            ey = b.y - (DOORZ - f.z),
            e = Math.hypot(ex, ey) || 0.01;
          if (e < 2.9) {
            b.vx += (ex / e) * (2.9 - e) * 11 * k * dt;
            b.vy += (ey / e) * (2.9 - e) * 11 * k * dt;
          }
        }
      // she walks off: it comes after her a little, as if it wanted to go on
      // (not while the beard has just been found: then that is what there is to see)
      if (I.stage === 'tuin' && d > 4.4 && d < 14 && gy > -4) {
        b.vx -= (dx / d) * 2.6 * dt;
        b.vy -= (dy / d) * 2.6 * dt;
      }
    }
    const slow = Math.exp(-2.1 * dt);
    b.vx *= slow;
    b.vy *= slow;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    inside();
    const v = Math.hypot(b.vx, b.vy);
    b.said += v * dt;
    if (b.said > 1.7) (b.said = 0), snd('rustle');
    if (b.h < HIGH * 0.7) return;
    for (const w of windows) {
      const e = Math.hypot(w.x - b.x, w.y - b.y);
      if (w.cool > 0 || e > 1.7 || (w.who === 'eten' && I.M.pull.info().tied)) continue;
      if (e < 0.72) return blow(w);
      // (it creeps in under the edges: the shutters shiver, and it is drawn there)
      w.set(0.07 * Math.abs(Math.sin(clock * 21)) * (1.7 - e));
      if (e < 1.25) {
        b.vx += ((w.x - b.x) / e) * 5 * dt;
        b.vy += ((w.y - b.y) / e) * 5 * dt;
      }
    }
  };
  /** she stands on a window: somebody knocks back */
  const knocks = dt => {
    for (const w of windows) {
      w.cool -= dt;
      if (w.t >= 0) continue;
      const on = !S.flying() && Math.hypot(girl.x - w.x, girl.z - w.z) < 0.75;
      if (w.knock > 0) {
        w.knock -= dt;
        w.set(w.knock > 2.2 ? 0.1 * Math.abs(Math.sin(w.knock * 13)) : 0);
        if (!on && w.knock <= 0) w.knock = 0;
      } else if (on && !w.on) {
        w.knock = 3;
        snd('knock');
      } else if (w.open) w.set(0);
      w.on = on;
    }
  };
  const quiet = () => {
    for (const w of windows) if (w.t >= 0 || w.open) shut(w);
    b.in = null;
  };
  return {
    over,
    info: () => ({ x: +b.x.toFixed(2), z: +(DOORZ - b.y).toFixed(2), h: +b.h.toFixed(2), in: b.in ? b.in.who : null, seen: windows.filter(w => w.times).length }),
    step(dt) {
      clock += dt;
      if (window.__p) window.__p.bel ??= (x, y) => (quiet(), Object.assign(b, { x, y, vx: 0, vy: 0, h: HIGH }));
      if (!free()) {
        if (b.h > 0 || b.in) {
          b.h = Math.max(0, b.h - dt * 3);
          quiet();
          bub.value.set(b.x, b.y, WIDE, b.h);
        }
        return;
      }
      knocks(dt);
      const w = b.in;
      if (w) {
        const who = WHO[w.who];
        w.t += dt;
        b.x = mix(b.x, w.x, 1 - Math.exp(-dt * 9));
        b.y = mix(b.y, w.y, 1 - Math.exp(-dt * 9));
        b.h = Math.max(0, b.h - dt * 6);
        w.set(w.t < 0.16 ? w.t / 0.16 : w.t < who.secs - 0.2 ? 1 + Math.sin(w.t * 16) * 0.12 * Math.exp(-w.t * 3) : Math.max(0, (who.secs - w.t) / 0.2));
        who.step(w, w.t, head(w.t, who.secs));
        if (w.t >= who.secs) {
          shut(w);
          w.cool = 4;
          b.in = null;
          snd('knock');
          // (on it goes, away from her)
          const dx = w.x - girl.x,
            dy = w.y - (DOORZ - girl.z),
            d = Math.hypot(dx, dy) || 1;
          b.vx = (dx / d) * 3.4;
          b.vy = (dy / d) * 3.4;
        }
      } else {
        b.h += (HIGH - b.h) * Math.min(1, dt * 3.2);
        slide(dt);
      }
      const v = Math.hypot(b.vx, b.vy);
      b.wob += dt * (3 + v * 2);
      bub.value.set(b.x, b.y, WIDE * (1 + Math.sin(b.wob * 0.9) * 0.03), b.h * (1 + Math.sin(b.wob) * 0.07));
    }
  };
}
