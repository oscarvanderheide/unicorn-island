// Inside the hospital (Oscar, 2026-12-07: "inside it, there should be a way of going inside an MRI scanner and then
// operator will see something funny inside the character going inside the scanner. Could be a cutscene"). A room of its
// own far beside the world, in through the hospital's doors (set-ziekenhuis.js). One wide doll's-house box in four parts,
// west to east (docs/islands/ziekenhuis.md):
//   the west wing        the bandage trolley, giraffe height chart and walk-in X-ray (ward.js)
//   the check-up corner  the doctor, the scale, the light box with its X-rays (their toys: hospitaltoys.js)
//   the scanner          a tall white housing of folded card with a round bore, its opening to the east where the table
//                        runs out of it; the nurse beside it
//   the control room     behind a glass wall: the operator at her desk, her big monitor turned to the room
// The scan, a film in beats (a tap on the scanner, its table or the nurse):
//   1 lie      she hops onto the table and lies back (her bed's way); the nurse lays the head coil over her head
//   2 in       the table slides her in, head first, her feet sticking out; her unicorn walks round to the control room
//   3 scan     the camera glides to the control room: the scanner knocks and buzzes, the monitor fills line by line
//   4 gag      something in it that should not be there (scan.js: the first time always the unicorn in her brain's
//              activity, then in turn the unicorn in a wheel and the sweets); the operator leans in, stares over her
//              glasses, and laughs till she cries; her unicorn neighs
//   5 out      back at the scanner: the table slides out, the coil comes off, she sits up and hops down. The first time a coin
import { THREE, paper, slab, card, blob, edgeMat, whiteEdge } from './kit.js';
import { roomShell, roomShot } from './rooms.js';
import { ZIEKENHUIS } from './hospitalcards.js';
import { scanBase, scanGag, scanHand } from './scan.js';
import { KID } from './kids.js';
import { ward, westWing, xrayFloor } from './ward.js';
import { checkup, scaleFloor } from './hospitaltoys.js';

export const W = 10,
  D = 4.2,
  H = 3.0;
// the scanner: the middle of its housing, how deep it is (along x), how wide and tall; the bore
const SX = -0.4,
  SZ = -0.75,
  SD = 1.5,
  SW = 2.3,
  SH = 2.2,
  BY = 0.78,
  BR = 0.56;
// the table: its foot east of the bore, the cradle on it, how far the cradle slides in
const FACE = SX + SD / 2,
  TOP = 0.5,
  CL = 1.9,
  TX = FACE + 0.2 + CL / 2,
  SLIDE = 1.5;
// the glass wall, and the control room east of it
const GX = 2.95,
  MX = 3.85,
  MZ = -1.72,
  MW = 1.3,
  MH = 0.98,
  MY = 1.36;
const GAGS = ['kaart', 'wiel', 'snoep'];

