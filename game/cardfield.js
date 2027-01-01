// Plants cut from paper (Oscar, 2026-12-01: "the flower like thingies in the meadow should be paper style not 3d. we
// should be able to pluck them like other flowers. im also thinking i want the trees paper style"; "same in candy island
// and castle"). A plant is a flat cut-paper card on a white backing card, drawn with cut.js like the figures, and it turns to
// the camera as they do. An island's plants of every kind are one piece (one draw): the cards' drawings sit side by side on
// one sheet, and each card is turned to the camera. They stand still: no wind (Oscar, 2026-12-01: the flowers waving in
// the wind were "annoying and disturbing").
//
// A kind of plant: { w, h, size, n, draw(g, v), pick, hold, res }
//   w, h   the drawing's size in drawing units; size: how tall the card stands in the world (steps)
//   n      how many drawings (variants) it has; draw(g, v) draws variant v (deterministic: no randomness inside)
//   pick   a tap on it: she walks over and has it in her hand (the island's bouquet); it grows back after a while
//   hold   the drawing she holds when she has picked one ({ w, h, size, draw(g, v) }; default: the card's own drawing)
//   res    drawing pixels per unit (default 1)
import { THREE, paperBump, PAPER, lazyTex, LATER } from './kit.js';
import { cutout, piece, E, P, footOf, FINE_CARD } from './cut.js';
import { wholeOf } from './ownflower.js';

/** the island's plants as one piece. `kinds`: name -> kind; `bunch`: the island's bouquet (props.js), for picking (or a
 *  function that gives it, when the set makes it later) */
/** what a picked plant looks like in a hand, by its kind's name: a flower given away and worn (gifts.js) is drawn again
 *  from here after a reload. Filled as the islands are built */
export const HOLDS = new Map();
// (one she made herself carries its own drawing in its name: ownflower.js)
export const holdOf = kind => HOLDS.get(kind) || wholeOf(kind) || posyOf(kind);
/** A bunch of up to three flowers in wrapping paper (the flower lady's in the village, flowerlady.js), as one kind:
 *  posy([[kind, v], ...]) is its name, flowersIn(name) what is in it, and holdOf draws it */
export const posy = list => 'bos;' + list.map(([k, v]) => k + '~' + (v || 0)).join(';');
export const flowersIn = kind =>
  typeof kind === 'string' && kind.startsWith('bos;')
    ? kind
        .split(';')
        .slice(1)
        .map(q => q.split('~'))
        .map(([k, v]) => [k, +v || 0])
        .filter(([k]) => holdOf(k))
    : null;
const posies = new Map();
/** flowers `list` in a cone of wrapping paper, as a drawing: `tied` with its ribbon, or still open (the flower lady's, while
 *  she gathers them) */
export function drawPosy(g, list, tied = true) {
  const n = list.length,
    AT = [
      [],
      [[0, 0]],
      [
        [-0.3, 0],
        [0.3, 6]
      ],
      [
        [-0.42, 14],
        [0.42, 14],
        [0, -8]
      ]
    ][n];
  // (the inside of the cone, behind the flowers: seen while it is empty)
  piece(g, '#cdb78f', E(150, 180, 60, 15), 0.4);
  list.forEach(([k, v], i) => {
    const D = holdOf(k),
      s = 200 / Math.max(D.w, 130);
    g.save();
    g.translate(150, 300);
    g.rotate(AT[i][0]);
    g.translate(0, AT[i][1]);
    const q = Math.min(s, 285 / D.h);
    g.scale(q, q);
    // (a short one stands higher in the paper, or only its top edge shows)
    g.translate(-D.w / 2, -D.h - Math.max(0, 205 / q - D.h));
    D.draw(g, v);
    g.restore();
  });
  piece(
    g,
    '#e9d9b8',
    P([
      [88, 178],
      [212, 178],
      [160, 324],
      [140, 324]
    ])
  );
  piece(
    g,
    '#f6efe2',
    P([
      [88, 178],
      [172, 196],
      [150, 324],
      [140, 324]
    ]),
    0.5
  );
  if (!tied) return;
  piece(
    g,
    '#e98f8f',
    P([
      [122, 268],
      [178, 268],
      [174, 282],
      [126, 282]
    ]),
    0.4
  );
  piece(g, '#e98f8f', E(136, 275, 15, 9), 0.4);
  piece(g, '#e98f8f', E(164, 275, 15, 9), 0.4);
  piece(g, '#d9706c', E(150, 275, 7, 7), 0.3);
}
function posyOf(kind) {
  const list = flowersIn(kind);
  if (!list) return null;
  if (!posies.has(kind)) posies.set(kind, { w: 300, h: 330, size: 0.86, draw: g => drawPosy(g, list) });
  return posies.get(kind);
}
/** the card fields with flowers to pick, for the tests (__p.holdFlower) */
export const FIELDS = [];
/** every card field there is, also those with nothing to pick: { cards, origin, piece() } (unipet.js: her unicorn sniffs) */
export const GROWN = [];
/** Every kind that can be picked bends aside as someone walks through it and springs back, by itself. o.sway: other kinds that do too (the forest's ferns:
 *  walkfx.js's walk-through things, Oscar 2026-12-19 "stuifzwammen in het bos en in varens, ja") */
