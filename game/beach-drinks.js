// A drink of her own, at the beach bar (docs/islands/strand-drinks-plan.md). She makes it in the blender (drinkbar.js); what happens with it after that
// is here:
//   in her fist     the glass goes along with every step, upright, clear of her face. A tap on her: a sip, three and it is empty
//   given away      whoever lives on dry land drinks it and is glad. Who has an answer of their own says so themselves (`own`)
// She has finished it before she swims, and before she leaves the island.
import { THREE, PAPER, paper, paperBump } from './kit.js';
import { cutout } from './cut.js';
import { KID, kidPoints } from './kids.js';
import { kindAt, mouthAt } from './likes.js';
import { drinkCard, colourOf, FX, FY, RIM } from './owndrink.js';
import { openDrinkBar } from './drinkbar.js';
import { drinkBubbles } from './drinkbubbles.js';

const CARD = drinkCard({ slices: [], fizz: 0, straw: null, umb: null }),
  // (a glass is this much of her own drawing's measure, and how far it leans in her hand)
  SMALL = 0.29,
  LEAN = { side: 0.06, front: 0.06, back: -0.06 },
  PALM = 7.5,
  // (where her fingers go round it, up from its foot, and how long a sip takes)
  GRIP = 50,
  // (they go round its near side, so that it is held and not worn as a badge)
  EDGE = { side: 32, front: 30, back: -30 },
  SIP = 0.95,
  // (they have no hands free, or nothing but hiding on their mind)
  NOT = ['zwemkind', 'drijver', 'snorkelaar', 'badeend'],
  // (who lies down has it on their chest, its rim to their mouth)
  LIES = ['zonnebader', 'vader'],
  HEARTS = ['#f4a6c4', '#f8dde4', '#e98f8f'];

/** the whole drink as a card that is lit as everything else is. Free it with `drop` */
export const glassMesh = d => {
  const D = drinkCard(d),
    map = new THREE.CanvasTexture(cutout(D.w, D.h, D.draw, PAPER, 1, 9));
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshStandardMaterial({ map, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9, bumpMap: paperBump, bumpScale: 0.6 })
  );
  m.castShadow = true;
  m.userData.live = true;
  return m;
};
export const drop = m => {
  m.removeFromParent();
  m.geometry.dispose();
  m.material.map.image.width = 0;
  m.material.map.dispose();
  m.material.dispose();
};
/** what is in it, as it was handed over; its colours from the bottom up, each once; and how it looks with only a part `k` of it left */
export const colours = d => [...new Set(d.slices.map(colourOf))];
export const left = (d, k) => ({ ...d, slices: d.slices.slice(0, Math.round(d.slices.length * k)), fizz: k > 0.99 ? d.fizz : d.fizz * k * 0.7 });

/** whirled until it foams? One push on the button and it is smooth, a second one makes it wild */
export const wild = d => d.fizz > 0.42;

