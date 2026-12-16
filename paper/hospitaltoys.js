// The hospital island's toys (paper/islands/ziekenhuis.md), each one clear cause and effect with its own sound.
// Inside, the check-up corner at the room's west end (set-mri.js):
//   the doctor     a tap: she walks to the doctor, who listens to her heart with the stethoscope (ba-dum, ba-dum, and
//                  paper hearts float up out of her), and laughs. Every other time her unicorn's turn: quicker, higher,
//                  and the hearts in its colours
//   the scale      a tap: she steps onto it and the needle swings round and settles (a real spring). A tap while she is on
//                  it: she steps off and her unicorn hops on, and the needle goes right round
//   the light box  a tap: it lights up with the next X-ray (the cat that swallowed a fish, the dog with a rubber duck in
//                  its tummy, the unicorn whose horn is a bone too)
// Outside (set-ziekenhuis.js):
//   the ambulance  a tap: its blue lamps flash and it sings its two notes; the grandpa in the garden wakes up and waves
//   the helicopter a tap gives its rotor a push; it keeps turning and slows down; pushed fast enough it lifts off its pad
//                  and hovers, rocking, and settles again as the rotor slows. The first lift-off a coin
//   the grandpa    in his wheelchair under the birches, his leg in plaster: asleep; a tap: he waves his crutch, then
//                  wiggles the toes out of the plaster, then dozes off again
import { THREE, paper, card, slab, edgeMat, whiteEdge, facet } from './kit.js';
import { ZIEKENHUIS } from './hospitalcards.js';
import { xray } from './scan.js';

const ease = q => q * q * (3 - 2 * q);
/** a few-sided disc of card, lying in its own plane (x, y) */
const disc = (r, n = 16) =>
  Array.from({ length: n }, (_, i) => [Math.cos((i / n) * Math.PI * 2) * r, Math.sin((i / n) * Math.PI * 2) * r]);

/** move a figure a step towards (x, z) (the world's measure), as walking; true when there */
function stepTo(f, x, z, dt, speed = 1.5) {
  const dx = x - f.x,
    dz = z - f.z,
    d = Math.hypot(dx, dz);
  if (d < 0.04) {
    f.walking = false;
    return true;
  }
  const st = Math.min(d, speed * dt);
  f.x += (dx / d) * st;
  f.z += (dz / d) * st;
  f.walking = true;
  f.view = Math.abs(dx) > Math.abs(dz) * 0.6 ? 'side' : dz > 0 ? 'front' : 'back';
  if (Math.abs(dx) > 0.01) f.face = Math.sign(dx);
  return false;
}

/** the check-up corner, at the room's west end (set-mri.js; the set's own measure). o: { D, put, box, P } */
const SC = [-4.35, 0.8];
export function scaleFloor(S) {
  S.floorBox(0.092, SC[0] - 0.35, SC[1] - 0.28, SC[0] + 0.35, SC[1] + 0.28);
}

