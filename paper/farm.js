// The farm: a loop of small real actions, each a tap away.
//   the can      a tap and she walks over and picks it up (she carries it in front of her); a tap on it again puts it down
//   the well     with the can: the bucket goes down and comes up full, and the can is full. Good for two rows
//   the bed      one patch of dug brown soil, a single brown (Oscar: not darker ridges on a lighter patch), each seed a big pale
//                pip standing up out of its own little dug hole, a few paper crumbs, and at the end of every row a seed packet on a stick with
//                a picture of what grows there; a tap anywhere on it means the plant nearest
//   the rows     four kinds of paper vegetables, a row each: carrots, tomatoes, cabbages, pumpkins (veg.js). Every plant is
//                its own: with a full can she waters one seed, it sprouts and grows, in two steps you can watch
//   grown        a tap pulls it out: it pops up into her hand, and whoever she taps next gets it (the pig, her unicorn, ...)
//   put down     a tap on her while she holds it: it lies on the ground, and the pig trots out of its mud and eats it up
//   the spot     empty, it is a seed again after a while
// When something is missing (no can, an empty can) the thing she needs gives a little hop: there is no wrong.
// Also here: the scarecrow, with three birds that fly up when she rocks it and settle again after.
import { THREE, paper, card, slab, blob, facet, PAPER } from './kit.js';
import { THINGS } from './things.js';
import { VEG, ROWS } from './veg.js';
import { cutout, piece, rng } from './cut.js';

const SOIL = '#9c7553',
  SOIL_EDGE = '#7a5639';

const mesh = (geo, col, o) => {
  const m = new THREE.Mesh(geo, paper(col, o));
  m.castShadow = m.receiveShadow = true;
  return m;
};
const box = (w, h, d, col) => mesh(new THREE.BoxGeometry(w, h, d), col),
  cyl = (r0, r1, h, col, n = 12) => mesh(new THREE.CylinderGeometry(r0, r1, h, n), col);
const LEAF = [
  [-0.1, 0],
  [-0.07, 0.16],
  [-0.02, 0.05],
  [0.02, 0.22],
  [0.06, 0.06],
  [0.1, 0.15],
  [0.1, 0]
];
// a hump of soil and a seed on it: flat pieces of card with a cut edge (one paper each, so each is one draw)
// a seed spot: a little hole dug in the bed, a darker brown (Oscar 2026-12-07, of the humps with a white dot that were here:
// "looks weird and not at all like something i would think are planted seeds that can be watered")
const HOLE = slab(blob(0, 0, 0.13, 0.09, 543, 12, 0.1), 0.004, 0.004, null, null).geometry;
// the seed: a big pale pumpkin-pip drawn on card, standing up out of the soil, its pointed end up
const SEED_W = 0.1,
  SEED_H = 0.14,
  SEED_GEO = (() => {
    const geo = new THREE.PlaneGeometry(SEED_W, SEED_H);
    geo.translate(0, SEED_H / 2, 0);
    return geo;
  })();
let seedMat = null;
function seedMats() {
  if (seedMat) return seedMat;
  const pip = q => {
    q.moveTo(25, 5);
    q.bezierCurveTo(40, 16, 44, 42, 37, 58);
    q.bezierCurveTo(31, 68, 19, 68, 13, 58);
    q.bezierCurveTo(6, 42, 10, 16, 25, 5);
  };
  const t = new THREE.CanvasTexture(
    cutout(
      50,
      70,
      g => {
        piece(g, '#E2D6C1', pip, 0.8);
        piece(
          g,
          '#FCF8F1',
          q => {
            q.moveTo(25, 11);
            q.bezierCurveTo(36, 20, 38, 42, 33, 55);
            q.bezierCurveTo(28, 62, 22, 62, 17, 55);
            q.bezierCurveTo(12, 42, 14, 20, 25, 11);
          },
          0.3
        );
      },
      PAPER,
      2,
      4
    )
  );
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return (seedMat = [
    new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.95 }),
    new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 })
  ]);
}