export default {
  name: 'mri',
  build(S) {
    const { girl, uni, sfx } = S,
      root = S.root,
      [ox, oz] = S.at([0, 0]);
    const { put, box, P } = roomShell(S, {
      W,
      westWing,
      D,
      H,
      floor: '#d9dee6',
      boards: null,
      wall: '#e3f1ec',
      side: '#d2e7e0',
      dark: '#3f4a52',
      skirt: '#fbf8f2',
      windows: [
        [-2.0, 1.95, 1.0, 0.7],
        [4.3, 2.05, 0.8, 0.6]
      ],
      sky: '#bfe3ea',
      before() {
        scaleFloor(S);
        xrayFloor(S);
      },
      door: 'mri',
      mat: '#9ed9cf',
      arrive: () => {
        girl.lift = 0;
        girl.lean = 0;
        girl.poseName = null;
      }
    });
    // the floor's two fields: the scanner's room a soft lilac lino, the control room a warm grey
    root.add(slab(blob(SX + 1.0, SZ + 0.9, 2.7, 1.6, 2201, 40, 0.03), 0.014, 0.014, P('#e4dff0'), whiteEdge));

    /* ---------------- the scanner ---------------- */
    const scanner = new THREE.Group();
    scanner.position.set(SX, 0, SZ);
    root.add(scanner);
    {
      // its face: a tall block with its top corners cut off, the round bore through it; folded card, deep along x
      const hw = SW / 2,
        c = 0.55,
        face = [
          [-hw, 0],
          [hw, 0],
          [hw, SH - c],
          [hw - c, SH],
          [-hw + c, SH],
          [-hw, SH - c]
        ],
        ring = (r, n = 20, y = BY) =>
          Array.from({ length: n }, (_, i) => {
            const a = (i / n) * Math.PI * 2;
            return [Math.cos(a) * r, y + Math.sin(a) * r];
          });
      const body = card(face, SD, P('#f6f4f0'), P('#e9e6ee'), [ring(BR).reverse()]);
      body.rotation.y = Math.PI / 2;
      scanner.add(body);
      // round the bore on its face: a lilac ring, and a thin white one inside it
      const trim = card(ring(BR + 0.2, 20), 0.03, P('#c9b8ec'), P('#b7a4e0'), [ring(BR + 0.02, 20).reverse()]);
      trim.rotation.y = Math.PI / 2;
      trim.position.x = SD / 2 + 0.016;
      scanner.add(trim);
      // the soft lilac band round its sides, and two little round buttons by the bore
      for (const s of [-1, 1]) {
        const band = card(
          [
            [-SD / 2, 1.5],
            [SD / 2, 1.5],
            [SD / 2, 1.62],
            [-SD / 2, 1.62]
          ],
          0.02,
          P('#c9b8ec')
        );
        band.position.z = s * (hw + 0.012);
        scanner.add(band);
      }
      for (const [dz, col] of [
        [0.78, '#9ed9cf'],
        [0.94, '#f4a6c4']
      ]) {
        const b = card(
          Array.from({ length: 10 }, (_, i) => [
            Math.cos((i / 10) * Math.PI * 2) * 0.06,
            1.3 + Math.sin((i / 10) * Math.PI * 2) * 0.06
          ]),
          0.03,
          P(col)
        );
        b.rotation.y = Math.PI / 2;
        b.position.set(SD / 2 + 0.02, 0, dz);
        scanner.add(b);
      }
    }
    // (the housing: solid on both sides of the bore; the table's way in stays free)
    S.wall(SX, SZ, SD / 2 + 0.05, SW / 2 + 0.05);
    // the little lamp on its top front: it glows while it scans
    const lampMat = new THREE.MeshBasicMaterial({ color: '#8f8aa0', fog: false });
    {
      const l = new THREE.Mesh(new THREE.CircleGeometry(0.07, 12), lampMat);
      l.rotation.y = Math.PI / 2;
      l.position.set(SX + SD / 2 + 0.02, SH - 0.32, SZ);
      root.add(l);
    }

    /* ---------------- the table: its foot, and the cradle that slides in ---------------- */
    put(box(CL - 0.1, TOP - 0.08, 0.5, '#e9e6ee'), TX + 0.05, (TOP - 0.08) / 2, SZ);
    put(box(CL - 0.3, 0.04, 0.54, '#c9b8ec'), TX + 0.05, 0.02, SZ);
    const cradle = new THREE.Group();
    cradle.userData.live = true;
    cradle.position.set(TX, 0, SZ);
    root.add(cradle);
    {
      const board = box(CL, 0.06, 0.56, '#fbf8f2');
      board.position.y = TOP - 0.03;
      cradle.add(board);
      const pad = box(CL - 0.16, 0.03, 0.46, '#9ed9cf');
      pad.position.y = TOP + 0.012;
      cradle.add(pad);
    }
    S.wall(TX + 0.05, SZ, CL / 2, 0.3);

    /* ---------------- the glass wall and the control room ---------------- */
    {
      // a wall of card from the back wall to the doorway, a window of glass in it
      const z0 = -D / 2,
        z1 = 0.55,
        wall = card(
          [
            [z0, 0],
            [z1, 0],
            [z1, H],
            [z0, H]
          ],
          0.08,
          P('#d2e7e0'),
          edgeMat,
          [
            [
              [-1.85, 0.92],
              [-1.85, 2.15],
              [0.3, 2.15],
              [0.3, 0.92]
            ]
          ]
        );
      wall.rotation.y = -Math.PI / 2;
      put(wall, GX, 0, 0);
      const glass = new THREE.Mesh(
        new THREE.PlaneGeometry(2.15, 1.23),
        new THREE.MeshStandardMaterial({ color: '#cfe9f0', transparent: true, opacity: 0.22, roughness: 0.15 })
      );
      glass.rotation.y = -Math.PI / 2;
      put(glass, GX, 1.535, -0.775);
      S.wall(GX, (z0 + z1) / 2, 0.06, (z1 - z0) / 2);
      // the desk against the back wall, and the operator's monitor on it, turned to the room
      put(box(1.75, 0.06, 0.66, '#e8d5b0'), 4.05, 0.75, -1.72);
      for (const dx of [-0.8, 0.8]) put(box(0.06, 0.75, 0.6, '#c79a66'), 4.05 + dx, 0.375, -1.72);
      S.wall(4.05, -1.72, 0.9, 0.36);
      put(box(0.12, 0.42, 0.08, '#6f6a7e'), MX, 0.98, MZ - 0.05);
      put(box(0.5, 0.03, 0.3, '#6f6a7e'), MX, 0.79, MZ - 0.02);
      put(box(MW + 0.1, MH + 0.1, 0.07, '#4b3d5a'), MX, MY, MZ);
      // a keyboard of little keys, and the intercom's microphone on its stalk
      put(box(0.62, 0.03, 0.2, '#fbf8f2'), MX + 0.05, 0.795, -1.5);
      put(box(0.05, 0.36, 0.05, '#6f6a7e'), 4.65, 0.96, -1.85);
      put(box(0.1, 0.1, 0.1, '#4b3d5a'), 4.62, 1.17, -1.8);
    }
    // the screen: the scan (drawn once), the gag over it, and a cover that rolls down off it as the scan comes in
    const texOf = cv => {
      const t = new THREE.CanvasTexture(cv);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };
    const baseTex = texOf(scanBase()),
      gagTex = {
        kaart: [texOf(scanGag('kaart'))],
        wiel: [texOf(scanGag('wiel', 0)), texOf(scanGag('wiel', 1))],
        snoep: [texOf(scanGag('snoep'))]
      };
    const SW2 = MW - 0.04,
      SH2 = MH - 0.04,
      FZ = MZ + 0.04;
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(SW2, SH2),
      new THREE.MeshBasicMaterial({ map: baseTex, fog: false })
    );
    put(screen, MX, MY, FZ);
    const gagMat = new THREE.MeshBasicMaterial({
      map: gagTex.kaart[0],
      transparent: true,
      opacity: 0,
      depthWrite: false,
      fog: false
    });
    const gag = new THREE.Mesh(new THREE.PlaneGeometry(SW2, SH2), gagMat);
    put(gag, MX, MY, FZ + 0.004);
    const cover = new THREE.Mesh(
      new THREE.PlaneGeometry(SW2, SH2),
      new THREE.MeshBasicMaterial({ color: '#1d1a26', fog: false })
    );
    put(cover, MX, MY, FZ + 0.008);
    const scanLine = new THREE.Mesh(
      new THREE.PlaneGeometry(SW2, 0.014),
      new THREE.MeshBasicMaterial({ color: '#cfe9f0', fog: false })
    );
    put(scanLine, MX, MY, FZ + 0.012);
    // the screen while nothing is scanned: dark, with a little pink heart beating in its corner
    const heart = new THREE.Mesh(
      new THREE.CircleGeometry(0.05, 3),
      new THREE.MeshBasicMaterial({ color: '#f4a6c4', fog: false })
    );
    heart.rotation.z = -Math.PI / 2;
    put(heart, MX + SW2 / 2 - 0.12, MY - SH2 / 2 + 0.1, FZ + 0.014);
    /** how far the scan has come in (0: dark, 1: the whole picture) */
    const reveal = k => {
      const kk = Math.max(0, Math.min(1, k));
      cover.visible = kk < 1;
      cover.scale.y = Math.max(0.0001, 1 - kk);
      cover.position.y = MY - SH2 / 2 + (SH2 * (1 - kk)) / 2;
      scanLine.visible = kk > 0 && kk < 1;
      scanLine.position.y = MY + SH2 / 2 - SH2 * kk;
    };
    reveal(0);

    /* ---------------- the people ---------------- */
    const at = (f, x, z, face) => {
      [f.x, f.z] = S.at([x, z]);
      f.floatY = f.y = 0;
      f.face = face;
    };
    const op = S.figure('laborant', ZIEKENHUIS.laborant);
    at(op, 4.62, -1.05, -1);
    let opFrame = 0;
    op.act = () => op.setFrame(opFrame);
    const NURSE = [SX + SD / 2 + 0.45, SZ - 0.62];
    const nurse = S.figure('zuster', ZIEKENHUIS.zuster);
    at(nurse, NURSE[0], NURSE[1], 1);
    let nurseFrame = 0;
    nurse.act = () => nurse.setFrame(nurseFrame);
    let fitted = false;

    /* ---------------- the scan: the film ---------------- */
    let mode = null,
      beat = '',
      t = 0,
      k = 0,
      slide = 0,
      scans = 0,
      gagNow = 'kaart',
      gagI = 0,
      nextKnock = 0,
      knocks = 0,
      wheel = 0,
      uniWay = null;
    const [tx, tz] = S.at([TX, SZ]);
    const shotOf = o => ({ fx: 1, fz: 1, fy: 0, lag: 1, dof: 0.3, range: 4, yaw: 0, min: 2, ...o });
    // the scanner's shot: side-on from the room, a little from the east so the bore's round mouth shows
    const SCANNER = { span: 7.2, tall: 3.6, ly: 0.9, rise: 0.2, riseTall: 0.3, yaw: 0.42 },
      MONITOR = { span: 4.8, tall: 2.3, ly: 1.05, rise: 0.12, riseTall: 0.16, dof: 0.12, yaw: 0 };
    const setBeat = (b, sh, look) => {
      beat = b;
      t = 0;
      if (sh) film.shot = shotOf(sh);
      if (look) film.look = S.at(look);
    };
    const ease = q => q * q * (3 - 2 * q);
    /** lying down on the table, as in her bed (set-huis.js lay): q 0 sitting on its edge, 1 lying on her back, her head
     *  to the bore. The cradle carries her in by `slide` */
    const LIE = { feet: 0.5, lift: TOP + 0.137 },
      TIP = 0.45;
    const lay = q => {
      const bx = tx - slide,
        bz = tz;
      // Keep her card parallel to the cradle as the camera moves around it.
      girl.flat = q > 0;
      girl.z = bz;
      if (girl.poseName === 'sit' && girl.sitY > 0) girl.seat = girl.sitY;
      if (q <= 0) {
        girl.x = bx + 0.25;
        girl.lift = TOP;
        girl.lean = 0;
        girl.poseName = 'sit';
        girl.view = 'side';
        girl.face = 1;
        return;
      }
      const e = ease(Math.min(1, q / TIP)),
        up = 1 - (1 - e) * (1 - e),
        h = girl.seat || 0.3,
        // Her head is wider than her shoes. Rest both on the pad by tipping
        // the card just enough for the centre of her head to clear it.
        head = girl.H * (1 - KID[girl.kid].headY / girl.h),
        a = Math.acos((TOP + 0.28 - LIE.lift) / head) * e,
        hx = bx + (0.25 + (LIE.feet - h - 0.25) * e),
        hy = TOP - 0.06 + (LIE.lift - TOP + 0.06) * up;
      girl.view = 'front';
      girl.lean = a;
      girl.x = hx + h * Math.sin(a);
      girl.lift = hy - h * Math.cos(a);
      girl.poseName = q < TIP ? null : fitted ? 'mriCoil' : 'mri';
    };

    // her unicorn walks round the table's foot to the glass while she goes in, and back to the table after
    const uniOn = () => uni && uni.g.visible && !uni.away;
    const walkUni = (dt, speed = 1.6) => {
      if (!uniOn() || !uniWay || !uniWay.length) {
        if (uniOn()) uni.walking = false;
        return;
      }
      const [wx, wz] = uniWay[0],
        dx = wx - uni.x,
        dz = wz - uni.z,
        d = Math.hypot(dx, dz);
      if (d < 0.05) {
        uniWay.shift();
        return;
      }
      const st = Math.min(d, speed * dt);
      uni.x += (dx / d) * st;
      uni.z += (dz / d) * st;
      uni.walking = true;
      uni.view = Math.abs(dx) > Math.abs(dz) * 0.6 ? 'side' : dz > 0 ? 'front' : 'back';
      if (Math.abs(dx) > 0.01) uni.face = Math.sign(dx);
    };
    // (by her feet at the table's foot, where it can see her go in: out of the way of her hopping down)
    const ROUTE_IN = [S.at([TX + 1.1, SZ + 1.3])],
      ROUTE_OUT = null;
    const film = {
      cinema: true,
      look: S.at([SX + 1.2, SZ]),
      rate: 1.2,
      shot: shotOf(SCANNER),
      touch: () => true,
      step(dt) {
        t += dt;
        const time = performance.now() / 1000;
        if (uniOn()) uni.busy = true;
        walkUni(dt);
        if (beat === 'on') {
          // a hop up onto the table's edge
          const q = Math.min(1, t / 0.32);
          girl.x = tx + 0.25;
          girl.z = tz + (1 - q) * 0.62;
          girl.lift = TOP * q + Math.sin(q * Math.PI) * 0.3;
          girl.poseName = q > 0.5 ? 'sit' : null;
          girl.view = 'side';
          girl.face = 1;
          if (q >= 1) {
            sfx.hop();
            setBeat('lie');
            k = 0;
          }
        } else if (beat === 'lie') {
          if (t > 0.4) k = Math.min(1, k + dt / 1.6);
          lay(k);
          // the nurse holds out the coil, and lays it over her head
          if (t > 1.6) nurseFrame = 1;
          if (t > 2.4 && !fitted) {
            fitted = true;
            girl.poseName = 'mriCoil';
            sfx.click();
          }
          if (t > 3.2) {
            nurseFrame = 2;
            setBeat('in');
            uniWay = ROUTE_IN.slice();
          }
        } else if (beat === 'in') {
          // in she goes, head first; the scanner's lamp lights
          slide = SLIDE * ease(Math.min(1, Math.max(0, t - 0.4) / 3.2));
          lay(1);
          if (t > 0.4 && t - dt <= 0.4) sfx.whirr();
          lampMat.color.set(t > 3.4 ? '#f2c65c' : '#8f8aa0');
          if (t > 1.2) nurseFrame = 0;
          if (t > 4.2) setBeat('scan', MONITOR, [MX + 0.3, MZ + 0.75]);
        } else if (beat === 'scan') {
          lay(1);
          // the knocking (slow thumps, then the fast buzz), and the picture coming in line by line
          nextKnock -= dt;
          if (nextKnock <= 0) {
            knocks++;
            if (t < 2.6) {
              sfx.knock();
              nextKnock = 0.34;
            } else {
              sfx.buzz();
              nextKnock = Math.floor(t * 2) % 2 ? 0.09 : 0.1;
            }
          }
          reveal((t - 1.0) / 4.6);
          opFrame = 0;
          if (t > 6.2) {
            setBeat('gag', { ...MONITOR, span: 4.3, tall: 2.1 }, [MX + 0.3, MZ + 0.7]);
            sfx.ding();
          }
        } else if (beat === 'gag') {
          lay(1);
          gagMat.opacity = Math.min(1, t / 0.9);
          // the operator: looks, leans in, stares over her glasses, and laughs till she cries
          opFrame = t < 1.2 ? 0 : t < 2.6 ? 1 : t < 4.0 ? 2 : Math.floor((t - 4) * 3) % 2 ? 4 : 3;
          if (t > 1.2 && t - dt <= 1.2) sfx.hum(1.2);
          if (t > 4.0 && t - dt <= 4.0) {
            op.hopV = 1.2;
            sfx.giggle();
          }
          if (t > 5.0 && t - dt <= 5.0) sfx.giggle();
          if (t > 4.6 && t - dt <= 4.6 && uniOn()) {
            uni.hopV = 1.6;
            sfx.neigh(1.1);
          }
          if (gagNow === 'wiel') {
            wheel += dt;
            gagMat.map = gagTex.wiel[Math.floor(wheel * 7) % 2];
          }
          if (t > 7.6) {
            setBeat('out', SCANNER, [SX + 1.2, SZ]);
            uniWay = null;
          }
        } else if (beat === 'out') {
          // back out, the coil off, sitting up and down off the table
          slide = SLIDE * (1 - ease(Math.min(1, t / 2.6)));
          if (t < 0.1) sfx.whirr();
          lampMat.color.set('#8f8aa0');
          if (t > 2.8 && fitted) {
            nurseFrame = 1;
            fitted = false;
            sfx.click();
          }
          if (t > 3.4) nurseFrame = 0;
          const q = 1 - Math.min(1, Math.max(0, t - 3.4) / 1.4);
          lay(q);
          if (t > 4.9) {
            // down off the table, in front of it
            const e = ease(Math.min(1, (t - 4.9) / 0.5));
            girl.poseName = e < 0.5 ? 'sit' : null;
            girl.lean = 0;
            girl.view = 'side';
            girl.x = tx + 0.25;
            girl.z = tz + e * 0.75;
            girl.lift = Math.max(0, TOP * (1 - e) + Math.sin(e * Math.PI) * 0.12);
            if (e >= 1) {
              mode = null;
              beat = '';
              girl.lift = 0;
              girl.floatY = undefined;
              girl.view = 'front';
              gagMat.opacity = 0;
              reveal(0);
              if (uniOn()) uni.busy = false;
              uniWay = null;
              S.coins.reward('mri', girl.x, 1.3, girl.z);
              S.stopPlay();
              S.save();
            }
          }
        }
        heart.scale.setScalar(mode ? 0 : 1 + Math.max(0, Math.sin(time * 6)) * 0.25);
      }
    };
    const scan = () => {
      if (mode || S.playing()) return;
      S.walkThen(
        tx + 0.25,
        tz + 0.75,
        () => {
          if (mode || S.playing()) return;
          girl.floatY = 0;
          mode = 'scan';
          scans++;
          // (the first scan always the unicorn in her brain's activity: in a demo there is often only one)
          gagNow = GAGS[gagI % GAGS.length];
          gagI++;
          gagMat.map = gagTex[gagNow][0];
          gagMat.opacity = 0;
          reveal(0);
          wheel = 0;
          slide = 0;
          k = 0;
          knocks = 0;
          nextKnock = 0;
          opFrame = 0;
          nurseFrame = 0;
          film.shot = shotOf(SCANNER);
          film.look = S.at([SX + 1.2, SZ]);
          setBeat('on');
          S.play(film);
        },
        0.4
      );
    };
    S.tap(scanner, scan, 'mri');
    S.tap(cradle, scan);
    nurse.onTap = scan;
    // a tap on the operator while nothing is scanned: she holds her own hand behind the screen, and there are its bones. It
    // waves; at the next tap a thumb goes up; and then it makes a dog, which barks (docs/characters-plan.md, section 7)
    const handMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, fog: false }),
      hand = new THREE.Mesh(new THREE.PlaneGeometry(SW2, SH2), handMat),
      HANDS = ['zwaai', 'duim', 'hond'],
      handTex = {};
    hand.visible = false;
    put(hand, MX, MY, FZ + 0.011);
    const handOf = (kind, f) => (handTex[kind + f] ||= texOf(scanHand(kind, f)));
    let handT = -1,
      hands = 0,
      handKind = null;
    op.onTap = () => {
      if (mode || S.playing() || handT >= 0) return;
      handKind = HANDS[hands++ % 3];
      handMat.map = handOf(handKind, 0);
      handMat.needsUpdate = true;
      handT = 0;
      sfx.hum();
    };
    const handStep = dt => {
      if (mode) handT = -1;
      hand.visible = handT >= 0.25;
      if (handT < 0) return;
      const was = handT;
      handT += dt;
      const LONG = 3.6;
      opFrame = handT < LONG - 0.3 ? 5 : 0;
      handMat.opacity = Math.max(0, Math.min(1, (handT - 0.25) * 3.5, (LONG - handT) * 3.5));
      if (handKind === 'zwaai') handMat.map = handOf('zwaai', Math.floor(handT * 2.6) % 2);
      else if (handKind === 'hond') {
        // (a bark, and another, and two quick ones)
        const barks = [1.1, 1.8, 2.5, 2.8];
        handMat.map = handOf('hond', barks.some(b => handT > b && handT < b + 0.2) ? 1 : 0);
        if (barks.some(b => handT > b && was <= b)) sfx.yip(0.6);
      } else if (was < 0.7 && handT >= 0.7) sfx.ding();
      if (handT >= LONG) handT = -1;
    };
    const corner = checkup(S, { x: -3.5, D, put, box, P });
    const wing = ward(S, { put, box, P, hangFilm: corner.hangFilm });
    const light = S.lamp(0, '#fff2e0', 9, 1.4);
    light.position.set(0, 2.6, 0);

    return {
      start: [0, D / 2 - 0.95],
      uni: [0.75, D / 2 - 0.75],
      shadow: { follow: 20 },
      step(e) {
        light.intensity += (1.9 - light.intensity) * Math.min(1, e.dt * 4);
        cradle.position.x = TX - slide;
        if (!mode) {
          opFrame = 0;
          nurseFrame = 0;
        }
        handStep(e.dt);
        if (corner.step) corner.step(e);
      },
      toys: {
        mri: {
          state: () => ({
            mode,
            beat,
            t,
            slide,
            scans,
            gag: gagNow,
            knocks,
            playing: S.playing() === film,
            op: opFrame,
            hand: handT >= 0 ? handKind : null
          })
        },
        ...wing.toys,
        ...corner.toys
      },
      shots: [
        { ...roomShot('mri', 11.5, 5.7), fx: 0.79, yaw: 0.12, zone: [-W / 2 - westWing, -D / 2, W / 2, D / 2] },
        { ...roomShot('mri-heel', 11.5, 5.7), fx: 0.79, yaw: 0.12 }
      ],
      spots: {
        scanner: [SX, 1.2, SZ],
        tafel: [TX, TOP, SZ],
        monitor: [MX, MY, MZ],
        laborant: [4.6, 0.8, -1.05],
        zuster: [NURSE[0], 0.9, NURSE[1]],
        ...wing.spots,
        ...corner.spots
      },
      places: {
        start: [0, D / 2 - 0.95],
        scanner: [TX + 0.25, SZ + 0.75],
        controle: [3.9, 0.2],
        ...wing.places,
        ...corner.places
      }
    };
  }
};
