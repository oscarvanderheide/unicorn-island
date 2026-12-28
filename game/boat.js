import { LIGHTHOUSE, starPast } from './loststar.js';
import { islets } from './islets.js';
import { ORIGIN, regenboogLand } from './lands.js';
import { come, home, mine, run } from './sister.js';
// The boat to the rainbow island (Oscar: "in pixel art we had the boat to get to the island where we eat the fruit ...
// bring that back"). A short jetty stands on the beach and one on the rainbow island far out at sea; a little blue rowing
// boat lies at one of them. She sails it herself (Oscar: "we should also be able to control the boat we need to get to
// candy island initially ourselves ... we need to travel further over sea and encounter things"):
//   the boat     a tap (or ✕ near it): she walks out on the jetty and climbs in, her unicorn hops in behind
//   sailing      the stick or the arrows steer as when she walks; a tap on the water rows there, a finger held down on the
//                water steers towards it. The oars go as fast as the boat. Land and jetties stop it (it bumps, gently)
//   arriving     near any jetty the boat glides in by itself and she steps out on it. Every island but the castle's and
//                the snow island has one (Oscar: "keep the jetties at the other islands we can then travel by boat"):
//                the beach, the rainbow island, and the village, the meadow and the forest (jetty.js)
//   far side     if she stands anywhere on a jetty and the boat lies at another, it rows off and comes in to fetch her: at
//                the beach as soon as it can go, at the other islands once she has been on the candy island
//   no oar       at first the boat has none: it lies on the sea's bottom (set-duik.js). Once they have seen the star, she
//                hops in all the same, sits down and rows with her empty hands, till she sees there is nothing in them
//                (`gag`). From then on Captain Ko calls her (captain.js). With the oar found, it lies in the boat and it goes
//   the film     after the last ring the film of the island coming up has the boat (starchase.js), till the sunk island throws it up
// The boat belongs to no island (S.world): it is on the water between them, and never put away with one.
import { THREE, paper, slab, card, whiteEdge, edgeMat, uvGen, paperBump, WATER_Y } from './kit.js';
import { bubbleOver, THOUGHTS } from './bubble.js';
import { ANIMALS2 } from './animals2.js';
import { babyPose } from './figures.js';
import { ROEI, kidPoints } from './kids.js';

const m3 = (geo, col) => {
  const m = new THREE.Mesh(geo, paper(col));
  m.castShadow = m.receiveShadow = true;
  return m;
};
/** the boat's own measure: from its stern to where it narrows to its bow, and half its width. Long and wide enough for three
 *  behind one another: turned any way, nobody's knees or tail come through its sides */
export const HULL_SIZE = { back: -1.28, taper: 0.68, bow: 1.4, wide: 0.42 };
/** who sits where: along the boat from its middle towards its bow, and how high above the water: the girls on the benches,
 *  the unicorn on the floor. Whoever is put in the boat elsewhere (fair-ride.js, fair-cliff.js, starchase.js) goes by this too */
export const SEATS = { uni: -0.84, girl: -0.13, zus: 0.52, bench: 0.26, floor: 0.1 };
/** the unicorn sitting down in the boat, whenever `uni.inBoat` is set and she is seen from the side and does nothing else
 *  (`uni.boatPose`: a film gives her another pose there, fair-cliff.js) */
export function sitsInBoat(uni) {
  if (uni.boatAct) return;
  const act = uni.act;
  uni.boatAct = true;
  uni.act = (...b) => {
    if (uni.inBoat && !uni.walking && !uni.strolling && (uni.view || 'side') === 'side' && uni.H < 1.3)
      uni.setFrame(babyPose(uni.boatPose || 'sit'), 'side');
    else act?.(...b);
  };
}
const REACH = HULL_SIZE.bow + 0.12; // (how far before its middle the bow meets what is there)
const SPEED = 3.4,
  TURN = 2.4,
  DOCK = 2.8;
// the hull's paint: blue planks with darker seams, a cream band along the top with little pink dots, as if painted on card
const HULL = (() => {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const x = c.getContext('2d');
  x.fillStyle = '#8fc3e0';
  x.fillRect(0, 0, 512, 160);
  x.strokeStyle = '#6ea3c4';
  x.lineWidth = 3;
  for (const y of [62, 92, 122]) {
    x.beginPath();
    x.moveTo(0, y);
    for (let i = 0; i <= 16; i++) x.lineTo(i * 32, y + Math.sin(i * 1.7 + y) * 1.2);
    x.stroke();
  }
  x.fillStyle = '#fbf5ea';
  x.fillRect(0, 0, 512, 34);
  x.fillStyle = '#5f8fb0';
  x.fillRect(0, 34, 512, 4);
  x.fillStyle = '#f4a6c4';
  for (let i = 0; i < 12; i++) {
    x.beginPath();
    x.arc(22 + i * 42, 17, 5, 0, Math.PI * 2);
    x.fill();
  }
  x.strokeStyle = 'rgba(40,60,90,.25)';
  x.lineWidth = 2;
  x.setLineDash([6, 7]);
  x.beginPath();
  x.moveTo(0, 46);
  x.lineTo(512, 46);
  x.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, bumpMap: paperBump, bumpScale: 0.6 });
})();
/** a piece of card with a picture on both faces, stretched over its outline (the picture's top at the card's top) */
function paintedCard(pts, t, mat, edge) {
  const x0 = Math.min(...pts.map(p => p[0])),
    side = uvGen(t);
  const geo = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, b))), {
    depth: t,
    bevelEnabled: false,
    curveSegments: 4,
    UVGenerator: {
      generateTopUV: (gg, v, a, b, c2) =>
        [a, b, c2].map(i => new THREE.Vector2((v[i * 3] - x0) / 1.2, (v[i * 3 + 1] + 0.18) / 0.62)),
      generateSideWallUV: side.generateSideWallUV
    }
  });
  geo.translate(0, 0, -t / 2);
  const m = new THREE.Mesh(geo, [mat, edge]);
  m.castShadow = m.receiveShadow = true;
  return m;
}
/** the boat's oar, cut from card and lying flat: the handle's end at +.6, the blade's middle at -.62 (the parrot drags it: parrotoar.js) */
export function paperOar() {
  const o = new THREE.Group(),
    flat = m => {
      m.rotation.x = -Math.PI / 2;
      o.add(m);
      return m;
    };
  flat(
    card(
      [
        [-0.47, -0.028],
        [0.6, -0.028],
        [0.6, 0.028],
        [-0.47, 0.028]
      ],
      0.035,
      paper('#c79a66'),
      edgeMat
    )
  );
  flat(
    card(
      [
        [-0.47, -0.05],
        [-0.8, -0.085],
        [-0.86, 0],
        [-0.8, 0.085],
        [-0.47, 0.05]
      ],
      0.03,
      paper('#e98f8f'),
      whiteEdge
    )
  );
  flat(
    card(
      [
        [0.48, -0.04],
        [0.62, -0.04],
        [0.62, 0.04],
        [0.48, 0.04]
      ],
      0.045,
      paper('#8d6a48'),
      edgeMat
    )
  ).position.y = 0.005; // (the grip)
  return o;
}

/** `ends0`: the beach's and the rainbow island's jetties in the world's measure, each { name, stand: [x, z] where she gets in
 *  and out, moor: [x, z] where the boat lies, long: how far
 *  its planks run back to the land }; the other islands' come from S.shared.jetties (jetty.js), when they are built */