let wellTex = null;
function wellWater() {
  if (wellTex) return wellTex;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#9fd3dc';
  g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#7fbcc8';
  g.beginPath();
  g.arc(128, 128, 128, 0, Math.PI * 2);
  g.arc(128, 128, 112, 0, Math.PI * 2, true);
  g.fill();
  g.strokeStyle = '#f6fbfb';
  g.lineWidth = 7;
  g.lineCap = 'round';
  for (const [y, x0, x1] of [
    [86, 60, 170],
    [128, 40, 200],
    [170, 70, 185]
  ]) {
    g.beginPath();
    for (let x = x0; x <= x1; x += 4) g.lineTo(x, y + Math.sin((x - x0) / 16) * 6);
    g.stroke();
  }
  wellTex = new THREE.CanvasTexture(c);
  wellTex.colorSpace = THREE.SRGBColorSpace;
  return wellTex;
}
let stoneTex = null;
/** the well's stones: pale lilac paper blocks in rows, each its own shade, with a darker gap between them */
function wellStones() {
  if (stoneTex) return stoneTex;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const g = c.getContext('2d'),
    R = (
      i => () =>
        (i = (i * 9301 + 49297) % 233280) / 233280
    )(7);
  g.fillStyle = '#8f88a3';
  g.fillRect(0, 0, 512, 128);
  for (let row = 0; row < 3; row++) {
    let x = row % 2 ? -20 : 0;
    const y = 4 + row * 42;
    while (x < 512) {
      const w = 52 + R() * 34;
      g.fillStyle = ['#cfc9da', '#c5bfd0', '#d8d2e2', '#bdb6c9'][Math.floor(R() * 4)];
      g.beginPath();
      g.roundRect(x + 3, y, w - 6, 36, 9);
      g.fill();
      g.fillStyle = 'rgba(255,255,255,.22)';
      g.beginPath();
      g.roundRect(x + 8, y + 4, w * 0.4, 6, 3);
      g.fill();
      x += w;
    }
  }
  stoneTex = new THREE.CanvasTexture(c);
  stoneTex.colorSpace = THREE.SRGBColorSpace;
  stoneTex.wrapS = THREE.RepeatWrapping;
  stoneTex.repeat.set(2, 1);
  return stoneTex;
}
// the well's bucket, drawn: little wooden planks, two dark hoops, and the handle the rope is tied to
const PAIL_W = 0.3,
  PAIL_H = 0.3,
  PAIL_GEO = new THREE.PlaneGeometry(PAIL_W, PAIL_H);
