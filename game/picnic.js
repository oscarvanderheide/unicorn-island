// The picnic in the forest clearing: a checked cloth with a basket of apples and a little bowl of hazelnuts on it. A tap on
// the cloth and she sits down on it; then whoever of the forest's animals has been asked comes over and sits with her
// (they have a way to come: the hedgehog trundles, the squirrel runs). When she gets up (a push, or a touch) they go home.
// Nothing is won: it is company.
//   her sister   (Oscar: "more moments where both girls are doing something") comes running when she sits down, and sits
//                across the cloth from her. Whatever she takes, her sister takes one too and eats along; when she gets up
//                her sister does too, and runs home
//   the apples    a tap (sitting, or she sits down first): she takes one and eats it, in three crunchy bites
//   the nuts      a tap: she cracks a hazelnut open and pops it in her mouth; her guests hop for one too
//   cake and ice cream (Oscar: "make them automatically eat paper food. like cake and icecream too"): a slice of cake and
//                a cone on the cloth too. Sitting, she does not wait to be told: after a moment she takes the next thing
//                herself (apple, cake, nut, ice cream, round again), and her sister takes one along. A tap still picks
import { THREE, paper, slab } from './kit.js';
import { THINGS } from './things.js';
import { CARDS3 } from './cards3.js';
import { E, S as SM, P, piece, ink, line } from './cut.js';

/** a slice of cake, seen from the side: two sponge layers, jam and cream between, cream on top and a strawberry */
function drawTaart(g) {
  piece(
    g,
    '#F1E2C0',
    P([
      [14, 98],
      [14, 52],
      [110, 34],
      [110, 98]
    ]),
    0.5
  ); // the sponge
  piece(
    g,
    '#F6EEE0',
    P([
      [14, 76],
      [110, 66],
      [110, 74],
      [14, 82]
    ]),
    0.2
  ); // cream between the layers
  ink(
    g,
    '#E06A84',
    P([
      [14, 82],
      [110, 74],
      [110, 78],
      [14, 86]
    ])
  ); // and jam
  piece(
    g,
    '#FCF8F1',
    SM([
      [10, 54],
      [40, 46],
      [70, 40],
      [112, 30],
      [116, 38],
      [96, 44],
      [70, 50],
      [40, 58],
      [12, 62]
    ]),
    0.4
  ); // cream on top, dripping a little
  for (const [x, y] of [
    [34, 60],
    [62, 54],
    [90, 48]
  ])
    ink(g, '#FCF8F1', E(x, y, 5, 7));
  piece(
    g,
    '#E8524F',
    SM([
      [60, 34],
      [52, 20],
      [58, 8],
      [70, 8],
      [76, 20],
      [68, 34]
    ]),
    0.4
  ); // the strawberry
  for (const [x, y] of [
    [60, 18],
    [67, 14],
    [64, 26]
  ])
    ink(g, '#F6D26A', E(x, y, 1.2, 1.6));
  piece(
    g,
    '#6F8A45',
    P([
      [56, 10],
      [64, 2],
      [72, 10],
      [64, 7]
    ]),
    0.3
  );
  line(g, 'rgba(160,120,80,.35)', 1.4, [
    [20, 92],
    [104, 92]
  ]);
}
const TAART = { w: 126, h: 104, draw: drawTaart, frames: 1, size: 0.3, thing: true };
const IJS = CARDS3.ijsje;
import { come, mine, run, home } from './sister.js';

/** how far left of the cloth's middle she sits (Oscar, 2026-12-22: the two girls sat too close) */
const SITS = 0.5,
  // how long after one thing is eaten before she takes the next, and between two bites (Oscar: "it feels rushed")
  PAUSE = 4.2,
  BITE_EVERY = 0.75;