export function beachDrinks(S, at) {
  const { girl, sfx } = S,
    bubbles = drinkBubbles(S);
  /** one step of a glass's drawing, in steps of the world: the same for everybody */
  const unit = () => (SMALL * girl.W) / girl.w;

  /* ---------------- at the bar ---------------- */
  let open = null,
    made = 0,
    sips = 0;
  const order = () => {
    if (S.playing() || open) return;
    S.walkThen(
      ...S.at(at),
      () => {
        if (S.playing() || open) return;
        S.faceTo(...S.at([at[0], at[1] - 1]));
        open = openDrinkBar({
          // (the game's own whirr is one short turn, this hums until it is let go)
          sfx: { ...sfx, whirr: go => sfx.blender(go) },
          skin: KID[girl.kid].skin,
          done(d) {
            made++;
            take(d);
            // (she turns round with it: look!)
            girl.view = 'front';
            const h = S.hand();
            S.confetti(h.x, h.y + 0.3, h.z + 0.1, colours(d), 14, undefined, 2.2);
          },
          closed: () => (open = null)
        });
      },
      0.25
    );
  };

  /* ---------------- in her fist, glued onto her own card ---------------- */
  const me = {};
  let held = null; // { d, whole, mesh, n: sips taken, t: into this sip, or null }
  const fist = new THREE.Mesh(new THREE.CircleGeometry(1, 20), girl.mesh.material);
  fist.visible = false;
  fist.userData.live = true;
  girl.mesh.add(fist);
  const card = () => {
    if (held.mesh) drop(held.mesh);
    held.mesh = glassMesh(held.d);
    girl.mesh.add(held.mesh);
  };
  const empty = () => {
    if (!held) return;
    drop(held.mesh);
    held = null;
    fist.visible = false;
    girl.poseName = null;
    if (girl.bosHand === me) girl.bosHand = null;
  };
  const take = d => {
    empty();
    held = { d, whole: d, mesh: null, n: 0, t: null };
    card();
    S.hands.take(me, empty, sip);
  };
  /** a tap on her */
  const sip = () => {
    if (!held) return;
    S.hands.take(me, empty, sip);
    if (held.t === null) held.t = 0;
  };
  const gone = () => {
    const all = colours(held.whole);
    empty();
    S.hands.free(me);
    girl.hopV = 2.2;
    sfx.yum();
    S.confetti(girl.x, (girl.y || 0) + girl.H * 0.9, girl.z + 0.1, all, 10, undefined, 2);
  };
  const sipStep = dt => {
    const was = held.t;
    held.t += dt;
    if (was < SIP * 0.5 && held.t >= SIP * 0.5) {
      sips++;
      held.n++;
      held.d = left(held.whole, 1 - held.n / 3);
      sfx.gulp();
      card();
    }
    if (held.t < SIP) return;
    held.t = null;
    if (held.n >= 3) gone();
  };
  const place = () => {
    const { view, frame, w, h, W, H } = girl,
      back = view === 'back',
      [px, py] = kidPoints(girl.kid, view, girl.poseOf(frame), frame).hand,
      // (up to her mouth and down again)
      up = held.t === null ? 0 : Math.sin(Math.min(1, held.t / SIP) * Math.PI) ** 0.6,
      straw = held.d.straw != null,
      x = (px / w - 0.5) * W,
      y = (1 - py / h) * H + up * (straw ? 0.05 : 0.11) * H,
      a = -LEAN[view] + (back ? -1 : 1) * up * (straw ? 0.12 : 0.5),
      k = unit(),
      dx = (CARD.w / 2 - FX + EDGE[view]) * k,
      dy = (FY - GRIP - CARD.h / 2) * k,
      m = held.mesh;
    m.visible = true;
    m.rotation.z = a;
    m.scale.set(CARD.w * k, CARD.h * k, 1);
    m.position.set(x + dx * Math.cos(a) - dy * Math.sin(a), y + dx * Math.sin(a) + dy * Math.cos(a), back ? -0.012 : 0.012);
    fist.visible = !back;
    fist.material = girl.mesh.material;
    fist.position.set(x, y, 0.018);
    fist.scale.set((PALM / w) * W, (PALM / h) * H, 1);
    const P = fist.geometry.attributes.position,
      uv = fist.geometry.attributes.uv;
    for (let i = 0; i < P.count; i++) uv.setXY(i, (px + P.getX(i) * PALM) / w, 1 - (py - P.getY(i) * PALM) / h);
    uv.needsUpdate = true;
  };

  /* ---------------- given away ---------------- */
  const own = new Map(), // figure: { can(), give(d, from, done) }
    meals = []; // { f, d, mesh, t, n, from, at }
  const answers = f => own.get(f);
  const likesIt = f => {
    const mine = answers(f);
    if (mine) return mine.can();
    if (!f.g.visible || f.taking || meals.some(q => q.f === f)) return false;
    return f === S.uni || !!f.kid || (!!kindAt(f) && !NOT.includes(f.name));
  };
  /** the glass leaves her hand: what is in it, and where it was in the world */
  const handOver = () => {
    const d = held.d,
      from = held.mesh.getWorldPosition(new THREE.Vector3());
    empty();
    S.hands.free(me);
    return { d, from };
  };
  const offer = f => {
    if (!held || held.t !== null || !likesIt(f)) return null;
    const mine = answers(f);
    if (mine) {
      mine.come(() => {
        if (!held || !mine.can()) return;
        const { d, from } = handOver();
        sfx.hop();
        mine.give(d, from, kit);
      });
      return 'drankje';
    }
    const { d, from } = handOver(),
      mesh = glassMesh(d);
    f.mesh.add(mesh);
    f.mesh.updateWorldMatrix(true, false);
    f.taking = true;
    meals.push({ f, d, mesh, t: 0, n: 0, from: f.mesh.worldToLocal(from), at: f === S.uni ? [0.86, 0.42] : f.kid ? null : mouthAt(f) });
    sfx.hop();
    return 'drankje';
  };
  offer.quiet = true;
  // (who has an answer of their own sees to the way there as well: then there is nothing to say before it)
  S.offer(offer, f => (held && (!f || (likesIt(f) && !answers(f))) ? 'drankje' : null));
  const kidMouth = f => {
    const [x, y] = kidPoints(f.kid, f.view, f.poseOf(f.frame), f.frame).top;
    return [(x + (f.view === 'side' ? 16 : 0)) / f.w, (y + 71) / f.h];
  };
  const IN = 0.4,
    GULP = 0.55;
  const dine = dt => {
    for (const q of [...meals]) {
      const { f } = q,
        k = unit();
      q.t += dt;
      const s = q.t - IN,
        n = Math.max(0, Math.min(3, Math.floor(s / GULP + 0.5)));
      if (n > q.n) {
        q.n = n;
        sfx.gulp();
        const old = q.mesh;
        q.mesh = glassMesh(left(q.d, 1 - n / 3));
        f.mesh.add(q.mesh);
        drop(old);
      }
      const [mx, my] = q.at || kidMouth(f),
        drinks = s > 0 && s < 3 * GULP,
        a = drinks ? (q.d.straw != null ? 0.1 : 0.16 + 0.42 * Math.abs(Math.sin((s / GULP) * Math.PI))) : 0.1,
        // (the near edge of the rim at the mouth, and the glass hangs from there)
        way = LIES.includes(f.name) ? -1 : 1,
        ex = (way * 50 + CARD.w / 2 - FX) * k,
        ey = (FY - RIM - CARD.h / 2) * k,
        x = (mx - 0.5) * f.W + ex * Math.cos(a) - way * ey * Math.sin(a),
        y = (1 - my) * f.H + way * ex * Math.sin(a) + ey * Math.cos(a) + (way < 0 ? 0.07 : 0),
        u = Math.min(1, q.t / IN),
        off = Math.max(0, (s - 3 * GULP) / 0.6);
      q.mesh.visible = f.g.visible && f.view !== 'back';
      q.mesh.position.set(q.from.x + (x - q.from.x) * u, q.from.y + (y - q.from.y) * u + Math.sin(u * Math.PI) * 0.18 + off * 1.3, 0.016);
      // (empty: up and away with it, as with everything that is given)
      q.mesh.rotation.z = way * a * u + off * 6;
      q.mesh.scale.set(CARD.w * k * (1 - off), CARD.h * k * (1 - off), 1);
      if (off > 0 && f.taking) {
        f.taking = false;
        f.hopV = 2.4;
        f === S.uni ? sfx.neigh() : sfx.yum();
        S.confetti(f.x, (f.y || 0) + (f.lift || 0) + f.H * 0.85, f.z + 0.1, [...HEARTS, ...colours(q.d)], 12, S.heartGeo, 2.4);
      }
      if (off < 1) continue;
      drop(q.mesh);
      meals.splice(meals.indexOf(q), 1);
    }
  };

  /* ---------------- for who does something of their own with it ---------------- */
  const loose = [], // glasses on their way out: { m, t, x, y, z, k }
    spare = [],
    drops = []; // juice in the air: { m, t, from, to, secs, high, hit }
  const DROP = new THREE.CircleGeometry(0.034, 9);
  let aside = false;
  const kit = {
    unit,
    bubbles,
    wild,
    left,
    colours,
    /** her unicorn, coming after her, stopped right before `f`: it walks on, and stands on her other side */
    aside(dt, f) {
      const u = S.uni,
        way = Math.sign(girl.x - f.x) || 1,
        x = girl.x + way * 0.95,
        z = girl.z - 0.1;
      if (!u?.g.visible || u.away || u.lift || (u.busy && !aside) || S.playing() || girl.walking) return;
      const near = Math.abs(u.x - f.x) < 1.1 && u.z > f.z - 0.45 && u.z < f.z + 1.2;
      if (!aside && !near) return;
      const dx = x - u.x,
        // (behind it, not through it)
        dz = (Math.abs(u.x - f.x) < 1 && Math.abs(u.x - x) > 0.6 ? f.z - 0.95 : z) - u.z,
        d = Math.hypot(dx, dz);
      aside = u.busy = d > 0.08;
      u.walking = aside;
      if (!aside) return;
      const st = Math.min(d, 2.2 * dt);
      u.x += (dx / d) * st;
      u.z += (dz / d) * st;
      u.view = 'side';
      if (Math.abs(dx) > 0.1) u.face = Math.sign(dx);
    },
    /** it is let go again */
    free() {
      if (!aside) return;
      aside = S.uni.busy = S.uni.walking = false;
    },
    /** the glass in `f`'s hands. put(x, y, lean, o): her fingers, or what else holds it, are at that place of f's drawing; o.r: how wide the
     *  fist is that goes round it (a piece of f's own drawing); o.stand: that place is under its foot. It comes flying out of her hand */
    glass(f, d, from) {
      let m = glassMesh(d),
        t = 0;
      f.mesh.add(m);
      f.mesh.updateWorldMatrix(true, false);
      const start = f.mesh.worldToLocal(from.clone()),
        hand = new THREE.Mesh(new THREE.CircleGeometry(1, 18), f.mesh.material);
      hand.userData.live = true;
      hand.visible = false;
      f.mesh.add(hand);
      return {
        here: () => t >= 1,
        set(q) {
          const old = m;
          m = glassMesh(q);
          m.position.copy(old.position);
          m.rotation.copy(old.rotation);
          m.scale.copy(old.scale);
          f.mesh.add(m);
          drop(old);
        },
        put(px, py, a, { r = 0, stand = false, edge = 0 } = {}, dt = 0) {
          t = Math.min(1, t + dt / 0.5);
          const k = unit(),
            dx = (CARD.w / 2 - FX + edge) * k,
            dy = (FY - (stand ? 0 : GRIP) - CARD.h / 2) * k,
            x = (px / f.w - 0.5) * f.W,
            y = (1 - py / f.h) * f.H,
            X = x + dx * Math.cos(a) - dy * Math.sin(a),
            Y = y + dx * Math.sin(a) + dy * Math.cos(a);
          m.scale.set(CARD.w * k, CARD.h * k, 1);
          m.rotation.z = a * t;
          m.position.set(start.x + (X - start.x) * t, start.y + (Y - start.y) * t + Math.sin(t * Math.PI) * 0.35, start.z + (0.016 - start.z) * t);
          hand.visible = t >= 1 && r > 0;
          if (!hand.visible) return;
          hand.material = f.mesh.material;
          hand.position.set(x, y, 0.022);
          hand.scale.set((r / f.w) * f.W, (r / f.h) * f.H, 1);
          const P = hand.geometry.attributes.position,
            uv = hand.geometry.attributes.uv;
          for (let i = 0; i < P.count; i++) uv.setXY(i, (px + P.getX(i) * r) / f.w, 1 - (py - P.getY(i) * r) / f.h);
          uv.needsUpdate = true;
        },
        /** the middle of its rim, in the world */
        rim: () => m.localToWorld(new THREE.Vector3((FX - CARD.w / 2) / CARD.w, (CARD.h / 2 - FY + RIM) / CARD.h, 0)),
        /** empty: up and away with it */
        away() {
          hand.removeFromParent();
          hand.geometry.dispose();
          f.g.parent.attach(m);
          loose.push({ m, t: 0, at: m.position.clone(), a: m.rotation.z, k: m.scale.clone() });
        }
      };
    },
    /** juice thrown in an arc from one point of the world to another (`to()`, where that is by then); `hit` when the first of it arrives */
    fling(from, to, d, { n = 12, secs = 0.55, high = 0.5, hit } = {}) {
      const all = colours(d);
      for (let i = 0; i < n; i++) {
        let m = spare.pop();
        if (!m) {
          m = S.world(new THREE.Mesh(DROP));
          m.userData.live = true;
        }
        m.material = paper(all[Math.floor((i * all.length) / n)], { side: THREE.DoubleSide });
        m.visible = false;
        drops.push({ m, t: -i * 0.03, from: from.clone(), to, secs, high: high * (0.9 + 0.2 * Math.random()), hit: i ? null : hit, off: (i % 3) * 0.02 - 0.02, s: 1.5 - i * 0.05 });
      }
    }
  };
  const flying = dt => {
    for (const q of [...loose]) {
      const u = Math.min(1, (q.t += dt / 0.65));
      q.m.position.set(q.at.x - 0.25 * u, q.at.y + 1.5 * u, q.at.z);
      q.m.rotation.z = q.a + u * 6;
      q.m.scale.copy(q.k).multiplyScalar(1 - u * 0.98);
      if (u < 1) continue;
      drop(q.m);
      loose.splice(loose.indexOf(q), 1);
    }
    for (const q of [...drops]) {
      q.t += dt;
      if (q.t < 0) continue;
      const u = Math.min(1, q.t / q.secs),
        b = q.to();
      q.m.visible = true;
      q.m.position.set(q.from.x + (b.x - q.from.x) * u, q.from.y + (b.y - q.from.y) * u + 4 * u * (1 - u) * q.high + q.off, q.from.z + (b.z - q.from.z) * u + 0.03);
      q.m.scale.setScalar(q.s);
      if (u < 1) continue;
      q.hit?.();
      q.m.visible = false;
      spare.push(q.m);
      drops.splice(drops.indexOf(q), 1);
    }
  };

  return {
    order,
    take,
    /** somebody with an answer of their own: { can(): will they have it now, come(then): she walks to where she gives it, give(d, from, kit): what they do with it } */
    own: (f, o) => own.set(f, o),
    /** is there one in her hand? Then a tap on this part of somebody means: here, for you */
    give: f => !!held && !!answers(f) && !!offer(f),
    holds: () => !!held,
    unit,
    step(dt) {
      if (held) {
        held.mesh.visible = fist.visible = false;
        if (girl.swimming || S.where() !== 'strand') gone();
        else if (!S.playing()) {
          girl.bosHand = me;
          girl.poseName = 'hold';
          if (held.t !== null) sipStep(dt);
          if (held) place();
        } else if (girl.bosHand === me) girl.bosHand = null;
      }
      dine(dt);
      flying(dt);
      bubbles.step(dt);
    },
    state: () => ({
      open: !!open,
      made,
      sips,
      held: held && { slices: held.d.slices.length, fizz: held.d.fizz, n: held.n },
      meals: meals.map(q => q.f.name),
      bubbles: bubbles.state()
    }),
    table: () => open
  };
}