export function checkup(S, o) {
  const { girl, uni, sfx } = S,
    { put, box, P } = o;
  const uniOn = () => uni && uni.g.visible && !uni.away;

  /* ---------------- the doctor and her stethoscope ---------------- */
  const DOC = [-3.15, -1.25];
  const doc = S.figure('dokter', ZIEKENHUIS.dokter);
  [doc.x, doc.z] = S.at(DOC);
  doc.floatY = doc.y = 0;
  doc.face = 1;
  // she is solid: whoever walks past goes round her
  S.solid({ x: DOC[0], z: DOC[1], r: 0.32 });
  let docFrame = 0,
    listen = -1,
    who = null,
    listens = 0,
    uniGo = null,
    uniWait = null;
  doc.act = () => doc.setFrame(docFrame);
  const HERE = S.at([DOC[0] + 0.78, DOC[1] + 0.12]),
    WAIT = S.at([DOC[0] - 0.8, DOC[1] + 0.9]),
    FRONT = S.at([DOC[0] + 0.55, DOC[1] + 1.15]),
    ASIDE = S.at([DOC[0] - 0.35, DOC[1] + 1.35]);
  doc.onTap = () => {
    if (listen >= 0 || S.playing()) return;
    const theUni = listens % 2 === 1 && uniOn();
    if (!theUni)
      S.walkThen(
        HERE[0],
        HERE[1],
        () => {
          girl.face = -1;
          girl.view = 'side';
          who = girl;
          listen = 0;
          listens++;
          // her unicorn waits beside her, not on the doctor's toes
          if (uniOn()) {
            uni.busy = true;
            // round in front of her, not through her, when it came along on her east side
            uniWait = uni.x > girl.x - 0.2 ? [FRONT, WAIT] : [WAIT];
          }
        },
        0.15
      );
    else
      S.walkThen(
        ASIDE[0],
        ASIDE[1],
        () => {
          girl.face = 1;
          girl.view = 'side';
          uni.busy = true;
          uniGo = HERE;
          listens++;
        },
        0.2
      );
  };

  /* ---------------- the scale: a low platform, a post, a round dial with a needle on a spring ---------------- */
  const sg = new THREE.Group();
  S.root.add(sg);
  sg.position.set(SC[0], 0, SC[1]);
  {
    const plat = box(0.7, 0.08, 0.56, '#f4f1ec');
    plat.position.y = 0.04;
    sg.add(plat);
    const mat = box(0.56, 0.012, 0.42, '#9ed9cf');
    mat.position.y = 0.086;
    sg.add(mat);
    const post = box(0.07, 0.9, 0.07, '#c9b8ec');
    post.position.set(0, 0.5, -0.24);
    sg.add(post);
  }
  const DIALY = 1.02;
  {
    const face = card(disc(0.21, 20), 0.04, P('#fbf8f2'), P('#c9b8ec'));
    face.position.set(0, DIALY, -0.2);
    sg.add(face);
    const rim = card(disc(0.24, 20), 0.03, P('#c9b8ec'), P('#b7a4e0'), [disc(0.21, 20).reverse()]);
    rim.position.set(0, DIALY, -0.19);
    sg.add(rim);
    // little marks round the dial (no digits): a long one every quarter
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2,
        l = i % 3 ? 0.03 : 0.06,
        m = card(
          [
            [-0.006, 0],
            [0.006, 0],
            [0.006, l],
            [-0.006, l]
          ],
          0.01,
          P('#6f6a7e')
        );
      m.position.set(Math.sin(a) * (0.19 - l), DIALY + Math.cos(a) * (0.19 - l), -0.17);
      m.rotation.z = -a;
      sg.add(m);
    }
  }
  const needle = new THREE.Group();
  needle.userData.live = true;
  needle.position.set(0, DIALY, -0.16);
  sg.add(needle);
  needle.add(
    card(
      [
        [-0.012, -0.03],
        [0.012, -0.03],
        [0.004, 0.17],
        [-0.004, 0.17]
      ],
      0.01,
      P('#e8505b')
    )
  );
  needle.add(card(disc(0.022, 8), 0.012, P('#4b3d5a')));
  S.solid({ x: SC[0], z: SC[1] - 0.24, r: 0.06 });
  let ang = 0,
    vel = 0,
    weighs = 0,
    uniHop = null;
  const [scx, scz] = S.at(SC),
    onScale = f => f && Math.abs(f.x - scx) < 0.34 && Math.abs(f.z - scz) < 0.28;
  S.tap(
    sg,
    () => {
      if (S.playing() || uniHop) return;
      if (onScale(girl) && uniOn()) {
        // off she steps, and her unicorn hops on
        S.walkThen(scx + 0.75, scz + 0.55, () => {
          girl.face = -1;
          uni.busy = true;
          uniHop = { t: 0 };
        });
        return;
      }
      S.walkThen(scx, scz, () => {
        girl.view = 'front';
        weighs++;
      });
    },
    'weegschaal'
  );

  /* ---------------- the light box on the back wall, and its X-rays ---------------- */
  const LB = [-4.05, 1.45];
  const films = ['kat', 'hond', 'eenhoorn'].map(k => {
    const t = new THREE.CanvasTexture(xray(k));
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  });
  const lbMat = new THREE.MeshBasicMaterial({ map: films[0], color: '#55606e', fog: false });
  const lb = new THREE.Group();
  S.root.add(lb);
  lb.position.set(LB[0], LB[1], -o.D / 2 + 0.06);
  {
    const frame = box(0.9, 0.72, 0.06, '#fbf8f2');
    lb.add(frame);
    const film = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.585), lbMat);
    film.position.z = 0.035;
    lb.add(film);
    // a clip at the top holding the film
    const clip = box(0.16, 0.05, 0.03, '#c9b8ec');
    clip.position.set(0, 0.3, 0.05);
    lb.add(clip);
  }
  let lit = 0,
    filmI = -1,
    looks = 0,
    park = null;
  const MID = S.at([-3.6, 0]);
  const [lbx, lbz] = S.at([LB[0], -o.D / 2 + 0.85]);
  S.tap(
    lb,
    () => {
      if (S.playing()) return;
      S.walkThen(
        lbx,
        lbz,
        () => {
          girl.view = 'back';
          // her unicorn waits to her side, not in front of the doctor
          if (uniOn() && !uni.busy) {
            uni.busy = true;
            park = { at: S.at([-4.6, -0.3]), from: [girl.x, girl.z] };
          }
          filmI = (filmI + 1) % films.length;
          lbMat.map = films[filmI];
          lit = 7;
          looks++;
          sfx.click();
          setTimeout(() => sfx.ding(), 160);
        },
        0.3
      );
    },
    'lichtbak'
  );

  return {
    // The fourth clip holds just the latest exposure, independent of the moving scan bar.
    hangFilm(canvas) {
      if (!films[3]) {
        const copy = document.createElement('canvas');
        copy.width = 320;
        copy.height = 240;
        films[3] = new THREE.CanvasTexture(copy);
        films[3].colorSpace = THREE.SRGBColorSpace;
      }
      const g = films[3].image.getContext('2d');
      g.fillStyle = '#162d47';
      g.fillRect(0, 0, 320, 240);
      g.drawImage(canvas, 40, 0, 240, 240);
      films[3].needsUpdate = true;
      filmI = 3;
      lbMat.map = films[filmI];
      lit = 12;
    },
    step({ dt }) {
      // the unicorn parked by the light box goes back to her as soon as she walks on
      if (park && uniOn()) {
        if (stepTo(uni, park.at[0], park.at[1], dt, 1.5)) {
          uni.face = 1;
          uni.view = 'side';
        }
        if (Math.hypot(girl.x - park.from[0], girl.z - park.from[1]) > 0.8) {
          uni.busy = false;
          uni.walking = false;
          park = null;
        }
      }
      // she left the corner (out of the door) while a toy held her unicorn: it is hers again
      if ((park || uniGo || uniWait || uniHop) && Math.hypot(girl.x - MID[0], girl.z - MID[1]) > 4) {
        uni.busy = false;
        uni.walking = false;
        park = uniGo = uniHop = null;
        uniWait = null;
        if (who === uni) {
          listen = -1;
          who = null;
        }
      }
      // the doctor listening: the bell held out, three heartbeats, hearts floating up, then a laugh
      if (uniGo && uniOn()) {
        if (stepTo(uni, uniGo[0], uniGo[1], dt, 1.4)) {
          uniGo = null;
          uni.face = -1;
          uni.view = 'side';
          who = uni;
          listen = 0;
        }
      }
      if (uniWait && uniWait.length && uniOn() && stepTo(uni, uniWait[0][0], uniWait[0][1], dt, 1.6)) {
        if (uniWait.length > 1) uniWait.shift();
        else {
          uni.face = 1;
          uni.view = 'side';
        }
      }
      if (listen >= 0) {
        const was = listen;
        listen += dt;
        docFrame = listen < 3.2 ? 1 : listen < 4.4 ? 2 : 0;
        const fast = who === uni ? 1.5 : 1;
        for (const at of [0.6, 1.5, 2.4])
          if (listen >= at / (fast > 1 ? 1.15 : 1) && was < at / (fast > 1 ? 1.15 : 1)) {
            sfx.heart(fast);
            S.confetti(
              who.x - 0.1,
              (who.y || 0) + who.H * 0.55,
              who.z + 0.15,
              who === uni ? ['#f4a6c4', '#bba6ea', '#9ed9cf', '#f7d76a'] : ['#f08aaf', '#f4a6c4'],
              3,
              S.heartGeo,
              1.3
            );
          }
        if (listen >= 3.2 && was < 3.2) {
          sfx.giggle();
          doc.hopV = 1.1;
          S.coins.reward('hartslag', doc.x, 1.6, doc.z);
        }
        if (listen > 4.4) {
          listen = -1;
          if (who === uni || uniWait) uni.busy = false;
          uniWait = null;
          who = null;
        }
      }
      // the scale: whoever stands on it pulls the needle round; a spring brings it there and it wobbles a little
      if (uniHop) {
        uniHop.t += dt;
        if (uniHop.t < 1.6) stepTo(uni, scx, scz, dt, 1.4);
        else uni.walking = false;
        if (uniHop.t > 1.0 && uniHop.t - dt <= 1.0) sfx.boing();
        if (uniHop.t > 4.2) {
          uni.busy = false;
          uniHop = null;
        }
      }
      const w = (onScale(girl) ? 1.15 : 0) + (uniOn() && onScale(uni) ? (uni.H > 1.3 ? 6.0 : 4.2) : 0),
        acc = -18 * (ang + w) - 2.6 * vel;
      vel += acc * dt;
      ang += vel * dt;
      needle.rotation.z = ang;
      // the light box glows a while, then dims
      lit = Math.max(0, lit - dt);
      lbMat.color.set(lit > 0 ? '#ffffff' : '#55606e');
    },
    toys: {
      dokter: { f: doc, state: () => ({ listen, listens, who: who === uni ? 'uni' : who ? 'girl' : null }) },
      weegschaal: { state: () => ({ ang, weighs, uniOn: !!(uniOn() && onScale(uni)), girlOn: onScale(girl) }) },
      lichtbak: { state: () => ({ lit, film: filmI, looks }) }
    },
    spots: {
      dokter: [DOC[0], 0.9, DOC[1]],
      weegschaal: [SC[0], 0.6, SC[1]],
      lichtbak: [LB[0], LB[1], -o.D / 2 + 0.1]
    },
    places: {
      dokter: [DOC[0] + 1.3, DOC[1] + 1.15],
      weegschaal: [SC[0] + 0.75, SC[1] + 0.55],
      lichtbak: [LB[0], -o.D / 2 + 0.85]
    }
  };
}

