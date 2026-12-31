// What stands on the castle island (set-kasteel.js).
//   castle     a paper castle: a wall with a gate, a keep, two round towers with pointed roofs and flags. It has three
//              windows with shutters. A tap on a window: the shutters swing open and somebody looks out and says hello;
//              a little later they close again. Always the same somebody in the same window, each with a joke of its own
//              (castle-jokes.js). A bell hangs by the door: the squirrel's nut rings it, and so does a tap
//   carousel   a merry-go-round. A tap: she gets on, and the unicorn too, across from her. A push to the side turns it,
//              and it keeps turning (it is a real spinning thing: pushes add speed, the air takes a little away). The
//              other way slows it. A touch on her: it stops, and off they get
import { THREE, paper, card, circlePts, PAPER } from './kit.js';
import { ANIMALS } from './animals.js';
import { ANIMALS2 } from './animals2.js';
import { cutout } from './cut.js';
import { windowJokes } from './castle-jokes.js';
import { CASTLECARDS } from './castlecards.js';
import { castleTrim } from './castletrim.js';

/** a geometry with a crisp edge between every two faces (folded card, not a smooth round thing) */
const facet = geo => {
  const g = geo.index ? geo.toNonIndexed() : geo;
  g.computeVertexNormals();
  return g;
};
/** a prism or pyramid of `n` flat sides whose sides' middles are `r` out (not its corners), one side facing the front */
const prism = (rTop, rBot, h, n, open = false) =>
  facet(
    new THREE.CylinderGeometry(rTop / Math.cos(Math.PI / n), rBot / Math.cos(Math.PI / n), h, n, 1, open, Math.PI / n)
  );
const mesh = (geo, col, o) => {
  const m = new THREE.Mesh(geo, paper(col, o));
  m.castShadow = m.receiveShadow = true;
  return m;
};
const WALL = '#f6e7d8',
  WALL2 = '#ecd9c6',
  STONE = '#d9cfc2';