/** o.part: the kinds taller than she is (the meadow's corn), whose cards between her and the camera bow down out of the
 *  way, leaning off from the camera, and stand up again behind her: she walks in a little hollow of bent stalks and is
 *  never hidden ({ kinds, r: how far round her }) */
export function cardField(S, kinds, bunch = null, o = {}) {
  const SWAY = new Set([...Object.keys(kinds).filter(k => kinds[k].pick), ...(o.sway || [])]),
    PART = new Set(o.part?.kinds || []),
    partR = o.part?.r || 1.8;
  let swaying = 0,
    rustled = 0;
  for (const [k, K] of Object.entries(kinds))
    if (K.pick !== false && !HOLDS.has(k))
      HOLDS.set(k, K.hold || { w: K.w, h: K.h, size: K.size, draw: (g, v) => K.draw(g, v) });
  const B = () => (typeof bunch === 'function' ? bunch() : bunch),
    cards = [],
    origin = S.at([0, 0]);
  let mesh = null,
    picked = 0,
    blown = 0;
  const me = {
    origin,
    /** its piece, once it is in the world (null: its island is not there) */
    piece: () => (mesh && mesh.parent && S.root.parent ? mesh : null),
    /** a card of `kind` standing at (x, y, z) of the set. o: { v (which drawing), scale, flip, pick (false: not this one), onPick(card) } */
    add(kind, x, y, z, o = {}) {
      const K = kinds[kind];
      const c = {
        kind,
        def: K,
        x,
        y,
        z,
        v: (o.v ?? Math.floor(Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) * 97)) % (K.n || 1),
        s: o.scale ?? 1,
        flip: o.flip ?? Math.sin(x * 3.1 + z * 7.7) > 0,
        // (how far its top is pushed aside just now, and how fast it moves: the set's measure)
        bx: 0,
        bz: 0,
        low: 0,
        vx: 0,
        vz: 0,
        pick: !!K.pick && o.pick !== false,
        onPick: o.onPick || null,
        gone: false,
        back: 0
      };
      cards.push(c);
      return c;
    },
    /** put the drawings on their sheet and make the piece; call once, after the last add */
    build() {
      if (!cards.length) return me;
      // every drawing that is used, cut out once, packed onto one sheet in shelves
      const cells = new Map();
      for (const kind of new Set(cards.map(c => c.kind))) {
        const K = kinds[kind];
        for (let v = 0; v < (K.n || 1); v++)
          // (its foot: cut.js. The card is longer below when the drawing runs off it)
          cells.set(kind + '|' + v, {
            foot: footOf(K, v, K.border ?? 5),
            // (its size now, its drawing when the sheet is first shown: kit.js lazyTex; a canvas cuts a size to whole pixels)
            w: Math.floor(K.w * (K.res || 1)),
            h: Math.floor((K.h + footOf(K, v, K.border ?? 5).pad) * (K.res || 1)),
            make: () => cutout(K.w, K.h + footOf(K, v, K.border ?? 5).pad, g => K.draw(g, v), PAPER, K.res || 1, K.border ?? 5)
          });
      } // (every drawing of a kind, also those no card shows yet: a dandelion's bare stalk)
      sheetCells = cells;
      const pad = 4,
        list = [...cells.values()].sort((a, b) => b.h - a.h),
        AW = Math.min(2048, Math.max(256, 2 ** Math.ceil(Math.log2(Math.max(...list.map(q => q.w + pad * 2)))) * 2));
      let x = 0,
        y = 0,
        rowH = 0;
      for (const q of list) {
        if (x + q.w + pad * 2 > AW) {
          x = 0;
          y += rowH;
          rowH = 0;
        }
        q.px = x + pad;
        q.py = y + pad;
        x += q.w + pad * 2;
        rowH = Math.max(rowH, q.h + pad * 2);
      }
      const AH = 2 ** Math.ceil(Math.log2(y + rowH));
      for (const q of list) {
        q.u0 = q.px / AW;
        q.u1 = (q.px + q.w) / AW;
        q.v0 = 1 - (q.py + q.h) / AH;
        q.v1 = 1 - q.py / AH;
      }
      // (each drawing is its own job ahead of the sheet's, so no one frame draws a whole sheet of them)
      for (const q of list) {
        q.cv = null;
        q.get = () => q.cv || (q.cv = q.make());
      }
      const map = lazyTex(() => {
        const sheet = document.createElement('canvas');
        map.sheeted = true;
        sheet.width = AW;
        sheet.height = AH;
        const sg = sheet.getContext('2d');
        for (const q of list) sg.drawImage(q.get(), q.px, q.py);
        // (they are on the sheet now)
        for (const q of list) q.cv = null;
        return sheet;
      });
      for (const q of list) {
        const job = () => job.made() || q.get();
        // (nothing left to do once they are all on the sheet)
        job.made = () => !!q.cv || map.sheeted;
        LATER.splice(LATER.length - 1, 0, job);
      }
      // (read back only when a tap first needs it: a read waits for every drawing queued on the graphics chip, 2026-12-02)
      let alpha = null;
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = 4;
      const mat = new THREE.MeshStandardMaterial({
        map,
        alphaTest: 0.5,
        side: THREE.DoubleSide,
        roughness: 0.9,
        bumpMap: paperBump,
        bumpScale: 0.6
      });
      const n = cards.length,
        pos = new Float32Array(n * 12),
        nor = new Float32Array(n * 12),
        uv = new Float32Array(n * 8),
        idx = [];
      cards.forEach((c, i) => {
        const K = kinds[c.kind],
          q = cells.get(c.kind + '|' + c.v);
        c.H = K.size * c.s;
        c.hw = (c.H * K.w) / K.h / 2;
        c.foot = q.foot;
        const [a, b] = c.flip ? [q.u1, q.u0] : [q.u0, q.u1];
        uv.set([a, q.v0, b, q.v0, b, q.v1, a, q.v1], i * 8);
        idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
      });
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
      geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      geo.setIndex(idx);
      mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = false;
      mesh.customDepthMaterial = new THREE.MeshDepthMaterial({
        depthPacking: THREE.RGBADepthPacking,
        map,
        alphaTest: 0.5
      });
      mesh.userData.live = true;
      // (plants: she wades through them, footing.js)
      mesh.userData.walkIn = true;
      mesh.userData.field = me;
      mesh.frustumCulled = false;
      S.root.add(mesh);
      GROWN.push(me);
      lay();
      // the piece's bounds, from where the cards stand (not where a picked one is put away)
      {
        const b = new THREE.Box3();
        for (const c of cards)
          b.expandByPoint(new THREE.Vector3(c.x, c.y, c.z)).expandByPoint(new THREE.Vector3(c.x, c.y + c.H, c.z));
        b.expandByScalar(Math.max(...cards.map(c => c.hw)));
        geo.boundingBox = b;
        geo.boundingSphere = b.getBoundingSphere(new THREE.Sphere());
      }
      // only the cut-out part of a card that can be picked takes a tap (and a finger's width round it), so a card never stands
      // in the way of what is behind it
      const solid = h => {
        const px = Math.round(h.uv.x * (AW - 1)),
          py = Math.round((1 - h.uv.y) * (AH - 1));
        for (const [dx, dy] of [
          [0, 0],
          [-5, 0],
          [5, 0],
          [0, -5],
          [0, 5]
        ]) {
          const xx = Math.min(AW - 1, Math.max(0, px + dx)),
            yy = Math.min(AH - 1, Math.max(0, py + dy));
          alpha = alpha || map.image.getContext('2d').getImageData(0, 0, AW, AH).data;
          if (alpha[(yy * AW + xx) * 4 + 3] > 128) return true;
        }
        return false;
      };
      const raycast = THREE.Mesh.prototype.raycast;
      mesh.raycast = function (rc, out) {
        if (!cards.some(c => c.pick)) return;
        const tmp = [];
        raycast.call(this, rc, tmp);
        for (const h of tmp) {
          const c = cards[Math.floor(h.faceIndex / 2)];
          if (c && c.pick && !c.gone && h.uv && solid(h)) {
            h.card = c;
            out.push(h);
          }
        }
      };
      const pluck = c => {
        if (c.gone) return;
        me.show(c, false);
        c.back = 50 + Math.random() * 30;
        picked++;
        if (c.onPick) c.onPick(c);
      };
      for (const c of cards)
        if (c.pick && !c.onPick) {
          c.pluck = () => pluck(c);
          // (dragged to her hand with the finger, play-table.js: picked as a tap picks it)
          // (`seen`: where the finger had it: { x, y, z, h, flip })
          c.toHand = seen => (B() ? (pick(c, seen), true) : false);
          c.lift = on => {
            me.show(c, !on);
            lay();
          };
        }
      const pick = (c, seen) => {
        if (c.gone && !seen) return;
        pluck(c);
        const o = { kind: c.kind, v: c.v, def: c.def, card: big => held(c.kind, c.v, big) };
        if (seen) B().add(seen.x, seen.y, seen.z, o, { ...seen, finger: true });
        else B().add(c.x + origin[0], c.y, c.z + origin[1], o, { h: c.H, flip: c.flip ? -1 : 1 });
      };
      // (a card picked by something else than a tap on it: the village's flower rows, farm.js)
      me.take = pick;
      if (B() && cards.some(c => c.pick)) {
        S.tap(mesh, hit => {
          // (no hit: a finger that just missed, or the controller's ✕: the flower nearest her, if one is close)
          const c = hit ? hit.card : nearHer();
          if (!c || c.gone || S.playing()) return;
          S.walkBeside(c.x + origin[0], c.z + origin[1], () => pick(c), 0.42, 0.45);
        });
        // (for tests: a flower in her hand at once, __p.holdFlower: the field nearest her, if it is in the world now)
        const dist = c => Math.hypot(c.x + origin[0] - S.girl.x, c.z + origin[1] - S.girl.z);
        me.nearest = () =>
          mesh.parent ? Math.min(Infinity, ...cards.filter(c => c.pick && !c.gone).map(dist)) : Infinity;
        me.pickOne = kind => {
          const c = cards
            .filter(c => c.pick && !c.gone && (!kind || c.kind === kind))
            .sort((a, b) => dist(a) - dist(b))[0];
          if (c) pick(c);
          return c ? c.kind : null;
        };
        me.kinds = () => [...new Set(cards.filter(c => c.pick).map(c => c.kind))];
        FIELDS.push(me);
      }
      return me;
    },
    /** each card up onto what is drawn under it (paper.js ontoGround): up(x, y, z) says how far. A kind with `inGround` stays */
    rise(up) {
      for (const c of cards) if (!kinds[c.kind].inGround) c.y += up(c.x, c.y, c.z);
      moved = true;
      lay();
    },
    /** a card shown or put away (picked) */
    show(c, on) {
      c.gone = !on;
      moved = true;
    },
    /** a card shows another of its kind's drawings (a dandelion clock blown bare) */
    cell(c, v) {
      if (c.v === v || !mesh) return;
      c.v = v;
      const i = cards.indexOf(c),
        U = mesh.geometry.attributes.uv,
        q = sheetCells.get(c.kind + '|' + v);
      if (!q) return;
      c.foot = q.foot;
      moved = true;
      const [a, b] = c.flip ? [q.u1, q.u0] : [q.u0, q.u1];
      U.array.set([a, q.v0, b, q.v0, b, q.v1, a, q.v1], i * 8);
      U.needsUpdate = true;
    },
    cards,
    /** a dandelion clock's seeds blown off: counted for the tests */
    blow() {
      blown++;
    },
    state: () => {
      const f = cards.find(c => c.pick);
      return {
        flowers: cards.filter(c => c.pick).length,
        picked,
        swaying,
        blown,
        first: f ? [f.x + origin[0], f.z + origin[1]] : null
      };
    },
    /** the cards of a swaying kind round (x, z) of the set shiver, as if something moved among them */
    shake(x, z, r = 1) {
      for (const c of cards) {
        if (!SWAY.has(c.kind) || c.gone) continue;
        const dx = c.x - x,
          dz = c.z - z,
          d = Math.hypot(dx, dz);
        if (d > r) continue;
        const k = (1 - d / r) * c.H * 1.6;
        c.vx += (dx / (d || 1)) * k * (0.6 + Math.random() * 0.8);
        c.vz += (dz / (d || 1)) * k * (0.6 + Math.random() * 0.8);
        c.swaying = true;
      }
    },
    step({ dt }) {
      if (!mesh) return;
      for (const c of cards)
        if (c.back > 0) {
          c.back -= dt;
          if (c.back <= 0) me.show(c, true);
        }
      if (SWAY.size && S.root.visible) sway(Math.min(dt, 0.05));
      if (PART.size && S.root.visible) part(Math.min(dt, 0.05));
      if (S.root.visible) lay();
    }
  };
  const nearHer = () => {
    let best = null,
      bd = 1.2;
    for (const c of cards) {
      const d = Math.hypot(c.x + origin[0] - S.girl.x, c.z + origin[1] - S.girl.z);
      if (c.pick && !c.gone && d < bd) {
        bd = d;
        best = c;
      }
    }
    return best;
  };
  // whoever walks through a card that sways pushes its top aside, away from them; it springs back and wobbles still
  const last = new Map();
  function sway(dt) {
    const zus = S.zus?.(),
      who = [S.girl, S.riding?.() ? null : S.uni, zus && zus.out ? zus : null].filter(Boolean);
    let pushed = 0;
    for (const f of who) {
      const x = f.x - origin[0],
        z = f.z - origin[1],
        was = last.get(f);
      last.set(f, [x, z]);
      if (!was || !f.walking) continue;
      for (const c of cards) {
        if (!SWAY.has(c.kind) || c.gone) continue;
        const dx = c.x - x,
          dz = c.z - z,
          d = Math.hypot(dx, dz),
          r = c.hw + (f === S.uni ? 0.32 : 0.22);
        if (d > r || d < 1e-4) continue;
        const k = (1 - d / r) * (c.kind === 'fern' ? 1.25 : 9) * dt;
        c.vx += (dx / d) * k * c.H * 6;
        c.vz += (dz / d) * k * c.H * 6;
        if (!c.swaying) pushed++;
        c.swaying = true;
      }
    }
    swaying = 0;
    for (const c of cards) {
      if (!c.swaying) continue;
      // a spring back upright, a little loose, so it wobbles once or twice
      const damping = c.kind === 'fern' ? 11 : 3.2;
      c.vx += (-c.bx * 38 - c.vx * damping) * dt;
      c.vz += (-c.bz * 38 - c.vz * damping) * dt;
      c.bx += c.vx * dt;
      c.bz += c.vz * dt;
      const m = Math.hypot(c.bx, c.bz),
        top = c.H * 0.7;
      if (m > top) {
        c.bx *= top / m;
        c.bz *= top / m;
      }
      if (m < 0.002 && Math.hypot(c.vx, c.vz) < 0.01) {
        c.bx = c.bz = c.vx = c.vz = 0;
        c.swaying = false;
      }
      swaying++;
    }
    if (swaying) moved = true;
    rustled -= dt;
    if (pushed && rustled <= 0) {
      S.sfx.rustle();
      rustled = 0.4;
    }
  }
  // the tall ones between her (or her unicorn) and the camera bow down out of the way and stand up again behind her
  function part(dt) {
    const [cx, cz] = S.camAt(),
      zus = S.zus?.(),
      // (`showing`: somebody small in the field who has to be seen now, such as the hen on her nest: farmbits.js)
      who = [S.girl, S.riding?.() ? null : S.uni, zus && zus.out ? zus : null, me.showing].filter(Boolean);
    for (const c of cards) {
      if (!PART.has(c.kind) || c.gone) continue;
      let want = 0;
      for (const f of who) {
        const fx = f.x - origin[0],
          fz = f.z - origin[1],
          dx = c.x - fx,
          dz = c.z - fz;
        if (Math.abs(dx) > partR + 1 || Math.abs(dz) > partR + 1) continue;
        let ux = cx - f.x,
          uz = cz - f.z;
        const ul = Math.hypot(ux, uz) || 1;
        ux /= ul;
        uz /= ul;
        const along = dx * ux + dz * uz,
          across = Math.abs(dx * uz - dz * ux),
          d = Math.hypot(dx, dz);
        // (in a wedge from her towards the camera, and right round her feet)
        let w = 0;
        if (along > -0.35 && along < partR && across < 0.55 + along * 0.35)
          w = 1 - Math.max(0, along - partR * 0.6) / (partR * 0.4);
        if (d < 0.45) w = Math.max(w, 0.6);
        want = Math.max(want, Math.min(1, w));
      }
      if (Math.abs(want - c.low) > 0.002) {
        c.low += (want - c.low) * Math.min(1, dt * (want > c.low ? 7 : 2.2));
        moved = true;
      }
    }
  }
  let sheetCells = new Map(); // (the drawings' places on the sheet, for cell())
  // every card turned to the camera (as a figure turns: a little less than all the way); only when the camera has moved or
  // a card was picked or grew back
  let moved = true,
    lastX = NaN,
    lastZ = NaN;
  function lay() {
    const [cx, cz] = S.camAt();
    if (!moved && Math.abs(cx - lastX) < 1e-4 && Math.abs(cz - lastZ) < 1e-4) return;
    moved = false;
    lastX = cx;
    lastZ = cz;
    const P = mesh.geometry.attributes.position.array,
      N = mesh.geometry.attributes.normal.array;
    for (let i = 0; i < cards.length; i++) {
      const c = cards[i],
        a = Math.atan2(cx - (c.x + origin[0]), cz - (c.z + origin[1])) * 0.85,
        rx = Math.cos(a) * c.hw,
        rz = -Math.sin(a) * c.hw,
        // (its lowest paper on the ground: from where the card starts below, and how much longer it is for that)
        u = c.H / kinds[c.kind].h,
        y = c.gone ? -60 : c.y - (c.foot.pad + c.foot.low) * u,
        k = i * 12;
      P[k] = c.x - rx;
      P[k + 1] = y;
      P[k + 2] = c.z - rz;
      P[k + 3] = c.x + rx;
      P[k + 4] = y;
      P[k + 5] = c.z + rz;
      // (its top pushed aside by someone walking through, and a little lower for it, as a bent stem is)
      // (and bowed down off from the camera, when it is a tall one in front of her: part())
      let lx = 0,
        lz = 0;
      if (c.low > 0.002) {
        const ax = c.x + origin[0] - cx,
          az = c.z + origin[1] - cz,
          al = Math.hypot(ax, az) || 1;
        lx = (ax / al) * c.low * c.H * 0.75;
        lz = (az / al) * c.low * c.H * 0.75;
      }
      const top = y + c.H + c.foot.pad * u - (c.bx * c.bx + c.bz * c.bz) / (2 * c.H) - c.low * c.H * 0.72;
      P[k + 6] = c.x + rx + c.bx + lx;
      P[k + 7] = top;
      P[k + 8] = c.z + rz + c.bz + lz;
      P[k + 9] = c.x - rx + c.bx + lx;
      P[k + 10] = top;
      P[k + 11] = c.z - rz + c.bz + lz;
      const nx = Math.sin(a),
        nz = Math.cos(a);
      for (let j = 0; j < 4; j++) {
        N[k + j * 3] = nx;
        N[k + j * 3 + 1] = 0;
        N[k + j * 3 + 2] = nz;
      }
    }
    mesh.geometry.attributes.position.needsUpdate = true;
    mesh.geometry.attributes.normal.needsUpdate = true;
  }
  // the drawings she holds, one sheet and one material per kind, made when the field is built
  const holds = new Map();
  function held(kind, v, big) {
    let h = holds.get(kind + '|' + v);
    if (!h) {
      const K = kinds[kind],
        D = K.hold || { w: K.w, h: K.h, size: K.size, draw: (g, k) => K.draw(g, k) },
        t = new THREE.CanvasTexture(cutout(D.w, D.h, g => D.draw(g, v), PAPER, 1.25));
      t.colorSpace = THREE.SRGBColorSpace;
      h = {
        D,
        mat: new THREE.MeshStandardMaterial({
          map: t,
          alphaTest: 0.5,
          side: THREE.DoubleSide,
          roughness: 0.9,
          bumpMap: paperBump,
          bumpScale: 0.6
        }),
        depth: new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 })
      };
      holds.set(kind + '|' + v, h);
    }
    const H = h.D.size * big,
      W = (H * h.D.w) / h.D.h,
      geo = new THREE.PlaneGeometry(W, H);
    geo.translate(0, H / 2, 0);
    const m = new THREE.Mesh(geo, h.mat);
    m.castShadow = true;
    m.customDepthMaterial = h.depth;
    const g = new THREE.Group();
    g.add(m);
    g.userData.h = H;
    g.userData.w = W;
    g.userData.card = true;
    return g;
  }
  return me;
}