/** the outside toys (set-ziekenhuis.js; the set's own measure). o: { H, put, box, P } */
export function outside(S, o) {
  const { girl, sfx } = S,
    { H, put, box, P } = o;

  /* ---------------- the ambulance: parked by the doors, its nose to the west ---------------- */
  const AX = 4.75,
    AZ = -1.55;
  const amb = new THREE.Group();
  amb.position.set(AX, H, AZ);
  S.root.add(amb);
  const lampMats = [0, 1].map(() => new THREE.MeshBasicMaterial({ color: '#5d7fa6', fog: false }));
  {
    const add = (m, x, y, z) => {
      m.position.set(x, y, z);
      amb.add(m);
      return m;
    };
    // the box at the back, the cab in front, both on a dark sill
    add(box(1.45, 1.05, 1.0, '#fbf8f2'), 0.35, 0.72, 0);
    add(box(0.75, 0.72, 0.96, '#fbf8f2'), -0.75, 0.56, 0);
    add(box(0.3, 0.42, 0.9, '#fbf8f2'), -1.22, 0.42, 0);
    add(box(2.5, 0.14, 1.02, '#6f6a7e'), -0.15, 0.2, 0);
    // a band of pink and yellow squares along both sides
    for (const s of [-1, 1])
      for (let i = 0; i < 11; i++) {
        const sq = box(0.2, 0.14, 0.01, i % 2 ? '#f7d76a' : '#f4a6c4');
        add(sq, -1.2 + i * 0.205 + 0.1, 0.5, s * 0.505);
      }
    // the cab's windows, the heart and plus on the box's side
    for (const s of [-1, 1]) add(box(0.5, 0.3, 0.01, '#bfe3ea'), -0.72, 0.74, s * 0.485);
    add(box(0.01, 0.3, 0.8, '#bfe3ea'), -1.13, 0.74, 0);
    // a pink heart with a white plus in it, as on the hospital (not a red cross)
    const heartPts = Array.from({ length: 28 }, (_, i) => {
      const a = (i / 28) * Math.PI * 2;
      return [
        0.011 * 16 * Math.sin(a) ** 3,
        0.011 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))
      ];
    });
    for (const s of [-1, 1]) {
      add(card(heartPts, 0.012, P('#f08aaf')), 0.4, 0.92, s * 0.507);
      add(box(0.16, 0.05, 0.01, '#fffdf8'), 0.4, 0.94, s * 0.515);
      add(box(0.05, 0.16, 0.01, '#fffdf8'), 0.4, 0.94, s * 0.515);
    }
    // the wheels: six-sided, folded
    for (const x of [-0.85, 0.75])
      for (const s of [-1, 1]) {
        const w = new THREE.Mesh(facet(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 6)), P('#4b3d5a'));
        w.rotation.x = Math.PI / 2;
        add(w, x, 0.2, s * 0.48);
        const hub = new THREE.Mesh(facet(new THREE.CylinderGeometry(0.08, 0.08, 0.15, 6)), P('#d9dee6'));
        hub.rotation.x = Math.PI / 2;
        add(hub, x, 0.2, s * 0.49);
      }
    // the two blue lamps on the cab's roof
    for (const [i, s] of [
      [0, -1],
      [1, 1]
    ]) {
      add(box(0.14, 0.1, 0.14, '#d9dee6'), -0.72, 0.97, s * 0.22);
      const l = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.09, 0.12), lampMats[i]);
      add(l, -0.72, 1.05, s * 0.22);
    }
  }
  S.wall(AX - 0.15, AZ, 1.3, 0.55);
  let siren = 0,
    sirens = 0,
    nextNote = 0,
    hi = false;
  S.tap(
    amb,
    () => {
      siren = siren > 0 ? 0 : 4.2;
      if (siren > 0) {
        sirens++;
        nextNote = 0;
        patientWake();
      }
    },
    'ambulance'
  );

  /* ---------------- the helicopter on its round pad ---------------- */
  const PX = -7.4,
    PZ = -1.4,
    PR = 1.6;
  {
    const pad = disc(PR, 28).map(([x, z]) => [PX + x, PZ + z]);
    S.root.add(slab(pad, H + 0.1, 0.1, P('#d9dee6'), whiteEdge));
    const ring = disc(PR - 0.2, 28).map(([x, z]) => [PX + x, PZ + z]),
      hole = disc(PR - 0.34, 28).map(([x, z]) => [PX + x, PZ + z]);
    S.root.add(slab(ring, H + 0.106, 0.006, P('#f4a6c4'), P('#f4a6c4'), [hole.reverse()]));
    // a white plus in the middle of it, under the helicopter
    for (const [w, d] of [
      [1.3, 0.34],
      [0.34, 1.3]
    ])
      S.root.add(
        slab(
          [
            [PX - w / 2, PZ - d / 2],
            [PX + w / 2, PZ - d / 2],
            [PX + w / 2, PZ + d / 2],
            [PX - w / 2, PZ + d / 2]
          ],
          H + 0.108,
          0.006,
          P('#fffdf8'),
          P('#fffdf8')
        )
      );
    S.floor(H + 0.1, pad);
  }
  const heli = new THREE.Group();
  heli.userData.live = true;
  heli.position.set(PX, H + 0.1, PZ);
  S.root.add(heli);
  const rotor = new THREE.Group(),
    tail = new THREE.Group();
  {
    const add = (m, x, y, z, to = heli) => {
      m.position.set(x, y, z);
      to.add(m);
      return m;
    };
    // skids, the body (a pink cabin with a big round-ish window), the tail boom and its fin
    for (const s of [-1, 1]) {
      add(box(1.5, 0.05, 0.06, '#6f6a7e'), 0, 0.05, s * 0.42);
      for (const x of [-0.4, 0.4]) add(box(0.04, 0.24, 0.04, '#6f6a7e'), x, 0.17, s * 0.38);
    }
    add(box(1.35, 0.78, 0.82, '#f4a6c4'), 0, 0.68, 0);
    add(box(0.5, 0.6, 0.76, '#f4a6c4'), -0.86, 0.6, 0);
    add(box(0.3, 0.4, 0.66, '#f4a6c4'), -1.18, 0.54, 0);
    for (const s of [-1, 1]) {
      add(box(0.7, 0.34, 0.01, '#bfe3ea'), -0.62, 0.78, s * 0.39);
      add(box(0.26, 0.08, 0.01, '#fffdf8'), 0.36, 0.72, s * 0.415);
      add(box(0.08, 0.26, 0.01, '#fffdf8'), 0.36, 0.72, s * 0.415);
    }
    add(box(0.01, 0.4, 0.62, '#bfe3ea'), -1.335, 0.6, 0);
    add(box(1.5, 0.16, 0.16, '#f4a6c4'), 1.35, 0.82, 0);
    add(box(0.34, 0.42, 0.04, '#fbf8f2'), 2.0, 1.0, 0);
    add(box(0.08, 0.2, 0.08, '#6f6a7e'), 0, 1.16, 0);
    add(tail, 2.02, 1.04, 0.06);
    for (const a of [0, Math.PI / 2]) {
      const b = box(0.04, 0.46, 0.02, '#6f6a7e');
      b.rotation.z = a;
      tail.add(b);
    }
    add(rotor, 0, 1.28, 0);
    for (const a of [0, Math.PI / 2]) {
      const blade = box(3.0, 0.03, 0.14, '#4b3d5a');
      blade.rotation.y = a;
      rotor.add(blade);
    }
    add(box(0.14, 0.08, 0.14, '#c9b8ec'), 0, 0, 0, rotor);
  }
  S.solid({ x: PX, z: PZ, r: 0.75 });
  let spin = 0,
    rotA = 0,
    lift = 0,
    lifts = 0,
    pushes = 0,
    nextChop = 0;
  S.tap(
    heli,
    () => {
      spin = Math.min(34, spin + 7);
      pushes++;
      sfx.whirr();
    },
    'heli'
  );

  /* ---------------- the grandpa in his wheelchair under the birches ---------------- */
  const GX = 6.7,
    GZ = 2.55;
  const pa = S.figure('patient', ZIEKENHUIS.patient);
  [pa.x, pa.z] = S.at([GX, GZ]);
  pa.floatY = pa.y = 0;
  pa.face = -1;
  let paFrame = 0,
    paT = 0,
    waves = 0;
  pa.act = () => pa.setFrame(paFrame);
  const patientWake = () => {
    paFrame = 1;
    paT = 2.2;
    pa.hopV = 1.2;
  };
  pa.onTap = () => {
    if (paFrame === 0) {
      patientWake();
      sfx.hello();
      waves++;
    } else if (paFrame === 1) {
      paFrame = 2;
      paT = 2.4;
      sfx.giggle();
    } else {
      paFrame = 0;
      paT = 0;
      sfx.snore();
    }
  };
  S.solid({ x: GX, z: GZ, r: 0.45 });
  // coins lying about: by the helipad, beside the hospital's west corner, in the grass by the birches in the east
  S.coinAt(-8.9, 0.9);
  S.coinAt(-4.6, -6.5);
  S.coinAt(10.6, -0.9);

  return {
    step({ dt, time }) {
      // the ambulance: two notes in turn, the lamps flashing in turn
      if (siren > 0) {
        siren -= dt;
        nextNote -= dt;
        if (nextNote <= 0) {
          hi = !hi;
          nextNote = 0.5;
          sfx.siren(hi);
        }
        const k = Math.floor(time * 6) % 2;
        lampMats[0].color.set(k ? '#8fd0ff' : '#3a5d8a');
        lampMats[1].color.set(k ? '#3a5d8a' : '#8fd0ff');
      } else for (const m of lampMats) m.color.set('#5d7fa6');
      // the helicopter: the rotor slows by itself; fast enough and up it goes, rocking, and down again as it slows
      spin = Math.max(0, spin - dt * (2.2 + spin * 0.05));
      rotA += spin * dt;
      rotor.rotation.y = rotA;
      tail.rotation.z = rotA * 1.7;
      const want = spin > 20 ? Math.min(1.6, (spin - 20) * 0.16) : 0,
        was = lift;
      lift += (want - lift) * Math.min(1, dt * (want > lift ? 1.2 : 0.8));
      if (was < 0.3 && lift >= 0.3) {
        lifts++;
        {
          const [wx, wz] = S.at([PX, PZ]);
          S.coins.reward('heli', wx, 2.2, wz);
        }
      }
      heli.position.y = H + 0.1 + lift + (lift > 0.05 ? Math.sin(time * 2.3) * 0.05 : 0);
      heli.rotation.z = lift > 0.05 ? Math.sin(time * 1.7) * 0.04 : 0;
      nextChop -= dt;
      if (spin > 8 && nextChop <= 0) {
        nextChop = 2.6 / spin;
        sfx.flutter();
      }
      // the grandpa dozes off again by himself
      if (paT > 0) {
        paT -= dt;
        if (paT <= 0) {
          paFrame = paFrame === 1 ? 2 : 0;
          if (paFrame === 2) paT = 2.0;
        }
      }
    },
    toys: {
      ambulance: { state: () => ({ siren, sirens }) },
      heli: { state: () => ({ spin, lift, lifts, pushes }) },
      patient: { f: pa, state: () => ({ frame: paFrame, waves }) }
    },
    spots: {
      ambulance: [AX - 0.3, 0.8, AZ],
      heli: [PX, 0.8, PZ],
      patient: [GX, 0.8, GZ]
    },
    places: {
      heli: [PX + 1.6, PZ + 1.7],
      ambulance: [AX - 0.4, AZ + 1.4],
      bank: [GX - 1.2, GZ + 0.5]
    }
  };
}