export function castle(S, x, y, z, door = null, K = 1) {
  // (`door`: the name of the door through the gate into the hall, set-kasteelzaal.js)
  const { sfx } = S,
    g = new THREE.Group();
  // (`K`: how large it stands: on the Sleeping Castle's island half as big again)
  g.position.set(x, y, z);
  g.scale.setScalar(K);
  S.root.add(g);
  const [wx, wz] = S.at([x, z]);
  const add = (geo, col, px, py, pz, o) => {
    const m = mesh(geo, col, o);
    m.position.set(px, py, pz);
    g.add(m);
    return m;
  };
  const battlements = (cx, top, w, zc, n) => {
    for (let i = 0; i < n; i++)
      add(new THREE.BoxGeometry((w / n) * 0.55, 0.22, 0.26), WALL2, cx - w / 2 + ((i + 0.5) * w) / n, top + 0.11, zc);
  };
  add(new THREE.BoxGeometry(7.4, 2.1, 1.1), WALL, 0, 1.05, 0);
  battlements(0, 2.1, 7.4, 0.42, 13); // the wall
  add(new THREE.BoxGeometry(2.6, 3.5, 1.5), WALL, 0, 1.75, -0.25);
  battlements(0, 3.5, 2.6, 0.37, 5); // the keep
  const roof = add(new THREE.ConeGeometry(1.5, 1.2, 4), '#8fc3e0', 0, 4.1, -0.25);
  roof.rotation.y = Math.PI / 4;
  // the two side towers folded from card (Oscar, 2026-12-01: "make everything but the world itself paper style"): six flat
  // sides, a six-sided rim of stone, a six-sided pointed roof
  for (const s of [-1, 1]) {
    add(prism(0.8, 0.86, 3.2, 6), WALL2, s * 3.9, 1.6, 0.1);
    add(prism(0.94, 0.94, 0.16, 6), STONE, s * 3.9, 3.2, 0.1);
    add(prism(0, 0.98, 1.4, 6), s < 0 ? '#e98f8f' : '#bba6ea', s * 3.9, 4.0, 0.1);
  }
  /* the tower (Oscar: "the castle in the world itself doesnt seem to have a tower"): tall and round behind the keep, the one
     the spiral stair goes up (set-kasteeltrap.js). No roof: its top is open, a ring of battlements round a flat floor, as she
     finds it up there at night (set-kasteeltoren.js). Little slit windows wind up it with the stair */
  {
    const TX = 1.55,
      TZ = -1.35,
      TH = 5.3,
      TR = 0.88;
    // (eight flat sides, folded card, as the stair inside it and the room at its top)
    add(prism(TR, TR * 1.08, TH, 8), WALL, TX, TH / 2, TZ);
    // (the top juts out a little, on its corbels)
    add(prism(TR + 0.16, TR, 0.32, 8), STONE, TX, TH + 0.16, TZ);
    // (its floor, the stone of the top up there)
    add(prism(TR + 0.1, TR + 0.1, 0.04, 8), '#cfc8d6', TX, TH + 0.34, TZ);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2,
        r = TR + 0.04,
        m = add(
          new THREE.BoxGeometry(0.34, i % 2 ? 0.26 : 0.4, 0.2),
          i % 2 ? WALL2 : STONE,
          TX + Math.cos(a) * r,
          TH + 0.32 + (i % 2 ? 0.13 : 0.2),
          TZ + Math.sin(a) * r
        );
      m.rotation.y = -a + Math.PI / 2;
    }
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + 0.55 + (i % 2 ? -0.5 : 0.5),
        y2 = 2.4 + i * 0.78;
      if (Math.sin(a) < 0.2) continue;
      const w = card(
        [
          [-0.07, 0],
          [0.07, 0],
          [0.07, 0.36],
          [0, 0.44],
          [-0.07, 0.36]
        ],
        0.02,
        paper('#4a3f5c')
      );
      w.position.set(TX + Math.cos(a) * (TR + 0.01), y2, TZ + Math.sin(a) * (TR + 0.01));
      w.rotation.y = -a + Math.PI / 2;
      g.add(w);
    }
    S.solid({ x: x + TX * K, z: z + TZ * K, r: (TR + 0.1) * K });
  }
  // flags
  for (const [fx, fy, fz, c] of [
    [-3.9, 4.7, 0.1, '#f2c65c'],
    [3.9, 4.7, 0.1, '#f2c65c'],
    [0, 4.7, -0.25, '#e98f8f']
  ]) {
    add(new THREE.CylinderGeometry(0.016, 0.016, 0.6, 4), '#8d6a48', fx, fy + 0.3, fz);
    const f = card(
      [
        [0, 0],
        [0.34, -0.1],
        [0, -0.2]
      ],
      0.012,
      paper(c, { side: THREE.DoubleSide })
    );
    f.position.set(fx + 0.015, fy + 0.6, fz);
    g.add(f);
  }
  // stone, shingles, pennants, a climbing rose: all that lies on the walls and roofs (castletrim.js)
  castleTrim(g, {
    roofs: [
      { x: 0, y0: 3.5, h: 1.2, r: 1.5 * Math.SQRT1_2, n: 4, z: -0.25, turn: 0, cols: ['#8fc3e0', '#7db3d3', '#9ccde6'] },
      { x: -3.9, y0: 3.3, h: 1.4, r: 0.98, n: 6, z: 0.1, turn: 0, cols: ['#e98f8f', '#dd7f82', '#f09d9a'] },
      { x: 3.9, y0: 3.3, h: 1.4, r: 0.98, n: 6, z: 0.1, turn: 0, cols: ['#bba6ea', '#ab95de', '#c7b5ef'] }
    ]
  });
  // the gate: a dark arch, two doors of wood
  const arch = card(
    [
      [-0.62, 0],
      [-0.62, 0.95],
      [-0.44, 1.3],
      [0, 1.46],
      [0.44, 1.3],
      [0.62, 0.95],
      [0.62, 0]
    ],
    0.04,
    paper('#8d6a48')
  );
  arch.position.set(0, 0, 0.56);
  g.add(arch);
  const gates = [-1, 1].map(s => {
    const d = card(
      [
        [0, 0],
        [0, 0.95],
        [0.12, 1.12],
        [0.28, 1.27],
        [0.5, 1.36],
        [0.5, 0]
      ],
      0.03,
      paper('#b98a5a')
    );
    d.position.set(s < 0 ? -0.52 : 0.52, 0, 0.6);
    d.scale.x = s < 0 ? 1 : -1;
    d.userData.live = true;
    g.add(d);
    return { d, s };
  });
  {
    const dark = card(
      [
        [-0.5, 0],
        [-0.5, 0.9],
        [0, 1.3],
        [0.5, 0.9],
        [0.5, 0]
      ],
      0.02,
      paper('#3d3430')
    );
    dark.position.set(0, 0, 0.5);
    g.add(dark);
  } // (behind the doors, the dark of the hall)
  S.wall(x, z - 0.05 * K, 3.8 * K, 0.75 * K);
  S.solid({ x: x - 3.9 * K, z: z + 0.1 * K, r: 0.95 * K });
  S.solid({ x: x + 3.9 * K, z: z + 0.1 * K, r: 0.95 * K });
  // the windows: who lives behind each, where it is, how big its card stands there
  const wins = [
    ['uil', -1.95, 1.2, 0.57, () => sfx.hoot()],
    ['kuiken', 1.95, 1.2, 0.57, () => sfx.peep()],
    ['eekhoorn', 0, 2.5, 0.52, () => sfx.yip()]
  ].map(([kind, px, py, pz, say], i) => {
    const frame = card(
      [
        [-0.36, 0],
        [-0.36, 0.5],
        [-0.2, 0.68],
        [0, 0.74],
        [0.2, 0.68],
        [0.36, 0.5],
        [0.36, 0]
      ],
      0.03,
      paper('#6f5a48')
    );
    frame.position.set(px, py, pz);
    g.add(frame);
    const sill = mesh(new THREE.BoxGeometry(0.86, 0.06, 0.16), STONE);
    sill.position.set(px, py - 0.03, pz + 0.06);
    g.add(sill);
    const shut = [-1, 1].map(s => {
      const hinge = new THREE.Group();
      hinge.position.set(px + s * 0.32, py, pz + 0.05);
      hinge.userData.live = true;
      // (half of the arch: low at its hinge, up to the point where the two meet, a rim of the frame showing round it)
      const d = card(
        [
          [0, 0.04],
          [0, 0.47],
          [0.14, 0.63],
          [0.315, 0.69],
          [0.315, 0.04]
        ].map(([u, v]) => [-s * u, v]),
        0.03,
        paper('#8fc3e0')
      );
      hinge.add(d);
      g.add(hinge);
      S.glue(hinge);
      return { hinge, s };
    });
    const f = S.figure('raam' + i, kind === 'uil' ? CASTLECARDS.slaapuil : ANIMALS[kind]);
    f.x = wx + px * K;
    f.z = wz + pz * K + 0.09;
    f.floatY = f.y = y + py * K + 0.02;
    // (square in its window: a card that turns to the camera went half into the wall)
    f.flat = true;
    f.g.visible = false;
    const k = (0.5 * K) / f.H;
    f.g.scale.setScalar(kind === 'kuiken' ? K * 1.4 : Math.min(K, k * 1.15));
    const hit = mesh(new THREE.BoxGeometry(0.8, 0.8, 0.1), WALL);
    hit.position.set(px, py + 0.36, pz - 0.04);
    hit.visible = false;
    g.add(hit);
    return { f, shut, say, open: 0, t: -1, opens: 0, px, py, pz };
  });
  const at = (px, py) => wins.find(w => Math.abs(w.px - px) < 0.5 && Math.abs(w.py + 0.36 - py) < 0.55);
  // (tapped: each its own joke, castle-jokes.js. Flung open by the bridge coming down: they only look out)
  const jokes = windowJokes(S, { g, K, wins, card });
  const openIt = (w, tapped) => {
    if (!w) return;
    if (tapped && w.t < 0) {
      w.opens++;
      return jokes.tap(wins.indexOf(w));
    }
    if (w.t >= 0 || jokes.busy(wins.indexOf(w))) return;
    w.t = 0;
    w.opens++;
    sfx.hinge();
  };
  // a tap anywhere on the castle opens the window nearest to where the finger was (a tap on the wall low down: the gate knocks)
  const [gx, gz] = [wx, wz + 1.0 * K];
  let gateOpen = 0,
    gateWant = 0,
    visits = 0;
  if (door) S.door(door, [x - 0.5 * K, z + 0.72 * K, x + 0.5 * K, z + 1.05 * K], [x, z + 1.6 * K], [0, -1]).byTap = 0.5 * K;
  const goIn = () => {
    if (!door || S.playing()) return;
    S.walkThen(
      gx,
      gz + 0.2,
      () => {
        visits++;
        S.through(door);
      },
      0.5
    );
  };
  S.tap(g, hit => {
    const p = hit && hit.point,
      w = p ? at((p.x - wx) / K, (p.y - y) / K) : null;
    if (w) openIt(w, true);
    else if (door && p && Math.abs(p.x - wx) < 1.4 * K && p.y - y < 1.8 * K) goIn();
    else sfx.thud();
  }); // (low on the wall by the gate: in she goes)
  wins.forEach(w => {
    w.f.onTap = () => {
      if (w.t >= 0) {
        w.f.hopV = 1.2;
        w.say();
      } else openIt(w, true);
    };
  });
  return {
    wins,
    open: i => openIt(wins[i]),
    goIn,
    state: () => ({
      jokes: jokes.state(),
      open: wins.map((w, i) => w.t >= 0 || jokes.busy(i)),
      opens: wins.map(w => w.opens),
      gate: gateWant,
      visits
    }),
    step({ dt }) {
      if (door) {
        const near = Math.hypot(S.girl.x - gx, S.girl.z - gz) < 1.4 ? 1 : 0;
        if (near !== gateWant) {
          gateWant = near;
          sfx.door(near);
        }
        gateOpen += (gateWant - gateOpen) * Math.min(1, dt * 6);
        for (const q of gates) q.d.rotation.y = -q.s * gateOpen * 1.3;
      }
      jokes.step(dt);
      for (const [i, w] of wins.entries()) {
        if (w.t >= 0) {
          w.t += dt;
          if (w.t > 0.3 && !w.f.g.visible) {
            w.f.g.visible = true;
            w.f.hopV = 1.4;
            w.say();
          }
          if (w.t > 3.6) {
            w.t = -1;
            w.f.g.visible = false;
          }
        }
        const want = jokes.busy(i) ? jokes.open(i) : w.t >= 0 ? 1 : 0;
        w.open += (want - w.open) * Math.min(1, dt * 9);
        for (const q of w.shut) q.hinge.rotation.y = -q.s * w.open * 1.9;
      }
    }
  };
}