/** one cut-paper card standing on the ground, `height` tall: drawing D ({ w, h, draw(g) }). Its lowest paper is at 0, wherever that
 *  is in the drawing (footOf in cut.js), so put it at the ground's own height and add nothing. `userData.foot`: how far the drawing went up
 *  for that. Only the paper takes a tap. The caller turns it to the camera (`turn(S)` does that, once a frame) */
export const standCard = (D, height, res = FINE_CARD) => makeCard(D, height, res, true);
/** the same for a piece of something else (a lid, a hat, what hangs or is held): the bottom of its drawing is at 0, as it was drawn */
export const partCard = (D, height, res = FINE_CARD) => makeCard(D, height, res, false);
function makeCard(D, height0, res, stands) {
  const { low, pad } = stands ? footOf(D) : { low: 0, pad: 0 },
    unit = height0 / D.h,
    height = height0 + pad * unit,
    // (drawn when first shown: kit.js lazyTex)
    map = lazyTex(() => cutout(D.w, D.h + pad, D.draw, PAPER, res)),
    W = D.w * unit;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const geo = new THREE.PlaneGeometry(W, height);
  geo.translate(0, height / 2 - (pad + low) * unit, 0);
  const m = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({
      map,
      alphaTest: 0.5,
      side: THREE.DoubleSide,
      roughness: 0.9,
      bumpMap: paperBump,
      bumpScale: 0.6
    })
  );
  m.castShadow = true;
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.5 });
  m.userData.live = true;
  if (stands) {
    m.userData.stands = true;
    m.userData.foot = -low * unit;
    // (the bottom of its card)
    m.userData.base = -(pad + low) * unit;
  }
  let alpha = null;
  const cast = THREE.Mesh.prototype.raycast;
  m.raycast = function (rc, out) {
    const tmp = [];
    cast.call(this, rc, tmp);
    for (const h of tmp) {
      if (!alpha) {
        const c = map.image;
        alpha = c.getContext('2d').getImageData(0, 0, c.width, c.height);
      }
      const cv = alpha,
        px = Math.round(h.uv.x * (cv.width - 1)),
        py = Math.round((1 - h.uv.y) * (cv.height - 1));
      if (alpha.data[(py * cv.width + px) * 4 + 3] > 128) out.push(h);
    }
  };
  /** turn the card's group `g` (standing at the set's x, z) to the camera, as a figure turns */
  m.userData.turn = (S, g) => {
    const [cx, cz] = S.camAt(),
      [wx, wz] = S.at([g.position.x, g.position.z]);
    g.rotation.y = Math.atan2(cx - wx, cz - wz) * 0.85;
  };
  return m;
}
