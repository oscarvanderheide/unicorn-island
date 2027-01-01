// What the outfit shops of the islands have in common (fairshop.js, forestshop.js, beachshop.js; the meadow's came first and has its own:
// meadowshop.js). A solid little house of folded card with a big window full of clothes, a striped awning and one bright door:
//   shopKit    blocks, cut card and drums with flat sides, put into a group
//   shopShell  walls, window, frames, step and awning
//   shopLife   the clothes in the window, the door that opens as she comes near, a tap on the shop: she walks in
//   shopRoom   the room behind it: the rail with the clothes and the mirror. Its keeper and all else is the room's own
import { THREE, paper, card, edgeMat, whiteEdge } from './kit.js';
import { roomShell } from './rooms.js';
import { windowClothes, lit } from './meadowshop.js';

const PI = Math.PI;
export const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
export const ringPts = (r, n = 16, x = 0, y = 0, ry = r) => Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * PI * 2) * r, y + Math.sin((i / n) * PI * 2) * ry]);
export const hole = p => [[...p].reverse()];
export const glow = (c, e, k = 0.45) => paper(c, { extra: { emissive: e, emissiveIntensity: k } });

export function shopKit(g) {
  const at = (m, x, y, z, r = [0, 0, 0], into = g) => {
    m.position.set(x, y, z);
    m.rotation.set(...r);
    m.castShadow = m.receiveShadow = true;
    into.add(m);
    return m;
  };
  return {
    g,
    at,
    block: (w, h, d, c, x, y, z, r, into) => at(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), paper(c)), x, y, z, r, into),
    /** `c`: a colour, or a paper of its own */
    flat: (pts, c, x, y, z, o = {}) => at(card(pts, o.t || 0.05, typeof c === 'string' ? paper(c) : c, o.edge || whiteEdge, o.holes || []), x, y, z, o.r, o.into),
    /** a ring or a cone with `n` flat sides: `a` wide above, `b` below, stretched to sx by sz */
    drum(a, b, h, n, c, x, y, z, sx = 1, sz = 1, into) {
      const geo = new THREE.CylinderGeometry(a, b, h, n).toNonIndexed();
      geo.computeVertexNormals();
      const m = at(new THREE.Mesh(geo, paper(c)), x, y, z, [0, PI / n, 0], into);
      m.scale.set(sx, 1, sz);
      return m;
    }
  };
}

/** o: { W, D, H, wall, side, trim, awn: [colours], awnY }. Its front looks to +z, its foot is at 0. Gives { W, D, H, F: how far out the front is, dx: the middle of
 *  the door, x0, x1: the window from side to side, back: the lit card behind the clothes } */
export function shopShell(K, o) {
  const { W, D, H, wall, side, trim, awn } = o,
    F = D / 2,
    x0 = -W / 2 + 0.2,
    dx = W / 2 - 0.62,
    x1 = dx - 0.6,
    win = rect(x0, 0.5, x1, 1.72),
    way = rect(dx - 0.42, 0.08, dx + 0.42, 1.72);
  K.block(W + 0.24, 0.1, D + 0.24, trim, 0, 0.05, 0);
  K.block(W, H, 0.08, side, 0, H / 2, -F);
  for (const s of [-1, 1]) K.block(0.08, H, D - 0.06, side, s * (W / 2 - 0.04), H / 2, 0);
  K.flat(rect(-W / 2, 0, W / 2, H), wall, 0, 0, F, { t: 0.08, holes: [...hole(win), ...hole(way)] });
  const back = K.flat(rect(-W / 2 + 0.1, 0.1, W / 2 - 0.1, 1.9), glow('#FFE3A0', '#F2B95C'), 0, 0, F - 0.75, { t: 0.04 });
  K.flat(rect(x0 - 0.09, 0.41, x1 + 0.09, 1.81), trim, 0, 0, F + 0.06, { holes: hole(win) });
  K.flat(rect(dx - 0.53, 0.04, dx + 0.53, 1.83), trim, 0, 0, F + 0.06, { holes: hole(way) });
  K.block(x1 - x0 + 0.3, 0.07, 0.26, trim, (x0 + x1) / 2, 0.45, F + 0.14);
  K.block(1.16, 0.09, 0.44, trim, dx, 0.045, F + 0.27);
  K.block(x1 - x0, 0.04, 0.04, '#7A5A3E', (x0 + x1) / 2, 1.64, F - 0.34);
  const n = Math.round(W / 0.36),
    s = (W + 0.1) / n,
    top = o.awnY || H - 0.12;
  for (let i = 0; i < n; i++) {
    const x = -W / 2 - 0.05 + s * (i + 0.5),
      c = awn[i % awn.length];
    K.block(s, 0.045, 0.86, c, x, top - 0.17, F + 0.4, [0.42, 0, 0]);
    K.flat(
      Array.from({ length: 11 }, (_, k) => [-Math.cos((k / 10) * PI) * s * 0.5, -Math.sin((k / 10) * PI) * s * 0.55]).concat([[s / 2, 0.03], [-s / 2, 0.03]]).reverse(),
      c, x, top - 0.35, F + 0.8, { t: 0.03 }
    );
  }
  return { W, D, H, F, dx, x0, x1, back };
}
/** a saddle roof over it: `strip(i)` the colour of the i-th strip from the back to the front. Gives how steep it is */
export function saddle(K, { W, D, H }, rise, n, strip, over = 0.28) {
  const half = W / 2 + over,
    a = Math.atan2(rise, W / 2),
    len = half / Math.cos(a),
    d = (D + 2 * over) / n;
  for (const s of [-1, 1])
    for (let i = 0; i < n; i++)
      K.block(len, 0.09, d, strip(i), (s * half) / 2, H + rise - (half / 2) * Math.tan(a) + 0.05, -D / 2 - over + d * (i + 0.5), [0, 0, -s * a]);
  return a;
}
export const gable = ({ W, H }, rise) => [[-W / 2, H], [W / 2, H], [0, H + rise]];