export function carousel(S, x, y, z) {
  const { girl, uni, sfx } = S,
    g = new THREE.Group();
  g.position.set(x, y, z);
  S.root.add(g);
  const R = 1.25,
    [wx, wz] = S.at([x, z]);
  // folded card (Oscar, 2026-12-01: "make everything but the world itself paper style"): twelve-sided boards, a six-sided
  // column, an ornament of two crossed cards on top
  const base = mesh(prism(1.72, 1.8, 0.16, 12), '#f6e7d8');
  base.position.y = 0.08;
  g.add(base);
  const col = mesh(prism(0.19, 0.22, 2.5, 6), '#f2c65c');
  col.position.y = 1.25;
  g.add(col);
  const spin = new THREE.Group();
  spin.userData.live = true;
  g.add(spin);
  const ring = mesh(prism(1.6, 1.6, 0.06, 12), '#e98f8f');
  ring.position.y = 0.19;
  spin.add(ring);
  // the horses (Oscar, 2026-12-02: "the merry go around needs paperstyle animals instead of the weird blocks now"): paper
  // cards on gold poles (animals2.js, molenpaard, a colour a frame), side on to the turning. She rides the one at the front
  // (her place on the ring, a quarter round from the start), the unicorn stands across from her where there is none; the
  // others go up and down as it turns. Not glued: they move
  const horses = new THREE.Group();
  horses.userData.live = true;
  spin.add(horses);
  const HD = ANIMALS2.molenpaard,
    HK = HD.size / HD.h,
    rides = [];
  for (let i = 0; i < 6; i++) {
    const a = Math.PI / 6 + (i / 6) * Math.PI * 2,
      px = Math.cos(a) * R,
      pz = Math.sin(a) * R;
    const pole = mesh(facet(new THREE.CylinderGeometry(0.022, 0.022, 2.2, 5)), '#f2c65c');
    pole.position.set(px, 1.3, pz);
    spin.add(pole);
    if (i === 4) continue; // (the unicorn's place)
    const t = new THREE.CanvasTexture(cutout(HD.w, HD.h, gg => HD.draw(gg, i % HD.frames), PAPER, 2));
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    const geo = new THREE.PlaneGeometry(HD.w * HK, HD.h * HK);
    // (the pole through the saddle)
    geo.translate((HD.w / 2 - 100) * HK, HD.h * HK * 0.5, 0);
    const h = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.95 })
    );
    h.customDepthMaterial = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: t,
      alphaTest: 0.5
    });
    h.castShadow = true;
    // side on: the card's face looks out from the middle; hers a little in, so she sits in front of it
    const rr = i === 1 ? R - 0.1 : R;
    h.position.set(Math.cos(a) * rr, i === 1 ? 0.24 : 0.3 + Math.sin(i * 2.1) * 0.12, Math.sin(a) * rr);
    h.rotation.y = Math.PI / 2 - a;
    horses.add(h);
    rides.push({ h, i, a });
  }
  for (let i = 0; i < 12; i++) {
    const s = mesh(
      facet(new THREE.ConeGeometry(1.95, 0.75, 1, 1, true, (i / 12) * Math.PI * 2, Math.PI / 6)),
      i % 2 ? '#fbf5ea' : '#e98f8f',
      { side: THREE.DoubleSide }
    );
    s.position.y = 2.78;
    spin.add(s);
  }
  for (const k of [0, 1]) {
    const top = card(circlePts(0.14, 333 + k, 10), 0.02, paper('#f2c65c'));
    top.position.y = 3.22;
    top.rotation.y = (k * Math.PI) / 2;
    spin.add(top);
  }
  S.glue(spin);
  S.solid({ x, z, r: 1.85 });
  let a = 0,
    w = 0,
    mode = null,
    t = 0,
    turns = 0,
    sound = 0,
    from = null,
    ufrom = null,
    leave = false,
    fastest = 0;
  const pos = th => [wx + Math.cos(th) * R, wz + Math.sin(th) * R],
    bob = th => 0.46 + Math.sin(th * 2 + a) * 0.0;
  const ride = k => {
    const th = Math.PI / 2 + a,
      [gx, gz] = pos(th),
      [ux, uz] = pos(th + Math.PI);
    girl.x = from[0] + (gx - from[0]) * k;
    girl.z = from[1] + (gz - from[1]) * k;
    girl.lift = 0.52 * k + Math.sin(k * Math.PI) * 0.35;
    girl.view = 'side';
    girl.poseName = k > 0.6 ? 'sit' : null;
    if (Math.abs(w) > 0.2) girl.face = Math.sign(-Math.sin(th) * w) || 1;
    if (uni.away) return;
    uni.busy = true;
    uni.walking = false;
    uni.x = ufrom[0] + (ux - ufrom[0]) * k;
    uni.z = ufrom[1] + (uz - ufrom[1]) * k;
    uni.lift = 0.36 * k + Math.sin(k * Math.PI) * 0.45;
    if (Math.abs(w) > 0.2) uni.face = Math.sign(Math.sin(th) * w) || 1;
  };
  const toy = {
    look: [wx, wz + 0.4],
    get off() {
      return mode === 'ride' && !leave ? () => (leave = true) : null;
    },
    tip: {},
    step(dt, inp) {
      t += dt;
      spin.rotation.y = -a;
      // up and down as it turns (not hers: she sits still on it)
      for (const q of rides) if (q.i !== 1) q.h.position.y = 0.3 + Math.sin(a * 3 + q.i * 2.1) * 0.12;
      if (mode === 'on') {
        const k = Math.min(1, t / 0.4);
        ride(k);
        if (k >= 1) {
          mode = 'ride';
          sfx.hop();
        }
        return;
      }
      if (mode === 'off') {
        const k = Math.min(1, t / 0.35),
          th = Math.PI / 2 + a,
          [ox, oz] = [wx + Math.cos(th) * 2.35, wz + Math.sin(th) * 2.35],
          [px, pz] = pos(th),
          [uox, uoz] = [wx + Math.cos(th + Math.PI) * 2.3, wz + Math.sin(th + Math.PI) * 2.3],
          [upx, upz] = pos(th + Math.PI);
        girl.x = px + (ox - px) * k;
        girl.z = pz + (oz - pz) * k;
        girl.lift = 0.52 * (1 - k) + Math.sin(k * Math.PI) * 0.3;
        girl.poseName = null;
        if (!uni.away) {
          uni.x = upx + (uox - upx) * k;
          uni.z = upz + (uoz - upz) * k;
          uni.lift = 0.36 * (1 - k) + Math.sin(k * Math.PI) * 0.35;
        }
        if (k >= 1) {
          mode = null;
          S.stopPlay();
        }
        return;
      }
      if (inp.act) leave = true;
      // (a tap anywhere: a push the way it turns)
      if (inp.tap && !leave) w += (Math.sign(w) || 1) * 0.7;
      if (inp.held === null || inp.held === undefined) w += inp.x * 2.4 * dt;
      w -= w * (leave ? 3.2 : 0.22) * dt;
      w = Math.max(-4.2, Math.min(4.2, w));
      a += w * dt;
      turns += (Math.abs(w) * dt) / (Math.PI * 2);
      fastest = Math.max(fastest, Math.abs(w));
      sound -= dt * Math.abs(w);
      if (sound <= 0 && Math.abs(w) > 1) {
        sound = 3.2;
        sfx.whirr();
      }
      if (Math.abs(w) > 3)
        S.confetti(
          ...pos(Math.PI / 2 + a - Math.sign(w) * 0.3).flatMap((v, i) => (i ? [y + 1.2, v] : [v])),
          ['#f4a6c4', '#f2c65c', '#9ed9cf', '#bba6ea'],
          1,
          S.starGeo,
          0.8
        );
      ride(1);
      if (leave && Math.abs(w) < 0.25) {
        const th = Math.PI / 2 + a;
        if (
          S.free(wx + Math.cos(th) * 2.35, wz + Math.sin(th) * 2.35, y) &&
          S.free(wx + Math.cos(th + Math.PI) * 2.3, wz + Math.sin(th + Math.PI) * 2.3, y)
        ) {
          leave = false;
          w = 0;
          mode = 'off';
          t = 0;
        } else w = 0.5;
      } // (stopped where one of them could not step off: a little further round)
    }
  };
  S.tap(g, () => {
    if (S.playing()) return;
    const th = Math.PI / 2 + a;
    S.walkThen(
      wx + Math.cos(th) * 2.35,
      wz + Math.sin(th) * 2.35,
      () => {
        if (S.playing()) return;
        mode = 'on';
        t = 0;
        w = 0;
        leave = false;
        from = [girl.x, girl.z];
        ufrom = [uni.x, uni.z];
        S.play(toy);
      },
      1.3
    );
  });
  return {
    toy,
    state: () => ({ mode, w, turns, fastest }),
    step() {
      if (!mode) spin.rotation.y = -a;
    }
  };
}