let pailMat = null;
function pailMats() {
  if (pailMat) return pailMat;
  const t = new THREE.CanvasTexture(
    cutout(
      60,
      60,
      g => {
        // the handle: a band of card in an arch over the top
        piece(
          g,
          '#5f5a66',
          q => {
            q.arc(30, 24, 21, Math.PI, 0);
            q.arc(30, 24, 17, 0, Math.PI, true);
          },
          0.3
        );
        // the body: wider at the top, planks of two browns side by side
        const body = q => {
          q.moveTo(11, 22);
          q.lineTo(49, 22);
          q.lineTo(45, 56);
          q.lineTo(15, 56);
          q.closePath();
        };
        piece(g, '#a07850', body, 0.8);
        g.save();
        g.beginPath();
        body(g);
        g.clip();
        for (let i = 0; i < 5; i++) {
          g.fillStyle = i % 2 ? '#8d6644' : '#b08659';
          g.fillRect(11 + i * 7.6, 20, 7.6, 38);
        }
        g.fillStyle = 'rgba(70,45,30,.35)';
        for (let i = 1; i < 5; i++) g.fillRect(10.5 + i * 7.6, 20, 1, 38);
        g.restore();
        // the hoops, and a light rim at the top
        piece(g, '#5f5a66', q => q.roundRect(11, 27, 38, 5, 2), 0.3);
        piece(g, '#5f5a66', q => q.roundRect(14, 46, 32, 5, 2), 0.3);
        piece(g, '#c99f6e', q => q.roundRect(9, 20, 42, 5, 2.5), 0.4);
      },
      PAPER,
      2
    )
  );
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return (pailMat = [
    new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.95 }),
    new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 })
  ]);
}
/** the well: a ring of pale stone, two posts, a little roof, and a bucket on a rope that goes down and comes up */
export function well(S, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  S.root.add(g);
  // a ring of stone, open at the top (Oscar: "the well looks like its solid"): the outside of cut paper stones, a rounded lip,
  // the dark inside wall, and the water lying well down in it
  // (folded card: six panels of the stone paper, a six-sided lip of card with a six-sided hole, six dark panels inside)
  const outer = new THREE.Mesh(
    facet(new THREE.CylinderGeometry(0.66, 0.69, 0.52, 6, 1, true)),
    new THREE.MeshStandardMaterial({ map: wellStones(), roughness: 0.95 })
  );
  outer.position.y = 0.26;
  outer.castShadow = outer.receiveShadow = true;
  g.add(outer);
  const hex = (r, a0 = 0) =>
    [...Array(6)].map((_, i) => [Math.sin(a0 + (i * Math.PI) / 3) * r, Math.cos(a0 + (i * Math.PI) / 3) * r]);
  const lip = slab(hex(0.72), 0.58, 0.07, paper('#ddd7e6'), paper('#c9c2d6'), [hex(0.54).reverse()]);
  delete lip.userData.slab;
  g.add(lip);
  const inner = new THREE.Mesh(
    facet(new THREE.CylinderGeometry(0.55, 0.55, 0.5, 6, 1, true)),
    paper('#6f6882', { side: THREE.BackSide })
  );
  inner.position.y = 0.27;
  inner.receiveShadow = true;
  g.add(inner);
  // the water down in it: cut paper, pale blue with a few white wavy lines, as the pond's (Oscar: "the water in the well should be paper style")
  const water = new THREE.Mesh(
    new THREE.CircleGeometry(0.55, 6),
    new THREE.MeshStandardMaterial({ map: wellWater(), roughness: 0.95 })
  );
  water.rotation.set(-Math.PI / 2, 0, Math.PI / 6);
  // (high up, just under the lip: from the game's low camera the near lip hid water lying deeper, and the well looked empty.
  // Oscar: "cant see the water level in the well")
  water.position.y = 0.46;
  water.receiveShadow = true;
  g.add(water);
  for (const s of [-1, 1]) {
    const p = box(0.09, 1.5, 0.09, '#9a6e47');
    p.position.set(s * 0.6, 0.75, 0);
    g.add(p);
  }
  for (const s of [-1, 1]) {
    const r = box(0.86, 0.05, 0.9, '#d9706c');
    r.position.set(s * 0.36, 1.68, 0);
    r.rotation.z = -s * 0.62;
    g.add(r);
  }
  const bar = cyl(0.035, 0.035, 1.3, '#7a5a3e', 6);
  bar.rotation.z = Math.PI / 2;
  bar.position.y = 1.4;
  g.add(bar);
  const bucket = new THREE.Group();
  bucket.userData.live = true;
  g.add(bucket);
  const rope = cyl(0.012, 0.012, 1, '#efe8dc', 4);
  rope.castShadow = false;
  bucket.add(rope);
  // the bucket: a flat paper cut-out on the rope, as the figures are (Oscar: "the bucket seems to be solid. maybe make it paper style")
  const pail = new THREE.Mesh(PAIL_GEO, pailMats()[0]);
  pail.customDepthMaterial = pailMats()[1];
  pail.castShadow = true;
  bucket.add(pail);
  S.solid({ x, z, r: 0.68 });
  let dip = 0; // 1 while the bucket is on its way down and up
  const place = () => {
    const d = dip > 0 ? Math.sin(Math.PI * (1 - dip)) : 0,
      top = 1.38,
      py = 1.0 - d * 0.58,
      hook = py + PAIL_H / 2 - 0.01;
    pail.position.y = py;
    rope.scale.y = top - hook;
    rope.position.y = (top + hook) / 2;
  };
  place();
  return {
    g,
    at: S.at([x, z + 1.0]),
    mid: S.at([x, z]),
    draw() {
      if (dip > 0) return false;
      dip = 1;
      return true;
    },
    busy: () => dip > 0,
    step(dt) {
      if (dip > 0) {
        const was = dip;
        dip = Math.max(0, dip - dt / 0.95);
        if (was > 0.5 && dip <= 0.5) {
          S.sfx.splash();
          S.confetti(
            ...S.at([x, z]).flatMap((v, i) => (i ? [y + 0.6, v] : [v])),
            ['#8fc3cc', '#f6efe2', '#6fb0b8'],
            8,
            undefined,
            2
          );
        }
        place();
      }
    }
  };
}