export function picnic(S, x, y, z, guests) {
  const { girl, sfx } = S,
    g = new THREE.Group();
  g.position.set(x, y, z);
  S.root.add(g);
  const W = 2.2,
    D = 1.5,
    rect = (x0, z0, x1, z1) => [
      [x0, z0],
      [x1, z0],
      [x1, z1],
      [x0, z1]
    ];
  g.add(slab(rect(-W / 2, -D / 2, W / 2, D / 2), 0.03, 0.03, paper('#d9706c'), paper('#c05f5c')));
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 4; j++)
      if ((i + j) % 2) {
        const q = slab(
          rect(
            -W / 2 + (i * W) / 6 + 0.02,
            -D / 2 + (j * D) / 4 + 0.02,
            -W / 2 + ((i + 1) * W) / 6 - 0.02,
            -D / 2 + ((j + 1) * D) / 4 - 0.02
          ),
          0.036,
          0.006,
          paper('#fbf5ea'),
          paper('#fbf5ea')
        );
        q.castShadow = false;
        g.add(q);
      }
  // the food: cut-paper cards like everything she holds (Oscar: "let the apples and food and whatnot ... all be paper style"): the basket of apples, a bowl of hazelnuts, an apple and a pear on the cloth
  const [cx0, cz0] = S.at([x, z]),
    card2 = (name, spec, dx, dz, up = 0) => {
      const f = S.figure(name, spec);
      f.x = cx0 + dx;
      f.z = cz0 + dz;
      f.floatY = f.y = y + 0.04 + up;
      f.thing = true;
      return f;
    };
  const basket = card2('appels', THINGS.mand, -0.78, -0.48),
    bowl = card2('noten', THINGS.schaal, -0.95, -0.06);
  // (two of everything, one for each girl: what they take leaves the cloth, and when it is gone the picnic is over. Oscar,
  // 2026-12-23)
  const cake = card2('picknicktaart', TAART, -0.38, -0.5),
    cake2 = card2('picknicktaart2', TAART, -0.04, -0.52),
    cone = card2('picknickijs', IJS, 0.26, -0.48),
    cone2 = card2('picknickijs2', IJS, 0.48, -0.5),
    apple0 = card2('picknickappel0', THINGS.appel, 0.68, -0.38),
    apple1 = card2('picknickappel1', THINGS.appel, 0.9, -0.34);
  // what lies there of each kind: the girl's first, her sister's second (the nuts: the bowl goes with the second)
  const LAID = { appel: [apple0, apple1], taart: [cake, cake2], ijs: [cone, cone2], noot: [null, bowl] };
  let stock = { appel: 2, taart: 2, ijs: 2, noot: 2 },
    sat = 0,
    empty = 0,
    eggDown = false;
  const left = () => Object.values(stock).some(n => n > 0);
  const takeOne = kind => {
    if (!stock[kind]) return false;
    const card = LAID[kind][2 - stock[kind]];
    stock[kind]--;
    if (card) card.g.visible = false;
    if (kind === 'appel' && !stock.appel) basket.g.visible = false;
    return true;
  };
  const layAgain = () => {
    stock = { appel: 2, taart: 2, ijs: 2, noot: 2 };
    for (const c of [basket, bowl, cake, cake2, cone, cone2, apple0, apple1]) c.g.visible = true;
  };
  const [wx, wz] = S.at([x, z]);
  let mode = null,
    t = 0,
    sits = 0,
    cheered = false,
    eat = null,
    apples = 0,
    nuts = 0;
  const seats = [
    // (the hedgehog's: clear of the cloth and the bowl, Oscar, 2026-12-23)
    [wx - 1.7, wz - 0.1],
    [wx + 1.3, wz + 0.1],
    [wx - 1.0, wz - 1.1],
    // (between the two girls, at the back: behind her sister it could hardly be seen)
    [wx + 0.05, wz - 1.15]
  ];
  // (the cloth with the food and the two girls: whoever comes or goes walks round it, not over it)
  const CLOTH = [wx - 1.08, wz - 0.78, wx + 1.12, wz + 0.82];
  const appleF = S.figure('picknickappel', THINGS.appel),
    nutF = S.figure('picknicknoot', THINGS.noot),
    cakeF = S.figure('picknicktaart-hand', TAART),
    iceF = S.figure('picknickijs-hand', IJS);
  for (const F of [appleF, nutF, cakeF, iceF]) F.g.visible = false;
  const held = { appel: appleF, noot: nutF, taart: cakeF, ijs: iceF },
    BITE = {
      appel: ['#f6efe2', '#d9574f', '#f1e2c0'],
      taart: ['#fcf8f1', '#f1e2c0', '#e06a84'],
      ijs: ['#f4a6c4', '#9ed9cf', '#fcf8f1']
    };
  const NEXT = ['appel', 'taart', 'noot', 'ijs'];
  let turn = 0,
    idle = 0; // what she takes by herself, round and round
  const food = new Set();
  for (const o of [basket, bowl, cake, cake2, cone, cone2, apple0, apple1])
    o.g.traverse(m => {
      if (m.isMesh) food.add(m);
    });
  const crumbs = (c, n = 5) => {
    const h = S.head();
    S.confetti(h.x + girl.face * 0.12, h.y - 0.25, h.z + 0.05, c, n, undefined, 1.3);
  };
  /* eating, while she sits: what she holds goes up to her mouth and gets smaller bite by bite */
  const stepEat = dt => {
    if (!eat) return;
    eat.t += dt;
    const F = held[eat.kind],
      hd = S.hand(),
      h = S.head(),
      k = Math.min(1, eat.t / 0.35);
    F.g.visible = true;
    F.x = hd.x + girl.face * 0.1;
    F.z = hd.z + 0.06;
    F.floatY = F.y = hd.y + (h.y - 0.32 - hd.y) * k;
    F.face = girl.face;
    F.with = girl; // (held in her hand: meant to be drawn against her)
    if (eat.kind !== 'noot') {
      const bites = Math.floor((eat.t - 0.35) / BITE_EVERY);
      if (bites > eat.n && bites <= 3) {
        eat.n = bites;
        sfx.munch();
        crumbs(BITE[eat.kind]);
        F.g.scale.setScalar(1 - bites * 0.26);
      }
      if (eat.t > 3.1) {
        if (eat.kind === 'appel') apples++;
        done(F);
      }
    } else {
      if (eat.t > 0.8 && !eat.cracked) {
        eat.cracked = true;
        sfx.click();
        F.setFrame(1);
        crumbs(['#8a5e3a', '#9a6a40'], 4);
      }
      if (eat.t > 1.8 && eat.n < 1) {
        eat.n = 1;
        sfx.munch();
        F.g.scale.setScalar(0.5);
        for (const q of guests)
          if (q.guest.there()) {
            q.f.hopV = 2.2;
          }
      }
      if (eat.t > 2.6) {
        done(F);
        nuts++;
      }
    }
  };
  /* her sister on the cloth */
  const sis = { mode: null, t: 0, eat: null, apples: 0, nuts: 0 },
    SEAT = [wx + 0.62, wz + 0.3],
    NEAR = [wx + 0.85, wz + 1.0];
  const sApple = S.figure('picknickappel-zus', THINGS.appel),
    sNut = S.figure('picknicknoot-zus', THINGS.noot),
    sCake = S.figure('picknicktaart-zus', TAART),
    sIce = S.figure('picknickijs-zus', IJS);
  const sHeld = { appel: sApple, noot: sNut, taart: sCake, ijs: sIce };
  for (const F of Object.values(sHeld)) F.g.visible = false;
  const sisCome = () => {
    const zs = come(S, sis, [wx + 1.6, wz + 5.2]);
    if (!zs) return;
    sis.mode = 'come';
    sis.t = 0;
    sis.eat = null;
    zs.onTap = () => {
      zs.hopV = 1.6;
      sfx.giggle();
    };
  };
  const sisDone = () => {
    if (sis.eat) {
      sHeld[sis.eat.kind].g.visible = false;
      sis.eat = null;
    }
    if (sis.mode === 'sit' || sis.mode === 'on') {
      sis.mode = 'up';
      sis.t = 0;
    } else if (sis.mode === 'come') {
      sis.mode = null;
      home(S, sis, 1);
    }
  };
  const stepSis = dt => {
    if (!sis.mode) return;
    const zs = S.zus();
    if (!mine(S, sis)) {
      sis.mode = null;
      for (const F of Object.values(sHeld)) F.g.visible = false;
      sis.eat = null;
      return;
    }
    sis.t += dt;
    if (sis.mode === 'come') {
      if (run(zs, NEAR[0], NEAR[1], dt, 5.2)) {
        sis.mode = 'on';
        sis.t = 0;
      }
      return;
    }
    if (sis.mode === 'on') {
      const k = Math.min(1, sis.t / 0.3);
      zs.x = NEAR[0] + (SEAT[0] - NEAR[0]) * k;
      zs.z = NEAR[1] + (SEAT[1] - NEAR[1]) * k;
      zs.lift = 0.03 * k + Math.sin(k * Math.PI) * 0.25;
      zs.poseName = k > 0.5 ? 'sit' : 'up';
      zs.view = 'side';
      zs.face = -1;
      if (k >= 1) {
        sis.mode = 'sit';
        sis.t = 0;
        sfx.hop();
      }
      return;
    }
    if (sis.mode === 'up') {
      const k = Math.min(1, sis.t / 0.28);
      zs.z = SEAT[1] + k * 0.6;
      zs.lift = 0.03 + Math.sin(k * Math.PI) * 0.2;
      zs.poseName = 'up';
      if (k >= 1) {
        zs.lift = 0;
        zs.poseName = null;
        sis.mode = null;
        home(S, sis, 1);
      }
      return;
    }
    // sitting: she eats along (what she has, up to her mouth, bite by bite)
    zs.x = SEAT[0];
    zs.z = SEAT[1];
    zs.lift = 0.03;
    zs.poseName = 'sit';
    zs.view = 'side';
    zs.face = -1;
    const q = sis.eat;
    if (!q) return;
    q.t += dt;
    if (q.t < 0) return;
    const F = sHeld[q.kind],
      hd = S.hand(zs),
      h = S.head(zs),
      k = Math.min(1, q.t / 0.35);
    F.g.visible = true;
    F.x = hd.x + zs.face * 0.1;
    F.z = hd.z + 0.06;
    F.floatY = F.y = hd.y + (h.y - 0.32 - hd.y) * k;
    F.face = zs.face;
    F.with = zs;
    const bits = (c, n) => S.confetti(h.x + zs.face * 0.12, h.y - 0.25, h.z + 0.05, c, n, undefined, 1.3);
    if (q.kind !== 'noot') {
      const b = Math.floor((q.t - 0.35) / BITE_EVERY);
      if (b > q.n && b <= 3) {
        q.n = b;
        sfx.munch();
        bits(BITE[q.kind], 5);
        F.g.scale.setScalar(1 - b * 0.26);
      }
      if (q.t > 3.1) {
        F.g.visible = false;
        F.g.scale.setScalar(1);
        sis.eat = null;
        if (q.kind === 'appel') sis.apples++;
        zs.hopV = 1.2;
      }
    } else {
      if (q.t > 0.8 && !q.cracked) {
        q.cracked = true;
        sfx.click();
        F.setFrame(1);
        bits(['#8a5e3a', '#9a6a40'], 4);
      }
      if (q.t > 1.8 && q.n < 1) {
        q.n = 1;
        sfx.munch();
        F.g.scale.setScalar(0.5);
      }
      if (q.t > 2.6) {
        F.g.visible = false;
        F.g.scale.setScalar(1);
        F.setFrame(0);
        sis.eat = null;
        sis.nuts++;
        zs.hopV = 1.2;
      }
    }
  };
  /** the egg waits on the cloth between the two girls while they eat: hopping after her, a squirrel ran through it */
  const setEgg = down => {
    if (down === eggDown) return;
    eggDown = down;
    S.eggInNest(down ? [wx + 0.08, y + 0.05, wz + 0.25] : null);
  };
  const getUp = () => {
    mode = 'off';
    t = 0;
    coming = null;
    going = { t: 0, since: 0, n: 0 };
    sisDone();
    if (eat) {
      held[eat.kind].g.visible = false;
      eat = null;
    }
    setEgg(false);
  };
  const done = F => {
    F.g.visible = false;
    F.g.scale.setScalar(1);
    F.setFrame(0);
    eat = null;
    girl.hopV = 1.2;
    S.confetti(girl.x, girl.y + 1.1, girl.z, ['#f4a6c4', '#f8dde4'], 5, undefined, 1.6);
  };
  /* her guests (Oscar, 2026-12-22: "they should only join one by one after the girls sat down"; "when I leave, let the
     girls first get up and leave the picnic, and then the animals also leave") */
  let coming = null,
    going = null;
  const invite = () => {
    // (the nearest first, so they come in in the order they set off)
    const order = guests.map((q, i) => [Math.hypot(q.f.x - seats[i][0], q.f.z - seats[i][1]), i]).sort((a, b) => a[0] - b[0]);
    coming = { order: order.map(o => o[1]), next: 0, since: 0 };
    going = null;
  };
  const stepGuests = dt => {
    if (coming && mode === 'sit' && (!sis.mode || sis.mode === 'sit')) {
      const c = coming;
      c.since += dt;
      const last = c.next && guests[c.order[c.next - 1]];
      // (the first a moment after both sit; each next one once the one before has sat down, or has been long on the way)
      if (!last ? c.since > 0.8 : (last.guest.there() && c.since > 1) || c.since > 3.5) {
        const i = c.order[c.next++];
        guests[i].guest.invite(seats[i % seats.length], CLOTH);
        c.since = 0;
        if (c.next >= c.order.length) coming = null;
      }
    }
    if (going) {
      going.t += dt;
      // (only once the girls are up and away: she has walked off, or has stood a while)
      const away = Math.hypot(girl.x - wx, girl.z - wz) > 2.4 && sis.mode !== 'up';
      if (!going.n && !away && going.t < 3) return;
      going.since += dt;
      if (going.n && going.since < 0.7) return;
      guests[going.n++].guest.leave(CLOTH);
      going.since = 0;
      if (going.n >= guests.length) going = null;
    }
  };
  const toy = {
    rest: true,
    look: [wx, wz + 0.4],
    lets: o => food.has(o),
    get off() {
      return mode === 'sit' ? getUp : null;
    },
    step(dt, inp) {
      t += dt;
      if (mode === 'on') {
        const k = Math.min(1, t / 0.3);
        girl.x = wx - SITS;
        girl.z = wz + 0.35 + (1 - k) * 0.6;
        girl.lift = 0.03 * k + Math.sin(k * Math.PI) * 0.25;
        girl.poseName = k > 0.5 ? 'sit' : null;
        girl.view = 'side';
        girl.face = 1;
        if (k >= 1) {
          mode = 'sit';
          t = 0;
          idle = Math.max(idle, PAUSE - 1.6);
          sits++;
          cheered = false;
          sat = empty = 0;
          setEgg(true);
          sfx.hop();
          invite();
        }
        return;
      }
      stepSis(dt);
      stepGuests(dt);
      if (mode === 'sit') {
        girl.lift = 0.03;
        girl.poseName = 'sit';
        stepEat(dt);
        sat += dt;
        if (eat) idle = 0;
        else if (left() && (idle += dt) > PAUSE) {
          idle = 0;
          let k = turn;
          while (!stock[NEXT[k % NEXT.length]]) k++;
          take(NEXT[k % NEXT.length])();
        } // she helps herself: the next thing on the cloth
        // all eaten, and everybody has been (or has had long enough): a moment, and they get up
        if (!left() && !eat && !sis.eat && (cheered || sat > 45) && (empty += dt) > 3) {
          getUp();
          return;
        }
        if (!cheered && guests.every(q => q.guest.there())) {
          cheered = true;
          S.coins.reward('picknick', wx, y + 1.1, wz);
          sfx.chime();
          S.confetti(wx, y + 0.9, wz, ['#f4a6c4', '#f8dde4', '#f2c65c'], 12, undefined, 2.2);
        } // everybody is here
        if (inp.act || inp.tap) getUp();
        return;
      }
      const k = Math.min(1, t / 0.28);
      girl.z = wz + 0.35 + k * 0.65;
      girl.lift = Math.sin(k * Math.PI) * 0.2;
      girl.poseName = null;
      if (k >= 1) {
        girl.lift = 0;
        mode = null;
        S.stopPlay();
      }
    }
  };
  const sitDown = then => {
    if (S.playing()) return;
    if (!left()) {
      sfx.rustle();
      return;
    } // (all eaten: it is laid again once she has been away)
    S.walkThen(
      wx - SITS,
      wz + 0.95,
      () => {
        if (S.playing()) return;
        mode = 'on';
        t = 0;
        S.play(toy);
        sisCome();
        if (then) setTimeout(then, 450);
      },
      1.1
    );
  };
  const take = kind => () => {
    if (mode === 'on') {
      idle = 9;
      turn = NEXT.indexOf(kind);
      return;
    } // (tapped before she sat: she takes it the moment she sits)
    if (mode === 'sit') {
      if (!eat && takeOne(kind)) {
        eat = { kind, t: 0, n: 0 };
        turn = NEXT.indexOf(kind) + 1;
        sfx.hop();
        if (sis.mode === 'sit' && !sis.eat && takeOne(kind)) sis.eat = { kind, t: -0.35, n: 0 };
      }
    } else if (!S.playing()) sitDown(take(kind));
  };
  S.tap(g, () => sitDown());
  basket.onTap = take('appel');
  bowl.onTap = take('noot');
  cake.onTap = take('taart');
  cone.onTap = take('ijs');
  toy.pad = { x: take('appel'), tri: take('noot') }; // with a controller, sitting: ✕ an apple, △ a nut (○ gets up)
  return {
    toy,
    state: () => ({
      mode,
      sits,
      cheered,
      there: guests.map(q => q.guest.there()),
      eating: eat ? eat.kind : null,
      apples,
      nuts,
      sister: {
        here: mine(S, sis),
        mode: sis.mode,
        eating: sis.eat ? sis.eat.kind : null,
        apples: sis.apples,
        nuts: sis.nuts
      }
    }),
    step({ dt }) {
      if (!mode && Math.hypot(girl.x - wx, girl.z - wz) > 9 && Object.values(stock).some(n => n < 2)) layAgain();
      // (taken away while she sat: the egg goes after her again)
      if (eggDown && S.playing() !== toy) setEgg(false);
      if (S.playing() !== toy) {
        stepSis(dt);
        stepGuests(dt);
      }
    }
  }; // (while she sits, the picnic's own step moves her sister)
}