/** o: { q: what shopShell gave, at: [x, y, z], yaw, name: the room, ids: the clothes in the window, size, door: [leaf, bars, knob], tapOn: what a finger may hit (a box
 *  before the front if there is none), ready: () => may she come in and is it in colour (left out: always), knock: a tap while it is not } */
export function shopLife(S, o) {
  const { girl, sfx } = S,
    { F, dx, x0, x1, W } = o.q,
    [x, y, z] = o.at,
    sn = Math.sin(o.yaw),
    cs = Math.cos(o.yaw),
    loc = (lx, lz) => [x + lx * cs + lz * sn, z - lx * sn + lz * cs],
    ready = o.ready || (() => true),
    g = new THREE.Group(),
    K = shopKit(g);
  g.position.set(x, y, z);
  g.rotation.y = o.yaw;
  g.userData.live = true;
  S.root.add(g);
  const leafOf = ([c, c2, c3]) => {
      const leaf = new THREE.Group(),
        pane = ringPts(0.2, 16, -0.41, 1.24);
      leaf.position.set(dx + 0.41, 0, F);
      leaf.userData.live = true;
      g.add(leaf);
      K.flat(rect(-0.81, 0.1, 0, 1.7), c, 0, 0, 0, { into: leaf, holes: hole(pane) });
      for (const py of [0.34, 0.66]) K.block(0.6, 0.05, 0.02, c2, -0.41, py, 0.065, [0, 0, 0], leaf);
      K.flat(ringPts(0.06, 12), c3, -0.7, 0.88, 0.05, { into: leaf, edge: edgeMat });
      return leaf;
    },
    leaf = leafOf(o.door),
    // (still blank card, and shut)
    bare = o.ready ? leafOf(['#f4f5fb', '#e4e6ef', '#e4e6ef']) : null;
  const hung = o.ids.map(() => null),
    hang = i => {
      const w = (x1 - x0) / o.ids.length;
      if (hung[i]) {
        hung[i].removeFromParent();
        hung[i].material.map?.dispose();
        hung[i].geometry.dispose();
      }
      hung[i] = lit(windowClothes(o.ids[i], o.size || 1.12, w - 0.05));
      K.at(hung[i], x0 + w * (i + 0.5), 0.46 + (o.up?.[i] || 0), F - 0.2 - (i % 2) * 0.05);
    };
  o.ids.forEach((_, i) => hang(i));
  let tapOn = o.tapOn;
  if (!tapOn) {
    tapOn = new THREE.Mesh(new THREE.BoxGeometry(W, 2.4, 0.3), new THREE.MeshBasicMaterial({ visible: false }));
    tapOn.position.set(0, 1.3, F + 0.75);
    tapOn.userData.live = tapOn.userData.walkIn = true;
    g.add(tapOn);
  }
  const [zx, zz] = loc(dx, F + 0.275),
    [ex, ez] = S.at(loc(dx, F + 0.7)),
    [mx, mz] = S.at(loc(dx, F + 0.3));
  S.doorstep(y + 0.09, [loc(dx - 0.58, F), loc(dx + 0.58, F), loc(dx + 0.58, F + 0.49), loc(dx - 0.58, F + 0.49)]);
  S.door(o.name, [zx - 0.34, zz - 0.3, zx + 0.34, zz + 0.3], loc(dx, F + 1.0), [-sn, -cs], false, null, null, o.ready || null).byTap = 0.32;
  let open = 0,
    want = 0,
    visits = 0;
  S.tap(
    tapOn,
    () => {
      if (S.playing()) return;
      if (!ready()) return o.knock?.();
      o.nod?.();
      S.walkThen(
        ex,
        ez,
        () => {
          visits++;
          S.through(o.name);
        },
        0.5
      );
    },
    o.name
  );
  return {
    g,
    loc,
    leaf,
    /** the i-th thing in the window is drawn anew */
    renew: hang,
    front: loc(dx, F + 1.3),
    state: () => ({ door: want, visits, ready: ready() }),
    step(dt) {
      const is = ready(),
        near = is && Math.hypot(girl.x - mx, girl.z - mz) < 1.3 ? 1 : 0;
      if (near !== want) {
        want = near;
        sfx.door(near);
        if (near) o.nod?.();
      }
      open += (want - open) * Math.min(1, dt * 6);
      leaf.rotation.y = open * 1.35;
      if (bare) {
        leaf.visible = is;
        bare.visible = !is;
        for (const m of hung) m.visible = is;
      }
    }
  };
}