/** a seed packet: a little paper envelope in a colour of its own with a picture of the vegetable on it, like the ones you buy */
const packets = {};
function packetMat(kind) {
  if (packets[kind]) return packets[kind];
  const sp = VEG[kind].held,
    col = { wortel: '#f2c08a', tomaat: '#f4b4b4', kool: '#cfe5b4', pompoen: '#f6d58e' }[kind] || '#f2e6cf';
  const t = new THREE.CanvasTexture(
    cutout(
      100,
      120,
      g => {
        piece(g, col, q => q.roundRect(6, 8, 88, 106, 8), 0.8);
        piece(g, '#fbf5ea', q => q.roundRect(14, 22, 72, 72, 10), 0.4);
        for (let i = 0; i < 5; i++) piece(g, '#fbf5ea', q => q.arc(18 + i * 16, 12, 5, 0, Math.PI * 2), 0.2); // the zigzag top of the packet, torn paper
        g.save();
        g.translate(18, 26);
        g.scale(64 / sp.w, 64 / sp.h);
        sp.draw(g);
        g.restore();
      },
      PAPER,
      1.5
    )
  );
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return (packets[kind] = new THREE.MeshStandardMaterial({
    map: t,
    alphaTest: 0.5,
    side: THREE.DoubleSide,
    roughness: 0.95
  }));
}