export function ferry(S, ends0) {
  const { girl, uni, sfx } = S,
    g = new THREE.Group();
  S.world(g);
  // the boat cut from card (Oscar, 2026-11-30: "the boat would be better with a paper design"): two sides and a stern of
  // painted card with white cut edges, the bow swept up to a point, a floor, two seats, one oar (the parrot takes it)
  {
    const side = (pts, x, z, ry) => {
      const m = paintedCard(pts, 0.03, HULL, whiteEdge);
      m.position.set(x, 0, z);
      m.rotation.y = ry;
      g.add(m);
      return m;
    };
    const { back, taper, bow, wide } = HULL_SIZE,
      LS = taper - back,
      L = Math.hypot(bow - taper, wide);
    for (const s of [-1, 1]) {
      side(
        [
          [0, 0.03],
          [0.06, -0.05],
          [0.16, -0.08],
          [LS, -0.08],
          [LS, 0.37],
          [1.1, 0.35],
          [0.35, 0.38],
          [0, 0.44]
        ],
        back,
        s * wide,
        0
      ); // (the long side, the stern a little up)
      side(
        [
          [0, -0.08],
          [L * 0.54, -0.06],
          [L * 0.85, 0.03],
          [L, 0.17],
          [L + 0.03, 0.42],
          [L - 0.02, 0.54],
          [L * 0.64, 0.42],
          [0, 0.37]
        ],
        taper,
        s * wide,
        Math.atan2(s * wide, bow - taper)
      ); // (to the bow, swept up)
    }
    side(
      [
        [0, 0.02],
        [0.1, -0.08],
        [2 * wide - 0.1, -0.08],
        [2 * wide, 0.02],
        [2 * wide, 0.44],
        [wide, 0.4],
        [0, 0.44]
      ],
      back,
      -wide,
      -Math.PI / 2
    ); // the stern
    const top = [
      [back, -wide + 0.01],
      [taper, -wide + 0.01],
      [bow - 0.01, 0],
      [taper, wide - 0.01],
      [back, wide - 0.01]
    ];
    g.add(slab(top, -0.05, 0.03, paper('#7fb2d2'), whiteEdge));
    g.add(
      slab(
        top.map(([x, z]) => [x * 0.96, z * 0.94]),
        SEATS.floor,
        0.03,
        paper('#e8d5b0'),
        whiteEdge
      )
    ); // the floor inside
    // two benches, well below the edge: whoever sits there sits in the boat, not on it
    for (const px of [SEATS.girl, SEATS.zus])
      g.add(
        slab(
          [
            [px - 0.1, -wide + 0.02],
            [px + 0.1, -wide + 0.02],
            [px + 0.1, wide - 0.02],
            [px - 0.1, wide - 0.02]
          ],
          SEATS.bench,
          0.04,
          paper('#d9b384'),
          whiteEdge
        )
      );
  }
  // (at rest it lies on the edge at her side)
  const OAR_Z = HULL_SIZE.wide - 0.04,
    oars = [{ o: paperOar(), s: 1 }];
  oars[0].o.position.set(0.05, 0.42, OAR_Z);
  g.add(oars[0].o); // (one oar, on her side)
  // a little pennant on a stick at the bow, so she can see which way it points
  {
    const st = m3(new THREE.CylinderGeometry(0.012, 0.012, 0.46, 5), '#8d6a48');
    // (short: coming towards us it stands before her sister in the bow, below her face)
    st.position.set(HULL_SIZE.bow - 0.08, 0.68, -0.04);
    g.add(st);
    const fl = new THREE.Mesh(
      new THREE.ShapeGeometry(
        new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(-0.32, -0.08), new THREE.Vector2(0, -0.16)])
      ),
      paper('#f4a6c4', { side: THREE.DoubleSide })
    );
    fl.position.set(HULL_SIZE.bow - 0.08, 0.9, -0.04);
    fl.userData.live = true;
    g.add(fl);
    g.userData.flag = fl;
  }
  const think = bubbleOver(S, 'gedachte-roeispanen', THOUGHTS.roeispanen, 0, 1.1),
    // (before Captain Ko has told where it lies: just an oar)
    thinkOar = bubbleOver(S, 'gedachte-roeispaan', THOUGHTS.roeispaan, 0, 1.1),
    thinkParrot = bubbleOver(S, 'gedachte-papegaai', ANIMALS2.papegaai, 0, 1.1),
    // (before they have been up the lighthouse she does not know where to go yet: it blinks, so she thinks of that first.
    // Oscar, 2026-12-22. Also in a later round, when the boat has its oar already)
    thinkLight = bubbleOver(S, 'gedachte-vuurtoren', LIGHTHOUSE, 0, 1.2),
    knows = () => S.quest.stage !== 'baby' || starPast(S.gear, 'seen'),
    wish = secs =>
      (!knows()
        ? thinkLight
        : S.gear.parrotOar === 'taken'
          ? thinkParrot
          : S.gear.oars || S.gear.snorkel || S.gear.treasureMap
            ? think
            : thinkOar
      ).show(secs, girl),
    // the star seen, and never an oar yet: she tries the boat with empty hands
    bare = () => knows() && !S.gear.oars && ends[at].name === 'strand',
    oarsOk = () => !!S.gear.oars && S.gear.parrotOar !== 'taken' && S.gear.parrotOar !== 'water';
  /* ('water': thrown out of the boat when the candy island rose, it floats by the jetty: parrotoar.js) */ let wished = 0,
    oarGone = false,
    oarOut = 0,
    nearBy = false,
    bob = 0; // (the parrot on the candy island has one of them: parrotoar.js)
  let at = 0,
    mode = null,
    t = 0,
    from = null,
    to = null,
    crossings = 0,
    empty = false,
    wait = 0,
    left = false,
    wide = false,
    bumps = 0,
    fetchTo = -1;
  let ends = ends0,
    aboard = false;
  const allEnds = () => {
    const more = (S.shared.jetties || []).filter(j => !ends0.some(e => e.name === j.name));
    if (ends.length !== ends0.length + more.length) ends = [...ends0, ...more];
    return ends;
  };
  const isles = regenboogLand().isles,
    discoveries = islets(S, [ORIGIN.regenboog[0] + isles[0], ORIGIN.regenboog[1] + isles[1]]);
  const boat = { x: 0, z: 0, a: 0, v: 0 }; // where the boat is and which way it points (a: as atan2(-dz, dx), so rotation.y = a)
  const dock = i => {
    const [mx, mz] = ends[i].moor,
      [sx, sz] = ends[i].stand;
    return { x: mx, z: mz, a: Math.atan2(-(mz - sz), mx - sx) };
  }; // moored: its bow out to sea, ready to go (Oscar, 2026-11-30: at the beach it lay with its bow to the jetty, and had to be turned right round before she could row east)
  // how high a sister's seat is in it (her hem just on the bench), and how far the waves lift it now
  const BENCH = SEATS.bench - 0.01,
    FLOOR = SEATS.floor + 0.005;
  sitsInBoat(uni);
  /* which side of them we see: from the side, or when it goes away from us or towards us from the back or the front. Then
     she and her sister sit a little to either side, so that neither is hidden behind the other. `oarSide`: the side of the
     boat (1 or -1 along its own z) her oar is on: ours, and it stays there while we see her back or her front */
  const LOOK = new THREE.Vector3();
  let seen = 'side',
    oarSide = 1,
    apart = 0;
  const turned = () => {
    S.camera.getWorldDirection(LOOK);
    const l = Math.hypot(LOOK.x, LOOK.z) || 1,
      vx = LOOK.x / l,
      vz = LOOK.z / l,
      fx = Math.cos(boat.a),
      fz = -Math.sin(boat.a),
      across = fx * -vz + fz * vx,
      away = fx * vx + fz * vz;
    seen = Math.abs(across) > (seen === 'side' ? 0.55 : 0.63) ? 'side' : away > 0 ? 'back' : 'front';
    if (seen === 'side') oarSide = across > 0 ? 1 : -1;
    const k = Math.max(0, Math.min(1, (Math.abs(away) - 0.84) / 0.13));
    apart = k * k * (3 - 2 * k);
    return Math.sign(across) || 1;
  };
  /** a spot in the boat: `along` towards its bow, `off` to its side */
  const inIt = (along, off = 0) => {
    const c = Math.cos(boat.a),
      n = Math.sin(boat.a);
    return [boat.x + c * along + n * off, boat.z - n * along + c * off];
  };
  let sway = 0;
  const place = (x, z, a, bob) => {
    boat.x = x;
    boat.z = z;
    boat.a = a;
    sway = bob;
    g.position.set(x, WATER_Y + bob, z);
    g.rotation.set(0, a, Math.sin(bob * 9) * 0.05);
  };
  {
    const d = dock(0);
    place(d.x, d.z, d.a, 0);
  }
  const oarsGo = (k, time) => {
    for (const { o, s } of oars) {
      o.position.set(0.05 + oarOut, 0.42, OAR_Z);
      o.rotation.set(0, s * (0.2 + Math.sin(time * 4.4) * 0.45 * k), Math.cos(time * 4.4) * 0.12 * k);
    }
  };
  /* rowing (Oscar, 2026-11-30: "its just the oar moving but not connected at all to the character"): the oar turns in a
     rowlock on the boat's side towards us, its grip always in her hands. She rocks forward and back as she pulls, her hands
     a little up as the blade dips, so it is her pulling that sweeps the blade through the water. `k`: how hard (0 at rest:
     she just holds it) */
  const P0 = new THREE.Vector3(),
    H0 = new THREE.Vector3(),
    U0 = new THREE.Vector3(),
    X1 = new THREE.Vector3(1, 0, 0);
  /* her fists close round the oar: her own drawing once more, only the two round bits of it where her hands are, before the
     oar. Hung on her card, and moved towards the camera along its own line of sight, so it lies exactly over itself */
  const ROUND = 16,
    fistGeo = new THREE.BufferGeometry(),
    fists = new THREE.Mesh(fistGeo, girl.mat),
    EYE = new THREE.Vector3(),
    SHIFT = new THREE.Matrix4();
  {
    const n = 2 * (ROUND + 1),
      idx = [];
    for (const k of ['position', 'normal', 'uv'])
      fistGeo.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * (k === 'uv' ? 2 : 3)), k === 'uv' ? 2 : 3));
    for (let i = 0; i < n; i++) fistGeo.attributes.normal.setXYZ(i, 0, 0, 1);
    for (const at of [0, ROUND + 1])
      for (let i = 0; i < ROUND; i++) idx.push(at, at + 1 + i, at + 1 + ((i + 1) % ROUND));
    fistGeo.setIndex(idx);
    fists.matrixAutoUpdate = false;
    fists.frustumCulled = false;
    fists.visible = false;
    fists.raycast = () => {};
    girl.mesh.add(fists);
  }
  let fistsOf = '';
  const closeFists = () => {
    fists.visible = !!mode && girl.drawnPose === 'vaar' && girl.drawnView !== 'back' && oars[0].o.visible;
    if (!fists.visible) return;
    const key = `${girl.kid}|${girl.drawnView}|${girl.frame}`;
    if (key !== fistsOf) {
      fistsOf = key;
      const { position, uv } = fistGeo.attributes;
      kidPoints(girl.kid, girl.drawnView, 'vaar', girl.frame).fists.forEach(([x, y], j) => {
        for (let i = 0; i <= ROUND; i++) {
          const a = (i / ROUND) * Math.PI * 2,
            u = (x + (i ? Math.cos(a) * 8.6 : 0)) / girl.w,
            v = 1 - (y + (i ? -Math.sin(a) * 8.6 : 0)) / girl.h;
          position.setXYZ(j * (ROUND + 1) + i, (u - 0.5) * girl.W, v * girl.H, 0);
          uv.setXY(j * (ROUND + 1) + i, u, v);
        }
      });
      position.needsUpdate = uv.needsUpdate = true;
    }
    girl.g.updateMatrixWorld(true);
    girl.mesh.worldToLocal(S.camera.getWorldPosition(EYE));
    const k = 1 - 0.13 / EYE.length();
    fists.matrix.makeTranslation(EYE.x, EYE.y, EYE.z);
    fists.matrix.multiply(SHIFT.makeScale(k, k, k)).multiply(SHIFT.makeTranslation(-EYE.x, -EYE.y, -EYE.z));
    fists.matrixWorldNeedsUpdate = true;
  };
  let ph = 0,
    washT = 0;
  const rowing = (k, dt) => {
    const ph0 = ph;
    ph += dt * (2.4 + 3 * k) * (k > 0.05 ? 1 : 0);
    const c = Math.cos(ph) * k,
      fx = Math.cos(boat.a),
      fz = -Math.sin(boat.a);
    girl.x += fx * c * 0.09;
    girl.z += fz * c * 0.09;
    girl.lift += Math.max(0, Math.sin(ph)) * 0.05 * k;
    girl.lean = seen === 'side' ? -c * 0.09 * girl.face : 0;
    const o = oars[0].o;
    if (oarOut) {
      oarsGo(0, 0);
      return;
    } // (the parrot has hold of it: parrotoar.js)
    girl.poseName = 'vaar';
    girl.stroke = Math.floor((((ph / (Math.PI * 2)) % 1) + 1) * ROEI) % ROEI;
    const h = S.hand();
    H0.set(h.x, h.y, h.z);
    g.updateMatrixWorld(true);
    g.worldToLocal(H0);
    // (over the edge a little behind her hands; seen from the back or the front, a little before her)
    P0.set(SEATS.girl + (girl.view === 'side' ? -0.12 : 0.1), 0.39, oarSide * HULL_SIZE.wide);
    U0.subVectors(H0, P0);
    if (U0.lengthSq() < 0.01) U0.set(1, 0.3, 0);
    U0.normalize();
    o.quaternion.setFromUnitVectors(X1, U0);
    // (wholly before her card, and her fists before it again: `fists`)
    S.camera.getWorldDirection(LOOK);
    if (girl.view !== 'back') H0.set(h.x - LOOK.x * 0.04, h.y - LOOK.y * 0.04, h.z - LOOK.z * 0.04);
    else H0.set(h.x, h.y, h.z);
    g.worldToLocal(H0);
    o.position.copy(H0).addScaledVector(U0, -0.55); // (the grip's end, at +.6 along the oar, in her hands; the shaft through the rowlock)
    // the blade throws up a few drops where it goes in and where it comes out (not while the whale's fountain holds the boat up)
    const half = Math.floor(ph / Math.PI);
    if (half !== Math.floor(ph0 / Math.PI) && k > 0.2 && up < 0.05) {
      P0.copy(H0).addScaledVector(U0, -1.3);
      g.localToWorld(P0);
      S.drops(P0.x, WATER_Y + 0.06, P0.z + 0.05, half % 2 ? 5 : 3, half % 2 ? 2 : 1.5, -fx * 0.5, -fz * 0.5, 1);
    }
  };
  /** under way: a drop or two off both sides of the bow (they go along with it), and a few behind */
  const wash = dt => {
    if (boat.v < 0.8) return;
    washT += dt;
    if (washT < 0.34) return;
    washT = 0;
    const fx = Math.cos(boat.a),
      fz = -Math.sin(boat.a);
    for (const s of [0.24, -0.24])
      S.drops(
        boat.x + fx * REACH - fz * s,
        WATER_Y + 0.06,
        boat.z + fz * REACH + fx * s,
        2,
        1.6,
        fx * boat.v - fz * s * 4,
        fz * boat.v + fx * s * 4,
        1
      );
    S.drops(boat.x + fx * (HULL_SIZE.back - 0.1), WATER_Y + 0.06, boat.z + fz * (HULL_SIZE.back - 0.1) + 0.1, 2, 1.4, 0, 0, 1);
  };
  // (how high the boat is lifted above the water: what an `auto` returns may say `up`, the whale's fountain)
  let up = 0;
  /* the third seat: her sister in the bow, while she goes along (`crew`; from the fair's splash until they know they want to
     fly). She runs up to the end of the planks, hops in after them and out again. On the fair she stays with them
     (fair-along.js), elsewhere she runs home as after any other moment (sister.js) */
  const crewSeat = {};
  let crewOn = false,
    hopK = 0,
    hopFrom = null;
  /** (a spot on the planks, so far back from where she gets in) */
  const inland = (i, d) => {
    const [ox, oz] = outOf(i),
      [sx, sz] = ends[i].stand,
      l = Math.min(d, ends[i].long || 1.2);
    return [sx - ox * l, sz - oz * l];
  };
  const boardSister = dt => {
    const z = S.zus();
    if (!crewOn || !z) return true;
    if (!mine(S, crewSeat)) come(S, crewSeat, inland(at, 1.6), { far: 7 });
    z.ownerSet = S.where();
    if (!hopFrom) {
      if (!run(z, ...ends[at].stand, dt, 3.8) && t < 5) return false;
      hopFrom = [z.x, z.z];
      hopK = 0;
    }
    hopK = Math.min(1, hopK + dt / 0.5);
    seatSister(hopK, hopFrom);
    return hopK >= 1;
  };
  const seatSister = (k = 1, [sx, sz] = ends[at].stand) => {
    const z = S.zus();
    if (!crewOn || !z) return;
    if (!mine(S, crewSeat)) come(S, crewSeat, inIt(SEATS.zus));
    // (the boat takes her past one island after another: that is no going away)
    z.ownerSet = S.where();
    onBench(z, k, sx, sz);
  };
  /** her sister on the bench in the bow (`k` under 1: on her way there from (sx, sz)) */
  const onBench = (z, k = 1, sx = 0, sz = 0) => {
    const face = turned(),
      [bx, bz] = inIt(SEATS.zus, -oarSide * 0.15 * apart);
    z.x = k < 1 ? sx + (bx - sx) * k : bx;
    z.z = k < 1 ? sz + (bz - sz) * k : bz;
    z.lift = (WATER_Y + BENCH + sway + up - (z.y || 0)) * k + (k < 1 ? Math.sin(k * Math.PI) * 0.4 : 0);
    z.poseName = k > 0.5 ? 'boot' : null;
    z.view = k < 1 ? 'side' : seen;
    z.walking = false;
    z.face = face;
  };
  const seat = (both = true) => {
    // she sits in the middle, her unicorn behind her
    const face = turned();
    [girl.x, girl.z] = inIt(SEATS.girl, oarSide * 0.15 * apart);
    girl.lift = WATER_Y + BENCH + sway + up - girl.y;
    girl.poseName = 'boot';
    girl.view = seen;
    girl.face = face;
    if (both && !uni.away) {
      uni.busy = true;
      [uni.x, uni.z] = inIt(SEATS.uni, -oarSide * 0.1 * apart);
      uni.lift = WATER_Y + FLOOR + sway + up - uni.y;
      uni.face = face;
      uni.view = seen;
      uni.inBoat = true;
    }
    seatSister();
  };
  const SAIL = { span: 19, tall: 12, rise: 0.46, riseTall: 0.62, dof: 0.35, range: 4, fx: 1, fz: 1, lag: 1 },
    LOW = {
      span: 9.5,
      tall: 6.5,
      rise: 0.1,
      riseTall: 0.16,
      ly: 0.5,
      yaw: -0.85,
      dof: 0.5,
      range: 3,
      fx: 1,
      fz: 1,
      lag: 1
    }; // (yaw: from the south-west, so the island stands before her)
  // (the voyage may take the camera for a while: { look, shot, rate }, or the boat itself: { step(dt) => { x, z, a, pull,
  //  shake, free, after() } }, the film after the last ring, starchase.js)
  let cine = null,
    auto = null;
  // the island rising under the boat (voyage.js): a rumble, then the boat is thrown up into the sky; she and her unicorn fly
  // in a high arc, she down to the landing in the jungle (set-regenboog.js, S.shared.rainbow), it and the boat out of the
  // picture: she is alone there, and the boat is kept out of sight until the last parcel is open (`boatTo`, `hide`)
  let blastQ = null,
    boarding;
  const remember = () => {
    S.gear.boat = ends[at].name;
  }; // (where the boat lies is kept in the save: she is never left on an island without it)
  /** (up the lighthouse the boat is not to be seen, and on the fair it is a secret until its parcel is opened: hidden, it
   *  comes to nobody and takes nobody along) */
  // (more that the bow runs up against than land and sandbanks: [(x, z) => boolean], fair-cliff.js)
  const blockers = [];
  let away = false,
    fresh = false;
  const hidden = b => {
    away = !!b;
    g.visible = !b;
  };
  const friends = []; // who may be tapped from the boat: [{ f: a figure, now(): just now }] (voyage.js: the turtle, the whale)
  const toy = {
    // (any other tap out there steers)
    lets: obj => {
      for (let q = obj; q; q = q.parent) if (friends.some(p => p.f.g === q && (!p.now || p.now()))) return true;
      return false;
    },
    look: [0, 0],
    shot: SAIL,
    rate: 1.2,
    steer: true,
    aim: discoveries.aim,
    at: () => [boat.x, boat.z],
    step(dt, inp) {
      t += dt;
      if (mode === 'in') {
        // she climbs in from the jetty, her unicorn hops in behind
        const k = Math.min(1, t / 0.5),
          [sx, sz] = ends[at].stand;
        const [bx, bz] = inIt(SEATS.girl),
          [ux, uz] = inIt(SEATS.uni);
        girl.x = sx + (bx - sx) * k;
        girl.z = sz + (bz - sz) * k;
        girl.lift = Math.sin(k * Math.PI) * 0.4 + (WATER_Y + BENCH - girl.y) * k;
        girl.poseName = k > 0.5 ? 'boot' : null;
        girl.view = 'side';
        if (!uni.away) {
          uni.busy = true;
          uni.x = boarding[0] + (ux - boarding[0]) * k;
          uni.z = boarding[1] + (uz - boarding[1]) * k;
          uni.lift = Math.sin(k * Math.PI) * 0.5 + (WATER_Y + FLOOR - uni.y) * k;
          uni.inBoat = k > 0.7;
        }
        const all = boardSister(dt);
        if (k >= 1 && all) {
          mode = 'sail';
          t = 0;
          left = false;
          wide = false;
          boat.v = 0;
          sfx.splash();
          for (const s of [-0.7, 0.7]) S.drops(boat.x + s, WATER_Y + 0.06, boat.z + 0.4, 4, 1.8, 0, 0, 1);
        }
        return;
      } // (from here her hands are on the oar: rowing)
      if (mode === 'sail' && auto) {
        const q = auto.step(dt);
        // (the film is over: the island has thrown them up, or they sail on from where they are)
        if (!q) {
          up = 0;
          if (mode === 'sail') auto = cine = null;
          return;
        }
        up = q.up || 0;
        boat.v = q.pull * SPEED;
        place(
          q.x,
          q.z,
          q.a,
          Math.sin(t * 3) * 0.03 + (Math.sin(t * 29) * 0.05 + Math.sin(t * 17) * 0.03) * (q.shake || 0)
        );
        g.position.y += up;
        // (`rock`: how far its bow is up, its stern down)
        g.rotation.z += q.rock || 0;
        seat();
        // (the film may have her look at us: her hands and the oar go along)
        if (q.view) girl.view = q.view;
        if (q.free) oarsGo(0, 0);
        else rowing(q.pull, dt);
        q.after?.();
        if (cine) {
          toy.look = cine.look;
          toy.shot = cine.shot;
          toy.rate = cine.rate || 0.5;
        } else {
          toy.look = [boat.x + Math.cos(boat.a) * 2.5, boat.z - Math.sin(boat.a) * 1.5];
          toy.shot = SAIL;
          toy.rate = 1.2;
        }
        return;
      }
      if (mode === 'sail') {
        // steering: turn towards where she wants to go, row faster the straighter the boat points there; let go and it drifts to a stop
        const m = discoveries.steer(boat, inp.move, inp.destination);
        // (put down in it beside the jetty, `launch`: a push or a tap towards the planks and they climb out)
        if (fresh && m) {
          const [ox, oz] = outOf(at);
          if (m[0] * ox + m[1] * oz < -0.5) {
            fresh = false;
            mode = 'dock';
            t = 0;
            from = { ...boat };
            to = dock(at);
            return;
          }
        }
        if (left) fresh = false;
        if (m) {
          const want = Math.atan2(-m[1], m[0]);
          let d = want - boat.a;
          d = Math.atan2(Math.sin(d), Math.cos(d));
          boat.a += Math.sign(d) * Math.min(Math.abs(d), TURN * dt);
          boat.v += (SPEED * Math.max(0.25, Math.cos(d)) - boat.v) * Math.min(1, dt * 1.6);
        } else boat.v *= Math.exp(-dt * 1.1);
        const fx = Math.cos(boat.a),
          fz = -Math.sin(boat.a);
        let nx = boat.x + fx * boat.v * dt,
          nz = boat.z + fz * boat.v * dt;
        if (
          discoveries.blocked(nx + fx * REACH, nz + fz * REACH) ||
          blockers.some(b => b(nx + fx * REACH, nz + fz * REACH))
        ) {
          boat.v = 0;
          nx = boat.x;
          nz = boat.z;
        }
        // land ahead (the bow and both sides of it): it bumps and stops
        let bumped = false;
        if (boat.v > 0.05 && [0, 0.45, -0.45].some(o => S.dry(nx + fx * REACH - fz * o, nz + fz * REACH + fx * o))) {
          bumped = true;
          if (boat.v > 0.8) {
            sfx.thud();
            bumps++;
            S.confetti(nx + fx * REACH, WATER_Y + 0.2, nz + fz * REACH, ['#cfeaf0', '#f6efe2'], 8, undefined, 1.6);
          }
          boat.v = 0;
        } else place(nx, nz, boat.a, Math.sin(t * 3) * 0.03);
        if (Math.hypot(boat.x - ends[at].moor[0], boat.z - ends[at].moor[1]) > DOCK + 2) left = true;
        if (Math.hypot(boat.x - ends[at].moor[0], boat.z - ends[at].moor[1]) > 14) wide = true;
        if (boat.v > 0.8 && Math.floor(t * 1.6) !== Math.floor((t - dt) * 1.6)) {
          sfx.swish(1);
        }
        wash(dt);
        seat();
        rowing(Math.min(1, boat.v / SPEED), dt);
        toy.look = [boat.x + fx * 2.5, boat.z + fz * 1.5];
        // the camera: as the voyage asks (the island rising: far back), or low over the water as she comes in to a jetty far out,
        // so the island stands tall over her (Oscar: "when we get close to the part where we can park our boat we can get the
        // camera low again for a different sensation of scale"). Only coming in, not setting out from it (Oscar: "when leaving
        // candy island by boat the camera is close to us but its really hard to go west towards the rings": the low shot looks
        // from the south-west, so left on the screen was north-west and the boat sailed off the screen's edge)
        const far = ends.findIndex(
          (e, i) =>
            e.low &&
            (i !== at || wide) &&
            Math.hypot(boat.x - e.moor[0], boat.z - e.moor[1]) < 13 &&
            (!e.open || e.open())
        );
        if (cine) {
          toy.look = cine.look;
          toy.shot = cine.shot;
          toy.rate = cine.rate || 0.5;
        } else if (far >= 0) {
          const [jx, jz] = ends[far].moor;
          toy.look = [boat.x * 0.4 + jx * 0.6, boat.z * 0.4 + jz * 0.6];
          toy.shot = LOW;
          toy.rate = 0.8;
        } else {
          toy.shot = SAIL;
          toy.rate = 1.2;
        }
        // near a jetty (the other one, or back at her own once she has been out): in it glides by itself. Bumping into the
        // jetty, or the shore beside it, counts as coming in too (Oscar: "cant seem to enter the jetty from boat at meadow
        // island": coming at it from the side, the boat ran into its planks short of where it glides in, and just stopped)
        for (let i = 0; i < ends.length; i++) {
          if (i === at && !left) continue;
          if (ends[i].open && !ends[i].open()) continue;
          if (Math.hypot(boat.x - ends[i].moor[0], boat.z - ends[i].moor[1]) < (bumped ? DOCK + 3.2 : DOCK)) {
            mode = 'dock';
            t = 0;
            from = { ...boat };
            to = dock(i);
            at = i;
            remember();
            sfx.chime();
            break;
          }
        }
        return;
      }
      if (mode === 'blast') {
        const B = blastQ;
        B.t += dt;
        const T = B.t;
        if (T < B.wait) {
          // the rumble: the water boils round the boat, it shakes
          place(boat.x, boat.z, boat.a, Math.sin(T * 34) * 0.05 * T);
          seat();
          boat.v = 0;
          oarsGo(0, t);
          if (Math.floor(T * 8) !== Math.floor((T - dt) * 8)) {
            const a = Math.random() * 6.283,
              r = 1 + Math.random() * 1.5;
            S.confetti(
              boat.x + Math.cos(a) * r,
              WATER_Y + 0.1,
              boat.z + Math.sin(a) * r,
              ['#cfeaf0', '#ffffff', '#9fd3e0'],
              6,
              undefined,
              2.4
            );
            sfx.splash();
          }
          toy.look = [boat.x, boat.z];
          toy.shot = { span: 15, tall: 10, rise: 0.3, riseTall: 0.45, dof: 0.3, range: 5, fx: 1, fz: 1, lag: 1 };
          toy.rate = 1.2;
          return;
        }
        if (!B.up) {
          B.up = true;
          // (her sister flies off too, over the back of the island into the haze: from here she is away)
          B.mate = mine(S, crewSeat) ? S.zus() : null;
          if (B.mate) B.from2 = [B.mate.x, B.mate.z];
          B.from = { x: boat.x, z: boat.z, a: boat.a, ux: uni.x, uz: uni.z, gx: girl.x, gz: girl.z };
          B.onUp();
          sfx.whoosh();
          S.confetti(boat.x, WATER_Y + 0.8, boat.z, ['#cfeaf0', '#ffffff', '#9fd3e0', '#8fc3e0'], 30, undefined, 4.2);
        }
        const e3 = q => (q >= 1 ? 1 : q <= 0 ? 0 : q * q * (3 - 2 * q)),
          // (off in a third of a second, not in one frame)
          since = T - B.wait,
          // (onto the fair: longer in the air, so there is time to see who flies where)
          k = Math.min(1, (since < 0.35 ? (since * since) / 0.7 : since - 0.175) / (B.boatTo ? 4.8 : 3.45)),
          e = k,
          top = 8.5,
          [tx, ty, tz] = B.to; // (up high, then down onto the arch's top)
        const gy = WATER_Y + BENCH + (ty - WATER_Y - BENCH) * e + Math.sin(k * Math.PI) * top;
        // (into the sea before the shore: first south, over the water, and then along it. Straight there the camera went through the jungle's treetops)
        girl.x = B.from.gx + (tx - B.from.gx) * (B.wet ? Math.pow(e, 1.7) : e);
        girl.z = B.from.gz + (tz - B.from.gz) * (B.wet ? 1 - Math.pow(1 - Math.min(1, e / 0.75), 1.8) : e);
        girl.lift = gy - girl.y;
        girl.view = 'side';
        girl.face = tx >= B.from.x ? 1 : -1;
        // (`wet`: into the sea she comes down as she flew, with both arms up)
        girl.poseName = k < 0.8 || B.wet ? 'up' : 'sit';
        uni.inBoat = false;
        girl.lean = k < 0.8 ? (-k / 0.8) * Math.PI * 2 * girl.face : 0; // (a somersault on the way)
        if (!uni.away) {
          const ku = Math.min(1, k * 1.02),
            [ux, uz] = B.uniTo,
            uy = WATER_Y + FLOOR + (B.uniY - WATER_Y - FLOOR) * ku + Math.sin(ku * Math.PI) * (top - 1);
          uni.busy = true;
          uni.x = B.from.ux + (ux - B.from.ux) * ku;
          uni.z = B.from.uz + (uz - B.from.uz) * ku;
          uni.lift = uy - uni.y;
          uni.face = girl.face;
          uni.lean = Math.sin(k * Math.PI) * 0.4 * -uni.face;
        }
        if (B.mate) {
          const z = B.mate,
            [ux, uz] = B.uniTo;
          z.ownerSet = S.where();
          z.x = B.from2[0] + (ux + 14 - B.from2[0]) * k;
          z.z = B.from2[1] + (uz - 12 - B.from2[1]) * k;
          z.lift = WATER_Y + BENCH + (0 - WATER_Y - BENCH) * k + Math.sin(k * Math.PI) * (top + 1) - (z.y || 0);
          z.view = 'side';
          z.poseName = 'up';
          z.face = 1;
          z.walking = false;
          z.lean = k * Math.PI * 2;
          if (k >= 1) {
            z.out = false;
            z.owner = z.poseName = null;
            z.lift = z.lean = 0;
          }
        }
        toy.look = [girl.x, girl.z];
        toy.shot = {
          // Look back out to sea as the island lifts her. The cake stays
          // beyond the right edge until she explores the upper garden.
          // (close by till she is high up: further back the camera stands behind the jungle's hills)
          span: B.yaw0 === undefined ? 18 : 11 + 7 * e3((k - 0.22) / 0.3),
          tall: B.yaw0 === undefined ? 13 : 8.5 + 4.5 * e3((k - 0.22) / 0.3),
          yaw: 0.57 * (1 - k) + (B.yaw0 === undefined ? 0 : (B.yaw0 - 0.57) * (1 - e3(k / 0.4))),
          clearAir: true,
          // (steam over what comes up: from up here the fair behind its doors is only a guess)
          mist: 0.97 * e3(since / 0.7),
          rise: 0.17,
          riseTall: 0.3,
          // (lying down the picture is less high than upright: looking that far ahead of her, she was out of it)
          ly: gy + (B.wet ? 1.3 : 3.25) * Math.cos(Math.PI * k) + 0.65,
          dof: 0.65,
          range: 4,
          fx: 1,
          fz: 1,
          lag: 1
        };
        {
          // (out of the film's last picture into this one, not from one frame to the next)
          const w = e3(since / 0.8);
          if (B.last && w < 1) {
            toy.look = toy.look.map((v, i) => B.last.look[i] + (v - B.last.look[i]) * w);
            for (const q of ['span', 'tall', 'rise', 'riseTall', 'ly', 'dof', 'range'])
              if (typeof B.last.shot[q] === 'number') toy.shot[q] = B.last.shot[q] + (toy.shot[q] - B.last.shot[q]) * w;
          }
        }
        toy.rate = 6; // (a little ahead of her on the way up: she goes up fast)
        if (Math.floor(T * 6) !== Math.floor((T - dt) * 6))
          S.confetti(girl.x, gy + 0.3, girl.z, ['#fbf7ee', '#e98f8f', '#f2d86b', '#8fc3e0'], 2, S.starGeo, 0.8);
        {
          const kb = Math.min(1, k / 0.85),
            // (`boatTo`: away out of the picture; the boat is the last parcel of the fair, set-regenboog.js)
            d = B.boatTo ? { x: B.boatTo[0], z: B.boatTo[1], a: 0 } : dock(B.at),
            by = Math.sin(kb * Math.PI) * (top + 1.5); // the boat: tumbling over in the air, down by the island's jetty
          boat.x = B.from.x + (d.x - B.from.x) * kb;
          boat.z = B.from.z + (d.z - B.from.z) * kb;
          g.position.set(boat.x, WATER_Y + by, boat.z);
          g.rotation.set(
            kb < 1 ? kb * Math.PI * 2 : 0,
            B.from.a + (d.a - B.from.a) * kb,
            kb < 1 ? kb * Math.PI * 1.3 : 0
          );
          oarsGo(kb < 1 ? 1 : 0, T * 3);
          if (kb >= 1 && !B.splashed) {
            B.splashed = true;
            at = B.at;
            remember();
            if (B.boatTo) hidden(true);
            else place(d.x, d.z, d.a, 0);
            sfx.splash();
            S.confetti(d.x, WATER_Y + 0.3, d.z, ['#cfeaf0', '#ffffff', '#9fd3e0'], 20, undefined, 3.2);
          }
        }
        if (k >= 1) {
          mode = null;
          blastQ = null;
          girl.lean = 0;
          if (!uni.away) {
            uni.lift = 0;
            uni.lean = 0;
            uni.busy = false;
            uni.hopV = 3;
          }
          B.wet ? sfx.splash() : sfx.thud();
          B.onLand();
        }
        return;
      }
      if (mode === 'dock') {
        // gliding in, and swinging round as it comes so it lies with its bow out to sea again
        let d = to.a - from.a;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        const k = Math.min(1, t / (1.1 + Math.abs(d) * 0.3)),
          e = k * k * (3 - 2 * k);
        place(from.x + (to.x - from.x) * e, from.z + (to.z - from.z) * e, from.a + d * e, Math.sin(t * 3) * 0.02);
        seat();
        rowing((1 - k) * 0.6, dt);
        toy.look = [boat.x, boat.z];
        if (k >= 1) {
          mode = 'out';
          t = 0;
          crossings++;
        }
        return;
      }
      if (mode === 'out') {
        // out onto the jetty
        const k = Math.min(1, t / 0.5),
          [sx, sz] = ends[at].stand;
        const [bx, bz] = inIt(SEATS.girl),
          [vx, vz] = inIt(SEATS.uni);
        girl.x = bx + (sx - bx) * k;
        girl.z = bz + (sz - bz) * k;
        girl.lift = (WATER_Y + BENCH - girl.y) * (1 - k) + Math.sin(k * Math.PI) * 0.4;
        girl.poseName = null;
        girl.view = 'side';
        if (!uni.away) {
          // (behind her on the planks, whichever way the jetty points: never over the water)
          const [ux, uz] = inland(at, 1.0);
          uni.x = vx + (ux - vx) * k;
          uni.z = vz + (uz - vz) * k;
          uni.lift = (WATER_Y + FLOOR - uni.y) * (1 - k) + Math.sin(k * Math.PI) * 0.5;
          uni.inBoat = false;
          uni.view = 'side';
        }
        if (k < 1) seatSister(1 - k, inland(at, 2));
        if (k >= 1) {
          mode = null;
          girl.lift = 0;
          girl.lean = 0;
          uni.lift = 0;
          oarsGo(0, 0);
          if (mine(S, crewSeat)) {
            const z = S.zus();
            [z.x, z.z] = inland(at, 2);
            z.lift = 0;
            z.poseName = null;
            if (!crewOn || ends[at].name !== 'regenboog') home(S, crewSeat, -1);
          }
          S.stopPlay();
          sfx.hop();
        }
      }
    }
  };
  /* No oar: she hops in, sits down and rows off proudly, only there is nothing in her hands. The boat rocks and stays where
     it is. Harder! Still there. She looks over one side, over the other, holds out her empty hands to us, and thinks of an
     oar. Then she climbs out again, and walks back herself. (A mode of its own, 'try': no rings, no sailing) */
  const G = {
    in: 0.7,
    row: 1.4,
    hard: 4.4,
    stop: 6.4,
    left: 6.9,
    right: 7.8,
    hands: 8.8,
    idea: 10,
    out: 13.4,
    end: 14.1
  };
  let gagFrom = null,
    gags = 0,
    stroke = 0,
    primed = 0,
    primedFor = girl.kid;
  const gag = {
    name: 'boottry',
    cinema: true,
    look: [0, 0],
    rate: 1.3,
    shot: {
      span: 7.4,
      tall: 5.6,
      rise: 0.2,
      riseTall: 0.3,
      ly: -0.05,
      yaw: 0,
      dof: 0.4,
      range: 4,
      fx: 1,
      fz: 1,
      lag: 1
    },
    touch: () => true,
    step(dt) {
      const was = t;
      t += dt;
      const hit = m => was < m && t >= m,
        hop = k => Math.sin(k * Math.PI) * 0.65,
        rows = t > G.row && t < G.stop,
        hard = t > G.hard,
        s0 = stroke;
      if (rows) stroke += dt * (hard ? 1.9 : 1.05);
      const c = rows ? Math.cos(stroke * Math.PI * 2) : 0,
        rock = rows ? (hard ? 0.05 : 0.02) * c : 0;
      bob = Math.max(0, bob - dt * 1.3);
      const d = dock(at);
      place(d.x, d.z, d.a, Math.sin(t * 1.6) * 0.025 - Math.sin(bob * 14) * 0.07 * bob);
      g.rotation.z = rock;
      // (her baby stays on the jetty, and looks on)
      if (!uni.away) {
        uni.busy = true;
        uni.strolling = false;
        uni.face = Math.sign(boat.x - uni.x) || 1;
      }
      if (t < G.in) {
        const k = t / G.in;
        const [bx, bz] = inIt(SEATS.girl);
        girl.x = gagFrom[0] + (bx - gagFrom[0]) * k;
        girl.z = gagFrom[1] + (bz - gagFrom[1]) * k;
        girl.lift = hop(k) + (WATER_Y + BENCH - girl.y) * k;
        girl.view = 'side';
        girl.face = 1;
        girl.poseName = k > 0.6 ? 'boot' : 'up';
        return;
      }
      if (hit(G.in)) {
        bob = 1;
        sfx.splash(0.6);
        S.confetti(boat.x, WATER_Y + 0.2, boat.z + 0.4, ['#cfeaf0', '#ffffff'], 9, undefined, 1.8);
      }
      if (t < G.out) {
        seat(false);
        if (rows) {
          girl.poseName = 'roei';
          girl.stroke = Math.floor(stroke * ROEI) % ROEI;
          girl.x += c * (hard ? 0.1 : 0.06);
          girl.lean = -c * (hard ? 0.17 : 0.1);
          // (air, not water)
          if (Math.floor(stroke) !== Math.floor(s0)) sfx.swish(hard ? 1.4 : 1);
        } else if (t > G.left && t < G.right) {
          girl.face = -1;
          girl.lean = 0.2;
        } else if (t >= G.right && t < G.hands) {
          girl.face = 1;
          girl.lean = -0.2;
        } else if (t >= G.hands) {
          // (up on the bench, on her two feet: sitting towards us her legs went down through it)
          girl.poseName = 'leeg';
          girl.view = 'front';
          girl.lean = 0;
          const k = Math.min(1, (t - G.hands) / 0.35);
          girl.lift = WATER_Y + BENCH + 0.03 + sway + up - girl.y + Math.sin(k * Math.PI) * 0.16;
        } else girl.lean = 0;
        if (hit(G.left) || hit(G.right)) sfx.rustle();
        if (hit(G.hands)) sfx.boing ? sfx.boing() : sfx.thud();
        if (hit(G.hands + 0.7) && !uni.away) {
          uni.hopV = 2.2;
          sfx.peep();
        }
        if (hit(G.idea)) thinkOar.show(G.out - G.idea - 0.2, girl);
        return;
      }
      if (hit(G.out)) {
        gagFrom = [girl.x, girl.z];
        bob = 0.7;
        sfx.hop();
      }
      const k = Math.min(1, (t - G.out) / (G.end - G.out)),
        [sx, sz] = ends[at].stand;
      girl.view = 'side';
      girl.face = -1;
      girl.poseName = null;
      girl.lean = 0;
      girl.x = gagFrom[0] + (sx - gagFrom[0]) * k;
      girl.z = gagFrom[1] + (sz - gagFrom[1]) * k;
      girl.lift = (WATER_Y + BENCH - girl.y) * (1 - k) + hop(k);
      if (k >= 1) {
        mode = null;
        g.rotation.z = 0;
        S.stopPlay();
        // (from now on Captain Ko calls)
        S.gear.boatTry = true;
        S.save();
      }
    }
  };
  const tryIt = () => {
    if (S.playing() || mode || empty || !bare()) return;
    gags++;
    mode = 'try';
    t = stroke = 0;
    gagFrom = [girl.x, girl.z];
    gag.look = [boat.x - 0.7, boat.z];
    girl.walking = false;
    S.play(gag);
    sfx.hop();
  };
  const board = () => {
    if (S.playing() || mode || empty || away) return;
    const [sx, sz] = ends[at].stand;
    if (bare()) {
      S.walkThen(sx, sz, tryIt, 0.9);
      return;
    }
    if (!oarsOk() || !knows()) {
      S.walkThen(
        sx,
        sz,
        () => {
          wished++;
          girl.face = Math.sign(boat.x - girl.x) || 1;
          wish(3);
          sfx.rustle();
        },
        0.9
      );
      return;
    }
    S.walkThen(
      sx,
      sz,
      () => {
        if (S.playing() || mode) return;
        boarding = [uni.x, uni.z];
        hopFrom = null;
        mode = 'in';
        t = 0;
        toy.look = [boat.x, boat.z];
        S.play(toy);
        sfx.hop();
      },
      0.9
    );
  };
  /* a child aims at the boat, not at its hull: a box that nobody sees round the whole of it takes the tap, and once she
     stands on the planks so does the water round it and before it. (`mobileTarget`: it does not lie where it was built) */
  const unseen = (w, h, d, x, y) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ visible: false }));
    m.position.set(x, y, 0);
    m.userData.walkIn = true;
    return m;
  };
  g.add(unseen(3.4, 1.3, 1.6, 0.05, 0.55));
  g.userData.mobileTarget = g.userData.tapWhenVisible = true;
  S.tap(
    g,
    () => {
      if (!mode && !empty && Math.hypot(girl.x - ends[at].stand[0], girl.z - ends[at].stand[1]) < 10) board();
    },
    'boot'
  );
  // where the boat comes by itself: to the beach as soon as it can go, to the others once she has been thrown up onto the
  // candy island in this dream (before that the story brings her there over land)
  const comes = e => !away && (!e.open || e.open()) && (e.name === 'strand' || !!S.gear.island);
  // does she stand on this jetty, anywhere on its planks?
  const onPlanks = e => {
    const [sx, sz] = e.stand,
      l = Math.hypot(e.moor[0] - sx, e.moor[1] - sz) || 1,
      ux = (e.moor[0] - sx) / l,
      uz = (e.moor[1] - sz) / l,
      dx = girl.x - sx,
      dz = girl.z - sz,
      out = dx * ux + dz * uz;
    return out < 1.2 && out > -(e.long || 1.2) && Math.abs(dz * ux - dx * uz) < 0.8;
  };
  const water = new THREE.Group();
  water.add(unseen(9, 0.3, 6.5, 3.2, -0.05));
  water.userData.mobileTarget = water.userData.walkIn = water.userData.tapWhenVisible = true;
  S.world(water);
  S.tap(water, () => {
    if (mode || empty || away || !onPlanks(ends[at])) return 'on';
    board();
  });
  const waterAlong = () => {
    // (only while she stands on the planks: from anywhere else a tap there is for the water, or whatever swims in it)
    water.visible = !mode && !empty && !away && onPlanks(ends[at]);
    water.position.set(boat.x, WATER_Y, boat.z);
    water.rotation.y = boat.a;
  };
  const outOf = i => {
    const [mx, mz] = ends[i].moor,
      [sx, sz] = ends[i].stand,
      l = Math.hypot(mx - sx, mz - sz) || 1;
    return [(mx - sx) / l, (mz - sz) / l];
  }; // (from that jetty out to sea)
  const oarAt = () => {
    const o = oars[0].o,
      w = p => {
        const v = o.localToWorld(new THREE.Vector3(p, 0, 0));
        return [v.x, v.y, v.z];
      };
    return { handle: w(0.6), blade: w(-0.62) };
  };
  return {
    toy,
    oarAt,
    /** (up the lighthouse the boat is not to be seen: they think of it by themselves) */
    hide: b => hidden(b),
    bump: () => {
      bob = 1;
    },
    oarGone: b => {
      oarGone = b;
    },
    oarOut: d => {
      oarOut = d;
    },
    /** (`a`, `v`, for tests: the way it points and how fast it goes) */
    goTo: (x, z, a = boat.a, v = boat.v) => {
      Object.assign(boat, { x, z, a, v });
    },
    cine: o => {
      cine = o;
    },
    auto: o => {
      auto = o;
    },
    previewBlast(x, z) {
      mode = 'sail';
      boat.x = x;
      boat.z = z;
      place(x, z, boat.a, 0);
      seat();
      toy.look = [x, z];
      S.play(toy);
      this.blast({
        wait: 1.75,
        to: S.shared.rainbow.top,
        wet: S.shared.rainbow.wet,
        uniTo: S.shared.rainbow.foot,
        uniY: 0,
        boatTo: S.shared.rainbow.boatTo,
        onUp: () => S.shared.island.rise(true),
        onLand: () => S.shared.rainbow.land()
      });
    },
    /** she sits in it at jetty `name`, ready to row off (the end of the fair's ride: a splash, and there they are) */
    launch(name) {
      allEnds();
      const i = ends.findIndex(e => e.name === name);
      if (i < 0) return false;
      hidden(false);
      at = i;
      remember();
      empty = false;
      cine = auto = null;
      const d = dock(i);
      place(d.x, d.z, d.a, 0);
      mode = 'sail';
      t = 0;
      left = wide = false;
      fresh = true;
      boat.v = 0;
      toy.cinema = false;
      toy.look = [d.x, d.z];
      S.play(toy);
      seat();
      return true;
    },
    blast: o => {
      if (mode !== 'sail') return false;
      allEnds();
      cine = null;
      auto = null;
      mode = 'blast';
      blastQ = {
        t: 0,
        up: false,
        last: { look: [...toy.look], shot: { ...toy.shot } },
        wait: 1.5,
        at: Math.max(
          0,
          ends.findIndex(e => e.name === 'regenboog')
        ),
        ...o
      };
      sfx.whoosh();
      return true;
    },
    state: () => ({
      discoveries: discoveries.state(),
      oars: oarsOk(),
      wished,
      gags,
      t: +t.toFixed(1),
      wishing: think.on() || thinkOar.on(),
      thinks: thinkLight.on()
        ? 'vuurtoren'
        : thinkParrot.on()
          ? 'papegaai'
          : think.on()
            ? 'roeispanen'
            : thinkOar.on()
              ? 'roeispaan'
              : null,
      at,
      lies: ends[at].name,
      mode,
      film: !!auto,
      // (where her sister is, while she is out)
      sister: S.zus()?.out ? [S.zus().x, S.zus().z] : null,
      crossings,
      empty,
      bumps,
      cine: !!cine,
      stands: ends.map(e => e.stand),
      moors: ends.map(e => e.moor),
      names: ends.map(e => e.name),
      boat: [boat.x, boat.z],
      v: boat.v
    }),
    boat,
    blockers,
    onBench,
    /** does her sister come along in the boat? (asked for every frame, set-regenboog.js) */
    mate: () => (crewOn && mine(S, crewSeat) ? S.zus() : null),
    crew: on => {
      if (crewOn && !on && mine(S, crewSeat) && !mode) home(S, crewSeat, -1);
      crewOn = !!on;
    },
    friends,
    step({ dt, time }) {
      water.visible = false;
      discoveries.step(dt, time, boat, mode === 'sail');
      allEnds();
      think.step(dt);
      thinkOar.step(dt);
      thinkParrot.step(dt);
      thinkLight.step(dt);
      // coming near the boat without its oar, she sees it is missing by herself (Oscar, 2026-11-30: "when getting near the boat,
      // we should see a thinking cloud with the missing oar"): once each time she comes up to it
      {
        const d = Math.hypot(girl.x - boat.x, girl.z - boat.z),
          // (her drawings for it made ahead, one a frame, while she walks up)
          ahead = bare() && d < 9 && primed < ROEI && girl.prime(primed++, 'roei'),
          quiet = !S.playing() && !mode && !empty;
        // (with the oar: the drawings of her rowing)
        if (oarsOk() && d < 9 && primed < ROEI && girl.kid === primedFor) girl.prime(primed++, 'vaar');
        else if (girl.kid !== primedFor) ((primedFor = girl.kid), (primed = 0));
        if (d > 4.5) nearBy = false;
        else if (d < 2.6 && !nearBy && quiet && !(oarsOk() && knows())) {
          nearBy = true;
          // (the first time she comes up to it, star seen: in she hops)
          if (bare() && !S.gear.boatTry && !S.gear.snorkel) board();
          else {
            wished++;
            girl.face = Math.sign(boat.x - girl.x) || 1;
            wish(3.4);
            sfx.rustle();
          }
        }
      }
      for (const { o, s } of oars) {
        o.visible =
          !!S.gear.oars && !(s > 0 && (oarGone || S.gear.parrotOar === 'taken' || S.gear.parrotOar === 'water'));
        if (s > 0 && mode !== 'sail' && mode !== 'dock') o.position.x = 0.05 + oarOut;
      } // (rowing, rowing() puts it in her hands)
      // where the save says it lies (and back at the beach in a new story round, paper.js goHome)
      if (!mode && !empty) {
        const i = ends.findIndex(e => e.name === (S.gear.boat || 'strand'));
        if (i >= 0 && i !== at && (!ends[i].open || ends[i].open())) at = i;
      }
      closeFists();
      if (!mode && aboard) uni.inBoat = false;
      aboard = !!mode;
      bob = Math.max(0, bob - dt * 1.3);
      if (!mode && !empty) {
        const d = dock(at);
        place(d.x, d.z, d.a, Math.sin(time * 1.6) * 0.025 - Math.sin(bob * 14) * 0.07 * bob);
        waterAlong();
        // she waits on another jetty: the boat rows off out to sea, and comes in to fetch her there
        const j = !(oarsOk() && knows()) ? -1 : ends.findIndex((e, i) => i !== at && comes(e) && onPlanks(e));
        wait = j >= 0 && !S.playing() ? wait + dt : 0;
        if (j >= 0 && wait > 0.8) {
          empty = true;
          t = 0;
          fetchTo = j;
          const [ox, oz] = outOf(at);
          from = dock(at);
          to = { x: from.x + ox * 9, z: from.z + oz * 9 };
          sfx.swish(1);
        }
      } else if (empty) {
        t += dt;
        const T = Math.hypot(to.x - from.x, to.z - from.z) / 4.5,
          k = Math.min(1, t / T),
          e = k * k * (3 - 2 * k),
          x = from.x + (to.x - from.x) * e,
          z = from.z + (to.z - from.z) * e;
        let a = Math.atan2(-(to.z - from.z), to.x - from.x);
        if (to.a !== undefined && k > 0.6) {
          let d = to.a - a;
          d = Math.atan2(Math.sin(d), Math.cos(d));
          const q = (k - 0.6) / 0.4;
          a += d * q * q * (3 - 2 * q);
        } // (coming in to her jetty it swings round, to lie bow out)
        place(x, z, a, Math.sin(t * 3) * 0.03);
        oarsGo(1, t);
        if (k >= 1) {
          if (fetchTo >= 0) {
            const [ox, oz] = outOf(fetchTo),
              d = dock(fetchTo);
            from = { x: d.x + ox * 10, z: d.z + oz * 10 };
            to = d;
            t = 0;
            at = fetchTo;
            fetchTo = -1;
            remember();
          } // (out of sight, then in from the open sea to her jetty)
          else {
            empty = false;
            sfx.chime();
          }
        }
      }
      const fl = g.userData.flag;
      fl.rotation.y = Math.sin(time * 3) * 0.4 + (mode === 'sail' ? Math.PI * 0.1 * Math.min(1, boat.v) : 0);
    }
  };
}