/** o: { name, island: whose page the sheet opens at, room: what roomShell wants, ids, size, rail: { x: its middle, w, y, col, hook }, mirror: { at, turn, frame, foot, look: what is
 *  added round it }, stand: where she stands to buy, mood(how): the keeper's face, light } */
export function shopRoom(S, o) {
  const { girl, sfx, root } = S,
    { D } = o.room,
    BACK = -D / 2,
    R = roomShell(S, {
      ...o.room,
      door: o.name,
      arrive: () => {
        girl.lift = 0;
        girl.poseName = null;
      }
    }),
    { put, box, P } = R,
    Q = { x: -0.15, w: 2.55, y: 1.82, hook: '#d8574f', ...o.rail },
    rail = new THREE.Group();
  root.add(rail);
  if (Q.col) {
    put(box(Q.w, 0.05, 0.05, Q.col), Q.x, Q.y, BACK + 0.3, rail);
    for (const s of [-1, 1]) put(box(0.06, 0.06, 0.3, Q.col), Q.x + s * (Q.w / 2 - 0.03), Q.y, BACK + 0.16, rail);
  }
  const step = Q.w / o.ids.length,
    hung = [];
  o.ids.forEach((id, i) => {
    const x = Q.x + (i - (o.ids.length - 1) / 2) * step;
    if (Q.own?.(rail, id, x, i)) return;
    hung[i] = put(windowClothes(id, o.size || 1.12, step - 0.04), x, Q.y - 1.2, BACK + 0.32 + (i % 2) * 0.02, rail);
    put(box(0.03, 0.2, 0.015, Q.hook), x, Q.y - 0.07, BACK + 0.335, rail);
  });
  const M = o.mirror,
    mirror = new THREE.Group(),
    oval = (rx, ry) => ringPts(rx, 28, 0, 0.98, ry);
  mirror.position.set(M.at[0], 0, M.at[1]);
  mirror.rotation.y = M.turn;
  root.add(mirror);
  mirror.add(card(oval(0.46, 0.8), 0.05, P(M.frame), edgeMat));
  const glass = card(oval(0.36, 0.69), 0.02, glow('#dcebf0', '#cfe6ee', 0.35));
  glass.position.z = 0.045;
  mirror.add(glass);
  put(box(0.62, 0.16, 0.26, M.foot), 0, 0.08, 0, mirror);
  M.look?.(mirror);
  let opened = 0,
    twirls = 0,
    spin = 0;
  const [cx, cz] = S.at(o.stand),
    shop = () => {
      if (S.playing() || document.getElementById('shopbook')) return;
      S.walkThen(
        cx,
        cz,
        () => {
          girl.view = 'back';
          opened++;
          o.mood('wave');
          S.closet.open(o.mood, o.island);
        },
        0.7
      );
    },
    before = [M.at[0] + Math.sin(M.turn) * 0.75 + 0.25, M.at[1] + 0.4],
    [mx, mz] = S.at(before);
  S.tap(rail, shop, o.name + 'rek');
  S.tap(
    mirror,
    () => {
      if (S.playing()) return;
      S.walkThen(
        mx,
        mz,
        () => {
          twirls++;
          spin = 1;
          girl.hopV = 2.2;
          sfx.chime();
        },
        0.5
      );
    },
    o.name + 'spiegel'
  );
  const lamp = S.lamp(0, o.light || '#ffe6c4', 8, 1.2);
  lamp.position.set(0, 2.3, 0);
  return {
    ...R,
    BACK,
    rail,
    shop,
    /** the i-th thing on the rail is drawn anew */
    renew(i) {
      const m = hung[i],
        n = windowClothes(o.ids[i], o.size || 1.12, step - 0.04);
      n.position.copy(m.position);
      rail.add(n);
      m.removeFromParent();
      m.material.map?.dispose();
      m.geometry.dispose();
      hung[i] = n;
    },
    base: { start: [0, D / 2 - 0.95], uni: [-0.9, D / 2 - 0.8], shadow: { follow: 20 } },
    places: { start: [0, D / 2 - 0.95], counter: o.stand, mirror: before },
    state: () => ({ coins: S.coins.have(), opened, twirls, open: !!document.getElementById('shopbook') }),
    step(dt) {
      lamp.intensity += (2.6 - lamp.intensity) * Math.min(1, dt * 4);
      if (spin <= 0) return;
      spin = Math.max(0, spin - dt * 1.6);
      girl.view = spin > 0.66 ? 'back' : spin > 0.33 ? 'side' : 'front';
      girl.face = spin > 0.5 ? -1 : 1;
    }
  };
}