export function farm(S, { can: canAt, well: theWell, rows: rowsAt, y = 0, pig = null }) {
  const { girl, sfx } = S;
  /* ---------------- the watering can: a paper card like everything she holds (things.js: empty, full, pouring) ---------------- */
  const can = S.figure('gieter', THINGS.gieter);
  const C = { at: S.at(canAt), held: false, full: 0, hop: 0 };
  can.onTap = () => {
    if (S.playing()) return;
    const down = () => {
      C.held = false;
      girl.poseName = null;
      C.at = [girl.x + girl.face * 0.5, girl.z + 0.15];
    };
    if (C.held) {
      down();
      S.hands.free(C);
      sfx.thud();
    } else
      S.walkThen(
        C.at[0] - 0.35,
        C.at[1] + 0.1,
        () => {
          S.hands.take(C, down);
          C.held = true;
          sfx.hop();
        },
        0.9
      );
  };
  can.act = () => can.setFrame(pour ? 2 : C.full ? 1 : 0);

  /* ---------------- the vegetables: a row of each kind, every plant on its own (Oscar: "growing the vegetables should be one at
     a time not entire row. and if we grow one, we can pick it") ---------------- */
  const cardMats = {},
    cardOf = kind => {
      // the grown plant: its paper drawing standing in the soil
      const sp = VEG[kind].ground;
      if (!cardMats[kind]) {
        const t = new THREE.CanvasTexture(cutout(sp.w, sp.h, sp.draw, PAPER, 1.5));
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 4;
        cardMats[kind] = [
          new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.95 }),
          new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 })
        ];
      }
      const [mat, depth] = cardMats[kind],
        h = sp.size,
        geo = new THREE.PlaneGeometry((h * sp.w) / sp.h, h);
      geo.translate(0, h / 2 - 0.03, 0);
      const m = new THREE.Mesh(geo, mat);
      m.customDepthMaterial = depth;
      m.castShadow = true;
      return m;
    };
  const XS = [-0.8, -0.4, 0, 0.4, 0.8],
    spots = [];
  const rows = rowsAt.map(([rx, rz], n) => {
    const kind = ROWS[n % ROWS.length],
      g = new THREE.Group();
    g.position.set(rx, y, rz);
    S.root.add(g);
    const row = { g, kind, n, mid: S.at([rx, rz]), spots: [] };
    for (const px of XS) {
      const sg = new THREE.Group();
      sg.userData.live = true;
      sg.position.set(px, 0, 0);
      g.add(sg);
      // (a hole, and in it the seed standing up; pulled, the hole stays empty a while)
      const mound = mesh(HOLE, '#6b4a30');
      mound.position.y = 0.021;
      mound.castShadow = false;
      sg.add(mound);
      const seed = new THREE.Mesh(SEED_GEO, seedMats()[0]);
      seed.customDepthMaterial = seedMats()[1];
      seed.castShadow = true;
      seed.position.set(0, -0.005, 0.02);
      seed.rotation.z = ((px * 7.3 + n * 3.1) % 1) * 0.6 - 0.3;
      sg.add(seed);
      const sprout = new THREE.Group();
      sg.add(sprout);
      {
        const a = card(LEAF, 0.02, paper('#86a466'));
        a.position.y = 0.06;
        a.scale.setScalar(0.75);
        sprout.add(a);
        const b = card(LEAF, 0.02, paper('#9bb877'));
        b.position.set(0.04, 0.06, 0.03);
        b.scale.setScalar(0.65);
        b.rotation.y = 0.9;
        sprout.add(b);
      }
      const grown = cardOf(kind);
      grown.position.z = 0.02;
      sg.add(grown);
      const [wx, wz] = S.at([rx + px, rz]);
      const sp = { row, kind, sg, seed, sprout, grown, x: wx, z: wz, stage: 0, grow: 0, back: 0 };
      sp.show = () => {
        seed.visible = sp.stage === 0;
        sprout.visible = sp.stage === 1;
        grown.visible = sp.stage === 2;
        mound.visible = sp.stage !== 2 || kind === 'wortel';
      };
      sp.show();
      S.tap(sg, () => tapSpot(sp));
      row.spots.push(sp);
      spots.push(sp);
    }
    // at the west end of the row, a seed packet on a stick with a picture of what grows here
    {
      const st = cyl(0.016, 0.016, 0.4, '#b08a5e', 5);
      st.position.set(-1.22, 0.2, 0);
      g.add(st);
      const pk = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.36), packetMat(kind));
      pk.position.set(-1.22, 0.46, 0.02);
      pk.rotation.z = n % 2 ? 0.07 : -0.06;
      pk.castShadow = true;
      g.add(pk);
      S.tap(pk, () => tapSpot(row.spots[0]));
    }
    return row;
  });
  const tapNear = hit => {
    const p = hit && hit.point ? [hit.point.x, hit.point.z] : [girl.x, girl.z];
    tapSpot(spots.slice().sort((a, b) => Math.hypot(a.x - p[0], a.z - p[1]) - Math.hypot(b.x - p[0], b.z - p[1]))[0]);
  };
  // the bed: one patch of dug soil under all the rows, a little wider than they are; a tap on it means the nearest plant
  {
    const zs = rowsAt.map(r => r[1]),
      xs0 = rowsAt.map(r => r[0]),
      cx = (Math.min(...xs0) + Math.max(...xs0)) / 2,
      cz = (Math.min(...zs) + Math.max(...zs)) / 2;
    const brx = (Math.max(...xs0) - Math.min(...xs0)) / 2 + 1.75,
      brz = (Math.max(...zs) - Math.min(...zs)) / 2 + 0.9;
    const bed = slab(blob(cx, cz, brx, brz, 520, 40, 0.05), y + 0.02, 0.02, paper(SOIL), paper(SOIL_EDGE));
    S.root.add(bed);
    S.tap(bed, hit => tapNear(hit));
    // crumbs: little torn bits of paper, a shade lighter or darker, lying about between the rows (never on a row)
    const R = rng(521),
      crumbs = new THREE.Group();
    S.root.add(crumbs);
    for (let i = 0, made = 0; i < 200 && made < 30; i++) {
      const a = R() * Math.PI * 2,
        rr = Math.sqrt(R()) * 0.9,
        x = cx + Math.cos(a) * brx * rr,
        z = cz + Math.sin(a) * brz * rr;
      if (zs.some(rz => Math.abs(z - rz) < 0.2)) continue;
      made++;
      const c = slab(
        blob(x, z, 0.04 + R() * 0.04, 0.025 + R() * 0.02, 530 + i, 7, 0.25),
        y + 0.045,
        0.006,
        paper(made % 3 ? '#87613f' : '#b48e66'),
        paper(SOIL_EDGE)
      );
      c.castShadow = false;
      crumbs.add(c);
    }
  }

  /* ---------------- what she pulls: in her hand, given to somebody, or put down (and then the pig comes for it) ---------------- */
  const inHand = Object.fromEntries(
    ROWS.map(k => {
      const f = S.figure('groente-' + k, VEG[k].held);
      f.thing = true;
      f.g.visible = false;
      return [k, f];
    })
  );
  const pool = Object.fromEntries(
    ROWS.map(k => [
      k,
      [0, 1].map(i => {
        const f = S.figure('val-' + k + i, VEG[k].held);
        f.thing = true;
        f.g.visible = false;
        return f;
      })
    ])
  );
  const dropped = []; // { f, kind, x, z, eaten }
  let pour = null,
    flying = null,
    pulled = 0,
    watered = 0,
    held = null,
    fed = 0,
    eatenByPig = 0;
  const me = {},
    hideHeld = () => {
      for (const f of Object.values(inHand)) f.g.visible = false;
    };
  const putDown = () => {
    // she lets go of it: it lies on the ground at her feet
    const kind = held;
    held = null;
    hideHeld();
    girl.poseName = null;
    if (!kind) return;
    const f = pool[kind].find(q => !dropped.some(d => d.f === q)) || dropped.find(d => d.kind === kind && !d.eating).f;
    const old = dropped.findIndex(d => d.f === f);
    if (old >= 0) dropped.splice(old, 1);
    const x = girl.x + girl.face * 0.45,
      z = girl.z + 0.2;
    f.x = x;
    f.z = z;
    f.floatY = f.y = (S.heightAt(x, z) ?? y) + 0.02;
    f.lean = kind === 'wortel' ? girl.face * 1.3 : 0;
    f.g.visible = true;
    sfx.thud();
    const d = { f, kind, x, z, eating: false };
    dropped.push(d);
    f.onTap = () => {
      if (d.eating || held || S.playing()) return;
      S.walkThen(
        d.x - girl.face * 0.3,
        d.z + 0.05,
        () => {
          if (d.eating) return;
          const i = dropped.indexOf(d);
          if (i < 0) return;
          dropped.splice(i, 1);
          f.g.visible = false;
          take(d.kind);
          sfx.hop();
        },
        0.9
      );
    };
  };
  const take = kind => {
    if (held) {
      S.hands.free(me);
      putDown();
    }
    S.hands.take(me, putDown);
    held = kind;
  };
  S.offer(
    who => {
      if (!held) return false;
      const kind = held;
      held = null;
      hideHeld();
      girl.poseName = null;
      S.hands.free(me);
      fed++;
      S.coins.reward('wortel', who.x, (who.y || 0) + 1, who.z);
      who.hopV = 2.6;
      sfx.munch();
      S.confetti(who.x, (who.y || 0) + 0.6, who.z, ['#f4a6c4', '#f8dde4', '#e8893a'], 8, undefined, 2);
      return kind;
    },
    () => held || null
  );
  function tapSpot(sp) {
    if (S.playing() || pour || !sp) return;
    if (sp.stage === 2) {
      S.walkBeside(sp.x, sp.z, () => pull(sp), 0.5, 1.1);
      return;
    } // (beside it, so she does not hide what she does)
    if (sp.stage === 1 || sp.grow) {
      sp.sg.scale.y = 1.3;
      return;
    }
    if (sp.stage !== 0) return;
    if (!C.held || !C.full) {
      can.hopV = 2.6;
      sfx.peep();
      return;
    } // no can, or an empty one: the can gives a hop (she needs the well)
    S.walkBeside(
      sp.x,
      sp.z,
      () => {
        pour = {
          t: 0,
          at: sp,
          done: () => {
            sp.grow = 0.01;
            watered++;
          }
        };
        C.full--;
        sfx.swish(3);
      },
      0.5,
      1.1
    );
  }
  function pull(sp) {
    if (sp.stage !== 2 || flying) return;
    sp.stage = -1;
    sp.back = 30;
    sp.show();
    pulled++;
    sfx.boing();
    if (held) {
      S.hands.free(me);
      putDown();
    }
    S.hands.take(me, putDown);
    flying = { from: new THREE.Vector3(sp.x, y + 0.15, sp.z), kind: sp.kind, t: 0 };
    inHand[sp.kind].g.visible = true; // up it pops, into her hand
  }
  S.tap(theWell.g, () => {
    if (S.playing() || theWell.busy()) return;
    S.walkBeside(
      theWell.mid[0],
      theWell.mid[1],
      () => {
        if (theWell.draw() && C.held)
          setTimeout(() => {
            C.full = 3;
            sfx.chime();
          }, 600);
      },
      1.5,
      0.3
    );
  }); // (beside the well, so the bucket is seen going down; far enough out, and right there, that the can she holds out in front stays clear of the stones)

  return {
    state: () => ({
      carrot: !!held,
      holding: held,
      fed,
      held: C.held,
      full: C.full,
      rows: rows.map(r => ({ kind: r.kind, stages: r.spots.map(sp => sp.stage) })),
      pulled,
      watered,
      can: C.at,
      dropped: dropped.map(d => ({ kind: d.kind, at: [d.x, d.z], eating: d.eating })),
      eatenByPig,
      spots: spots.map(sp => ({ kind: sp.kind, stage: sp.stage, at: [sp.x, sp.z] }))
    }),
    places: { can: [C.at[0] - 0.35, C.at[1] + 0.1], well: theWell.at, row: [spots[0].x, spots[0].z + 0.55] },
    // for other things that want water (the fountain fills the can too; the brambles on the bridge are watered open)
    holding: () => C.held,
    full: () => C.full,
    hint() {
      can.hopV = 2.6;
      sfx.peep();
    },
    fill() {
      if (!C.held) return false;
      C.full = 3;
      sfx.chime();
      return true;
    },
    pourThen(done) {
      if (!C.held || !C.full || pour) return false;
      pour = { t: 0, done };
      C.full--;
      sfx.swish(3);
      return true;
    },
    step({ dt, stepped }) {
      theWell.step(dt);
      // the can: in her hands, or where she left it
      if (C.held && !S.playing()) {
        girl.poseName = 'hold';
        const h = S.hand();
        can.x = h.x + girl.face * 0.08;
        can.z = h.z + 0.04;
        can.floatY = can.y = h.y - 0.2;
        can.face = girl.face;
      } else if (C.held) {
        can.x = girl.x + 0.5;
        can.z = girl.z + 0.3;
        can.floatY = undefined;
        can.face = 1;
      } // she is on a toy: the can waits beside it
      else {
        can.x = C.at[0];
        can.z = C.at[1];
        can.floatY = undefined;
        can.face = 1;
      }
      if (pour) {
        pour.t += dt;
        if (stepped)
          S.confetti(can.x + girl.face * 0.3, can.y + 0.25, can.z, ['#8fd0e0', '#f6efe2'], 2, undefined, 0.4);
        if (pour.t > 1.0) {
          const done = pour.done;
          pour = null;
          done();
        }
      }
      for (const sp of spots) {
        sp.sg.scale.y += (1 - sp.sg.scale.y) * Math.min(1, dt * 8);
        if (sp.grow) {
          sp.grow += dt;
          const st = sp.grow > 1.7 ? 2 : sp.grow > 0.7 ? 1 : 0;
          if (st !== sp.stage) {
            sp.stage = st;
            sp.show();
            sp.sg.scale.y = 0.4;
            sfx.hop();
            if (st === 2) S.confetti(sp.x, y + 0.5, sp.z, ['#9ed9a0', '#f2c65c', '#fbf5ea'], 8, S.starGeo, 1.6);
          }
          if (sp.grow > 1.7) sp.grow = 0;
        }
        if (sp.back > 0) {
          sp.back -= dt;
          if (sp.back <= 0) {
            sp.stage = 0;
            sp.show();
          }
        }
      }
      if (flying) {
        // a pulled vegetable: up out of the soil in a little arc, and into her hand
        const f = inHand[flying.kind];
        flying.t += dt;
        const k = Math.min(1, flying.t / 0.45),
          h = S.hand();
        girl.poseName = 'hold';
        f.x = flying.from.x + (h.x - flying.from.x) * k;
        f.z = flying.from.z + (h.z + 0.05 - flying.from.z) * k;
        f.floatY = f.y = flying.from.y + (h.y - 0.1 - flying.from.y) * k + Math.sin(k * Math.PI) * 0.7;
        f.lean = (1 - k) * 6;
        if (k >= 1) {
          held = flying.kind;
          flying = null;
          f.lean = 0;
        }
      }
      if (held) {
        const f = inHand[held];
        f.g.visible = !S.playing();
        if (f.g.visible) {
          girl.poseName = 'hold';
          const h = S.hand();
          f.x = h.x + girl.face * 0.06;
          f.z = h.z + 0.05;
          f.floatY = f.y = h.y - 0.1;
        }
      }
      // the pig smells it: out of its mud it trots, eats it up, and back it goes
      if (pig && dropped.length && !pig.busy()) {
        const d = dropped[0];
        d.eating = true;
        pig.eat(d.x, d.z, () => {
          d.f.g.visible = false;
          const i = dropped.indexOf(d);
          if (i >= 0) dropped.splice(i, 1);
          eatenByPig++;
          S.coins.reward('varken-eet', d.x, y + 1, d.z);
        });
      }
    }
  };
}

/** the scarecrow: a paper card on its post. A tap and it rocks from side to side, and its three birds (paper too) fly up
 *  and circle, then settle on its arms again (Oscar: they should not go away when she comes close, only when she plays with it) */
export function scarecrow(S, x, y, z) {
  const { girl, sfx } = S,
    [wx, wz] = S.at([x, z]),
    f = S.figure('vogelverschrikker', THINGS.vogelverschrikker);
  f.x = wx;
  f.z = wz;
  S.solid({ x, z, r: 0.12 });
  let wob = 0,
    up = 0,
    calm = 0,
    flights = 0;
  f.onTap = () => {
    wob = 1.6;
    sfx.rustle();
    if (up < 0.3) {
      flights++;
      sfx.flutter();
    }
    calm = 3.5;
  };
  f.act = tick => f.setFrame(wob > 0 ? 1 + (Math.floor(tick / 2) % 2) : 0);
  const arm = f.H * 0.6,
    birds = [-0.55, 0.2, 0.6].map((bx, i) => {
      const b = S.figure('vogel' + (i + 1), THINGS.vogel);
      b.act = tick => b.setFrame(up > 0.15 ? 1 + (tick % 2) : 0);
      return { b, bx, a: i * 2.1, r: 1.3 + i * 0.35, h: 2.4 + i * 0.25 };
    });
  return {
    f,
    state: () => ({ up: up > 0.5, flights, wob: wob > 0 }),
    step({ dt }) {
      calm = Math.max(0, calm - dt);
      up += ((calm > 0 ? 1 : 0) - up) * Math.min(1, dt * 2.2);
      if (up < 0.01) up = 0;
      if (wob > 0) wob -= dt;
      for (const o of birds) {
        o.a += dt * (1.4 + o.r * 0.2);
        const fx = Math.cos(o.a) * o.r,
          fz = Math.sin(o.a) * o.r * 0.6,
          b = o.b;
        b.x = wx + o.bx + (fx - o.bx) * up;
        b.z = wz + 0.06 + fz * up;
        b.floatY = b.y = y + arm + (o.h - arm) * up + (up > 0 ? Math.sin(o.a * 3) * 0.08 * up : 0);
        if (up > 0.15) b.face = -Math.sin(o.a) > 0 ? 1 : -1;
      }
    }
  };
}
